import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4181/';
const SAVES = '/tmp/opencode/qa-saves';
const OUTDIR = '/tmp/opencode/qa-r2/logs';
const SHOTS = '/tmp/opencode/qa-r2/shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const load = (name) => JSON.parse(readFileSync(`${SAVES}/${name}.json`, 'utf8'));
const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const S_EN = { ...S_PT, lang: 'en' };
const S_MOBILE = { fontScale: 1.32, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
const out = { consoleErrors, tridente: {}, marVerde: {}, blockedUx: {}, malformed: {}, migration: {}, overflow: [], errors: [] };
const err = (m) => out.errors.push(m);

async function boot(save, settings = S_PT) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
async function cont() {
  await page.locator('.start-actions button').filter({ hasText: /Continuar|Continue/ }).click();
}
async function waitPhase(name, timeout = 6000) {
  await page.waitForFunction((n) => {
    const app = document.querySelector('.app');
    return app && app.classList.contains(`app-${n}`);
  }, name, { timeout });
}
async function saveInfo() {
  return page.evaluate(() => {
    const raw = localStorage.getItem('guerra-colonial-save-v1');
    if (!raw) return null;
    const s = JSON.parse(raw);
    return { phase: s.phase, turn: s.turn, flags: s.flags, reservas: s.reservas, secretFunds: s.secretFunds, theatreQueue: s.theatreQueue, operationProgress: s.operationProgress, lastOrders: s.lastOrders };
  });
}
async function shot(name, fullPage = false) {
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage });
}
async function checkOverflow(label) {
  const res = await page.evaluate(() => {
    const iw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    const clipped = [];
    for (const el of document.querySelectorAll('button, a.btn, [role="button"], .plan-option')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.left < -1 || r.right > iw + 1) clipped.push(`${el.tagName}:${(el.textContent || '').trim().slice(0, 30)}@${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    return { iw, sw, clipped };
  });
  if (res.sw > res.iw + 1 || res.clipped.length) out.overflow.push({ label, ...res });
  return res;
}
async function planState() {
  return page.evaluate(() => {
    const panel = document.querySelector('.op-plan-panel');
    if (!panel) return null;
    const q = (s) => [...panel.querySelectorAll(s)].map((e) => e.textContent.trim());
    const sel = (attr) => [...panel.querySelectorAll(`[${attr}]`)].filter((e) => e.classList.contains('is-selected')).map((e) => e.getAttribute(attr));
    const pressed = (attr) => [...panel.querySelectorAll(`[${attr}]`)].filter((e) => e.getAttribute('aria-pressed') === 'true').map((e) => e.getAttribute(attr));
    const budget = {};
    for (const row of document.querySelectorAll('.budget-list > div')) {
      budget[row.querySelector('dt')?.textContent?.trim()] = row.querySelector('dd')?.textContent?.trim();
    }
    return {
      title: panel.querySelector('.op-plan-title')?.textContent?.trim(),
      secrecy: panel.querySelector('.op-plan-secrecy')?.textContent?.trim() ?? null,
      funding: [...panel.querySelectorAll('[data-plan-funding]')].map((e) => ({ id: e.getAttribute('data-plan-funding'), text: e.textContent.replace(/\s+/g, ' ').trim(), selected: e.classList.contains('is-selected'), pressed: e.getAttribute('aria-pressed') })),
      commanders: [...panel.querySelectorAll('[data-plan-commander]')].map((e) => ({ id: e.getAttribute('data-plan-commander'), text: e.textContent.replace(/\s+/g, ' ').trim(), selected: e.classList.contains('is-selected') })),
      intel: [...panel.querySelectorAll('[data-plan-intel]')].map((e) => ({ id: e.getAttribute('data-plan-intel'), text: e.textContent.replace(/\s+/g, ' ').trim(), selected: e.classList.contains('is-selected') })),
      covers: [...panel.querySelectorAll('[data-plan-cover]')].map((e) => ({ id: e.getAttribute('data-plan-cover'), text: e.textContent.replace(/\s+/g, ' ').trim(), selected: e.classList.contains('is-selected') })),
      summary: panel.querySelector('.plan-summary')?.textContent?.replace(/\s+/g, ' ').trim(),
      selected: { funding: sel('data-plan-funding'), commander: sel('data-plan-commander'), intel: sel('data-plan-intel'), cover: sel('data-plan-cover') },
      pressed: { funding: pressed('data-plan-funding'), commander: pressed('data-plan-commander'), intel: pressed('data-plan-intel'), cover: pressed('data-plan-cover') },
      budget,
      reservesAfter: document.querySelector('[data-testid="reserves-after"]')?.textContent,
      warn: document.querySelector('.warroom-actions .warn-line')?.textContent ?? null,
      resolveDisabled: document.querySelector('[data-action="resolve"]')?.disabled,
      panelHasWarn: Boolean(panel.querySelector('.warn-line, [role="alert"]')),
    };
  });
}
async function answerFirst() {
  const cardIds = await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')));
  for (const id of cardIds) await page.locator(`[data-request="${id}"]`).first().click();
  return cardIds;
}
async function playScenesToWarroom(maxGuard = 400) {
  let g = 0;
  while (g++ < maxGuard) {
    if (await page.locator('.app-warroom').count()) return true;
    const inter = page.locator('[data-action="interlude-continue"]');
    if (await inter.count()) { await inter.click(); await page.waitForSelector('[data-action="continue"]'); continue; }
    const contBtn = page.locator('[data-action="continue"]');
    if (await contBtn.count()) { await contBtn.click(); await page.waitForTimeout(40); continue; }
    const beat = page.locator('[data-action="next-beat"]');
    if (await beat.count()) { await beat.click(); await page.waitForTimeout(20); continue; }
    const choices = page.locator('.choice-btn');
    if (await choices.count()) {
      await page.waitForTimeout(70);
      if ((await choices.count()) > 0 && (await page.locator('[data-action="next-beat"]').count()) === 0) {
        await choices.first().click();
        await page.waitForSelector('[data-action="interlude-continue"]');
        continue;
      }
    }
    const cta = page.locator('.briefing-cta button');
    if (await cta.count()) { await cta.click(); await page.waitForTimeout(80); continue; }
    await page.waitForTimeout(30);
  }
  return false;
}
async function nextTheatreRobust(record) {
  await page.locator('[data-action="next-theatre"]').click();
  const t0 = Date.now();
  try {
    await page.waitForFunction(() => !document.querySelector('.app-theatre'), null, { timeout: 400 });
    if (record) record.nextTheatreMs = Date.now() - t0;
    return false;
  } catch {
    if (record) record.nextTheatreDroppedAfterDebounce = true;
    await page.locator('[data-action="next-theatre"]').click();
    await page.waitForFunction(() => !document.querySelector('.app-theatre'), null, { timeout: 3000 });
    if (record) record.nextTheatreMs = Date.now() - t0;
    return true;
  }
}
async function openSettings() {
  await page.locator('.topbar-actions button').filter({ hasText: /Definições|Settings/ }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
}
async function closeSettings() {
  await page.locator('[data-testid="settings-modal"] .settings-actions .btn-primary').click();
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
}
async function toggleLangAndClose(lang) {
  await openSettings();
  await page.locator(`[data-testid="lang-${lang}"]`).click();
  await closeSettings();
}
async function readTheatre() {
  return page.evaluate(() => ({
    h1: document.querySelector('.theatre-screen h1')?.textContent?.trim(),
    eyebrow: document.querySelector('.theatre-screen .section-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim(),
    sub: document.querySelector('.theatre-screen .section-sub')?.textContent?.trim(),
    enNote: document.querySelector('.theatre-screen [data-testid="en-note"]')?.textContent?.trim() ?? null,
    blocks: document.querySelectorAll('.theatre-stage .narrator-block, .theatre-stage .speech-row, .theatre-stage .doc-block').length,
    activePoints: document.querySelectorAll('.theatre-point.is-active').length,
    activeRoutes: document.querySelectorAll('.theatre-route.is-active').length,
    mapCaption: document.querySelector('.theatre-map-caption')?.textContent?.trim(),
    mapFigcaption: document.querySelector('.theatre-map figcaption')?.textContent?.trim(),
    phases: [...document.querySelectorAll('.theatre-phase')].map((e) => ({ cls: e.className, text: e.textContent.replace(/\s+/g, ' ').trim() })),
    timeline: [...document.querySelectorAll('[data-timeline-phase]')].map((e) => ({ id: e.getAttribute('data-timeline-phase'), text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) })),
    buttons: [...document.querySelectorAll('.theatre-actions button')].map((b) => b.textContent.trim()),
    verified: Boolean(document.querySelector('[data-testid="theatre-verification"]')),
    verification: (() => {
      const v = document.querySelector('[data-testid="theatre-verification"]');
      if (!v) return null;
      return {
        heading: v.querySelector('.panel-title')?.textContent?.trim(),
        progress: v.querySelector('[data-testid="theatre-progress-line"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        grade: v.querySelector('.theatre-grade')?.textContent?.trim(),
        gradeAttr: v.querySelector('.theatre-grade')?.getAttribute('data-grade'),
        alt: v.querySelector('[data-testid="alternate-history"]')?.textContent?.trim() ?? null,
        outcome: v.querySelector('.theatre-outcome')?.textContent?.replace(/\s+/g, ' ').trim(),
        cover: v.querySelector('[data-testid="theatre-cover"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
        exposure: v.querySelector('[data-testid="theatre-exposure"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      };
    })(),
    animation: (() => { const el = document.querySelector('.theatre-route.is-active'); return el ? getComputedStyle(el).animationName : null; })(),
    bodyReduce: document.body.classList.contains('reduce-motion'),
    docLang: document.documentElement.lang,
  }));
}

// ============================================================ T1: TRIDENTE FULL FLOW
try {
  await boot(load('warroom_t9'));
  await cont();
  await waitPhase('warroom');
  const t = out.tridente;
  t.opCard = await page.evaluate(() => {
    const b = document.querySelector('[data-op="op_tridente"]');
    return { text: b?.textContent?.replace(/\s+/g, ' ').trim(), disabled: b?.disabled, pressed: b?.getAttribute('aria-pressed') };
  });
  t.screenTitle = await page.locator('main h1').textContent();
  t.noPanelInitially = (await page.locator('.op-plan-panel').count()) === 0;
  await page.locator('[data-op="op_tridente"]').click();
  await page.waitForSelector('[data-plan-panel="op_tridente"]');
  t.defaultPlan = await planState();
  await shot('tri-01-plan-default');
  // exercise every option
  const exercise = [];
  for (const f of ['colonos', 'requisicao', 'orcamento']) {
    await page.locator(`[data-plan-funding="${f}"]`).click();
    const s = await planState();
    exercise.push({ click: `funding:${f}`, sel: s.selected.funding, pressed: s.pressed.funding, summary: s.summary, opCost: s.budget['Operações autorizadas (1)'], reservesAfter: s.reservesAfter });
  }
  for (const c of ['dfe', 'louro', 'cavaleiro']) {
    await page.locator(`[data-plan-commander="${c}"]`).click();
    const s = await planState();
    exercise.push({ click: `commander:${c}`, sel: s.selected.commander, summary: s.summary });
  }
  for (const i of ['minima', 'reforcada', 'normal']) {
    await page.locator(`[data-plan-intel="${i}"]`).click();
    const s = await planState();
    exercise.push({ click: `intel:${i}`, sel: s.selected.intel, summary: s.summary });
  }
  t.exercise = exercise;
  // final plan: orcamento + cavaleiro + reforcada (sucesso, alternate history)
  await page.locator('[data-plan-intel="reforcada"]').click();
  t.finalPlan = await planState();
  const answers = await answerFirst();
  t.answered = answers;
  await page.locator('[data-action="resolve"]').click();
  await waitPhase('report');
  t.report = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim()),
    warnings: [...document.querySelectorAll('.report-warnings p')].map((p) => p.textContent.trim()),
    reservesDelta: document.querySelector('.indicator-reserves .ind-delta')?.textContent,
    nextLabel: document.querySelector('[data-action="next-turn"]')?.textContent,
  }));
  const sRep = await saveInfo();
  t.saveAfterResolve = { phase: sRep.phase, turn: sRep.turn, queue: sRep.theatreQueue, progress: sRep.operationProgress, opPlans: sRep.lastOrders?.opPlans, reservas: sRep.reservas };
  await shot('tri-02-report');
  await page.waitForTimeout(500);
  await page.locator('[data-action="next-turn"]').click();
  await page.waitForSelector('.theatre-screen');
  t.theatreP1Start = await readTheatre();
  await checkOverflow('desktop-theatre-tri-p1');
  await shot('tri-03-theatre-p1-beat1');
  // reload during theatre phase
  const sTh = await saveInfo();
  t.saveDuringTheatre = { phase: sTh.phase, turn: sTh.turn, queue: sTh.theatreQueue };
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.start-screen');
  t.reloadStartButtons = await page.locator('.start-actions button').allTextContents();
  await cont();
  await page.waitForSelector('.theatre-screen');
  t.theatreAfterReload = await readTheatre();
  // reveal beats
  const beats = [];
  for (let i = 0; i < 12; i++) {
    if (await page.locator('[data-testid="theatre-verification"]').count()) break;
    const before = await readTheatre();
    beats.push({ step: i, blocks: before.blocks, points: before.activePoints, routes: before.activeRoutes });
    if (i === 1) await shot('tri-04-theatre-p1-beat2');
    if (await page.locator('[data-action="theatre-next-beat"]').count()) {
      await page.locator('[data-action="theatre-next-beat"]').click();
      await page.waitForTimeout(60);
    } else break;
  }
  t.beatsP1 = beats;
  t.theatreP1Verified = await readTheatre();
  await shot('tri-05-theatre-p1-verified');
  await page.locator('[data-action="next-theatre"]').click();
  await waitPhase('briefing');
  t.briefingT10 = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    theatreCard: document.querySelector('[data-testid="theatre-card"]')?.textContent?.replace(/\s+/g, ' ').trim(),
    theatreCardRows: [...document.querySelectorAll('[data-theatre-op]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
  }));
  await shot('tri-06-briefing-t10-card');
  await page.waitForTimeout(500);
  await page.locator('.briefing-cta button').click();
  if (!(await playScenesToWarroom())) err('tridente: did not reach warroom t10');
  await answerFirst();
  await page.locator('[data-action="resolve"]').click();
  await waitPhase('report');
  t.reportT10 = await page.evaluate(() => ({
    narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim()).filter((p) => p.includes('Tridente')),
    warnings: [...document.querySelectorAll('.report-warnings p')].map((p) => p.textContent.trim()),
    nextLabel: document.querySelector('[data-action="next-turn"]')?.textContent,
  }));
  await page.waitForTimeout(500);
  await page.locator('[data-action="next-turn"]').click();
  await page.waitForSelector('.theatre-screen');
  t.theatreP2Start = await readTheatre();
  await shot('tri-07-theatre-p2-start');
  // skip to verification
  await page.locator('[data-action="skip-theatre"]').click();
  await page.waitForSelector('[data-testid="theatre-verification"]');
  t.theatreP2Skipped = await readTheatre();
  await shot('tri-08-theatre-p2-verified');
  t.debounceP2 = {};
  await nextTheatreRobust(t.debounceP2);
  await waitPhase('briefing');
  t.briefingT11 = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    theatreCardRows: [...document.querySelectorAll('[data-theatre-op]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
  }));
  t.saveAfterT11 = (() => { const s = load; return null; })();
  const sEndTri = await saveInfo();
  t.finalState = { phase: sEndTri.phase, turn: sEndTri.turn, progress: sEndTri.operationProgress, flags: { tridenteFeito: sEndTri.flags.tridenteFeito, tridenteRetirado: sEndTri.flags.tridenteRetirado }, queue: sEndTri.theatreQueue };
} catch (e) { err(`T1 tridente: ${e.message}`); }

// ============================================================ T2: MAR VERDE FULL FLOW (hidden plan)
try {
  await boot(load('warroom_t25_hiint'));
  await cont();
  await waitPhase('warroom');
  const m = out.marVerde;
  m.turnTitle = await page.locator('main h1').textContent();
  await page.locator('[data-op="op_mar_verde"]').click();
  await page.waitForSelector('[data-plan-panel="op_mar_verde"]');
  m.defaultPlan = await planState();
  await shot('mv-01-plan-default');
  const ex = [];
  for (const f of ['estrangeiro', 'reservados']) {
    await page.locator(`[data-plan-funding="${f}"]`).click();
    let s = await planState();
    ex.push({ click: `funding:${f}`, sel: s.selected.funding, summary: s.summary, opCost: s.budget['Operações autorizadas (1)'], reservesAfter: s.reservesAfter });
  }
  for (const c of ['comando_fuzileiros', 'calvao']) {
    await page.locator(`[data-plan-commander="${c}"]`).click();
    const s = await planState(); ex.push({ click: `commander:${c}`, sel: s.selected.commander, summary: s.summary });
  }
  for (const i of ['minima', 'reforcada', 'normal']) {
    await page.locator(`[data-plan-intel="${i}"]`).click();
    const s = await planState(); ex.push({ click: `intel:${i}`, sel: s.selected.intel, summary: s.summary });
  }
  for (const c of ['comercial', 'negacao']) {
    await page.locator(`[data-plan-cover="${c}"]`).click();
    const s = await planState(); ex.push({ click: `cover:${c}`, sel: s.selected.cover, summary: s.summary });
  }
  m.exercise = ex;
  // hidden-cover plan: reservados/calvao/reforcada/negacao
  await page.locator('[data-plan-intel="reforcada"]').click();
  m.hiddenPlan = await planState();
  await shot('mv-02-plan-hidden');
  await answerFirst();
  await page.locator('[data-action="resolve"]').click();
  await waitPhase('report');
  m.report = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim()),
    warnings: [...document.querySelectorAll('.report-warnings p')].map((p) => p.textContent.trim()),
    press: [...document.querySelectorAll('.press-list li')].map((p) => p.textContent.replace(/\s+/g, ' ').trim()),
  }));
  const sRepM = await saveInfo();
  m.saveAfterResolve = { phase: sRepM.phase, turn: sRepM.turn, queue: sRepM.theatreQueue, progress: sRepM.operationProgress, reservas: sRepM.reservas, secretFunds: sRepM.secretFunds, flags: { marVerdeFeito: sRepM.flags.marVerdeFeito, marVerdeExposto: sRepM.flags.marVerdeExposto } };
  await shot('mv-03-report');
  await page.waitForTimeout(500);
  await page.locator('[data-action="next-turn"]').click();
  await page.waitForSelector('.theatre-screen');
  m.theatreP1Start = await readTheatre();
  await shot('mv-04-theatre-p1');
  // EN switch in theatre
  await toggleLangAndClose('en');
  m.theatreP1EN = await readTheatre();
  await shot('mv-05-theatre-p1-en');
  await page.locator('[data-action="skip-theatre"]').click();
  await page.waitForSelector('[data-testid="theatre-verification"]');
  m.theatreP1VerifiedEN = await readTheatre();
  await toggleLangAndClose('pt');
  m.theatreP1VerifiedPT = await readTheatre();
  await shot('mv-06-theatre-p1-verified-pt');
  await page.locator('[data-action="next-theatre"]').click();
  await waitPhase('briefing');
  m.briefingT26 = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    theatreCardRows: [...document.querySelectorAll('[data-theatre-op]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
  }));
  await page.waitForTimeout(500);
  await page.locator('.briefing-cta button').click();
  if (!(await playScenesToWarroom())) err('marverde: did not reach warroom t26');
  await answerFirst();
  await page.locator('[data-action="resolve"]').click();
  await waitPhase('report');
  m.reportT26 = await page.evaluate(() => ({
    narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim()).filter((p) => p.includes('Mar Verde') || p.includes('Teatro de Operações')),
    warnings: [...document.querySelectorAll('.report-warnings p')].map((p) => p.textContent.trim()),
    nextLabel: document.querySelector('[data-action="next-turn"]')?.textContent,
  }));
  await page.waitForTimeout(500);
  await page.locator('[data-action="next-turn"]').click();
  await page.waitForSelector('.theatre-screen');
  m.theatreP2Start = await readTheatre();
  await shot('mv-07-theatre-p2-start');
  await page.locator('[data-action="skip-theatre"]').click();
  await page.waitForSelector('[data-testid="theatre-verification"]');
  m.theatreP2Verified = await readTheatre();
  await shot('mv-08-theatre-p2-verified');
  m.debounceP2 = {};
  await nextTheatreRobust(m.debounceP2);
  await waitPhase('briefing');
  m.briefingT27 = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    theatreCardRows: [...document.querySelectorAll('[data-theatre-op]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
  }));
  const sEnd = await saveInfo();
  m.finalState = { phase: sEnd.phase, turn: sEnd.turn, progress: sEnd.operationProgress, flags: { marVerdeFeito: sEnd.flags.marVerdeFeito, marVerdeExposto: sEnd.flags.marVerdeExposto, marVerdeSucesso: sEnd.flags.marVerdeSucesso }, secretFunds: sEnd.secretFunds, queue: sEnd.theatreQueue };
} catch (e) { err(`T2 marverde: ${e.message}`); }

// ============================================================ T3: BLOCKED PLAN UX (internacional < 35; low secretFunds)
try {
  await boot(load('warroom_t25_lowint'));
  await cont();
  await waitPhase('warroom');
  await page.locator('[data-op="op_mar_verde"]').click();
  await page.waitForSelector('[data-plan-panel="op_mar_verde"]');
  const b = out.blockedUx;
  b.initial = await planState();
  await page.locator('[data-plan-funding="estrangeiro"]').click();
  b.afterEstrangeiro = await planState();
  b.estrangeiroDisabledAttr = await page.locator('[data-plan-funding="estrangeiro"]').isDisabled();
  await shot('blocked-estrangeiro');
  await answerFirst();
  b.afterEstrangeiroAnswered = await planState();
  b.estrangeiroPlanErrorVisibleInPanel = b.afterEstrangeiroAnswered.panelHasWarn;
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await shot('blocked-estrangeiro-bottom');
  // scroll position of warning vs panel
  b.warnRect = await page.evaluate(() => {
    const w = document.querySelector('.warroom-actions .warn-line');
    const p = document.querySelector('.op-plan-panel');
    const rw = w?.getBoundingClientRect(); const rp = p?.getBoundingClientRect();
    return { warnText: w?.textContent, warnTop: rw ? Math.round(rw.top) : null, panelBottom: rp ? Math.round(rp.bottom) : null, viewportH: window.innerHeight };
  });
  // low secret funds save
  const lowSecret = load('warroom_t25_hiint');
  lowSecret.secretFunds = 100;
  await boot(lowSecret);
  await cont();
  await waitPhase('warroom');
  await page.locator('[data-op="op_mar_verde"]').click();
  await page.waitForSelector('[data-plan-panel="op_mar_verde"]');
  b.lowSecretDefault = await planState();
  await page.locator('[data-plan-funding="estrangeiro"]').click();
  b.lowSecretAfterEstrangeiro = await planState();
} catch (e) { err(`T3 blocked ux: ${e.message}`); }

// ============================================================ T4: MALFORMED THEATRE SAVE & V3 MIGRATION
try {
  const fake = load('warroom_t9');
  fake.phase = 'theatre';
  fake.theatreQueue = [{ opId: 'op_tridente', sceneId: 'tridente_lancamento', phaseIndex: 0 }];
  fake.operationProgress = {};
  fake.reports = [{ turn: 9, periodLabel: '1964', title: 'x', narrative: [], war: { militaresMortos: 0, civisMortos: 0, guerrilhaMortos: 0, controloDelta: 0, guerrilhaDelta: 0, apoioDelta: 0, tropas: 29 }, before: { reservas: 1, meters: fake.meters, angola: { controlo: 1, guerrilha: 1, apoio: 1, tropas: 29 } }, after: { reservas: 1, meters: fake.meters, angola: { controlo: 1, guerrilha: 1, apoio: 1, tropas: 29 } }, press: [], warnings: [] }];
  await boot(fake);
  await page.waitForTimeout(150);
  const startBtn = await page.locator('.start-actions button').allTextContents();
  await cont();
  await page.waitForTimeout(400);
  out.malformed = await page.evaluate(() => ({
    startBtn: null,
    appClass: document.querySelector('.app')?.className,
    hasTheatreScreen: Boolean(document.querySelector('.theatre-screen')),
    mainText: document.querySelector('main')?.innerText?.trim().slice(0, 200) ?? null,
    bodyText: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 300),
    h1: document.querySelector('h1')?.textContent ?? null,
  }));
  out.malformed.startBtn = startBtn;
  await shot('malformed-theatre-save');
  // v3 migration
  const v3 = load('warroom_t9');
  v3.version = 3; delete v3.operationProgress; delete v3.secretFunds; delete v3.theatreQueue;
  await boot(v3);
  await cont();
  await waitPhase('warroom');
  const s = await saveInfo();
  out.migration = {
    phase: s.phase, version: await page.evaluate(() => JSON.parse(localStorage.getItem('guerra-colonial-save-v1')).version),
    secretFunds: s.secretFunds, budgetSecret: await page.locator('.budget-list > div').filter({ hasText: 'Fundos reservados' }).locator('dd').textContent(),
  };
} catch (e) { err(`T4: ${e.message}`); }

out.consoleErrors = consoleErrors;
writeFileSync(`${OUTDIR}/ui-theatre-flow-report.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ errors: out.errors, consoleErrors, overflow: out.overflow, tridenteKeys: Object.keys(out.tridente), marVerdeKeys: Object.keys(out.marVerde), malformed: out.malformed, migration: out.migration }, null, 2));
await browser.close();
