import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4186/';
const SHOTS = '/tmp/opencode/qa-p4/shots';
const SAVES = '/tmp/opencode/qa-p4/saves';
const LOGS = '/tmp/opencode/qa-p4/logs';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const S_MOBILE = { ...S_PT, fontScale: 1.32 };
const load = (n) => JSON.parse(readFileSync(`${SAVES}/${n}.json`, 'utf8'));

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const out = { endings: {}, mobile: {}, guided: {}, archiveFocus: null, theatre: {}, errors: [], consoleErrors: [] };
const err = (m) => out.errors.push(m);
function hook(page) {
  page.setDefaultTimeout(10000);
  page.on('console', (m) => { if (m.type() === 'error') out.consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => out.consoleErrors.push(`pageerror: ${e.message}`));
}
async function boot(page, save, settings, guidedSave = null) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings, guidedSave }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    if (guidedSave !== null) localStorage.setItem('guerra-colonial-guided-v1', JSON.stringify(guidedSave));
    if (settings !== null) localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings, guidedSave });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
const cont = (page) => page.locator('.start-actions button').filter({ hasText: /^(Continuar|Continue)$/ }).click();

// ---------- A. All 7 endings PT ----------
const ENDINGS = [
  { file: 'ending_legacy_punho', id: 'punho', title: 'O Punho Fechado' },
  { file: 'ending_legacy_junta_via_hard_6', id: 'junta', title: 'A Junta Militar' },
  { file: 'ending_prec_democracia1976', id: 'democracia1976', title: 'A República dos Cravos' },
  { file: 'ending_prec_republica_popular', id: 'republica-popular', title: 'A República Popular' },
  { file: 'ending_prec_ordem_conservadora', id: 'ordem-conservadora', title: 'A Ordem Restaurada' },
  { file: 'ending_prec_guerra_civil', id: 'guerra-civil', title: 'O País Dividido' },
  { file: 'ending_prec_presidencialismo_spinolista', id: 'presidencialismo-spinolista', title: 'O Presidente-Soldado' },
];
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const page = await ctx.newPage(); hook(page);
  for (const e of ENDINGS) {
    await boot(page, load(e.file), S_PT);
    await page.waitForSelector('.start-screen');
    await cont(page);
    await page.waitForSelector('.epilogue-screen');
    await page.waitForSelector('.epilogue-title');
    const d = await page.evaluate(() => ({
      title: document.querySelector('.epilogue-title')?.textContent?.trim(),
      kicker: document.querySelector('.epilogue-kicker')?.textContent?.trim(),
      paragraphs: document.querySelectorAll('.epilogue-body > p').length,
      seeds: document.querySelectorAll('.epilogue-seeds li').length,
      successor: document.querySelector('[data-testid="successor-name"]')?.textContent?.trim(),
      historyCount: document.querySelectorAll('.epilogue-history li').length,
      h1Count: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      docTitle: document.title,
      lang: document.documentElement.lang,
      creditsBtn: document.querySelectorAll('[data-testid="epilogue-open-credits"]').length,
      archiveBtn: [...document.querySelectorAll('.epilogue-actions button')].map((b) => b.textContent.trim()),
      foot: document.querySelector('.epilogue-foot')?.textContent?.trim(),
    }));
    out.endings[e.id] = d;
    if (d.title !== e.title) err(`ending ${e.id} title ${d.title} != ${e.title}`);
    if (d.overflow) err(`ending ${e.id} overflow`);
    if (d.h1Count !== 1) err(`ending ${e.id} h1 count ${d.h1Count}`);
    if (!d.docTitle.includes('Quinto Império')) err(`ending ${e.id} title brand`);
    if (d.paragraphs < 3) err(`ending ${e.id} paragraphs ${d.paragraphs}`);
    if (e.id === 'democracia1976') await page.screenshot({ path: `${SHOTS}/p4-11-ending-democracy.png` });
  }
  await ctx.close();
}

// ---------- B. Archive focus restore + keyboard open/close, Settings/Help keyboard ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const page = await ctx.newPage(); hook(page);
  await boot(page, null, S_PT);
  await page.waitForSelector('.start-screen');
  // keyboard open Archive via Enter, close Escape, focus restored
  const archiveTrigger = page.locator('.start-actions button').filter({ hasText: 'Arquivo histórico' });
  await archiveTrigger.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('[data-testid="archive-modal"]');
  const openOk = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="archive-modal"]', { state: 'detached' });
  const restored = await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Arquivo histórico');
  out.archiveFocus = { openOk, restored };
  if (!openOk || !restored) err('archive keyboard open/close focus');
  await ctx.close();
}

// ---------- C. Guided flow first turns in UI from start ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const page = await ctx.newPage(); hook(page);
  await boot(page, null, S_PT);
  await page.waitForSelector('.start-screen');
  await page.locator('[data-testid="start-guided"]').click();
  await page.waitForSelector('.prologue-screen');
  await page.locator('.letter-actions button').click();
  await page.waitForSelector('.app-scene');
  const trail = [];
  let sawGuidedChoose = false; let sawChoiceBtn = false; let guidedCouncil = null; let reports = 0; let turnsDone = 0; let briefings = 0;
  let guard = 0;
  const recordFocus = async (label) => {
    const f = await page.evaluate(() => {
      const el = document.activeElement;
      return { label: '', tag: el?.tagName, isBody: el === document.body, cls: String(el?.className ?? '').slice(0, 40), text: (el?.textContent ?? '').trim().slice(0, 40) };
    });
    f.label = label;
    trail.push(f);
  };
  await recordFocus('scene-start');
  while (guard++ < 500) {
    if (await page.locator('.guided-council').count()) {
      if (!guidedCouncil) {
        guidedCouncil = await page.evaluate(() => ({
          h1: document.querySelector('.guided-council h1')?.textContent?.trim(),
          note: document.querySelector('[data-testid="guided-council-note"]')?.textContent?.trim(),
          decisions: document.querySelectorAll('[data-guided-request]').length,
          ops: document.querySelectorAll('[data-guided-op]').length,
          chooseButtons: document.querySelectorAll('.request-option, .choice-btn').length,
          guidedPill: document.querySelector('.guided-pill')?.textContent?.trim() ?? document.body.innerText.includes('História Original'),
          docTitle: document.title,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          resolveLabel: document.querySelector('[data-action="guided-resolve"]')?.textContent?.trim(),
        }));
        await page.screenshot({ path: `${SHOTS}/p4-12-guided-council-t0.png` });
      }
      await page.locator('[data-action="guided-resolve"]').click();
      await page.waitForSelector('.report-screen');
      continue;
    }
    if (await page.locator('.report-screen').count()) {
      reports++;
      const t = await page.evaluate(() => document.querySelector('.report-screen h1')?.textContent?.trim());
      if (reports === 1) await page.screenshot({ path: `${SHOTS}/p4-13-guided-report-t0.png` });
      if (turnsDone >= 2) break; // played prologue + turn 0 + turn 1
      const next = page.locator('[data-action="next-turn"]');
      await next.click();
      await page.waitForSelector('.report-screen', { state: 'detached' });
      continue;
    }
    if (await page.locator('.briefing-screen').count()) {
      briefings++;
      const b = await page.evaluate(() => ({
        note: document.querySelector('[data-testid="guided-note"]')?.textContent?.trim() ?? null,
        cta: document.querySelector('.briefing-cta button')?.textContent?.trim(),
        action: document.querySelector('.briefing-cta button')?.getAttribute('data-action'),
        docTitle: document.title,
      }));
      if (briefings === 1) {
        out.guided.briefing0 = b;
        await page.screenshot({ path: `${SHOTS}/p4-14-guided-briefing-t0.png` });
      }
      if (briefings === 2) out.guided.briefing1 = b;
      turnsDone++;
      await page.locator('.briefing-cta button').click();
      continue;
    }
    if (await page.locator('.app-scene').count()) {
      if (await page.locator('.choice-btn').count()) sawChoiceBtn = true;
      const inter = page.locator('[data-action="interlude-continue"]');
      if (await inter.count()) { await inter.click(); await page.waitForSelector('[data-action="continue"]'); continue; }
      const outBtn = page.locator('[data-action="continue"]');
      if (await outBtn.count()) { await outBtn.click(); await page.waitForSelector('.app-scene', { state: 'detached' }).catch(() => {}); continue; }
      const beat = page.locator('[data-action="next-beat"]');
      if (await beat.count()) {
        await beat.click();
        if (trail.length < 8) await recordFocus('after-beat');
        await page.waitForTimeout(30);
        continue;
      }
      const gbtn = page.locator('[data-action="guided-choose"]');
      if (await gbtn.count()) {
        sawGuidedChoose = true;
        if (!out.guided.sceneShot) {
          await page.screenshot({ path: `${SHOTS}/p4-15-guided-scene.png` });
          out.guided.sceneShot = true;
        }
        await gbtn.click();
        await page.waitForSelector('[data-action="interlude-continue"]');
        await recordFocus('interlude');
        continue;
      }
    }
    await page.waitForTimeout(25);
  }
  out.guided.flow = { sawGuidedChoose, sawChoiceBtn, briefings, reports, turnsDone, guidedCouncil, trail };
  if (sawChoiceBtn) err('guided flow shows choice buttons');
  if (!sawGuidedChoose) err('guided flow never saw guided-choose');
  if (!guidedCouncil) err('guided flow never reached guided council');
  if (turnsDone < 2) err('guided flow turnsDone ' + turnsDone);
  if (guidedCouncil && guidedCouncil.overflow) err('guided council overflow');
  await ctx.close();
}

// ---------- D. Mobile 390x844 @132% ----------
{
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-PT' });
  const page = await mctx.newPage(); hook(page);
  async function measure(label, shotName) {
    const res = await page.evaluate(() => {
      const iw = window.innerWidth;
      const sw = document.documentElement.scrollWidth;
      const bodySw = document.body.scrollWidth;
      const clipped = [];
      for (const el of document.querySelectorAll('button, a.btn, [role="button"], input, .plan-option, .request-option')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > iw + 1 || r.left < -1) clipped.push(`${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 35)}@${Math.round(r.left)}..${Math.round(r.right)}`);
      }
      const wide = [];
      for (const el of document.querySelectorAll('main *, [role="dialog"] *')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.right > iw + 1 || r.left < -1)) wide.push(`${el.tagName}.${String(el.className).slice(0, 30)}@${Math.round(r.left)}..${Math.round(r.right)}`);
      }
      const office = document.querySelector('.topbar-office');
      const offR = office?.getBoundingClientRect();
      const topbar = document.querySelector('.topbar');
      const tbR = topbar?.getBoundingClientRect();
      return {
        innerWidth: iw, docScrollWidth: sw, bodyScrollWidth: bodySw,
        topbarOffice: offR ? { right: Math.round(offR.right), width: Math.round(offR.width) } : null,
        topbarHeight: tbR ? Math.round(tbR.height) : null,
        clipped: clipped.slice(0, 8), wide: wide.slice(0, 8),
        h1: document.querySelector('main h1, [role="dialog"] h2')?.textContent?.trim() ?? null,
        fontScale: getComputedStyle(document.documentElement).getPropertyValue('--font-scale').trim(),
      };
    });
    if (shotName) await page.screenshot({ path: `${SHOTS}/${shotName}.png`, fullPage: false });
    out.mobile[label] = { ...res, shot: shotName };
    if (res.docScrollWidth > res.innerWidth + 1 || res.bodyScrollWidth > res.innerWidth + 1) err(`mobile ${label} overflow iw=${res.innerWidth} sw=${res.docScrollWidth}/${res.bodyScrollWidth}`);
    if (res.clipped.length) err(`mobile ${label} clipped ${JSON.stringify(res.clipped.slice(0, 3))}`);
    if (res.wide.length) err(`mobile ${label} wide ${JSON.stringify(res.wide.slice(0, 2))}`);
    return res;
  }
  // start
  await boot(page, null, S_MOBILE);
  await page.waitForSelector('.start-screen');
  await measure('start', 'p4-m-01-start');
  // credits modal from start
  await page.locator('[data-testid="open-credits"]').click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  await measure('credits', 'p4-m-02-credits');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  // briefing 31 (PREC)
  await boot(page, load('briefing_31'), S_MOBILE);
  await cont(page);
  await page.waitForSelector('.briefing-screen');
  await measure('briefing', 'p4-m-03-briefing');
  // WarRoom t0
  await boot(page, load('warroom_t0'), S_MOBILE);
  await cont(page);
  await page.waitForSelector('.warroom-screen');
  await measure('warroom', 'p4-m-04-warroom');
  // guided council t0
  await boot(page, null, S_MOBILE, load('guided_warroom_t0'));
  await page.waitForSelector('.start-screen');
  await page.locator('[data-testid="start-guided"]').click();
  await page.waitForSelector('.guided-council');
  await measure('guided_council', 'p4-m-05-guided-council');
  // PREC council 31
  await boot(page, load('warroom_prec_31'), S_MOBILE);
  await cont(page);
  await page.waitForSelector('.prec-room');
  await measure('prec_council', 'p4-m-06-prec-council');
  // epilogue
  await boot(page, load('ending_prec_democracia1976'), S_MOBILE);
  await cont(page);
  await page.waitForSelector('.epilogue-screen');
  await measure('epilogue', 'p4-m-07-epilogue');
  await mctx.close();
}

// ---------- E. Theatre spot check (Mar Verde phase 1 & 2, verification) ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const page = await ctx.newPage(); hook(page);
  await boot(page, load('mv_hidden_p1'), S_PT);
  await page.waitForSelector('.start-screen');
  await cont(page);
  await page.waitForSelector('.theatre-screen');
  const p1 = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    hasOutcomeOnP1: Boolean(document.querySelector('.theatre-outcome')),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    docTitle: document.title,
  }));
  await page.locator('[data-action="skip-theatre"]').click();
  await page.waitForSelector('[data-testid="theatre-verification"]');
  const focusAfterSkip = await page.evaluate(() => ({ tag: document.activeElement?.tagName, isBody: document.activeElement === document.body, cls: String(document.activeElement?.className ?? '') }));
  await page.screenshot({ path: `${SHOTS}/p4-16-theatre-verify.png` });
  out.theatre = { p1, focusAfterSkip };
  await ctx.close();
}

writeFileSync(`${LOGS}/ui-regression.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  endings: Object.fromEntries(Object.entries(out.endings).map(([k, v]) => [k, { title: v.title, kicker: v.kicker, seeds: v.seeds, successor: v.successor, overflow: v.overflow, docTitle: v.docTitle }])),
  archiveFocus: out.archiveFocus,
  guided: out.guided,
  mobile: Object.fromEntries(Object.entries(out.mobile).map(([k, v]) => [k, { iw: v.innerWidth, sw: v.docScrollWidth, body: v.bodyScrollWidth, clipped: v.clipped.length, wide: v.wide.length, h1: v.h1, topbarHeight: v.topbarHeight, topbarOffice: v.topbarOffice }])),
  theatre: out.theatre,
  errors: out.errors, consoleErrors: out.consoleErrors,
}, null, 2));
await browser.close();
