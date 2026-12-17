import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:4185/';
const SAVES = '/tmp/opencode/qa-p3/saves';
const SHOTS = '/tmp/opencode/qa-p3/shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const load = (n) => JSON.parse(readFileSync(`${SAVES}/${n}.json`, 'utf8'));
const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
const out = { debounce: {}, malformed: {}, reload: {}, consoleErrors, findings: [] };
const findings = out.findings;

async function setSave(save, settings = S_PT) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
async function cont() {
  await page.locator('.start-actions button').filter({ hasText: /Continuar|Continue/ }).click();
}
async function phase() {
  return page.evaluate(() => {
    const app = document.querySelector('.app');
    if (!app) return document.querySelector('.start-screen') ? 'start' : 'unknown';
    return [...app.classList].find((c) => c.startsWith('app-'))?.slice(4) ?? 'unknown';
  });
}

// 1. Debounce: report t10 (theatre cue queued) -> next-turn -> theatre phase 2 -> skip -> continue first click
await setSave(load('tri_report10_with_cue'));
await cont();
await page.waitForSelector('.report-screen');
const reportText = await page.locator('.report-screen').innerText();
const startCue = await page.evaluate(() => JSON.parse(localStorage.getItem('guerra-colonial-save-v1')).theatreQueue);
const t0 = await page.evaluate(() => performance.now());
await page.click('[data-action="next-turn"]');
await page.waitForSelector('.theatre-screen');
const theatreH1 = await page.locator('.theatre-screen h1').innerText();
const theatreEyebrow = await page.locator('.theatre-screen .section-eyebrow').innerText();
await page.click('[data-action="skip-theatre"]');
await page.waitForSelector('[data-testid="theatre-verification"]');
const tBeforeContinue = await page.evaluate(() => performance.now());
await page.click('[data-action="next-theatre"]');
let firstContinueWorked = true;
try {
  await page.waitForFunction(() => !document.querySelector('.app-theatre'), null, { timeout: 450 });
} catch {
  firstContinueWorked = false;
  await page.click('[data-action="next-theatre"]');
  await page.waitForFunction(() => !document.querySelector('.app-theatre'), null, { timeout: 3000 });
}
const afterPhase = await phase();
out.debounce.flow = {
  reportQueue: startCue, reportHasTridenteRetirada: reportText.includes('Tridente') || reportText.includes('retirada'),
  theatreH1, theatreEyebrow, elapsedBetweenReportClickAndContinueMs: Math.round(tBeforeContinue - t0),
  firstContinueWorked, afterPhase, totalMs: Math.round((await page.evaluate(() => performance.now())) - t0),
};
await page.screenshot({ path: `${SHOTS}/p3-flow-after-debounce.png` });
if (!firstContinueWorked) findings.push('T6: first Continue click after Next-turn→Skip dropped');
if (out.debounce.flow.elapsedBetweenReportClickAndContinueMs >= 450) findings.push(`debounce test clicked Continue at ${out.debounce.flow.elapsedBetweenReportClickAndContinueMs}ms (>=450ms), not testing the guard`);
if (!theatreH1.includes('Cachil') && !theatreEyebrow.includes('FASE 2/2') && !theatreEyebrow.includes('2/2')) findings.push(`unexpected theatre cue after report t10: ${theatreH1} / ${theatreEyebrow}`);
if (afterPhase !== 'briefing') findings.push(`unexpected phase after theatre continue: ${afterPhase}`);

// 2. Early first click after page load (first next-turn click < 450ms should not be dropped)
await setSave(load('report_31'));
await page.reload({ waitUntil: 'domcontentloaded' });
const tLoad = await page.evaluate(() => performance.now());
await cont();
await page.waitForSelector('.report-screen');
const tClick = await page.evaluate(() => performance.now());
await page.locator('[data-action="next-turn"]').click();
let earlyWorked = true;
try {
  await page.waitForFunction(() => !document.querySelector('.app-report'), null, { timeout: 500 });
} catch {
  earlyWorked = false;
  await page.locator('[data-action="next-turn"]').click();
  await page.waitForFunction(() => !document.querySelector('.app-report'), null, { timeout: 3000 });
}
out.debounce.earlyFirstClick = { tLoadMs: Math.round(tLoad), tClickMs: Math.round(tClick), earlyWorked, phaseAfter: await phase() };
if (!earlyWorked) findings.push('M4 regression: early first next-turn click dropped');

// 3. Malformed theatre saves rejected safely
const valid = load('mv_hidden_p1');
const validTri = load('tri_hist_p1');
const malformed = {
  empty_progress: { ...valid, operationProgress: {} },
  unknown_scene: { ...valid, theatreQueue: [{ ...valid.theatreQueue[0], sceneId: 'does_not_exist' }] },
  wrong_phase_index: { ...valid, theatreQueue: [{ ...valid.theatreQueue[0], phaseIndex: 1 }] },
  empty_queue: { ...valid, theatreQueue: [] },
  progress_other_op: { ...validTri, operationProgress: { op_mar_verde: valid.operationProgress.op_mar_verde } },
  missing_phase0_and_wrong_op: { ...valid, theatreQueue: [{ opId: 'op_unknown', sceneId: 'x', phaseIndex: 0 }] },
};
for (const [name, save] of Object.entries(malformed)) {
  await setSave(save);
  await page.waitForTimeout(120);
  const state = await page.evaluate(() => ({
    startVisible: Boolean(document.querySelector('.start-screen')),
    appVisible: Boolean(document.querySelector('.app')),
    notice: document.querySelector('.start-notice')?.textContent?.trim() ?? null,
    continueButton: [...document.querySelectorAll('.start-actions button')].some((b) => /Continuar|Continue/.test(b.textContent)),
    h1: document.querySelector('main h1')?.textContent?.trim() ?? null,
    themeClass: document.querySelector('.app')?.className ?? null,
  }));
  out.malformed[name] = state;
  if (!state.startVisible || state.appVisible || !state.notice || state.continueButton) findings.push(`malformed ${name} not rejected cleanly: ${JSON.stringify(state)}`);
}
await page.screenshot({ path: `${SHOTS}/p3-flow-malformed-start.png` });
// Recovery from malformed state: load valid save and continue
await setSave(load('mv_hidden_p1'));
await cont();
await page.waitForSelector('.theatre-screen');
out.malformed.recovery = { phase: await phase(), h1: await page.locator('.theatre-screen h1').innerText() };
if (out.malformed.recovery.phase !== 'theatre') findings.push('recovery after malformed save failed');

// 4. Reload during theatre works
await setSave(load('mv_hidden_p1'));
await cont();
await page.waitForSelector('.theatre-screen');
const beforeReload = {
  h1: await page.locator('.theatre-screen h1').innerText(),
  eyebrow: await page.locator('.theatre-screen .section-eyebrow').innerText(),
  blocksVisible: await page.locator('.theatre-scene-blocks .narrator-block, .theatre-scene-blocks .speech-row, .theatre-scene-blocks .doc-block').count(),
};
// advance one beat to check transient progress (L5)
if (await page.locator('[data-action="theatre-next-beat"]').count()) await page.click('[data-action="theatre-next-beat"]');
await page.waitForTimeout(60);
const beforeReloadAfterBeat = await page.locator('.theatre-scene-blocks .narrator-block, .theatre-scene-blocks .speech-row, .theatre-scene-blocks .doc-block').count();
await page.reload({ waitUntil: 'domcontentloaded' });
const startAfterReload = {
  hasContinue: (await page.locator('.start-actions button').filter({ hasText: 'Continuar' }).count()) > 0,
  notice: await page.locator('.start-notice').count(),
};
if (startAfterReload.hasContinue) await cont();
await page.waitForSelector('.theatre-screen');
const afterReload = {
  h1: await page.locator('.theatre-screen h1').innerText(),
  eyebrow: await page.locator('.theatre-screen .section-eyebrow').innerText(),
  blocksVisible: await page.locator('.theatre-scene-blocks .narrator-block, .theatre-scene-blocks .speech-row, .theatre-scene-blocks .doc-block').count(),
};
await page.click('[data-action="skip-theatre"]');
await page.waitForSelector('[data-testid="theatre-verification"]');
const afterReloadExposure = await page.locator('[data-testid="theatre-exposure"]').innerText();
out.reload = { beforeReload, beforeReloadAfterBeat, startAfterReload, afterReload, afterReloadExposure };
if (afterReload.h1 !== beforeReload.h1 || afterReload.eyebrow !== beforeReload.eyebrow) findings.push('reload during theatre changed cue');
if (!afterReloadExposure.includes('Cobertura mantida')) findings.push('reload during theatre lost hidden exposure state');

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-p3/logs/ui-flow-report.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
