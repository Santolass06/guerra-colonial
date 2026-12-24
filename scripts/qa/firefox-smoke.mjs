import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT_JSON = join(ROOT, 'research', 'qa', '2026-12-23-firefox-smoke.json');
const SHOT_DIR = join(ROOT, 'proof', 'platform');
const DIST_DIR = join(ROOT, 'dist');
const FIREFOX_BIN = process.env.FIREFOX_PATH || '/usr/bin/firefox';
const VITE_BIN = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const SAVE_KEY = 'guerra-colonial-save-v1';
const BACKUP_KEY = SAVE_KEY + '-backup';
const PATIENCE_MS = 120000;
const POLL_MS = 100;
const IMAGE_LOAD_CAP_MS = 15000;
const VIEWPORT = { width: 1440, height: 900 };
const PROBE_TEXT = 'firefox-smoke-log-subscription-probe';
const SHOT_NAMES = ['firefox-start.png', 'firefox-prologue.png', 'firefox-scene-restored.png'];
const SHOT_CHECK_NAMES = ['start.screenshotCaptured', 'prologue.screenshotCaptured', 'restore.screenshotCaptured'];
const EXPECTED_CHECKS = [
  'dist.manifestRecorded',
  'telemetry.buildDisabled',
  'protocol.logSubscriptionActive',
  'start.brandAndTitle',
  'start.noHorizontalOverflow',
  'start.screenshotCaptured',
  'prologue.reached',
  'prologue.screenshotCaptured',
  'scene.reached',
  'scene.campaignSaveExists',
  'reload.startScreenWithContinue',
  'restore.sameScenePhase',
  'restore.documentLangTitle',
  'restore.noHorizontalOverflow',
  'restore.beatsRevealed',
  'restore.visibleImagesComplete',
  'restore.screenshotCaptured',
  'console.noErrors',
  'dist.unchangedAfterRun',
];
const SCOPE_LIMITS = [
  'Headless Firefox engine smoke only (WebDriver BiDi, --headless, isolated temporary profile) against the existing production dist on loopback; not a visible-browser run.',
  'Not audio autoplay evidence: no audible playback, autoplay-policy or audio-device validation is performed or claimed.',
  'Not a manual screen reader assessment; no assistive-technology run is performed or claimed.',
  'Not visible Tauri/desktop WebView evidence; the Tauri shell is not launched.',
  'Not real mobile/Android or target-hardware approval; no device, emulated mobile viewport or hardware performance claim is made.',
  'Not a replacement for the governing full E2E proof (npm run proof); this delta touches no src/public/index/vite/main-proof files and does not rebuild dist.',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

const readDistManifest = () => {
  const files = [];
  const walk = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) {
        const raw = readFileSync(path);
        files.push({ path: relative(DIST_DIR, path).split('\\').join('/'), bytes: raw.length, sha256: sha256(raw) });
      }
    }
  };
  walk(DIST_DIR);
  files.sort((a, b) => a.path.localeCompare(b.path));
  const hash = createHash('sha256');
  for (const file of files) hash.update(file.path + '\0' + file.bytes + '\0' + file.sha256 + '\n');
  return {
    algorithm: 'SHA-256 over sorted relative path NUL byte length NUL file SHA-256 hex newline for every dist file',
    fileCount: files.length,
    sha256: hash.digest('hex'),
    files,
  };
};

const readTelemetryBuild = (manifest) => {
  const candidates = manifest.files.filter((file) => file.path.endsWith('.js')).map((file) => {
    const source = readFileSync(join(DIST_DIR, file.path), 'utf8');
    const zero = source.includes('VITE_TELEMETRY:"0"');
    const one = source.includes('VITE_TELEMETRY:"1"');
    const position = source.indexOf('VITE_TELEMETRY:"0"');
    const snippet = position < 0 ? '' : source.slice(Math.max(0, position - 100), position + 420);
    return {
      bundlePath: file.path,
      bundleSha256: file.sha256,
      compiledZero: zero,
      compiledOne: one,
      enableComparisonPresent: source.includes('VITE_TELEMETRY==="1"'),
      productionDevTrue: /DEV\s*:\s*(?:true|!0)/.test(snippet),
      snippet,
      snippetSha256: snippet ? sha256(snippet) : null,
    };
  });
  const match = candidates.find((candidate) => candidate.compiledZero && !candidate.compiledOne && candidate.enableComparisonPresent);
  const bundleDisabled = Boolean(match && !match.productionDevTrue);
  return {
    method: 'static production-bundle evidence: compiled VITE_TELEMETRY value and enable comparison; runtime VITE_* environment is not build evidence',
    compiledValue: match ? '0' : null,
    bundleDisabled,
    productionDevTrue: match ? match.productionDevTrue : null,
    match: match || null,
    candidates,
  };
};

const READ_START = `
  const buttons = [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim());
  return {
    startScreen: Boolean(document.querySelector('.start-screen h1')),
    brandTitle: document.querySelector('.start-title')?.textContent?.trim() ?? null,
    kicker: document.querySelector('.start-kicker')?.textContent?.trim() ?? null,
    subtitle: document.querySelector('.start-subtitle')?.textContent?.trim() ?? null,
    documentTitle: document.title,
    documentLang: document.documentElement.lang,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    buttons,
    novoGoverno: buttons.includes('Novo Governo'),
    continuar: buttons.includes('Continuar'),
  };
`;

const READ_PROLOGUE = `
  const buttons = [...document.querySelectorAll('.prologue-screen button')].map((b) => b.textContent.trim());
  return {
    prologue: Boolean(document.querySelector('.prologue-screen')),
    letterTitle: document.querySelector('.letter-title')?.textContent?.trim() ?? null,
    documentTitle: document.title,
    buttons,
    abrirGabinete: buttons.includes('Abrir o gabinete'),
  };
`;

const READ_SCENE = `
  const raw = localStorage.getItem(${JSON.stringify(SAVE_KEY)});
  let save = { present: false };
  if (raw !== null) {
    try {
      const envelope = JSON.parse(raw);
      const state = envelope && envelope.state ? envelope.state : {};
      save = {
        present: true,
        backupPresent: localStorage.getItem(${JSON.stringify(BACKUP_KEY)}) !== null,
        envelopeVersion: envelope.envelopeVersion ?? null,
        appVersion: envelope.appVersion ?? null,
        phase: state.phase ?? null,
        turn: state.turn ?? null,
        sceneIndex: state.sceneIndex ?? null,
        sceneQueueLength: Array.isArray(state.sceneQueue) ? state.sceneQueue.length : null,
        guided: state.guided === true,
      };
    } catch (error) {
      save = { present: true, parseError: String((error && error.message) || error) };
    }
  }
  return {
    scene: Boolean(document.querySelector('.scene-screen h1.scene-title')),
    sceneTitle: document.querySelector('.scene-title')?.textContent?.trim() ?? null,
    documentTitle: document.title,
    documentLang: document.documentElement.lang,
    appClass: document.querySelector('.app')?.className ?? '',
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    innerWidth: window.innerWidth,
    save,
  };
`;

const READ_BEATS = `
  return {
    nextBeat: Boolean(document.querySelector('[data-action="next-beat"]')),
    beats: document.querySelectorAll('.scene-blocks .beat').length,
    choices: Boolean(document.querySelector('.choices')),
  };
`;

const READ_IMAGES = `
  const visible = [...document.images].filter((img) => {
    if (img.getClientRects().length === 0) return false;
    const style = getComputedStyle(img);
    return style.visibility !== 'hidden' && style.display !== 'none';
  });
  return {
    visibleCount: visible.length,
    images: visible.map((img) => ({
      src: new URL(img.currentSrc || img.src, location.href).pathname,
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    })),
  };
`;

const SETTLE_PAGE = `
  await document.fonts.ready;
  const animations = document.getAnimations({ subtree: true }).filter((a) => {
    const timing = a.effect && a.effect.getTiming ? a.effect.getTiming() : null;
    return timing && timing.iterations !== Infinity;
  });
  await Promise.all(animations.map((a) => a.finished.catch(() => undefined)));
  return { animationsAwaited: animations.length };
`;

const clickByTextBody = (selector, text) => `
  const target = [...document.querySelectorAll(${JSON.stringify(selector)})].find((b) => b.textContent.trim() === ${JSON.stringify(text)});
  if (!target) return { clicked: false };
  target.click();
  return { clicked: true, text: target.textContent.trim() };
`;

const CLICK_NEXT_BEAT = `
  const button = document.querySelector('[data-action="next-beat"]');
  if (!button) return { clicked: false };
  button.click();
  return { clicked: true };
`;

const stableCapabilities = (caps) => {
  if (!caps) return null;
  const keys = [
    'acceptInsecureCerts',
    'browserName',
    'browserVersion',
    'platformName',
    'setWindowRect',
    'userAgent',
    'moz:buildID',
    'moz:headless',
    'moz:platformVersion',
    'moz:shutdownTimeout',
  ];
  const out = {};
  for (const key of keys) if (key in caps) out[key] = caps[key];
  return out;
};

async function main() {
  const deadline = Date.now() + PATIENCE_MS;
  const remaining = () => deadline - Date.now();

  const checks = [];
  const logEntries = [];
  const screenshots = [];
  const cleanup = [];
  const cleanupState = { firefox: 'not-started', vite: 'not-started', runDir: 'pending' };
  let telemetryCapture = null;
  let distBefore = null;
  let distAfter = null;
  let telemetryBuild = null;
  let distUnchanged = false;
  let fatal = null;
  let baseUrl = null;
  let bidiUrl = null;
  let capabilities = null;
  let firefoxVersion = null;
  let viewportActual = null;
  let viteChild = null;
  let ffChild = null;
  let ws = null;
  let wsClosedResolve = null;
  const wsClosed = new Promise((resolve) => {
    wsClosedResolve = resolve;
  });
  let contextId = null;
  let nextId = 0;
  const pending = new Map();

  const runDir = mkdtempSync(join(tmpdir(), 'guerra-firefox-smoke-'));
  const profileDir = join(runDir, 'profile');
  const telemetryPath = join(runDir, 'telemetry.jsonl');
  mkdirSync(profileDir, { recursive: true });
  mkdirSync(SHOT_DIR, { recursive: true });
  process.env.TELEMETRY_LOG = telemetryPath;

  const record = (name, okFlag, values) => {
    checks.push({ name, ok: Boolean(okFlag), values });
    return Boolean(okFlag);
  };

  const withDeadline = async (promise, description) => {
    const ms = remaining();
    if (ms <= 0) throw new Error('patience exhausted while waiting for ' + description);
    let timer = null;
    try {
      return await Promise.race([
        promise,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('timed out waiting for ' + description)), ms);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const waitFor = async (description, probe) => {
    let lastError = null;
    for (;;) {
      if (remaining() <= 0) {
        throw new Error('patience exhausted waiting for ' + description + (lastError ? ' (last error: ' + lastError + ')' : ''));
      }
      try {
        const value = await probe();
        if (value) return value;
        lastError = null;
      } catch (error) {
        lastError = String((error && error.message) || error);
      }
      await sleep(POLL_MS);
    }
  };

  const send = (method, params) =>
    withDeadline(
      new Promise((resolve, reject) => {
        if (!ws || ws.readyState !== WebSocket.OPEN) {
          reject(new Error('bidi socket not open for ' + method));
          return;
        }
        const id = ++nextId;
        pending.set(id, { resolve, reject, method });
        ws.send(JSON.stringify({ id, method, params }));
      }),
      method,
    );

  const rejectPending = (reason) => {
    for (const entry of pending.values()) entry.reject(new Error(reason + ' (' + entry.method + ')'));
    pending.clear();
  };

  const onMessage = (event) => {
    let msg = null;
    try {
      msg = JSON.parse(event.data);
    } catch {
      return;
    }
    if (msg && typeof msg.id === 'number' && pending.has(msg.id)) {
      const entry = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.type === 'error') entry.reject(new Error(entry.method + ' failed: ' + (msg.message || JSON.stringify(msg.error))));
      else entry.resolve(msg.result);
      return;
    }
    if (msg && msg.type === 'event' && msg.method === 'log.entryAdded') {
      const entry = msg.params || {};
      logEntries.push({ level: entry.level || 'unknown', source: entry.source || null, text: entry.text || '' });
    }
  };

  const connectBidi = async (url) => {
    const socket = new WebSocket(url);
    socket.onmessage = onMessage;
    socket.addEventListener('close', () => {
      rejectPending('bidi socket closed');
      wsClosedResolve();
    });
    socket.addEventListener('error', () => rejectPending('bidi socket error'));
    await withDeadline(
      new Promise((resolve, reject) => {
        socket.addEventListener('open', () => resolve(), { once: true });
        socket.addEventListener('error', () => reject(new Error('bidi websocket error connecting to ' + url)), { once: true });
      }),
      'bidi websocket open',
    );
    return socket;
  };

  const evalJson = async (body) => {
    const expression = '(async () => JSON.stringify(await (async () => {' + body + '})()))()';
    const res = await send('script.evaluate', {
      expression,
      target: { context: contextId },
      awaitPromise: true,
      resultOwnership: 'none',
    });
    if (!res || res.type !== 'success') throw new Error('script.evaluate failed: ' + JSON.stringify(res).slice(0, 300));
    const result = res.result || {};
    if (result.type === 'exception') throw new Error('page exception: ' + JSON.stringify(res.exceptionDetails || result).slice(0, 300));
    if (typeof result.value !== 'string') throw new Error('unexpected evaluate result: ' + JSON.stringify(result).slice(0, 300));
    return JSON.parse(result.value);
  };

  const spawnVite = () => {
    const child = spawn(process.execPath, [VITE_BIN, 'preview', '--host', '127.0.0.1', '--port', '0', '--strictPort'], {
      cwd: ROOT,
      env: { ...process.env, TELEMETRY_LOG: telemetryPath },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
    });
    let buf = '';
    const urlPromise = new Promise((resolve, reject) => {
      const onData = (chunk) => {
        buf += chunk.toString();
        const match = buf.match(/https?:\/\/127\.0\.0\.1:\d+\//);
        if (match) resolve(match[0]);
      };
      child.stdout.on('data', onData);
      child.stderr.on('data', onData);
      child.once('exit', (code, signal) =>
        reject(new Error('vite preview exited before printing a URL (code=' + code + ', signal=' + signal + '): ' + buf.slice(-400))),
      );
    });
    return { child, urlPromise };
  };

  const spawnFirefox = () => {
    const child = spawn(
      FIREFOX_BIN,
      [
        '--headless',
        '--no-remote',
        '--profile',
        profileDir,
        '--remote-debugging-port',
        '0',
        '--width',
        String(VIEWPORT.width),
        '--height',
        String(VIEWPORT.height),
        'about:blank',
      ],
      { env: { ...process.env }, stdio: ['ignore', 'pipe', 'pipe'], detached: true },
    );
    let buf = '';
    const urlPromise = new Promise((resolve, reject) => {
      const onData = (chunk) => {
        buf += chunk.toString();
        const match = buf.match(/WebDriver BiDi listening on (ws:\/\/[^\s]+)/);
        if (match) resolve(match[1]);
      };
      child.stdout.on('data', onData);
      child.stderr.on('data', onData);
      child.once('exit', (code, signal) =>
        reject(new Error('firefox exited before printing the BiDi URL (code=' + code + ', signal=' + signal + '): ' + buf.slice(-400))),
      );
    });
    return { child, urlPromise };
  };

  const stopOwned = async (child, label) => {
    if (!child) {
      cleanupState[label] = 'not-started';
      cleanup.push(label + ': not started');
      return;
    }
    if (child.exitCode !== null || child.signalCode !== null) {
      cleanupState[label] = 'already-exited';
      cleanup.push(label + ': already exited');
      return;
    }
    const exited = new Promise((resolve) => child.once('exit', resolve));
    const signal = (sig) => {
      try {
        process.kill(-child.pid, sig);
      } catch {
        try {
          child.kill(sig);
        } catch {}
      }
    };
    signal('SIGTERM');
    const graceful = await Promise.race([exited.then(() => true), sleep(8000).then(() => false)]);
    if (!graceful) {
      signal('SIGKILL');
      await Promise.race([exited, sleep(5000)]);
    }
    cleanupState[label] = child.exitCode !== null || child.signalCode !== null ? 'terminated' : 'still-running';
    cleanup.push(label + ': ' + cleanupState[label]);
    if (cleanupState[label] === 'still-running') {
      try {
        child.stdout.destroy();
      } catch {}
      try {
        child.stderr.destroy();
      } catch {}
      try {
        child.unref();
      } catch {}
    }
  };

  const backstop = () => {
    for (const child of [ffChild, viteChild]) {
      if (child && child.exitCode === null && child.signalCode === null) {
        try {
          process.kill(-child.pid, 'SIGKILL');
        } catch {
          try {
            child.kill('SIGKILL');
          } catch {}
        }
      }
    }
  };
  process.once('exit', backstop);

  const capture = async (fileName, phaseBinding) => {
    if (!distBefore) throw new Error('dist manifest missing before capture ' + fileName);
    const res = await send('browsingContext.captureScreenshot', { context: contextId });
    if (!res || typeof res.data !== 'string' || res.data.length === 0) throw new Error('empty screenshot for ' + fileName);
    const buf = Buffer.from(res.data, 'base64');
    if (buf.length === 0) throw new Error('empty screenshot buffer for ' + fileName);
    writeFileSync(join(SHOT_DIR, fileName), buf);
    const entry = {
      path: 'proof/platform/' + fileName,
      sha256: sha256(buf),
      bytes: buf.length,
      capturedAt: new Date().toISOString(),
      distFileListSha256: distBefore.sha256,
      phaseBinding,
    };
    screenshots.push(entry);
    return entry;
  };

  const captureChecked = async (fileName, checkName, readBinding, isValid) => {
    try {
      const phaseBinding = await readBinding();
      const entry = await capture(fileName, phaseBinding);
      const ok = entry.bytes > 0 && isValid(phaseBinding) && entry.distFileListSha256 === distBefore.sha256;
      record(checkName, ok, { path: entry.path, bytes: entry.bytes, distFileListSha256: entry.distFileListSha256, phaseBinding });
      if (!ok) throw new Error('capture binding failed for ' + fileName);
      return entry;
    } catch (error) {
      if (!checks.some((entry) => entry.name === checkName)) {
        record(checkName, false, { path: 'proof/platform/' + fileName, error: String((error && error.message) || error) });
      }
      throw error;
    }
  };

  try {
    if (!existsSync(join(ROOT, 'dist', 'index.html'))) {
      throw new Error('dist/index.html not found; this smoke serves the existing dist only, run the build first');
    }
    distBefore = readDistManifest();
    telemetryBuild = readTelemetryBuild(distBefore);
    record('dist.manifestRecorded', distBefore.fileCount > 0 && distBefore.files.every((file) => file.bytes > 0 && file.sha256.length === 64), {
      algorithm: distBefore.algorithm,
      fileCount: distBefore.fileCount,
      sha256: distBefore.sha256,
    });
    record('telemetry.buildDisabled', telemetryBuild.bundleDisabled, telemetryBuild);
    if (distBefore.fileCount === 0 || !telemetryBuild.bundleDisabled) throw new Error('dist identity or compiled telemetry-disabled evidence is missing');
    firefoxVersion = execFileSync(FIREFOX_BIN, ['--version'], { encoding: 'utf8' }).trim();

    const vite = spawnVite();
    viteChild = vite.child;
    baseUrl = await withDeadline(vite.urlPromise, 'vite preview URL');

    const ff = spawnFirefox();
    ffChild = ff.child;
    const listening = await withDeadline(ff.urlPromise, 'firefox BiDi listening line');
    bidiUrl = 'ws://' + new URL(listening).host + '/session';

    ws = await connectBidi(bidiUrl);

    const session = await send('session.new', { capabilities: {} });
    capabilities = (session && session.capabilities) || {};

    await send('session.subscribe', { events: ['log.entryAdded'] });

    const tree = await send('browsingContext.getTree', {});
    contextId = tree.contexts[0].context;

    await evalJson('console.warn(' + JSON.stringify(PROBE_TEXT) + '); return { probed: true };');
    const probeObserved = await waitFor('log.entryAdded subscription probe', () =>
      logEntries.some((entry) => entry.text.includes(PROBE_TEXT)),
    ).then(
      () => true,
      () => false,
    );
    record('protocol.logSubscriptionActive', probeObserved, { probeText: PROBE_TEXT, observed: probeObserved });
    if (!probeObserved) throw new Error('log.entryAdded subscription probe was not observed');

    await send('browsingContext.navigate', { context: contextId, url: baseUrl, wait: 'complete' });

    await waitFor('start screen', async () => (await evalJson(READ_START)).startScreen);
    const start = await evalJson(READ_START);
    viewportActual = { innerWidth: start.innerWidth, innerHeight: start.innerHeight };
    record(
      'start.brandAndTitle',
      start.brandTitle === 'Quinto Império' &&
        start.subtitle === 'História de Semi-Ficção Portuguesa' &&
        start.documentLang === 'pt-PT' &&
        start.documentTitle.startsWith('Quinto Império — ') &&
        start.novoGoverno === true,
      {
        brandTitle: start.brandTitle,
        kicker: start.kicker,
        subtitle: start.subtitle,
        documentTitle: start.documentTitle,
        documentLang: start.documentLang,
        novoGovernoButton: start.novoGoverno,
        continuarButton: start.continuar,
      },
    );
    record('start.noHorizontalOverflow', start.scrollWidth <= start.clientWidth + 1, {
      scrollWidth: start.scrollWidth,
      clientWidth: start.clientWidth,
      innerWidth: start.innerWidth,
    });
    await evalJson(SETTLE_PAGE);
    await captureChecked(SHOT_NAMES[0], 'start.screenshotCaptured', async () => {
      const current = await evalJson(READ_START);
      return { phase: 'start', startScreen: current.startScreen, brandTitle: current.brandTitle, documentTitle: current.documentTitle };
    }, (binding) => binding.startScreen === true && binding.brandTitle === 'Quinto Império');

    const clickNew = await evalJson(clickByTextBody('.start-actions button', 'Novo Governo'));
    if (!clickNew.clicked) throw new Error('Novo Governo button not found on start screen');

    await waitFor('prologue screen', async () => {
      const read = await evalJson(READ_PROLOGUE);
      return read.prologue && read.abrirGabinete ? read : null;
    });
    const prologue = await evalJson(READ_PROLOGUE);
    record('prologue.reached', prologue.letterTitle === 'Ao Senhor Presidente do Conselho' && prologue.abrirGabinete === true, {
      letterTitle: prologue.letterTitle,
      documentTitle: prologue.documentTitle,
      abrirGabineteButton: prologue.abrirGabinete,
    });
    await evalJson(SETTLE_PAGE);
    await captureChecked(SHOT_NAMES[1], 'prologue.screenshotCaptured', async () => {
      const current = await evalJson(READ_PROLOGUE);
      return { phase: 'prologue', prologue: current.prologue, letterTitle: current.letterTitle, abrirGabinete: current.abrirGabinete, documentTitle: current.documentTitle };
    }, (binding) => binding.prologue === true && binding.abrirGabinete === true && binding.letterTitle === 'Ao Senhor Presidente do Conselho');

    const clickOpen = await evalJson(clickByTextBody('.prologue-screen button', 'Abrir o gabinete'));
    if (!clickOpen.clicked) throw new Error('Abrir o gabinete button not found on prologue screen');

    await waitFor('scene screen', async () => (await evalJson(READ_SCENE)).scene);
    const scene = await evalJson(READ_SCENE);
    record(
      'scene.reached',
      Boolean(scene.sceneTitle) && scene.documentTitle.includes(scene.sceneTitle) && scene.appClass.includes('app-scene'),
      { sceneTitle: scene.sceneTitle, documentTitle: scene.documentTitle, appClass: scene.appClass },
    );
    record(
      'scene.campaignSaveExists',
      scene.save.present === true && !scene.save.parseError && scene.save.phase === 'scene',
      { key: SAVE_KEY, ...scene.save },
    );
    const beforeReload = await evalJson(READ_SCENE);

    await send('browsingContext.reload', { context: contextId, wait: 'complete' });

    await waitFor('start screen after reload', async () => {
      const read = await evalJson(READ_START);
      return read.startScreen && read.continuar ? read : null;
    });
    const startAfterReload = await evalJson(READ_START);
    record('reload.startScreenWithContinue', startAfterReload.startScreen === true && startAfterReload.continuar === true, {
      startScreen: startAfterReload.startScreen,
      continuarButton: startAfterReload.continuar,
      buttons: startAfterReload.buttons,
      documentTitle: startAfterReload.documentTitle,
    });

    const clickContinue = await evalJson(clickByTextBody('.start-actions button', 'Continuar'));
    if (!clickContinue.clicked) throw new Error('Continuar button not found on start screen after reload');

    await waitFor('restored scene', async () => (await evalJson(READ_SCENE)).scene);
    const restored = await evalJson(READ_SCENE);
    record(
      'restore.sameScenePhase',
      restored.save.present === true &&
        restored.save.phase === 'scene' &&
        beforeReload.save.present === true &&
        restored.save.turn === beforeReload.save.turn &&
        restored.save.sceneIndex === beforeReload.save.sceneIndex &&
        restored.sceneTitle === beforeReload.sceneTitle &&
        restored.documentTitle === beforeReload.documentTitle &&
        restored.appClass.includes('app-scene'),
      {
        before: {
          phase: beforeReload.save.phase,
          turn: beforeReload.save.turn,
          sceneIndex: beforeReload.save.sceneIndex,
          sceneTitle: beforeReload.sceneTitle,
          documentTitle: beforeReload.documentTitle,
        },
        after: {
          phase: restored.save.phase,
          turn: restored.save.turn,
          sceneIndex: restored.save.sceneIndex,
          sceneTitle: restored.sceneTitle,
          documentTitle: restored.documentTitle,
          appClass: restored.appClass,
        },
      },
    );
    record(
      'restore.documentLangTitle',
      restored.documentLang === 'pt-PT' && restored.documentTitle.startsWith('Quinto Império — Cena: '),
      { documentLang: restored.documentLang, documentTitle: restored.documentTitle },
    );
    record('restore.noHorizontalOverflow', restored.scrollWidth <= restored.clientWidth + 1, {
      scrollWidth: restored.scrollWidth,
      clientWidth: restored.clientWidth,
      innerWidth: restored.innerWidth,
    });

    for (let guard = 0; guard < 64; guard++) {
      const beats = await evalJson(READ_BEATS);
      if (!beats.nextBeat) break;
      const before = beats.beats;
      const click = await evalJson(CLICK_NEXT_BEAT);
      if (!click.clicked) break;
      await waitFor('beat reveal ' + (guard + 1), async () => {
        const now = await evalJson(READ_BEATS);
        return !now.nextBeat || now.beats > before ? now : null;
      });
    }
    const beatsDone = await waitFor('scene choices after beat reveal', async () => {
      const now = await evalJson(READ_BEATS);
      return now.choices && !now.nextBeat ? now : null;
    });
    record('restore.beatsRevealed', beatsDone.choices === true && beatsDone.nextBeat === false, {
      beats: beatsDone.beats,
      choicesVisible: beatsDone.choices,
    });

    const imagesSettled = (read) =>
      read.visibleCount >= 1 && read.images.every((img) => img.complete === true && img.naturalWidth > 0);
    let imagesRead = await evalJson(READ_IMAGES);
    const imageLoadDeadline = Date.now() + Math.min(remaining(), IMAGE_LOAD_CAP_MS);
    while (!imagesSettled(imagesRead) && Date.now() < imageLoadDeadline && remaining() > 0) {
      await sleep(POLL_MS);
      imagesRead = await evalJson(READ_IMAGES);
    }
    const allComplete = imagesRead.images.every((img) => img.complete === true);
    const allLoaded = imagesRead.images.every((img) => img.naturalWidth > 0);
    record('restore.visibleImagesComplete', imagesRead.visibleCount >= 1 && allComplete && allLoaded, {
      visibleCount: imagesRead.visibleCount,
      allComplete,
      allNaturalWidthPositive: allLoaded,
      images: imagesRead.images,
    });

    await evalJson(SETTLE_PAGE);
    await captureChecked(SHOT_NAMES[2], 'restore.screenshotCaptured', async () => {
      const current = await evalJson(READ_SCENE);
      return { phase: 'scene-restored', scene: current.scene, sceneTitle: current.sceneTitle, documentTitle: current.documentTitle, savePhase: current.save.phase ?? null };
    }, (binding) => binding.scene === true && binding.savePhase === 'scene' && Boolean(binding.sceneTitle) && binding.documentTitle.includes(binding.sceneTitle));

    const consoleErrors = logEntries.filter((entry) => entry.level === 'error');
    const logCounts = {};
    for (const entry of logEntries) logCounts[entry.level] = (logCounts[entry.level] || 0) + 1;
    record('console.noErrors', consoleErrors.length === 0, { errorCount: consoleErrors.length, logCounts });
  } catch (error) {
    fatal = String((error && error.stack) || error);
  } finally {
    if (ws) {
      try {
        await Promise.race([send('session.end', {}), sleep(3000)]);
      } catch {}
      try {
        ws.close();
      } catch {}
      await Promise.race([wsClosed, sleep(3000)]);
    }
    await stopOwned(ffChild, 'firefox');
    await stopOwned(viteChild, 'vite');
    try {
      distAfter = readDistManifest();
      distUnchanged = Boolean(distBefore) && distAfter.sha256 === distBefore.sha256 && JSON.stringify(distAfter.files) === JSON.stringify(distBefore.files);
      record('dist.unchangedAfterRun', distUnchanged, {
        before: distBefore ? { fileCount: distBefore.fileCount, sha256: distBefore.sha256 } : null,
        after: { fileCount: distAfter.fileCount, sha256: distAfter.sha256 },
      });
    } catch (error) {
      record('dist.unchangedAfterRun', false, { error: String((error && error.message) || error) });
    }
    try {
      const present = existsSync(telemetryPath);
      if (present) {
        const raw = readFileSync(telemetryPath);
        telemetryCapture = {
          present: true,
          bytes: raw.length,
          rows: raw.toString('utf8').split('\n').filter((line) => line.length > 0).length,
          sha256: createHash('sha256').update(raw).digest('hex'),
        };
      } else {
        telemetryCapture = { present: false, bytes: 0, rows: 0, sha256: null };
      }
    } catch (error) {
      telemetryCapture = { present: null, bytes: null, rows: null, sha256: null, error: String((error && error.message) || error) };
    }
    try {
      rmSync(runDir, { recursive: true, force: true });
      cleanupState.runDir = 'removed';
      cleanup.push('runDir: removed');
    } catch {
      cleanupState.runDir = 'removal-failed';
      cleanup.push('runDir: removal failed');
    }
  }

  const consoleErrors = logEntries.filter((entry) => entry.level === 'error');
  const logCounts = {};
  for (const entry of logEntries) logCounts[entry.level] = (logCounts[entry.level] || 0) + 1;
  const failedChecks = checks.filter((entry) => !entry.ok);
  const exactCheckCoverage =
    checks.length === EXPECTED_CHECKS.length &&
    EXPECTED_CHECKS.every((name) => checks.filter((entry) => entry.name === name).length === 1) &&
    failedChecks.length === 0;
  const capabilitiesProveFirefoxHeadless =
    Boolean(capabilities) && capabilities.browserName === 'firefox' && capabilities['moz:headless'] === true;
  const processesStopped = cleanupState.firefox !== 'still-running' && cleanupState.vite !== 'still-running';
  const runDirRemoved = cleanupState.runDir === 'removed';
  const cleanupComplete = processesStopped && runDirRemoved;
  const screenshotsOk = screenshots.length === SHOT_NAMES.length && screenshots.every((entry) => entry.bytes > 0);
  const screenshotsBoundToDistAndPhase =
    screenshots.length === SHOT_NAMES.length &&
    screenshots.every((entry, index) =>
      Boolean(entry.phaseBinding) &&
      entry.distFileListSha256 === (distBefore ? distBefore.sha256 : null) &&
      checks.some((check) => check.name === SHOT_CHECK_NAMES[index] && check.ok),
    );
  const gates = {
    noFatal: !fatal,
    exactCheckCoverage,
    noConsoleErrors: consoleErrors.length === 0,
    screenshotsOk,
    screenshotsBoundToDistAndPhase,
    capabilitiesProveFirefoxHeadless,
    telemetryBuildDisabled: Boolean(telemetryBuild && telemetryBuild.bundleDisabled),
    distIdentityStable: distUnchanged,
    processesStopped,
    runDirRemoved,
    cleanupComplete,
  };
  const ok = Object.values(gates).every(Boolean);

  const artifact = {
    generatedAt: new Date().toISOString(),
    kind: 'headless-firefox-webdriver-bidi-smoke',
    ok,
    evidenceClass: 'automated-qa',
    humanPlaytestEvidence: false,
    gates,
    telemetryBuild,
    scope: 'QA-only smoke of the existing production dist in headless Firefox driven over WebDriver BiDi; no product code changed, dist not rebuilt',
    environment: {
      firefoxBinary: FIREFOX_BIN,
      firefoxVersion,
      browserName: capabilities ? capabilities.browserName ?? null : null,
      browserVersion: capabilities ? capabilities.browserVersion ?? null : null,
      headless: capabilities ? capabilities['moz:headless'] === true : false,
      capabilities: stableCapabilities(capabilities),
      node: process.version,
      platform: process.platform + ' ' + process.arch,
      viewportRequested: { ...VIEWPORT },
      viewportActual,
      dist: distBefore ? {
        algorithm: distBefore.algorithm,
        fileCount: distBefore.fileCount,
        sha256: distBefore.sha256,
        files: distBefore.files,
        afterFileCount: distAfter ? distAfter.fileCount : null,
        afterSha256: distAfter ? distAfter.sha256 : null,
        unchangedAfterRun: distUnchanged,
      } : null,
    },
    server: {
      baseUrl,
      boundPort: baseUrl ? Number(new URL(baseUrl).port) : null,
      bindRequested: '127.0.0.1 port 0 (ephemeral)',
      telemetryLogIsolation: 'TELEMETRY_LOG points into the owned run directory; runtime VITE_* values are not used as build evidence',
    },
    bidi: { url: bidiUrl, sessionPath: '/session' },
    method: {
      patience:
        'one shared patience of ' + PATIENCE_MS + ' ms across startup and all condition polling, with ' + POLL_MS + ' ms between condition reads; bounded process-termination backstops (8 s SIGTERM grace, then 5 s SIGKILL wait) apply only to stopping owned processes; no fixed-delay assertions — every assertion follows a fresh condition read',
      startup:
        'event-driven parsing of vite preview output for the bound http://127.0.0.1:<port>/ URL and of firefox output for the WebDriver BiDi listening ws:// URL; both bind port 0, never a fixed port',
      driving:
        'all interactions are real page DOM reads and clicks via script.evaluate in the browsing context; a fresh semantic read is taken immediately before each assertion and actual values are recorded',
      dist:
        'every dist file is hashed before the run with sorted relative path/byte length/file SHA-256 manifest coverage; the complete manifest is recomputed after owned processes stop and must be byte-identical',
      captures:
        'each PNG records capture time, the before-run dist manifest SHA-256 and a fresh semantic phase binding read immediately before capture; nonempty bytes alone never pass the capture check',
      beats:
        'on the restored scene the next-beat button ([data-action="next-beat"]) is clicked through real DOM until the choices render, so the scene portrait is visible for the image check',
      images:
        'visible means non-empty getClientRects and computed visibility/display not hidden; visible images are condition-polled until complete with naturalWidth > 0 under a bounded sub-deadline (max ' + IMAGE_LOAD_CAP_MS + ' ms) inside the shared patience, then a fresh read is asserted; every visible img must be complete with naturalWidth > 0 and at least one visible image is required',
      overflow: 'no horizontal overflow means document.documentElement.scrollWidth <= clientWidth + 1',
      console: 'log.entryAdded is subscribed before navigation; any error-level entry fails the run; a console.warn probe proves the subscription is live',
      cleanup:
        'only the owned firefox/vite process groups are signalled (SIGTERM, then SIGKILL after a bounded grace) and awaited; the WebSocket/session is closed; structured cleanup status, not the human-readable strings, gates the exit code; a still-running child has its stdio destroyed and is unreferenced so the process still exits nonzero, and the exit backstop SIGKILLs any lingering owned group; only the owned mkdtemp run directory is removed',
      telemetry:
        'the actual gate is static production-bundle evidence: compiled VITE_TELEMETRY="0", the enable comparison and no compiled DEV=true; runtime VITE_* environment is not treated as build evidence. Telemetry file existence, byte length, row count and SHA-256 are captured after owned processes stop and BEFORE run-directory removal as sink corroboration, never as post-delete or build-time proof',
    },
    checks,
    summary: {
      checksTotal: checks.length,
      checksExpected: EXPECTED_CHECKS.length,
      checksPassed: checks.length - failedChecks.length,
      checksFailed: failedChecks.length,
      exactCheckCoverage,
      consoleErrorCount: consoleErrors.length,
      screenshotCount: screenshots.length,
      screenshotsBoundToDistAndPhase,
      distFileListSha256: distBefore ? distBefore.sha256 : null,
      distUnchangedAfterRun: distUnchanged,
      telemetryBuildDisabled: Boolean(telemetryBuild && telemetryBuild.bundleDisabled),
      capabilitiesProveFirefoxHeadless,
      cleanupComplete,
    },
    consoleErrors,
    logCounts,
    screenshots,
    telemetry: {
      path: telemetryPath,
      capturedBeforeRunDirRemoval: true,
      ...(telemetryCapture || { present: null, bytes: null, rows: null, sha256: null }),
      removedWithRunDir: runDirRemoved,
    },
    cleanup,
    cleanupState,
    fatal,
    scopeLimits: SCOPE_LIMITS,
  };
  writeFileSync(OUT_JSON, JSON.stringify(artifact, null, 2) + '\n');

  console.log('firefox: ' + firefoxVersion + ' (browserVersion ' + (artifact.environment.browserVersion ?? 'unknown') + ', headless=' + artifact.environment.headless + ')');
  console.log('baseUrl: ' + baseUrl + ' bidi: ' + bidiUrl);
  console.log('dist: files=' + (distBefore ? distBefore.fileCount : 0) + ' sha256=' + (distBefore ? distBefore.sha256 : 'null') + ' unchanged=' + distUnchanged + ' telemetryBuildDisabled=' + Boolean(telemetryBuild && telemetryBuild.bundleDisabled));
  for (const entry of checks) console.log((entry.ok ? 'PASS ' : 'FAIL ') + entry.name);
  console.log('checks: ' + artifact.summary.checksPassed + '/' + artifact.summary.checksTotal + ' passed, console errors: ' + consoleErrors.length);
  for (const entry of screenshots) console.log('screenshot: ' + entry.path + ' bytes=' + entry.bytes + ' sha256=' + entry.sha256);
  console.log(
    'telemetry (captured before runDir removal): present=' + artifact.telemetry.present + ' bytes=' + artifact.telemetry.bytes + ' rows=' + artifact.telemetry.rows + ' sha256=' + artifact.telemetry.sha256 + ' removedWithRunDir=' + artifact.telemetry.removedWithRunDir,
  );
  console.log('cleanup: ' + cleanup.join(' | '));
  console.log('gates: ' + Object.entries(gates).map(([key, value]) => key + '=' + value).join(' '));
  if (fatal) console.log('fatal: ' + fatal);
  console.log('artifact: ' + OUT_JSON);
  console.log(ok ? 'SMOKE OK' : 'SMOKE FAILED');
  if (!ok) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
