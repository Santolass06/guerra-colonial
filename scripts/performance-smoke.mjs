import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { release as osRelease } from 'node:os';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { assertRealDirectory, assertRealFile, readRegularBytes } from './proof-artifacts.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT_JSON = `${ROOT}research/qa/2026-12-23-performance-smoke.json`;
const TELEMETRY_DIR = '/tmp/guerra-performance-smoke';
const VIEWPORT = { width: 1440, height: 900 };
const LOCALE = 'pt-PT';
const COLD_START_CONTEXTS = 3;
const SETTINGS_SAMPLES = 5;
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  chromium.executablePath(),
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

export const DEFAULT_BUDGETS = Object.freeze({
  coldStartMs: 5000,
  actionResponseMs: 100,
  minColdStarts: 3,
  minActionResponses: 5,
});

export function summarizeSamples(values) {
  if (values.length === 0) return { count: 0, minMs: null, maxMs: null, meanMs: null };
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (const value of values) {
    if (value < min) min = value;
    if (value > max) max = value;
    sum += value;
  }
  return { count: values.length, minMs: min, maxMs: max, meanMs: sum / values.length };
}

export function evaluateSmoke({ coldStartsMs, actionResponsesMs, consoleErrors }, budgets = DEFAULT_BUDGETS) {
  const violations = [];
  if (coldStartsMs.length < budgets.minColdStarts) {
    violations.push({ kind: 'sample-count', scope: 'cold-starts', count: coldStartsMs.length, min: budgets.minColdStarts });
  }
  if (actionResponsesMs.length < budgets.minActionResponses) {
    violations.push({ kind: 'sample-count', scope: 'action-responses', count: actionResponsesMs.length, min: budgets.minActionResponses });
  }
  coldStartsMs.forEach((ms, index) => {
    if (!(ms < budgets.coldStartMs)) violations.push({ kind: 'cold-start', index, ms, budgetMs: budgets.coldStartMs });
  });
  actionResponsesMs.forEach((ms, index) => {
    if (!(ms < budgets.actionResponseMs)) violations.push({ kind: 'action-response', index, ms, budgetMs: budgets.actionResponseMs });
  });
  if (consoleErrors.length > 0) violations.push({ kind: 'console-errors', count: consoleErrors.length });
  return {
    ok: violations.length === 0,
    budgets: { ...budgets },
    coldStart: summarizeSamples(coldStartsMs),
    actionResponse: summarizeSamples(actionResponsesMs),
    consoleErrorCount: consoleErrors.length,
    violations,
  };
}

const roundMs = (ms) => Math.round(ms * 100) / 100;

async function waitForStable(page, selector) {
  await page.evaluate(() => {
    delete window.__perfSmokeRect;
  });
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const key = [rect.x, rect.y, rect.width, rect.height].join(',');
    if (window.__perfSmokeRect === key) return true;
    window.__perfSmokeRect = key;
    return false;
  }, selector);
}

async function settleStartScreen(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.querySelector('.start-screen');
    if (!root) return;
    const finite = root
      .getAnimations({ subtree: true })
      .filter((animation) => animation.effect && animation.effect.getTiming().iterations !== Infinity);
    await Promise.all(finite.map((animation) => animation.finished.catch(() => undefined)));
  });
}

function listDistFiles(dir, prefix = 'dist') {
  const directory = assertRealDirectory(dir, 'dist directory');
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = resolve(directory, entry.name);
    const relative = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) return listDistFiles(absolute, relative);
    assertRealFile(absolute, 'dist file');
    return [relative];
  });
}

export function readDistAssets(root = ROOT) {
  const rootDirectory = assertRealDirectory(root, 'dist asset root');
  const dir = assertRealDirectory(resolve(rootDirectory, 'dist'), 'production dist directory');
  if (!existsSync(resolve(dir, 'index.html'))) throw new Error('production dist/index.html not found; build first, this script serves the existing dist only');
  assertRealFile(resolve(dir, 'index.html'), 'dist index.html');
  const files = listDistFiles(dir).sort().map((file) => {
    const raw = readRegularBytes(resolve(rootDirectory, file), 'dist file');
    return {
      file,
      rawBytes: raw.length,
      gzipBytes: gzipSync(raw).length,
      sha256: createHash('sha256').update(raw).digest('hex'),
    };
  });
  const bundleFiles = files.filter((entry) => /^dist\/assets\/[^/]+\.(js|css)$/.test(entry.file));
  const total = (entries, key) => entries.reduce((acc, entry) => acc + entry[key], 0);
  const manifestSha256 = createHash('sha256')
    .update(files.map((entry) => `${entry.file}:${entry.sha256}`).join('\n'))
    .digest('hex');
  return {
    files,
    bundleFiles,
    totalRawBytes: total(bundleFiles, 'rawBytes'),
    totalGzipBytes: total(bundleFiles, 'gzipBytes'),
    servedTotalRawBytes: total(files, 'rawBytes'),
    servedTotalGzipBytes: total(files, 'gzipBytes'),
    manifestSha256,
  };
}

function readVersion(name) {
  return JSON.parse(readFileSync(`${ROOT}node_modules/${name}/package.json`, 'utf8')).version;
}

async function main() {
  process.env.TELEMETRY_LOG = `${TELEMETRY_DIR}/telemetry-${process.pid}.jsonl`;
  mkdirSync(TELEMETRY_DIR, { recursive: true });

  const provenance = {
    baselineGitHead: execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(),
    workingTreeDirty: execSync('git status --porcelain', { cwd: ROOT }).toString().trim().length > 0,
    measuredCode: 'existing production dist/ served as-is by vite preview; dist not rebuilt by this script',
    telemetryLog: process.env.TELEMETRY_LOG,
  };
  const distAssets = readDistAssets();

  const server = await preview({
    root: ROOT,
    logLevel: 'silent',
    preview: { host: '127.0.0.1', port: 0, strictPort: true },
  });
  let browser;
  const consoleErrors = [];
  const coldStarts = [];
  const settingsSamples = [];
  let startToPrologueMs = null;
  let chromiumVersion = null;
  try {
    const address = server.httpServer.address();
    if (!address || typeof address === 'string') throw new Error('preview server did not bind a TCP port');
    const baseUrl = `http://127.0.0.1:${address.port}/`;
    const executablePath = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
    browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
    chromiumVersion = browser.version();

    const watch = (page, label) => {
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push({ label, kind: 'console', text: message.text() });
      });
      page.on('pageerror', (error) => consoleErrors.push({ label, kind: 'pageerror', text: error.message }));
    };

    for (let index = 0; index < COLD_START_CONTEXTS; index++) {
      const context = await browser.newContext({ viewport: VIEWPORT, locale: LOCALE });
      try {
        const page = await context.newPage();
        watch(page, `cold-start-${index + 1}`);
        const started = performance.now();
        await page.goto(baseUrl, { waitUntil: 'commit' });
        await page.waitForSelector('.start-screen h1', { state: 'visible' });
        coldStarts.push({ context: index + 1, ms: roundMs(performance.now() - started) });
      } finally {
        await context.close();
      }
    }

    const context = await browser.newContext({ viewport: VIEWPORT, locale: LOCALE });
    try {
      const page = await context.newPage();
      watch(page, 'actions');
      await page.goto(baseUrl, { waitUntil: 'commit' });
      await page.waitForSelector('.start-screen h1', { state: 'visible' });
      await settleStartScreen(page);
      for (let sample = 0; sample < SETTINGS_SAMPLES; sample++) {
        await waitForStable(page, '[data-testid="start-settings"]');
        const box = await page.locator('[data-testid="start-settings"]').boundingBox();
        if (!box) throw new Error('no bounding box for [data-testid="start-settings"]');
        const started = performance.now();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForSelector('.settings-modal', { state: 'visible' });
        settingsSamples.push({ sample: sample + 1, ms: roundMs(performance.now() - started) });
        await page.keyboard.press('Escape');
        await page.waitForSelector('.settings-modal', { state: 'detached' });
      }
      await waitForStable(page, '.start-actions .btn-primary');
      const box = await page.locator('.start-actions .btn-primary').boundingBox();
      if (!box) throw new Error('no bounding box for .start-actions .btn-primary');
      const started = performance.now();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForSelector('.prologue-screen', { state: 'visible' });
      startToPrologueMs = roundMs(performance.now() - started);
    } finally {
      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    await server.close();
  }

  const coldStartsMs = coldStarts.map((entry) => entry.ms);
  const actionResponsesMs = [...settingsSamples.map((entry) => entry.ms), ...(startToPrologueMs === null ? [] : [startToPrologueMs])];
  const summary = evaluateSmoke({ coldStartsMs, actionResponsesMs, consoleErrors });
  const artifact = {
    generatedAt: new Date().toISOString(),
    provenance,
    method: {
      server: 'vite preview of the existing production dist/ bound to 127.0.0.1 port 0 (ephemeral), logLevel silent; browser and server always closed in finally',
      coldStartScope:
        'performance.now() around page.goto(baseUrl, { waitUntil: "commit" }) plus waitForSelector(".start-screen h1", { state: "visible" }), each sample in a fresh browser context; browser launch, context creation and preview startup happen before the timer and are excluded; visible is the Playwright state (non-empty bounding box, visibility not hidden, opacity ignored), so the 0.8 s fadeUp entrance animation on .start-inner is still running when the h1 counts as visible',
      actionScope:
        'performance.now() from real mouse-event dispatch (page.mouse.click at the target center, coordinates read untimed via locator.boundingBox) until waitForSelector visible, so samples include CDP input dispatch, the page handler and render, and detection polling, but exclude Playwright actionability pre-checks, which run before the action is dispatched; before the first timed sample the page is settled event-driven (document.fonts.ready plus every finite Web Animation in the .start-screen subtree awaited via animation.finished, no fixed sleeps) and each sample is preceded by an untimed two-frame bounding-box stability check, because actionability pre-checks otherwise count the 0.8 s fadeUp entrance animation on .start-inner, the webfont layout shift and first-click CDP round trips as pre-dispatch wait although a real user can click during the animation and in-page dispatch-to-modal measured 13-19 ms; settings sample = click [data-testid="start-settings"] until .settings-modal visible (Playwright visible state: non-empty bounding box, visibility not hidden, opacity ignored, so the 0.2 s modal fadeIn is still running at detection; the visible wait proves the click landed on the target), then Escape close awaited untimed until .settings-modal detached between samples; final sample = click .start-actions .btn-primary (Novo Governo) until .prologue-screen visible; the first settings sample is the first user gesture of the page and therefore includes the one-time audio engine unlock (AudioContext + graph + cue scheduling) that openSettings runs before setSettingsOpen',
      quantization: 'ms values rounded to 0.01 ms when recorded; thresholds evaluated on the recorded values',
      budgetsSource: 'plan/quality-bar.md Technical layer: UI action to visual response under 100 ms; cold start under 5 s desktop; no console errors',
      distSizes: 'rawBytes and gzipBytes (node:zlib gzipSync default compression) for every served dist file; bundleFiles and totalRawBytes/totalGzipBytes cover JS/CSS only, servedTotalRawBytes/servedTotalGzipBytes cover all files; sha256 per file and manifestSha256 over every sorted file:sha256 line, including index.html, fonts and images',
    },
    environment: {
      browser: 'chromium headless',
      chromiumVersion,
      playwrightVersion: readVersion('playwright'),
      viteVersion: readVersion('vite'),
      platform: { name: process.platform, arch: process.arch, release: osRelease() },
      viewport: { ...VIEWPORT, locale: LOCALE, deviceScaleFactor: 1 },
    },
    distAssets,
    coldStarts,
    actions: {
      settingsOpen: settingsSamples,
      startToPrologueMs,
    },
    consoleErrors,
    limitations: [
      'Local headless Chromium smoke evidence on this machine only; it is not target-hardware 60 fps animation evidence.',
      'Not real-device evidence: no mobile or low-end hardware profile and no Tauri/WebView desktop run.',
      'Not universal performance approval: one machine, one browser engine, loopback preview, no real network conditions.',
      'Cold start covers navigation to visible .start-screen h1 and excludes browser launch, context creation and preview startup.',
      'Action timings start at real mouse-event dispatch and include CDP input, handler, render and detection polling; they exclude Playwright actionability pre-checks that run before dispatch (see method.actionScope).',
      'Action samples exclude the start-screen entrance-animation and webfont-settle wait via an untimed event-driven settle plus stability pre-wait (see method.actionScope); the one-time first-gesture audio engine unlock remains inside the first settings sample.',
      'The production dist/ was served as-is and not rebuilt by this script; results describe dist at the recorded baselineGitHead and workingTreeDirty state.',
    ],
    summary,
  };
  writeFileSync(OUT_JSON, `${JSON.stringify(artifact, null, 2)}\n`);

  console.log(`cold starts (ms): ${coldStartsMs.join(', ')}`);
  console.log(`settings open samples (ms): ${settingsSamples.map((entry) => entry.ms).join(', ')}`);
  console.log(`start -> prologue (ms): ${startToPrologueMs}`);
  console.log(`console/page errors: ${consoleErrors.length}`);
  console.log(`budgets: cold start < ${summary.budgets.coldStartMs} ms, action response < ${summary.budgets.actionResponseMs} ms`);
  console.log(`summary ok=${summary.ok} violations=${summary.violations.length}`);
  for (const violation of summary.violations) console.log(`- ${JSON.stringify(violation)}`);
  console.log(`artifact: ${OUT_JSON}`);
  if (!summary.ok) process.exitCode = 1;
}

const invokedDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (invokedDirectly) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
