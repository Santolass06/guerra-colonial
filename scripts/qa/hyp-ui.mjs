import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4182/';
const SAVES = '/tmp/opencode/hyp-saves';
const SHOTS = '/tmp/opencode/hyp-shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT', deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(8000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
const settingsPt = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };

async function bootSave(name) {
  const save = JSON.parse(readFileSync(`${SAVES}/${name}.json`, 'utf8'));
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings: settingsPt });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.start-actions');
  await page.getByRole('button', { name: /Continuar/i }).click();
}
async function phase() {
  return page.evaluate(() => {
    const app = document.querySelector('.app');
    if (!app) return 'start';
    const m = [...app.classList].find((c) => c.startsWith('app-'));
    return m ? m.slice(4) : 'unknown';
  });
}
const out = { endings: [], arrivals: [], critical: [], consoleErrors, errors: [] };
function check(cond, msg) { if (!cond) out.errors.push(msg); }

// 1. All 7 final endings
const ENDINGS = [
  ['ending_punho', 'O Punho Fechado'],
  ['ending_junta', 'A Junta Militar'],
  ['ending_democracia1976', 'A República dos Cravos'],
  ['ending_presidencialismo_spinolista', 'O Presidente-Soldado'],
  ['ending_ordem_conservadora', 'A Ordem Restaurada'],
  ['ending_republica_popular', 'A República Popular'],
  ['ending_guerra_civil', 'O País Dividido'],
];
for (const [file, expected] of ENDINGS) {
  await bootSave(file);
  await page.waitForSelector('.epilogue-screen');
  const data = await page.evaluate(() => ({
    title: document.querySelector('.epilogue-title')?.textContent?.trim(),
    kicker: document.querySelector('.epilogue-kicker')?.textContent?.trim(),
    paragraphs: [...document.querySelectorAll('.epilogue-body > p')].length,
    seedsHeading: document.querySelector('.epilogue-seeds h2')?.textContent?.trim(),
    seeds: [...document.querySelectorAll('.epilogue-seeds li')].map((li) => li.textContent.trim()),
    stateHeading: document.querySelector('.epilogue-state h2')?.textContent?.trim(),
    foot: document.querySelector('.epilogue-foot')?.textContent?.trim(),
    successor: document.querySelector('[data-testid="successor-name"]')?.textContent?.trim(),
    h1: document.querySelectorAll('h1').length,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/ui-${file}.png` });
  check(data.title === expected, `${file}: title "${data.title}" != "${expected}"`);
  check(data.overflow === false, `${file}: overflow`);
  out.endings.push({ file, expected, ...data });
  console.log(`ENDING ${file}: title="${data.title}" kicker="${data.kicker}" seeds=${data.seeds.length} heading="${data.seedsHeading}" state="${data.stateHeading}" foot="${data.foot}" successor="${data.successor}" overflow=${data.overflow}`);
}

// 2. Arrivals (3 PREC + punho/junta dark endings)
for (const [label, expectPhase, expectTitle] of [
  ['abril', 'briefing', 'abril — setembro de 1974'],
  ['acordo', 'briefing', 'abril — setembro de 1974'],
  ['democracia', 'briefing', 'abril — setembro de 1974'],
  ['punho', 'epilogue', 'O Punho Fechado'],
  ['junta', 'epilogue', 'A Junta Militar'],
]) {
  await bootSave(`report29_${label}`);
  await page.waitForSelector('.report-screen');
  const before = await page.evaluate(() => ({
    title: document.querySelector('main h1')?.textContent?.trim(),
    next: document.querySelector('[data-action="next-turn"]')?.textContent?.trim(),
    arrivalText: [...document.querySelectorAll('.report-narrative p')].slice(-1)[0]?.textContent?.trim(),
  }));
  await page.locator('[data-action="next-turn"]').click();
  let firstIgnored = false;
  try {
    await page.waitForFunction(() => !document.querySelector('.report-screen'), null, { timeout: 1400 });
  } catch {
    firstIgnored = true;
    await page.locator('[data-action="next-turn"]').click();
    await page.waitForFunction(() => !document.querySelector('.report-screen'), null, { timeout: 5000 });
  }
  const ph = await phase();
  const after = await page.evaluate(() => ({
    phaseText: [...(document.querySelector('.app')?.classList ?? [])].find((c) => c.startsWith('app-')),
    h1: document.querySelector('main h1')?.textContent?.trim(),
    sentimentRows: document.querySelectorAll('[data-sentiment]').length,
    angolaCards: document.querySelectorAll('.situation-card').length,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/ui-arrival-${label}.png` });
  check(ph === expectPhase, `arrival ${label}: phase ${ph} != ${expectPhase}`);
  check(after.h1 === expectTitle, `arrival ${label}: title "${after.h1}" != "${expectTitle}"`);
  out.arrivals.push({ label, before, firstIgnored, phase: ph, after });
  console.log(`ARRIVAL ${label}: before="${before.title}" next="${before.next}" firstIgnored=${firstIgnored} -> ${ph} h1="${after.h1}" precSentiments=${after.sentimentRows}`);
}

// 3. Critical contradictions in browser
async function reportThenEpilogue(file, label, reportIncludes, epilogueTitle, seedsIncludes = []) {
  await bootSave(file);
  await page.waitForSelector('.report-screen');
  const report = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim()).join(' '),
    warnings: [...document.querySelectorAll('.report-warnings p, .report-warnings li')].map((p) => p.textContent.trim()).join(' '),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/ui-${label}-report.png` });
  for (const s of reportIncludes) check(report.narrative.includes(s) || report.warnings.includes(s), `${label}: report missing "${s}"`);
  await page.locator('[data-action="next-turn"]').click();
  let firstIgnored = false;
  try {
    await page.waitForSelector('.epilogue-screen', { timeout: 1500 });
  } catch {
    firstIgnored = true;
    await page.locator('[data-action="next-turn"]').click();
    await page.waitForSelector('.epilogue-screen', { timeout: 5000 });
  }
  const ep = await page.evaluate(() => ({
    title: document.querySelector('.epilogue-title')?.textContent?.trim(),
    seeds: [...document.querySelectorAll('.epilogue-seeds li')].map((li) => li.textContent.trim()),
    paragraphs: [...document.querySelectorAll('.epilogue-body > p')].map((p) => p.textContent.trim()),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/ui-${label}-epilogue.png` });
  check(ep.title === epilogueTitle, `${label}: epilogue title "${ep.title}" != "${epilogueTitle}"`);
  for (const s of seedsIncludes) check(ep.seeds.some((x) => x.includes(s)), `${label}: epilogue seeds missing "${s}"`);
  out.critical.push({ label, kind: 'report->epilogue', report, firstIgnored, epilogue: { title: ep.title, seeds: ep.seeds } });
  console.log(`CRIT ${label}: report has all=${reportIncludes.every((s) => report.narrative.includes(s) || report.warnings.includes(s))} -> epilogue="${ep.title}" seeds=${JSON.stringify(ep.seeds.slice(3, 6))}`);
}
await reportThenEpilogue('crit_report34_tutela', 'tutela-democracy', ['tutela', 'fachada'], 'A República dos Cravos');
await reportThenEpilogue('crit_report34_conflict_compromisso_revisao', 'dup-const-compromisso-revisao', ['texto de compromisso'], 'A Ordem Restaurada');
await reportThenEpilogue('crit_report34_autogestao', 'autogestao-democracy', ['compromisso', 'eleições verdadeiras'], 'A República dos Cravos');
await reportThenEpilogue('crit_report34_unidade', 'unidade-civilwar', ['compromisso', 'eleições verdadeiras'], 'O País Dividido');
await reportThenEpilogue('crit_report34_poder_popular', 'poderpopular-elections', ['PS venceu', 'eleições verdadeiras'], 'A República Popular');
// Optional direct epilogue-save checks for coroa seeds not needed.

// 4. Report-25 contradictions (Mar Verde hidden, Nó Górdio sucesso)
for (const [file, label, mustNarrative, mustWarning, mustNotWarning] of [
  ['crit_report25_marverde_hidden', 'marverde-hidden', ['exposta e condenada', 'cobertura aguentou-se'], [], ['Mar Verde libertou 26 prisioneiros, mas']],
  ['crit_report25_nogordio_sucesso', 'nogordio-sucesso', ['bases ocupadas'], ['estavam abandonadas'], []],
]) {
  await bootSave(file);
  await page.waitForSelector('.report-screen');
  const data = await page.evaluate(() => ({
    narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim()).join(' '),
    warnings: [...document.querySelectorAll('.report-warnings p, .report-warnings li')].map((p) => p.textContent.trim()).join(' '),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/ui-${label}-report.png` });
  for (const s of mustNarrative) check(data.narrative.includes(s), `${label}: narrative missing "${s}"`);
  for (const s of mustWarning) check(data.warnings.includes(s), `${label}: warnings missing "${s}"`);
  for (const s of mustNotWarning) check(!data.warnings.includes(s), `${label}: unexpected warning "${s}"`);
  out.critical.push({ label, kind: 'report25', narrative: data.narrative, warnings: data.warnings });
  console.log(`CRIT ${label}: narrativeHasAll=${mustNarrative.every((s) => data.narrative.includes(s))} warningsHasAll=${mustWarning.every((s) => data.warnings.includes(s))} warnings=${JSON.stringify(data.warnings.slice(0, 500))}`);
}

// 5. Scene 32 after elections postponed at t31
{
  await bootSave('crit_scene32_eleicoes_adiadas');
  await page.waitForSelector('.scene-screen');
  let guard = 0;
  while (guard++ < 12 && (await page.locator('.choice-btn').count()) === 0) {
    const beat = page.locator('[data-action="next-beat"]');
    if (await beat.count()) await beat.click(); else break;
  }
  const data = await page.evaluate(() => ({
    title: document.querySelector('.scene-title')?.textContent?.trim(),
    text: document.querySelector('.scene-screen')?.innerText ?? '',
    flagAdiadas: JSON.parse(localStorage.getItem('guerra-colonial-save-v1') ?? '{}').flags?.precEleicoesAdiadas === true,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/ui-eleicoes-adiadas-scene32.png` });
  check(data.flagAdiadas, 'scene32: precEleicoesAdiadas flag not true in save');
  check(data.text.includes('91,7%'), 'scene32: missing 91,7% election narration');
  out.critical.push({ label: 'eleicoes-adiadas-scene32', kind: 'scene32', title: data.title, textSlice: data.text.slice(0, 700), flagAdiadas: data.flagAdiadas });
  console.log(`CRIT eleicoes-adiadas-scene32: title="${data.title}" flagAdiadas=${data.flagAdiadas} has91_7=${data.text.includes('91,7%')} hasPS=${data.text.includes('PS')}`);
}

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/hyp-logs/ui-report.json', JSON.stringify(out, null, 2));
console.log('\nERRORS:', JSON.stringify(out.errors));
console.log('CONSOLE ERRORS:', JSON.stringify(consoleErrors));
await browser.close();
