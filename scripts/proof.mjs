import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';
import { assertSafeCaptureName, captureWithScrollRestore, measureText, scenePhaseCaptureName, verifyCapture, visibleImagesReady } from './proof-capture.mjs';
import { auditProofArtifacts, writeProofRunEvidence, writeProofRunFailure } from './proof-artifacts.mjs';
import { runProofLifecycle } from './proof-lifecycle.mjs';
import { readCurrentProvenance } from './proof-provenance.mjs';
import { createDistMiddleware, createDistSnapshot, finishDistSnapshot, normalizeProofBase } from './proof-dist-snapshot.mjs';
import { createProofStaging } from './proof-staging.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const { out: OUT, runId: RUN_ID } = createProofStaging(ROOT);
const STARTED_AT = new Date().toISOString();
const CAPTURE_CONDITION_TIMEOUT = 10000;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));

const shots = [];
const log = [];
let browser = null;
let server = null;
let PREVIEW_PORT = 0;
let BASE_URL = '';
let distSnapshot = null;
let initialProvenance = null;
let finalDistIntegrity = null;

async function startPreview() {
  distSnapshot = createDistSnapshot({ sourceRoot: ROOT, snapshotRoot: OUT });
  initialProvenance = readCurrentProvenance(ROOT, { distRoot: OUT });
  const proofBase = normalizeProofBase(process.env.VITE_BASE ?? '/');
  const memoryDistMiddleware = createDistMiddleware(distSnapshot, proofBase);
  server = await preview({
    configFile: false,
    root: OUT,
    base: proofBase,
    plugins: [{
      name: 'proof-immutable-dist',
      configurePreviewServer: (previewServer) => {
        previewServer.middlewares.use(memoryDistMiddleware);
      },
    }],
    logLevel: 'silent',
    preview: { host: '127.0.0.1', port: 0, strictPort: true },
  });
  const address = server.httpServer.address();
  if (!address || typeof address === 'string') throw new Error('preview server did not bind a TCP port');
  PREVIEW_PORT = address.port;
  BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}${proofBase}`;
  console.log(`proof run ${RUN_ID}; staging ${OUT}; preview ${BASE_URL}`);
}

async function cleanupProof() {
  const errors = [];
  if (browser) {
    const current = browser;
    browser = null;
    try {
      await current.close();
    } catch (error) {
      errors.push(error);
    }
  }
  if (server) {
    const current = server;
    server = null;
    try {
      await current.close();
    } catch (error) {
      errors.push(error);
    }
  }
  if (distSnapshot) {
    const current = distSnapshot;
    distSnapshot = null;
    try {
      finalDistIntegrity = finishDistSnapshot(current);
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) throw new AggregateError(errors, 'browser and preview cleanup failed');
}

function finalizeProofStatus(outcome) {
  const currentProvenance = readCurrentProvenance(ROOT, { distRoot: OUT });
  const currentProvenanceMatches = JSON.stringify(currentProvenance) === JSON.stringify(initialProvenance);
  const integrity = {
    snapshotRunId: RUN_ID,
    snapshotUnchanged: Boolean(finalDistIntegrity?.snapshotUnchanged),
    mutationEvents: finalDistIntegrity?.mutationEvents ?? [],
    initialDistManifestSha256: initialProvenance?.distManifestSha256 ?? null,
    finalDistManifestSha256: finalDistIntegrity?.finalDistManifestSha256 ?? null,
    filesystemUnchanged: Boolean(finalDistIntegrity?.filesystemUnchanged),
    filesystemManifestSha256: finalDistIntegrity?.filesystemManifestSha256 ?? null,
    currentProvenanceMatches,
    auditError: finalDistIntegrity?.auditError ?? null,
  };
  outcome.summary.distIntegrity = integrity;
  if (!integrity.snapshotUnchanged || !integrity.filesystemUnchanged || integrity.mutationEvents.length > 0 || !currentProvenanceMatches || integrity.auditError) {
    throw new Error(`proof dist/source integrity failed: ${JSON.stringify(integrity)}`);
  }
  return outcome.summary.consoleErrors.length === 0 && outcome.summary.overflow.length === 0 ? 'complete' : 'failed';
}

async function main() {
  browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT', deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

  const audioEvidence = { initial: null, cueChecks: [], reportEntry: [], reportExit: [], endingCues: [], settingsPersistence: null, visibility: null };
  const readAudioOn = (p) => p.evaluate(() => window.__gcAudio?.() ?? null);
  const waitForAudioCue = async (p, expected, label) => {
    try {
      await p.waitForFunction((cue) => {
        const snapshot = window.__gcAudio?.();
        return snapshot?.cue === cue && snapshot.activeCue === cue && snapshot.contextState === 'running' && !snapshot.settings.mute;
      }, expected, { timeout: CAPTURE_CONDITION_TIMEOUT });
    } catch (error) {
      const actual = await readAudioOn(p);
      throw new Error(`audio cue mismatch for ${label}: expected ${expected}; ${JSON.stringify(actual)}`, { cause: error });
    }
    const snapshot = await readAudioOn(p);
    audioEvidence.cueChecks.push({ label, expected, snapshot });
    return snapshot;
  };

  const overflow = [];
  const theatrePacing = { summaries: 0, skipAll: null, renewalTurn: null, sameOperation: null, guidedMapFocus: null, advanceGuard: null, mobileMaps: null };
  const waitForFollowedOn = async (p, selector, full = true, timeout) => {
    await p.waitForFunction(({ target, entire }) => {
      const element = document.querySelector(target);
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      const topbar = document.documentElement.classList.contains('topbar-unpinned')
        ? 0
        : document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
      const visible = rect.top >= topbar - 2 && rect.top < innerHeight && rect.bottom > topbar;
      return visible && (!entire || rect.bottom <= innerHeight + 2);
    }, { target: selector, entire: full }, timeout === undefined ? undefined : { timeout });
  };
  const waitForFollowed = (selector, full = true) => waitForFollowedOn(page, selector, full);
  const exerciseAudioSettingsPersistence = async () => {
    await page.getByRole('button', { name: 'Definições' }).click();
    await page.waitForSelector('[data-testid="settings-modal"]');
    const before = await waitForAudioCue(page, 'epilogue-abertura', 'settings-before');
    const sliders = {
      master: page.locator('[data-testid="audio-master"]'),
      music: page.getByRole('slider', { name: 'Volume da música' }),
      sfx: page.getByRole('slider', { name: 'Volume dos efeitos' }),
    };
    const readSliderState = async () => {
      const result = {};
      for (const [id, locator] of Object.entries(sliders)) {
        result[id] = {
          value: Number(await locator.inputValue()),
          disabled: await locator.isDisabled(),
          valueText: await locator.getAttribute('aria-valuetext'),
        };
      }
      return result;
    };
    const initialSliders = await readSliderState();
    for (const id of Object.keys(sliders)) {
      const expected = Math.round(before.settings[id] * 100);
      if (initialSliders[id].value !== expected || initialSliders[id].valueText !== `${expected}%` || initialSliders[id].disabled) {
        throw new Error(`audio slider ${id} initial state mismatch: ` + JSON.stringify(initialSliders[id]));
      }
    }
    await sliders.master.focus();
    await page.keyboard.press('Home');
    await page.waitForFunction(() => window.__gcAudio?.().settings.master === 0);
    await page.keyboard.press('End');
    await page.waitForFunction(() => window.__gcAudio?.().settings.master === 1);
    const keyboardSliders = await readSliderState();
    await sliders.master.evaluate((element, value) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      if (!setter) throw new Error('native input value setter unavailable');
      setter.call(element, String(value));
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }, initialSliders.master.value);
    await page.waitForFunction((value) => Math.round(window.__gcAudio?.().settings.master * 100) === value, initialSliders.master.value);
    const restoredSliders = await readSliderState();
    if (restoredSliders.master.value !== initialSliders.master.value) {
      throw new Error('master slider did not restore its initial value');
    }
    const masterProbe = { initial: initialSliders, keyboard: keyboardSliders, restored: restoredSliders };
    await page.locator('[data-testid="audio-mute"]').click();
    await page.waitForFunction(() => {
      const snapshot = window.__gcAudio?.();
      return snapshot?.settings.mute === true && snapshot.activeCue === null;
    });
    await page.waitForFunction(() => {
      const inputs = [...document.querySelectorAll('.setting-slider input')];
      return inputs.length === 3 && inputs.every((input) => input.disabled);
    });
    const muted = await readAudioOn(page);
    const mutedSliders = await readSliderState();
    for (const id of Object.keys(sliders)) {
      if (!mutedSliders[id].disabled || mutedSliders[id].value !== initialSliders[id].value) {
        throw new Error(`muted slider ${id} did not preserve its value while disabled: ` + JSON.stringify(mutedSliders[id]));
      }
    }
    await page.locator('[data-testid="audio-reduced"]').click();
    await page.waitForFunction(() => window.__gcAudio?.().settings.reduced === true);
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.start-screen');
    const reloaded = await readAudioOn(page);
    if (!reloaded?.settings.mute || !reloaded.settings.reduced || reloaded.contextState !== 'uninitialised') {
      throw new Error('audio settings did not persist muted/reduced across reload: ' + JSON.stringify(reloaded));
    }
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForSelector('.epilogue-screen');
    const mutedResume = await readAudioOn(page);
    if (mutedResume?.contextState !== 'uninitialised' || mutedResume.activeCue !== null) {
      throw new Error('muted resume created or started audio: ' + JSON.stringify(mutedResume));
    }
    await page.getByRole('button', { name: 'Definições' }).click();
    await page.waitForSelector('[data-testid="settings-modal"]');
    await page.waitForFunction(() => {
      const inputs = [...document.querySelectorAll('.setting-slider input')];
      return inputs.length === 3 && inputs.every((input) => input.disabled);
    });
    const mutedResumeSliders = await readSliderState();
    for (const id of Object.keys(sliders)) {
      if (!mutedResumeSliders[id].disabled || mutedResumeSliders[id].value !== initialSliders[id].value) {
        throw new Error(`reloaded muted slider ${id} lost its value: ` + JSON.stringify(mutedResumeSliders[id]));
      }
    }
    await page.locator('[data-testid="audio-mute"]').click();
    const restored = await waitForAudioCue(page, 'epilogue-abertura', 'settings-unmuted');
    if (!restored.settings.reduced) throw new Error('reduced sound was lost on unmute');
    await page.waitForFunction(() => {
      const inputs = [...document.querySelectorAll('.setting-slider input')];
      return inputs.length === 3 && inputs.every((input) => !input.disabled);
    });
    await page.locator('[data-testid="audio-reduced"]').click();
    await page.waitForFunction(() => window.__gcAudio?.().settings.reduced === false);
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
    audioEvidence.settingsPersistence = {
      before,
      masterProbe,
      muted,
      mutedSliders,
      reloaded,
      mutedResume,
      mutedResumeSliders,
      restored,
      reducedRestored: await readAudioOn(page),
    };
    log.push('audio settings ok: master keyboard/value restoration; sliders disable under mute without value loss; mute + reduced persist across reload; muted resume stays uninitialised; unmute restores the epilogue cue');
  };
  const exerciseAudioVisibility = async () => {
    const before = await waitForAudioCue(page, 'epilogue-abertura', 'visibility-before');
    try {
      await page.evaluate(() => {
        window.__audioHidden = true;
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__audioHidden === true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.waitForFunction(() => {
        const snapshot = window.__gcAudio?.();
        return snapshot?.documentHidden === true && snapshot.contextState === 'suspended';
      }, null, { timeout: CAPTURE_CONDITION_TIMEOUT });
      const hidden = await readAudioOn(page);
      if (hidden.cueStarts !== before.cueStarts) throw new Error('hiding restarted the audio cue');
      await page.evaluate(() => {
        window.__audioHidden = false;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.waitForFunction(() => {
        const snapshot = window.__gcAudio?.();
        return snapshot?.documentHidden === false && snapshot.contextState === 'running' && !snapshot.visibilitySuspended;
      }, null, { timeout: CAPTURE_CONDITION_TIMEOUT });
      const visible = await readAudioOn(page);
      if (
        visible.cueStarts !== before.cueStarts ||
        visible.activeCue !== before.activeCue ||
        visible.activeCueAnchor !== before.activeCueAnchor
      ) {
        throw new Error('visibility resume restarted or changed the cue: ' + JSON.stringify({ before, visible }));
      }
      audioEvidence.visibility = { simulatedDocumentVisibility: true, before, hidden, visible };
      log.push('audio visibility ok: simulated hidden event suspends; visible event resumes the same cue and anchor without a new cue start');
    } finally {
      await page.evaluate(() => {
        Reflect.deleteProperty(document, 'hidden');
        delete window.__audioHidden;
        document.dispatchEvent(new Event('visibilitychange'));
      }).catch(() => undefined);
    }
  };
  const exerciseEndingAudioCues = async () => {
    const save = await page.evaluate(() => {
      const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
      const key = slot === 'slot2'
        ? 'guerra-colonial-save-slot-2'
        : slot === 'slot3'
          ? 'guerra-colonial-save-slot-3'
          : 'guerra-colonial-save-v1';
      const raw = localStorage.getItem(key);
      if (!raw) throw new Error('ending-audio source save is missing');
      return { slot, key, raw };
    });
    const cases = [
      { endingId: 'abril', cue: 'epilogue-abertura', title: 'O 25 de Abril' },
      { endingId: 'republica-popular', cue: 'epilogue-guerra', title: 'A República Popular' },
      { endingId: 'ordem-conservadora', cue: 'epilogue-punho', title: 'A Ordem Restaurada' },
      { endingId: 'presidencialismo-spinolista', cue: 'epilogue-golpe', title: 'O Presidente-Soldado' },
    ];
    for (const testCase of cases) {
      const endingContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT', deviceScaleFactor: 1 });
      await endingContext.addInitScript(({ source, endingId }) => {
        localStorage.clear();
        const parsed = JSON.parse(source.raw);
        const current = parsed?.state ?? parsed;
        const next = { ...current, phase: 'epilogue', endingId, theatreQueue: [] };
        localStorage.setItem('guerra-colonial-active-slot', source.slot);
        localStorage.setItem(source.key, JSON.stringify(parsed?.state ? { ...parsed, state: next } : next));
      }, { source: save, endingId: testCase.endingId });
      const endingPage = await endingContext.newPage();
      endingPage.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(`ending-audio-${testCase.endingId}: ${m.text()}`);
      });
      endingPage.on('pageerror', (e) => consoleErrors.push(`ending-audio-${testCase.endingId} pageerror: ${e.message}`));
      try {
        await endingPage.goto(BASE_URL, { waitUntil: 'networkidle' });
        await endingPage.getByRole('button', { name: 'Continuar', exact: true }).click();
        await endingPage.waitForSelector('.epilogue-screen');
        const title = (await endingPage.locator('.epilogue-title').innerText()).trim();
        if (title !== testCase.title) {
          throw new Error(`ending-audio ${testCase.endingId} rendered the wrong ending: ${title}`);
        }
        await waitForAudioCue(endingPage, testCase.cue, `ending:${testCase.endingId}`);
        const snapshot = await readAudioOn(endingPage);
        if (snapshot.lastSfx !== 'paper' || snapshot.sfxStartsById.boom !== 1 || snapshot.sfxStartsById.paper !== 1) {
          throw new Error(`ending-audio ${testCase.endingId} mount SFX mismatch: ` + JSON.stringify(snapshot));
        }
        audioEvidence.endingCues.push({ ...testCase, renderedTitle: title, snapshot });
      } finally {
        await endingContext.close();
      }
    }
    log.push('ending audio ok: four seeded real-save endings render their own titles/cues and exactly one boom+paper mount sequence');
  };

  const shotOn = async (p, name, opts = {}) => {
    assertSafeCaptureName(name);
    const file = `${OUT}/${name}.png`;
    const settleTarget = async () => {
      if (!opts.target) return;
      await p.locator(opts.target).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await waitForFollowedOn(p, opts.target, false, CAPTURE_CONDITION_TIMEOUT);
    };
    const { preTarget, result: preCapture } = await captureWithScrollRestore(p, name, async (waitForStability) => {
      await settleTarget();
      if (!opts.fullPage) {
        try {
          await p.waitForFunction(visibleImagesReady, null, { timeout: CAPTURE_CONDITION_TIMEOUT });
        } catch (error) {
          throw new Error(`visible image check failed for capture ${name}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      await settleTarget();
      const preCapture = await verifyCapture(
        p,
        name,
        waitForStability,
        () => p.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          iw: window.innerWidth,
          sx: window.scrollX,
          sy: window.scrollY,
        })),
        () => p.screenshot({ path: file, fullPage: opts.fullPage ?? false }),
      );
      shots.push(file);
      const captureOverflow = preCapture.sw > preCapture.iw || preCapture.sx !== 0;
      if (captureOverflow && opts.recordOverflow !== false) overflow.push({ name, ...preCapture });
      return preCapture;
    }, CAPTURE_CONDITION_TIMEOUT);
    const imageStatus = opts.fullPage
      ? 'fullPage; image wait skipped and below-fold images not awaited'
      : 'visible viewport images ready';
    log.push(`capture ${name}: captureScrollX=${preCapture.sx}, captureScrollY=${preCapture.sy}, restoredScrollX=${preTarget.sx}, restoredScrollY=${preTarget.sy}; ${imageStatus}`);
  };
  const shot = (name, opts = {}) => shotOn(page, name, opts);
  const brokenLegendWordsOn = (p) =>
    p.evaluate(() => {
      const broken = [];
      const dialog = document.querySelector('[data-testid="theatre-map-dialog"]');
      for (const element of dialog?.querySelectorAll('.theatre-legend-text') ?? []) {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node) {
          const text = node.textContent ?? '';
          for (const match of text.matchAll(/[\p{L}\p{N}]+/gu)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            if (range.getClientRects().length > 1) broken.push(match[0]);
          }
          node = walker.nextNode();
        }
      }
      return broken;
    });

  const annotationProofMetricsOn = (p, selector, texts) =>
    p.evaluate(({ target, expected }) => {
      const root = document.querySelector(target);
      const svg = root?.querySelector('svg.theatre-map-svg');
      const svgRect = svg?.getBoundingClientRect();
      const clip = svgRect ? {
        left: Math.max(0, svgRect.left),
        top: Math.max(0, svgRect.top),
        right: Math.min(innerWidth, svgRect.right),
        bottom: Math.min(innerHeight, svgRect.bottom),
      } : null;
      if (clip) {
        for (let ancestor = root; ancestor; ancestor = ancestor.parentElement) {
          const style = getComputedStyle(ancestor);
          const clips = ['hidden', 'auto', 'scroll', 'clip'].some((value) =>
            style.overflow === value || style.overflowX === value || style.overflowY === value,
          );
          if (!clips) continue;
          const rect = ancestor.getBoundingClientRect();
          clip.left = Math.max(clip.left, rect.left);
          clip.top = Math.max(clip.top, rect.top);
          clip.right = Math.min(clip.right, rect.right);
          clip.bottom = Math.min(clip.bottom, rect.bottom);
        }
      }
      const rectObj = (rect) => rect ? {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: Math.max(0, rect.right - rect.left),
        height: Math.max(0, rect.bottom - rect.top),
      } : null;
      if (clip) {
        clip.width = Math.max(0, clip.right - clip.left);
        clip.height = Math.max(0, clip.bottom - clip.top);
      }
      const visible = (el) => {
        if (!el) return false;
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;
      };
      const inside = (rect) => Boolean(rect && clip && rect.left >= clip.left - 1 && rect.top >= clip.top - 1 && rect.right <= clip.right + 1 && rect.bottom <= clip.bottom + 1);
      const intersectionArea = (a, b) => {
        if (!a || !b || !clip) return 0;
        const width = Math.max(0, Math.min(a.right, b.right, clip.right) - Math.max(a.left, b.left, clip.left));
        const height = Math.max(0, Math.min(a.bottom, b.bottom, clip.bottom) - Math.max(a.top, b.top, clip.top));
        return width * height;
      };
      const annotations = [...(root?.querySelectorAll('.theatre-annotation') ?? [])];
      const labels = [...(root?.querySelectorAll('.theatre-annotation, .theatre-point-label, .theatre-callout-text, .theatre-callout-kind-label, .theatre-cartouche text, .theatre-stamp text, .theatre-inset-label') ?? [])]
        .filter(visible)
        .map((el) => ({ el, rect: el.getBoundingClientRect() }));
      const occluders = [...(root?.querySelectorAll('.theatre-cartouche-bg, .theatre-stamp-bg, .theatre-callout-bg, .theatre-inset-bg') ?? [])]
        .filter(visible)
        .map((el) => ({ el, rect: el.getBoundingClientRect() }));
      const targets = expected.map((text) => {
        const el = annotations.find((candidate) => candidate.textContent?.trim() === text);
        if (!el) return { text, missing: true, visible: false, inside: false, rect: null, overlaps: [], occluders: [] };
        const rect = el.getBoundingClientRect();
        const overlaps = labels.filter(({ el: other }) => other !== el).map(({ el: other, rect: otherRect }) => ({
          text: other.textContent?.trim() ?? '',
          class: other.getAttribute('class') ?? '',
          area: intersectionArea(rect, otherRect),
          rect: rectObj(otherRect),
        })).filter((overlap) => overlap.area > 1);
        const coveredBy = occluders.map(({ el: other, rect: otherRect }) => ({
          class: other.getAttribute('class') ?? '',
          area: intersectionArea(rect, otherRect),
          rect: rectObj(otherRect),
        })).filter((overlap) => overlap.area > 1);
        return {
          text,
          x: el.getAttribute('x') ?? '',
          y: el.getAttribute('y') ?? '',
          missing: false,
          visible: visible(el),
          inside: inside(rect),
          rect: rectObj(rect),
          overlaps,
          occluders: coveredBy,
        };
      });
      const reset = document.querySelector('[data-testid="theatre-zoom-reset"]');
      return {
        available: annotations.map((el) => el.textContent?.trim() ?? ''),
        camera: root?.querySelector('.theatre-map-content')?.getAttribute('viewBox') ?? '',
        rootViewBox: svg?.getAttribute('viewBox') ?? '',
        readout: document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() ?? '',
        resetDisabled: reset ? reset.disabled : null,
        clip: rectObj(clip),
        targets,
      };
    }, { target: selector, expected: texts });

  const annotationProofPairArea = (result) => {
    if (result.targets.length < 2 || result.targets.some((target) => !target.rect) || !result.clip) return 0;
    const [a, b] = result.targets.map((target) => target.rect);
    const clip = result.clip;
    const width = Math.max(0, Math.min(a.right, b.right, clip.right) - Math.max(a.left, b.left, clip.left));
    const height = Math.max(0, Math.min(a.bottom, b.bottom, clip.bottom) - Math.max(a.top, b.top, clip.top));
    return width * height;
  };

  const annotationProofClear = (result) =>
    result.targets.every((target) => target.visible && target.inside && target.overlaps.length === 0 && target.occluders.length === 0) &&
    annotationProofPairArea(result) <= 1;

  const annotationProofPreferredDirection = (result) => {
    const clip = result.clip;
    const rects = result.targets.map((target) => target.rect).filter(Boolean);
    if (!clip || rects.length === 0) return 'ArrowUp';
    const union = {
      left: Math.min(...rects.map((rect) => rect.left)),
      top: Math.min(...rects.map((rect) => rect.top)),
      right: Math.max(...rects.map((rect) => rect.right)),
      bottom: Math.max(...rects.map((rect) => rect.bottom)),
    };
    if (union.right - union.left > clip.width + 2 || union.bottom - union.top > clip.height + 2) return null;
    if (union.left < clip.left - 1) return 'ArrowLeft';
    if (union.right > clip.right + 1) return 'ArrowRight';
    if (union.top < clip.top - 1) return 'ArrowUp';
    if (union.bottom > clip.bottom + 1) return 'ArrowDown';
    for (const target of result.targets) {
      const issue = [...target.overlaps, ...target.occluders][0];
      if (!issue?.rect || !target.rect) continue;
      const dx = (target.rect.left + target.rect.right) / 2 - (issue.rect.left + issue.rect.right) / 2;
      const dy = (target.rect.top + target.rect.bottom) / 2 - (issue.rect.top + issue.rect.bottom) / 2;
      if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'ArrowRight' : 'ArrowLeft';
      return dy < 0 ? 'ArrowDown' : 'ArrowUp';
    }
    return 'ArrowUp';
  };

  const annotationProofDirection = (result) => {
    const preferred = annotationProofPreferredDirection(result);
    if (!preferred) return null;
    const [x, y, w, h] = result.camera.split(/\s+/).map(Number);
    if (![x, y, w, h].every(Number.isFinite)) return null;
    const allowed = (key) => {
      if (key === 'ArrowLeft') return x > 1e-6;
      if (key === 'ArrowRight') return x + w < 1000 - 1e-6;
      if (key === 'ArrowUp') return y > 1e-6;
      return y + h < 640 - 1e-6;
    };
    const horizontal = preferred === 'ArrowLeft' || preferred === 'ArrowRight';
    const opposite = preferred === 'ArrowLeft' ? 'ArrowRight' : preferred === 'ArrowRight' ? 'ArrowLeft' : preferred === 'ArrowUp' ? 'ArrowDown' : 'ArrowUp';
    const alternatives = horizontal ? ['ArrowUp', 'ArrowDown', opposite] : ['ArrowLeft', 'ArrowRight', opposite];
    return [preferred, ...alternatives].find((key, index, keys) => keys.indexOf(key) === index && allowed(key)) ?? null;
  };

  const ensureAnnotationProofVisibleOn = async (p, selector, texts, label, failOnPairOverlap = false) => {
    await p.waitForFunction((target) => {
      const root = document.querySelector(target);
      return root?.querySelector('.theatre-map-content') && root.querySelector('.theatre-annotation');
    }, selector);
    await p.evaluate(() => document.fonts.ready.then(() => true));
    let result = await annotationProofMetricsOn(p, selector, texts);
    const missing = result.targets.filter((target) => target.missing).map((target) => target.text);
    if (missing.length > 0) throw new Error(`annotation missing@${label}: ${JSON.stringify({ missing, available: result.available })}`);
    const initialCamera = result.camera;
    if (failOnPairOverlap && annotationProofPairArea(result) > 1) {
      throw new Error(`annotation collision@${label}: ${JSON.stringify(result)}`);
    }
    for (let attempt = 0; attempt < 40 && !annotationProofClear(result); attempt += 1) {
      const key = annotationProofDirection(result);
      if (!key) throw new Error(`annotations cannot fit in current camera@${label}: ${JSON.stringify(result)}`);
      if (attempt === 0) await p.locator(selector).locator('xpath=..').focus();
      const previous = result.camera;
      await p.keyboard.press(key);
      await p.waitForFunction(({ target, previousCamera }) =>
        document.querySelector(target)?.querySelector('.theatre-map-content')?.getAttribute('viewBox') !== previousCamera,
      { target: selector, previousCamera: previous }, { timeout: 5000 });
      result = await annotationProofMetricsOn(p, selector, texts);
      if (failOnPairOverlap && annotationProofPairArea(result) > 1) {
        throw new Error(`annotation collision@${label}: ${JSON.stringify(result)}`);
      }
    }
    if (!annotationProofClear(result)) throw new Error(`annotation visibility/clearance failed@${label}: ${JSON.stringify(result)}`);
    if (!result.camera || result.rootViewBox !== '0 0 1000 640') {
      throw new Error(`annotation camera not stated@${label}: ${JSON.stringify(result)}`);
    }
    return { ...result, initialCamera, keyboardPan: result.camera !== initialCamera };
  };

  const restoreAnnotationProofCameraOn = async (p, selector, initialCamera, label) => {
    await p.locator('[data-testid="theatre-zoom-reset"]').click();
    await p.waitForFunction(({ target, initial }) => {
      const camera = document.querySelector(target)?.querySelector('.theatre-map-content')?.getAttribute('viewBox');
      const readout = document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim();
      return camera === initial && readout === '100%';
    }, { target: selector, initial: initialCamera });
    log.push(`annotation camera restored@${label}: ${initialCamera}`);
  };

  const checkGuineComoAnnotationSeparationOn = async (p, selector, label) => {
    const result = await ensureAnnotationProofVisibleOn(p, selector, ['a noroeste, fora da carta', 'OCEANO ATLÂNTICO'], label, true);
    const overlapArea = annotationProofPairArea(result);
    if (overlapArea > 1) throw new Error(`guine_como annotation collision@${label}: ${JSON.stringify(result)}`);
    const [annotation, ocean] = result.targets;
    log.push(`guine_como annotation visibility/separation ok@${label}: ${JSON.stringify({ initialCamera: result.initialCamera, camera: result.camera, keyboardPan: result.keyboardPan, readout: result.readout, annotation, ocean, overlapArea })}`);
    return { ...result, annotation, ocean, overlapArea };
  };

  const checkConakryDistanceAnnotationOn = async (p, selector, label) => {
    const result = await ensureAnnotationProofVisibleOn(p, selector, ['a ~220–300 km NO'], label);
    const [annotation] = result.targets;
    log.push(`conakry distance annotation visibility ok@${label}: ${JSON.stringify({ initialCamera: result.initialCamera, camera: result.camera, keyboardPan: result.keyboardPan, readout: result.readout, annotation })}`);
    return { ...result, annotation };
  };

  const mapPlacementProofOn = (p, selector, expectedText) =>
    p.evaluate(({ target, expected }) => {
      const root = document.querySelector(target);
      const visible = (el) => {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return style.display !== 'none' && style.visibility === 'visible' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;
      };
      const labels = [...(root?.querySelectorAll('.theatre-point-label, .theatre-annotation') ?? [])]
        .filter(visible)
        .map((el) => ({ text: el.textContent?.trim() ?? '', rect: el.getBoundingClientRect() }));
      const occluders = [...(root?.querySelectorAll('.theatre-cartouche-bg, .theatre-stamp-bg, .theatre-callout-bg') ?? [])]
        .filter(visible)
        .map((el) => ({
          class: el.getAttribute('class') ?? '',
          target: el.closest('[data-callout-target]')?.getAttribute('data-callout-target') ?? '',
          rect: el.getBoundingClientRect(),
        }));
      const overlaps = [];
      for (const label of labels) {
        for (const occluder of occluders) {
          const width = Math.max(0, Math.min(label.rect.right, occluder.rect.right) - Math.max(label.rect.left, occluder.rect.left));
          const height = Math.max(0, Math.min(label.rect.bottom, occluder.rect.bottom) - Math.max(label.rect.top, occluder.rect.top));
          const area = width * height;
          if (area > 0.5) overlaps.push({ text: label.text, class: occluder.class, target: occluder.target, area });
        }
      }
      return {
        camera: root?.querySelector('.theatre-map-content')?.getAttribute('viewBox') ?? '',
        readout: document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() ?? '',
        labels: labels.length,
        expectedVisible: labels.some((label) => label.text === expected),
        overlaps,
      };
    }, { target: selector, expected: expectedText });

  const checkMapPlacementOn = async (p, selector, expectedText, label) => {
    await p.locator(selector).scrollIntoViewIfNeeded();
    await p.evaluate(() => document.fonts.ready.then(() => true));
    const results = [];
    const measure = async (name, target, requireExpected) => {
      const result = await mapPlacementProofOn(p, target, expectedText);
      if (result.labels === 0) throw new Error(`map placement has no visible labels@${label}/${name}`);
      if (requireExpected && !result.expectedVisible) throw new Error(`map placement target missing@${label}/${name}: ${expectedText}`);
      if (result.overlaps.length > 0) throw new Error(`map label occlusion@${label}/${name}: ${JSON.stringify(result.overlaps)}`);
      results.push({ name, ...result });
    };
    await measure('inline100', selector, true);
    for (const zoom of [125, 150, 175, 200]) {
      await p.locator('[data-testid="theatre-zoom-in"]').click();
      await p.waitForFunction((expected) => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === `${expected}%`, zoom);
      await measure(`inline${zoom}`, selector, false);
    }
    await p.locator('[data-testid="theatre-zoom-reset"]').click();
    await p.waitForFunction(() => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '100%');
    await p.locator('[data-testid="theatre-map-expand"]').click();
    await p.waitForSelector('[data-testid="theatre-map-expanded"]');
    await measure('expanded100', '[data-testid="theatre-map-expanded"]', true);
    await p.locator('[data-testid="theatre-map-close"]').click();
    await p.waitForSelector('[data-testid="theatre-map-dialog"]', { state: 'detached' });
    log.push(`map label placement ok@${label}: ${JSON.stringify(results)}`);
  };

  const checkGreyscaleMapOn = async (p, { filterSelector, mapSelector, legendSelector, captureName, kind }) => {
    const filterRoot = p.locator(filterSelector);
    await filterRoot.waitFor({ state: 'visible' });
    const original = await filterRoot.evaluate((el) => ({ inline: el.style.filter, computed: getComputedStyle(el).filter }));
    let result;
    try {
      await filterRoot.evaluate((el) => { el.style.filter = 'grayscale(1)'; });
      await p.waitForFunction((target) => {
        const el = document.querySelector(target);
        return el && getComputedStyle(el).filter === 'grayscale(1)';
      }, filterSelector);
      result = await p.evaluate(({ mapTarget, legendTarget, mapKind }) => {
        const map = document.querySelector(mapTarget);
        const legend = document.querySelector(legendTarget);
        const visible = (el) => {
          if (!el) return false;
          const style = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;
        };
        const count = (selector, root = map) => [...(root?.querySelectorAll(selector) ?? [])].filter(visible).length;
        const patterned = (selector) => [...(map?.querySelectorAll(selector) ?? [])].filter((el) => {
          const style = getComputedStyle(el);
          return visible(el) && (style.fill.includes('url(') || (style.strokeDasharray && style.strokeDasharray !== 'none'));
        }).length;
        if (mapKind === 'strategic') {
          return {
            cardTitles: count('.map-card h3'),
            textLabels: count('.map-readout-value, .map-marker-label, .map-legend-row'),
            legendRows: count('.map-legend-row', legend),
            honesty: count('.map-honesty'),
            legendVisible: visible(legend),
            patterns: patterned('.map-silhouette-path'),
            glyphs: count('.map-glyph'),
          };
        }
        return {
          mapLabels: count('.theatre-annotation, .theatre-point-label, .theatre-cartouche-title, .theatre-key-label'),
          legendItems: count('.theatre-legend-list li', legend),
          legendVisible: visible(legend),
          patterns: patterned('.theatre-shape'),
          glyphs: count('.theatre-point-symbol, .theatre-key-symbol'),
        };
      }, { mapTarget: mapSelector, legendTarget: legendSelector, mapKind: kind });
      const labelsOk = kind === 'strategic'
        ? result.cardTitles === 4 && result.textLabels > 0 && result.legendRows === 9 && result.honesty === 1
        : result.mapLabels > 0 && result.legendItems > 0;
      if (!labelsOk || !result.legendVisible || result.patterns + result.glyphs < 1) {
        throw new Error(`greyscale map alternatives failed@${captureName}: ` + JSON.stringify(result));
      }
      await shotOn(p, captureName);
    } finally {
      await filterRoot.evaluate((el, value) => {
        if (value) el.style.filter = value;
        else el.style.removeProperty('filter');
      }, original.inline);
      await p.waitForFunction(({ target, expected }) => {
        const el = document.querySelector(target);
        return el && getComputedStyle(el).filter === expected;
      }, { target: filterSelector, expected: original.computed });
    }
    log.push(`greyscale alternatives ok@${captureName}: ${JSON.stringify(result)}; filter restored`);
    return result;
  };

  const checkArchiveListOn = async (p, label) => {
    await p.waitForFunction(() => {
      const backdrop = document.querySelector('.archive-backdrop');
      return backdrop && getComputedStyle(backdrop).opacity === '1';
    });
    const result = await p.evaluate(() => {
      const list = document.querySelector('.archive-list');
      if (!list) return null;
      const listRect = list.getBoundingClientRect();
      const clip = (rect) => {
        const top = Math.max(rect.top, listRect.top);
        const bottom = Math.min(rect.bottom, listRect.bottom);
        const left = Math.max(rect.left, listRect.left);
        const right = Math.min(rect.right, listRect.right);
        return bottom - top > 1 && right - left > 1 ? { top, bottom, left, right } : null;
      };
      const items = [...list.querySelectorAll('.archive-item')];
      const texts = [];
      items.forEach((item, index) => {
        for (const el of item.querySelectorAll('strong, span')) {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          const rect = clip(el.getBoundingClientRect());
          if (rect) texts.push({ index, text: (el.textContent ?? '').trim().slice(0, 40), ...rect });
        }
      });
      const collisions = [];
      for (let i = 0; i < texts.length; i++) {
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i];
          const b = texts[j];
          if (a.index === b.index) continue;
          if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
            collisions.push([a.text, b.text]);
          }
        }
      }
      const modal = document.querySelector('.archive-modal');
      const close = document.querySelector('.archive-head > button');
      const modalRect = modal?.getBoundingClientRect();
      const closeRect = close?.getBoundingClientRect();
      const horizontalOverflow = [
        ['modal', modal],
        ['head', document.querySelector('.archive-head')],
        ['entry', document.querySelector('.archive-entry')],
      ].filter(([, el]) => el && el.scrollWidth > el.clientWidth + 1).map(([name]) => name);
      const closeVisible = Boolean(
        modalRect && closeRect &&
        closeRect.left >= modalRect.left - 1 && closeRect.right <= modalRect.right + 1 &&
        closeRect.top >= modalRect.top - 1 && closeRect.bottom <= modalRect.bottom + 1,
      );
      return {
        items: items.length,
        shrunk: items.filter((item) => item.scrollHeight > item.clientHeight + 1).length,
        under44: items.filter((item) => item.getBoundingClientRect().height < 43).length,
        oversizedItems: items.filter((item) => item.getBoundingClientRect().height > list.clientHeight + 1).length,
        collisions,
        horizontalOverflow,
        closeVisible,
        scrolls: list.scrollHeight > list.clientHeight + 1,
      };
    });
    if (!result) throw new Error(`archive list missing@${label}`);
    if (
      result.shrunk > 0 || result.under44 > 0 || result.oversizedItems > 0 || result.collisions.length > 0 ||
      result.horizontalOverflow.length > 0 || !result.closeVisible
    ) {
      throw new Error(`archive list layout@${label}: ` + JSON.stringify(result));
    }
    log.push(`archive list ok@${label}: ${result.items} items, 0 shrunk, 0 under 44px, 0 oversized, 0 collisions, 0 internal overflow, close visible, scroll=${result.scrolls}`);
  };
  const checkArchiveList = (label) => checkArchiveListOn(page, label);

  const setRange = async (locator, value) => {
    await locator.focus();
    await page.keyboard.press(value <= 50 ? 'Home' : 'End');
    const key = value <= 50 ? 'ArrowRight' : 'ArrowLeft';
    const presses = Math.round(Math.min(value, 100 - value) / 5);
    for (let i = 0; i < presses; i++) await page.keyboard.press(key);
    await page.waitForTimeout(50);
  };

  const readWarRoomMix = async () =>
    page.evaluate(() => ({
      ramos: Object.fromEntries(
        [...document.querySelectorAll('[data-branch]')].map((el) => [el.getAttribute('data-branch'), el.textContent.trim()]),
      ),
      doutrina: Object.fromEntries(
        [...document.querySelectorAll('[data-doctrine]')].map((el) => [el.getAttribute('data-doctrine'), el.textContent.trim()]),
      ),
      fit: document.querySelector('.fit-line')?.textContent ?? '',
      reserves: document.querySelector('[data-testid="reserves-after"]')?.textContent ?? '',
    }));

  const picks = {
    p_santa_maria: 'silencio',
    t0_cassanje: 'inspeccao',
    t0_marco: 'forca',
    t0_abrilada: 'assume',
    t1_gente: 'um_a_um',
    t1_chegada: 'locais',
    t1_onu: 'dialogo',
    t2_goa: 'poupar',
    t2_rostos: 'prometer_mais',
    t2_balanco: 'franqueza',
    t3_estudantes: 'recuar',
    t3_o_que_o_norte_pede: 'discurso',
    t3_reformas: 'apoiar',
    t4_leste: 'reforcar',
    t4_estudos: 'alfabetizar',
    t4_guerra: 'angolanos',
    t4_recepcao: 'reformas',
    t5_conselho: 'autonomia',
    t5_moreira: 'manter',
    t5_natal: 'quartel',
    priv_t0: 'cozinha',
    priv_t1: 'caminhada',
    priv_t2: 'falar_goa',
    priv_t3: 'semana',
    priv_t4: 'despedida',
    priv_t5: 'ceia',
    t6_tite: 'reforcar',
    t7_oua: 'contactos',
    t7_declaracao: 'consulta',
    t8_resolucao_183: 'amnistia',
    priv_t6: 'jantar',
    priv_t7: 'ouvir',
    priv_t8: 'mesa',
    t9_tridente: 'aprovar',
    t10_comando_bissau: 'quadricula',
    t11_chai: 'dialogo',
    t12_delgado: 'inquerito',
    t12_orgulhosamente: 'abertura',
    t13_aguia: 'aldeamentos',
    t14_udi: 'aderir',
    priv_t9: 'jantar',
    priv_t10: 'visitar',
    priv_t11: 'mesa',
    priv_t12: 'visitar',
    priv_t13: 'fundao',
    priv_t14: 'mesa',
    t15_unita: 'reforcar_leste',
    t16_recrutas: 'recrutar',
    t17_226: 'gesto',
    t18_emigracao: 'legalizar',
    t19_igreja: 'dialogo',
    t20_tete: 'dialogo',
    t20_cheias: 'brigadas',
    t22_spinola: 'apoiar',
    t22_queda: 'delegar',
    t23_cadeira_vazia: 'caetano',
    priv_t15: 'jantar',
    priv_t16: 'fundao',
    priv_t17: 'mesa',
    priv_t18: 'jantar',
    priv_t19: 'descanso',
    priv_t20: 'mesa',
    priv_t21: 'jantar',
    priv_t22: 'exame',
    priv_t23: 'ficcao',
    t24_primavera: 'abertura',
    t25_grandes_operacoes: 'autorizar',
    t26_lei_3_71: 'autonomia_real',
    t27_senghor: 'negociar',
    t28_cerco: 'reformar_carreira',
    t29_abril: 'acordo',
  };

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  // QA proof: a corrupt/legacy save must not crash the app; it is quarantined (never deleted) with a notice.
  const corruptRaw = JSON.stringify({ version: 1, phase: 'report', reports: [], turn: 0 });
  await page.evaluate((raw) => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-save-v1', raw);
  }, corruptRaw);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  const notice = await page.locator('.start-notice').count();
  if (notice !== 1) throw new Error('corrupt save notice not shown');
  const corruptCheck = await page.evaluate(() => ({
    primary: localStorage.getItem('guerra-colonial-save-v1'),
    quarantine: localStorage.getItem('quinto-imperio-quarantine-v1'),
    noticeText: document.querySelector('.start-notice')?.textContent ?? '',
  }));
  if (corruptCheck.primary !== corruptRaw) throw new Error('corrupt save raw was deleted on boot');
  if (!corruptCheck.quarantine) throw new Error('corrupt save was not copied to quarantine');
  const quarantined = JSON.parse(corruptCheck.quarantine);
  if (!Array.isArray(quarantined) || !quarantined.some((entry) => entry.raw === corruptRaw && entry.key === 'guerra-colonial-save-v1')) {
    throw new Error('quarantine entry missing corrupt raw: ' + corruptCheck.quarantine);
  }
  if (!corruptCheck.noticeText.toLowerCase().includes('quarentena')) throw new Error('corrupt notice does not mention quarantine: ' + corruptCheck.noticeText);
  await page.waitForTimeout(500);
  await shot('00-corrupt-save-recovered');
  // Clearing quarantine must stay cleared in the same session: listing slots is read-only and must not
  // re-quarantine the corrupt primary raw (which remains untouched until an explicit delete/overwrite).
  await page.locator('[data-testid="open-saves"]').click();
  await page.waitForSelector('[data-testid="saves-modal"]');
  await page.waitForTimeout(150);
  const beforeClear = await page.evaluate(() => ({
    sections: document.querySelectorAll('[data-testid="saves-quarantine"]').length,
    loadDisabled: document.querySelector('[data-testid="slot-slot1-load"]')?.disabled ?? false,
  }));
  if (beforeClear.sections !== 1 || !beforeClear.loadDisabled) {
    throw new Error('corrupt slot/quarantine preconditions failed: ' + JSON.stringify(beforeClear));
  }
  await page.locator('[data-testid="quarantine-clear"]').click();
  await page.waitForSelector('[data-testid="saves-confirm-modal"]');
  await page.locator('[data-testid="saves-confirm-ok"]').click();
  await page.waitForSelector('[data-testid="saves-confirm-modal"]', { state: 'detached' });
  await page.waitForTimeout(150);
  const afterClear = await page.evaluate(() => ({
    quarantine: localStorage.getItem('quinto-imperio-quarantine-v1'),
    sections: document.querySelectorAll('[data-testid="saves-quarantine"]').length,
    feedback: document.querySelector('[data-testid="saves-feedback"]')?.textContent ?? '',
    primary: localStorage.getItem('guerra-colonial-save-v1'),
  }));
  if (afterClear.quarantine !== null || afterClear.sections !== 0 || afterClear.primary !== corruptRaw || !afterClear.feedback.toLowerCase().includes('quarentena')) {
    throw new Error('quarantine clear did not stay clear: ' + JSON.stringify(afterClear));
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="saves-modal"]', { state: 'detached' });
  log.push('quarantine clear stays clear while corrupt primary raw remains untouched');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.waitForTimeout(900);
  await shot('01-start');
  const startBrand = await page.evaluate(() => ({
    docTitle: document.title,
    h1: document.querySelector('.start-screen h1')?.textContent?.trim() ?? '',
    subtitle: document.querySelector('.start-subtitle')?.textContent?.trim() ?? '',
    kicker: document.querySelector('.start-kicker')?.textContent?.trim() ?? '',
  }));
  if (!startBrand.docTitle.includes('Quinto Império')) throw new Error('document title missing brand: ' + startBrand.docTitle);
  if (startBrand.h1 !== 'Quinto Império') throw new Error('start hero title mismatch: ' + startBrand.h1);
  if (startBrand.subtitle !== 'História de Semi-Ficção Portuguesa') throw new Error('start subtitle mismatch: ' + startBrand.subtitle);
  if (startBrand.kicker !== 'Livros I–VI · 1961–1976') throw new Error('start campaign line mismatch: ' + startBrand.kicker);
  audioEvidence.initial = await readAudioOn(page);
  if (audioEvidence.initial?.contextState !== 'uninitialised') {
    throw new Error('audio context existed before the first user gesture: ' + JSON.stringify(audioEvidence.initial));
  }

  // Credits modal from the start screen: bilingual sections, 23 photo/place rows, links, scroll,
  // bundled third-party notices file reachable, focus trap, Escape close and focus restored.
  const creditsBtn = page.locator('[data-testid="open-credits"]');
  if ((await creditsBtn.count()) !== 1) throw new Error('credits start button missing');
  await creditsBtn.focus();
  await creditsBtn.click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  await waitForAudioCue(page, 'title', 'start');
  const creditsInfo = await page.evaluate(() => {
    const d = document.querySelector('[data-testid="credits-modal"]');
    if (!d) return null;
    const id = d.getAttribute('aria-labelledby');
    const body = d.querySelector('.credits-body');
    return {
      role: d.getAttribute('role'),
      ariaModal: d.getAttribute('aria-modal'),
      labelExists: Boolean(id && document.getElementById(id)),
      focusInside: Boolean(document.activeElement?.closest('[role="dialog"]')),
      rows: d.querySelectorAll('.credits-row').length,
      portraitRows: d.querySelectorAll('[data-testid="credits-portrait-rows"] .credits-row').length,
      placeRows: d.querySelectorAll('[data-testid="credits-place-rows"] .credits-row').length,
      photoLinks: [...d.querySelectorAll('.credits-row a')].filter((a) => a.getAttribute('href')?.startsWith('https://')).length,
      scrollable: body ? body.scrollHeight > body.clientHeight : false,
      noticesHref: d.querySelector('[data-testid="credits-notices-link"]')?.href ?? null,
    };
  });
  if (!creditsInfo || creditsInfo.role !== 'dialog' || creditsInfo.ariaModal !== 'true') throw new Error('credits modal semantics missing');
  if (!creditsInfo.labelExists) throw new Error('credits aria-labelledby does not resolve');
  if (!creditsInfo.focusInside) throw new Error('credits focus did not enter dialog');
  if (creditsInfo.rows !== 23 || creditsInfo.portraitRows !== 17 || creditsInfo.placeRows !== 6) {
    throw new Error('credits rows expected 17 portraits + 6 place/document images = 23, got ' + JSON.stringify(creditsInfo));
  }
  if (creditsInfo.photoLinks < 17) throw new Error('credits photo source/licence links missing: ' + creditsInfo.photoLinks);
  if (!creditsInfo.scrollable) throw new Error('credits body is not scrollable');
  const creditsText = await page.locator('[data-testid="credits-modal"]').innerText();
  for (const needle of [
    'Fotografias históricas',
    'Ilustrações originais',
    'Fotografias de lugares',
    'Tipos de letra e bibliotecas de código aberto',
    'Fontes externas creditadas (RTP)',
    'Aviso histórico',
    'Acessibilidade',
    'Contacto e ligações',
    'André Santos (CEO)',
    'CC BY-SA 4.0',
    'Quinto Império — História de Semi-Ficção Portuguesa',
  ]) {
    if (!creditsText.includes(needle)) throw new Error('credits copy missing: ' + needle);
  }
  for (let i = 0; i < 10; i++) await page.keyboard.press('Tab');
  const creditsTrapped = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
  if (!creditsTrapped) throw new Error('credits focus escaped the dialog');
  const noticesUrl = creditsInfo.noticesHref ? new URL(creditsInfo.noticesHref, BASE_URL).href : '';
  const noticesResponse = noticesUrl ? await fetch(noticesUrl) : null;
  const noticesText = noticesResponse ? await noticesResponse.text() : '';
  const noticesCheck = {
    ok: noticesResponse?.ok ?? false,
    status: noticesResponse?.status ?? 0,
    ...measureText(noticesText),
    hasMit: noticesText.includes('MIT License'),
  };
  if (!noticesCheck.ok || noticesCheck.units < 1000 || !noticesCheck.hasMit) {
    throw new Error('bundled third-party notices not reachable: ' + JSON.stringify(noticesCheck));
  }
  await page.waitForTimeout(250);
  await shot('01d-credits');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  const creditsRestored = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
  if (creditsRestored !== 'open-credits') throw new Error('credits focus not restored to trigger: ' + creditsRestored);
  log.push(`credits modal ok: 17 portraits + 6 place/document images, ${creditsInfo.photoLinks} external links, bundled notices status ${noticesCheck.status}, ${noticesCheck.bytes} bytes, ${noticesCheck.units} UTF-16 code units, focus trap/Escape/restore`);
  // U4: closing Settings/Help from the start screen restores focus to the trigger (no jump to main h1).
  for (const [trigger, modal] of [['start-settings', '[data-testid="settings-modal"]'], ['start-help', '[data-testid="help-modal"]']]) {
    await page.locator(`[data-testid="${trigger}"]`).focus();
    await page.locator(`[data-testid="${trigger}"]`).click();
    await page.waitForSelector(modal);
    await page.keyboard.press('Escape');
    await page.waitForSelector(modal, { state: 'detached' });
    await page.waitForTimeout(120);
    const restoredTrigger = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
    if (restoredTrigger !== trigger) throw new Error(`modal focus not restored to ${trigger}: ${restoredTrigger}`);
  }
  log.push('start modal focus restore ok: Settings, Help, Credits; Help reachable from start');

  const newGovernment = page.getByRole('button', { name: 'Novo Governo', exact: true });
  if ((await newGovernment.count()) !== 1) throw new Error('campaign New Government button missing for prologue capture');
  await newGovernment.click();
  await page.waitForSelector('.letter-sheet');
  await page.waitForTimeout(300);
  const prologuePt = await page.locator('.letter-title').innerText();
  if (!prologuePt.includes('Ao Senhor Presidente do Conselho')) {
    throw new Error('campaign prologue capture is not the PT letter: ' + prologuePt);
  }
  await shot('02-prologue');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  log.push('campaign prologue capture ok: fresh PT letter; isolated save cleared before guided mode');

  // Guided mode ("A História Original"): separate button, no choices, historical decision badge,
  // guided briefing note, read-only GuidedCouncil, report, and resumption from its own save key.
  const guidedBtn = page.locator('[data-testid="start-guided"]');
  if ((await guidedBtn.count()) !== 1) throw new Error('guided start button missing');
  const guidedBtnText = (await guidedBtn.innerText()).toLowerCase();
  if (!guidedBtnText.includes('a história original') || !guidedBtnText.includes('sem escolhas nem desvios')) {
    throw new Error('guided start button copy missing: ' + guidedBtnText.replace(/\s+/g, ' '));
  }
  if ((await page.getByRole('button', { name: 'Continuar', exact: true }).count()) !== 0) {
    throw new Error('campaign Continue must not appear for a guided-only save');
  }
  await page.waitForTimeout(400);
  await shot('01c-start-guided');
  await guidedBtn.click();
  await page.waitForSelector('.letter-sheet');
  await waitForAudioCue(page, 'prologue', 'prologue');
  if ((await page.locator('[data-testid="guided-pill"]').innerText()).trim().toLowerCase() !== 'modo guiado') {
    throw new Error('guided topbar pill missing on prologue');
  }
  const guidedKeys = await page.evaluate(() => ({
    campaign: localStorage.getItem('guerra-colonial-save-v1'),
    guided: localStorage.getItem('guerra-colonial-guided-v1'),
  }));
  if (guidedKeys.campaign !== null) throw new Error('guided mode wrote the campaign save key');
  if (!guidedKeys.guided) throw new Error('guided save missing');
  const guidedParsed = JSON.parse(guidedKeys.guided);
  const guidedState = guidedParsed?.state ?? guidedParsed;
  if (guidedState.guided !== true) throw new Error('guided save missing guided flag');
  await page.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await page.waitForSelector('.scene-card');
  await waitForAudioCue(page, 'scene', 'guided-scene');
  await page.waitForTimeout(300);
  while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
    await page.locator('[data-action="next-beat"]').first().click();
    await page.waitForTimeout(110);
  }
  if ((await page.locator('.choice-btn').count()) !== 0) throw new Error('guided scene must not show choice buttons');
  await page.waitForSelector('[data-action="guided-choose"]');
  await page.waitForTimeout(250);
  const guidedCtaFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-action') ?? '');
  if (guidedCtaFocus !== 'guided-choose') throw new Error('guided-choose CTA did not receive focus: ' + guidedCtaFocus);
  await shot('02c-guided-scene');
  await page.locator('[data-action="guided-choose"]').click();
  await page.waitForSelector('.interlude-card');
  await page.waitForTimeout(60);
  const guidedInterludeFocus = await page.evaluate(() => document.activeElement?.tagName ?? '');
  if (guidedInterludeFocus !== 'H2') throw new Error('guided interlude heading not focused: ' + guidedInterludeFocus);
  const guidedBadgeInterlude = (await page.locator('[data-testid="guided-decision"]').innerText()).toLowerCase();
  if (!guidedBadgeInterlude.includes('decisão histórica') || !guidedBadgeInterlude.includes('silêncio')) {
    throw new Error('guided interlude badge missing historical decision: ' + guidedBadgeInterlude);
  }
  await page.locator('[data-action="interlude-continue"]').click();
  await page.waitForSelector('.outcome-panel');
  const guidedBadgeOutcome = (await page.locator('.outcome-panel [data-testid="guided-decision"]').innerText()).toLowerCase();
  if (!guidedBadgeOutcome.includes('decisão histórica')) throw new Error('guided outcome badge missing');
  await page.locator('[data-action="continue"]').click();
  await page.waitForSelector('.briefing-screen');
  await waitForAudioCue(page, 'briefing', 'guided-briefing');
  const guidedBriefNote = (await page.locator('.briefing-screen [data-testid="guided-note"]').innerText()).toLowerCase();
  if (!guidedBriefNote.includes('modo guiado') || !guidedBriefNote.includes('sem escolhas nem desvios')) {
    throw new Error('guided briefing note missing: ' + guidedBriefNote);
  }
  await page.locator('[data-action="guided-open"]').click();
  for (let g = 0; g < 8; g++) {
    await page.waitForSelector('.scene-card');
    await page.waitForTimeout(250);
    while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
      await page.locator('[data-action="next-beat"]').first().click();
      await page.waitForTimeout(110);
    }
    if ((await page.locator('.choice-btn').count()) !== 0) throw new Error('guided turn-0 scene shows choices');
    await page.waitForSelector('[data-action="guided-choose"]');
    await page.waitForTimeout(50);
    const guidedLoopFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-action') ?? '');
    if (guidedLoopFocus !== 'guided-choose') throw new Error('guided-choose CTA focus lost in guided loop: ' + guidedLoopFocus);
    await page.locator('[data-action="guided-choose"]').click();
    await page.waitForSelector('.interlude-card');
    await page.waitForTimeout(50);
    const guidedLoopInterlude = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (guidedLoopInterlude !== 'H2') throw new Error('guided interlude heading not focused: ' + guidedLoopInterlude);
    await page.locator('[data-testid="guided-decision"]').waitFor();
    await page.locator('[data-action="interlude-continue"]').click();
    await page.waitForSelector('.outcome-panel');
    await page.locator('[data-action="continue"]').click();
    await page.waitForTimeout(350);
    if ((await page.locator('[data-testid="guided-council"]').count()) > 0) break;
  }
  await page.waitForSelector('[data-testid="guided-council"]');
  await waitForAudioCue(page, 'warroom', 'guided-council');
  await page.waitForTimeout(350);
  const guidedCouncil = page.locator('[data-testid="guided-council"]');
  if ((await guidedCouncil.locator('.request-option').count()) !== 0) throw new Error('guided council shows request options');
  if ((await guidedCouncil.locator('button:not([data-testid="open-strategic-map"])').count()) !== 1) throw new Error('guided council must expose a single Continue CTA');
  if ((await guidedCouncil.locator('[data-testid="open-strategic-map"]').count()) !== 1) throw new Error('guided council strategic map launcher missing');
  if ((await guidedCouncil.locator('input, select, textarea').count()) !== 0) throw new Error('guided council must be read-only');
  const guidedCouncilText = (await guidedCouncil.innerText()).toLowerCase();
  for (const expected of [
    'a história segue o seu curso',
    'a picada entre uíge e sanza pombo',
    'conceder os 225 milhares de contos',
    'decisão histórica',
  ]) {
    if (!guidedCouncilText.includes(expected)) {
      throw new Error('guided council missing "' + expected + '": ' + guidedCouncilText.replace(/\s+/g, ' ').slice(0, 220));
    }
  }
  await shot('09g-guided-council');
  await page.locator('[data-action="guided-resolve"]').click();
  await page.waitForSelector('.report-screen');
  await waitForAudioCue(page, 'report', 'guided-report');
  await page.waitForTimeout(300);
  const guidedResolveFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, cls: String(document.activeElement?.className ?? '') }));
  if (guidedResolveFocus.tag !== 'H1' || !guidedResolveFocus.cls.includes('section-title')) {
    throw new Error('guided council resolution did not focus the report heading: ' + JSON.stringify(guidedResolveFocus));
  }
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  const guidedResumeText = (await page.locator('[data-testid="start-guided"]').innerText()).toLowerCase();
  if (!guidedResumeText.includes('continuar')) throw new Error('guided start button does not indicate resume: ' + guidedResumeText.replace(/\s+/g, ' '));
  if ((await page.getByRole('button', { name: 'Continuar', exact: true }).count()) !== 0) {
    throw new Error('campaign Continue appeared after guided save');
  }
  await page.locator('[data-testid="start-guided"]').click();
  await page.waitForSelector('.report-screen');
  log.push('guided mode ok: separate start button, no choices, historical decision badge, guided briefing, read-only council, report and guided-only resume');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');

  // English language switch: interface and prologue translate; html lang follows; then switch back to PT.
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-en"]').click();
  await page.waitForTimeout(150);
  if ((await page.locator('#settings-title').innerText()) !== 'Settings') throw new Error('settings did not switch to English');
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') throw new Error('html lang not en after switching language');
  const newGovEn = page.getByRole('button', { name: 'New Government' });
  if ((await newGovEn.count()) !== 1) throw new Error('start screen did not switch to English');
  const startBrandEn = await page.evaluate(() => ({
    docTitle: document.title,
    h1: document.querySelector('.start-screen h1')?.textContent?.trim() ?? '',
    subtitle: document.querySelector('.start-subtitle')?.textContent?.trim() ?? '',
    kicker: document.querySelector('.start-kicker')?.textContent?.trim() ?? '',
  }));
  if (!startBrandEn.docTitle.includes('Quinto Império')) throw new Error('EN document title missing brand: ' + startBrandEn.docTitle);
  if (startBrandEn.h1 !== 'Quinto Império') throw new Error('EN start hero title mismatch: ' + startBrandEn.h1);
  if (startBrandEn.subtitle !== 'A Semi-Fictional History of Portugal') throw new Error('EN start subtitle mismatch: ' + startBrandEn.subtitle);
  if (startBrandEn.kicker !== 'Books I–VI · 1961–1976') throw new Error('EN start campaign line mismatch: ' + startBrandEn.kicker);
  await shot('01b-start-en');
  // Credits modal follows the EN language switch.
  await page.locator('[data-testid="open-credits"]').click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  const creditsEnText = await page.locator('[data-testid="credits-modal"]').innerText();
  for (const needle of [
    'Historical photographs',
    'Photograph: Manuel Alves de San Payo',
    'Historical disclaimer',
    'Published and owned by:',
    'Quinto Império — A Semi-Fictional History of Portugal',
    'github.com/Santolass06/guerra-colonial',
  ]) {
    if (!creditsEnText.includes(needle)) throw new Error('EN credits copy missing: ' + needle);
  }
  if (/\[URL|\[website|\[contact email|a confirmar|to be confirmed/i.test(creditsEnText)) {
    throw new Error('EN credits still contain placeholder text');
  }
  for (const ptToken of ['Fotografia:', 'domínio público', 'autor desconhecido', 'redimensionada']) {
    if (creditsEnText.includes(ptToken)) throw new Error('EN credits contain PT credit token: ' + ptToken);
  }
  await page.waitForTimeout(200);
  await shot('01e-credits-en');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  log.push('credits modal EN ok: no placeholders or PT credit tokens; repository/contact links present');
  await newGovEn.click();
  await page.waitForSelector('.letter-sheet');
  await waitForAudioCue(page, 'prologue', 'prologue');
  const prologueEn = await page.locator('.letter-title').innerText();
  if (!prologueEn.includes('President of the Council')) throw new Error('prologue did not switch to English: ' + prologueEn);
  await page.getByRole('button', { name: 'Open the office' }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(300);
  const sceneEnTitle = await page.locator('.scene-title').innerText();
  if (sceneEnTitle !== 'The missing liner') throw new Error('prologue scene did not switch to English: ' + sceneEnTitle);
  const sceneEnBeat = await page.locator('.beat').first().innerText();
  if (!sceneEnBeat.includes('telephone rings')) throw new Error('scene beat not in English: ' + sceneEnBeat.slice(0, 80));
  const sceneEnDocTitle = await page.title();
  if (!sceneEnDocTitle.includes('The missing liner')) throw new Error('EN document title not localized: ' + sceneEnDocTitle);
  if ((await page.locator('[data-testid="en-note"]').count()) !== 0) throw new Error('translated scene should not show fallback notice');
  await shot('02b-scene-santa-maria-en');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-pt"]').click();
  await page.waitForTimeout(150);
  if ((await page.locator('#settings-title').innerText()) !== 'Definições') throw new Error('settings did not switch back to Portuguese');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  const scenePtTitle = await page.locator('.scene-title').innerText();
  if (scenePtTitle !== 'O paquete desaparecido') throw new Error('scene did not return to Portuguese: ' + scenePtTitle);
  log.push('language switch ok: EN start/settings/prologue/scene, html lang=en -> back to PT');
  await page.waitForTimeout(450);
  log.push('prologue intro ok');
  await shot('03-scene-santa-maria');

  // Generic helper to resolve current scene: advance beats, optional term-link check, choose, interlude, outcome.
  let sceneCount = 0;
  let termLinkTested = false;
  const advanceBeats = async () => {
    let guard = 0;
    while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
      const before = await page.locator('.beat').count();
      await page.locator('[data-action="next-beat"]').first().click();
      await page.waitForFunction((count) => document.querySelectorAll('.beat').length > count, before);
      await waitForFollowed('.scene-blocks .beat:last-child');
      if (++guard > 20) throw new Error('beat loop stuck');
    }
    await waitForFollowed('.choices, [data-testid="guided-scene-cta"]');
  };
  // Alternative events (triggered by historical sentiments) are queued before a turn's regular scenes.
  const altPicks = {
    'A causa do Rei': 'tolerar',
    'A greve que parou o Tejo': 'negociar',
    'A Igreja na rua': 'dialogar',
    'Os colonos levantados': 'negociar',
    'A Frente Democrática': 'dialogar',
    'A Liga da Nação': 'canalizar',
    'A Coroa como saída': 'republica_legal',
    'A Marcha da Maioria Silenciosa': 'pacto_norte_alt',
    'Todo o Poder aos Trabalhadores': 'conter_radicais',
    'O País Dividido': 'unidade_nacional',
  };
  const altTitles = new Set(Object.keys(altPicks));
  const altFired = [];
  const finishCurrentScene = async (title, pick, photoName) => {
    await waitForAudioCue(page, 'scene', `scene:${title}`);
    if (photoName) await shot(photoName);
    const beatsBefore = await page.locator('.beat').count();
    if ((await page.locator('.scene-blocks[aria-live="polite"]').count()) !== 1) throw new Error('scene beat live region missing in ' + title);
    await advanceBeats();
    const choicesVisible = await page.locator('.choice-btn').count();
    if (choicesVisible === 0) throw new Error('choices not visible after beats in ' + title);
    const choiceFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, cls: String(document.activeElement?.className ?? '') }));
    if (choiceFocus.tag !== 'DIV' || !choiceFocus.cls.includes('choices')) {
      throw new Error('focus did not move to the choices group after last beat in ' + title + ': ' + JSON.stringify(choiceFocus));
    }
    const character = title === 'A casa de São Bento'
      ? { id: 'emilia', name: 'D. Emília Pais' }
      : title === 'O café do Dr. Antero'
        ? { id: 'guedes', name: 'Dr. Antero Guedes' }
        : null;
    if (character) {
      const intro = page.locator(`[data-testid="character-intro"][data-entry-id="${character.id}"]`);
      if ((await intro.count()) !== 1) throw new Error('first-contact character card missing for ' + character.id);
      const introText = await intro.innerText();
      if (!introText.includes(character.name) || !introText.toLowerCase().includes('personagem ficcional')) {
        throw new Error('first-contact character presentation incomplete for ' + character.id + ': ' + introText.slice(0, 180));
      }
      await shot(photoName ? photoName.replace(/-scene-/, '-character-') : `character-${character.id}`);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForFunction(() => innerWidth === 390 && document.documentElement.scrollWidth <= innerWidth + 1);
      const mobileIntro = await intro.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const button = el.querySelector('[data-testid="character-intro-archive"]')?.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          viewport: innerWidth,
          buttonHeight: button?.height ?? 0,
          buttonWidth: button?.width ?? 0,
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
        };
      });
      if (
        mobileIntro.left < -1 || mobileIntro.right > mobileIntro.viewport + 1 || mobileIntro.overflow ||
        mobileIntro.buttonHeight < 44 || mobileIntro.buttonWidth < 44
      ) {
        throw new Error('mobile character intro/target failed: ' + JSON.stringify(mobileIntro));
      }
      await shot(photoName ? photoName.replace(/-scene-/, '-character-mobile-') : `character-${character.id}-mobile`);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForFunction(() => innerWidth === 1440);
      await intro.locator('[data-testid="character-intro-archive"]').click();
      await page.waitForSelector('.archive-modal');
      const openedTitle = (await page.locator('.archive-entry h3').innerText()).trim();
      if (openedTitle !== character.name) {
        throw new Error(`character Archive mismatch: ${character.id} -> ${openedTitle}`);
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('.archive-modal', { state: 'detached' });
      const restored = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
      if (restored !== 'character-intro-archive') throw new Error('character Archive focus not restored: ' + restored);
      log.push(`character introduction ok: ${character.id} card -> Archive biography -> focus restored`);
    }
    // Hover previews a term without opening the Archive; click opens the same full entry.
    if (!termLinkTested && (await page.locator('.scene-card .term-link').count()) > 0) {
      termLinkTested = true;
      const termLocator = page.locator('.scene-card .term-link').first();
      const term = await termLocator.innerText();
      await termLocator.hover();
      await page.waitForSelector('[data-testid="term-preview"]');
      const preview = await page.locator('[data-testid="term-preview"]').evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return {
          entryId: el.getAttribute('data-entry-id'),
          title: el.querySelector('.term-preview-title')?.textContent?.trim() ?? '',
          archiveOpen: Boolean(document.querySelector('.archive-modal')),
          insideViewport: rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth + 1 && rect.bottom <= innerHeight + 1,
        };
      });
      if (!preview.entryId || !preview.title || preview.archiveOpen || !preview.insideViewport) {
        throw new Error('term hover preview failed: ' + JSON.stringify(preview));
      }
      await shot('03b-term-preview');
      await termLocator.click();
      await page.waitForSelector('.archive-modal');
      const openedTitle = await page.locator('.archive-entry h3').innerText();
      if (openedTitle.trim() !== preview.title) {
        throw new Error(`term preview/click mismatch: "${preview.title}" -> "${openedTitle}"`);
      }
      log.push(`term preview/click ok: "${term}" -> "${preview.entryId}" / "${openedTitle}"`);
      await page.waitForTimeout(250);
      await shot('03c-term-link-archive');
      await checkArchiveList('03c-term-link-archive');
      await page.keyboard.press('Escape');
      await page.waitForSelector('.archive-modal', { state: 'detached' });
      await page.waitForTimeout(80);
      const restoredTerm = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
      if (restoredTerm !== term.trim()) throw new Error('archive focus not restored to term link: ' + restoredTerm + ' vs ' + term);
    }
    if (title === 'A revolta da Baixa do Cassange') {
      const beforeChoice = await page.locator('[data-testid="treasury-chip"]').evaluate((el) => ({
        open: el.open,
        value: el.querySelector('[data-testid="treasury-value"]')?.textContent ?? null,
      }));
      if (beforeChoice.open || beforeChoice.value !== null) {
        throw new Error('treasury exposed reserves before the turn-0 decision: ' + JSON.stringify(beforeChoice));
      }
    }
    await page.locator(`[data-choice="${pick}"]`).click();
    // Interlude "some days later" with the fictional aide, then the consequence.
    await page.waitForSelector('.interlude-card');
    await waitForFollowed('#interlude-heading');
    const interludeFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, id: document.activeElement?.id }));
    if (interludeFocus.tag !== 'H2' || interludeFocus.id !== 'interlude-heading') {
      throw new Error('interlude heading not focused in ' + title + ': ' + JSON.stringify(interludeFocus));
    }
    const interludeStatus = await page.locator('.scene-screen > [role="status"]').innerText();
    if (!interludeStatus.includes('Interlúdio')) throw new Error('interlude live announcement missing: ' + interludeStatus);
    if (title === 'A revolta da Baixa do Cassange') {
      const treasury = page.locator('[data-testid="treasury-chip"]');
      await page.waitForFunction(() => {
        const chip = document.querySelector('[data-testid="treasury-chip"]');
        const value = chip?.querySelector('[data-testid="treasury-value"]');
        return chip?.open === true && value && value.getBoundingClientRect().height > 0;
      });
      const revealed = await treasury.locator('[data-testid="treasury-value"]').innerText();
      if (!/^[\d .]+$/.test(revealed)) throw new Error('treasury reserve value missing after choice: ' + revealed);
      await treasury.locator('summary').click();
      await page.waitForFunction(() => {
        const chip = document.querySelector('[data-testid="treasury-chip"]');
        return chip?.open === false && !chip.querySelector('[data-testid="treasury-value"]');
      });
      await treasury.locator('summary').click();
      await page.waitForFunction(() => {
        const chip = document.querySelector('[data-testid="treasury-chip"]');
        return chip?.open === true && Boolean(chip.querySelector('[data-testid="treasury-value"]'));
      });
      log.push(`treasury progressive disclosure ok: hidden before choice, revealed ${revealed} after choice, collapsible`);
    }
    if (photoName) {
      await page.waitForTimeout(300);
      await shot(scenePhaseCaptureName(photoName, 'interlude'));
    }
    const days = await page.locator('.interlude-days').innerText();
    await page.locator('[data-action="interlude-continue"]').click();
    await page.waitForSelector('.outcome-panel');
    await waitForFollowed('#outcome-heading');
    const outcomeFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, id: document.activeElement?.id }));
    if (outcomeFocus.tag !== 'H2' || outcomeFocus.id !== 'outcome-heading') {
      throw new Error('outcome heading not focused in ' + title + ': ' + JSON.stringify(outcomeFocus));
    }
    const outcomeStatus = await page.locator('.scene-screen > [role="status"]').innerText();
    if (!outcomeStatus.includes('Consequência')) throw new Error('outcome live announcement missing: ' + outcomeStatus);
    if (photoName) {
      await page.waitForTimeout(300);
      await shot(scenePhaseCaptureName(photoName, 'outcome'));
    }
    await page.locator('[data-action="continue"]').click();
    sceneCount++;
    log.push(`scene: ${title} (${beatsBefore}+ beats, ${days}) -> ${pick}`);
  };
  const resolveScene = async (photoName) => {
    // Resolve any triggered alternative events queued before the expected regular scene.
    for (let altGuard = 0; altGuard < 6; altGuard++) {
      await page.waitForSelector('.scene-card');
      await page.waitForTimeout(300);
      const altTitle = await page.locator('.scene-title').innerText();
      if (!altTitles.has(altTitle)) break;
      altFired.push(altTitle);
      const slug = altTitle
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      log.push(`alternative event fired: ${altTitle}`);
      await finishCurrentScene(altTitle, altPicks[altTitle], `73-alt-${altFired.length}-${slug}`);
      await page.waitForTimeout(300);
    }
    await page.waitForSelector('.scene-card');
    await page.waitForTimeout(300);
    const title = await page.locator('.scene-title').innerText();
    if (altTitles.has(title)) throw new Error('alternative event loop stuck: ' + title);
    const titleToPick = {
      'O paquete desaparecido': picks.p_santa_maria,
      'A revolta da Baixa do Cassange': picks.t0_cassanje,
      'O Norte de Angola': picks.t0_marco,
      'A Abrilada': picks.t0_abrilada,
      'Gente que vem de longe': picks.t1_gente,
      'As primeiras tropas': picks.t1_chegada,
      'Nova Iorque condena': picks.t1_onu,
      'Trinta e seis horas': picks.t2_goa,
      'O que se semeou': picks.t2_rostos,
      'O balanço do ano': picks.t2_balanco,
      'A Cidade Universitária': picks.t3_estudantes,
      'O que o Norte pede': picks.t3_o_que_o_norte_pede,
      'O Código e os colonos': picks.t3_reformas,
      'Estudos Gerais': picks.t4_estudos,
      'A guerrilha aprende': picks.t4_guerra,
      'Um brinde no Palácio Foz': picks.t4_recepcao,
      'Notícias do Leste': picks.t4_leste,
      'O Conselho Ultramarino': picks.t5_conselho,
      'O ministro incómodo': picks.t5_moreira,
      'O Natal de 1962': picks.t5_natal,
      'A casa de São Bento': picks.priv_t0,
      'O café do Dr. Antero': picks.priv_t1,
      'A cadeira à mesa': picks.priv_t2,
      'A carta de D. Helena': picks.priv_t3,
      'O último serviço do Sr. Rebelo': picks.priv_t4,
      'A última ceia do ano': picks.priv_t5,
      Tite: picks.t6_tite,
      'Os setenta e quatro anos': picks.priv_t6,
      'A voz da África': picks.t7_oua,
      'Não está para venda': picks.t7_declaracao,
      'A discussão na sala': picks.priv_t7,
      'Onze de Dezembro': picks.t8_resolucao_183,
      'O Natal de 1963': picks.priv_t8,
      Tridente: picks.t9_tridente,
      'Os setenta e cinco anos': picks.priv_t9,
      'Comando unido em Bissau': picks.t10_comando_bissau,
      'A semana sem D. Emília': picks.priv_t10,
      Chai: picks.t11_chai,
      'O Natal de 1964': picks.priv_t11,
      'Treze de Fevereiro': picks.t12_delgado,
      'Orgulhosamente sós': picks.t12_orgulhosamente,
      'O coração do Dr. Antero': picks.priv_t12,
      Águia: picks.t13_aguia,
      'A cadeira vazia': picks.priv_t13,
      'Onze de Novembro': picks.t14_udi,
      'O Natal de 1965': picks.priv_t14,
      'Tchocué do Muangai': picks.t15_unita,
      'Os setenta e sete anos': picks.priv_t15,
      'Tropas da terra': picks.t16_recrutas,
      'Uma semana no Fundão': picks.priv_t16,
      'Resolução 226': picks.t17_226,
      'O Natal de 1966': picks.priv_t17,
      'Os que partem': picks.t18_emigracao,
      'Os setenta e oito anos': picks.priv_t18,
      'A Igreja dividida': picks.t19_igreja,
      'As mãos de D. Emília': picks.priv_t19,
      'Sector F': picks.t20_tete,
      'As cheias': picks.t20_cheias,
      'O Natal de 1967': picks.priv_t20,
      'Os setenta e nove anos': picks.priv_t21,
      'Spínola em Bissau': picks.t22_spinola,
      'A queda no Estoril': picks.t22_queda,
      'O quarto do Estoril': picks.priv_t22,
      'A Cadeira Vazia': picks.t23_cadeira_vazia,
      'O jornal de D. Emília': picks.priv_t23,
      'A Primavera': picks.t24_primavera,
      'O Ano das Grandes Operações': picks.t25_grandes_operacoes,
      'Autonomia progressiva': picks.t26_lei_3_71,
      'O Plano de Senghor': picks.t27_senghor,
      'O Cerco': picks.t28_cerco,
      'O 25 de Abril': picks.t29_abril,
      'A Junta de Salvação Nacional': 'governo_amplo',
      'A maioria silenciosa': 'compromisso_belém',
      'Onze de Março': 'moderar_11_marco',
      'O Pacto e as eleições': 'pacto_eleicoes',
      'A Constituinte e o mandato': 'respeitar_urnas',
      'O regresso': 'integrar',
      'O Verão Quente': 'defender_legalidade',
      '25 de Novembro': 'nove_vitoria',
      'A Constituição': 'constituicao_compromisso',
      '25 de Abril de 1976': 'eleicoes_1976',
    };
    const pick = titleToPick[title] ?? (await page.locator('.choice-btn').first().getAttribute('data-choice'));
    await finishCurrentScene(title, pick, photoName);
    return title;
  };

  await resolveScene('04-scene-santa-maria');

  // Now turn 0 briefing
  await page.waitForSelector('.briefing-screen');
  await waitForAudioCue(page, 'briefing', 'briefing-turn-0');
  await page.waitForTimeout(500);
  await shot('05-briefing-1961-I');
  const briefEditionPt = (await page.locator('.newspaper-edition').innerText()).trim();
  if (!briefEditionPt.toLowerCase().startsWith('portugal ·')) throw new Error('turn-0 newspaper edition should start with Portugal: ' + briefEditionPt);
  const briefCue = await page.locator('[data-testid="briefing-scene-cue"]').innerText();
  if (!briefCue.includes('4 cenas')) throw new Error('briefing scene cue missing or wrong: ' + briefCue);
  const briefCtaText = await page.locator('.briefing-cta button').innerText();
  if (!briefCtaText.toLowerCase().includes('continuar o trimestre')) throw new Error('briefing CTA label not clarified: ' + briefCtaText);
  log.push('briefing CTA + scene cue ok: ' + briefCue.replace(/\s+/g, ' '));
  // Turn-0 briefing is fully translated: switch to EN, check newspaper lead/memo, then back to PT.
  const leadPt = await page.locator('.newspaper-lead').innerText();
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-en"]').click();
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  if ((await page.locator('.newspaper-lead').innerText()) !== 'THE SANTA MARIA IS STILL MISSING') throw new Error('turn-0 briefing lead not in English');
  if (!(await page.locator('.newspaper-edition').innerText()).trim().toLowerCase().startsWith('portugal ·')) throw new Error('turn-0 EN newspaper edition should start with Portugal');
  if (!(await page.locator('.briefing-screen h1').innerText()).includes('January — April 1961')) throw new Error('turn-0 briefing period not in English');
  if ((await page.locator('[data-testid="en-note"]').count()) !== 0) throw new Error('translated turn-0 briefing should not show fallback notice');
  const memoEn = await page.locator('.memo-subject').innerText();
  if (!memoEn.includes('Province of Angola')) throw new Error('turn-0 memo not in English: ' + memoEn);
  await shot('05b-briefing-1961-I-en');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-pt"]').click();
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  if ((await page.locator('.newspaper-lead').innerText()) !== leadPt) throw new Error('briefing did not return to Portuguese');
  log.push('EN narrative ok: turn-0 briefing lead/memo translated -> back to PT');
  log.push('briefing 1961-I ok');
  // Historical sentiments card: six currents, including the monarchists, with bands.
  const sentimentRows = await page.locator('[data-testid="sentiments-card"] .sentiment-row').count();
  if (sentimentRows !== 6) throw new Error('expected 6 historical sentiments on the briefing, got ' + sentimentRows);
  const sentimentText = await page.locator('[data-testid="sentiments-card"]').innerText();
  if (!sentimentText.includes('Monárquicos e Causa do Rei')) throw new Error('monarchist sentiment missing from briefing: ' + sentimentText.slice(0, 120));
  if (!sentimentText.includes('Sentimentos históricos')) throw new Error('sentiments card title missing');
  const monarBand = await page.locator('[data-sentiment="monarquicos"] .sentiment-band').innerText();
  if (!/latente/i.test(monarBand)) throw new Error('unexpected monarchist band at start: ' + monarBand);
  await page.locator('[data-testid="sentiments-card"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await shot('05c-briefing-sentiments', { target: '[data-testid="sentiments-card"]' });
  await page.evaluate(() => window.scrollTo(0, 0));
  log.push('historical sentiments card ok: 6 currents (monarchists: ' + monarBand.replace(/\s+/g, ' ').trim() + ')');

  const requestPicks = {
    req_estrada: 'sim',
    req_helicopteros: 'parcial',
    req_missoes: 'sim',
    req_escola: 'sim',
    req_milicias: 'nao',
    req_pide: 'nao',
    req_estudantes: 'sim',
    req_guine_defesa: 'sim',
    req_mendes_licencas: 'sim',
    req_silvino_aldeamentos: 'sim',
    req_mbala_professores: 'sim',
    req_nogueira_183: 'amnistia',
    req_aida_nomes: 'sim',
    req_mendes_enfermaria: 'parcial',
    req_mbala_livros: 'parcial',
    req_schulz_quadricula: 'parcial',
    req_silvino_leste: 'parcial',
    req_almeida_norte: 'parcial',
    req_aida_feridos: 'parcial',
    req_lobo_delgado: 'nao',
    req_padre_escolas_1965: 'parcial',
    req_almeida_planalto: 'parcial',
    req_amelia_escola: 'parcial',
    req_nogueira_udi: 'sancoes',
    req_mendes_natal_1965: 'parcial',
    req_mendes_unita: 'parcial',
    req_mbala_bolsas: 'parcial',
    req_schulz_tropas: 'parcial',
    req_aida_desertores: 'amnistia',
    req_nogueira_226: 'gesto',
    req_rebocho_1966: 'parcial',
    req_rebocho_leste: 'parcial',
    req_padre_1967: 'parcial',
    req_lobo_mocambique: 'nao',
    req_amelia_1967: 'parcial',
    req_almeida_tete: 'parcial',
    req_aida_cheias: 'parcial',
    req_schulz_1968: 'parcial',
    req_mbala_1968: 'parcial',
    req_spinola_guine: 'parcial',
    req_rebocho_1968: 'parcial',
    req_nogueira_1968: 'abertura',
    req_mbala_escola_1968: 'parcial',
    req_mbala_1969: 'parcial',
    req_mendes_1969: 'parcial',
    req_spinola_1970: 'parcial',
    req_rebocho_1970: 'parcial',
    req_aida_1971: 'servico_civico',
    req_lobo_1971: 'nao',
    req_senghor_1972: 'negociar',
    req_amelia_1972: 'parcial',
    req_mendes_1973: 'rever',
    req_mbala_1973: 'parcial',
    req_mendes_1974: 'parcial',
    req_mbala_1974: 'parcial',
    req_prec_pcp: 'incluir',
    req_prec_descolonizacao: 'negociar',
    req_prec_seguranca: 'limitar',
    req_prec_economia: 'moderar',
    req_prec_resultados: 'governar_ps',
    req_prec_retornados: 'acolher',
    req_prec_verao: 'legalidade',
    req_prec_norte: 'pacto_norte',
    req_prec_constituicao: 'compromisso',
    req_prec_presidencia: 'eleicoes',
  };
  const exerciseSkipAllTheatres = async (label) => {
    if (theatrePacing.skipAll) return;
    const storageState = await context.storageState();
    const skipContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'pt-PT',
      deviceScaleFactor: 1,
      storageState,
    });
    const skipPage = await skipContext.newPage();
    skipPage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`skip-all: ${m.text()}`);
    });
    skipPage.on('pageerror', (e) => consoleErrors.push(`skip-all pageerror: ${e.message}`));
    const readSkipState = () => skipPage.evaluate(() => {
      const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
      const key = slot === 'slot2'
        ? 'guerra-colonial-save-slot-2'
        : slot === 'slot3'
          ? 'guerra-colonial-save-slot-3'
          : 'guerra-colonial-save-v1';
      const parsed = JSON.parse(localStorage.getItem(key) ?? 'null');
      const state = parsed?.state ?? parsed;
      return {
        key,
        turn: state?.turn ?? null,
        phase: state?.phase ?? null,
        queue: state?.theatreQueue?.length ?? -1,
      };
    });
    try {
      await skipPage.goto(BASE_URL, { waitUntil: 'networkidle' });
      await skipPage.getByRole('button', { name: 'Continuar', exact: true }).click();
      await skipPage.waitForSelector('.theatre-screen');
      await skipPage.waitForSelector('[data-testid="skip-all-theatres"]');
      const before = await readSkipState();
      if (before.phase !== 'theatre' || before.queue < 2) {
        throw new Error('skip-all precondition failed: ' + JSON.stringify(before));
      }
      const skipButton = skipPage.locator('[data-testid="skip-all-theatres"]');
      if ((await skipButton.count()) !== 1) throw new Error('skip-all button missing in copied context');
      const suffix = label.replace(/[^a-z0-9-]/gi, '-');
      await shotOn(skipPage, `theatre-skip-all-before-${suffix}`);
      await skipButton.click();
      await skipPage.waitForFunction((key) => {
        const parsed = JSON.parse(localStorage.getItem(key) ?? 'null');
        const state = parsed?.state ?? parsed;
        return Boolean(
          state && state.phase !== 'theatre' && state.theatreQueue?.length === 0 &&
          !document.querySelector('.theatre-screen'),
        );
      }, before.key);
      const after = await readSkipState();
      if (after.phase === 'theatre' || after.queue !== 0 || (after.turn ?? -1) < (before.turn ?? 0)) {
        throw new Error('skip-all destination mismatch: ' + JSON.stringify({ before, after }));
      }
      await shotOn(skipPage, `theatre-skip-all-after-${suffix}`);
      theatrePacing.skipAll = { label, clicks: 1, screensSkipped: before.queue, before, after };
      log.push(`theatre skip-all ok: ${before.queue} screens, 1 click, turn ${before.turn} -> ${after.turn}, phase ${after.phase}`);
    } finally {
      await skipContext.close();
    }
  };

  const exerciseRenewalTurn = async () => {
    if (theatrePacing.renewalTurn) return;
    const storageState = await context.storageState();
    const readRenewalState = (p) => p.evaluate(() => {
      const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
      const key = slot === 'slot2'
        ? 'guerra-colonial-save-slot-2'
        : slot === 'slot3'
          ? 'guerra-colonial-save-slot-3'
          : 'guerra-colonial-save-v1';
      const parsed = JSON.parse(localStorage.getItem(key) ?? 'null');
      return { key, state: parsed?.state ?? parsed };
    });
    const waitForCueAdvance = (p, key, previousQueue) => p.waitForFunction(({ saveKey, queueLength }) => {
      const parsed = JSON.parse(localStorage.getItem(saveKey) ?? 'null');
      const state = parsed?.state ?? parsed;
      if (state?.phase === 'briefing') return Boolean(document.querySelector('.briefing-screen'));
      if (state?.phase !== 'theatre') return false;
      return state.theatreQueue?.length !== queueLength && Boolean(document.querySelector('.theatre-screen .section-title'));
    }, { saveKey: key, queueLength: previousQueue });
    const recordRenewalScreen = async (p) => {
      await p.waitForFunction(() => {
        const screen = document.querySelector('.theatre-screen');
        const title = screen?.querySelector('.section-title')?.textContent?.trim() ?? '';
        return Boolean(title && screen?.querySelector('[data-testid="theatre-map"], [data-testid="theatre-op-summary"], [data-testid="theatre-verification"]'));
      });
      return p.evaluate(() => {
        const screen = document.querySelector('.theatre-screen');
        return {
          title: screen?.querySelector('.section-title')?.textContent?.trim() ?? '',
          mode: screen?.querySelector('[data-testid="theatre-verification"]')
            ? 'verification'
            : screen?.querySelector('[data-testid="theatre-op-summary"]') ? 'summary' : 'full',
        };
      });
    };
    const runRenewal = async (mode) => {
      const renewalContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        locale: 'pt-PT',
        deviceScaleFactor: 1,
        storageState,
      });
      const p = await renewalContext.newPage();
      p.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(`renewal-${mode}: ${m.text()}`);
      });
      p.on('pageerror', (e) => consoleErrors.push(`renewal-${mode} pageerror: ${e.message}`));
      try {
        await p.goto(BASE_URL, { waitUntil: 'networkidle' });
        await p.getByRole('button', { name: 'Continuar', exact: true }).click();
        await p.waitForSelector('.warroom-screen');
        await wrStepOn(p, 2);
        const op = p.locator('[data-op="op_guine_patrulhas"]');
        if (!(await op.isEnabled())) throw new Error(`renewal-${mode}: concluded operation is not renewable`);
        const before = await readRenewalState(p);
        const previous = before.state?.operationProgress?.op_guine_patrulhas;
        if (before.state?.turn !== 8 || previous?.status !== 'concluida') {
          throw new Error(`renewal-${mode} precondition failed: ` + JSON.stringify({ turn: before.state?.turn, previous }));
        }
        const warroomSurface = await measureSurfaceOn(p, `theatre-renewal-${mode}-warroom`);
        let councilClicks = 0;
        let theatreClicks = 0;
        await op.click();
        councilClicks += 1;
        await p.locator('[data-action="resolve"]').click();
        councilClicks += 1;
        await p.waitForSelector('.report-screen');
        const reportSurface = await measureSurfaceOn(p, `theatre-renewal-${mode}-report`);
        const report = await readRenewalState(p);
        const launched = report.state?.operationProgress?.op_guine_patrulhas;
        if (launched?.startedTurn !== 8 || !report.state?.lastOrders?.operacoes?.includes('op_guine_patrulhas')) {
          throw new Error(`renewal-${mode} did not authorise a new paid lifecycle: ` + JSON.stringify(launched));
        }
        await p.locator('[data-action="next-turn"]').click();
        councilClicks += 1;
        await p.waitForSelector('.theatre-screen');
        const initial = await readRenewalState(p);
        const queueAtStart = initial.state?.theatreQueue?.length ?? 0;
        if (queueAtStart < 2) throw new Error(`renewal-${mode} expected a shared queue, got ${queueAtStart}`);
        const theatreScreens = [];
        let firstSurface = null;
        if (mode === 'skip') {
          theatreScreens.push(await recordRenewalScreen(p));
          firstSurface = await measureSurfaceOn(p, 'theatre-renewal-skip-first');
          await shotOn(p, 'theatre-renewal-skip-first');
          await p.locator('[data-testid="skip-all-theatres"]').click();
          theatreClicks += 1;
          await p.waitForSelector('.briefing-screen');
        } else {
          let guard = 0;
          while ((await p.locator('.theatre-screen').count()) > 0) {
            guard += 1;
            if (guard > 10) throw new Error('renewal-manual theatre drain did not terminate');
            theatreScreens.push(await recordRenewalScreen(p));
            if (theatreScreens.length === 1) {
              firstSurface = await measureSurfaceOn(p, 'theatre-renewal-manual-first');
              await shotOn(p, 'theatre-renewal-manual-first');
            }
            const beforeCue = await readRenewalState(p);
            const previousQueue = beforeCue.state?.theatreQueue?.length ?? 0;
            const reveal = p.locator('[data-action="skip-theatre"]');
            if ((await reveal.count()) === 1) {
              await reveal.click();
              theatreClicks += 1;
              await p.waitForSelector('[data-testid="theatre-verification"]');
              theatreScreens.push(await recordRenewalScreen(p));
            }
            const next = p.locator('[data-action="next-theatre"]');
            if ((await next.count()) !== 1) throw new Error('renewal-manual Continue action missing');
            await next.click();
            theatreClicks += 1;
            await waitForCueAdvance(p, beforeCue.key, previousQueue);
          }
          await p.waitForSelector('.briefing-screen');
        }
        const after = await readRenewalState(p);
        if (after.state?.phase !== 'briefing' || after.state?.turn !== 9 || after.state?.theatreQueue?.length !== 0) {
          throw new Error(`renewal-${mode} destination mismatch: ` + JSON.stringify({ phase: after.state?.phase, turn: after.state?.turn, queue: after.state?.theatreQueue }));
        }
        const destinationSurface = await measureSurfaceOn(p, `theatre-renewal-${mode}-destination`);
        await shotOn(p, `theatre-renewal-${mode}-destination`);
        return {
          mode,
          previousStartedTurn: previous.startedTurn,
          renewedStartedTurn: launched.startedTurn,
          queueAtStart,
          councilClicks,
          theatreClicks,
          clicks: councilClicks + theatreClicks,
          reportScreens: 1,
          theatreScreens,
          screens: 1 + theatreScreens.length,
          warroomSurface,
          reportSurface,
          firstSurface,
          destinationSurface,
          finalState: after.state,
        };
      } finally {
        await renewalContext.close();
      }
    };
    const manual = await runRenewal('manual');
    const skip = await runRenewal('skip');
    if (JSON.stringify(manual.finalState) !== JSON.stringify(skip.finalState)) {
      throw new Error('renewal manual and skip-all paths produced different game states');
    }
    const manualEvidence = { ...manual };
    const skipEvidence = { ...skip };
    delete manualEvidence.finalState;
    delete skipEvidence.finalState;
    theatrePacing.renewalTurn = {
      opId: 'op_guine_patrulhas',
      turn: 8,
      metricScope: 'Renewal authorisation in the turn-8 War Room to the turn-9 briefing. Screens count the fresh report plus theatre cue/verification screens, excluding War Room and destination. Clicks count renewal, resolve, report-next and theatre actions, excluding the initial start-menu Continue. Scripted counts are not human task-time or misclick rates.',
      manual: manualEvidence,
      skipAll: skipEvidence,
      finalStatesMatch: true,
    };
    log.push(`theatre renewal ok: manual ${manualEvidence.screens} screens/${manualEvidence.clicks} clicks; skip-all ${skipEvidence.screens} screens/${skipEvidence.clicks} clicks; identical final state`);
  };

  const exerciseGuidedMapFocus = async (guidedSave) => {
    const guidedContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'pt-PT',
      deviceScaleFactor: 1,
    });
    await guidedContext.addInitScript(({ save }) => {
      localStorage.clear();
      localStorage.setItem('guerra-colonial-guided-v1', save);
    }, { save: guidedSave });
    const guidedPage = await guidedContext.newPage();
    guidedPage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`guided-map-focus: ${m.text()}`);
    });
    guidedPage.on('pageerror', (e) => consoleErrors.push(`guided-map-focus pageerror: ${e.message}`));
    try {
      await guidedPage.goto(BASE_URL, { waitUntil: 'networkidle' });
      await guidedPage.locator('[data-testid="start-guided"]').click();
      await guidedPage.waitForSelector('.theatre-screen');
      await guidedPage.waitForSelector('[data-testid="theatre-map"]');
      if ((await guidedPage.locator('[data-testid="theatre-op-summary"]').count()) !== 0) {
        throw new Error('guided first cue did not start with the full map');
      }
      await guidedPage.locator('[data-action="next-theatre"]').click();
      await guidedPage.waitForSelector('[data-testid="theatre-op-summary"]');
      await guidedPage.locator('[data-action="show-full-theatre"]').click();
      await guidedPage.waitForSelector('[data-testid="theatre-map"]');
      const focus = await guidedPage.evaluate(() => ({
        tag: document.activeElement?.tagName ?? '',
        className: String(document.activeElement?.className ?? ''),
        text: document.activeElement?.textContent?.trim() ?? '',
      }));
      if (focus.tag !== 'H1' || !focus.className.includes('section-title')) {
        throw new Error('guided full map did not focus the phase heading: ' + JSON.stringify(focus));
      }
      theatrePacing.guidedMapFocus = focus;
      log.push('theatre guided map focus ok: phase heading receives focus after optional full map');
    } finally {
      await guidedContext.close();
    }
  };

  const exerciseSameOperationSummary = async () => {
    if (theatrePacing.sameOperation) return;
    const storageState = await context.storageState();
    const sameContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'pt-PT',
      deviceScaleFactor: 1,
      storageState,
    });
    const samePage = await sameContext.newPage();
    samePage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`same-operation: ${m.text()}`);
    });
    samePage.on('pageerror', (e) => consoleErrors.push(`same-operation pageerror: ${e.message}`));
    try {
      await samePage.goto(BASE_URL, { waitUntil: 'networkidle' });
      await samePage.getByRole('button', { name: 'Continuar', exact: true }).click();
      await samePage.waitForSelector('.warroom-screen');
      await samePage.locator('[data-testid="wr-step-2"]').click();
      const routine = samePage.locator('[data-plan-panel="op_marosca"] [data-plan-cover="rotina"]');
      if ((await routine.getAttribute('aria-pressed')) !== 'true') {
        throw new Error('same-operation copied draft did not restore the routine cover');
      }
      await samePage.locator('[data-action="resolve"]').click();
      await samePage.waitForSelector('.report-screen');
      await samePage.locator('[data-action="next-turn"]').click();
      await samePage.waitForSelector('.theatre-screen');
      await samePage.waitForSelector('[data-testid="theatre-map"]');
      await samePage.waitForSelector('[data-testid="skip-all-theatres"]');
      const firstTitle = await samePage.locator('.theatre-screen .section-title').innerText();
      if (!firstTitle.includes('Marosca — a madrugada de Tete')) {
        throw new Error('same-operation first cue mismatch: ' + firstTitle);
      }
      if ((await samePage.locator('[data-testid="theatre-map"]').count()) !== 1 ||
        (await samePage.locator('[data-testid="theatre-op-summary"]').count()) !== 0) {
        throw new Error('same-operation first cue did not start with the full map');
      }
      await shotOn(samePage, 'theatre-same-op-01-first-full');
      const guidedSave = await samePage.evaluate(() => {
        const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
        const key = slot === 'slot2'
          ? 'guerra-colonial-save-slot-2'
          : slot === 'slot3'
            ? 'guerra-colonial-save-slot-3'
            : 'guerra-colonial-save-v1';
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const state = parsed?.state ?? parsed;
        const guided = { ...state, guided: true };
        return JSON.stringify(parsed?.state ? { ...parsed, state: guided } : guided);
      });
      if (!guidedSave) throw new Error('same-operation guided save could not be captured');
      await samePage.locator('[data-action="skip-theatre"]').click();
      await samePage.waitForSelector('[data-testid="theatre-verification"]');
      await samePage.locator('[data-action="next-theatre"]').click();
      await samePage.waitForSelector('[data-testid="theatre-op-summary"]');
      await samePage.waitForFunction(() =>
        document.querySelector('[data-testid="theatre-op-summary"]')?.textContent?.includes('Operação exposta'),
      );
      const summary = samePage.locator('[data-testid="theatre-op-summary"]');
      const summaryText = await summary.innerText();
      if (!summaryText.includes('Marosca — o que se soube em Londres') || !summaryText.includes('Operação exposta')) {
        throw new Error('same-operation summary lost exposure/outcome context: ' + summaryText.slice(0, 240));
      }
      if ((await samePage.locator('[data-testid="theatre-map"]').count()) !== 0 ||
        (await samePage.locator('[data-action="next-theatre"]').count()) !== 1) {
        throw new Error('same-operation second cue is not a compact continuable summary');
      }
      await shotOn(samePage, 'theatre-same-op-02-repeat-summary');
      await samePage.locator('[data-action="show-full-theatre"]').click();
      await samePage.waitForSelector('[data-testid="theatre-map"]');
      await shotOn(samePage, 'theatre-same-op-03-optional-full-map');
      theatrePacing.sameOperation = {
        opId: 'op_marosca',
        turn: 27,
        firstCue: 'full',
        secondCue: 'summary',
        summaryExposurePreserved: true,
        optionalFullMap: true,
        screens: 2,
      };
      log.push('theatre same-operation ok: first cue full, repeat cue compact with exposure preserved, optional full map works');
      await exerciseGuidedMapFocus(guidedSave);
    } finally {
      await sameContext.close();
    }
  };

  const exerciseTheatreAdvanceGuard = async () => {
    if (theatrePacing.advanceGuard) return;
    await page.waitForSelector('.theatre-screen');
    const guidedSave = await page.evaluate(() => {
      const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
      const key = slot === 'slot2'
        ? 'guerra-colonial-save-slot-2'
        : slot === 'slot3'
          ? 'guerra-colonial-save-slot-3'
          : 'guerra-colonial-save-v1';
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const state = parsed?.state ?? parsed;
      const guided = { ...state, guided: true };
      return JSON.stringify(parsed?.state ? { ...parsed, state: guided } : guided);
    });
    if (!guidedSave) throw new Error('advance-guard guided save could not be captured');
    const guardContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'pt-PT',
      deviceScaleFactor: 1,
    });
    await guardContext.addInitScript(({ save }) => {
      localStorage.clear();
      localStorage.setItem('guerra-colonial-guided-v1', save);
    }, { save: guidedSave });
    const guardPage = await guardContext.newPage();
    guardPage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`advance-guard: ${m.text()}`);
    });
    guardPage.on('pageerror', (e) => consoleErrors.push(`advance-guard pageerror: ${e.message}`));
    const readState = () => guardPage.evaluate(() => {
      const raw = localStorage.getItem('guerra-colonial-guided-v1');
      const parsed = JSON.parse(raw ?? 'null');
      const state = parsed?.state ?? parsed;
      return {
        phase: state?.phase ?? null,
        turn: state?.turn ?? null,
        guided: state?.guided === true,
        queue: state?.theatreQueue?.map((cue) => cue.sceneId) ?? [],
      };
    });
    try {
      await guardPage.goto(BASE_URL, { waitUntil: 'networkidle' });
      await guardPage.locator('[data-testid="start-guided"]').click();
      await guardPage.waitForSelector('.theatre-screen [data-testid="theatre-verification"]');
      const initial = await readState();
      if (
        initial.phase !== 'theatre' || initial.turn !== 26 || !initial.guided ||
        initial.queue.join(',') !== 'nogordio_tete,marverde_eco'
      ) {
        throw new Error('advance-guard precondition failed: ' + JSON.stringify(initial));
      }
      await guardPage.evaluate(() => {
        const original = performance.now.bind(performance);
        let value = 100000;
        window.__advanceGuardOriginalNow = original;
        window.__advanceGuardSetNow = (next) => { value = next; };
        performance.now = () => value;
      });
      await guardPage.locator('[data-action="next-theatre"]').click();
      await guardPage.waitForSelector('.theatre-screen [data-testid="theatre-verification"]');
      await guardPage.waitForFunction(() =>
        document.querySelector('.theatre-screen .section-title')?.textContent?.includes('Mar Verde — o que se soube'),
      );
      await guardPage.evaluate(() => window.__advanceGuardSetNow(100348));
      await guardPage.locator('[data-action="next-theatre"]').dispatchEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 2,
      });
      await guardPage.waitForSelector('.briefing-screen');
      const rapid = await readState();
      if (rapid.phase !== 'briefing' || rapid.turn !== 27 || rapid.queue.length !== 0) {
        throw new Error('identity-independent Continue guard dropped a new cue: ' + JSON.stringify(rapid));
      }
      theatrePacing.advanceGuard = {
        initialQueue: initial.queue,
        simulatedDeltaMs: 348,
        secondClickDetail: 2,
        destination: { phase: rapid.phase, turn: rapid.turn, queue: rapid.queue },
      };
      log.push('theatre advance guard ok: guided cues advance at a simulated 348 ms gap with second-click detail 2');
    } finally {
      await guardPage.evaluate(() => {
        if (window.__advanceGuardOriginalNow) performance.now = window.__advanceGuardOriginalNow;
        delete window.__advanceGuardOriginalNow;
        delete window.__advanceGuardSetNow;
      }).catch(() => undefined);
      await guardContext.close();
    }
  };

  const readMapGeometryOn = async (p, testId = 'theatre-map') => {
    await p.evaluate(({ mapTestId, timeout }) => new Promise((resolve, reject) => {
      const started = performance.now();
      let previous = null;
      const frame = () => {
        const svg = document.querySelector(`[data-testid="${mapTestId}"] svg.theatre-map-svg`);
        const ctm = svg?.getScreenCTM();
        const rect = svg?.getBoundingClientRect();
        const current = ctm && rect
          ? [ctm.a, ctm.b, ctm.c, ctm.d, ctm.e, ctm.f, rect.left, rect.top, rect.width, rect.height]
          : null;
        if (current && previous && current.every((value, index) => Math.abs(value - previous[index]) < 0.05)) {
          resolve(true);
          return;
        }
        previous = current;
        if (performance.now() - started > timeout) {
          reject(new Error('map geometry did not stabilise for ' + mapTestId));
          return;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }), { mapTestId: testId, timeout: CAPTURE_CONDITION_TIMEOUT });
    return p.evaluate((mapTestId) => {
      const root = document.querySelector(`[data-testid="${mapTestId}"]`);
      const svg = root?.querySelector('svg.theatre-map-svg');
      const ctm = svg?.getScreenCTM();
      if (!root || !svg || !ctm) return null;
      const project = (x, y, matrix = ctm) => {
        const point = new DOMPoint(x, y).matrixTransform(matrix);
        return { x: point.x, y: point.y };
      };
      const points = [...root.querySelectorAll('[data-map-point]')].flatMap((group) => {
        const x = Number(group.getAttribute('data-map-x'));
        const y = Number(group.getAttribute('data-map-y'));
        const id = group.getAttribute('data-map-point') ?? '';
        return id && Number.isFinite(x) && Number.isFinite(y) ? [{ id, ...project(x, y) }] : [];
      });
      const routes = [...root.querySelectorAll('polyline[data-map-route]')].flatMap((polyline) => {
        const matrix = polyline.getScreenCTM();
        if (!matrix) return [];
        const vertices = (polyline.getAttribute('points') ?? '').trim().split(/\s+/).flatMap((pair) => {
          const [x, y] = pair.split(',').map(Number);
          return Number.isFinite(x) && Number.isFinite(y) ? [project(x, y, matrix)] : [];
        });
        const id = polyline.getAttribute('data-map-route') ?? '';
        return id && vertices.length > 1 ? [{ id, points: vertices }] : [];
      });
      const region = root.closest('[data-map-region]')?.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      let visible = {
        left: Math.max(0, svgRect.left),
        top: Math.max(0, svgRect.top),
        right: Math.min(innerWidth, svgRect.right),
        bottom: Math.min(innerHeight, svgRect.bottom),
      };
      for (let el = svg.parentElement; el && el !== document.body; el = el.parentElement) {
        const style = getComputedStyle(el);
        if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
        const rect = el.getBoundingClientRect();
        visible = {
          left: Math.max(visible.left, rect.left),
          top: Math.max(visible.top, rect.top),
          right: Math.min(visible.right, rect.right),
          bottom: Math.min(visible.bottom, rect.bottom),
        };
      }
      return {
        testId: mapTestId,
        points,
        routes,
        region: region ? { left: region.left, right: region.right, top: region.top, bottom: region.bottom } : null,
        svgRect: { left: svgRect.left, right: svgRect.right, top: svgRect.top, bottom: svgRect.bottom },
        visibleRect: visible,
        camera: root.querySelector('.theatre-map-content')?.getAttribute('viewBox') ?? '',
      };
    }, testId);
  };

  const mapTargetCandidates = (geometry, x, y, radius = 22) => {
    const candidates = [];
    const consider = (kind, id, distance) => {
      if (distance <= radius) candidates.push({ kind, id, distance });
    };
    const segmentDistance = (a, b) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const lengthSquared = dx * dx + dy * dy;
      const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lengthSquared));
      return Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy));
    };
    for (const point of geometry.points) consider('point', point.id, Math.hypot(x - point.x, y - point.y));
    for (const route of geometry.routes) {
      for (let index = 0; index < route.points.length - 1; index += 1) {
        consider('route', route.id, segmentDistance(route.points[index], route.points[index + 1]));
      }
    }
    return candidates.sort((a, b) => a.distance - b.distance);
  };

  const POINT_HIT_PRIORITY_BIAS_PX = 4;

  const mapClickProbe = (geometry, x, y, radius = 22) => {
    const candidates = mapTargetCandidates(geometry, x, y, radius);
    const points = candidates.filter((candidate) => candidate.kind === 'point');
    const routes = candidates.filter((candidate) => candidate.kind === 'route');
    const point = points[0] ?? null;
    const route = routes[0] ?? null;
    let expected = point ?? route;
    let margin = Infinity;
    if (point && route) {
      if (point.distance <= route.distance + POINT_HIT_PRIORITY_BIAS_PX) {
        expected = point;
        margin = route.distance + POINT_HIT_PRIORITY_BIAS_PX - point.distance;
      } else {
        expected = route;
        margin = point.distance - route.distance - POINT_HIT_PRIORITY_BIAS_PX;
      }
    }
    const sameKindRunnerUp = expected?.kind === 'point' ? points[1] : routes[1];
    if (expected && sameKindRunnerUp) margin = Math.min(margin, sameKindRunnerUp.distance - expected.distance);
    return { expected, margin, ambiguous: Boolean(expected && margin < 0.05) };
  };

  const expectedMapTarget = (geometry, x, y, radius = 22) => mapClickProbe(geometry, x, y, radius).expected;

  const mapRouteFractionPoint = (route, fraction) => {
    const lengths = route.points.slice(0, -1).map((point, index) => {
      const next = route.points[index + 1];
      return Math.hypot(next.x - point.x, next.y - point.y);
    });
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let remaining = total * fraction;
    for (let index = 0; index < lengths.length; index += 1) {
      if (remaining <= lengths[index] || index === lengths.length - 1) {
        const a = route.points[index];
        const b = route.points[index + 1];
        const t = lengths[index] === 0 ? 0 : Math.max(0, Math.min(1, remaining / lengths[index]));
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      remaining -= lengths[index];
    }
    return null;
  };

  const clickMapExpectationOn = async (p, geometry, x, y, view = 'inline', close = true) => {
    const quantizedX = Math.fround(x);
    const quantizedY = Math.fround(y);
    const { expected, margin, ambiguous } = mapClickProbe(geometry, quantizedX, quantizedY);
    if (!expected) throw new Error('proof click has no expected map target: ' + JSON.stringify({ x: quantizedX, y: quantizedY, view }));
    if (ambiguous) {
      throw new Error('ambiguous theatre proof click: ' + JSON.stringify({ x: quantizedX, y: quantizedY, view, expected, margin }));
    }
    const clip = geometry.visibleRect;
    if (clip && (quantizedX < clip.left || quantizedX > clip.right || quantizedY < clip.top || quantizedY > clip.bottom)) {
      throw new Error('proof click outside visible map clip: ' + JSON.stringify({ x: quantizedX, y: quantizedY, view, clip }));
    }
    x = quantizedX;
    y = quantizedY;
    const mapTestId = view === 'expanded' ? 'theatre-map-expanded' : 'theatre-map';
    const before = await p.evaluate((testId) =>
      document.querySelector(`[data-testid="${testId}"] .theatre-map-content`)?.getAttribute('viewBox') ?? '', mapTestId);
    await p.mouse.click(x, y);
    await p.waitForSelector(`[data-testid="theatre-map-selection-${view}"]`);
    const actual = await p.evaluate(({ viewName, testId }) => {
      const inspector = document.querySelector(`[data-testid="theatre-map-inspector-${viewName}"]`);
      const pressed = inspector?.querySelector('[aria-pressed="true"]');
      return {
        kind: pressed?.hasAttribute('data-map-inspect-point') ? 'point' : pressed?.hasAttribute('data-map-inspect-route') ? 'route' : '',
        id: pressed?.getAttribute('data-map-inspect-point') ?? pressed?.getAttribute('data-map-inspect-route') ?? '',
        camera: document.querySelector(`[data-testid="${testId}"] .theatre-map-content`)?.getAttribute('viewBox') ?? '',
      };
    }, { viewName: view, testId: mapTestId });
    if (actual.kind !== expected.kind || actual.id !== expected.id || actual.camera !== before) {
      throw new Error('theatre geometric click mismatch: ' + JSON.stringify({ expected, actual, before, x, y, view }));
    }
    if (close) {
      await p.keyboard.press('Escape');
      await p.waitForSelector(`[data-testid="theatre-map-selection-${view}"]`, { state: 'detached' });
    }
    return expected;
  };

  const exerciseMobileTheatreMaps = async () => {
    if (theatrePacing.mobileMaps) return;
    await page.waitForSelector('.theatre-screen');
    const storageState = await context.storageState();
    const results = [];
    for (const test of [{ label: '132', fontScale: 1.32 }, { label: '200', fontScale: 2 }]) {
      const mobileContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        locale: 'pt-PT',
        deviceScaleFactor: 1,
        hasTouch: true,
        storageState,
      });
      await mobileContext.addInitScript(({ fontScale }) => {
        localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale, reduceMotion: true }));
      }, { fontScale: test.fontScale });
      const mobilePage = await mobileContext.newPage();
      mobilePage.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(`mobile-map-${test.label}: ${m.text()}`);
      });
      mobilePage.on('pageerror', (e) => consoleErrors.push(`mobile-map-${test.label} pageerror: ${e.message}`));
      try {
        await mobilePage.goto(BASE_URL, { waitUntil: 'networkidle' });
        await mobilePage.getByRole('button', { name: 'Continuar', exact: true }).click();
        await mobilePage.waitForSelector('[data-testid="theatre-map"]');
        await mobilePage.locator('[data-testid="theatre-map-expand"]').click();
        await mobilePage.waitForSelector('[data-testid="theatre-map-dialog"]');
        await mobilePage.waitForFunction(() => {
          const backdrop = document.querySelector('.theatre-map-backdrop');
          return backdrop && getComputedStyle(backdrop).opacity === '1';
        });
        const metrics = await mobilePage.evaluate(() => {
          const dialog = document.querySelector('[data-testid="theatre-map-dialog"]');
          const head = dialog?.querySelector('.theatre-map-modal-head');
          const close = dialog?.querySelector('[data-testid="theatre-map-close"]');
          const legend = dialog?.querySelector('.theatre-legend');
          const root = dialog?.querySelector('[data-testid="theatre-map-expanded"] svg.theatre-map-svg');
          const nested = root?.querySelector(':scope > svg.theatre-map-content');
          const d = dialog?.getBoundingClientRect();
          const h = head?.getBoundingClientRect();
          const r = close?.getBoundingClientRect();
          const hit = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
          return {
            dialog: d ? { left: d.left, right: d.right, top: d.top, bottom: d.bottom } : null,
            head: h ? { left: h.left, right: h.right, scrollWidth: head.scrollWidth, clientWidth: head.clientWidth } : null,
            close: r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height } : null,
            closeHit: Boolean(close && hit && close.contains(hit)),
            dialogScrollWidth: dialog?.scrollWidth ?? 0,
            dialogClientWidth: dialog?.clientWidth ?? 0,
            documentOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            viewport: { width: innerWidth, height: innerHeight },
            legendOverflowY: legend ? getComputedStyle(legend).overflowY : '',
            legendTabIndex: legend?.getAttribute('tabindex') ?? '',
            inspectorButton: (() => {
              const button = dialog?.querySelector('[data-map-inspect-point]');
              const rect = button?.getBoundingClientRect();
              return rect ? { width: rect.width, height: rect.height } : null;
            })(),
            rootInset: Boolean(root?.querySelector(':scope > .theatre-inset')),
            nestedInset: Boolean(nested?.querySelector('.theatre-inset')),
          };
        });
        const brokenWords = await brokenLegendWordsOn(mobilePage);
        const { dialog: d, head: h, close: r } = metrics;
        if (
          !d || !h || !r || !metrics.closeHit || metrics.documentOverflow || brokenWords.length > 0 ||
          r.left < d.left - 1 || r.right > d.right + 1 || r.top < d.top - 1 || r.bottom > d.bottom + 1 ||
          r.left < -1 || r.right > metrics.viewport.width + 1 || r.top < -1 || r.bottom > metrics.viewport.height + 1 ||
          r.height < 44 || h.scrollWidth > h.clientWidth + 1 ||
          metrics.dialogScrollWidth > metrics.dialogClientWidth + 1 ||
          metrics.legendOverflowY !== 'auto' || metrics.legendTabIndex !== '0' ||
          !metrics.inspectorButton || metrics.inspectorButton.height < 44 ||
          !metrics.rootInset || metrics.nestedInset
        ) {
          throw new Error(`mobile theatre map ${test.label} failed: ` + JSON.stringify({ metrics, brokenWords }));
        }
        const mobileInspectorButton = mobilePage.locator('[data-testid="theatre-map-dialog"] [data-map-inspect-point]').first();
        await mobileInspectorButton.focus();
        await mobilePage.keyboard.press('Enter');
        await mobilePage.waitForSelector('[data-testid="theatre-map-selection-expanded"]');
        const mobileInspectionOverflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        if (mobileInspectionOverflow) throw new Error(`mobile theatre inspection overflowed at ${test.label}`);
        await shotOn(mobilePage, `71a-theatre-map-mobile-${test.label}`);
        await mobilePage.keyboard.press('Escape');
        await mobilePage.waitForSelector('[data-testid="theatre-map-selection-expanded"]', { state: 'detached' });
        if ((await mobilePage.locator('[data-testid="theatre-map-dialog"]').count()) !== 1) {
          throw new Error(`mobile theatre Escape closed the dialog before details at ${test.label}`);
        }
        await mobilePage.keyboard.press('Escape');
        await mobilePage.waitForSelector('[data-testid="theatre-map-dialog"]', { state: 'detached' });
        await mobilePage.locator('.theatre-map-inspector-links summary').click();
        await mobilePage.locator('[data-testid="theatre-map-scroll"]').scrollIntoViewIfNeeded();
        const inlineMobile = await mobilePage.evaluate(() => {
          const inspector = document.querySelector('[data-testid="theatre-map-inspector-inline"]');
          const button = inspector?.querySelector('[data-map-inspect-point]');
          const rect = button?.getBoundingClientRect();
          const region = document.querySelector('[data-testid="theatre-map-scroll"]');
          return {
            documentOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            inspectorOverflow: inspector ? inspector.scrollWidth > inspector.clientWidth + 1 : true,
            buttonHeight: rect?.height ?? 0,
            touchAction: region ? getComputedStyle(region).touchAction : '',
          };
        });
        const mobileGeometry = await readMapGeometryOn(mobilePage);
        if (!mobileGeometry || mobileGeometry.points.length === 0) {
          throw new Error(`mobile drawn geometry missing at ${test.label}`);
        }
        const bounds = mobileGeometry.svgRect;
        const inside = (x, y) => x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
        for (const point of mobileGeometry.points) {
          if (!inside(point.x, point.y)) throw new Error(`mobile drawn point outside SVG at ${test.label}: ` + point.id);
        }
        const positions = mobileGeometry.points.flatMap((point) => [
          { x: point.x, y: point.y },
          { x: point.x - 20, y: point.y },
          { x: point.x + 20, y: point.y },
          { x: point.x, y: point.y - 20 },
          { x: point.x, y: point.y + 20 },
        ]).filter((position) => inside(position.x, position.y)).filter((position) => {
          const probe = mapClickProbe(mobileGeometry, Math.fround(position.x), Math.fround(position.y));
          return probe.expected && !probe.ambiguous;
        });
        const ambiguousCenters = mobileGeometry.points.filter((point) => {
          if (!inside(point.x, point.y)) return false;
          const probe = mapClickProbe(mobileGeometry, Math.fround(point.x), Math.fround(point.y));
          return !probe.expected || probe.ambiguous;
        });
        if (ambiguousCenters.length > 0) {
          throw new Error(`mobile ambiguous point centre at ${test.label}: ` + JSON.stringify(ambiguousCenters.map((point) => point.id)));
        }
        let checkedClicks = 0;
        for (const position of positions) {
          await clickMapExpectationOn(mobilePage, mobileGeometry, position.x, position.y);
          checkedClicks += 1;
        }
        const finalOverflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        if (
          inlineMobile.documentOverflow || inlineMobile.inspectorOverflow || inlineMobile.buttonHeight < 44 ||
          inlineMobile.touchAction !== 'pan-y' || finalOverflow || checkedClicks !== positions.length || checkedClicks === 0
        ) {
          throw new Error(`mobile inline theatre inspector failed at ${test.label}: ` + JSON.stringify({ inlineMobile, finalOverflow, checkedClicks, positionCount: positions.length }));
        }
        results.push({ fontScale: test.fontScale, metrics, brokenWords, inspection: true, inlineMobile: { ...inlineMobile, checkedClicks, positionCount: positions.length, finalOverflow } });
      } finally {
        await mobileContext.close();
      }
    }
    theatrePacing.mobileMaps = results;
    log.push('mobile theatre maps ok at 132%/200%: close visible and hit-testable, inspector buttons >=44px, drawn-geometry clicks at every point centre and unambiguous +/-20px offsets match independent nearest-target calculations, coarse pan-y, no overflow or split words, root inset and scrollable legend preserved');
  };

  const THEATRE_CAPTURE_BY_TITLE = {
    'Tridente — o desembarque': '71a-scene-tridente-teatro',
    'Tridente — Cachil e a retirada': '71b-scene-tridente-retirada',
    'Nó Górdio — o cerco': '72a-scene-no-gordio',
    'Nó Górdio — a FRELIMO desloca-se para Tete': '72b-scene-no-gordio-tete',
    'Mar Verde — a noite de Conacri': '72a-scene-mar-verde',
    'Mar Verde — o que se soube': '72b-scene-mar-verde-eco',
    'Mar Verde — a cobertura reservada': '72b-scene-mar-verde-eco',
    'Marosca — a cobertura reservada': '71k-scene-marosca-exposicao',
  };

  const resolveTheatre = async (photoName, expectations = [], expectationsByTitle = {}) => {
    let guard = 0;
    let expectedCaptureSeen = false;
    while ((await page.locator('.theatre-screen').count()) > 0) {
      await page.waitForSelector('.theatre-screen');
      await page.waitForFunction(() => {
        const screen = document.querySelector('.theatre-screen');
        if (!screen) return false;
        const heading = screen.querySelector('.section-title')?.textContent?.trim() ?? '';
        return (
          heading.length > 0 &&
          Boolean(
            screen.querySelector(
              '[data-testid="theatre-map"], [data-testid="theatre-op-summary"], [data-testid="theatre-verification"]',
            ),
          )
        );
      });
      if (guard === 0 && (await page.locator('[data-testid="skip-all-theatres"]').count()) > 0) {
        await exerciseSkipAllTheatres(photoName || 'theatre');
      }
      const title = await page.locator('.theatre-screen .section-title').innerText();
      await waitForAudioCue(page, 'theatre', `theatre:${title}`);
      const captureName = THEATRE_CAPTURE_BY_TITLE[title] ?? (title === expectations[0] ? photoName ?? '' : '');
      if (photoName && captureName === photoName) expectedCaptureSeen = true;
      const summaryCard = page.locator('[data-testid="theatre-op-summary"]');
      if ((await summaryCard.count()) > 0) {
        theatrePacing.summaries += 1;
        const summaryText = await summaryCard.innerText();
        if (!summaryText.includes('Resumo da operação')) {
          throw new Error('theatre operation summary copy missing for ' + title);
        }
        if (!summaryText.includes('Progresso') || !summaryText.includes('Resultado')) {
          throw new Error('theatre operation summary lacks progress/grade for ' + title);
        }
        if (captureName) await shot(captureName.replace(/-scene-/, '-theatre-summary-'));
        log.push(`theatre summary: ${title} -> optional full map`);
        const showFull = page.locator('[data-action="show-full-theatre"]');
        if ((await showFull.count()) !== 1) throw new Error('theatre summary full-map action missing for ' + title);
        await showFull.click();
        await page.waitForSelector('[data-testid="theatre-map"]');
      }
      const zoomAtCue = (await page.locator('[data-testid="theatre-zoom-readout"]').innerText()).trim();
      if (zoomAtCue !== '100%') throw new Error('theatre zoom did not start/reset at 100% on cue: ' + zoomAtCue);
      await page.waitForFunction(() => !document.querySelector('[data-testid="theatre-map-selection-inline"]'));
      const theatreCue = await page.evaluate(() => {
        const screen = document.querySelector('.theatre-screen');
        const map = screen?.querySelector('[data-testid="theatre-map"]');
        const timeline = screen?.querySelector('[data-testid="theatre-timeline"]');
        return {
          situation: screen?.querySelector('[data-testid="theatre-situation"]')?.textContent?.trim() ?? '',
          callouts: map?.querySelectorAll('.theatre-callout').length ?? 0,
          timelineCallouts: timeline?.querySelectorAll('.theatre-timeline-callouts li').length ?? 0,
          sourceRef: timeline?.querySelector('.theatre-callout-source')?.textContent?.trim() ?? '',
          cartouche: map?.querySelectorAll('.theatre-cartouche').length ?? 0,
          frame: map?.querySelectorAll('.theatre-frame').length ?? 0,
          key: map?.querySelectorAll('.theatre-key').length ?? 0,
        };
      });
      if (
        !theatreCue.situation || theatreCue.callouts < 1 || theatreCue.timelineCallouts < 1 ||
        !theatreCue.sourceRef || theatreCue.cartouche !== 1 || theatreCue.frame !== 1 || theatreCue.key !== 1
      ) {
        throw new Error('theatre V2 map/detail failed on ' + title + ': ' + JSON.stringify(theatreCue));
      }
      if (/research\/|\.md\b/.test(theatreCue.sourceRef)) {
        throw new Error('theatre callout exposes internal dossier path on ' + title + ': ' + theatreCue.sourceRef);
      }
      if (title === 'Patrulhas — as bolanhas e o Cacheu') {
        await checkMapPlacementOn(page, '[data-testid="theatre-map"]', 'Cacheu', 'guine_bolanhas');
        await page.locator('[data-testid="theatre-map-scroll"]').scrollIntoViewIfNeeded();
        const cacheuGeometry = await readMapGeometryOn(page);
        const cacheuPoint = cacheuGeometry?.points.find((point) => point.id === 'cacheu');
        if (!cacheuGeometry || !cacheuPoint) throw new Error('theatre Cacheu drawn point missing');
        const cacheuExpected = await clickMapExpectationOn(page, cacheuGeometry, cacheuPoint.x, cacheuPoint.y);
        if (cacheuExpected.kind !== 'point' || cacheuExpected.id !== 'cacheu') {
          throw new Error('theatre Cacheu cartouche regression: ' + JSON.stringify(cacheuExpected));
        }
        log.push('theatre Cacheu/cartouche regression ok: decorative layers do not swallow the drawn-point click and camera stays fixed');
      }
      if (captureName === '71m-scene-tete-frente') {
        await checkMapPlacementOn(page, '[data-testid="theatre-map"]', 'MALAWI', 'tete_frente');
      }
      if (captureName) await shot(captureName);
      if (captureName === '71a-scene-tridente-teatro' || captureName === '71b-scene-tridente-retirada') {
        const annotation = await checkGuineComoAnnotationSeparationOn(page, '[data-testid="theatre-map"]', captureName);
        await shot(`${captureName}-annotation-visible`);
        await restoreAnnotationProofCameraOn(page, '[data-testid="theatre-map"]', annotation.initialCamera, captureName);
      }
      if (captureName === '72a-scene-mar-verde' || captureName === '72b-scene-mar-verde-eco') {
        const annotation = await checkConakryDistanceAnnotationOn(page, '[data-testid="theatre-map"]', captureName);
        await shot(`${captureName}-annotation-visible`);
        await restoreAnnotationProofCameraOn(page, '[data-testid="theatre-map"]', annotation.initialCamera, captureName);
      }
      if (captureName === '71f-scene-viriato') {
        await page.getByRole('button', { name: 'Arquivo', exact: true }).click();
        await page.waitForSelector('.archive-modal');
        await page.keyboard.press('Escape');
        await page.waitForSelector('.archive-modal', { state: 'detached' });
        if ((await page.locator('[data-testid="theatre-map"]').count()) !== 1 || (await summaryCard.count()) !== 0) {
          throw new Error('theatre cue changed branch after opening/closing Archive: ' + title);
        }
        log.push('theatre overlay stability ok: full cue remains full after Archive open/close');
      }
      if (captureName === '71f-scene-viriato') {
        const zoomReadout = page.locator('[data-testid="theatre-zoom-readout"]');
        const zoomOutBtn = page.locator('[data-testid="theatre-zoom-out"]');
        const zoomInBtn = page.locator('[data-testid="theatre-zoom-in"]');
        const zoomResetBtn = page.locator('[data-testid="theatre-zoom-reset"]');
        const expandBtn = page.locator('[data-testid="theatre-map-expand"]');
        const mapRegion = page.locator('[data-testid="theatre-map-scroll"]');
        const cameraViewBox = () =>
          page.evaluate(
            () => document.querySelector('[data-testid="theatre-map"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
          );
        const waitForCameraChange = (previous) =>
          page.waitForFunction((prev) => {
            const current = document.querySelector('[data-testid="theatre-map"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
            return current !== '' && current !== prev;
          }, previous);
        const waitForCameraReset = (initial) =>
          page.waitForFunction((initialViewBox) => {
            const current = document.querySelector('[data-testid="theatre-map"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
            const readout = document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() ?? '';
            return current === initialViewBox && readout === '100%';
          }, initial);
        if ((await zoomReadout.innerText()).trim() !== '100%') throw new Error('theatre zoom initial readout not 100%');
        if (!(await zoomOutBtn.isDisabled()) || !(await zoomResetBtn.isDisabled()) || (await zoomInBtn.isDisabled())) {
          throw new Error('theatre zoom initial button states wrong');
        }
        const initialCamera = await cameraViewBox();
        const initialRoot = await page.evaluate(
          () => document.querySelector('[data-testid="theatre-map"] svg.theatre-map-svg')?.getAttribute('viewBox') ?? '',
        );
        if (!initialCamera || initialRoot !== '0 0 1000 640') {
          throw new Error('theatre map root/nested camera missing at rest: ' + JSON.stringify({ initialCamera, initialRoot }));
        }
        const rootStructure = await page.evaluate(() => {
          const root = document.querySelector('[data-testid="theatre-map"] svg.theatre-map-svg');
          const nested = root?.querySelector(':scope > svg.theatre-map-content');
          return {
            nestedRoutes: Boolean(nested?.querySelector('.theatre-routes')),
            nestedShapes: Boolean(nested?.querySelector('.theatre-shapes')),
            nestedPoints: Boolean(nested?.querySelector('.theatre-points')),
            nestedAnnotations: Boolean(nested?.querySelector('.theatre-annotations')),
            nestedInset: Boolean(nested?.querySelector('.theatre-inset')),
            rootInset: Boolean(root?.querySelector(':scope > .theatre-inset')),
            rootAnnotations: Boolean(root?.querySelector(':scope > .theatre-annotations')),
            rootPoints: Boolean(root?.querySelector(':scope > .theatre-points')),
            rootCallouts: Boolean(root?.querySelector(':scope > .theatre-callout-layer')),
            decorativePointerEvents: ['.theatre-inset', '.theatre-callout-layer', '.theatre-cartouche', '.theatre-stamp'].every((selector) => {
              const element = root?.querySelector(selector);
              return !element || getComputedStyle(element).pointerEvents === 'none';
            }),
          };
        });
        if (
          !rootStructure.nestedRoutes ||
          !rootStructure.nestedShapes ||
          rootStructure.nestedPoints ||
          rootStructure.nestedAnnotations ||
          rootStructure.nestedInset ||
          !rootStructure.rootInset ||
          !rootStructure.rootAnnotations ||
          !rootStructure.rootPoints ||
          !rootStructure.rootCallouts ||
          !rootStructure.decorativePointerEvents
        ) {
          throw new Error('theatre map root-space annotation structure failed: ' + JSON.stringify(rootStructure));
        }
        const labelGold = () =>
          page.evaluate(() => {
            const map = document.querySelector('[data-testid="theatre-map"]');
            const result = { active: 0, onscreenActive: 0, labeledOnscreen: 0, offscreenLabeled: 0 };
            for (const group of map?.querySelectorAll('.theatre-point.is-active') ?? []) {
              result.active += 1;
              const halo = group.querySelector('.theatre-point-halo');
              const x = Number(halo?.getAttribute('cx') ?? 'NaN');
              const y = Number(halo?.getAttribute('cy') ?? 'NaN');
              const onscreen = x >= -0.000001 && x <= 1000.000001 && y >= -0.000001 && y <= 640.000001;
              const labeled = Boolean(group.querySelector('.theatre-point-label'));
              if (onscreen) {
                result.onscreenActive += 1;
                if (labeled) result.labeledOnscreen += 1;
              } else if (labeled) {
                result.offscreenLabeled += 1;
              }
            }
            return result;
          });
        const expectLabelGold = (gold, label) => {
          if (
            gold.active < 1 ||
            gold.labeledOnscreen !== gold.onscreenActive ||
            gold.offscreenLabeled !== 0
          ) {
            throw new Error('theatre label golden count failed at ' + label + ': ' + JSON.stringify(gold));
          }
        };
        expectLabelGold(await labelGold(), '100%');
        const regionA11y = await page.evaluate(() => {
          const region = document.querySelector('[data-testid="theatre-map-scroll"]');
          const describedBy = region?.getAttribute('aria-describedby') ?? '';
          return {
            tabIndex: region?.getAttribute('tabindex') ?? '',
            description: describedBy ? document.getElementById(describedBy)?.textContent?.trim() ?? '' : '',
            hint: document.querySelector('[data-testid="theatre-map-scroll-hint"]')?.textContent?.trim() ?? '',
            liveRegion: Boolean(document.querySelector('[data-testid="theatre-map-inspector-inline"] [role="status"][aria-live="polite"]')),
          };
        });
        if (regionA11y.tabIndex !== '0' || !regionA11y.description || !regionA11y.hint || !regionA11y.liveRegion) {
          throw new Error('theatre map region accessibility failed: ' + JSON.stringify(regionA11y));
        }
        const pins = await page.evaluate(() => {
          const svgPins = [...document.querySelectorAll('[data-testid="theatre-map"] .theatre-mobile-pin')].map((pin) => ({
            point: pin.closest('[data-map-point]')?.getAttribute('data-map-point') ?? '',
            num: Number(pin.querySelector('.theatre-mobile-pin-num')?.textContent ?? '0'),
          }));
          const legendBadges = [...document.querySelectorAll('.theatre-mobile-pin-list .theatre-pin-badge')].map((badge) =>
            Number(badge.textContent ?? '0'),
          );
          return { svgPins, legendBadges };
        });
        const pinNumbers = pins.svgPins.map((pin) => pin.num).sort((a, b) => a - b);
        if (
          pins.svgPins.length < 1 ||
          pinNumbers.join(',') !== [...pins.legendBadges].sort((a, b) => a - b).join(',') ||
          Math.max(...pinNumbers) <= pinNumbers.length
        ) {
          throw new Error('theatre mobile pin numbering not preserved from full map: ' + JSON.stringify(pins));
        }
        const insetLabelSize = () =>
          page.evaluate(() => {
            const label = document.querySelector('[data-testid="theatre-map"] .theatre-inset-label');
            const rect = label?.getBoundingClientRect();
            return { width: rect?.width ?? 0, height: rect?.height ?? 0, text: label?.textContent ?? '' };
          });
        const initialInsetLabel = await insetLabelSize();
        if (!initialInsetLabel.text || initialInsetLabel.width <= 0 || initialInsetLabel.height <= 0) {
          throw new Error('theatre inset label missing at default camera: ' + JSON.stringify(initialInsetLabel));
        }
        const inspectionGeometry = await readMapGeometryOn(page);
        if (!inspectionGeometry || inspectionGeometry.points.length === 0) {
          throw new Error('theatre drawn geometry missing for direct inspection');
        }
        const inspectionPoint = inspectionGeometry.points[0];
        await clickMapExpectationOn(page, inspectionGeometry, inspectionPoint.x, inspectionPoint.y, 'inline', false);
        if ((await page.locator('[data-testid="theatre-map"] .theatre-point-selection').count()) !== 1) {
          throw new Error('theatre point selection ring missing after geometric click');
        }
        await shot('71f-theatre-map-point-inspection', { target: '[data-testid="theatre-map-inspector-inline"]' });
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-selection-inline"]', { state: 'detached' });
        const routeCandidate = inspectionGeometry.routes.flatMap((route) =>
          route.points.slice(0, -1).map((a, index) => {
            const b = route.points[index + 1];
            return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          }),
        ).find((candidate) => {
          const probe = mapClickProbe(inspectionGeometry, Math.fround(candidate.x), Math.fround(candidate.y));
          return probe.expected?.kind === 'route' && !probe.ambiguous;
        });
        if (!routeCandidate) throw new Error('theatre drawn route segment target missing');
        await clickMapExpectationOn(page, inspectionGeometry, routeCandidate.x, routeCandidate.y, 'inline', false);
        if ((await page.locator('[data-testid="theatre-map"] .theatre-route-selection').count()) !== 1) {
          throw new Error('theatre route selection ring missing after geometric click');
        }
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-selection-inline"]', { state: 'detached' });
        const dragInspectionPoint = inspectionPoint;
        await page.mouse.move(dragInspectionPoint.x, dragInspectionPoint.y);
        await page.mouse.down();
        await page.mouse.move(dragInspectionPoint.x + 46, dragInspectionPoint.y + 28, { steps: 6 });
        await page.mouse.up();
        await waitForCameraChange(initialCamera);
        if ((await page.locator('[data-testid="theatre-map-selection-inline"]').count()) !== 0) {
          throw new Error('theatre drag from a point incorrectly opened selection details');
        }
        await zoomResetBtn.click();
        await waitForCameraReset(initialCamera);
        const emptyGeometry = await readMapGeometryOn(page);
        const emptyClip = emptyGeometry?.visibleRect ?? emptyGeometry?.svgRect;
        let emptySpot = null;
        if (emptyGeometry && emptyClip) {
          for (let gy = emptyClip.top + 24; gy <= emptyClip.bottom - 24 && !emptySpot; gy += 24) {
            for (let gx = emptyClip.left + 24; gx <= emptyClip.right - 24; gx += 24) {
              if (expectedMapTarget(emptyGeometry, gx, gy)) continue;
              const insideMap = await page.evaluate(({ x, y }) => {
                const el = document.elementFromPoint(x, y);
                return Boolean(el?.closest('[data-testid="theatre-map"]'));
              }, { x: gx, y: gy });
              if (insideMap) {
                emptySpot = { x: gx, y: gy };
                break;
              }
            }
          }
        }
        if (!emptySpot) throw new Error('theatre empty-space click probe missing');
        await page.mouse.click(emptySpot.x, emptySpot.y);
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
        if ((await page.locator('[data-testid="theatre-map-selection-inline"]').count()) !== 0) {
          throw new Error('theatre empty-space click incorrectly opened selection details: ' + JSON.stringify(emptySpot));
        }
        const inspectorSummary = page.locator('.theatre-map-inspector-links summary');
        await inspectorSummary.click();
        const inspectorButton = page.locator('[data-testid="theatre-map-inspector-inline"] [data-map-inspect-point]').first();
        const inspectorButtonId = await inspectorButton.getAttribute('data-map-inspect-point');
        await inspectorButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-testid="theatre-map-selection-inline"]');
        if ((await inspectorButton.getAttribute('aria-pressed')) !== 'true' || (await cameraViewBox()) !== initialCamera) {
          throw new Error('theatre keyboard point inspection failed for ' + inspectorButtonId);
        }
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-selection-inline"]', { state: 'detached' });
        const inspectorFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-map-inspect-point') ?? '');
        if (inspectorFocus !== inspectorButtonId) {
          throw new Error('theatre inspection Escape did not restore the invoking button: ' + JSON.stringify({ inspectorFocus, inspectorButtonId }));
        }
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-testid="theatre-map-selection-inline"]');
        await inspectorSummary.click();
        await page.waitForFunction(() => document.querySelector('.theatre-map-inspector-links')?.open === false);
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-selection-inline"]', { state: 'detached' });
        const hiddenTriggerFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
        if (hiddenTriggerFocus !== 'theatre-map-scroll') {
          throw new Error('theatre hidden inspection trigger did not fall back to the map region: ' + hiddenTriggerFocus);
        }
        log.push('theatre direct inspection ok: point/route clicks preserve camera, drag does not select, keyboard Enter/Escape, visible/hidden trigger focus restore work');
        await zoomInBtn.click();
        await zoomInBtn.click();
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '150%',
        );
        const zoomedCamera = await cameraViewBox();
        const zoomState = await page.evaluate(() => {
          const scroller = document.querySelector('[data-testid="theatre-map-scroll"]');
          const map = document.querySelector('[data-testid="theatre-map"]');
          return {
            rootViewBox: map?.querySelector('svg.theatre-map-svg')?.getAttribute('viewBox') ?? '',
            overflowX: scroller ? getComputedStyle(scroller).overflowX : '',
            pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            ariaHidden: map?.getAttribute('aria-hidden') ?? '',
            svg: Boolean(map?.querySelector('svg')),
            pinNums: [...(map?.querySelectorAll('.theatre-mobile-pin-num') ?? [])]
              .map((n) => Number(n.textContent ?? '0'))
              .sort((a, b) => a - b),
            legendNums: [...document.querySelectorAll('.theatre-mobile-pin-list .theatre-pin-badge')]
              .map((b) => Number(b.textContent ?? '0'))
              .sort((a, b) => a - b),
            pinsWithoutSymbol: [...(map?.querySelectorAll('.theatre-mobile-pin') ?? [])].filter(
              (pin) => !pin.closest('[data-map-point]')?.querySelector('.theatre-point-symbol'),
            ).length,
            offscreenPoints: [...(map?.querySelectorAll('[data-map-point]') ?? [])].filter((g) => {
              const halo = g.querySelector('.theatre-point-halo');
              if (!halo) return false;
              const x = Number(halo.getAttribute('cx') ?? 'NaN');
              const y = Number(halo.getAttribute('cy') ?? 'NaN');
              return !(x >= -0.000001 && x <= 1000.000001 && y >= -0.000001 && y <= 640.000001);
            }).length,
          };
        });
        if (
          zoomedCamera === initialCamera ||
          zoomState.rootViewBox !== '0 0 1000 640' ||
          zoomState.overflowX !== 'hidden' ||
          zoomState.pageOverflow ||
          zoomState.ariaHidden !== 'true' ||
          !zoomState.svg ||
          zoomState.pinNums.join(',') !== zoomState.legendNums.join(',') ||
          zoomState.pinsWithoutSymbol > 0 ||
          zoomState.offscreenPoints > 0
        ) {
          throw new Error('theatre map camera zoom failed: ' + JSON.stringify({ zoomedCamera, initialCamera, ...zoomState }));
        }
        expectLabelGold(await labelGold(), '150%');
        const zoomedInsetLabel = await insetLabelSize();
        if (
          zoomedInsetLabel.text !== initialInsetLabel.text ||
          Math.abs(zoomedInsetLabel.width - initialInsetLabel.width) > 1 ||
          Math.abs(zoomedInsetLabel.height - initialInsetLabel.height) > 1
        ) {
          throw new Error('theatre inset label scaled with the geographic camera: ' + JSON.stringify({ initialInsetLabel, zoomedInsetLabel }));
        }
        await shot('71a-theatre-map-zoom');
        await mapRegion.focus();
        const beforeKeyPan = await cameraViewBox();
        await page.keyboard.press('ArrowRight');
        await waitForCameraChange(beforeKeyPan);
        await page.keyboard.press('=');
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '175%',
        );
        await page.keyboard.press('0');
        await waitForCameraReset(initialCamera);
        if (!(await zoomResetBtn.isDisabled())) throw new Error('theatre keyboard reset did not restore default camera state');
        const regionBox = await mapRegion.boundingBox();
        if (!regionBox) throw new Error('theatre map region has no box for wheel/drag');
        const centerX = regionBox.x + regionBox.width / 2;
        const centerY = regionBox.y + regionBox.height / 2;
        await page.mouse.move(centerX, centerY);
        await page.mouse.wheel(0, -240);
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '125%',
        );
        await zoomResetBtn.click();
        await waitForCameraReset(initialCamera);
        const beforeDrag = await cameraViewBox();
        await page.mouse.move(centerX, centerY);
        await page.mouse.down();
        await page.mouse.move(centerX + 140, centerY + 70, { steps: 6 });
        await page.mouse.up();
        await waitForCameraChange(beforeDrag);
        if ((await zoomReadout.innerText()).trim() !== '100%') throw new Error('theatre drag changed zoom readout unexpectedly');
        if (await zoomResetBtn.isDisabled()) throw new Error('theatre reset must enable after pan at 100% zoom');
        await zoomResetBtn.click();
        await waitForCameraReset(initialCamera);
        if (!(await zoomResetBtn.isDisabled())) throw new Error('theatre reset did not return to default camera state');
        const wheelProbe = (deltaY, ctrlKey = false) =>
          page.evaluate(({ dy, ctrl }) => {
            const region = document.querySelector('[data-testid="theatre-map-scroll"]');
            if (!region) return null;
            let seen = null;
            const probe = (event) => {
              seen = event.defaultPrevented;
            };
            region.addEventListener('wheel', probe);
            region.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, ctrlKey: ctrl, cancelable: true, bubbles: true }));
            region.removeEventListener('wheel', probe);
            return seen;
          }, { dy: deltaY, ctrl: ctrlKey });
        if ((await wheelProbe(120)) !== false) {
          throw new Error('theatre wheel at minimum zoom must leave the page scroll unprevented');
        }
        for (let i = 0; i < 4; i++) await zoomInBtn.click();
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '200%',
        );
        if ((await wheelProbe(-120)) !== false) {
          throw new Error('theatre wheel at maximum zoom must leave the page scroll unprevented');
        }
        if ((await wheelProbe(120)) !== true) {
          throw new Error('theatre wheel that changes zoom must preventDefault');
        }
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '175%',
        );
        const visibleRouteGeometry = await readMapGeometryOn(page);
        const visibleRoute = visibleRouteGeometry?.routes.find((route) => route.id === 'r_v96_quitexe_nambuangongo');
        if (!visibleRouteGeometry || !visibleRoute) throw new Error('theatre 175% visible route geometry missing');
        const routeBounds = visibleRouteGeometry.svgRect;
        const routePosition = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95]
          .map((fraction) => mapRouteFractionPoint(visibleRoute, fraction))
          .filter((point) => point && point.x >= routeBounds.left && point.x <= routeBounds.right && point.y >= routeBounds.top && point.y <= routeBounds.bottom)
          .find((point) => {
            const probe = mapClickProbe(visibleRouteGeometry, Math.fround(point.x), Math.fround(point.y));
            return probe.expected?.kind === 'route' && probe.expected.id === visibleRoute.id && !probe.ambiguous;
          });
        if (!routePosition) throw new Error('theatre visible route fraction has no clickable segment at 175%');
        await clickMapExpectationOn(page, visibleRouteGeometry, routePosition.x, routePosition.y);
        await zoomResetBtn.click();
        await waitForCameraReset(initialCamera);
        await zoomInBtn.click();
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '125%',
        );
        if ((await wheelProbe(-120, true)) !== false) {
          throw new Error('theatre ctrl+wheel must not hijack browser/page zoom');
        }
        if ((await zoomReadout.innerText()).trim() !== '125%') {
          throw new Error('theatre ctrl+wheel changed the map zoom');
        }
        const zoomInspectionGeometry = await readMapGeometryOn(page);
        if (!zoomInspectionGeometry || zoomInspectionGeometry.points.length === 0) {
          throw new Error('theatre 125% drawn geometry missing');
        }
        const zoomInspectionPoint = zoomInspectionGeometry.points[0];
        await clickMapExpectationOn(page, zoomInspectionGeometry, zoomInspectionPoint.x, zoomInspectionPoint.y);
        const zoomOffset = [[20, 0], [-20, 0], [0, 20], [0, -20]].find(([dx, dy]) => {
          const probe = mapClickProbe(zoomInspectionGeometry, Math.fround(zoomInspectionPoint.x + dx), Math.fround(zoomInspectionPoint.y + dy));
          return probe.expected && !probe.ambiguous;
        });
        if (!zoomOffset) throw new Error('theatre 125% unambiguous offset click missing');
        await clickMapExpectationOn(page, zoomInspectionGeometry, zoomInspectionPoint.x + zoomOffset[0], zoomInspectionPoint.y + zoomOffset[1]);
        await zoomResetBtn.click();
        await waitForCameraReset(initialCamera);
        await expandBtn.focus();
        await expandBtn.click();
        await page.waitForSelector('[data-testid="theatre-map-dialog"]');
        await page.waitForFunction(() => Boolean(document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')));
        const inlineCameraAtExpand = await cameraViewBox();
        const mapDialog = await page.evaluate(() => {
          const dialog = document.querySelector('[data-testid="theatre-map-dialog"]');
          const r = dialog?.getBoundingClientRect();
          const expandedContent = dialog?.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content');
          const expandedRoot = dialog?.querySelector('[data-testid="theatre-map-expanded"] svg.theatre-map-svg');
          const legend = dialog?.querySelector('.theatre-legend');
          return {
            role: dialog?.getAttribute('role') ?? '',
            ariaModal: dialog?.getAttribute('aria-modal') ?? '',
            heading: document.getElementById(dialog?.getAttribute('aria-labelledby') ?? '')?.textContent?.trim() ?? '',
            hasExpandedMap: Boolean(expandedContent),
            expandedCamera: expandedContent?.getAttribute('viewBox') ?? '',
            expandedRootViewBox: expandedRoot?.getAttribute('viewBox') ?? '',
            activePoints: dialog?.querySelectorAll('[data-testid="theatre-map-expanded"] .theatre-point.is-active').length ?? 0,
            activeRoutes: dialog?.querySelectorAll('[data-testid="theatre-map-expanded"] .theatre-route.is-active').length ?? 0,
            legendItems: dialog?.querySelectorAll('.theatre-legend-list li').length ?? 0,
            calloutBoxes: dialog?.querySelectorAll('[data-testid="theatre-map-expanded"] .theatre-callout').length ?? 0,
            legendCallouts: dialog?.querySelectorAll('[data-testid="theatre-legend-callouts"] li').length ?? 0,
            cartouche: dialog?.querySelectorAll('[data-testid="theatre-map-expanded"] .theatre-cartouche').length ?? 0,
            closeButton: Boolean(dialog?.querySelector('[data-testid="theatre-map-close"]')),
            legendScrollable: legend ? legend.scrollHeight > legend.clientHeight + 1 : false,
            fits: Boolean(r && r.left >= -1 && r.right <= window.innerWidth + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1),
            bodyOverflow: document.body.style.overflow,
            expandedRegionLabel: dialog?.querySelector('[data-testid="theatre-map-region-expanded"]')?.getAttribute('aria-label') ?? '',
            inlineRegionLabel: document.querySelector('[data-testid="theatre-map-scroll"]')?.getAttribute('aria-label') ?? '',
          };
        });
        if (
          mapDialog.role !== 'dialog' ||
          mapDialog.ariaModal !== 'true' ||
          !mapDialog.heading ||
          !mapDialog.hasExpandedMap ||
          mapDialog.activePoints < 1 ||
          mapDialog.activeRoutes < 1 ||
          mapDialog.legendItems < 1 ||
          mapDialog.calloutBoxes < 1 ||
          mapDialog.legendCallouts < 1 ||
          mapDialog.cartouche !== 1 ||
          !mapDialog.closeButton ||
          !mapDialog.fits ||
          mapDialog.bodyOverflow !== 'hidden' ||
          mapDialog.expandedCamera !== inlineCameraAtExpand ||
          mapDialog.expandedRootViewBox !== '0 0 1000 640' ||
          !mapDialog.expandedRegionLabel ||
          mapDialog.expandedRegionLabel === mapDialog.inlineRegionLabel
        ) {
          throw new Error('theatre map expand dialog failed: ' + JSON.stringify(mapDialog));
        }
        const brokenLegendWords = await brokenLegendWordsOn(page);
        if (brokenLegendWords.length > 0) {
          throw new Error('theatre expanded legend splits words across lines: ' + JSON.stringify(brokenLegendWords));
        }
        const bothCameras = () =>
          page.evaluate(() => ({
            inline: document.querySelector('[data-testid="theatre-map"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
            expanded:
              document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
          }));
        const expandedRegion = page.locator('[data-testid="theatre-map-region-expanded"]');
        const expectSharedCamera = async (previous, label) => {
          const current = await bothCameras();
          if (
            !current.expanded ||
            current.inline !== current.expanded ||
            (previous && current.expanded === previous.expanded)
          ) {
            throw new Error('theatre expanded ' + label + ' did not move both cameras together: ' + JSON.stringify({ previous, current }));
          }
          return current;
        };
        await expandedRegion.focus();
        const beforeExpandedZoom = await bothCameras();
        await page.keyboard.press('=');
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '125%',
        );
        const afterExpandedZoom = await expectSharedCamera(beforeExpandedZoom, 'keyboard zoom');
        await page.keyboard.press('ArrowRight');
        await page.waitForFunction((prev) => {
          const current = document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
          return current !== '' && current !== prev;
        }, afterExpandedZoom.expanded);
        const afterExpandedPan = await expectSharedCamera(afterExpandedZoom, 'keyboard pan');
        const expandedBox = await expandedRegion.boundingBox();
        if (!expandedBox) throw new Error('theatre expanded region has no box for wheel/drag');
        const exX = expandedBox.x + expandedBox.width / 2;
        const exY = expandedBox.y + expandedBox.height / 2;
        await page.mouse.move(exX, exY);
        await page.mouse.wheel(0, -240);
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '150%',
        );
        const afterExpandedWheel = await expectSharedCamera(afterExpandedPan, 'wheel zoom');
        await page.mouse.move(exX, exY);
        await page.mouse.down();
        await page.mouse.move(exX + 120, exY + 60, { steps: 6 });
        await page.mouse.up();
        await page.waitForFunction((prev) => {
          const current = document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
          return current !== '' && current !== prev;
        }, afterExpandedWheel.expanded);
        await expectSharedCamera(afterExpandedWheel, 'pointer drag');
        if ((await zoomReadout.innerText()).trim() !== '150%') {
          throw new Error('theatre expanded drag changed the zoom readout unexpectedly');
        }
        await page.keyboard.press('0');
        await page.waitForFunction((initial) => {
          const current = document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
          const readout = document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() ?? '';
          return current === initial && readout === '100%';
        }, inlineCameraAtExpand);
        const afterExpandedReset = await bothCameras();
        if (afterExpandedReset.inline !== inlineCameraAtExpand || afterExpandedReset.expanded !== inlineCameraAtExpand) {
          throw new Error('theatre expanded reset did not restore both cameras: ' + JSON.stringify(afterExpandedReset));
        }
        const legendA11y = await page.evaluate(() => {
          const legend = document.querySelector('[data-testid="theatre-map-dialog"] .theatre-legend');
          return { role: legend?.getAttribute('role') ?? '', tabIndex: legend?.getAttribute('tabindex') ?? '' };
        });
        if (legendA11y.role !== 'region' || legendA11y.tabIndex !== '0') {
          throw new Error('theatre legend keyboard focus region missing: ' + JSON.stringify(legendA11y));
        }
        await page.setViewportSize({ width: 1440, height: 600 });
        await page.waitForFunction(() => {
          const legend = document.querySelector('[data-testid="theatre-map-dialog"] .theatre-legend');
          return legend ? legend.scrollHeight > legend.clientHeight + 1 : false;
        });
        const legendRegion = page.locator('[data-testid="theatre-map-dialog"] .theatre-legend');
        await legendRegion.focus();
        await page.keyboard.press('ArrowDown');
        await page.waitForFunction(
          () => (document.querySelector('[data-testid="theatre-map-dialog"] .theatre-legend')?.scrollTop ?? 0) > 0,
        );
        const cameraAfterLegendScroll = await page.evaluate(
          () => document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
        );
        if (cameraAfterLegendScroll !== inlineCameraAtExpand) {
          throw new Error('theatre legend scrolling moved the map camera');
        }
        const dragProbe = await page.evaluate(() => {
          const region = document.querySelector('[data-testid="theatre-map-region-expanded"]');
          const svg = region?.querySelector('svg.theatre-map-svg');
          const ctm = svg?.getScreenCTM();
          const viewBox = region?.querySelector('.theatre-map-content')?.getAttribute('viewBox') ?? '';
          const [x, y, w, h] = viewBox.split(' ').map(Number);
          const svgRect = svg?.getBoundingClientRect();
          return {
            a: ctm?.a ?? 0,
            viewBox,
            x,
            y,
            w,
            h,
            svgWidth: svgRect?.width ?? 0,
            svgHeight: svgRect?.height ?? 0,
          };
        });
        if (!dragProbe.a || !dragProbe.w || !dragProbe.viewBox) {
          throw new Error('theatre expanded measured-drag probe missing camera/CTM: ' + JSON.stringify(dragProbe));
        }
        if (dragProbe.svgWidth <= dragProbe.svgHeight * (1000 / 640) + 1) {
          throw new Error('theatre short-viewport proof did not exercise a letterboxed expanded svg: ' + JSON.stringify(dragProbe));
        }
        const dragDx = 90;
        const expectedDx = -dragDx * (dragProbe.w / (1000 * dragProbe.a));
        const measuredBox = await expandedRegion.boundingBox();
        if (!measuredBox) throw new Error('theatre expanded region has no box for measured drag');
        const mdX = measuredBox.x + measuredBox.width / 2;
        const mdY = measuredBox.y + measuredBox.height / 2;
        await page.mouse.move(mdX, mdY);
        await page.mouse.down();
        await page.mouse.move(mdX + dragDx, mdY, { steps: 5 });
        await page.mouse.up();
        await page.waitForFunction((prev) => {
          const current = document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
          return current !== '' && current !== prev;
        }, dragProbe.viewBox);
        const afterMeasuredDrag = await page.evaluate(
          () => document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
        );
        const actualDx = Number(afterMeasuredDrag.split(' ')[0]) - dragProbe.x;
        const dragTolerance = Math.max(2, Math.abs(expectedDx) * 0.02);
        if (Math.abs(actualDx - expectedDx) > dragTolerance) {
          throw new Error(
            'theatre expanded drag scale mismatch: ' +
              JSON.stringify({ expectedDx, actualDx, dragTolerance, dragProbe, afterMeasuredDrag }),
          );
        }
        await page.keyboard.press('0');
        await page.waitForFunction((initial) => {
          const current = document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '';
          const readout = document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() ?? '';
          return current === initial && readout === '100%';
        }, inlineCameraAtExpand);
        await shot('71a-theatre-map-short');
        const clickExpandedDrawnPoint = async (label) => {
          const geometry = await readMapGeometryOn(page, 'theatre-map-expanded');
          if (!geometry) throw new Error('theatre expanded drawn geometry missing at ' + label);
          const bounds = geometry.visibleRect ?? geometry.svgRect;
          const inside = (x, y) => x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
          const probe = (x, y) => inside(x, y) && mapClickProbe(geometry, Math.fround(x), Math.fround(y));
          const point = geometry.points.find((candidate) => {
            const result = probe(candidate.x, candidate.y);
            return result && result.expected && !result.ambiguous;
          });
          if (!point) throw new Error('theatre expanded drawn point missing at ' + label);
          await clickMapExpectationOn(page, geometry, point.x, point.y, 'expanded');
          const offset = [[20, 0], [-20, 0], [0, 20], [0, -20]].find(([dx, dy]) => {
            const result = probe(point.x + dx, point.y + dy);
            return result && result.expected && !result.ambiguous;
          });
          if (!offset) throw new Error('theatre expanded unambiguous offset click missing at ' + label);
          await clickMapExpectationOn(page, geometry, point.x + offset[0], point.y + offset[1], 'expanded');
        };
        await clickExpandedDrawnPoint('1440x600');
        await page.setViewportSize({ width: 844, height: 390 });
        await page.waitForFunction(() => {
          const svg = document.querySelector('[data-testid="theatre-map-expanded"] svg.theatre-map-svg');
          const rect = svg?.getBoundingClientRect();
          const cap = innerWidth <= 760 ? 0.5 : 0.62;
          return rect && rect.height > 0 && rect.height <= innerHeight * cap + 0.5;
        });
        await clickExpandedDrawnPoint('844x390');
        await page.setViewportSize({ width: 1440, height: 900 });
        await shot('71a-theatre-map-expanded');
        await clickExpandedDrawnPoint('1440x900');
        await checkGreyscaleMapOn(page, {
          filterSelector: '[data-testid="theatre-map-dialog"] .theatre-map-modal-body',
          mapSelector: '[data-testid="theatre-map-expanded"]',
          legendSelector: '[data-testid="theatre-map-dialog"] .theatre-legend',
          captureName: '71f-viriato-theatre-map-greyscale',
          kind: 'theatre',
        });
        const expandedInspectorButton = page.locator('[data-testid="theatre-map-dialog"] [data-map-inspect-point]').first();
        const expandedInspectorId = await expandedInspectorButton.getAttribute('data-map-inspect-point');
        const expandedInspectionCamera = await page.evaluate(
          () => document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
        );
        await expandedInspectorButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-testid="theatre-map-selection-expanded"]');
        const expandedInspection = await page.evaluate(() => ({
          camera: document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')?.getAttribute('viewBox') ?? '',
          details: document.querySelector('[data-testid="theatre-map-selection-expanded"]')?.textContent?.trim() ?? '',
          inlineRings: document.querySelectorAll('[data-testid="theatre-map"] .theatre-point-selection, [data-testid="theatre-map"] .theatre-route-selection').length,
          expandedRings: document.querySelectorAll('[data-testid="theatre-map-expanded"] .theatre-point-selection, [data-testid="theatre-map-expanded"] .theatre-route-selection').length,
        }));
        if (!expandedInspection.details || expandedInspection.camera !== expandedInspectionCamera || expandedInspection.inlineRings !== 0 || expandedInspection.expandedRings !== 1) {
          throw new Error('theatre expanded keyboard inspection failed: ' + JSON.stringify({ expandedInspectorId, expandedInspection }));
        }
        await shot('71f-theatre-map-expanded-inspection', { target: '[data-testid="theatre-map-selection-expanded"]' });
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-selection-expanded"]', { state: 'detached' });
        if ((await page.locator('[data-testid="theatre-map-dialog"]').count()) !== 1) {
          throw new Error('theatre first Escape closed the expanded dialog instead of only its details');
        }
        const expandedInspectorFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-map-inspect-point') ?? '');
        if (expandedInspectorFocus !== expandedInspectorId) {
          throw new Error('theatre expanded Escape did not restore the invoking button: ' + JSON.stringify({ expandedInspectorFocus, expandedInspectorId }));
        }
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-testid="theatre-map-selection-expanded"]');
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-selection-expanded"]', { state: 'detached' });
        await page.keyboard.press('Escape');
        await page.waitForSelector('[data-testid="theatre-map-dialog"]', { state: 'detached' });
        await page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'theatre-map-expand');
        const expandFocus = await page.evaluate(() => ({
          testid: document.activeElement?.getAttribute('data-testid') ?? '',
          bodyOverflow: document.body.style.overflow,
        }));
        if (expandFocus.testid !== 'theatre-map-expand' || expandFocus.bodyOverflow !== '') {
          throw new Error('theatre map dialog Escape/focus restore failed: ' + JSON.stringify(expandFocus));
        }
        await exerciseMobileTheatreMaps();
        await zoomInBtn.click();
        await page.waitForFunction(
          () => document.querySelector('[data-testid="theatre-zoom-readout"]')?.textContent?.trim() === '125%',
        );
        const cueResetInspectionGeometry = await readMapGeometryOn(page);
        if (!cueResetInspectionGeometry || cueResetInspectionGeometry.points.length === 0) {
          throw new Error('theatre cue-reset drawn geometry missing');
        }
        const cueResetInspectionPoint = cueResetInspectionGeometry.points[0];
        await clickMapExpectationOn(page, cueResetInspectionGeometry, cueResetInspectionPoint.x, cueResetInspectionPoint.y, 'inline', false);
        log.push(
          'theatre map camera ok: stable root viewBox with root-space annotations/points/callouts around the nested geographic camera, label golden counts at 100%/150%, buttons/wheel/drag/arrows/+/-/0, wheel unprevented at min/max and ctrl+wheel ignored, reset to initial frame, no offscreen points or phantom pins and pin/legend parity at zoom, expanded dialog distinct aria label and keyboard/wheel/drag driving both cameras, measured letterboxed drag delta within tolerance, keyboard-focused independent legend scroll, direct point/route inspection at 100%/125%, expanded Escape ordering and focus restore, mobile pins keep full-map numbering; 125% selection left to verify cue-change reset',
        );
      }
      const calloutDetails = page.locator('[data-testid="theatre-callout-details"]');
      if ((await calloutDetails.count()) > 0) {
        await calloutDetails.evaluate((el) => { el.open = true; });
        await page.waitForFunction(() => document.querySelector('[data-testid="theatre-callout-details"]')?.open === true);
      }
      const timeline = await page.locator('[data-testid="theatre-timeline"]').innerText();
      if (timeline.trim().length < 20) throw new Error('theatre timeline missing for ' + title);
      let beats = 0;
      if (guard === 1 && (await page.locator('[data-action="skip-theatre"]').count()) > 0) {
        await page.locator('[data-action="skip-theatre"]').click();
        log.push('theatre skip-to-verification exercised: ' + title);
      } else {
        while ((await page.locator('[data-action="theatre-next-beat"]').count()) > 0 && beats < 15) {
          const before = await page.locator('.theatre-scene-blocks > *').count();
          await page.locator('[data-action="theatre-next-beat"]').first().click();
          await page.waitForFunction((count) => (
            document.querySelectorAll('.theatre-scene-blocks > *').length > count ||
            Boolean(document.querySelector('[data-testid="theatre-verification"]'))
          ), before);
          beats++;
          if (await page.locator('[data-testid="theatre-verification"]').count() === 0) {
            await waitForFollowed('.theatre-actions');
          }
          if (beats === 1 && captureName) await shot(captureName.replace(/-scene-/, '-theatre-beat-'), { target: '.theatre-actions' });
        }
      }
      await page.waitForSelector('[data-testid="theatre-verification"]');
      await waitForFollowed('#theatre-verify-heading');
      const verifyFocus = await page.evaluate(() => {
        const el = document.activeElement;
        return { tag: el?.tagName ?? '', id: el?.id ?? '', inVerify: Boolean(el?.closest('[data-testid="theatre-verification"]')) };
      });
      if (verifyFocus.tag !== 'H2' || verifyFocus.id !== 'theatre-verify-heading' || !verifyFocus.inVerify) {
        throw new Error('theatre verification heading not focused after ' + title + ': ' + JSON.stringify(verifyFocus));
      }
      const verifyStatus = await page.locator('.theatre-screen > [role="status"]').innerText();
      if (!verifyStatus.includes('Verificação da fase')) throw new Error('theatre verification live announcement missing: ' + verifyStatus);
      const verify = await page.locator('[data-testid="theatre-verification"]').innerText();
      if (!verify.includes('Verificação da fase') || !verify.includes('Progresso verificado')) {
        throw new Error('theatre verification incomplete: ' + verify.slice(0, 120));
      }
      const expectedList = [...(guard === 0 ? expectations : []), ...(expectationsByTitle[title] ?? [])];
      if (expectedList.length > 0) {
        const screenText = await page.locator('.theatre-screen').innerText();
        for (const expected of expectedList) {
          if (!screenText.includes(expected)) {
            throw new Error(`theatre screen missing "${expected}" for ${title}: ${screenText.replace(/\s+/g, ' ').slice(0, 220)}`);
          }
        }
      }
      if (captureName) await shot(captureName.replace(/-scene-/, '-theatre-verify-'), { target: '#theatre-verify-heading' });
      log.push(`theatre: ${title} (${beats} beats) -> ${verify.replace(/\s+/g, ' ').slice(0, 170)}`);
      await page.locator('[data-action="next-theatre"]').click();
      await page.waitForFunction(() => !document.querySelector('[data-testid="theatre-verification"]'));
      if (++guard > 8) throw new Error('theatre loop stuck');
    }
    if (photoName && !expectedCaptureSeen) throw new Error('expected theatre cue was not shown: ' + photoName);
  };

  const wrStepOn = async (p, n) => {
    const tab = p.locator(`[data-testid="wr-step-${n}"]`);
    if ((await tab.count()) === 0) {
      if ((await p.locator('.prec-room, .guided-council').count()) > 0) return;
      throw new Error(`War Room step ${n} tab missing`);
    }
    if ((await tab.getAttribute('aria-selected')) !== 'true') {
      await tab.click();
      await waitForFollowedOn(p, n === 1 ? '#wr-panel-requests' : '#wr-panel-forces', false);
    }
  };
  const wrStep = (n) => wrStepOn(page, n);

  const EN_VIRIATO_PROCLAMACAO_PROGRESS = {
    falha: 'Without Nambuangongo secured, the operations dragged on beyond October; the proclamation never came and the UPA keeps bases in the Dembos.',
    parcial: 'Pedra Verde and Sacandica were cleared, but Caiongo resisted; the 7 October proclamation rang as an incomplete victory and the UPA rebuilt itself in the Congo.',
    historico: 'Pedra Verde (September), Sacandica (15 September) and Caiongo (3 October) closed the cycle; on 7 October Deslandes proclaimed the reconquest of the North. The UPA took refuge in the Congo and 150,000 to 300,000 people were left displaced; the victory was above all psychological and temporary.',
    sucesso: 'Pedra Verde, Sacandica and Caiongo fell quickly; the 7 October proclamation found safe roads and part of the populations returning. The UPA lost bases, but kept its cadres in the Congo.',
    excepcional: 'The North remained reoccupied with administration, schools and harvests working before the end of the year; the 7 October proclamation had real content and not just propaganda.',
  };
  const EN_VIRIATO_OUTCOME_TITLE = {
    falha: 'Viriato failed: columns held up in the Dembos',
    parcial: 'Nambuangongo taken, the North still to be secured',
    historico: 'Viriato: Nambuangongo and the proclamation',
    sucesso: 'Viriato: the North reoccupied',
    excepcional: 'Viriato: the North reopened',
  };
  const EN_THEATRE_GRADE_LABEL = {
    falha: 'Failure',
    parcial: 'Partial',
    historico: 'Historical',
    sucesso: 'Success',
    excepcional: 'Exceptional',
  };
  const EN_MAR_VERDE_ASSALTO_PROGRESS = {
    falha: 'The force was repelled on the beach and in Conakry; the prisoners were not freed and there were heavy losses.',
    parcial: 'Twenty-six prisoners were freed, but with heavy losses and PAIGC installations intact; Touré survived and Cabral was out of the country.',
    historico: '26 prisoners freed (incl. Lobato); Touré survived; Cabral was absent; MiGs inoperative; radio not silenced; withdrawal at 04:30 with 3 Portuguese dead and 9 wounded.',
    sucesso: '26 prisoners freed and PAIGC headquarters and boats destroyed; Touré survived and Cabral was absent; the operation was exposed and condemned.',
    excepcional: 'Alternate history: Touré is deposed and a Guinean junta requests negotiations; the PAIGC loses Conakry as a safe base.',
  };
  const EN_MAR_VERDE_ECO_PROGRESS = {
    falha: 'The failure exposed everything: the Security Council condemns Portugal and the OAU follows suit in Lagos.',
    parcial: 'News of the operation spreads; Lisbon denies it, but the UN special mission collects witness statements in Conakry.',
    historico: 'On 8 December, Security Council Resolution 290 condemns Portugal (11–0–4); the OAU condemns in Lagos on the 11th; Lisbon maintains its denial and claims no public credit; Guinea launches a wide purge.',
    sucesso: 'The operation is exposed: Resolution 290, the OAU and the international press condemn Portugal; Lisbon denies it and obtains no public credit.',
    excepcional: 'Alternate history: with Conakry in turmoil, the UN and the OAU are divided; the USSR and Cuba demand a response and the risk of regional war rises.',
  };
  const EN_MAR_VERDE_ECO_PROGRESS_HIDDEN = {
    falha: 'The failure is logged in the reserved chain; there is no public communiqué and no external resolution on this path.',
    parcial: 'The cover held: Lisbon maintains its denial, there is no public credit and no resolution in New York; in Conakry, Guinea launches a purge and accuses Portugal without proof.',
    historico: 'The cover held: Lisbon maintains its denial, there is no public credit and no resolution in New York; in Conakry, Guinea launches a wide purge.',
    sucesso: 'The cover held: Lisbon maintains its denial, there is no resolution in New York and no public credit.',
    excepcional: 'Alternate history: the cover held and there is no public credit; with Conakry in turmoil, the USSR and Cuba demand a response and the risk of regional war rises.',
  };
  const EN_MAR_VERDE_OUTCOME_TITLE = {
    falha: 'Failure in Conakry',
    parcial: 'Half of the objective',
    historico: 'Conakry, 22 November 1970',
    sucesso: 'Conakry: coup failed, greater damage',
    excepcional: 'Conakry changes regime',
  };

  const readOperationProgressOn = (p, opId) =>
    p.evaluate((id) => {
      const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
      const key = slot === 'slot2'
        ? 'guerra-colonial-save-slot-2'
        : slot === 'slot3'
          ? 'guerra-colonial-save-slot-3'
          : 'guerra-colonial-save-v1';
      const parsed = JSON.parse(localStorage.getItem(key) ?? 'null');
      const state = parsed?.state ?? parsed;
      const prog = state?.operationProgress?.[id];
      return prog
        ? { grade: prog.grade ?? null, exposed: prog.exposed === true, phaseIndex: prog.phaseIndex ?? null, status: prog.status ?? null }
        : null;
    }, opId);

  const setLanguageOn = async (p, lang) => {
    await p.getByRole('button', { name: /^(Definições|Settings)$/ }).click();
    await p.waitForSelector('[data-testid="settings-modal"]');
    await p.locator(`[data-testid="lang-${lang}"]`).click();
    await p.waitForFunction((next) => document.documentElement.lang === next, lang === 'en' ? 'en' : 'pt-PT');
    await p.keyboard.press('Escape');
    await p.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  };

  const withLanguageOn = async (p, lang, fn) => {
    await setLanguageOn(p, lang);
    let result;
    let failure = null;
    try {
      result = await fn();
    } catch (error) {
      failure = error;
    }
    try {
      await setLanguageOn(p, 'pt');
    } catch (restoreError) {
      if (!failure) throw restoreError;
      log.push(`language restore to PT failed after an EN check: ${restoreError instanceof Error ? restoreError.message : String(restoreError)}`);
    }
    if (failure) throw failure;
    return result;
  };

  const theatreCuePresentOn = (p, phaseId, opId) =>
    p.evaluate(({ phase, op }) => Boolean(
      document.querySelector(`[data-timeline-phase="${phase}"]`) ||
      document.querySelector(`[data-testid="theatre-op-summary"][data-op-id="${op}"]`),
    ), { phase: phaseId, op: opId });

  const advanceTheatreToCueOn = async (p, phaseId, opId, maxAdvances = 4) => {
    await p.waitForSelector('.theatre-screen');
    for (let advance = 0; advance <= maxAdvances; advance += 1) {
      if (await theatreCuePresentOn(p, phaseId, opId)) return;
      if (advance === maxAdvances) break;
      if ((await p.locator('[data-action="skip-theatre"]').count()) > 0) {
        await p.locator('[data-action="skip-theatre"]').click();
        await p.waitForSelector('[data-testid="theatre-verification"]');
      }
      const next = p.locator('[data-action="next-theatre"]');
      if ((await next.count()) === 0) throw new Error(`theatre cue before ${phaseId} has no continue action`);
      await next.click();
      await p.waitForFunction(() => !document.querySelector('[data-testid="theatre-verification"]'));
      await p.waitForFunction(() => Boolean(document.querySelector('.theatre-screen [data-timeline-phase], .theatre-screen [data-testid="theatre-op-summary"]')));
    }
    throw new Error('theatre cue not reached: ' + phaseId);
  };

  const newCopiedPageOn = async (label, mutateSave) => {
    const storageState = await context.storageState();
    const copiedContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'pt-PT',
      deviceScaleFactor: 1,
      storageState,
    });
    if (mutateSave) await copiedContext.addInitScript(mutateSave);
    const copiedPage = await copiedContext.newPage();
    copiedPage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`${label}: ${m.text()}`);
    });
    copiedPage.on('pageerror', (e) => consoleErrors.push(`${label} pageerror: ${e.message}`));
    return { copiedContext, copiedPage };
  };

  const exerciseEnViriatoTheatre = async () => {
    const { copiedContext, copiedPage } = await newCopiedPageOn('en-viriato');
    try {
      await copiedPage.goto(BASE_URL, { waitUntil: 'networkidle' });
      await copiedPage.getByRole('button', { name: 'Continuar', exact: true }).click();
      await advanceTheatreToCueOn(copiedPage, 'viriato_proclamacao', 'op_norte');
      await copiedPage.waitForSelector('.theatre-screen [data-testid="theatre-map"]');
      const ptTitle = await copiedPage.locator('.theatre-screen .section-title').innerText();
      if (!ptTitle.includes('Viriato — a proclamação e o balanço')) {
        throw new Error('EN Viriato copy did not start on the PT proclamation cue: ' + ptTitle);
      }
      const prog = await readOperationProgressOn(copiedPage, 'op_norte');
      const progressEn = prog ? EN_VIRIATO_PROCLAMACAO_PROGRESS[prog.grade] : undefined;
      const outcomeTitleEn = prog ? EN_VIRIATO_OUTCOME_TITLE[prog.grade] : undefined;
      const gradeLabelEn = prog ? EN_THEATRE_GRADE_LABEL[prog.grade] : undefined;
      if (!prog || !progressEn || !outcomeTitleEn || !gradeLabelEn) {
        throw new Error('EN Viriato copy could not read the op_norte grade: ' + JSON.stringify(prog));
      }
      await withLanguageOn(copiedPage, 'en', async () => {
        await copiedPage.waitForFunction(() => document.querySelector('.theatre-screen .section-title')?.textContent?.includes('Viriato — the proclamation and the reckoning'));
        await copiedPage.waitForFunction(() => document.title.includes('Theatre of Operations: Viriato — the proclamation and the reckoning'));
        if ((await copiedPage.locator('[data-testid="en-note"]').count()) !== 0) {
          throw new Error('EN Viriato theatre shows the fallback notice');
        }
        const blocksText = await copiedPage.locator('.theatre-scene-blocks').innerText();
        if (blocksText.includes('Agosto e Setembro de 1961') || blocksText.includes('guarnições')) {
          throw new Error('EN Viriato narration kept PT text: ' + blocksText.slice(0, 120));
        }
        if (prog.grade === 'historico' && !blocksText.includes('Garrisons and engineers remain in Nambuangongo')) {
          throw new Error('EN Viriato narration missing the translated opening block: ' + blocksText.slice(0, 120));
        }
        const timelineText = await copiedPage.locator('[data-testid="theatre-timeline"]').innerText();
        if (!timelineText.includes('Phase 2 · The proclamation and the reckoning') || !timelineText.includes(progressEn)) {
          throw new Error('EN Viriato timeline/progress not translated: ' + timelineText.replace(/\s+/g, ' ').slice(0, 220));
        }
        const mapText = await copiedPage.evaluate(() => document.querySelector('[data-testid="theatre-map"]')?.textContent ?? '');
        for (const needle of ['ATLANTIC OCEAN', 'Angola · North and Dembos', 'Theatre of Operations · staff map']) {
          if (!mapText.includes(needle)) throw new Error('EN Viriato map label missing: ' + needle);
        }
        if (mapText.includes('OCEANO ATLÂNTICO') || mapText.includes('carta de estado-maior')) {
          throw new Error('EN Viriato map kept PT labels');
        }
        await shotOn(copiedPage, '71g-scene-viriato-proclamacao-en');
        await copiedPage.locator('[data-action="skip-theatre"]').click();
        await copiedPage.waitForSelector('[data-testid="theatre-verification"]');
        const verifyText = await copiedPage.locator('[data-testid="theatre-verification"]').innerText();
        const gradeRow = copiedPage.locator('[data-testid="theatre-verification"] .theatre-grade');
        if ((await gradeRow.getAttribute('data-grade')) !== prog.grade) {
          throw new Error('EN Viriato verification grade id does not match the save: ' + prog.grade);
        }
        const gradeText = (await gradeRow.innerText()).toLocaleLowerCase();
        if (!gradeText.includes('outcome') || !gradeText.includes(gradeLabelEn.toLocaleLowerCase())) {
          throw new Error('EN Viriato verification missing grade label: ' + verifyText.replace(/\s+/g, ' ').slice(0, 220));
        }
        for (const needle of ['Phase verification', 'Verified progress', progressEn, outcomeTitleEn]) {
          if (!verifyText.includes(needle)) {
            throw new Error('EN Viriato verification missing: ' + needle + ' :: ' + verifyText.replace(/\s+/g, ' ').slice(0, 220));
          }
        }
        if (verifyText.includes('Verificação da fase') || verifyText.includes('Progresso verificado')) {
          throw new Error('EN Viriato verification kept PT labels');
        }
        if ((await copiedPage.locator('[data-testid="en-note"]').count()) !== 0) {
          throw new Error('EN Viriato verification shows the fallback notice');
        }
        await shotOn(copiedPage, '71g-scene-viriato-proclamacao-verify-en', { target: '#theatre-verify-heading' });
        await copiedPage.locator('[data-testid="theatre-map-expand"]').click();
        await copiedPage.waitForSelector('[data-testid="theatre-map-dialog"]');
        await copiedPage.waitForFunction(() => Boolean(document.querySelector('[data-testid="theatre-map-expanded"] .theatre-map-content')));
        const dialog = await copiedPage.evaluate(() => {
          const dlg = document.querySelector('[data-testid="theatre-map-dialog"]');
          const legend = dlg?.querySelector('.theatre-legend');
          const expanded = dlg?.querySelector('[data-testid="theatre-map-expanded"]');
          return {
            title: document.getElementById('theatre-map-dialog-title')?.textContent?.trim() ?? '',
            eyebrow: dlg?.querySelector('.theatre-map-modal-head .section-eyebrow')?.textContent?.trim() ?? '',
            headings: [...(legend?.querySelectorAll('h3, h4') ?? [])].map((h) => h.textContent?.trim() ?? ''),
            legendText: legend?.textContent ?? '',
            expandedText: expanded?.textContent ?? '',
          };
        });
        if (dialog.title !== 'Angola · North and Dembos (schematic)') {
          throw new Error('EN Viriato dialog title not translated: ' + dialog.title);
        }
        if (!dialog.eyebrow.includes('Enlarged map') || !dialog.eyebrow.includes('Viriato — the proclamation and the reckoning')) {
          throw new Error('EN Viriato dialog eyebrow not translated: ' + dialog.eyebrow);
        }
        for (const heading of ['Legend', 'Revealed points', 'Revealed routes']) {
          if (!dialog.headings.includes(heading)) {
            throw new Error('EN Viriato dialog legend heading missing: ' + heading + ' :: ' + JSON.stringify(dialog.headings));
          }
        }
        for (const needle of ['ATLANTIC OCEAN', 'CONGO RIVER', 'Angola · North and Dembos', 'Theatre of Operations · staff map', 'SOUTHERN EXTENSION (SCHEMATIC)']) {
          if (!dialog.expandedText.includes(needle)) throw new Error('EN Viriato expanded map label missing: ' + needle);
        }
        if (dialog.expandedText.includes('OCEANO ATLÂNTICO') || dialog.legendText.includes('Pontos revelados')) {
          throw new Error('EN Viriato expanded dialog kept PT labels');
        }
        const brokenEn = await brokenLegendWordsOn(copiedPage);
        if (brokenEn.length > 0) throw new Error('EN Viriato expanded legend splits words: ' + JSON.stringify(brokenEn));
        await shotOn(copiedPage, '71g-theatre-map-dialog-en');
        await copiedPage.keyboard.press('Escape');
        await copiedPage.waitForSelector('[data-testid="theatre-map-dialog"]', { state: 'detached' });
      });
      log.push(`EN Viriato theatre ok: full view, liveMessage title, verification and expanded dialog translated (grade ${prog.grade}); PT restored, copied context closed`);
    } finally {
      await copiedContext.close();
    }
  };

  const exerciseEnSecretTheatres = async () => {
    const runVariant = async (variant) => {
      const hidden = variant === 'hidden';
      const mutateSave = hidden
        ? () => {
            const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
            const key = slot === 'slot2'
              ? 'guerra-colonial-save-slot-2'
              : slot === 'slot3'
                ? 'guerra-colonial-save-slot-3'
                : 'guerra-colonial-save-v1';
            const raw = localStorage.getItem(key);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            const state = parsed?.state ?? parsed;
            const prog = state?.operationProgress?.op_mar_verde;
            if (!prog) return;
            prog.exposed = false;
            localStorage.setItem(key, JSON.stringify(parsed?.state ? { ...parsed, state } : state));
          }
        : null;
      const { copiedContext, copiedPage } = await newCopiedPageOn(`en-mar-verde-${variant}`, mutateSave);
      try {
        await copiedPage.goto(BASE_URL, { waitUntil: 'networkidle' });
        await copiedPage.getByRole('button', { name: 'Continuar', exact: true }).click();
        await advanceTheatreToCueOn(copiedPage, 'marverde_eco', 'op_mar_verde');
        const ptTitle = await copiedPage.locator('.theatre-screen .section-title').innerText();
        const expectedPtTitle = hidden ? 'Mar Verde — a cobertura reservada' : 'Mar Verde — o que se soube';
        const expectedTitleEn = hidden ? 'Mar Verde — the reserved cover' : 'Mar Verde — what became known';
        const expectedLivePt = `Teatro de Operações: ${expectedPtTitle}.`;
        const expectedLiveEn = `Theatre of Operations: ${expectedTitleEn}.`;
        const expectLiveMessage = async (expected) => {
          await copiedPage.waitForFunction((message) => document.title === `Quinto Império — ${message}`, expected);
          const statuses = await copiedPage.locator('.sr-only[role="status"]').allInnerTexts();
          if (!statuses.includes(expected)) {
            throw new Error(`Mar Verde ${variant} live region missing: ${expected} :: ${JSON.stringify(statuses)}`);
          }
        };
        if (!ptTitle.includes(expectedPtTitle)) {
          throw new Error(`EN Mar Verde ${variant} copy started on the wrong PT cue: ` + ptTitle);
        }
        await expectLiveMessage(expectedLivePt);
        const prog = await readOperationProgressOn(copiedPage, 'op_mar_verde');
        const progressEn = prog ? (hidden ? EN_MAR_VERDE_ECO_PROGRESS_HIDDEN : EN_MAR_VERDE_ECO_PROGRESS)[prog.grade] : undefined;
        const publicProgressEn = prog ? EN_MAR_VERDE_ECO_PROGRESS[prog.grade] : undefined;
        const outcomeTitleEn = prog ? EN_MAR_VERDE_OUTCOME_TITLE[prog.grade] : undefined;
        if (!prog || !progressEn || !publicProgressEn || !outcomeTitleEn) {
          throw new Error(`EN Mar Verde ${variant} copy could not read the op_mar_verde grade: ` + JSON.stringify(prog));
        }
        if (hidden && prog.exposed) throw new Error('EN Mar Verde hidden copy save was not mutated to exposed=false');
        if (!hidden && !prog.exposed) throw new Error('EN Mar Verde exposed copy save lost the real exposed flag');
        await withLanguageOn(copiedPage, 'en', async () => {
          await copiedPage.waitForFunction((title) => document.querySelector('.theatre-screen .section-title')?.textContent?.includes(title), expectedTitleEn);
          await expectLiveMessage(expectedLiveEn);
          if ((await copiedPage.locator('[data-testid="en-note"]').count()) !== 0) {
            throw new Error(`EN Mar Verde ${variant} theatre shows the fallback notice`);
          }
          const screenText = await copiedPage.locator('.theatre-screen').innerText();
          const timelineText = await copiedPage.locator('[data-testid="theatre-timeline"]').innerText();
          if (!timelineText.includes(progressEn)) {
            throw new Error(`EN Mar Verde ${variant} progress not translated: ` + timelineText.replace(/\s+/g, ' ').slice(0, 220));
          }
          if (hidden) {
            if (screenText.includes(publicProgressEn) || screenText.includes('Resolution 290') || screenText.includes('Operation exposed')) {
              throw new Error('EN Mar Verde hidden theatre leaked the public exposed variant');
            }
            if (!screenText.includes('find no international echo')) {
              throw new Error('EN Mar Verde hidden narration missing the reserved-cover block: ' + screenText.replace(/\s+/g, ' ').slice(0, 200));
            }
          } else {
            if (!screenText.includes(publicProgressEn)) throw new Error('EN Mar Verde exposed theatre lost the public progress variant');
            if (prog.grade !== 'excepcional' && !screenText.includes('Resolution 290')) {
              throw new Error('EN Mar Verde exposed theatre missing Resolution 290');
            }
          }
          await shotOn(copiedPage, `72b-scene-mar-verde-eco-${variant}-en`);
          if (!hidden) {
            const annotation = await ensureAnnotationProofVisibleOn(copiedPage, '[data-testid="theatre-map"]', ['~220–300 km NW'], 'en-mar-verde-eco');
            const exact = await copiedPage.evaluate(() => [...document.querySelectorAll('[data-testid="theatre-map"] .theatre-annotation')]
              .some((el) => el.textContent?.trim() === '~220–300 km NW'));
            if (!exact) throw new Error('EN Conacry distance annotation is not exactly ~220–300 km NW');
            await shotOn(copiedPage, '72b-scene-mar-verde-eco-annotation-visible-en');
            if (annotation.keyboardPan) {
              await restoreAnnotationProofCameraOn(copiedPage, '[data-testid="theatre-map"]', annotation.initialCamera, 'en-mar-verde-eco');
            }
          }
          await copiedPage.locator('[data-action="skip-theatre"]').click();
          await copiedPage.waitForSelector('[data-testid="theatre-verification"]');
          const verifyText = await copiedPage.locator('[data-testid="theatre-verification"]').innerText();
          for (const needle of ['Phase verification', 'Verified progress', progressEn]) {
            if (!verifyText.includes(needle)) {
              throw new Error(`EN Mar Verde ${variant} verification missing: ` + needle + ' :: ' + verifyText.replace(/\s+/g, ' ').slice(0, 220));
            }
          }
          if (hidden) {
            if (!verifyText.includes('Cover held') || verifyText.includes('Operation exposed') || verifyText.includes('Resolution 290') || verifyText.includes(outcomeTitleEn)) {
              throw new Error('EN Mar Verde hidden verification leaked the exposed variant or public outcome title: ' + verifyText.replace(/\s+/g, ' ').slice(0, 200));
            }
          } else {
            if (!verifyText.includes('Operation exposed') || !verifyText.includes(outcomeTitleEn)) {
              throw new Error('EN Mar Verde exposed verification missing exposure/outcome: ' + verifyText.replace(/\s+/g, ' ').slice(0, 200));
            }
          }
          if ((await copiedPage.locator('[data-testid="en-note"]').count()) !== 0) {
            throw new Error(`EN Mar Verde ${variant} verification shows the fallback notice`);
          }
          await shotOn(copiedPage, `72b-scene-mar-verde-eco-${variant}-verify-en`, { target: '#theatre-verify-heading' });
        });
        log.push(`EN Mar Verde ${variant} theatre ok: title, progress, narration and verification translated (grade ${prog.grade}); no en-note; PT restored, copied context closed`);
      } finally {
        await copiedContext.close();
      }
    };
    await runVariant('hidden');
    await runVariant('exposed');
  };

  const measureSurfaceOn = async (p, label) => {
    const result = await p.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      chars: document.body.innerText.length,
      visibleControls: [...document.querySelectorAll('button, input')].filter((el) => el.getClientRects().length > 0).length,
    }));
    log.push(`surface ${label}: ${JSON.stringify(result)}`);
    return result;
  };
  const measureSurface = (label) => measureSurfaceOn(page, label);

  const exerciseFiscalPolicy = async () => {
    const storageState = await context.storageState();
    const fiscalContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'pt-PT',
      deviceScaleFactor: 1,
      storageState,
    });
    const p = await fiscalContext.newPage();
    p.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`fiscal: ${m.text()}`);
    });
    p.on('pageerror', (e) => consoleErrors.push(`fiscal pageerror: ${e.message}`));
    const readSave = () => p.evaluate(() => {
      const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
      const key = slot === 'slot2'
        ? 'guerra-colonial-save-slot-2'
        : slot === 'slot3'
          ? 'guerra-colonial-save-slot-3'
          : 'guerra-colonial-save-v1';
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return { key, parsed, state: parsed?.state ?? parsed };
    });
    const readFiscal = () => p.locator('[data-testid="fiscal-policy"]').evaluate((el) => ({
      current: Number(el.getAttribute('data-current-revenue')),
      next: Number(el.getAttribute('data-next-revenue')),
      policyDelta: Number(el.getAttribute('data-policy-delta')),
      opening: Number(el.getAttribute('data-opening-economy')),
      council: Number(el.getAttribute('data-council-economy')),
      changed: el.getAttribute('data-tax-changed'),
    }));
    const waitForFiscalTitle = async () => {
      await p.waitForFunction(() => {
        const panel = document.querySelector('[data-testid="fiscal-policy"]');
        const title = panel?.querySelector('.fiscal-summary > span');
        const topbar = document.querySelector('.topbar');
        const summary = document.querySelector('.warroom-summary');
        const budget = document.querySelector('.budget-panel');
        if (!panel?.open || !title || !topbar || !summary || !budget) return false;
        const titleRect = title.getBoundingClientRect();
        const topbarRect = topbar.getBoundingClientRect();
        const hit = document.elementFromPoint(
          titleRect.left + titleRect.width / 2,
          titleRect.top + titleRect.height / 2,
        );
        return (
          getComputedStyle(summary).position === 'static' &&
          getComputedStyle(budget).position === 'static' &&
          titleRect.top >= topbarRect.bottom - 2 &&
          titleRect.bottom <= innerHeight + 2 &&
          Boolean(hit && panel.contains(hit))
        );
      });
    };
    const answerAll = async () => {
      const cards = p.locator('[data-request-card]');
      const count = await cards.count();
      for (let i = 0; i < count; i++) {
        const reqId = await cards.nth(i).getAttribute('data-request-card');
        const pick = requestPicks[reqId] ?? 'parcial';
        const chosen = cards.nth(i).locator(`[data-request="${reqId}"][data-option="${pick}"]`);
        if ((await chosen.count()) > 0) await chosen.click();
        else await cards.nth(i).locator(`[data-request="${reqId}"]`).first().click();
      }
      await p.waitForFunction(() => {
        const cards = [...document.querySelectorAll('[data-request-card]')];
        return cards.length > 0 && cards.every((card) => card.querySelector('.request-option[aria-pressed="true"]'));
      });
    };
    const reservesForecast = () => p.locator('[data-testid="reserves-after"]').evaluate((el) => Number((el.textContent ?? '').replace(/\./g, '')));
    const actualReserves = async (turn) => {
      await p.waitForFunction((expectedTurn) => {
        const slot = localStorage.getItem('guerra-colonial-active-slot') ?? 'slot1';
        const key = slot === 'slot2'
          ? 'guerra-colonial-save-slot-2'
          : slot === 'slot3'
            ? 'guerra-colonial-save-slot-3'
            : 'guerra-colonial-save-v1';
        const raw = localStorage.getItem(key);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        const state = parsed?.state ?? parsed;
        return state?.phase === 'report' && state?.turn === expectedTurn;
      }, turn);
      const saved = await readSave();
      return saved.state.reservas;
    };
    const expectedRevenue = (economy, companies, population, transactionTax) => (
      Math.max(450, 600 + 3 * (economy - 56)) +
      ({ reduced: -60, current: 0, increased: 90 })[companies] +
      ({ reduced: -45, current: 0, increased: 75 })[population] +
      (transactionTax ? 120 : 0)
    );
    try {
      await p.goto(BASE_URL, { waitUntil: 'networkidle' });
      await p.getByRole('button', { name: 'Continuar', exact: true }).click();
      await p.waitForSelector('.warroom-screen');
      await answerAll();
      const baselineReserves = await reservesForecast();
      const initialSave = await readSave();
      const initial = await readFiscal();
      const initialPolicy = initialSave.state.taxPolicy ?? { companies: 'current', population: 'current' };
      const savedInitialOpening = initialSave.state.turnOpeningEconomy ?? initialSave.state.meters.economia;
      if (initial.opening !== savedInitialOpening) {
        throw new Error(`fiscal UI/save opening Economy mismatch: ${JSON.stringify({ initial, savedInitialOpening })}`);
      }
      const expectedInitial = expectedRevenue(
        savedInitialOpening,
        initialPolicy.companies,
        initialPolicy.population,
        initialSave.state.flags.impostoTransaccoes === true,
      );
      if (Math.abs(initial.current - expectedInitial) > 1e-6) {
        throw new Error(`fiscal turn-0 opening revenue mismatch: ${JSON.stringify({ initial, expectedInitial })}`);
      }
      const details = p.locator('[data-testid="fiscal-policy"]');
      await details.locator('summary').click();
      await p.waitForFunction(() => document.querySelector('[data-testid="fiscal-policy"]')?.open === true);
      await p.locator('[data-testid="tax-companies-increased"]').click();
      await p.waitForFunction((previousNext) => {
        const panel = document.querySelector('[data-testid="fiscal-policy"]');
        const button = document.querySelector('[data-testid="tax-companies-increased"]');
        return button?.getAttribute('aria-pressed') === 'true' && Number(panel?.getAttribute('data-next-revenue')) === previousNext + 90;
      }, initial.next);
      const increased = await readFiscal();
      const increasedReserves = await reservesForecast();
      const effectText = await p.locator('[data-testid="fiscal-forecast"]').innerText();
      if (
        increased.current !== initial.current || increased.opening !== initial.opening ||
        increased.council !== initial.council || increased.next !== initial.next + 90 || increased.policyDelta !== 90 ||
        increased.changed !== 'true' || Math.abs(increasedReserves - baselineReserves) > 1e-6 ||
        !/Economia\s*−0,6/.test(effectText)
      ) {
        throw new Error('fiscal preset changed current-quarter values or forecast incorrectly: ' + JSON.stringify({ initial, increased, baselineReserves, increasedReserves, effectText }));
      }
      await waitForFiscalTitle();
      await shotOn(p, '08-warroom-fiscal', { target: '[data-testid="fiscal-policy"]' });
      await wrStepOn(p, 2);
      await p.locator('[data-action="resolve"]').click();
      await p.waitForSelector('.report-screen');
      const actualTurn0 = await actualReserves(0);
      if (Math.round(actualTurn0) !== baselineReserves) {
        throw new Error(`fiscal turn-0 charged next-quarter policy early: ${JSON.stringify({ baselineReserves, actualTurn0 })}`);
      }

      await p.locator('[data-action="next-turn"]').click();
      await p.waitForSelector('.briefing-screen');
      const briefing = await readSave();
      if (briefing.state.turn !== 1 || typeof briefing.state.turnOpeningEconomy !== 'number') {
        throw new Error('fiscal turn-1 opening Economy was not captured: ' + JSON.stringify(briefing.state));
      }
      await p.evaluate(({ key, parsed }) => {
        const next = { ...parsed, state: { ...parsed.state, phase: 'warroom' } };
        localStorage.setItem(key, JSON.stringify(next));
      }, { key: briefing.key, parsed: briefing.parsed });
      await p.reload({ waitUntil: 'networkidle' });
      await p.getByRole('button', { name: 'Continuar', exact: true }).click();
      await p.waitForSelector('.warroom-screen');
      const nextTurn = await readFiscal();
      const nextSave = await readSave();
      const savedNextOpening = nextSave.state.turnOpeningEconomy ?? nextSave.state.meters.economia;
      if (nextTurn.opening !== savedNextOpening) {
        throw new Error(`fiscal turn-1 UI/save opening Economy mismatch: ${JSON.stringify({ nextTurn, savedNextOpening })}`);
      }
      const expectedNext = expectedRevenue(savedNextOpening, 'increased', 'current', nextSave.state.flags.impostoTransaccoes === true);
      if (Math.abs(nextTurn.current - expectedNext) > 1e-6) {
        throw new Error(`fiscal turn-1 active revenue mismatch: ${JSON.stringify({ nextTurn, expectedNext })}`);
      }
      await p.locator('[data-testid="fiscal-policy"] summary').click();
      await p.waitForFunction(() => document.querySelector('[data-testid="fiscal-policy"]')?.open === true);
      if ((await p.locator('[data-testid="tax-companies-increased"]').getAttribute('aria-pressed')) !== 'true') {
        throw new Error('fiscal turn-1 did not activate the previous quarter policy');
      }
      await waitForFiscalTitle();
      await shotOn(p, '08-warroom-fiscal-next-turn', { target: '[data-testid="fiscal-policy"]' });
      await answerAll();
      const expectedTurn1 = await reservesForecast();
      await wrStepOn(p, 2);
      await p.locator('[data-action="resolve"]').click();
      await p.waitForSelector('.report-screen');
      const actualTurn1 = await actualReserves(1);
      if (Math.round(actualTurn1) !== expectedTurn1) {
        throw new Error(`fiscal turn-1 forecast/actual mismatch: ${JSON.stringify({ expectedTurn1, actualTurn1 })}`);
      }
      log.push(`fiscal policy ok: opening Economy ${initial.opening}, current ${initial.current}; next preset +90 only next quarter; turn-1 opening ${nextTurn.opening}, active revenue ${nextTurn.current}; forecast=actual on both resolutions`);
    } finally {
      await fiscalContext.close();
    }
  };

  const ordersForTurn = async (turn) => {
    await page.waitForSelector('.warroom-screen');
    await waitForAudioCue(page, turn >= 30 ? 'prec' : 'warroom', `council-turn-${turn}`);
    await page.waitForTimeout(350);
    if (turn === 30) {
      if ((await page.locator('.prec-room').count()) !== 1) throw new Error('PREC council missing for decisions capture');
      const answered = (await page.locator('[data-testid="requests-answered"]').innerText()).trim();
      if (!/^0\/\d+$/.test(answered)) throw new Error('PREC decisions capture must precede all answers: ' + answered);
      await page.evaluate(() => window.scrollTo({ left: 0, top: 0, behavior: 'instant' }));
      await shot('prec-preview-03-decisions', { fullPage: true });
      log.push('PREC decisions capture ok: fresh full-page council before any answer');
    }
    if (turn === 0) {
      const wrLayout = await page.evaluate(() => {
        const budget = document.querySelector('.budget-panel')?.getBoundingClientRect();
        const requests = document.querySelector('.requests-panel')?.getBoundingClientRect();
        return {
          budgetBeforeRequests: Boolean(budget && requests && budget.top < requests.top),
          budgetPosition: document.querySelector('.budget-panel') ? getComputedStyle(document.querySelector('.budget-panel')).position : '',
          resolveStatus: document.querySelector('[data-testid="resolve-status"]')?.textContent ?? '',
          reservesLive: document.querySelector('[data-testid="reserves-after"]')?.getAttribute('aria-live') ?? '',
          warnLive: document.querySelector('.warroom-screen .warn-line')?.getAttribute('aria-live') ?? '',
          metersRole: document.querySelector('.topbar-meters')?.getAttribute('role') ?? '',
          metersLabel: document.querySelector('.topbar-meters')?.getAttribute('aria-label') ?? '',
          sub: document.querySelector('.warroom-screen .section-sub')?.textContent ?? '',
        };
      });
      if (!wrLayout.budgetBeforeRequests || wrLayout.budgetPosition !== 'sticky') throw new Error('budget panel not above requests/sticky: ' + JSON.stringify(wrLayout));
      if (!/Faltam 7 pedidos/.test(wrLayout.resolveStatus)) throw new Error('remaining requests counter missing near Resolve: ' + wrLayout.resolveStatus);
      if (wrLayout.reservesLive !== 'polite' || wrLayout.warnLive !== 'polite') throw new Error('budget validation live regions missing: ' + JSON.stringify(wrLayout));
      if (wrLayout.metersRole !== 'group' || wrLayout.metersLabel !== 'Indicadores nacionais') throw new Error('topbar meters semantics missing: ' + JSON.stringify(wrLayout));
      if (wrLayout.sub.includes('operações')) throw new Error('turn-0 copy mentions operations when none are available: ' + wrLayout.sub);
      log.push('warroom clarity ok: budget above requests/sticky, resolve counter, live warnings, meters group');
      await measureSurface('warroom-t0-step1-desktop');
      const budgetAudit = await page.evaluate(() => {
        const dl = document.querySelector('.budget-list');
        const secret = document.querySelector('[data-testid="budget-secret-funds"]');
        return {
          secretOutsideList: Boolean(secret && dl && !dl.contains(secret)),
          secretNote: secret?.textContent ?? '',
          secretInsideList: Boolean(dl && /Fundos reservados/.test(dl.textContent ?? '')),
          breakdown: [...document.querySelectorAll('[data-testid="contingent-breakdown"] > div')].map((d) => d.textContent?.replace(/\s+/g, ' ').trim() ?? ''),
          stepNote: document.querySelector('.contingent-step-note')?.textContent ?? '',
          costPreview: document.querySelector('[data-testid="contingent-cost-preview"]')?.textContent ?? '',
        };
      });
      if (
        !budgetAudit.secretOutsideList || budgetAudit.secretInsideList || !budgetAudit.secretNote.includes('À parte') ||
        budgetAudit.breakdown.length !== 3 || !budgetAudit.breakdown[0].includes('Tropas já em Angola') ||
        !budgetAudit.breakdown[1].includes('Reforço deste trimestre') || !budgetAudit.breakdown[2].includes('Total após envio') ||
        !budgetAudit.stepNote.includes('Passos de 5 mil homens') || !budgetAudit.costPreview.includes('Custo de envio')
      ) {
        throw new Error('budget secret-funds/contingent clarity failed: ' + JSON.stringify(budgetAudit));
      }
      await exerciseFiscalPolicy();
      // B1: war-room draft survives Guardar + Menu confirmation + Continuar; reset clears it.
      await wrStep(2);
      await measureSurface('warroom-t0-step2-desktop');
      await page.getByRole('button', { name: 'Aumentar contingente' }).click();
      await page.waitForTimeout(120);
      const draftSaved = await page.evaluate(() => ({
        contingent: document.querySelector('[data-testid="contingente"]')?.textContent?.trim() ?? '',
        breakdown: document.querySelector('[data-testid="contingent-breakdown"]')?.textContent ?? '',
        stored: Object.keys(localStorage).some((k) => k.startsWith('guerra-colonial-orders-draft-v1:')),
      }));
      if (!draftSaved.contingent.includes('+5') || !draftSaved.breakdown.includes('+5') || !draftSaved.stored) {
        throw new Error('warroom draft not auto-saved: ' + JSON.stringify(draftSaved));
      }
      await page.getByRole('button', { name: 'Guardar', exact: true }).click();
      await page.waitForSelector('.toast');
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.waitForSelector('[data-testid="leave-confirm-modal"]');
      const leaveText = await page.locator('[data-testid="leave-confirm-modal"]').innerText();
      if (!leaveText.includes('Voltar ao menu?') || !leaveText.includes('rascunho')) {
        throw new Error('leave confirmation copy missing draft notice: ' + leaveText.slice(0, 160));
      }
      await page.locator('[data-testid="leave-confirm-modal"] .btn-secondary').click();
      await page.waitForSelector('[data-testid="leave-confirm-modal"]', { state: 'detached' });
      if ((await page.locator('.warroom-screen').count()) !== 1) throw new Error('cancelling leave confirmation left warroom');
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.waitForSelector('[data-testid="leave-confirm-modal"]');
      await page.locator('[data-testid="confirm-leave-menu"]').click();
      await page.waitForSelector('.start-screen');
      await page.getByRole('button', { name: 'Continuar', exact: true }).click();
      await page.waitForSelector('.warroom-screen');
      await page.waitForTimeout(250);
      const draftRestored = await page.evaluate(() => ({
        contingent: document.querySelector('[data-testid="contingente"]')?.textContent?.trim() ?? '',
        breakdown: document.querySelector('[data-testid="contingent-breakdown"]')?.textContent ?? '',
      }));
      if (!draftRestored.contingent.includes('+5') || !draftRestored.breakdown.includes('+5')) {
        throw new Error('warroom draft not restored after Continuar: ' + JSON.stringify(draftRestored));
      }
      await wrStep(2);
      await page.getByRole('button', { name: 'Diminuir contingente' }).click();
      await page.waitForTimeout(150);
      const draftCleared = await page.evaluate(() => ({
        contingent: document.querySelector('[data-testid="contingente"]')?.textContent?.trim() ?? '',
        stored: Object.keys(localStorage).some((k) => k.startsWith('guerra-colonial-orders-draft-v1:')),
      }));
      if (!draftCleared.contingent.includes('+0') || draftCleared.stored) {
        throw new Error('warroom default orders did not clear draft: ' + JSON.stringify(draftCleared));
      }
      log.push('warroom B1 draft ok: auto-save +5k, Guardar, leave confirm modal, cancel stays, Continuar restores +5k, reset clears');
      await wrStep(1);
      await shot('08-warroom-requests');
      // Default allocation (50/30/20) plus optional fine-tune sliders: collapsed by default,
      // expand to ignore one doctrine (0%) and reach 50/50/0, test branch zeroing, then reset/collapse.
      const mixBefore = await readWarRoomMix();
      const fineTuneBefore = await page.evaluate(() => {
        const toggle = document.querySelector('[data-testid="warroom-finetune-toggle"]');
        const checked = document.querySelector('[data-preset]:checked');
        return {
          presets: document.querySelectorAll('[data-preset]').length,
          presetRow: document.querySelectorAll('[data-testid="warroom-presets"]').length,
          checkedPreset: checked ? checked.getAttribute('data-preset') : null,
          custom: Boolean(document.querySelector('[data-testid="preset-custom"]')),
          mixSummary: Boolean(document.querySelector('[data-testid="mix-summary"]')),
          toggleExpanded: toggle?.getAttribute('aria-expanded') ?? '',
          controls: toggle?.getAttribute('aria-controls') ?? '',
          controlsExists: Boolean(document.getElementById(toggle?.getAttribute('aria-controls') ?? '')),
          sliders: document.querySelectorAll('[data-doctrine-slider], [data-branch-slider]').length,
        };
      });
      if (
        fineTuneBefore.presets !== 4 || fineTuneBefore.presetRow !== 1 ||
        fineTuneBefore.checkedPreset !== 'equilibrado' || fineTuneBefore.custom || !fineTuneBefore.mixSummary ||
        fineTuneBefore.toggleExpanded !== 'false' || !fineTuneBefore.controlsExists || fineTuneBefore.sliders !== 0 ||
        mixBefore.ramos.exercito !== '50%' || mixBefore.ramos.forcaAerea !== '30%' || mixBefore.ramos.fuzileiros !== '20%' ||
        mixBefore.doutrina.mobilidade !== '50%' || mixBefore.doutrina.ocupacao !== '30%' || mixBefore.doutrina.psicossocial !== '20%'
      ) {
        throw new Error('warroom default mix/fine-tune initial state wrong: ' + JSON.stringify({ fineTuneBefore, mixBefore }));
      }
      await wrStep(2);
      await page.locator('[data-testid="warroom-finetune-toggle"]').click();
      await page.waitForTimeout(120);
      await measureSurface('warroom-t0-finetune-desktop');
      const fineTuneOpen = await page.evaluate(() => {
        const toggle = document.querySelector('[data-testid="warroom-finetune-toggle"]');
        const sliders = [...document.querySelectorAll('[data-doctrine-slider], [data-branch-slider]')];
        return {
          expanded: toggle?.getAttribute('aria-expanded') ?? '',
          toggleText: toggle?.textContent?.trim() ?? '',
          doctrineSliders: document.querySelectorAll('[data-doctrine-slider]').length,
          branchSliders: document.querySelectorAll('[data-branch-slider]').length,
          sliders: sliders.map((el) => ({
            id: el.getAttribute('data-doctrine-slider') ?? el.getAttribute('data-branch-slider'),
            min: el.getAttribute('min'),
            max: el.getAttribute('max'),
            step: el.getAttribute('step'),
            value: el.value,
            label: (el.labels?.[0]?.textContent ?? el.getAttribute('aria-label') ?? '').trim(),
          })),
          doctrineReset: Boolean(document.querySelector('[data-testid="doctrine-reset"]')),
          branchReset: Boolean(document.querySelector('[data-testid="branch-reset"]')),
        };
      });
      if (
        fineTuneOpen.expanded !== 'true' || fineTuneOpen.doctrineSliders !== 3 || fineTuneOpen.branchSliders !== 3 ||
        !fineTuneOpen.doctrineReset || !fineTuneOpen.branchReset ||
        fineTuneOpen.toggleText !== 'Recolher ajuste' ||
        fineTuneOpen.sliders.some((sl) => sl.min !== '0' || sl.max !== '100' || sl.step !== '5' || !sl.label || !sl.id) ||
        !fineTuneOpen.sliders.some((sl) => sl.id === 'mobilidade' && sl.value === '50') ||
        !fineTuneOpen.sliders.some((sl) => sl.id === 'ocupacao' && sl.value === '30') ||
        !fineTuneOpen.sliders.some((sl) => sl.id === 'psicossocial' && sl.value === '20')
      ) {
        throw new Error('warroom fine-tune did not open with 6 labelled sliders: ' + JSON.stringify(fineTuneOpen));
      }
      const reservesBeforeFineTune = mixBefore.reserves;
      await setRange(page.locator('[data-doctrine-slider="psicossocial"]'), 0);
      const ignoredDoctrine = await readWarRoomMix();
      if (
        ignoredDoctrine.doutrina.mobilidade !== '60%' || ignoredDoctrine.doutrina.ocupacao !== '40%' ||
        ignoredDoctrine.doutrina.psicossocial !== '0%'
      ) {
        throw new Error('warroom fine-tune ignore doctrine failed: ' + JSON.stringify(ignoredDoctrine.doutrina));
      }
      await setRange(page.locator('[data-doctrine-slider="mobilidade"]'), 50);
      const splitDoctrine = await readWarRoomMix();
      const splitTotal = Object.values(splitDoctrine.doutrina).reduce((sum, v) => sum + parseInt(v, 10), 0);
      if (
        splitDoctrine.doutrina.mobilidade !== '50%' || splitDoctrine.doutrina.ocupacao !== '50%' ||
        splitDoctrine.doutrina.psicossocial !== '0%' || splitTotal !== 100
      ) {
        throw new Error('warroom fine-tune 50/50/0 failed: ' + JSON.stringify(splitDoctrine.doutrina));
      }
      await setRange(page.locator('[data-branch-slider="fuzileiros"]'), 0);
      const shiftedBranches = await readWarRoomMix();
      if (
        shiftedBranches.ramos.exercito !== '60%' || shiftedBranches.ramos.forcaAerea !== '40%' ||
        shiftedBranches.ramos.fuzileiros !== '0%' || shiftedBranches.reserves !== reservesBeforeFineTune
      ) {
        throw new Error('warroom fine-tune branch slider failed: ' + JSON.stringify(shiftedBranches));
      }
      await page.waitForTimeout(160);
      await shot('08d-warroom-finetune');
      await page.locator('[data-testid="doctrine-reset"]').click();
      await page.locator('[data-testid="branch-reset"]').click();
      await page.waitForTimeout(100);
      const fineTuneReset = await readWarRoomMix();
      if (
        fineTuneReset.ramos.exercito !== '50%' || fineTuneReset.ramos.forcaAerea !== '30%' || fineTuneReset.ramos.fuzileiros !== '20%' ||
        fineTuneReset.doutrina.mobilidade !== '50%' || fineTuneReset.doutrina.ocupacao !== '30%' ||
        fineTuneReset.doutrina.psicossocial !== '20%' || fineTuneReset.reserves !== reservesBeforeFineTune ||
        !fineTuneReset.fit.includes('Coerência')
      ) {
        throw new Error('warroom fine-tune reset failed: ' + JSON.stringify(fineTuneReset));
      }
      await page.locator('[data-testid="warroom-finetune-toggle"]').click();
      await page.waitForTimeout(100);
      const fineTuneClosed = await page.evaluate(() => ({
        expanded: document.querySelector('[data-testid="warroom-finetune-toggle"]')?.getAttribute('aria-expanded') ?? '',
        toggleText: document.querySelector('[data-testid="warroom-finetune-toggle"]')?.textContent?.trim() ?? '',
        sliders: document.querySelectorAll('[data-doctrine-slider], [data-branch-slider]').length,
      }));
      if (fineTuneClosed.expanded !== 'false' || fineTuneClosed.toggleText !== 'Ajustar finamente' || fineTuneClosed.sliders !== 0) {
        throw new Error('warroom fine-tune did not collapse: ' + JSON.stringify(fineTuneClosed));
      }
      log.push('warroom fine-tune ok: default 50/30/20, 6 labelled sliders, ignore doctrine 0% -> 60/40/0 -> 50/50/0, branch 60/40/0, resets + collapse');
      await page.locator('[data-preset="golpeRapido"]').click();
      await page.waitForTimeout(120);
      const presetStrike = await readWarRoomMix();
      const presetStrikeState = await page.evaluate(() => ({
        checked: document.querySelector('[data-preset]:checked')?.getAttribute('data-preset') ?? null,
        custom: Boolean(document.querySelector('[data-testid="preset-custom"]')),
        defaultNote: document.querySelector('.finetune-default')?.textContent ?? '',
      }));
      if (
        presetStrike.ramos.exercito !== '25%' || presetStrike.ramos.forcaAerea !== '40%' || presetStrike.ramos.fuzileiros !== '35%' ||
        presetStrike.doutrina.mobilidade !== '60%' || presetStrike.doutrina.ocupacao !== '25%' || presetStrike.doutrina.psicossocial !== '15%' ||
        presetStrikeState.checked !== 'golpeRapido' || presetStrikeState.custom || presetStrikeState.defaultNote !== ''
      ) {
        throw new Error('warroom preset golpe rápido failed: ' + JSON.stringify({ presetStrike, presetStrikeState }));
      }
      await page.locator('[data-testid="warroom-finetune-toggle"]').click();
      await setRange(page.locator('[data-branch-slider="exercito"]'), 30);
      const presetCustomState = await page.evaluate(() => ({
        checked: document.querySelector('[data-preset]:checked')?.getAttribute('data-preset') ?? null,
        custom: Boolean(document.querySelector('[data-testid="preset-custom"]')),
      }));
      if (presetCustomState.checked !== null || !presetCustomState.custom) {
        throw new Error('warroom custom preset state missing after manual slider: ' + JSON.stringify(presetCustomState));
      }
      await page.locator('[data-preset="equilibrado"]').click();
      await page.waitForTimeout(120);
      const presetBalanced = await readWarRoomMix();
      const presetBalancedState = await page.evaluate(() => ({
        checked: document.querySelector('[data-preset]:checked')?.getAttribute('data-preset') ?? null,
        custom: Boolean(document.querySelector('[data-testid="preset-custom"]')),
        defaultNote: document.querySelector('.finetune-default')?.textContent ?? '',
      }));
      if (
        presetBalanced.ramos.exercito !== '50%' || presetBalanced.ramos.forcaAerea !== '30%' || presetBalanced.ramos.fuzileiros !== '20%' ||
        presetBalanced.doutrina.mobilidade !== '50%' || presetBalanced.doutrina.ocupacao !== '30%' || presetBalanced.doutrina.psicossocial !== '20%' ||
        presetBalancedState.checked !== 'equilibrado' || presetBalancedState.custom || !presetBalancedState.defaultNote.includes('50%')
      ) {
        throw new Error('warroom preset equilibrado restore failed: ' + JSON.stringify({ presetBalanced, presetBalancedState }));
      }
      await page.locator('[data-testid="warroom-finetune-toggle"]').click();
      await page.waitForTimeout(100);
      log.push('warroom presets ok: golpe rápido 25/40/35 + 60/25/15, manual slider -> custom, equilibrado restores 50/30/20');
      await wrStep(1);
      const lettersCollapsed = await page.evaluate(() => {
        const letters = [...document.querySelectorAll('details[data-testid^="request-letter-"]')];
        return { count: letters.length, open: letters.filter((d) => d.open).length };
      });
      if (lettersCollapsed.count === 0 || lettersCollapsed.open !== 0) {
        throw new Error('request letters not collapsed by default: ' + JSON.stringify(lettersCollapsed));
      }
      // Archive opened from a term link mid-WarRoom restores focus to that term trigger.
      const warTerm = page.locator('.warroom-screen .term-link').first();
      if ((await warTerm.count()) > 0) {
        const termLetter = warTerm.locator('xpath=ancestor::details[1]');
        if ((await termLetter.count()) > 0 && !(await termLetter.evaluate((el) => el.open))) {
          await termLetter.locator('summary').click();
          await waitForFollowed('details[data-testid^="request-letter-"][open] .request-letter', false);
          log.push('warroom collapsed letters ok: all closed by default, «Ler carta» expands and follows the term letter');
        }
        const warTermText = (await warTerm.innerText()).trim();
        await warTerm.click();
        await page.waitForSelector('.archive-modal');
        await checkArchiveList('08-warroom-term-archive');
        await page.keyboard.press('Escape');
        await page.waitForSelector('.archive-modal', { state: 'detached' });
        await page.waitForTimeout(80);
        const restoredWarTerm = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
        if (restoredWarTerm !== warTermText) throw new Error('warroom archive focus not restored to term: ' + restoredWarTerm + ' vs ' + warTermText);
        log.push('warroom term-link archive focus restore ok: ' + warTermText);
      }
      // Turn-0 requests and options are translated: switch to EN, check the first card, then back to PT.
      await page.getByRole('button', { name: 'Definições' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      await page.locator('[data-testid="lang-en"]').click();
      await page.waitForTimeout(150);
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      const reqTitleEn = await page.locator('[data-request-card="req_estrada"] .request-title').innerText();
      if (reqTitleEn !== 'The track between Uíge and Sanza Pombo') throw new Error('turn-0 request not in English: ' + reqTitleEn);
      const optEn = await page.locator('[data-request-card="req_estrada"] .request-option').first().innerText();
      if (!optEn.includes('Grant the 225 thousand contos')) throw new Error('turn-0 request option not in English: ' + optEn.slice(0, 80));
      const warEnStep1 = await page.locator('.warroom-screen').innerText();
      if (!warEnStep1.includes('Reserved funds available') || !warEnStep1.includes('Requests answered')) {
        throw new Error('EN warroom budget labels missing on step 1');
      }
      await wrStep(2);
      const warEnText = await page.locator('.warroom-screen').innerText();
      const warEnTextLower = warEnText.toLowerCase();
      if (
        !warEnText.includes('requests still unanswered') || !warEnTextLower.includes('default allocation: 50% / 30% / 20%') ||
        !warEnTextLower.includes('fine-tune')
      ) {
        throw new Error('EN warroom budget/fine-tune labels missing');
      }
      await wrStep(1);
      await shot('08b-warroom-requests-en');
      await page.getByRole('button', { name: 'Settings' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      await page.locator('[data-testid="lang-pt"]').click();
      await page.waitForTimeout(150);
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      if (!(await page.locator('[data-request-card="req_estrada"] .request-title').innerText()).includes('picada')) throw new Error('request did not return to Portuguese');
      log.push('EN requests ok: turn-0 request title/option translated -> back to PT');
      // U6: 200% in-app text scale on WarRoom — options wrap without clipping, topbar unpinned, no overflow.
      await page.getByRole('button', { name: 'Definições' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      for (let i = 0; i < 8; i++) {
        if (await page.locator('[data-testid="font-inc"]').isDisabled()) break;
        await page.locator('[data-testid="font-inc"]').click();
      }
      const scaleAtMax = await page.locator('[data-testid="font-scale-value"]').innerText();
      if (scaleAtMax !== '200%' || !(await page.locator('[data-testid="font-inc"]').isDisabled())) {
        throw new Error('text scale did not reach 200% with disabled limit: ' + scaleAtMax);
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      await page.waitForTimeout(250);
      const war200 = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        clippedOptions: [...document.querySelectorAll('.request-option')].filter((el) => el.scrollWidth > el.clientWidth + 1).length,
        topbarPosition: getComputedStyle(document.querySelector('.topbar')).position,
        scrollPadding: getComputedStyle(document.documentElement).scrollPaddingTop,
        budgetPosition: getComputedStyle(document.querySelector('.budget-panel')).position,
      }));
      if (war200.overflow || war200.clippedOptions > 0 || war200.topbarPosition !== 'static' || war200.scrollPadding !== '0px' || war200.budgetPosition !== 'static') {
        throw new Error('200% WarRoom reflow/topbar failed: ' + JSON.stringify(war200));
      }
      await shot('08s-warroom-200');
      await page.getByRole('button', { name: 'Definições' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      await page.locator('[data-testid="font-reset"]').click();
      if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '100%' || !(await page.locator('[data-testid="font-reset"]').isDisabled())) {
        throw new Error('text scale reset to 100% failed');
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      log.push('text scale 200% WarRoom + reset 100% ok: ' + JSON.stringify(war200));
    }
    // Answer every request of the quarter.
    await wrStep(1);
    const cards = page.locator('[data-request-card]');
    const n = await cards.count();
    for (let i = 0; i < n; i++) {
      const reqId = await cards.nth(i).getAttribute('data-request-card');
      const pick = requestPicks[reqId] ?? 'parcial';
      const btn = cards.nth(i).locator(`[data-request="${reqId}"][data-option="${pick}"]`);
      if ((await btn.count()) > 0) await btn.click();
      else await cards.nth(i).locator(`[data-request="${reqId}"]`).first().click();
      await page.waitForTimeout(80);
    }
    await wrStep(2);
    const cont = turn === 0 ? 3 : turn <= 2 ? 1 : 0;
    for (let i = 0; i < cont; i++) await page.getByRole('button', { name: 'Aumentar contingente' }).click();
    if (turn === 1) {
      const op = page.locator('[data-op="op_norte"]');
      if (!(await op.isEnabled())) throw new Error('op_norte unavailable in 1961 II');
      await op.click();
      await page.waitForSelector('[data-plan-panel="op_norte"]');
      const viriatoPlan = await page.locator('[data-plan-panel="op_norte"]').innerText();
      if (!viriatoPlan.includes('Plano da operação') || !viriatoPlan.includes('Previsão')) {
        throw new Error('Viriato plan panel incomplete: ' + viriatoPlan.slice(0, 140));
      }
      if (viriatoPlan.includes('Operação secreta')) throw new Error('Viriato public plan panel shows secret warning');
      if (!viriatoPlan.includes('Custo no Tesouro:') || !viriatoPlan.includes('milhares de contos')) {
        throw new Error('Viriato plan summary units missing: ' + viriatoPlan.slice(-180));
      }
      const planSemantics = await page.evaluate(() => {
        const panel = document.querySelector('[data-plan-panel="op_norte"]');
        const title = panel?.querySelector('.op-plan-title');
        const group = panel?.querySelector('.plan-options');
        const labelId = group?.getAttribute('aria-labelledby') ?? '';
        return {
          titleTag: title?.tagName ?? '',
          groupRole: group?.getAttribute('role') ?? '',
          labelExists: Boolean(labelId && document.getElementById(labelId)),
        };
      });
      if (planSemantics.titleTag !== 'H3' || planSemantics.groupRole !== 'group' || !planSemantics.labelExists) {
        throw new Error('plan heading/group semantics missing: ' + JSON.stringify(planSemantics));
      }
      await page.waitForTimeout(200);
      await shot('08c-plan-viriato', { target: '[data-plan-panel="op_norte"]' });
      log.push('Viriato plan panel ok: public funding/command/intel forecast, H3 title, labelled option group, summary units');
      await withLanguageOn(page, 'en', async () => {
        await page.waitForFunction(() => document.querySelector('[data-plan-panel="op_norte"]')?.textContent?.includes('Historical commander of the operation; governor-general since June 1961'));
        const planEn = await page.locator('[data-plan-panel="op_norte"]').innerText();
        if (!planEn.includes('Operation plan — Operation Viriato — recapture of the North')) {
          throw new Error('Viriato EN plan title missing: ' + planEn.slice(0, 120));
        }
        if (!planEn.includes('Commander') || !planEn.includes('Historical commander of the operation; governor-general since June 1961 and author of the 7 October proclamation.')) {
          throw new Error('Viriato EN commander note missing: ' + planEn.slice(0, 160));
        }
        if (planEn.includes('Comando histórico da operação')) throw new Error('Viriato EN plan panel keeps the PT commander note');
        await shot('08c-plan-viriato-en', { target: '[data-plan-panel="op_norte"]' });
      });
      if (!(await page.locator('[data-plan-panel="op_norte"]').innerText()).includes('Plano da operação')) {
        throw new Error('Viriato plan panel did not return to Portuguese');
      }
      log.push('Viriato plan panel EN ok: operation plan title + public commander note translated -> back to PT');
    }
    if (turn === 2) {
      const op = page.locator('[data-op="op_norte"]');
      const note = await op.locator('.op-note').innerText();
      if (await op.isEnabled()) throw new Error('Viriato can be authorised again while its second phase is pending');
      if (!note.includes('Em curso') || !note.includes('não requer nova autorização nem pagamento')) {
        throw new Error('Viriato pending status is unclear: ' + note);
      }
      if ((await page.locator('[data-plan-panel="op_norte"]').count()) !== 0) {
        throw new Error('Viriato pending phase created a new plan panel');
      }
      await shot('08f-viriato-in-progress');
      log.push('Viriato reauthorization gate ok: disabled in progress, automatic phases, no new authorisation or payment');
    }
    if (turn === 4) {
      const op = page.locator('[data-op="op_fronteira"]');
      if (await op.isEnabled()) await op.click();
    }
    if (turn === 6) {
      const op = page.locator('[data-op="op_guine_patrulhas"]');
      if (!(await op.isEnabled())) throw new Error('op_guine_patrulhas unavailable in 1963 I');
      await op.click();
    }
    if (turn === 7) {
      // Reach the historical occupation mix via fine-tune sliders: Ocupação 50 / Mobilidade 30 / Psicossocial 20.
      const fineTuneToggle = page.locator('[data-testid="warroom-finetune-toggle"]');
      await fineTuneToggle.click();
      if ((await fineTuneToggle.getAttribute('aria-expanded')) !== 'true') throw new Error('turn-7 fine-tune did not open');
      // Keyboard fine-tune on Mobilidade: 50 -> 45 -> 40 -> 35 -> 30 rebalances to 30/50/20.
      const mobilitySlider = page.locator('[data-doctrine-slider="mobilidade"]');
      await mobilitySlider.focus();
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(50);
      }
      const doctrine7 = await page.evaluate(() =>
        Object.fromEntries([...document.querySelectorAll('[data-doctrine]')].map((el) => [el.getAttribute('data-doctrine'), el.textContent.trim()])),
      );
      if (doctrine7.mobilidade !== '30%' || doctrine7.ocupacao !== '50%' || doctrine7.psicossocial !== '20%') {
        throw new Error('turn-7 fine-tune did not reach 30/50/20: ' + JSON.stringify(doctrine7));
      }
      await fineTuneToggle.click();
      if ((await fineTuneToggle.getAttribute('aria-expanded')) !== 'false') throw new Error('turn-7 fine-tune did not collapse');
      log.push('turn-7 fine-tune ok: Ocupação 50 / Mobilidade 30 / Psicossocial 20, fine-tune collapsed before resolving');
      const op = page.locator('[data-op="op_aldeamentos"]');
      if (!(await op.isEnabled())) throw new Error('op_aldeamentos unavailable in 1963 II');
      await op.click();
    }
    if (turn === 8) {
      const op = page.locator('[data-op="op_guine_patrulhas"]');
      const note = await op.locator('.op-note').innerText();
      if (!(await op.isEnabled())) throw new Error('concluded Guiné patrols cannot be renewed in turn 8: ' + note);
      if (!note.includes('Disponível para renovar') || !note.includes('nova autorização e custo')) {
        throw new Error('Guiné patrols renewal status is unclear: ' + note);
      }
      await shot('08g-guine-patrols-renewal');
      log.push('renewable operation gate ok: concluded Guiné patrols offer explicit renewal with new authorisation and cost');
      await exerciseRenewalTurn();
    }
    if (turn === 9) {
      const op = page.locator('[data-op="op_tridente"]');
      if (!(await op.isEnabled())) throw new Error('op_tridente unavailable in 1964 I');
      await op.click();
      await page.waitForSelector('[data-plan-panel="op_tridente"]');
      const planText = await page.locator('[data-plan-panel="op_tridente"]').innerText();
      if (!planText.includes('Plano da operação') || !planText.includes('Previsão')) throw new Error('Tridente plan panel incomplete: ' + planText.slice(0, 120));
      await page.waitForTimeout(200);
      await shot('08e-plan-tridente');
      await page.locator('[data-plan-panel="op_tridente"] [data-plan-intel="reforcada"]').click();
      await page.waitForTimeout(120);
      const pressed = await page.locator('[data-plan-panel="op_tridente"] [data-plan-intel="reforcada"]').getAttribute('aria-pressed');
      if (pressed !== 'true') throw new Error('plan intel selection did not update');
      await shot('08e2-plan-tridente-reforcada');
      await page.locator('[data-plan-panel="op_tridente"] [data-plan-intel="normal"]').click();
      await page.waitForTimeout(120);
      log.push('Tridente plan panel ok: forecast, intel toggle and reset to historical plan');
    }
    if (turn === 13) {
      const op = page.locator('[data-op="op_aguia"]');
      if (!(await op.isEnabled())) throw new Error('op_aguia unavailable in 1965 II');
      await op.click();
    }
    if (turn === 15) {
      const g = page.locator('[data-op="op_grifo"]');
      if (!(await g.isEnabled())) throw new Error('op_grifo unavailable in 1966 I');
      await g.click();
      await page.waitForSelector('[data-plan-panel="op_grifo"]');
      const grifoPlan = await page.locator('[data-plan-panel="op_grifo"]').innerText();
      if (!grifoPlan.includes('Plano da operação') || !grifoPlan.includes('Previsão')) {
        throw new Error('Grifo plan panel incomplete: ' + grifoPlan.slice(0, 140));
      }
      if (grifoPlan.includes('Operação secreta') || grifoPlan.includes('Risco de exposição')) {
        throw new Error('Grifo discreet plan panel should not show secrecy/cover section');
      }
      await page.waitForTimeout(150);
      await shot('08g-plan-grifo');
      log.push('Grifo plan panel ok: discreet operation without cover/risk block');
      await page.waitForTimeout(80);
      const a = page.locator('[data-op="op_africanizacao"]');
      if (!(await a.isEnabled())) throw new Error('op_africanizacao unavailable in 1966 I');
      await a.click();
      await page.waitForSelector('[data-plan-panel="op_africanizacao"]');
      const africanizacaoPlan = await page.locator('[data-plan-panel="op_africanizacao"]').innerText();
      if (
        !africanizacaoPlan.includes('Plano da operação') ||
        !africanizacaoPlan.includes('Previsão') ||
        africanizacaoPlan.includes('Operação secreta') ||
        africanizacaoPlan.includes('Risco de exposição')
      ) {
        throw new Error('Africanização public plan panel incomplete: ' + africanizacaoPlan.replace(/\s+/g, ' ').slice(0, 160));
      }
      log.push('Africanização plan panel ok: public funding/command/intel forecast');
    }
    if (turn === 20) {
      const t = page.locator('[data-op="op_tete"]');
      if (!(await t.isEnabled())) throw new Error('op_tete unavailable in 1967 III');
      await t.click();
      await page.waitForSelector('[data-plan-panel="op_tete"]');
      const tetePlan = await page.locator('[data-plan-panel="op_tete"]').innerText();
      if (
        !tetePlan.includes('Plano da operação') ||
        !tetePlan.includes('Previsão') ||
        tetePlan.includes('Operação secreta') ||
        tetePlan.includes('Risco de exposição')
      ) {
        throw new Error('Sector F public plan panel incomplete: ' + tetePlan.replace(/\s+/g, ' ').slice(0, 160));
      }
      log.push('Sector F plan panel ok: public funding/command/intel forecast');
    }
    if (turn === 25) {
      const n = page.locator('[data-op="op_no_gordio"]');
      if (!(await n.isEnabled())) throw new Error('op_no_gordio unavailable in 1970');
      await n.click();
      await page.waitForTimeout(80);
      const m = page.locator('[data-op="op_mar_verde"]');
      if (!(await m.isEnabled())) throw new Error('op_mar_verde unavailable in 1970');
      await m.click();
      await page.waitForSelector('[data-plan-panel="op_mar_verde"]');
      const mvPlan = await page.locator('[data-plan-panel="op_mar_verde"]').innerText();
      if (!mvPlan.includes('Operação secreta') || !mvPlan.includes('Risco de exposição')) throw new Error('Mar Verde secret plan panel incomplete: ' + mvPlan.slice(0, 140));
      if (!mvPlan.includes('Exposição garantida: plano histórico')) throw new Error('Mar Verde historical forced exposure is not disclosed: ' + mvPlan.slice(-220));
      if ((await page.locator('[data-testid="forced-exposure-op_mar_verde"]').getAttribute('data-forced-exposure')) !== 'historico') {
        throw new Error('Mar Verde forced-exposure reason does not match the historical plan');
      }
      await page.locator('[data-plan-panel="op_mar_verde"] [data-plan-cover="comercial"]').click();
      await page.waitForTimeout(100);
      await page.locator('[data-plan-panel="op_mar_verde"] [data-plan-cover="negacao"]').click();
      await page.waitForTimeout(100);
      await shot('08f-plan-mar-verde');
      log.push('Mar Verde secret plan panel ok: cover options, exposure forecast and historical plan restored');
      await withLanguageOn(page, 'en', async () => {
        await page.waitForFunction(() => document.querySelector('[data-plan-panel="op_mar_verde"]')?.textContent?.includes('Official denial: Portugal was not in Conakry'));
        const planEn = await page.locator('[data-plan-panel="op_mar_verde"]').textContent();
        if (!planEn.includes('Cover story') || !planEn.includes('Official denial: Portugal was not in Conakry')) {
          throw new Error('Mar Verde EN cover-option label missing: ' + planEn.slice(0, 160));
        }
        if (!planEn.includes('The historical cover: Lisbon’s denial and attribution of the action to the Guinean opposition.')) {
          throw new Error('Mar Verde EN cover-option note missing: ' + planEn.slice(-220));
        }
        if (planEn.includes('Negação oficial')) throw new Error('Mar Verde EN plan panel keeps the PT cover label');
        await shot('08f-plan-mar-verde-en', { target: '[data-plan-panel="op_mar_verde"]' });
      });
      if (!(await page.locator('[data-plan-panel="op_mar_verde"]').innerText()).includes('Operação secreta')) {
        throw new Error('Mar Verde plan panel did not return to Portuguese');
      }
      log.push('Mar Verde plan panel EN ok: secret cover-option label + note translated -> back to PT');
    }
    if (turn === 27) {
      const m = page.locator('[data-op="op_marosca"]');
      if (!(await m.isEnabled())) throw new Error('op_marosca unavailable in 1972');
      await m.click();
      await page.waitForSelector('[data-plan-panel="op_marosca"]');
      const maroscaPlan = await page.locator('[data-plan-panel="op_marosca"]').innerText();
      if (
        !maroscaPlan.includes('Operação secreta') ||
        !maroscaPlan.includes('Risco de exposição') ||
        !maroscaPlan.includes('Sem comunicado público')
      ) {
        throw new Error('Marosca secret plan panel incomplete: ' + maroscaPlan.slice(0, 160));
      }
      const summary = page.locator('[data-plan-panel="op_marosca"] .plan-summary');
      const summaryBefore = await summary.innerText();
      if (!summaryBefore.includes('Risco de exposição: Elevado')) {
        throw new Error('Marosca historical plan risk band is not Elevado: ' + summaryBefore);
      }
      if (!summaryBefore.includes('Fuga de informação prevista para o turno 28')) {
        throw new Error('Marosca deferred leak is not disclosed: ' + summaryBefore);
      }
      if (!summaryBefore.includes('Custo no Tesouro:') || !summaryBefore.includes('Fundos reservados:') || !summaryBefore.includes('milhares de contos')) {
        throw new Error('Marosca plan summary units missing: ' + summaryBefore);
      }
      await page.waitForTimeout(150);
      await summary.scrollIntoViewIfNeeded();
      await shot('08h-plan-marosca', { target: '[data-plan-panel="op_marosca"] .plan-summary' });
      await page.locator('[data-plan-panel="op_marosca"] [data-plan-cover="rotina"]').click();
      await page.waitForTimeout(150);
      const summaryRoutine = await summary.innerText();
      if (!summaryRoutine.includes('Risco de exposição: Crítico')) {
        throw new Error('Marosca routine cover did not raise risk to Crítico: ' + summaryRoutine);
      }
      if (!summaryRoutine.includes('Exposição garantida: resultado previsto com risco crítico')) {
        throw new Error('Marosca critical leak is not disclosed as guaranteed: ' + summaryRoutine);
      }
      if ((await page.locator('[data-testid="forced-exposure-op_marosca"]').getAttribute('data-forced-exposure')) !== 'leak') {
        throw new Error('Marosca forced-exposure reason does not match the critical leak rule');
      }
      await shot('08h2-plan-marosca-risco', { target: '[data-plan-panel="op_marosca"] .plan-summary' });
      await exerciseSameOperationSummary();
      await page.locator('[data-plan-panel="op_marosca"] [data-plan-cover="sem_comunicado"]').click();
      await page.waitForTimeout(150);
      const summaryRestored = await summary.innerText();
      if (!summaryRestored.includes('Risco de exposição: Elevado')) {
        throw new Error('Marosca historical cover did not restore risk band: ' + summaryRestored);
      }
      if (!summaryRestored.includes('Fuga de informação prevista para o turno 28')) {
        throw new Error('Marosca deferred leak was not restored with the historical cover: ' + summaryRestored);
      }
      const pressedCover = await page.locator('[data-plan-panel="op_marosca"] [data-plan-cover="sem_comunicado"]').getAttribute('aria-pressed');
      if (pressedCover !== 'true') throw new Error('Marosca historical cover not restored');
      log.push('Marosca secret plan panel ok: cover toggle Elevado <-> Crítico, historical plan restored');
    }
    await page.waitForTimeout(300);
    await shot(`09-warroom-filled-t${turn}`);
    const beforeResolveAudio = await readAudioOn(page);
    await page.locator('[data-action="resolve"]').click();
    await page.waitForSelector('.report-screen');
    await waitForAudioCue(page, 'report', `report-turn-${turn}`);
    const reportAudio = await readAudioOn(page);
    for (const id of ['boom', 'paper']) {
      const before = beforeResolveAudio.sfxStartsById[id] ?? 0;
      const after = reportAudio.sfxStartsById[id] ?? 0;
      if (after !== before + 1) {
        throw new Error(`report-turn-${turn} ${id} entry count mismatch: ${before} -> ${after}`);
      }
    }
    audioEvidence.reportEntry.push({ turn, before: beforeResolveAudio, after: reportAudio });
    await page.waitForTimeout(450);
    await shot(`10-report-t${turn}`);
    log.push(`turn ${turn} resolved (requests answered: ${n})`);
    await page.locator('[data-action="next-turn"]').click();
    if (turn < 29) {
      await page.waitForSelector('.report-screen', { state: 'detached' });
      const afterExitAudio = await readAudioOn(page);
      const beforeBoom = reportAudio.sfxStartsById.boom ?? 0;
      const afterBoom = afterExitAudio.sfxStartsById.boom ?? 0;
      if (afterBoom !== beforeBoom) {
        throw new Error(`report-turn-${turn} exit emitted boom: ${beforeBoom} -> ${afterBoom}`);
      }
      audioEvidence.reportExit.push({ turn, beforeBoom, afterBoom, snapshot: afterExitAudio });
    }
  };

  // Turn 0
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene(); // Cassanje
  await resolveScene('06-scene-norte-angola'); // Norte
  await resolveScene('07-scene-abrilada'); // Abrilada
  await resolveScene('24-scene-casa-sao-bento'); // private life: the house of São Bento
  await ordersForTurn(0);

  // Turn 1 (briefing now carries the delayed letters from the first requests)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('11-briefing-1961-II');
  const lettersCount = await page.locator('.inbox-letter').count();
  if (lettersCount < 4) throw new Error('expected delayed letters in inbox, got ' + lettersCount);
  log.push(`inbox letters at turn 1: ${lettersCount}`);
  // Private-life card reflects the previous quarter's choice at São Bento.
  const privSaude = await page.locator('[data-testid="private-saude"]').innerText();
  const privCasa = await page.locator('[data-testid="private-casa"]').innerText();
  if (privCasa !== 'Aquecida') throw new Error('expected private casa Aquecida after t0 cozinha, got ' + privCasa);
  log.push(`private card at turn 1: saúde=${privSaude}, casa=${privCasa}`);
  const bondRows = await page.locator('.bond-row').count();
  if (bondRows !== 4) throw new Error('expected 4 relationship bonds in briefing, got ' + bondRows);
  const bondNote = await page.locator('[data-testid="bonds-note"]').innerText();
  if (!bondNote.includes('não alteram')) throw new Error('bonds narrative note missing: ' + bondNote);
  for (const probe of [
    { bondId: 'emilia', archiveId: 'emilia', name: 'D. Emília Pais', selector: '[data-bond-archive="emilia"]' },
    { bondId: 'guedes', archiveId: 'guedes', name: 'Dr. Antero Guedes', selector: '[data-portrait-archive="guedes"]' },
    { bondId: 'helena', archiveId: 'secretary', name: 'D. Helena de Sousa', selector: '[data-bond-archive="secretary"]' },
  ]) {
    const trigger = page.locator(`[data-bond="${probe.bondId}"] ${probe.selector}`);
    if ((await trigger.count()) !== 1) throw new Error('bond Archive trigger missing: ' + probe.bondId);
    const target = await trigger.boundingBox();
    if (!target || target.width < 44 || target.height < 44) {
      throw new Error('bond Archive target below 44px: ' + probe.bondId + ' ' + JSON.stringify(target));
    }
    await trigger.click();
    await page.waitForSelector('.archive-modal');
    const openedTitle = (await page.locator('.archive-entry h3').innerText()).trim();
    if (openedTitle !== probe.name) throw new Error(`bond Archive mismatch: ${probe.bondId} -> ${openedTitle}`);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.archive-modal', { state: 'detached' });
    await page.waitForFunction(({ bondId, archiveId }) => {
      const active = document.activeElement;
      return Boolean(active?.closest(`[data-bond="${bondId}"]`) && (
        active.getAttribute('data-bond-archive') === archiveId ||
        active.getAttribute('data-portrait-archive') === archiveId
      ));
    }, { bondId: probe.bondId, archiveId: probe.archiveId });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => innerWidth === 390);
  const mobileBonds = await page.evaluate(() => ({
    viewport: innerWidth,
    rows: [...document.querySelectorAll('.bond-row')].map((row) => {
      const rect = row.getBoundingClientRect();
      const name = row.querySelector('[data-bond-archive]')?.getBoundingClientRect();
      const portrait = row.querySelector('[data-portrait-archive]')?.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        overflow: row.scrollWidth > row.clientWidth + 1,
        nameHeight: name?.height ?? 0,
        portraitWidth: portrait?.width ?? 0,
        portraitHeight: portrait?.height ?? 0,
      };
    }),
  }));
  if (
    mobileBonds.rows.length !== 4 || mobileBonds.rows.some((row) =>
      row.left < -1 || row.right > mobileBonds.viewport + 1 || row.overflow ||
      row.nameHeight < 44 || row.portraitWidth < 44 || row.portraitHeight < 44
    )
  ) {
    throw new Error('mobile bond layout/targets failed: ' + JSON.stringify(mobileBonds));
  }
  await shot('05d-briefing-bonds-mobile');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => innerWidth === 1440);
  log.push('bond Archive links ok: D. Emília name, Dr. Antero portrait and D. Helena -> secretary, with focus restored; mobile targets >=44px');
  const lookaheadNote = await page.locator('[data-testid="newspaper-lookahead"]').innerText();
  if (!lookaheadNote.toLowerCase().includes('meses seguintes')) throw new Error('newspaper look-ahead caption missing: ' + lookaheadNote);
  const sentimentHelps = await page.locator('.sentiment-help summary').count();
  if (sentimentHelps < 6) throw new Error('accessible sentiment explanations missing on briefing: ' + sentimentHelps);
  const briefingBridgeCount = await page.locator('[data-testid="briefing-reserve-bridge"]').count();
  log.push(`bonds at turn 1: ${(await page.locator('.bond-row .bond-level').allInnerTexts()).join(', ')}; narrative note + look-ahead caption + ${sentimentHelps} sentiment explanations; reserve bridge blocks: ${briefingBridgeCount}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('11b-scene-gente-que-vem-de-longe');
  await resolveScene();
  await resolveScene();
  await resolveScene('25-scene-cafe-dr-antero');
  await ordersForTurn(1);
  await resolveTheatre('71f-scene-viriato', ['Viriato — as colunas para Nambuangongo', 'Nambuangongo']);

  // Turn 2 (also help, save, menu and archive proofs at briefing)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  // Ajuda (legend of indicators)
  await page.getByRole('button', { name: 'Ajuda: como ler os indicadores' }).click();
  await page.waitForSelector('.help-modal'.replace('.help-modal', '[data-testid="help-modal"]'));
  await page.waitForTimeout(250);
  await shot('12a-help');
  await page.getByRole('button', { name: 'Entendido' }).click();
  await page.waitForSelector('[data-testid="help-modal"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const helpRestored = await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? '').trim());
  if (!helpRestored.includes('Ajuda')) throw new Error('help focus not restored to trigger: ' + helpRestored);
  // In-game Credits access from Help: opens over the briefing without leaving the run.
  await page.getByRole('button', { name: 'Ajuda: como ler os indicadores' }).click();
  await page.waitForSelector('[data-testid="help-modal"]');
  await page.locator('[data-testid="help-open-credits"]').click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  if ((await page.locator('.briefing-screen').count()) !== 1) throw new Error('in-game credits left the current run');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  if ((await page.locator('.briefing-screen').count()) !== 1) throw new Error('closing in-game credits left the briefing');
  log.push('in-game credits modal reachable from Help without leaving the run');
  // Guardar toast
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await page.waitForSelector('.toast');
  log.push('save toast ok: ' + (await page.locator('.toast').innerText()));
  // Menu -> title -> Continuar resumes the same briefing
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.waitForSelector('.start-screen');
  await page.waitForTimeout(300);
  await shot('12m-menu');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  log.push('menu -> continuar resumes briefing ok');
  const savedTurn2 = await page.evaluate(() => localStorage.getItem('guerra-colonial-save-v1'));
  if (!savedTurn2) throw new Error('missing turn-2 save for multi-slot proof');
  const turn2Parsed = JSON.parse(savedTurn2);
  const turn2State = turn2Parsed?.state ?? turn2Parsed;
  if (turn2State.turn !== 2 || turn2State.phase !== 'briefing') {
    throw new Error('unexpected turn-2 save for multi-slot proof: ' + JSON.stringify({ turn: turn2State.turn, phase: turn2State.phase }));
  }
  // V1 persistent right rail (Diário · Mapa · Situação) + interactive strategic map layers and expanded modal.
  const railInitial = await page.evaluate(() => {
    const r = document.querySelector('[data-testid="view-rail"]');
    const main = document.querySelector('main');
    const rr = r?.getBoundingClientRect();
    const mr = main?.getBoundingClientRect();
    return {
      position: r ? getComputedStyle(r).position : '',
      sideBySide: Boolean(rr && mr && mr.right <= rr.left + 1),
      tabs: [...document.querySelectorAll('.rail-tabs [role="tab"]')].map((el) => el.getAttribute('data-testid')),
      selected: document.querySelector('[data-testid="rail-tab-diario"]')?.getAttribute('aria-selected') ?? '',
      panel: Boolean(document.querySelector('[data-testid="rail-panel-diario"]')),
      quarter: Boolean(document.querySelector('[data-testid="rail-panel-diario"] [data-rail-quarter]')),
      openJournal: Boolean(document.querySelector('[data-testid="rail-open-journal"]')),
      textScale: document.body.dataset.textScale ?? '',
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
  if (
    railInitial.position !== 'sticky' || !railInitial.sideBySide || railInitial.tabs.length !== 3 ||
    railInitial.selected !== 'true' || !railInitial.panel || !railInitial.quarter || !railInitial.openJournal ||
    railInitial.textScale !== 'normal' || railInitial.overflow
  ) {
    throw new Error('view rail initial state failed: ' + JSON.stringify(railInitial));
  }
  await page.locator('[data-testid="rail-tab-diario"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('[data-testid="rail-panel-mapa"]');
  await page.waitForTimeout(150);
  const railMap = await page.evaluate(() => ({
    focus: document.activeElement?.getAttribute('data-testid') ?? '',
    selected: document.querySelector('[data-testid="rail-tab-mapa"]')?.getAttribute('aria-selected') ?? '',
    map: Boolean(document.querySelector('[data-testid="rail-strategic-map"]')),
    layers: document.querySelectorAll('[data-testid^="rail-map-layer-"]').length,
    pressed: document.querySelector('[data-testid="rail-map-layer-estado"]')?.getAttribute('aria-pressed') ?? '',
    cards: document.querySelectorAll('[data-testid="rail-strategic-map"] .map-card').length,
    openCards: document.querySelectorAll('[data-testid="rail-strategic-map"] .map-card[data-front-open="true"]').length,
    closedCards: document.querySelectorAll('[data-testid="rail-strategic-map"] .map-card[data-front-open="false"]').length,
    status: document.querySelector('[data-testid="rail-map-status"]')?.textContent?.trim() ?? '',
    geos: document.querySelectorAll('[data-testid="rail-strategic-map"] [data-geo="natural-earth-10m"]').length,
    geoPathChars: [...document.querySelectorAll('[data-testid="rail-strategic-map"] .map-silhouette-path')].map((el) => el.getAttribute('d')?.length ?? 0),
  }));
  if (
    railMap.focus !== 'rail-tab-mapa' || railMap.selected !== 'true' || !railMap.map || railMap.layers !== 4 ||
    railMap.pressed !== 'true' || railMap.cards !== 4 || railMap.openCards !== 1 || railMap.closedCards !== 2 || !railMap.status ||
    railMap.geos !== 4 || railMap.geoPathChars.length !== 4 || railMap.geoPathChars.some((n) => n < 400)
  ) {
    throw new Error('rail strategic map failed: ' + JSON.stringify(railMap));
  }
  await page.locator('[data-testid="rail-map-layer-apoio"]').click();
  await page.waitForTimeout(100);
  const railApoio = await page.evaluate(() => ({
    pressed: document.querySelector('[data-testid="rail-map-layer-apoio"]')?.getAttribute('aria-pressed') ?? '',
    estadoPressed: document.querySelector('[data-testid="rail-map-layer-estado"]')?.getAttribute('aria-pressed') ?? '',
    status: document.querySelector('[data-testid="rail-map-status"]')?.textContent?.trim() ?? '',
    angolaBand: document.querySelector('[data-testid="rail-strategic-map"] .map-card[data-map-theatre="angola"]')?.getAttribute('data-band') ?? '',
  }));
  if (railApoio.pressed !== 'true' || railApoio.estadoPressed !== 'false' || !railApoio.status.includes('Apoio') || !railApoio.status.includes('Angola') || !railApoio.angolaBand) {
    throw new Error('rail map layer switch failed: ' + JSON.stringify(railApoio));
  }
  await page.locator('[data-testid="rail-map-layer-decisoes"]').click();
  await page.waitForTimeout(100);
  const railDecisoes = await page.evaluate(() => ({
    pressed: document.querySelector('[data-testid="rail-map-layer-decisoes"]')?.getAttribute('aria-pressed') ?? '',
    markers: document.querySelectorAll('[data-testid="rail-strategic-map"] .map-marker').length,
    glyphs: document.querySelectorAll('[data-testid="rail-strategic-map"] .map-glyph').length,
  }));
  if (railDecisoes.pressed !== 'true' || railDecisoes.markers < 1 || railDecisoes.glyphs < 1) {
    throw new Error('rail decisions layer failed: ' + JSON.stringify(railDecisoes));
  }
  await shot('13a-rail-map');
  await page.locator('[data-testid="rail-open-map"]').focus();
  await page.locator('[data-testid="rail-open-map"]').click();
  await page.waitForSelector('[data-testid="strategic-map-modal"]');
  await page.waitForTimeout(200);
  const strategicModal = await page.evaluate(() => {
    const m = document.querySelector('[data-testid="strategic-map-modal"]');
    const r = m?.getBoundingClientRect();
    const labelId = m?.getAttribute('aria-labelledby') ?? '';
    return {
      role: m?.getAttribute('role') ?? '',
      ariaModal: m?.getAttribute('aria-modal') ?? '',
      heading: document.getElementById(labelId)?.textContent?.trim() ?? '',
      focusOnHeading: document.activeElement?.id === labelId,
      cards: m?.querySelectorAll('.map-card').length ?? 0,
      geos: m?.querySelectorAll('[data-testid="modal-strategic-map"] [data-geo="natural-earth-10m"]').length ?? 0,
      map: Boolean(m?.querySelector('[data-testid="modal-strategic-map"]')),
      layers: m?.querySelectorAll('[data-testid^="modal-map-layer-"]').length ?? 0,
      legendRows: m?.querySelectorAll('[data-testid="modal-map-legend"] .map-legend-row').length ?? 0,
      legendCats: m?.querySelectorAll('[data-testid="modal-map-legend"] .map-legend-cat').length ?? 0,
      textAlt: Boolean(m?.querySelector('details[open][data-testid="modal-map-text-alt"]')),
      fits: Boolean(r && r.left >= -1 && r.right <= window.innerWidth + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1),
      bodyOverflow: document.body.style.overflow,
    };
  });
  const strategicHonesty = page.locator('[data-testid="strategic-map-modal"] .map-honesty');
  const strategicHonestyText = (await strategicHonesty.innerText()).trim();
  const strategicHonestyVisible = await strategicHonesty.isVisible();
  if (
    strategicModal.role !== 'dialog' || strategicModal.ariaModal !== 'true' || !strategicModal.heading ||
    !strategicModal.focusOnHeading || strategicModal.cards !== 4 || strategicModal.geos !== 4 || !strategicModal.map || strategicModal.layers !== 4 ||
    strategicModal.legendRows !== 9 || strategicModal.legendCats !== 8 || !strategicModal.textAlt ||
    !strategicModal.fits || strategicModal.bodyOverflow !== 'hidden' || !strategicHonestyVisible ||
    strategicHonestyText !== 'Esquema · sem precisão provincial · painéis em escalas diferentes'
  ) {
    throw new Error('strategic map modal failed: ' + JSON.stringify({ ...strategicModal, strategicHonestyText, strategicHonestyVisible }));
  }
  await page.locator('[data-testid="modal-map-layer-guerrilha"]').click();
  await page.waitForTimeout(100);
  const modalLayer = await page.evaluate(() => ({
    pressed: document.querySelector('[data-testid="modal-map-layer-guerrilha"]')?.getAttribute('aria-pressed') ?? '',
    status: document.querySelector('[data-testid="modal-map-status"]')?.textContent?.trim() ?? '',
    textAlt: document.querySelector('details[open][data-testid="modal-map-text-alt"]')?.textContent ?? '',
  }));
  if (modalLayer.pressed !== 'true' || !modalLayer.status.includes('Guerrilha') || !modalLayer.textAlt.includes('Angola') || !modalLayer.textAlt.includes('Portugal')) {
    throw new Error('strategic map modal layer/text alternative failed: ' + JSON.stringify(modalLayer));
  }
  await shot('13a2-strategic-map-modal');
  await strategicHonesty.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const note = document.querySelector('[data-testid="strategic-map-modal"] .map-honesty');
    const body = document.querySelector('[data-testid="strategic-map-modal"] .strategic-map-modal-body');
    if (!note || !body) return false;
    const n = note.getBoundingClientRect();
    const b = body.getBoundingClientRect();
    const top = Math.max(0, b.top);
    const bottom = Math.min(window.innerHeight, b.bottom);
    return n.width > 0 && n.height > 0 && n.top >= top - 1 && n.bottom <= bottom + 1;
  });
  const strategicHonestyInView = await strategicHonesty.evaluate((el) => {
    const note = el.getBoundingClientRect();
    const body = el.closest('.strategic-map-modal-body')?.getBoundingClientRect();
    if (!body) return false;
    return note.top >= Math.max(0, body.top) - 1 && note.bottom <= Math.min(window.innerHeight, body.bottom) + 1;
  });
  if (!strategicHonestyInView) throw new Error('strategic map honesty note is outside the expanded scrollport');
  log.push(`strategic map honesty visible in expanded scrollport: ${strategicHonestyText}`);
  await checkGreyscaleMapOn(page, {
    filterSelector: '[data-testid="modal-strategic-map"]',
    mapSelector: '[data-testid="modal-strategic-map"]',
    legendSelector: '[data-testid="modal-map-legend"]',
    captureName: '13a3-strategic-map-greyscale',
    kind: 'strategic',
  });
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="strategic-map-modal"]', { state: 'detached' });
  await page.waitForTimeout(120);
  const mapFocus = await page.evaluate(() => ({
    testid: document.activeElement?.getAttribute('data-testid') ?? '',
    bodyOverflow: document.body.style.overflow,
  }));
  if (mapFocus.testid !== 'rail-open-map' || mapFocus.bodyOverflow !== '') {
    throw new Error('strategic map modal Escape/focus restore failed: ' + JSON.stringify(mapFocus));
  }
  await page.locator('[data-testid="rail-tab-situacao"]').click();
  await page.waitForSelector('[data-testid="rail-panel-situacao"]');
  const railSituacao = await page.evaluate(() => ({
    meters: document.querySelectorAll('[data-testid="rail-panel-situacao"] [data-rail-meter]').length,
    theatres: document.querySelectorAll('[data-testid="rail-panel-situacao"] [data-rail-theatre]').length,
    sentiments: document.querySelectorAll('[data-testid="rail-panel-situacao"] [data-rail-sentiment]').length,
  }));
  if (railSituacao.meters !== 6 || railSituacao.theatres !== 3 || railSituacao.sentiments !== 6) {
    throw new Error('rail situation tab failed: ' + JSON.stringify(railSituacao));
  }
  await page.locator('[data-testid="rail-tab-diario"]').click();
  await page.waitForSelector('[data-testid="rail-panel-diario"]');
  log.push('view rail ok: sticky side-by-side, keyboard tabs, map layers (4 cards, 1 open/2 closed), coercion/layer status, modal 2x2 + legend 9/8 + text alternative + Escape/focus; situation 6/3/6');
  // Toggleable decisions journal alongside the briefing: opens as a complementary side rail on wide
  // desktop, shows current standings and past decisions/impacts after turn 1, closes again from the TopBar.
  const journalToggle = page.locator('[data-testid="journal-toggle"]');
  if ((await journalToggle.count()) !== 1 || (await journalToggle.getAttribute('aria-expanded')) !== 'false' || (await page.locator('[data-testid="journal-panel"]').count()) !== 0) {
    throw new Error('journal toggle initial state missing');
  }
  await journalToggle.click();
  await page.waitForSelector('[data-testid="journal-panel"]');
  await page.waitForTimeout(250);
  await shot('13b-journal-open');
  const journalInfo = await page.evaluate(() => {
    const p = document.querySelector('[data-testid="journal-panel"]');
    const pr = p?.getBoundingClientRect();
    const mr = document.querySelector('main')?.getBoundingClientRect();
    const text = p?.textContent ?? '';
    return {
      role: p?.getAttribute('role') ?? '',
      ariaModal: p?.getAttribute('aria-modal') ?? '',
      position: p ? getComputedStyle(p).position : '',
      sideBySide: Boolean(pr && mr && mr.right <= pr.left + 1),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      turns: [...(p?.querySelectorAll('[data-journal-turn]') ?? [])].map((el) => el.getAttribute('data-journal-turn')),
      scenes: p?.querySelectorAll('[data-journal-scene]').length ?? 0,
      requests: p?.querySelectorAll('[data-journal-request]').length ?? 0,
      deltas: p?.querySelectorAll('[data-journal-delta]').length ?? 0,
      meters: p?.querySelectorAll('[data-journal-meter]').length ?? 0,
      theatres: p?.querySelectorAll('[data-journal-theatre]').length ?? 0,
      sentiments: p?.querySelectorAll('[data-journal-sentiment]').length ?? 0,
      textOk: text.includes('Diário de decisões') && text.includes('Situação actual') && text.includes('Decisões anteriores'),
      expanded: document.querySelector('[data-testid="journal-toggle"]')?.getAttribute('aria-expanded') ?? '',
    };
  });
  if (
    journalInfo.role !== 'complementary' || journalInfo.ariaModal !== '' || journalInfo.position !== 'sticky' ||
    !journalInfo.sideBySide || journalInfo.overflow || journalInfo.expanded !== 'true' ||
    journalInfo.turns.length < 2 || journalInfo.scenes < 4 || journalInfo.requests < 4 || journalInfo.deltas < 1 ||
    journalInfo.meters !== 6 || journalInfo.theatres !== 3 || journalInfo.sentiments !== 6 || !journalInfo.textOk
  ) {
    throw new Error('journal open/side rail/content failed: ' + JSON.stringify(journalInfo));
  }
  await journalToggle.click();
  await page.waitForSelector('[data-testid="journal-panel"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const journalClosed = await page.evaluate(() => ({
    expanded: document.querySelector('[data-testid="journal-toggle"]')?.getAttribute('aria-expanded'),
    focus: document.activeElement?.getAttribute('data-testid'),
    panel: Boolean(document.querySelector('[data-testid="journal-panel"]')),
  }));
  if (journalClosed.expanded !== 'false' || journalClosed.focus !== 'journal-toggle' || journalClosed.panel) {
    throw new Error('journal close failed: ' + JSON.stringify(journalClosed));
  }
  log.push('journal toggle ok: complementary side rail, standings 6/3/6, turns ' + JSON.stringify(journalInfo.turns) + ', scenes ' + journalInfo.scenes + ', requests ' + journalInfo.requests + ', deltas ' + journalInfo.deltas + '; hides again');
  // Archive (fixed size, tabs, cross-links)
  await page.getByRole('button', { name: 'Arquivo' }).first().click();
  await page.waitForSelector('.archive-modal');
  await page.waitForTimeout(350);
  await shot('12-archive');
  await checkArchiveList('12-archive');
  // Archive portrait zoom: keyboard Enter opens the nested lightbox, Escape closes only the lightbox
  // and restores focus to the portrait trigger inside the still-open Archive.
  const archivePortrait = page.locator('.archive-entry [data-testid="portrait-zoom"]');
  if ((await archivePortrait.count()) !== 1) throw new Error('archive portrait zoom trigger missing');
  await archivePortrait.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('[data-testid="photo-lightbox"]');
  const portraitLb = await page.evaluate(() => {
    const dlg = document.querySelector('[data-testid="photo-lightbox"]');
    return {
      role: dlg?.getAttribute('role') ?? '',
      title: dlg?.querySelector('.lightbox-title')?.textContent ?? '',
      credit: dlg?.querySelector('.lightbox-credit')?.textContent ?? '',
      links: dlg?.querySelectorAll('.credit-links a').length ?? 0,
      closeLabel: dlg?.querySelector('[data-testid="photo-lightbox-close"]')?.getAttribute('aria-label') ?? '',
    };
  });
  if (portraitLb.role !== 'dialog' || portraitLb.title.length < 3 || !portraitLb.credit.startsWith('Fotografia:') || portraitLb.links < 1 || portraitLb.closeLabel !== 'Fechar imagem') {
    throw new Error('archive portrait lightbox failed: ' + JSON.stringify(portraitLb));
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="photo-lightbox"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const portraitRestore = await page.evaluate(() => ({
    focus: document.activeElement?.getAttribute('data-testid'),
    archiveOpen: Boolean(document.querySelector('.archive-modal')),
  }));
  if (portraitRestore.focus !== 'portrait-zoom' || !portraitRestore.archiveOpen) {
    throw new Error('archive portrait lightbox focus/nesting failed: ' + JSON.stringify(portraitRestore));
  }
  log.push('archive portrait lightbox ok: ' + portraitLb.title + ' (' + portraitLb.links + ' credit link), Escape restores focus, Archive stays open');
  const spinolaItem = page.locator('.archive-item').filter({ hasText: 'António de Spínola' }).first();
  if ((await spinolaItem.count()) !== 1) throw new Error('archive Spínola entry missing');
  await spinolaItem.click();
  await page.waitForFunction(() => document.querySelector('.archive-entry h3')?.textContent?.trim() === 'António de Spínola');
  const spinolaPortrait = page.locator('.archive-entry .portrait[data-portrait="spinola"]');
  await spinolaPortrait.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const img = document.querySelector('.archive-entry .portrait[data-portrait="spinola"] img');
    return img && img.complete && img.naturalWidth > 0;
  });
  const spinolaEntry = await spinolaPortrait.evaluate((fig) => ({
    src: fig.querySelector('img')?.getAttribute('src') ?? '',
    alt: fig.querySelector('img')?.getAttribute('alt') ?? '',
    credit: fig.querySelector('.portrait-credit')?.textContent?.trim() ?? '',
    links: fig.querySelectorAll('.credit-links a').length,
  }));
  if (
    !spinolaEntry.src.endsWith('/portraits/illus_spinola.svg') ||
    spinolaEntry.alt !== 'Ilustração de António de Spínola' ||
    spinolaEntry.credit !== 'Ilustração' ||
    spinolaEntry.links !== 0
  ) {
    throw new Error('archive Spínola illustration/credit failed: ' + JSON.stringify(spinolaEntry));
  }
  await shot('12a-archive-spinola-illustration');
  await spinolaPortrait.locator('[data-testid="portrait-zoom"]').click();
  await page.waitForSelector('[data-testid="photo-lightbox"]');
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="photo-lightbox-img"]');
    return img && img.complete && img.naturalWidth > 0;
  });
  await page.waitForFunction(() => {
    const backdrop = document.querySelector('.lightbox-backdrop');
    return backdrop && getComputedStyle(backdrop).opacity === '1';
  });
  const spinolaLb = await page.evaluate(() => {
    const dlg = document.querySelector('[data-testid="photo-lightbox"]');
    const img = dlg?.querySelector('[data-testid="photo-lightbox-img"]');
    return {
      title: dlg?.querySelector('.lightbox-title')?.textContent?.trim() ?? '',
      credit: dlg?.querySelector('.lightbox-credit')?.textContent?.trim() ?? '',
      links: dlg?.querySelectorAll('.credit-links a').length ?? 0,
      src: img?.getAttribute('src') ?? '',
      alt: img?.getAttribute('alt') ?? '',
    };
  });
  if (
    spinolaLb.title !== 'António de Spínola' ||
    spinolaLb.credit !== 'Ilustração' ||
    spinolaLb.links !== 0 ||
    !spinolaLb.src.endsWith('/portraits/illus_spinola.svg') ||
    spinolaLb.alt !== 'Ilustração de António de Spínola'
  ) {
    throw new Error('Spínola illustration lightbox failed: ' + JSON.stringify(spinolaLb));
  }
  await shot('12a2-archive-spinola-illustration-lightbox');
  if (
    readFileSync(`${OUT}/12a-archive-spinola-illustration.png`).equals(
      readFileSync(`${OUT}/12a2-archive-spinola-illustration-lightbox.png`),
    )
  ) {
    throw new Error('Spínola entry and lightbox captures are identical');
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="photo-lightbox"]', { state: 'detached' });
  const spinolaRestore = await page.evaluate(() => ({
    focus: document.activeElement?.getAttribute('data-testid'),
    archiveOpen: Boolean(document.querySelector('.archive-modal')),
  }));
  if (spinolaRestore.focus !== 'portrait-zoom' || !spinolaRestore.archiveOpen) {
    throw new Error('Spínola illustration lightbox focus/nesting failed: ' + JSON.stringify(spinolaRestore));
  }
  log.push('archive Spínola illustration ok: original SVG, illustration label, no photographer credit/links, lightbox and focus restore');
  await page.locator('.archive-tab').nth(2).click();
  await page.waitForTimeout(250);
  await shot('12b-archive-timeline');
  await checkArchiveList('12b-archive-timeline');
  // A codex entry in «Cronologia e lugares» carries a credited place photograph.
  await page.locator('.archive-item', { hasText: 'Abrilada' }).click();
  const place = page.locator('.place-photo img');
  await place.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const img = document.querySelector('.place-photo img');
    return img && img.complete && img.naturalWidth > 0;
  });
  const placeCaption = await page.locator('.place-photo figcaption').innerText();
  if (!placeCaption.includes('Fotografia:')) throw new Error('place photo missing credit: ' + placeCaption);
  const placeSourceLink = await page.locator('.place-photo .credit-links a').first().getAttribute('href');
  const placeLicenceLink = await page.locator('.place-photo .credit-links a').nth(1).getAttribute('href');
  if (!placeSourceLink || !placeSourceLink.startsWith('https://commons.wikimedia.org/wiki/File:')) {
    throw new Error('place photo source link missing: ' + placeSourceLink);
  }
  if (!placeLicenceLink || !placeLicenceLink.startsWith('https://creativecommons.org/licenses/by/2.0/')) {
    throw new Error('place photo licence link missing: ' + placeLicenceLink);
  }
  const placeCreditTargets = await page.locator('.place-photo .credit-links a').evaluateAll((els) => els.map((a) => ({ target: a.getAttribute('target'), rel: a.getAttribute('rel'), label: a.getAttribute('aria-label') })));
  if (placeCreditTargets.length !== 2 || placeCreditTargets.some((x) => x.target !== '_blank' || x.rel !== 'noopener noreferrer' || !x.label)) {
    throw new Error('place photo credit links are not safe/accessible: ' + JSON.stringify(placeCreditTargets));
  }
  await page.waitForTimeout(250);
  await shot('12c-archive-place-photo');
  log.push('place photo ok: ' + placeCaption.replace(/\s+/g, ' ').trim());
  // Place photo click-to-zoom: full uncropped image, name, credit, source/licence links and change note.
  await page.locator('[data-testid="place-zoom"]').click();
  await page.waitForSelector('[data-testid="photo-lightbox"]');
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="photo-lightbox-img"]');
    return img && img.complete && img.naturalWidth > 0;
  });
  await page.waitForTimeout(200);
  const placeLb = await page.evaluate(() => {
    const dlg = document.querySelector('[data-testid="photo-lightbox"]');
    const img = dlg?.querySelector('[data-testid="photo-lightbox-img"]');
    const r = img?.getBoundingClientRect();
    return {
      role: dlg?.getAttribute('role') ?? '',
      ariaModal: dlg?.getAttribute('aria-modal') ?? '',
      title: dlg?.querySelector('.lightbox-title')?.textContent ?? '',
      credit: dlg?.querySelector('.lightbox-credit')?.textContent ?? '',
      links: [...(dlg?.querySelectorAll('.credit-links a') ?? [])].map((a) => a.getAttribute('href')),
      change: dlg?.querySelector('.credit-change')?.textContent ?? '',
      fit: img ? getComputedStyle(img).objectFit : '',
      aspectOk: Boolean(img && r && r.height > 0 && img.naturalHeight > 0 && Math.abs(r.width / r.height - img.naturalWidth / img.naturalHeight) < 0.02),
      vw: window.innerWidth,
      vh: window.innerHeight,
      rect: r ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null,
    };
  });
  if (
    placeLb.role !== 'dialog' || placeLb.ariaModal !== 'true' || !placeLb.title.includes('Lisboa') ||
    !placeLb.credit.includes('Fotografia:') || placeLb.links.length !== 2 || placeLb.change.length === 0 ||
    placeLb.fit !== 'contain' || !placeLb.aspectOk || !placeLb.rect ||
    placeLb.rect.l < -1 || placeLb.rect.r > placeLb.vw + 1 || placeLb.rect.t < -1 || placeLb.rect.b > placeLb.vh + 1
  ) {
    throw new Error('place photo lightbox failed: ' + JSON.stringify(placeLb));
  }
  await shot('12d-archive-photo-lightbox');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="photo-lightbox"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const placeLbRestore = await page.evaluate(() => ({
    focus: document.activeElement?.getAttribute('data-testid'),
    archiveOpen: Boolean(document.querySelector('.archive-modal')),
  }));
  if (placeLbRestore.focus !== 'place-zoom' || !placeLbRestore.archiveOpen) {
    throw new Error('place photo lightbox focus/nesting failed: ' + JSON.stringify(placeLbRestore));
  }
  log.push('place photo lightbox ok: uncropped ' + placeLb.title + ', credit + source/licence links + change note, Escape restores focus');
  // Second place photo: Moçambique entry carries the Maputo photo with credit.
  await page.locator('.archive-item').filter({ has: page.locator('strong', { hasText: 'Moçambique' }) }).first().click();
  await page.waitForFunction(() => {
    const cap = document.querySelector('.place-photo figcaption');
    return cap && cap.textContent && cap.textContent.includes('Maputo');
  });
  const maputoCaption = await page.locator('.place-photo figcaption').innerText();
  if (!maputoCaption.includes('Fotografia:')) throw new Error('Maputo photo missing credit: ' + maputoCaption);
  log.push('place photo ok: ' + maputoCaption.replace(/\s+/g, ' ').trim());
  // RTP credited outbound reference (no media copied): Instituições e termos -> RTP Arquivos.
  await page.locator('.archive-tab').nth(1).click();
  await page.waitForFunction(() => [...document.querySelectorAll('.archive-item strong')].some((el) => el.textContent?.trim() === 'PIDE'));
  await checkArchiveList('12e-archive-institutions');
  const pideItem = page.locator('.archive-item').filter({ has: page.locator('strong', { hasText: /^PIDE$/ }) }).first();
  await pideItem.click();
  await page.waitForFunction(() => {
    const img = document.querySelector('.place-photo img');
    return img?.complete && img.naturalWidth > 0 && img.src.includes('pide-carimbo.png');
  });
  const pide = await page.locator('.place-photo').evaluate((el) => {
    const img = el.querySelector('img');
    return {
      naturalWidth: img?.naturalWidth ?? 0,
      naturalHeight: img?.naturalHeight ?? 0,
      caption: el.querySelector('figcaption')?.textContent ?? '',
      links: [...el.querySelectorAll('.credit-links a')].map((a) => a.getAttribute('href')),
    };
  });
  if (
    pide.naturalWidth !== 567 || pide.naturalHeight !== 408 ||
    !pide.caption.includes('Xicodaponte') || !pide.caption.includes('CC BY-SA 4.0') ||
    !pide.caption.includes('28 de agosto de 1968') || !pide.caption.includes('imagem original, sem alterações') ||
    pide.links[0] !== 'https://commons.wikimedia.org/wiki/File:Carimbo_PIDE.png' ||
    pide.links[1] !== 'https://creativecommons.org/licenses/by-sa/4.0/'
  ) {
    throw new Error('PIDE historical document/credits failed: ' + JSON.stringify(pide));
  }
  await shot('12f-archive-pide-document');
  log.push('PIDE historical document ok: 567x408 image, Barca d’Alva 1968 caption, author/source/licence and unmodified note');
  await page.locator('.archive-item').filter({ has: page.locator('strong', { hasText: 'RTP Arquivos' }) }).first().click();
  await page.waitForSelector('[data-testid="media-credit"] a');
  const rtpLink = await page.locator('[data-testid="media-credit"] a').first().getAttribute('href');
  if (!rtpLink || !rtpLink.startsWith('https://arquivos.rtp.pt/')) throw new Error('RTP outbound link missing: ' + rtpLink);
  const rtpCredit = await page.locator('[data-testid="media-credit"]').innerText();
  if (!rtpCredit.includes('RTP')) throw new Error('RTP credit missing');
  log.push('RTP credited outbound link ok: ' + rtpLink);
  await page.getByRole('button', { name: 'Fechar arquivo' }).click();
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('13-scene-goa');
  await resolveScene('20-scene-o-que-se-semeou');
  await resolveScene();
  await resolveScene('26-scene-cadeira-a-mesa');
  await ordersForTurn(2);
  await exerciseEnViriatoTheatre();
  await resolveTheatre('71g-scene-viriato-proclamacao', ['Viriato — a proclamação e o balanço', '7 de Outubro']);

  // Turn 3 (three scenes: estudantes, o que o Norte pede, reformas)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('14-scene-crise-academica');
  await resolveScene('21-scene-o-que-o-norte-pede');
  await resolveScene();
  await resolveScene('27-scene-carta-d-helena');
  await ordersForTurn(3);

  // Turn 4 (four scenes: guerra, recepção no Palácio Foz, Notícias do Leste, Estudos Gerais)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene('14c-scene-recepcao');
  await resolveScene('22-scene-noticias-do-leste');
  await resolveScene();
  await resolveScene('28-scene-ultimo-servico-rebola');
  await ordersForTurn(4);
  await resolveTheatre('71n-scene-fronteira', ['Fronteira — os postos', 'Noqui', 'barragem']);

  // Turn 5 (three scenes: Conselho Ultramarino, Moreira, Natal de 1962)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await resolveScene('23-scene-natal-de-1962');
  await resolveScene('29-scene-ultima-ceia-do-ano');
  await ordersForTurn(5);
  await resolveTheatre('71o-scene-fronteira-interdicao', ['Fronteira — a interdição', 'Interdição e contra-infiltração', 'fronteira continua porosa']);

  // Turn 6 (1963 I — Guiné opens at Tite)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('30-briefing-1963-I');
  if ((await page.locator('[data-testid="guine-card"]').count()) !== 1) throw new Error('missing Guinea situation card in 1963 I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('31-scene-tite');
  await resolveScene('32-scene-sao-bento-74');
  await ordersForTurn(6);
  await resolveTheatre('71p-scene-guine-patrulhas', ['Patrulhas — os rios do Sul', 'Tite', '23 de Janeiro']);

  // Turn 7 (1963 II — OUA, declaração de 12 de Agosto)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('33-briefing-1963-II');
  const letters7 = await page.locator('.inbox-letter').count();
  if (letters7 < 2) throw new Error('expected delayed 1963 letters at turn 7, got ' + letters7);
  log.push(`inbox letters at turn 7: ${letters7}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('34-scene-voz-da-africa');
  await resolveScene('35-scene-nao-esta-para-venda');
  await resolveScene('36-scene-discussao-na-sala');
  await ordersForTurn(7);
  await resolveTheatre(
    '71q-scene-guine-bolanhas',
    ['Patrulhas — as bolanhas e o Cacheu', 'Cacheu', 'Trevo, Seta e Lima'],
    { 'Aldeamentos — concentrar para proteger': ['Aldeamentos — concentrar para proteger', 'Sanzalas dos Dembos', 'concentradas em aldeamentos'] },
  );

  // Turn 8 (1963 III — Resolução 183, Natal de 1963)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('37-briefing-1963-III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('38-scene-onze-de-dezembro');
  await resolveScene('39-scene-natal-1963');
  await ordersForTurn(8);
  await resolveTheatre('71r-scene-aldeamentos-colheitas', ['Aldeamentos — as colheitas', 'primeiras colheitas']);

  // Turn 9 (1964 I — Tridente)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('40-briefing-1964-I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('41-scene-tridente');
  await resolveScene('42-scene-sao-bento-75');
  await ordersForTurn(9);
  await resolveTheatre('71a-scene-tridente-teatro');

  // Turn 10 (1964 II — Comando unido em Bissau)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  if ((await page.locator('[data-testid="theatre-card"]').count()) !== 1) throw new Error('missing theatre card on turn 10 briefing');
  const theatreCard10 = await page.locator('[data-testid="theatre-card"]').innerText();
  if (!theatreCard10.includes('Operação Tridente') || !theatreCard10.includes('Progresso verificado')) {
    throw new Error('theatre card incomplete at turn 10: ' + theatreCard10.replace(/\s+/g, ' ').slice(0, 140));
  }
  await shot('71c-briefing-theatre-card');
  const letters10 = await page.locator('.inbox-letter').count();
  if (letters10 < 2) throw new Error('expected delayed 1964 letters at turn 10, got ' + letters10);
  log.push(`inbox letters at turn 10: ${letters10}`);
  // Alternative-event UI proof: start from a copy of this real turn-10 save, lift monarchist sentiment and weaken authority,
  // reload, continue, open the council and confirm «A causa do Rei» is queued before the regular scenes; then restore the save.
  const saveKey = 'guerra-colonial-save-v1';
  const savedBeforeAlt = await page.evaluate((k) => localStorage.getItem(k), saveKey);
  if (!savedBeforeAlt) throw new Error('no save found for alternative-event proof');
  const altSavedParsed = JSON.parse(savedBeforeAlt);
  const mutated = altSavedParsed?.state ?? altSavedParsed;
  mutated.sentiments.monarquicos = 70;
  mutated.meters.autoridade = 35;
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKey, v: JSON.stringify(mutated) });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(400);
  const injectedAltTitle = await page.locator('.scene-title').innerText();
  if (injectedAltTitle !== 'A causa do Rei') throw new Error('expected injected alternative event «A causa do Rei», got: ' + injectedAltTitle);
  await shot('71-alt-injected-causa-do-rei');
  log.push('alternative event UI ok: «A causa do Rei» queued before regular scenes on injected save');
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKey, v: savedBeforeAlt });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(350);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(10);
  await resolveTheatre('71b-scene-tridente-retirada');

  // Turn 11 (1964 III — Chai, third front opens)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('43-briefing-1964-III');
  if ((await page.locator('[data-testid="mocambique-card"]').count()) !== 1) throw new Error('missing Mozambique situation card in 1964 III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('44-scene-chai');
  await resolveScene();
  await ordersForTurn(11);

  // Turn 12 (1965 I — Delgado murdered, «orgulhosamente sós»)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('45-briefing-1965-I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('46-scene-treze-de-fevereiro');
  await resolveScene();
  await resolveScene();
  await ordersForTurn(12);

  // Turn 13 (1965 II — Águia)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const letters13 = await page.locator('.inbox-letter').count();
  if (letters13 < 2) throw new Error('expected delayed 1965 letters at turn 13, got ' + letters13);
  log.push(`inbox letters at turn 13: ${letters13}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(13);
  await resolveTheatre('71d-scene-aguia', ['Águia — a varredura do planalto']);

  // Turn 14 (1965 III — UDI da Rodésia, Resolução 218)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('47-scene-onze-de-novembro');
  await resolveScene();
  await ordersForTurn(14);
  await resolveTheatre('71e-scene-aguia-planalto', ['Águia — o planalto depois']);

  // Turn 15 (1966 I — UNITA at Tchocué do Muangai)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('50-briefing-1966-I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('51-scene-tchocue');
  await resolveScene('52-scene-sao-bento-77');
  await ordersForTurn(15);
  await resolveTheatre(
    '71h-scene-grifo',
    ['Grifo — a emboscada do Guileje', 'Tinoco de Faria', 'crédito político'],
    { 'Africanização — recrutar e instruir': ['Africanização — recrutar e instruir', 'Imposto sobre as Transações', 'Carmona (Uíge)'] },
  );

  // Turn 16 (1966 II — Tropas da terra)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const letters16 = await page.locator('.inbox-letter').count();
  if (letters16 < 2) throw new Error('expected delayed 1966 letters at turn 16, got ' + letters16);
  log.push(`inbox letters at turn 16: ${letters16}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(16);
  await resolveTheatre(
    '71i-scene-grifo-consequencias',
    ['Grifo — o que ficou do Guileje'],
    { 'Africanização — unidades especiais e custos': ['Africanização — unidades especiais e custos', '13 000', 'Nova Lisboa'] },
  );

  // Turn 17 (1966 III — Resolução 226)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(17);

  // Turn 18 (1967 I — Os que partem)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(18);

  // Turn 19 (1967 II — A Igreja dividida)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(19);

  // Turn 20 (1967 III — Sector F and the floods)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('53-briefing-1967-III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(20);
  await resolveTheatre('71l-scene-tete', ['Sector F — o quartel de Tete', 'Fingoé', 'Cahora Bassa']);

  // Turn 21 (1968 I — private scene only)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(21);
  await resolveTheatre('71m-scene-tete-frente', ['Sector F — a frente de Tete abre-se', 'Chofombo', '8 de Março de 1968']);

  // Turn 22 (1968 II — Spínola in Bissau, the fall at Estoril)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('54-briefing-1968-II');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(22);

  // Turn 23 (1968 III — A Cadeira Vazia)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('55-briefing-1968-III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('56-scene-cadeira-vazia');
  await resolveScene();
  await ordersForTurn(23);

  // Turn 24 (1969 — the successor governs; A Primavera de Caetano)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('60-briefing-1969');
  const headGov = await page.locator('[data-testid="head-of-government"]').innerText();
  if (!headGov.includes('Presidente do Conselho')) throw new Error('missing head of government on 1969 briefing: ' + headGov);
  log.push('head of government 1969: ' + headGov.replace(/\s+/g, ' ').trim());
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('61-scene-primavera');
  await ordersForTurn(24);

  // Turn 25 (1970 — Nó Górdio and Mar Verde)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const letters25 = await page.locator('.inbox-letter').count();
  if (letters25 < 2) throw new Error('expected delayed 1969 letters at turn 25, got ' + letters25);
  log.push(`inbox letters at turn 25: ${letters25}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(25);
  await resolveTheatre('72a-scene-mar-verde');

  // Turn 26 (1971 — Lei 3/71)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(350);
  const theatreCard26 = await page.locator('[data-testid="theatre-card"]').innerText();
  if (!theatreCard26.includes('Operação Mar Verde') || !theatreCard26.includes('Progresso verificado')) {
    throw new Error('Mar Verde theatre card missing at turn 26: ' + theatreCard26.replace(/\s+/g, ' ').slice(0, 140));
  }
  const marVerdeCard26 = await readOperationProgressOn(page, 'op_mar_verde');
  const marVerdeCard26ProgressEn = marVerdeCard26 ? EN_MAR_VERDE_ASSALTO_PROGRESS[marVerdeCard26.grade] : undefined;
  if (!marVerdeCard26 || !marVerdeCard26ProgressEn) {
    throw new Error('Mar Verde theatre card grade unreadable at turn 26: ' + JSON.stringify(marVerdeCard26));
  }
  await withLanguageOn(page, 'en', async () => {
    await page.waitForFunction(() => document.querySelector('[data-testid="theatre-card"] [data-theatre-op="op_mar_verde"]')?.textContent?.includes('Operation Mar Verde — Conakry'));
    const rowEn = await page.locator('[data-testid="theatre-card"] [data-theatre-op="op_mar_verde"]').innerText();
    if (!rowEn.includes('Verified progress') || !rowEn.includes(marVerdeCard26ProgressEn)) {
      throw new Error('Mar Verde EN theatre card progress missing: ' + rowEn.replace(/\s+/g, ' ').slice(0, 200));
    }
    if (!rowEn.includes('Operation exposed')) throw new Error('Mar Verde EN theatre card exposure status missing: ' + rowEn.slice(0, 120));
    if (rowEn.includes('Operação Mar Verde') || rowEn.includes('Progresso verificado')) throw new Error('Mar Verde EN theatre card keeps PT text');
    if ((await page.locator('[data-testid="en-note"]', { hasText: 'Some auxiliary side-panel text remains in Portuguese.' }).count()) !== 0) {
      throw new Error('EN briefing shows the auxiliary fallback notice with translated theatre progress');
    }
    await shot('62-briefing-1971-theatre-card-en', { target: '[data-testid="theatre-card"] [data-theatre-op="op_mar_verde"]' });
  });
  if (!(await page.locator('[data-testid="theatre-card"] [data-theatre-op="op_mar_verde"]').innerText()).includes('Operação Mar Verde')) {
    throw new Error('Mar Verde theatre card did not return to Portuguese');
  }
  log.push('Mar Verde theatre card EN ok: operation name + verified progress translated, no auxiliary fallback notice -> back to PT');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(26);
  await exerciseTheatreAdvanceGuard();
  await exerciseEnSecretTheatres();
  await resolveTheatre('72b-scene-mar-verde-eco');

  // Turn 27 (1972 — Plano de Senghor)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(27);
  await resolveTheatre('71j-scene-marosca', ['Marosca — a madrugada de Tete', 'Cobertura mantida', 'Elevado']);

  // Turn 28 (1973 — O Cerco)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(28);
  await resolveTheatre('71k-scene-marosca-exposicao', ['Marosca — o que se soube em Londres', 'Operação exposta', 'The Times']);

  // Turn 29 (1974 — O 25 de Abril)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const theatreCard29 = await page.locator('[data-testid="theatre-card"]').innerText();
  if (
    !theatreCard29.includes('Operação Marosca') ||
    !/exposta/i.test(theatreCard29) ||
    !theatreCard29.includes('Progresso verificado')
  ) {
    throw new Error('Marosca theatre card incomplete at turn 29: ' + theatreCard29.replace(/\s+/g, ' ').slice(0, 180));
  }
  log.push('Marosca theatre card at turn 29 ok: exposed, verified progress');
  await shot('63-briefing-1974');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('64-scene-25-de-abril');
  await ordersForTurn(29);

  // ---------------- Livro VI · PREC (1974–1976, turns 30–34) ----------------
  // Turn 30 (Apr–Sep 1974 — A Junta e a maioria silenciosa)
  await page.waitForSelector('.briefing-screen');
  await waitForAudioCue(page, 'briefing', 'briefing-prec-turn-30');
  await page.waitForTimeout(500);
  const chapter30 = await page.locator('.topbar-chapter').innerText();
  if (!chapter30.includes('Livro VI')) throw new Error('expected Livro VI chapter on 1974 briefing, got: ' + chapter30);
  const precSentiments = await page.locator('[data-testid="sentiments-card"]').innerText();
  if (!precSentiments.includes('Comunistas e esquerda revolucionária') || !precSentiments.includes('Retornados e colonos')) {
    throw new Error('PREC currents missing from briefing: ' + precSentiments.replace(/\s+/g, ' ').slice(0, 160));
  }
  if ((await page.locator('[data-testid="mocambique-card"]').count()) !== 0) throw new Error('war theatre card should be hidden in PREC briefing');
  if ((await page.locator('[data-testid="private-card"]').count()) !== 0) throw new Error('private card should be hidden in PREC briefing');
  await shot('80-briefing-prec-1974');
  log.push('PREC briefing ok: ' + chapter30.replace(/\s+/g, ' ').trim() + ' · currents: ' + (await page.locator('[data-testid="sentiments-card"] .sentiment-row').count()));
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('81-scene-junta');
  await resolveScene();
  await ordersForTurn(30);

  // Turn 31 (Oct 1974–Mar 1975 — O 11 de Março)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  const precLetters31 = await page.locator('.inbox-letter').count();
  if (precLetters31 < 2) throw new Error('expected delayed PREC letters at turn 31, got ' + precLetters31);
  log.push(`PREC inbox letters at turn 31: ${precLetters31}`);
  await shot('82-briefing-prec-1975-marco');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('83-scene-onze-marco');
  await ordersForTurn(31);

  // Turn 32 (Apr–Jul 1975 — O 25 de Abril de 1975)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  // PREC alternative-event UI proof: lift the communist current and a radical flag on a copy of this save;
  // «Todo o Poder aos Trabalhadores» must be queued before the regular scenes; then restore the untouched save.
  const saveKeyPrec = 'guerra-colonial-save-v1';
  const savedBeforePrecAlt = await page.evaluate((k) => localStorage.getItem(k), saveKeyPrec);
  if (!savedBeforePrecAlt) throw new Error('no save found for PREC alternative-event proof');
  const precAltParsed = JSON.parse(savedBeforePrecAlt);
  const mutatedPrec = precAltParsed?.state ?? precAltParsed;
  mutatedPrec.sentiments.comunistas = 70;
  mutatedPrec.sentiments.monarquicos = 15;
  mutatedPrec.sentiments.conservadores = 30;
  mutatedPrec.sentiments.catolicos = 50;
  mutatedPrec.sentiments.retornados = 40;
  mutatedPrec.meters.autoridade = 60;
  mutatedPrec.meters.ordem = 60;
  mutatedPrec.flags.precReformaAgraria = true;
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKeyPrec, v: JSON.stringify(mutatedPrec) });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(400);
  const injectedPrecAltTitle = await page.locator('.scene-title').innerText();
  if (injectedPrecAltTitle !== 'Todo o Poder aos Trabalhadores') {
    throw new Error('expected injected PREC alternative event «Todo o Poder aos Trabalhadores», got: ' + injectedPrecAltTitle);
  }
  await shot('84-alt-injected-prec-popular');
  log.push('PREC alternative event UI ok: «Todo o Poder aos Trabalhadores» queued before regular scenes on injected save');
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKeyPrec, v: savedBeforePrecAlt });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('85-briefing-prec-1975-abril');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('86-scene-pacto-eleicoes');
  await resolveScene('86b-scene-constituinte');
  await resolveScene();
  await ordersForTurn(32);

  // Turn 33 (Jul–Nov 1975 — O Verão Quente)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  await shot('87-briefing-prec-verao-quente');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('88-scene-verao-quente');
  await resolveScene();
  await ordersForTurn(33);

  // Turn 34 (Dec 1975–Jul 1976 — A Constituição)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  await shot('89-briefing-prec-1976');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('90-scene-constituicao');
  await resolveScene();
  await ordersForTurn(34);

  // Epilogue
  await page.waitForSelector('.epilogue-screen');
  await page.waitForTimeout(600);
  await shot('15-epilogue');
  await shot('15b-epilogue-full', { fullPage: true });
  const privEpi = await page.locator('[data-testid="epilogue-private"]').innerText();
  if (!privEpi.includes('povoada')) throw new Error('expected best-path private epilogue, got: ' + privEpi);
  log.push('private epilogue ok: ' + privEpi.slice(0, 80).replace(/\s+/g, ' '));
  const successorName = await page.locator('[data-testid="successor-name"]').innerText();
  if (!successorName.trim()) throw new Error('missing 1968 successor block');
  log.push('1968 successor ok: ' + successorName.trim());
  const endingTitle = await page.locator('.epilogue-title').innerText();
  if (endingTitle.trim() !== 'A República dos Cravos') throw new Error('expected PREC ending «A República dos Cravos», got: ' + endingTitle);
  log.push('final ending: ' + endingTitle.trim());
  log.push('epilogue ok');
  await waitForAudioCue(page, 'epilogue-abertura', 'epilogue');
  await exerciseEndingAudioCues();
  await exerciseAudioSettingsPersistence();
  await exerciseAudioVisibility();

  // Settings modal proof (focus trap + accessible switch names)
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('.settings-modal');
  await page.waitForTimeout(250);
  const switchesNamed = await page.locator('[role="switch"][aria-label]').count();
  if (switchesNamed < 3) throw new Error('settings switches missing accessible names: ' + switchesNamed);
  // U6: text scale ladder 90–200%, disabled limits and 100% reset.
  await page.locator('[data-testid="font-dec"]').click();
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '90%' || !(await page.locator('[data-testid="font-dec"]').isDisabled())) {
    throw new Error('text scale minimum 90% / disabled limit failed');
  }
  await page.locator('[data-testid="font-reset"]').click();
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '100%' || !(await page.locator('[data-testid="font-reset"]').isDisabled())) {
    throw new Error('text scale 100% reset failed');
  }
  for (let i = 0; i < 8; i++) {
    if (await page.locator('[data-testid="font-inc"]').isDisabled()) break;
    await page.locator('[data-testid="font-inc"]').click();
  }
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '200%' || !(await page.locator('[data-testid="font-inc"]').isDisabled())) {
    throw new Error('text scale maximum 200% / disabled limit failed');
  }
  await page.locator('[data-testid="font-reset"]').click();
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '100%') throw new Error('text scale reset after 200% failed');
  log.push('text scale controls ok: 90–200%, limits disabled, 100% reset');
  await page.locator('#settings-title').scrollIntoViewIfNeeded();
  await page.locator('[data-testid="lang-pt"]').focus();
  // Tab from the last focusable inside the dialog must wrap inside the dialog.
  for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  if (!focusInside) throw new Error('focus escaped the settings dialog');
  await shot('16-settings');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.settings-modal', { state: 'detached' });
  await page.waitForTimeout(80);
  const focusRestored = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
  if (!focusRestored.includes('Definições')) throw new Error('settings focus not restored to trigger: ' + focusRestored);
  log.push('settings focus trap + escape ok; focus restored to trigger: ' + focusRestored.slice(0, 40));
  // U4: Restart confirm opened from Settings closes Settings first — single dialog, one Escape.
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('.settings-modal');
  await page.getByRole('button', { name: 'Recomeçar do prólogo' }).click();
  await page.waitForSelector('[data-testid="confirm-modal"]');
  await page.waitForTimeout(80);
  if ((await page.locator('[role="dialog"]').count()) !== 1 || (await page.locator('[data-testid="settings-modal"]').count()) !== 0) {
    throw new Error('restart confirm from settings nests dialogs');
  }
  await shot('16c-confirm-restart');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="confirm-modal"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const confirmRestored = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
  if (!confirmRestored.includes('Definições')) throw new Error('restart confirm focus not restored to settings trigger: ' + confirmRestored);
  log.push('restart confirm single-dialog + Escape + focus restore ok');

  // Persistence proof: reload -> start screen with Continue -> resume into epilogue
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await shot('16b-start-with-continue');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.epilogue-screen');
  log.push('autosave reload -> continuar -> epilogue ok');

  // Multiple save slots + Saves modal: 3 slot cards, active badge, summaries, export/import controls,
  // Escape/focus restore, load slot 2 (turn 2 briefing), delete slot 2 with confirm, switch back to slot 1.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.waitForSelector('.start-screen');
  await page.evaluate((raw) => localStorage.setItem('guerra-colonial-save-slot-2', raw), savedTurn2);
  const openSaves = page.locator('[data-testid="open-saves"]');
  if ((await openSaves.count()) !== 1) throw new Error('Saves button missing on start screen');
  await openSaves.focus();
  await openSaves.click();
  await page.waitForSelector('[data-testid="saves-modal"]');
  await page.waitForTimeout(250);
  const savesInfo = await page.evaluate(() => {
    const d = document.querySelector('[data-testid="saves-modal"]');
    const id = d?.getAttribute('aria-labelledby') ?? '';
    const slot1 = document.querySelector('[data-testid="slot-slot1"]')?.textContent ?? '';
    const slot2 = document.querySelector('[data-testid="slot-slot2"]')?.textContent ?? '';
    const slot3 = document.querySelector('[data-testid="slot-slot3"]')?.textContent ?? '';
    return {
      role: d?.getAttribute('role') ?? '',
      ariaModal: d?.getAttribute('aria-modal') ?? '',
      labelResolves: Boolean(id && document.getElementById(id)),
      focusInside: Boolean(document.activeElement?.closest('[role="dialog"]')),
      cards: document.querySelectorAll('[data-testid="saves-modal"] .save-slots .save-slot').length,
      exports: document.querySelectorAll('[data-testid="saves-modal"] [data-testid^="slot-slot"][data-testid$="-export"]').length,
      imports: document.querySelectorAll('[data-testid="saves-modal"] [data-testid^="slot-slot"][data-testid$="-import"]').length,
      files: document.querySelectorAll('[data-testid="saves-modal"] input[type="file"]').length,
      guidedSection: document.querySelectorAll('[data-testid="slot-guided"]').length,
      slot1,
      slot2,
      slot3,
    };
  });
  if (savesInfo.role !== 'dialog' || savesInfo.ariaModal !== 'true' || !savesInfo.labelResolves || !savesInfo.focusInside) {
    throw new Error('saves modal semantics missing: ' + JSON.stringify(savesInfo));
  }
  if (savesInfo.cards !== 3 || savesInfo.exports !== 3 || savesInfo.imports !== 3 || savesInfo.files < 3 || savesInfo.guidedSection !== 1) {
    throw new Error('saves modal controls missing: ' + JSON.stringify(savesInfo));
  }
  if (!savesInfo.slot1.includes('Activa') || !savesInfo.slot1.includes('Epílogo') || !savesInfo.slot1.includes(endingTitle.trim())) {
    throw new Error('saves slot 1 epilogue summary incomplete: ' + savesInfo.slot1.replace(/\s+/g, ' ').slice(0, 200));
  }
  if (!savesInfo.slot2.includes('O Ano Horrível · III') || !savesInfo.slot2.includes('Abertura do trimestre')) {
    throw new Error('saves slot 2 summary incomplete: ' + savesInfo.slot2.replace(/\s+/g, ' ').slice(0, 200));
  }
  if (!savesInfo.slot3.includes('Vazia')) throw new Error('saves slot 3 should be empty: ' + savesInfo.slot3.replace(/\s+/g, ' '));
  await shot('16d-saves-modal');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="saves-modal"]', { state: 'detached' });
  await page.waitForTimeout(100);
  const savesFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
  if (savesFocus !== 'open-saves') throw new Error('saves modal focus not restored to trigger: ' + savesFocus);
  await openSaves.click();
  await page.waitForSelector('[data-testid="saves-modal"]');
  await page.locator('[data-testid="slot-slot2-load"]').click();
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(350);
  const slot2Loaded = await page.evaluate(() => ({
    active: localStorage.getItem('guerra-colonial-active-slot'),
    chapter: document.querySelector('.topbar-chapter')?.textContent?.trim() ?? '',
    modal: Boolean(document.querySelector('[data-testid="saves-modal"]')),
  }));
  if (slot2Loaded.active !== 'slot2' || !slot2Loaded.chapter.includes('O Ano Horrível · III') || slot2Loaded.modal) {
    throw new Error('slot 2 load failed: ' + JSON.stringify(slot2Loaded));
  }
  await shot('16e-saves-slot2-loaded');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.waitForSelector('.start-screen');
  await openSaves.click();
  await page.waitForSelector('[data-testid="saves-modal"]');
  const slot2Active = (await page.locator('[data-testid="slot-slot2"]').textContent()) ?? '';
  if (!slot2Active.includes('Activa')) throw new Error('slot 2 active badge missing after load');
  await page.locator('[data-testid="slot-slot2-delete"]').click();
  await page.waitForSelector('[data-testid="saves-confirm-modal"]');
  await page.locator('[data-testid="saves-confirm-ok"]').click();
  await page.waitForSelector('[data-testid="saves-confirm-modal"]', { state: 'detached' });
  await page.waitForTimeout(150);
  const afterDelete = await page.evaluate((savedRaw) => ({
    primary: localStorage.getItem('guerra-colonial-save-slot-2'),
    backup: localStorage.getItem('guerra-colonial-save-slot-2-backup'),
    quarantine: localStorage.getItem('quinto-imperio-quarantine-v1'),
    feedback: document.querySelector('[data-testid="saves-feedback"]')?.textContent ?? '',
    slot2: document.querySelector('[data-testid="slot-slot2"]')?.textContent ?? '',
    savedRaw,
  }), savedTurn2);
  if (afterDelete.primary !== null || afterDelete.backup !== null) throw new Error('deleted slot 2 keys still present');
  if (!afterDelete.quarantine || !afterDelete.quarantine.includes('guerra-colonial-save-slot-2')) {
    throw new Error('deleted slot 2 raw was not copied to quarantine');
  }
  if (!afterDelete.slot2.includes('Vazia') || !afterDelete.feedback.toLowerCase().includes('apagada')) {
    throw new Error('slot 2 delete feedback/state missing: ' + JSON.stringify({ feedback: afterDelete.feedback, slot2: afterDelete.slot2.slice(0, 120) }));
  }
  await page.locator('[data-testid="slot-slot1-load"]').click();
  await page.waitForSelector('.epilogue-screen');
  await page.waitForTimeout(300);
  const slot1Back = await page.evaluate(() => ({
    active: localStorage.getItem('guerra-colonial-active-slot'),
    title: document.querySelector('.epilogue-title')?.textContent?.trim() ?? '',
    modal: Boolean(document.querySelector('[data-testid="saves-modal"]')),
  }));
  if (slot1Back.active !== 'slot1' || slot1Back.modal || !slot1Back.title.includes(endingTitle.trim())) {
    throw new Error('switch back to slot 1 failed: ' + JSON.stringify(slot1Back));
  }
  log.push('saves modal ok: 3 slots, summaries, export/import controls, Escape+focus restore, slot2 load, delete+quarantine, switch back to slot1');
  // Non-active corrupt slot with a valid backup: the Saves modal enables Load, recovers from backup and repairs primary.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.waitForSelector('.start-screen');
  await page.evaluate((raw) => {
    localStorage.setItem('guerra-colonial-save-slot-3', '{broken-slot3');
    localStorage.setItem('guerra-colonial-save-slot-3-backup', raw);
  }, savedTurn2);
  await openSaves.click();
  await page.waitForSelector('[data-testid="saves-modal"]');
  await page.waitForTimeout(150);
  const slot3Backup = await page.evaluate(() => ({
    text: document.querySelector('[data-testid="slot-slot3"]')?.textContent ?? '',
    loadDisabled: document.querySelector('[data-testid="slot-slot3-load"]')?.disabled ?? true,
  }));
  if (!slot3Backup.text.includes('Cópia de segurança disponível') || slot3Backup.loadDisabled) {
    throw new Error('corrupt slot with valid backup should be loadable: ' + JSON.stringify(slot3Backup));
  }
  await page.locator('[data-testid="slot-slot3-load"]').click();
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(300);
  const slot3Recovered = await page.evaluate(() => {
    const parsed = JSON.parse(localStorage.getItem('guerra-colonial-save-slot-3') ?? 'null');
    const st = parsed?.state ?? parsed;
    return {
      active: localStorage.getItem('guerra-colonial-active-slot'),
      envelope: parsed?.envelopeVersion ?? null,
      turn: st?.turn ?? null,
      phase: st?.phase ?? null,
      modal: Boolean(document.querySelector('[data-testid="saves-modal"]')),
    };
  });
  if (slot3Recovered.active !== 'slot3' || slot3Recovered.envelope !== 1 || slot3Recovered.turn !== 2 || slot3Recovered.phase !== 'briefing' || slot3Recovered.modal) {
    throw new Error('non-active backup recovery failed: ' + JSON.stringify(slot3Recovered));
  }
  log.push('non-active corrupt slot with valid backup loads from backup and repairs primary');

  // Mobile proof at 390x844 with 132% text scale: start -> scene -> war room, checking overflow at each step.
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', deviceScaleFactor: 2 });
  const mpage = await mobile.newPage();
  const mobileOverflow = [];
  const checkMobile = async (label) => {
    const m = await mpage.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    if (m.sw > m.iw) mobileOverflow.push({ label, ...m });
  };
  await mpage.goto(BASE_URL, { waitUntil: 'networkidle' });
  await mpage.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 1.32, reduceMotion: false }));
  });
  await mpage.reload({ waitUntil: 'networkidle' });
  await mpage.waitForSelector('.start-screen');
  await mpage.waitForTimeout(700);
  await shotOn(mpage, '17-mobile-start', { recordOverflow: false });
  await checkMobile('start');
  // Saves modal on mobile 390x844 @132%: fits viewport, 3 cards, no horizontal overflow.
  await mpage.locator('[data-testid="open-saves"]').click();
  await mpage.waitForSelector('[data-testid="saves-modal"]');
  await mpage.waitForTimeout(300);
  await checkMobile('saves@132%');
  const mobileSaves = await mpage.evaluate(() => {
    const d = document.querySelector('[data-testid="saves-modal"]');
    const r = d?.getBoundingClientRect();
    return {
      modal: r ? { left: r.left, right: r.right, width: r.width, height: r.height } : null,
      vw: window.innerWidth,
      vh: window.innerHeight,
      scrollW: d?.scrollWidth ?? 0,
      clientW: d?.clientWidth ?? 0,
      cards: document.querySelectorAll('[data-testid="saves-modal"] .save-slots .save-slot').length,
    };
  });
  if (
    !mobileSaves.modal ||
    mobileSaves.modal.left < -1 ||
    mobileSaves.modal.right > mobileSaves.vw + 1 ||
    mobileSaves.modal.height > mobileSaves.vh ||
    mobileSaves.scrollW > mobileSaves.clientW + 1 ||
    mobileSaves.cards !== 3
  ) {
    throw new Error('mobile saves modal does not fit viewport: ' + JSON.stringify(mobileSaves));
  }
  await shotOn(mpage, '17c-mobile-saves-132', { recordOverflow: false });
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('[data-testid="saves-modal"]', { state: 'detached' });
  // Credits modal on mobile 390x844 @132%: readable, scrollable, no horizontal overflow.
  await mpage.locator('[data-testid="open-credits"]').click();
  await mpage.waitForSelector('[data-testid="credits-modal"]');
  await mpage.waitForTimeout(300);
  await shotOn(mpage, '17b-mobile-credits-132', { recordOverflow: false });
  await checkMobile('credits@132%');
  const mobileCredits = await mpage.evaluate(() => {
    const b = document.querySelector('.credits-body');
    const d = document.querySelector('[data-testid="credits-modal"]');
    const r = d?.getBoundingClientRect();
    return {
      bodyScroll: b ? { sw: b.scrollWidth, cw: b.clientWidth } : { sw: 0, cw: 0 },
      modal: r ? { left: r.left, right: r.right, width: r.width, height: r.height } : null,
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  });
  if (mobileCredits.bodyScroll.sw > mobileCredits.bodyScroll.cw + 1) {
    mobileOverflow.push({ label: 'credits-body@132%', ...mobileCredits.bodyScroll });
  }
  if (!mobileCredits.modal || mobileCredits.modal.left < -1 || mobileCredits.modal.right > mobileCredits.vw + 1 || mobileCredits.modal.height > mobileCredits.vh) {
    throw new Error('mobile credits modal does not fit viewport: ' + JSON.stringify(mobileCredits));
  }
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  await mpage.getByRole('button', { name: 'Novo Governo' }).click();
  await mpage.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await mpage.waitForSelector('.scene-card');
  await mpage.waitForTimeout(400);
  await shotOn(mpage, '18-mobile-scene', { fullPage: false, recordOverflow: false });
  await checkMobile('scene');
  while ((await mpage.locator('[data-action="next-beat"]').count()) > 0) {
    await mpage.locator('[data-action="next-beat"]').first().click();
    await mpage.waitForTimeout(260);
  }
  await mpage.waitForSelector('.choice-btn', { state: 'visible' });
  await mpage.waitForTimeout(400);
  await mpage.locator('.choice-btn').first().click();
  await mpage.waitForSelector('.interlude-card');
  await mpage.locator('[data-action="interlude-continue"]').click();
  await mpage.waitForSelector('.outcome-panel');
  await mpage.locator('[data-action="continue"]').click();
  // turn 0 briefing -> 4 scenes (incl. private life) -> war room
  await mpage.waitForSelector('.briefing-screen');
  await checkMobile('briefing');
  await mpage.getByRole('button', { name: /Continuar o trimestre/ }).click();
  for (let i = 0; i < 4; i++) {
    await mpage.waitForSelector('.scene-card');
    await mpage.waitForTimeout(450);
    while ((await mpage.locator('[data-action="next-beat"]').count()) > 0) {
      await mpage.locator('[data-action="next-beat"]').first().click();
      await mpage.waitForTimeout(260);
    }
    await mpage.waitForSelector('.choice-btn', { state: 'visible' });
    await mpage.waitForTimeout(400);
    await mpage.locator('.choice-btn').first().click();
    await mpage.waitForSelector('.interlude-card');
    await mpage.locator('[data-action="interlude-continue"]').click();
    await mpage.waitForSelector('.outcome-panel');
    await mpage.waitForTimeout(150);
    await mpage.locator('[data-action="continue"]').click();
    await mpage.waitForTimeout(450);
  }
  await mpage.waitForSelector('.warroom-screen');
  await mpage.waitForTimeout(400);
  await shotOn(mpage, '19-mobile-warroom-132', { fullPage: false, recordOverflow: false });
  await checkMobile('warroom@132%');
  await measureSurfaceOn(mpage, 'warroom-mobile-step1-132');
  await mpage.locator('[data-testid="fiscal-policy"] summary').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="fiscal-policy"]')?.open === true);
  await mpage.locator('[data-testid="tax-population-increased"]').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="tax-population-increased"]')?.getAttribute('aria-pressed') === 'true');
  const mobileFiscal132 = await mpage.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    buttons: [...document.querySelectorAll('.fiscal-option')].map((el) => {
      const rect = el.getBoundingClientRect();
      return { left: rect.left, right: rect.right, height: rect.height };
    }),
    effectsOverflow: [...document.querySelectorAll('.fiscal-effects li')].some((el) => el.scrollWidth > el.clientWidth + 1),
  }));
  if (
    mobileFiscal132.overflow || mobileFiscal132.effectsOverflow || mobileFiscal132.buttons.length !== 6 ||
    mobileFiscal132.buttons.some((button) => button.height < 44 || button.left < -1 || button.right > 391)
  ) {
    throw new Error('mobile fiscal controls failed at 132%: ' + JSON.stringify(mobileFiscal132));
  }
  await checkMobile('warroom-fiscal@132%');
  await shotOn(mpage, '19e-mobile-warroom-fiscal-132', { fullPage: false, recordOverflow: false });
  await mpage.locator('[data-testid="tax-population-current"]').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="tax-population-current"]')?.getAttribute('aria-pressed') === 'true');
  await mpage.locator('[data-testid="fiscal-policy"] summary').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="fiscal-policy"]')?.open === false);
  await wrStepOn(mpage, 2);
  await measureSurfaceOn(mpage, 'warroom-mobile-step2-132');
  await mpage.locator('[data-testid="warroom-finetune-toggle"]').scrollIntoViewIfNeeded();
  await mpage.locator('[data-testid="warroom-finetune-toggle"]').click();
  await mpage.waitForTimeout(150);
  await measureSurfaceOn(mpage, 'warroom-mobile-finetune-132');
  await checkMobile('warroom-finetune@132%');
  const mobileFineTune = await mpage.evaluate(() => {
    const sliders = [...document.querySelectorAll('[data-doctrine-slider], [data-branch-slider]')];
    const toggle = document.querySelector('[data-testid="warroom-finetune-toggle"]');
    return {
      expanded: toggle?.getAttribute('aria-expanded') ?? '',
      sliders: sliders.length,
      clipped: sliders.filter((s) => {
        const r = s.getBoundingClientRect();
        return r.right > window.innerWidth + 1 || r.left < -1;
      }).length,
      toggleHeight: toggle?.getBoundingClientRect().height ?? 0,
    };
  });
  if (mobileFineTune.expanded !== 'true' || mobileFineTune.sliders !== 6 || mobileFineTune.clipped !== 0 || mobileFineTune.toggleHeight < 44) {
    throw new Error('mobile fine-tune controls failed: ' + JSON.stringify(mobileFineTune));
  }
  await shotOn(mpage, '19d-mobile-warroom-finetune-132', { fullPage: false, recordOverflow: false });
  await mpage.locator('[data-testid="warroom-finetune-toggle"]').click();
  await mpage.waitForTimeout(100);
  log.push('mobile 390x844 @132% warroom fine-tune ok: 6 sliders in viewport, 44px toggle, no overflow');
  // Mobile/tablet strategic map access: rail is hidden, launcher opens the expanded map inside the viewport.
  const mobileRailHidden = await mpage.evaluate(() => {
    const r = document.querySelector('[data-testid="view-rail"]');
    return { present: Boolean(r), display: r ? getComputedStyle(r).display : 'absent', textScale: document.body.dataset.textScale ?? '' };
  });
  if (mobileRailHidden.display !== 'none' || mobileRailHidden.textScale !== 'large') {
    throw new Error('mobile rail should be hidden at 132% text: ' + JSON.stringify(mobileRailHidden));
  }
  const mobileMapLauncher = mpage.locator('[data-testid="open-strategic-map"]');
  if ((await mobileMapLauncher.count()) !== 1) throw new Error('mobile strategic map launcher missing');
  await mobileMapLauncher.scrollIntoViewIfNeeded();
  await mobileMapLauncher.click();
  await mpage.waitForSelector('[data-testid="strategic-map-modal"]');
  await mpage.waitForTimeout(250);
  await checkMobile('strategic-map@132%');
  const mobileMap = await mpage.evaluate(() => {
    const m = document.querySelector('[data-testid="strategic-map-modal"]');
    const r = m?.getBoundingClientRect();
    return {
      cards: m?.querySelectorAll('.map-card').length ?? 0,
      textAlt: Boolean(m?.querySelector('details[open][data-testid="modal-map-text-alt"]')),
      fits: Boolean(r && r.left >= -1 && r.right <= window.innerWidth + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1),
      scrollW: m?.scrollWidth ?? 0,
      clientW: m?.clientWidth ?? 0,
    };
  });
  if (mobileMap.cards !== 4 || !mobileMap.textAlt || !mobileMap.fits || mobileMap.scrollW > mobileMap.clientW + 1) {
    throw new Error('mobile strategic map modal failed: ' + JSON.stringify(mobileMap));
  }
  await shotOn(mpage, '19e-mobile-map-132', { recordOverflow: false });
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('[data-testid="strategic-map-modal"]', { state: 'detached' });
  await mpage.waitForTimeout(100);
  const mobileMapFocus = await mpage.evaluate(() => ({
    testid: document.activeElement?.getAttribute('data-testid') ?? '',
    bodyOverflow: document.body.style.overflow,
  }));
  if (mobileMapFocus.testid !== 'open-strategic-map' || mobileMapFocus.bodyOverflow !== '') {
    throw new Error('mobile map Escape/focus restore failed: ' + JSON.stringify(mobileMapFocus));
  }
  log.push('mobile 390x844 @132% rail hidden, map launcher opens 4-card modal with text alternative, Escape restores focus, no overflow');
  const mobileTop = await mpage.evaluate(() => {
    const bar = document.querySelector('.topbar');
    const r = bar?.getBoundingClientRect();
    const buttons = [...document.querySelectorAll('.topbar-actions button')];
    return {
      height: r?.height ?? 0,
      buttons: buttons.length,
      minButtonHeight: buttons.length ? Math.min(...buttons.map((b) => b.getBoundingClientRect().height)) : 0,
      skipLink: Boolean(document.querySelector('.skip-link')),
      chips: document.querySelectorAll('.topbar-meters .chip').length,
    };
  });
  if (mobileTop.height > 260) throw new Error('mobile topbar not compact at 390@132%: ' + JSON.stringify(mobileTop));
  if (mobileTop.buttons !== 6 || mobileTop.minButtonHeight < 44 || !mobileTop.skipLink || mobileTop.chips !== 7) {
    throw new Error('mobile topbar controls/touch targets missing: ' + JSON.stringify(mobileTop));
  }
  log.push('mobile 390x844 @132% topbar compact ok: ' + JSON.stringify(mobileTop));
  // Journal on mobile: fixed overlay drawer with dialog semantics, in-viewport panel, scroll lock,
  // Escape close and focus restored to the TopBar toggle.
  await mpage.locator('[data-testid="journal-toggle"]').scrollIntoViewIfNeeded();
  await mpage.locator('[data-testid="journal-toggle"]').click();
  await mpage.waitForSelector('[data-testid="journal-panel"]');
  await mpage.waitForTimeout(250);
  await checkMobile('journal@132%');
  const mobileJournal = await mpage.evaluate(() => {
    const p = document.querySelector('[data-testid="journal-panel"]');
    const r = p?.getBoundingClientRect();
    return {
      role: p?.getAttribute('role') ?? '',
      ariaModal: p?.getAttribute('aria-modal') ?? '',
      rect: r ? { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width } : null,
      vw: window.innerWidth,
      vh: window.innerHeight,
      focusClose: document.activeElement?.getAttribute('data-testid') ?? '',
      bodyOverflow: document.body.style.overflow,
      backdrop: Boolean(document.querySelector('.journal-backdrop')),
      meters: p?.querySelectorAll('[data-journal-meter]').length ?? 0,
      theatres: p?.querySelectorAll('[data-journal-theatre]').length ?? 0,
      sentiments: p?.querySelectorAll('[data-journal-sentiment]').length ?? 0,
      text: p?.textContent?.includes('Diário de decisões') ?? false,
    };
  });
  if (
    mobileJournal.role !== 'dialog' || mobileJournal.ariaModal !== 'true' || !mobileJournal.rect ||
    mobileJournal.rect.l < -1 || mobileJournal.rect.r > mobileJournal.vw + 1 || mobileJournal.rect.t !== 0 || mobileJournal.rect.b > mobileJournal.vh + 1 ||
    mobileJournal.focusClose !== 'journal-close' || mobileJournal.bodyOverflow !== 'hidden' || !mobileJournal.backdrop ||
    mobileJournal.meters !== 6 || mobileJournal.theatres !== 3 || mobileJournal.sentiments !== 6 || !mobileJournal.text
  ) {
    throw new Error('mobile journal overlay failed: ' + JSON.stringify(mobileJournal));
  }
  await shotOn(mpage, '19c-mobile-journal-132', { recordOverflow: false });
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('[data-testid="journal-panel"]', { state: 'detached' });
  await mpage.waitForTimeout(100);
  const mobileJournalClosed = await mpage.evaluate(() => ({
    focus: document.activeElement?.getAttribute('data-testid') ?? '',
    expanded: document.querySelector('[data-testid="journal-toggle"]')?.getAttribute('aria-expanded') ?? '',
    bodyOverflow: document.body.style.overflow,
    backdrop: Boolean(document.querySelector('.journal-backdrop')),
  }));
  if (mobileJournalClosed.focus !== 'journal-toggle' || mobileJournalClosed.expanded !== 'false' || mobileJournalClosed.bodyOverflow !== '' || mobileJournalClosed.backdrop) {
    throw new Error('mobile journal close failed: ' + JSON.stringify(mobileJournalClosed));
  }
  log.push('mobile 390x844 @132% journal overlay ok: dialog semantics, fits viewport, scroll lock, Escape restores focus to toggle');
  await mpage.getByRole('button', { name: 'Arquivo', exact: true }).click();
  await mpage.waitForSelector('.archive-modal');
  await checkArchiveListOn(mpage, 'mobile-archive@132%');
  await checkMobile('archive@132%');
  await shotOn(mpage, '19f-mobile-archive-132', { recordOverflow: false });
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('.archive-modal', { state: 'detached' });
  // U6: mobile WarRoom at 200% text — request options wrap without clipping and no horizontal overflow.
  const mobileSave = await mpage.evaluate(() => localStorage.getItem('guerra-colonial-save-v1'));
  await mpage.evaluate((save) => {
    localStorage.setItem('guerra-colonial-save-v1', save);
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 2, reduceMotion: false }));
  }, mobileSave);
  await mpage.reload({ waitUntil: 'networkidle' });
  await mpage.waitForSelector('.start-screen');
  await mpage.getByRole('button', { name: 'Continuar', exact: true }).click();
  await mpage.waitForSelector('.warroom-screen');
  await mpage.waitForTimeout(300);
  await measureSurfaceOn(mpage, 'warroom-mobile-step1-200');
  await mpage.locator('[data-testid="fiscal-policy"] summary').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="fiscal-policy"]')?.open === true);
  await mpage.locator('[data-testid="tax-companies-increased"]').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="tax-companies-increased"]')?.getAttribute('aria-pressed') === 'true');
  const mobileFiscal200 = await mpage.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    clipped: [...document.querySelectorAll('.fiscal-option, .fiscal-effects li, .fiscal-forecast p')].filter((el) => el.scrollWidth > el.clientWidth + 1).length,
    targets: [...document.querySelectorAll('.fiscal-option')].every((el) => el.getBoundingClientRect().height >= 44),
  }));
  if (mobileFiscal200.overflow || mobileFiscal200.clipped > 0 || !mobileFiscal200.targets) {
    throw new Error('mobile fiscal controls failed at 200%: ' + JSON.stringify(mobileFiscal200));
  }
  await shotOn(mpage, '19h-mobile-warroom-fiscal-200', { fullPage: false, recordOverflow: false });
  await mpage.locator('[data-testid="tax-companies-current"]').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="tax-companies-current"]')?.getAttribute('aria-pressed') === 'true');
  await mpage.locator('[data-testid="fiscal-policy"] summary').click();
  await mpage.waitForFunction(() => document.querySelector('[data-testid="fiscal-policy"]')?.open === false);
  const mobile200 = await mpage.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    clippedOptions: [...document.querySelectorAll('.request-option')].filter((el) => el.scrollWidth > el.clientWidth + 1).length,
    topbarPosition: getComputedStyle(document.querySelector('.topbar')).position,
  }));
  if (mobile200.overflow || mobile200.clippedOptions > 0) throw new Error('mobile 200% WarRoom overflow: ' + JSON.stringify(mobile200));
  await shotOn(mpage, '19b-mobile-warroom-200', { fullPage: false, recordOverflow: false });
  log.push('mobile 390x844 @200% WarRoom reflow ok: ' + JSON.stringify(mobile200));
  if (await mpage.locator('.warroom-screen').count() !== 1 || await mpage.locator('[role="dialog"]').count() !== 0) {
    throw new Error('mobile 200% strategic map requires one WarRoom and no existing dialog');
  }
  const mobileStrategicLauncher200 = mpage.locator('[data-testid="open-strategic-map"]');
  if (await mobileStrategicLauncher200.count() !== 1) throw new Error('mobile 200% strategic map launcher missing');
  await mobileStrategicLauncher200.waitFor({ state: 'visible' });
  if (!await mobileStrategicLauncher200.isEnabled() || await mobileStrategicLauncher200.getAttribute('aria-haspopup') !== 'dialog') {
    throw new Error('mobile 200% strategic map launcher is not an enabled dialog trigger');
  }
  await mobileStrategicLauncher200.scrollIntoViewIfNeeded();
  await mobileStrategicLauncher200.click();
  await mpage.waitForSelector('[data-testid="strategic-map-modal"]');
  await mpage.waitForFunction(() => {
    const backdrop = document.querySelector('.strategic-map-backdrop');
    return backdrop && getComputedStyle(backdrop).opacity === '1';
  });
  await checkMobile('strategic-map@200%');
  const mobileStrategic200 = await mpage.evaluate(() => {
    const modal = document.querySelector('[data-testid="strategic-map-modal"]');
    const header = modal?.querySelector('.strategic-map-modal-head');
    const close = modal?.querySelector('[data-testid="strategic-map-close"]');
    const body = modal?.querySelector('.strategic-map-modal-body');
    const modalRect = modal?.getBoundingClientRect();
    const closeRect = close?.getBoundingClientRect();
    const closeStyle = close ? getComputedStyle(close) : null;
    const hit = closeRect && closeRect.left >= 0 && closeRect.top >= 0 && closeRect.right <= innerWidth && closeRect.bottom <= innerHeight
      ? document.elementFromPoint(closeRect.left + closeRect.width / 2, closeRect.top + closeRect.height / 2)
      : null;
    return {
      modalCount: document.querySelectorAll('[data-testid="strategic-map-modal"]').length,
      dialogCount: document.querySelectorAll('[role="dialog"]').length,
      role: modal?.getAttribute('role') ?? '',
      ariaModal: modal?.getAttribute('aria-modal') ?? '',
      labelledby: modal?.getAttribute('aria-labelledby') ?? '',
      title: document.getElementById('strategic-map-title')?.textContent?.trim() ?? '',
      expandedMaps: modal?.querySelectorAll('.strategic-map--expanded').length ?? 0,
      modalScrollWidth: modal?.scrollWidth ?? 0,
      modalClientWidth: modal?.clientWidth ?? 0,
      headerScrollWidth: header?.scrollWidth ?? 0,
      headerClientWidth: header?.clientWidth ?? 0,
      headerChildOverflow: [...(header?.querySelectorAll(':scope > div') ?? [])].some((el) => el.scrollWidth > el.clientWidth + 1),
      bodyScrollWidth: body?.scrollWidth ?? 0,
      bodyClientWidth: body?.clientWidth ?? 0,
      internalOverflow: [...(body?.querySelectorAll('*') ?? [])].filter((el) => el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 1).map((el) => ({
        tag: el.tagName,
        class: el.getAttribute('class') ?? '',
        testid: el.getAttribute('data-testid') ?? '',
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      })),
      bodyLocked: document.body.style.overflow === 'hidden' && document.documentElement.style.overflow === 'hidden',
      closeVisible: Boolean(closeRect && closeRect.width > 0 && closeRect.height > 0 && closeStyle?.display !== 'none' && closeStyle?.visibility !== 'hidden' && Number(closeStyle?.opacity) > 0),
      closeInModal: Boolean(modalRect && closeRect && closeRect.left >= modalRect.left - 1 && closeRect.right <= modalRect.right + 1 && closeRect.top >= modalRect.top - 1 && closeRect.bottom <= modalRect.bottom + 1),
      closeInViewport: Boolean(closeRect && closeRect.left >= -1 && closeRect.top >= -1 && closeRect.right <= innerWidth + 1 && closeRect.bottom <= innerHeight + 1),
      closeHitTestable: Boolean(close && hit && close.contains(hit)),
      bodyClientHeight: body?.clientHeight ?? 0,
      bodyScrollHeight: body?.scrollHeight ?? 0,
      documentOverflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  if (
    mobileStrategic200.modalCount !== 1 || mobileStrategic200.dialogCount !== 1 ||
    mobileStrategic200.role !== 'dialog' || mobileStrategic200.ariaModal !== 'true' ||
    mobileStrategic200.labelledby !== 'strategic-map-title' || !mobileStrategic200.title || mobileStrategic200.expandedMaps !== 1 ||
    mobileStrategic200.modalScrollWidth > mobileStrategic200.modalClientWidth + 1 ||
    mobileStrategic200.headerScrollWidth > mobileStrategic200.headerClientWidth + 1 || mobileStrategic200.headerChildOverflow ||
    mobileStrategic200.bodyScrollWidth > mobileStrategic200.bodyClientWidth + 1 || mobileStrategic200.internalOverflow.length > 0 ||
    !mobileStrategic200.bodyLocked || !mobileStrategic200.closeVisible || !mobileStrategic200.closeInModal || !mobileStrategic200.closeInViewport ||
    !mobileStrategic200.closeHitTestable || mobileStrategic200.documentOverflow
  ) {
    throw new Error('mobile 200% strategic map header failed: ' + JSON.stringify(mobileStrategic200));
  }
  await shotOn(mpage, '19i-mobile-strategic-map-200', { fullPage: false, recordOverflow: false });
  await mpage.locator('.strategic-map-modal-body').evaluate((body) => { body.scrollTop = body.scrollHeight; });
  await mpage.waitForFunction(() => {
    const body = document.querySelector('.strategic-map-modal-body');
    return body && body.scrollTop > 0;
  });
  const mobileStrategicBody200 = await mpage.locator('.strategic-map-modal-body').evaluate((body) => {
    const close = document.querySelector('[data-testid="strategic-map-close"]');
    const rect = close?.getBoundingClientRect();
    const style = close ? getComputedStyle(close) : null;
    const hit = rect && rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight
      ? document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
      : null;
    return {
      scrollTop: body.scrollTop,
      clientHeight: body.clientHeight,
      scrollHeight: body.scrollHeight,
      scrollWidth: body.scrollWidth,
      clientWidth: body.clientWidth,
      internalOverflow: [...body.querySelectorAll('*')].filter((el) => el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 1).length,
      closeVisible: Boolean(rect && rect.width > 0 && rect.height > 0 && style?.display !== 'none' && style?.visibility !== 'hidden' && Number(style?.opacity) > 0),
      closeHitTestable: Boolean(close && hit && close.contains(hit)),
    };
  });
  if (
    mobileStrategicBody200.scrollTop <= 0 || mobileStrategicBody200.scrollHeight <= mobileStrategicBody200.clientHeight ||
    mobileStrategicBody200.scrollWidth > mobileStrategicBody200.clientWidth + 1 || mobileStrategicBody200.internalOverflow > 0 ||
    !mobileStrategicBody200.closeVisible || !mobileStrategicBody200.closeHitTestable
  ) {
    throw new Error('mobile 200% strategic map body does not scroll cleanly: ' + JSON.stringify(mobileStrategicBody200));
  }
  await shotOn(mpage, '19i-mobile-strategic-map-200-scrolled', { fullPage: false, recordOverflow: false });
  await mpage.locator('.strategic-map-modal-body').evaluate((body) => { body.scrollTop = 0; });
  await mpage.waitForFunction(() => document.querySelector('.strategic-map-modal-body')?.scrollTop === 0);
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('[data-testid="strategic-map-modal"]', { state: 'detached' });
  await mpage.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'open-strategic-map');
  const mobileStrategicFocus200 = await mpage.evaluate(() => ({
    testid: document.activeElement?.getAttribute('data-testid') ?? '',
    focusExact: document.activeElement === document.querySelector('[data-testid="open-strategic-map"]'),
    warroomCount: document.querySelectorAll('.warroom-screen').length,
    dialogCount: document.querySelectorAll('[role="dialog"]').length,
    bodyOverflow: document.body.style.overflow,
    htmlOverflow: document.documentElement.style.overflow,
  }));
  if (
    mobileStrategicFocus200.testid !== 'open-strategic-map' || !mobileStrategicFocus200.focusExact ||
    mobileStrategicFocus200.warroomCount !== 1 || mobileStrategicFocus200.dialogCount !== 0 ||
    mobileStrategicFocus200.bodyOverflow !== '' || mobileStrategicFocus200.htmlOverflow !== ''
  ) {
    throw new Error('mobile 200% strategic map Escape/focus restore failed: ' + JSON.stringify(mobileStrategicFocus200));
  }
  log.push('mobile 390x844 @200% strategic map ok: WarRoom/launcher/dialog state, modal/header/internal widths, close hit-test before/after scroll, body scroll and Escape focus/scroll-lock restore');
  await mpage.getByRole('button', { name: 'Arquivo', exact: true }).click();
  await mpage.waitForSelector('.archive-modal');
  await checkArchiveListOn(mpage, 'mobile-archive@200%');
  const mobileArchive200Overflow = await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (mobileArchive200Overflow) throw new Error('mobile 200% Archive horizontal overflow');
  await shotOn(mpage, '19g-mobile-archive-200', { recordOverflow: false });
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('.archive-modal', { state: 'detached' });
  log.push('mobile 390x844 @132% and @200% checkMobile overflow events: ' + JSON.stringify(mobileOverflow));
  if (mobileOverflow.length) overflow.push(...mobileOverflow);
  await mobile.close();

  const heardCues = new Set(audioEvidence.cueChecks.map((check) => check.expected));
  const missingAudioCues = [
    'title',
    'prologue',
    'scene',
    'briefing',
    'warroom',
    'theatre',
    'prec',
    'report',
    'epilogue-abertura',
    'epilogue-guerra',
    'epilogue-punho',
    'epilogue-golpe',
  ].filter((cue) => !heardCues.has(cue));
  if (
    !audioEvidence.initial ||
    missingAudioCues.length > 0 ||
    audioEvidence.reportEntry.length !== 35 ||
    audioEvidence.reportExit.length !== 29 ||
    audioEvidence.endingCues.length !== 4 ||
    !audioEvidence.settingsPersistence?.masterProbe ||
    !audioEvidence.visibility
  ) {
    throw new Error('incomplete live audio evidence: ' + JSON.stringify({
      missingAudioCues,
      initial: audioEvidence.initial,
      reportEntries: audioEvidence.reportEntry.length,
      reportExits: audioEvidence.reportExit.length,
      endingCues: audioEvidence.endingCues.length,
      settings: Boolean(audioEvidence.settingsPersistence),
      visibility: Boolean(audioEvidence.visibility),
    }));
  }

  if (consoleErrors.length > 0) {
    console.error('CONSOLE ERRORS:', consoleErrors);
  }
  const artifactManifest = auditProofArtifacts({ proofDir: OUT, logLines: log, runId: RUN_ID, startedAt: STARTED_AT });
  if (artifactManifest.summary.captureEvents !== shots.length) {
    throw new Error(`proof capture count mismatch: log=${artifactManifest.summary.captureEvents}; shots=${shots.length}`);
  }
  return {
    manifest: artifactManifest,
    summary: {
      shots: shots.length,
      scenes: sceneCount,
      altEvents: altFired,
      theatrePacing,
      audio: audioEvidence,
      artifacts: artifactManifest.summary,
      provenance: initialProvenance,
      preview: { host: '127.0.0.1', requestedPort: 0, boundPort: PREVIEW_PORT },
      log,
      consoleErrors,
      overflow,
    },
  };
}

runProofLifecycle({
  start: startPreview,
  run: main,
  cleanup: cleanupProof,
  statusFor: finalizeProofStatus,
  writeEvidence: (outcome, status) => writeProofRunEvidence({
    runDir: OUT,
    runId: RUN_ID,
    startedAt: STARTED_AT,
    status,
    manifest: outcome.manifest,
    summary: outcome.summary,
  }),
  writeFailure: (error) => writeProofRunFailure({ runDir: OUT, runId: RUN_ID, startedAt: STARTED_AT, error }),
  onEvidence: (outcome, status) => {
    console.log(log.join('\n'));
    console.log(
      `shots: ${outcome.summary.shots}; scenes: ${outcome.summary.scenes}; alt events: ${outcome.summary.altEvents.length}; console errors: ${outcome.summary.consoleErrors.length}; overflow: ${outcome.summary.overflow.length}`,
    );
    console.log(`proof run ${RUN_ID}; status ${status}; staging ${OUT}`);
    if (outcome.summary.overflow.length) console.log('OVERFLOW:', JSON.stringify(outcome.summary.overflow));
  },
  onFailure: (error) => console.error('PROOF FAILED:', error),
})
  .then((result) => {
    if (result.status === 'failed') process.exitCode = 1;
  })
  .catch((error) => {
    try {
      writeProofRunFailure({ runDir: OUT, runId: RUN_ID, startedAt: STARTED_AT, error });
    } catch (statusError) {
      console.error('PROOF STATUS WRITE FAILED:', statusError);
    }
    console.error('PROOF LIFECYCLE FAILED:', error);
    process.exitCode = 1;
  })
  .finally(() => {
    process.exit(process.exitCode ?? 0);
  });
