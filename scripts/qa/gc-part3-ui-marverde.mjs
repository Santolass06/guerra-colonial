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
const out = { screens: {}, consoleErrors, findings: [] };

async function boot(saveName) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save: load(saveName), settings: S_PT });
  await page.reload({ waitUntil: 'domcontentloaded' });
  if (await page.locator('.start-actions button').filter({ hasText: 'Continuar' }).count()) {
    await page.locator('.start-actions button').filter({ hasText: 'Continuar' }).click();
  }
  await page.waitForFunction(() => Boolean(document.querySelector('.app')), null, { timeout: 4000 });
}
async function phase() {
  return page.evaluate(() => {
    const app = document.querySelector('.app');
    if (!app) return 'start';
    return [...app.classList].find((c) => c.startsWith('app-'))?.slice(4) ?? 'unknown';
  });
}
async function shot(name) { await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false }); }
const BANNED = /\b(?:expost[ao]s?|expus|condena[çc][ãa]o|condenad[ao]s?|condenam|resolu[çc][ãa]o\s*290|\bOUA\b|\bONU\b)\b/gi;
function scan(label, text) {
  const hits = [];
  const rx = new RegExp(BANNED.source, 'gi');
  let m;
  while ((m = rx.exec(text))) {
    const around = text.slice(Math.max(0, m.index - 50), Math.min(text.length, m.index + m[0].length + 50)).replace(/\s+/g, ' ');
    if (/\b(?:n[ãa]o h[áa]|sem|nem|nunca|n[ãa]o reclama|n[ãa]o obt[ée]m|n[ãa]o confirma)\b/i.test(around) && !/condena[çc][ãa]o|exposta/i.test(m[0])) continue;
    hits.push(`${label}: …${around}…`);
  }
  return hits;
}
async function skipTheatre() {
  await page.waitForSelector('.theatre-screen');
  const beforeSkip = await page.locator('.theatre-screen').innerText();
  await page.locator('[data-action="skip-theatre"]').click();
  await page.waitForSelector('[data-testid="theatre-verification"]');
  const afterSkip = await page.locator('.theatre-screen').innerText();
  return { beforeSkip, afterSkip };
}
async function reportScreen(saveName, label, shotName) {
  await boot(saveName);
  if ((await phase()) !== 'report') throw new Error(`${label}: phase ${await phase()}`);
  const text = await page.locator('.report-screen').innerText();
  if (shotName) await shot(shotName);
  out.screens[label] = { phase: 'report', text: text.slice(0, 9000), banned: scan(label, text) };
  return text;
}
async function theatreScreen(saveName, label, shotPrefix, { skip = true } = {}) {
  await boot(saveName);
  if ((await phase()) !== 'theatre') throw new Error(`${label}: phase ${await phase()}`);
  let before = '';
  let after = '';
  let verification = null;
  let exposure = null;
  if (skip) {
    const r = await skipTheatre();
    before = r.beforeSkip; after = r.afterSkip;
    verification = await page.locator('[data-testid="theatre-verification"]').innerText();
    exposure = await page.locator('[data-testid="theatre-exposure"]').count() ? await page.locator('[data-testid="theatre-exposure"]').innerText() : null;
  } else {
    before = await page.locator('.theatre-screen').innerText();
    await shot(shotPrefix);
    return { before, after: null, verification: null, exposure: null };
  }
  await shot(shotPrefix);
  const text = await page.locator('.theatre-screen').innerText();
  out.screens[label] = {
    h1: await page.locator('.theatre-screen h1').innerText(),
    eyebrow: await page.locator('.theatre-screen .section-eyebrow').innerText(),
    before: before.slice(0, 6000), after: after.slice(0, 12000), verification: verification?.slice(0, 6000), exposure,
    altBadge: await page.locator('[data-testid="alternate-history"]').count() > 0,
    progressLine: await page.locator('[data-testid="theatre-progress-line"]').innerText(),
    outcome: await page.locator('.theatre-outcome').innerText(),
    banned: scan(label, text).filter((h) => !/Representação de Portugal na ONU/.test(h)),
  };
  return text;
}

// Hidden sucesso
const hiddenReport = await reportScreen('mv_hidden_report', 'mv_hidden_report25', 'p3-mv-hidden-report25');
const hiddenP1 = await theatreScreen('mv_hidden_p1', 'mv_hidden_p1', 'p3-mv-hidden-p1');
await boot('mv_hidden_briefing');
const hiddenBrief = await page.locator('.briefing-screen').innerText();
const hiddenCard = await page.locator('[data-testid="theatre-card"]').innerText();
await shot('p3-mv-hidden-briefing26');
out.screens.mv_hidden_briefing26 = { card: hiddenCard, banned: scan('mv_hidden_briefing26', hiddenCard) };
const hiddenP2 = await theatreScreen('mv_hidden_p2', 'mv_hidden_p2', 'p3-mv-hidden-p2');
await boot('mv_hidden_epilogue');
const hiddenEpi = await page.locator('.epilogue-screen').innerText();
await shot('p3-mv-hidden-epilogue');
out.screens.mv_hidden_epilogue = { title: await page.locator('.epilogue-screen h1').innerText().catch(() => null), seeds: await page.locator('.epilogue-seeds').innerText(), banned: scan('mv_hidden_epilogue', hiddenEpi), hasHiddenSeed: hiddenEpi.includes('cobertura aguentou-se'), textTail: hiddenEpi.slice(-1200) };
await boot('mv_hidden_epilogue_legacy');
const hiddenLegacyEpi = await page.locator('.epilogue-screen').innerText();
const hiddenLegacySeeds = await page.locator('.epilogue-seeds').innerText();
await shot('p3-mv-hidden-epilogue-legacy');
out.screens.mv_hidden_epilogue_legacy = { title: await page.locator('.epilogue-screen h1').innerText(), seeds: hiddenLegacySeeds, banned: scan('mv_hidden_epilogue_legacy', hiddenLegacySeeds), text: hiddenLegacySeeds };
await boot('mv_hist_epilogue_legacy');
const histLegacySeeds = await page.locator('.epilogue-seeds').innerText();
out.screens.mv_hist_epilogue_legacy = { title: await page.locator('.epilogue-screen h1').innerText(), seeds: histLegacySeeds, text: histLegacySeeds };

// Hidden vs exposed flags from saves
const hiddenSave = load('mv_hidden_p1');
out.hiddenFlags = { exposed: hiddenSave.operationProgress.op_mar_verde.exposed, grade: hiddenSave.operationProgress.op_mar_verde.grade, flags: Object.keys(hiddenSave.flags).filter((k) => k.startsWith('marVerde')) };

// Historical exposed plan
const histReport = await reportScreen('mv_hist_report', 'mv_hist_report25', 'p3-mv-hist-report25');
const histP1 = await theatreScreen('mv_hist_p1', 'mv_hist_p1', 'p3-mv-hist-p1');
await boot('mv_hist_briefing');
const histBrief = await page.locator('.briefing-screen').innerText();
const histCard = await page.locator('[data-testid="theatre-card"]').innerText();
out.screens.mv_hist_briefing26 = { card: histCard, banned: scan('mv_hist_briefing26', histCard) };
const histP2 = await theatreScreen('mv_hist_p2', 'mv_hist_p2', 'p3-mv-hist-p2');
await boot('mv_hist_epilogue');
const histEpi = await page.locator('.epilogue-screen').innerText();
out.screens.mv_hist_epilogue = { title: await page.locator('.epilogue-screen h1').innerText(), seeds: await page.locator('.epilogue-seeds').innerText(), hasExposedSeed: histEpi.includes('OUA e a ONU a condenar Portugal'), textTail: histEpi.slice(-1000) };

// Excepcional exposed and hidden
const excReport = await reportScreen('mv_exc_report', 'mv_exc_report25', 'p3-mv-exc-report25');
const excP1 = await theatreScreen('mv_exc_p1', 'mv_exc_p1', 'p3-mv-exc-p1');
const excHiddenReport = await reportScreen('mv_exc_hidden_report', 'mv_exc_hidden_report25', 'p3-mv-exc-hidden-report25');
const excHiddenP1 = await theatreScreen('mv_exc_hidden_p1', 'mv_exc_hidden_p1', 'p3-mv-exc-hidden-p1');
const excHiddenP2 = await theatreScreen('mv_exc_hidden_p2', 'mv_exc_hidden_p2', 'p3-mv-exc-hidden-p2');

// Falha
const failReport = await reportScreen('mv_fail_report', 'mv_fail_report25', 'p3-mv-fail-report25');
const failP1 = await theatreScreen('mv_fail_p1', 'mv_fail_p1', 'p3-mv-fail-p1');

// Exposed same hidden plan
const expReport = await reportScreen('mv_exp_report', 'mv_exp_report25', null);

// Checks
const findings = out.findings;
const reportHas = (label, text, needle) => { if (!text.includes(needle)) findings.push(`${label} missing "${needle}"`); };
const reportLacks = (label, text, needle) => { if (text.includes(needle)) findings.push(`${label} unexpectedly contains "${needle}"`); };
reportHas('hidden report', hiddenReport, 'Comunicado oficial');
reportLacks('hidden report', hiddenReport, 'exposta');
reportLacks('hidden report', hiddenReport, 'Resolução 290');
reportLacks('hidden report', hiddenReport, 'OUA');
if (out.screens.mv_hidden_report25.banned.length) findings.push(`hidden report banned hits: ${out.screens.mv_hidden_report25.banned.join(' | ')}`);
if (out.screens.mv_hidden_p1.banned.length) findings.push(`hidden p1 banned hits: ${out.screens.mv_hidden_p1.banned.join(' | ')}`);
if (out.screens.mv_hidden_p2.banned.length) findings.push(`hidden p2 banned hits: ${out.screens.mv_hidden_p2.banned.join(' | ')}`);
if (out.screens.mv_hidden_briefing26.banned.length) findings.push(`hidden briefing banned hits: ${out.screens.mv_hidden_briefing26.banned.join(' | ')}`);
if (out.screens.mv_hidden_epilogue_legacy.banned.length) findings.push(`hidden legacy epilogue banned hits: ${out.screens.mv_hidden_epilogue_legacy.banned.join(' | ')}`);
reportHas('hidden p1 verification', out.screens.mv_hidden_p1.verification, 'Cobertura mantida');
reportHas('hidden p1 exposure', out.screens.mv_hidden_p1.exposure, 'Cobertura mantida');
reportHas('hidden briefing card', hiddenCard, 'Cobertura mantida');
reportHas('hidden briefing card', hiddenCard, 'progresso verificado'.toLowerCase()) || hiddenCard.includes('Progresso verificado') || hiddenCard.includes('cobertura aguentou-se');
if (!out.screens.mv_hidden_epilogue_legacy.seeds.includes('cobertura aguentou-se')) findings.push('hidden legacy epilogue missing hidden seed');
reportHas('hist report', histReport, 'exposta');
reportHas('hist p1 verification', out.screens.mv_hist_p1.verification, 'Operação exposta');
reportHas('hist briefing card', histCard, 'Operação exposta');
reportHas('hist p2', histP2, 'Resolução 290');
if (!out.screens.mv_hist_epilogue_legacy.seeds.includes('OUA e a ONU a condenar Portugal')) findings.push('hist legacy epilogue missing exposed seed');
if (!/derrubou Sékou Touré/.test(excReport) || /sobreviveu/.test(excReport)) findings.push('excepcional exposed report warning wrong');
if (!/derrubou Sékou Touré/.test(excHiddenReport) || /sobreviveu/.test(excHiddenReport)) findings.push('excepcional hidden report warning wrong');
if (!/não são libertados/.test(failReport) || /libertou 26 prisioneiros|são libertados e a sede/.test(failReport)) findings.push('falha report wrong');
// debug: check fail theatre text for 26 freed claim
out.failTheatreHas26Freed = /vinte e seis prisioneiros libertados/i.test(out.screens.mv_fail_p1.after ?? '');
out.failTheatreSceneBlocksText = out.screens.mv_fail_p1.after ?? '';
out.excTheatreHasHistoricalClaims = {
  exposed: /Sékou Touré não está onde os atacantes o procuram/i.test(out.screens.mv_exc_p1.after ?? ''),
  hidden: /Sékou Touré não está onde os atacantes o procuram/i.test(out.screens.mv_exc_hidden_p1.after ?? ''),
  hiddenEco: /regime de Sékou Touré acusa Portugal/i.test(out.screens.mv_exc_hidden_p2.after ?? ''),
  exposedEco: /regime de Sékou Touré acusa Portugal/i.test(out.screens.mv_exc_p2?.after ?? ''),
};

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-p3/logs/ui-marverde-report.json', JSON.stringify(out, null, 2));
console.log('screens:', Object.keys(out.screens));
for (const [k, v] of Object.entries(out.screens)) {
  if (v.banned && v.banned.length) console.log('BANNED', k, v.banned);
}
console.log('findings:', findings);
console.log('failTheatreHas26Freed:', out.failTheatreHas26Freed, 'excTheatreHasHistoricalClaims:', out.excTheatreHasHistoricalClaims);
console.log('consoleErrors:', consoleErrors);
await browser.close();
