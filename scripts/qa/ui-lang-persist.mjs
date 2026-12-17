import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4180/';
const SAVES = '/tmp/opencode/qa-saves';
const SHOTS = '/tmp/opencode/qa-shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const S_EN = { ...S_PT, lang: 'en' };
const out = { en: {}, persist: {}, corrupt: {}, errors: [], consoleErrors };

const load = (save, settings) => JSON.parse(readFileSync(`${SAVES}/${save}.json`, 'utf8'));
async function boot(saveObj, settings) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save: saveObj, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
async function cont() {
  await page.locator('.start-actions button').filter({ hasText: /Continuar|Continue/ }).click();
}
const T = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim()), sel);

// ---------------- EN AUDIT ----------------
// 1. Start + prologue + prologue scene in EN (fresh)
await boot(null, S_EN);
out.en.start = await page.evaluate(() => ({
  lang: document.documentElement.lang,
  buttons: [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim()),
  title: document.querySelector('.start-title')?.textContent?.trim(),
  tagline: document.querySelector('.start-tagline')?.textContent?.trim(),
}));
await page.locator('.start-actions button').first().click();
await page.waitForSelector('.prologue-screen');
out.en.prologue = await page.evaluate(() => ({
  title: document.querySelector('.letter-title')?.textContent,
  button: document.querySelector('.letter-actions button')?.textContent,
  p1: document.querySelector('.letter-body p')?.textContent?.slice(0, 120),
}));
await page.locator('.letter-actions button').click();
await page.waitForSelector('.scene-card');
out.en.prologueScene = await page.evaluate(() => ({
  title: document.querySelector('.scene-title')?.textContent,
  eyebrow: document.querySelector('.scene-eyebrow')?.textContent,
  date: document.querySelector('.scene-date')?.textContent,
  firstBeat: document.querySelector('.narrator-block')?.textContent?.slice(0, 140),
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
  topbarButtons: [...document.querySelectorAll('.topbar-actions button')].map((b) => b.textContent.trim()),
  topbarChapter: document.querySelector('.topbar-chapter')?.textContent,
}));
// advance beats to choices in prologue scene (translated)
let guard = 0;
while (guard++ < 30) {
  if (await page.locator('[data-action="next-beat"]').count()) { await page.locator('[data-action="next-beat"]').click(); continue; }
  if (await page.locator('.choice-btn').count()) break;
  await page.waitForTimeout(20);
}
out.en.prologueSceneChoices = await T('.choice-btn .choice-label');
await page.locator('.choice-btn[data-choice="silencio"]').click();
await page.waitForSelector('[data-action="interlude-continue"]');
out.en.prologueInterlude = await page.evaluate(() => ({
  days: document.querySelector('.interlude-days')?.textContent,
  name: document.querySelector('.speech-speaker')?.textContent,
  line: document.querySelector('.interlude-line')?.textContent?.slice(0, 120),
  button: document.querySelector('[data-action="interlude-continue"]')?.textContent,
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
}));
await page.locator('[data-action="interlude-continue"]').click();
await page.waitForSelector('[data-action="continue"]');
out.en.prologueOutcome = await page.evaluate(() => ({
  kicker: document.querySelector('.outcome-kicker')?.textContent,
  text: document.querySelector('.outcome-text')?.textContent?.slice(0, 140),
  button: document.querySelector('[data-action="continue"]')?.textContent,
}));
await page.locator('[data-action="continue"]').click();
await page.waitForSelector('.briefing-screen');

// 2. Briefing t0 in EN
out.en.briefing0 = await page.evaluate(() => ({
  h1: document.querySelector('h1.section-title')?.textContent,
  eyebrow: document.querySelector('.section-eyebrow')?.textContent,
  sub: document.querySelector('.section-sub')?.textContent,
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
  masthead: document.querySelector('.newspaper-masthead')?.textContent,
  lead: document.querySelector('.newspaper-lead')?.textContent,
  agendaTitle: document.querySelector('.agenda-card .panel-title')?.textContent,
  agendaItem: document.querySelector('.agenda-list li')?.textContent,
  memoRole: document.querySelector('.memo-subject')?.textContent,
  stamp: document.querySelector('.stamp')?.textContent,
  situationCaption: document.querySelector('.situation-caption')?.textContent,
  climate: document.querySelector('.situation-note')?.textContent,
  sentimentTitle: document.querySelector('.sentiments-card .panel-title')?.textContent,
  sentimentNote: document.querySelector('.sentiments-card .situation-caption')?.textContent,
  privateSub: document.querySelector('.private-sub')?.textContent,
  privateNotes: [...document.querySelectorAll('.private-note')].map((p) => p.textContent.slice(0, 90)),
  bondLevel: document.querySelector('.bond-level')?.textContent,
  bondNote: document.querySelector('.bond-note')?.textContent?.slice(0, 90),
  cta: document.querySelector('.briefing-cta button')?.textContent,
  newspaperTop: document.querySelector('.newspaper-top')?.textContent,
  newspaperFoot: document.querySelector('.newspaper-foot')?.textContent,
}));
await page.screenshot({ path: `${SHOTS}/en-briefing-t0.png` });

// 3. WarRoom t1 in EN (injected)
await boot(load('warroom_t1', S_EN), S_EN);
await cont();
await page.waitForSelector('.warroom-screen');
out.en.warroom = await page.evaluate(() => {
  const q = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim());
  return {
    h1: document.querySelector('h1.section-title')?.textContent,
    eyebrow: document.querySelector('.section-eyebrow')?.textContent,
    sub: document.querySelector('.section-sub')?.textContent,
    enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
    panelTitles: q('.panel-title'),
    leads: q('.panel-lead').map((x) => x.slice(0, 90)),
    requestTitles: q('.request-title'),
    requestRole: q('.request-role'),
    requestTags: q('.request-ask-tag'),
    optionSample: q('.request-option').slice(0, 2),
    warnLine: document.querySelector('.warroom-actions .warn-line')?.textContent,
    budgetDts: q('.budget-list dt'),
    angolaStats: q('.theatre-stats span'),
    contingenteTitle: document.querySelector('.contingente-info h3')?.textContent,
    contingenteP: document.querySelector('.contingente-info p')?.textContent,
    subheads: q('.subhead'),
    doctrineNames: q('.mix-name'),
    doctrineHints: q('.mix-hint').slice(0, 2),
    fitLine: document.querySelector('.fit-line')?.textContent,
    opNames: q('.op-head strong'),
    opNotes: q('.op-note'),
    opReqs: q('.op-req'),
    panelFoot: document.querySelector('.panel-foot')?.textContent,
    resolve: document.querySelector('[data-action="resolve"]')?.textContent,
  };
});
await page.screenshot({ path: `${SHOTS}/en-warroom-t1.png` });

// 4. Report t11 in EN (injected)
await boot(load('report_11', S_EN), S_EN);
await cont();
await page.waitForSelector('.report-screen');
out.en.report = await page.evaluate(() => {
  const q = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim());
  return {
    h1: document.querySelector('h1.section-title')?.textContent,
    eyebrow: document.querySelector('.section-eyebrow')?.textContent,
    sub: document.querySelector('.section-sub')?.textContent,
    enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
    panelTitles: q('.panel-title'),
    subheads: q('.subhead'),
    warStats: q('.war-stats span'),
    costLabels: q('.cost-grid span'),
    costTotal: document.querySelector('.cost-total')?.textContent?.slice(0, 80),
    indicatorLabels: q('.ind-label'),
    narrative1: document.querySelector('.report-narrative p')?.textContent?.slice(0, 100),
    nextLabel: document.querySelector('[data-action="next-turn"]')?.textContent,
  };
});

// 5. PREC in EN: briefing 31 -> scene -> PrecCouncil -> report
await boot(load('briefing_31', S_EN), S_EN);
await cont();
await page.waitForSelector('.briefing-screen');
out.en.precBriefing = await page.evaluate(() => ({
  h1: document.querySelector('h1.section-title')?.textContent,
  eyebrow: document.querySelector('.section-eyebrow')?.textContent,
  sub: document.querySelector('.section-sub')?.textContent,
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
  masthead: document.querySelector('.newspaper-masthead')?.textContent,
  lead: document.querySelector('.newspaper-lead')?.textContent,
  agendaTitle: document.querySelector('.agenda-card .panel-title')?.textContent,
  agendaItems: [...document.querySelectorAll('.agenda-list li')].map((x) => x.textContent),
  sentimentTitle: document.querySelector('.sentiments-card .panel-title')?.textContent,
  sentimentNote: document.querySelector('.sentiments-card .situation-caption')?.textContent,
  sentimentNames: [...document.querySelectorAll('.sentiment-name')].map((x) => x.textContent),
  cards: [...document.querySelectorAll('.situation-card')].length,
  cta: document.querySelector('.briefing-cta button')?.textContent,
}));
await page.locator('.briefing-cta button').click();
let precCtaIgnored = false;
try { await page.waitForSelector('.scene-card', { timeout: 1000 }); } catch { precCtaIgnored = true; await page.waitForTimeout(500); await page.locator('.briefing-cta button').click(); await page.waitForSelector('.scene-card'); }
out.precCtaFirstIgnored = precCtaIgnored;
out.en.precScene = await page.evaluate(() => ({
  title: document.querySelector('.scene-title')?.textContent,
  date: document.querySelector('.scene-date')?.textContent,
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
}));
// Play p31_onze_marco -> moderar_11_marco
const playScene = async (pick) => {
  await page.waitForTimeout(80);
  let g = 0;
  while (g++ < 50) {
    if (await page.locator('[data-action="next-beat"]').count()) { await page.locator('[data-action="next-beat"]').click(); await page.waitForTimeout(20); continue; }
    if (await page.locator('.choice-btn').count()) {
      await page.waitForTimeout(70);
      if ((await page.locator('.choice-btn').count()) > 0 && (await page.locator('[data-action="next-beat"]').count()) === 0) break;
    }
    await page.waitForTimeout(20);
  }
  await page.locator(`.choice-btn[data-choice="${pick}"]`).click();
  await page.waitForSelector('[data-action="interlude-continue"]');
  await page.locator('[data-action="interlude-continue"]').click();
  await page.waitForSelector('[data-action="continue"]');
  await page.locator('[data-action="continue"]').click();
};
await playScene('moderar_11_marco');
await page.waitForFunction(() => document.querySelector('.scene-title')?.textContent?.includes('Pacto'), null, { timeout: 5000 });
await playScene('pacto_eleicoes');
await page.waitForSelector('.prec-room');
out.en.precCouncil = await page.evaluate(() => {
  const q = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim());
  return {
    h1: document.querySelector('h1.section-title')?.textContent,
    eyebrow: document.querySelector('.section-eyebrow')?.textContent,
    sub: document.querySelector('.section-sub')?.textContent,
    enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
    panelTitles: q('.panel-title'),
    requestTitles: q('.request-title'),
    requestRoles: q('.request-role'),
    requestTags: q('.request-ask-tag'),
    optionSample: q('.request-option').slice(0, 2),
    warnLine: document.querySelector('.warroom-actions .warn-line')?.textContent,
    sentimentNames: q('.prec-room .sentiment-name'),
    sentimentBands: q('.prec-room .sentiment-band'),
    resolve: document.querySelector('[data-action="resolve"]')?.textContent,
  };
});
await page.screenshot({ path: `${SHOTS}/en-prec-council.png` });
// Answer both requests by clicking first option
for (const card of await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')))) {
  await page.locator(`[data-request="${card}"]`).first().click();
}
await page.locator('[data-action="resolve"]').click();
await page.waitForSelector('.report-screen');
out.en.precReport = await page.evaluate(() => {
  const q = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim());
  return {
    h1: document.querySelector('h1.section-title')?.textContent,
    eyebrow: document.querySelector('.section-eyebrow')?.textContent,
    sub: document.querySelector('.section-sub')?.textContent,
    enNote: document.querySelector('[data-testid="en-note"]')?.textContent ?? null,
    panelTitles: q('.panel-title'),
    indicatorLabels: q('.ind-label'),
    nextLabel: document.querySelector('[data-action="next-turn"]')?.textContent,
    narrative1: document.querySelector('.report-narrative p')?.textContent?.slice(0, 100),
  };
});

// ---------------- PERSISTENCE (PT) ----------------
async function saveInfo() {
  return page.evaluate(() => {
    const raw = localStorage.getItem('guerra-colonial-save-v1');
    if (!raw) return null;
    const s = JSON.parse(raw);
    return { phase: s.phase, turn: s.turn, chosenChoiceId: s.chosenChoiceId, sceneIndex: s.sceneIndex, played: s.playedScenes?.length, endingId: s.endingId, flags: s.flags?.psicoSanzalas ?? null };
  });
}
const P = out.persist;
await boot(null, S_PT);
await page.locator('.start-actions button').first().click();
await page.waitForSelector('.prologue-screen');
P.prologueBeforeReload = await saveInfo();
await page.reload({ waitUntil: 'domcontentloaded' });
P.startButtonsAfterReloadPrologue = await T('.start-actions button');
await cont();
await page.waitForSelector('.prologue-screen');
P.resumedPrologueTitle = await page.evaluate(() => document.querySelector('.letter-title')?.textContent);
await page.locator('.letter-actions button').click();
await page.waitForSelector('.scene-card');
await page.locator('[data-action="next-beat"]').click();
await page.locator('[data-action="next-beat"]').click();
P.beatsBeforeReload = await page.locator('.beat').count();
await page.reload({ waitUntil: 'domcontentloaded' });
await cont();
await page.waitForSelector('.scene-card');
P.sceneAfterReload = await page.evaluate(() => ({
  title: document.querySelector('.scene-title')?.textContent,
  beats: document.querySelectorAll('.beat').length,
  nextBeat: document.querySelectorAll('[data-action="next-beat"]').length,
}));
// Progress to choice, choose, reload on interlude, reload on outcome
let g2 = 0;
while (g2++ < 30) {
  if (await page.locator('[data-action="next-beat"]').count()) { await page.locator('[data-action="next-beat"]').click(); continue; }
  if (await page.locator('.choice-btn').count()) break;
  await page.waitForTimeout(20);
}
await page.locator('.choice-btn[data-choice="silencio"]').click();
await page.waitForSelector('[data-action="interlude-continue"]');
P.interludeSave = await saveInfo();
await page.reload({ waitUntil: 'domcontentloaded' });
await cont();
await page.waitForSelector('.interlude-card');
P.resumedInterlude = await page.evaluate(() => ({ days: document.querySelector('.interlude-days')?.textContent, line: document.querySelector('.interlude-line')?.textContent?.slice(0, 60) }));
await page.locator('[data-action="interlude-continue"]').click();
await page.waitForSelector('[data-action="continue"]');
await page.reload({ waitUntil: 'domcontentloaded' });
await cont();
await page.waitForSelector('.interlude-card');
P.resumedAfterOutcomeShowsInterludeAgain = await page.evaluate(() => !!document.querySelector('.interlude-card'));
await page.locator('[data-action="interlude-continue"]').click();
await page.waitForSelector('[data-action="continue"]');
await page.locator('[data-action="continue"]').click();
await page.waitForSelector('.briefing-screen');
// Guardar toast
await page.getByRole('button', { name: 'Guardar' }).click();
await page.waitForSelector('.toast');
P.toast = await page.evaluate(() => document.querySelector('.toast')?.textContent);
P.afterGuardarSave = await saveInfo();

// Resume injected saves
for (const [file, selector] of [
  ['warroom_t1', '.warroom-screen'],
  ['briefing_12', '.briefing-screen'],
  ['report_30', '.report-screen'],
  ['warroom_prec_31', '.prec-room'],
  ['ending_prec_democracia1976', '.epilogue-screen'],
]) {
  await boot(load(file, S_PT), S_PT);
  await cont();
  await page.waitForSelector(selector);
  P[`resume_${file}`] = await page.evaluate(() => ({
    appClass: document.querySelector('.app')?.className,
    h1: document.querySelector('main h1')?.textContent,
    answered: document.querySelector('[data-testid="requests-answered"]')?.textContent ?? null,
    savePhase: JSON.parse(localStorage.getItem('guerra-colonial-save-v1')).phase,
  }));
}

// PREC autosave: from warroom_prec_31 -> answer -> resolve -> report -> next -> briefing 32 -> reload -> continue
await boot(load('warroom_prec_31', S_PT), S_PT);
await cont();
await page.waitForSelector('.prec-room');
for (const card of await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')))) {
  await page.locator(`[data-request="${card}"]`).first().click();
}
await page.locator('[data-action="resolve"]').click();
await page.waitForSelector('.report-screen');
P.precReportSave = await saveInfo();
await page.locator('[data-action="next-turn"]').click();
await page.waitForFunction(() => document.querySelector('.app')?.className.includes('briefing'), null, { timeout: 5000 });
P.precBriefing32 = await page.evaluate(() => ({ h1: document.querySelector('h1.section-title')?.textContent, cta: document.querySelector('.briefing-cta button')?.textContent, save: JSON.parse(localStorage.getItem('guerra-colonial-save-v1')).turn, phase: JSON.parse(localStorage.getItem('guerra-colonial-save-v1')).phase }));
await page.reload({ waitUntil: 'domcontentloaded' });
await cont();
await page.waitForSelector('.briefing-screen');
P.precBriefing32AfterReload = await page.evaluate(() => ({ h1: document.querySelector('h1.section-title')?.textContent, turn: JSON.parse(localStorage.getItem('guerra-colonial-save-v1')).turn }));

// Corrupt saves
for (const [label, raw] of [
  ['invalid-json', '{oops'],
  ['old-version', JSON.stringify({ ...load('briefing_12', S_PT), version: 2 })],
  ['missing-prec-sentiment', (() => { const s = load('briefing_31', S_PT); delete s.sentiments.comunistas; return JSON.stringify(s); })()],
]) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ raw, settings }) => { localStorage.clear(); localStorage.setItem('guerra-colonial-save-v1', raw); localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings)); }, { raw, settings: S_PT });
  await page.reload({ waitUntil: 'domcontentloaded' });
  out.corrupt[label] = await page.evaluate(() => ({
    buttons: [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim()),
    notice: document.querySelector('.start-notice')?.textContent?.trim() ?? null,
    saveRemoved: localStorage.getItem('guerra-colonial-save-v1') === null,
  }));
}

// Settings language switch persisted
await boot(null, S_PT);
await page.getByRole('button', { name: /Definições/ }).click();
await page.waitForSelector('[data-testid="settings-modal"]');
await page.locator('[data-testid="lang-en"]').click();
await page.locator('[data-testid="lang-en"]').click().catch(() => {});
await page.getByRole('button', { name: 'Close' }).click();
await page.reload({ waitUntil: 'domcontentloaded' });
P.langAfterReload = await page.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, buttons: [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim()) }));

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-ui-lang-persist-report.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
