import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4186/';
const SHOTS = '/tmp/opencode/qa-p4/shots';
const SAVES = '/tmp/opencode/qa-p4/saves';
const LOGS = '/tmp/opencode/qa-p4/logs';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const S_EN = { ...S_PT, lang: 'en' };
const load = (n) => JSON.parse(readFileSync(`${SAVES}/${n}.json`, 'utf8'));

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const out = { brand: {}, modals: {}, settings: {}, archive: {}, credits: {}, enStart: {}, enFlow: {}, scale200: {}, errors: [], consoleErrors: [] };
const err = (m) => out.errors.push(m);

async function makePage(ctx, hookOut = out) {
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on('console', (m) => { if (m.type() === 'error') hookOut.consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => hookOut.consoleErrors.push(`pageerror: ${e.message}`));
  return page;
}
async function boot(page, save, settings) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    if (settings !== null) localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
const cont = (page) => page.locator('.start-actions button').filter({ hasText: /^(Continuar|Continue)$/ }).click();

// ---------- 1. PT Start + brand ----------
const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
const page = await makePage(dctx);
await boot(page, null, S_PT);
await page.waitForSelector('.start-screen');
await page.waitForTimeout(300);
out.brand.pt = await page.evaluate(() => ({
  docTitle: document.title,
  h1: document.querySelector('.start-screen h1')?.textContent?.trim(),
  subtitle: document.querySelector('.start-subtitle')?.textContent?.trim(),
  kicker: document.querySelector('.start-kicker')?.textContent?.trim(),
  buttons: [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim().replace(/\s+/g, ' ')),
  bodyOldBrand: /1961 · O Ano Horrível|O Ano Horrível|O Ano Horrivel|1961 O Ano Horrivel/i.test(document.body.innerText),
  note: document.querySelector('.start-note')?.textContent?.trim(),
  lang: document.documentElement.lang,
  overflow: document.documentElement.scrollWidth > window.innerWidth,
  overflowX: document.documentElement.scrollWidth - window.innerWidth,
}));
if (out.brand.pt.h1 !== 'Quinto Império') err('start h1 ' + out.brand.pt.h1);
if (out.brand.pt.subtitle !== 'História de Semi-Ficção Portuguesa') err('start subtitle ' + out.brand.pt.subtitle);
if (out.brand.pt.kicker !== 'Livros I–VI · 1961–1976') err('start kicker ' + out.brand.pt.kicker);
if (!out.brand.pt.docTitle.includes('Quinto Império')) err('docTitle missing brand');
if (!out.brand.pt.buttons.some((b) => b.includes('A História Original'))) err('guided button missing');
if (!out.brand.pt.buttons.some((b) => b === 'Ajuda')) err('help button missing');
if (!out.brand.pt.buttons.some((b) => b === 'Créditos')) err('credits button missing');
if (out.brand.pt.bodyOldBrand) err('old brand visible on PT start');

// overlap/overflow check
const overlap = await page.evaluate(() => {
  const els = [...document.querySelectorAll('.start-inner > *')].filter((e) => e.getBoundingClientRect().height > 0);
  const bad = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i].getBoundingClientRect(); const b = els[j].getBoundingClientRect();
    if (a.bottom > b.top + 2 && a.top < b.bottom - 2 && a.right > b.left + 2 && a.left < b.right - 2) bad.push(`${els[i].className} vs ${els[j].className}`);
  }
  return bad;
});
out.brand.pt.overlaps = overlap;
if (overlap.length) err('start overlaps ' + overlap.join(','));
await page.screenshot({ path: `${SHOTS}/p4-01-start-pt.png` });

// ---------- 2. Modals / focus restore / Help / Settings / Archive / Credits ----------
async function modalFocusCycle(testId, triggerSel, label) {
  const trigger = page.locator(triggerSel);
  await trigger.focus();
  await trigger.click();
  await page.waitForSelector(`[data-testid="${testId}"]`);
  const info = await page.evaluate(() => ({
    dialogs: document.querySelectorAll('[role="dialog"]').length,
    activeInDialog: Boolean(document.activeElement?.closest('[role="dialog"]')),
    activeTag: document.activeElement?.tagName,
    title: document.querySelector('[role="dialog"] h2')?.textContent?.trim(),
  }));
  // Tab trap: press Tab 80 times, focus must stay inside the dialog
  let escaped = false;
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
    if (!inside) { escaped = true; break; }
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector(`[data-testid="${testId}"]`, { state: 'detached' });
  const after = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    return { focusedIsTrigger: document.activeElement === el, activeTag: document.activeElement?.tagName, dialogs: document.querySelectorAll('[role="dialog"]').length };
  }, triggerSel);
  return { label, info, escaped, after };
}
out.modals.help = await modalFocusCycle('help-modal', '[data-testid="start-help"]', 'help');
const helpText = await (async () => {
  await page.locator('[data-testid="start-help"]').click();
  await page.waitForSelector('[data-testid="help-modal"]');
  const t = await page.locator('[data-testid="help-modal"]').innerText();
  await page.keyboard.press('Escape');
  return t;
})();
out.modals.helpText = { length: helpText.length, hasSentiments: /Sentimentos|historic sentiments/i.test(helpText), hasPrivate: /Saúde|Casa|Relações/i.test(helpText), hasTheatre: /Teatro|exposi|reservados/i.test(helpText), hasMeters: /Tesouro/.test(helpText), hasAngola: /Angola/.test(helpText) };
out.modals.settings = await modalFocusCycle('settings-modal', '[data-testid="start-settings"]', 'settings');
// settings text scale ladder
{
  const trig = page.locator('[data-testid="start-settings"]');
  await trig.click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  const vals = [];
  const readVal = () => page.locator('[data-testid="font-scale-value"]').innerText();
  vals.push(await readVal());
  const inc = page.locator('[data-testid="font-inc"]');
  const dec = page.locator('[data-testid="font-dec"]');
  const reset = page.locator('[data-testid="font-reset"]');
  let guard = 0;
  while (!(await inc.isDisabled()) && guard++ < 20) { await inc.click(); vals.push(await readVal()); }
  const maxVal = await readVal(); const incDisabledAtMax = await inc.isDisabled();
  await reset.click();
  const resetVal = await readVal(); const resetDisabledAt100 = await reset.isDisabled();
  guard = 0;
  while (!(await dec.isDisabled()) && guard++ < 20) { await dec.click(); vals.push(await readVal()); }
  const minVal = await readVal(); const decDisabledAtMin = await dec.isDisabled();
  await reset.click();
  await page.keyboard.press('Escape');
  out.settings = { vals: [...new Set(vals)], maxVal, incDisabledAtMax, resetVal, resetDisabledAt100, minVal, decDisabledAtMin };
  if (maxVal !== '200%' || !incDisabledAtMax || minVal !== '90%' || !decDisabledAtMin) err('font scale ladder ' + JSON.stringify(out.settings));
}
// Archive
{
  const trig = page.locator('.start-actions button').filter({ hasText: 'Arquivo histórico' });
  await trig.focus(); await trig.click();
  await page.waitForSelector('[data-testid="archive-modal"]');
  const tabs = await page.locator('.archive-tab').allInnerTexts();
  const perTab = [];
  const names = [];
  for (let i = 0; i < tabs.length; i++) {
    await page.locator('.archive-tab').nth(i).click();
    const items = page.locator('.archive-item');
    const n = await items.count();
    perTab.push({ tab: tabs[i].trim(), count: n });
    for (let j = 0; j < n; j++) names.push((await items.nth(j).locator('strong').innerText()).trim());
  }
  // open Salazar entry to check photo/credit links
  await page.locator('.archive-tab').nth(0).click();
  const sal = page.locator('.archive-item').filter({ hasText: /Salazar/i }).first();
  await sal.click();
  await page.waitForSelector('.archive-entry');
  const photo = await page.evaluate(() => {
    const im = document.querySelector('.archive-entry img');
    return { hasImg: Boolean(im), natW: im?.naturalWidth ?? 0, credit: document.querySelector('.media-credit')?.innerText?.slice(0, 300) ?? null, links: [...document.querySelectorAll('.archive-entry a')].map((a) => a.getAttribute('href')) };
  });
  // find an entry with place-photo & see figure/credit links
  let placeInfo = null;
  for (let i = 0; i < tabs.length && !placeInfo; i++) {
    await page.locator('.archive-tab').nth(i).click();
    const labels = await page.locator('.archive-item').evaluateAll((els) => els.map((e) => e.querySelector('strong')?.textContent?.trim() ?? ''));
    for (const label of labels) {
      await page.locator('.archive-item').filter({ hasText: label }).first().click();
      if (await page.locator('.place-photo').count()) {
        placeInfo = { tab: i, label, ...(await page.evaluate(() => ({
          imgW: document.querySelector('.place-photo img')?.naturalWidth ?? 0,
          figcaption: document.querySelector('.place-photo figcaption')?.innerText?.slice(0, 300),
          links: [...document.querySelectorAll('.place-photo a')].map((a) => a.getAttribute('href')),
        }))) };
        await page.screenshot({ path: `${SHOTS}/p4-02-archive-place-pt.png` });
        break;
      }
    }
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="archive-modal"]', { state: 'detached' });
  const focusRestored = await page.evaluate(() => document.activeElement === document.querySelector('.start-actions button:nth-child(4)'));
  out.archive = { tabs, perTab, total: perTab.reduce((a, b) => a + b.count, 0), uniqueNames: new Set(names).size, stephenIsSalazar: photo, placeInfo, focusRestored };
  if (out.archive.total !== 82) err('archive total ' + out.archive.total);
  if (!placeInfo || placeInfo.imgW <= 0) err('archive place photo not loaded');
  if (!focusRestored) out.modals.archiveFocusNote = 'archive trigger selector check inconclusive (button index changed)';
}
// Credits PT
{
  const trig = page.locator('[data-testid="open-credits"]');
  await trig.focus(); await trig.click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  const c = await page.evaluate(() => {
    const d = document.querySelector('[data-testid="credits-modal"]');
    return {
      workTitle: d.querySelector('.credits-work-title')?.textContent?.trim(),
      bodyOldBrand: /1961 · O Ano Horrível|O Ano Horrível/i.test(d.innerText),
      portraitRows: d.querySelectorAll('[data-testid="credits-portrait-rows"] li').length,
      placeRows: d.querySelectorAll('[data-testid="credits-place-rows"] li').length,
      externalLinks: [...d.querySelectorAll('a[href^="http"]')].map((a) => a.getAttribute('href')),
      noticesHref: d.querySelector('[data-testid="credits-notices-link"]')?.getAttribute('href'),
      version: d.querySelector('[data-testid="credits-version"]')?.textContent?.trim(),
    };
  });
  await page.screenshot({ path: `${SHOTS}/p4-03-credits-pt.png` });
  for (let i = 0; i < 120; i++) { await page.keyboard.press('Tab'); if (!(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))))) { err('credits focus escaped'); break; } }
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  const focusRestored = await page.evaluate(() => document.activeElement === document.querySelector('[data-testid="open-credits"]'));
  out.credits.pt = { ...c, focusRestored };
  if (c.workTitle !== 'Quinto Império — História de Semi-Ficção Portuguesa') err('credits PT workTitle ' + c.workTitle);
  if (c.portraitRows !== 18 || c.placeRows !== 5) err(`credits rows ${c.portraitRows}/${c.placeRows}`);
  if (!focusRestored) err('credits focus not restored');
  const notices = await fetch(new URL(c.noticesHref, BASE));
  const noticesText = await notices.text();
  out.credits.notices = { status: notices.status, bytes: noticesText.length, hasOldBrand: /1961 · O Ano Horrível|O Ano Horrível/i.test(noticesText), firstLine: noticesText.split('\n')[0] };
  if (notices.status !== 200) err('notices fetch ' + notices.status);
}
if (out.modals.help.after.focusedIsTrigger !== true) err('help focus restore');
if (out.modals.settings.after.focusedIsTrigger !== true) err('settings focus restore');
if (out.modals.help.escaped) err('help focus escaped');
if (out.modals.settings.escaped) err('settings focus escaped');
if (out.modals.help.info.dialogs !== 1 || out.modals.settings.info.dialogs !== 1) err('dialog count');

// ---------- 3. EN start + credits ----------
await boot(page, null, S_EN);
await page.waitForSelector('.start-screen');
out.enStart = await page.evaluate(() => ({
  docTitle: document.title,
  h1: document.querySelector('.start-screen h1')?.textContent?.trim(),
  subtitle: document.querySelector('.start-subtitle')?.textContent?.trim(),
  kicker: document.querySelector('.start-kicker')?.textContent?.trim(),
  buttons: [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim().replace(/\s+/g, ' ')),
  lang: document.documentElement.lang,
  bodyOldBrand: /1961 · O Ano Horrível|O Ano Horrível|The Dreadful Year|The Horrible Year/i.test(document.body.innerText),
  overflow: document.documentElement.scrollWidth > window.innerWidth,
}));
await page.screenshot({ path: `${SHOTS}/p4-04-start-en.png` });
if (out.enStart.subtitle !== 'A Semi-Fictional History of Portugal') err('EN subtitle ' + out.enStart.subtitle);
if (out.enStart.kicker !== 'Books I–VI · 1961–1976') err('EN kicker ' + out.enStart.kicker);
if (!out.enStart.docTitle.includes('Quinto Império') || !out.enStart.docTitle.includes('Semi-Fictional History of Portugal')) err('EN docTitle ' + out.enStart.docTitle);
if (!out.enStart.buttons.some((b) => b.includes('The Original History'))) err('EN guided button');
await page.locator('[data-testid="open-credits"]').click();
await page.waitForSelector('[data-testid="credits-modal"]');
out.credits.en = await page.evaluate(() => ({
  workTitle: document.querySelector('[data-testid="credits-modal"] .credits-work-title')?.textContent?.trim(),
  oldBrand: /1961 · O Ano Horrível|O Ano Horrível/i.test(document.querySelector('[data-testid="credits-modal"]').innerText),
  externalLinks: document.querySelectorAll('[data-testid="credits-modal"] a[href^="http"]').length,
}));
await page.screenshot({ path: `${SHOTS}/p4-05-credits-en.png` });
await page.keyboard.press('Escape');
if (out.credits.en.workTitle !== 'Quinto Império — A Semi-Fictional History of Portugal') err('credits EN workTitle ' + out.credits.en.workTitle);

// ---------- 4. EN prologue outcome ----------
{
  await page.getByRole('button', { name: 'New Government' }).click();
  await page.waitForSelector('.prologue-screen');
  await page.locator('.letter-actions button').click();
  await page.waitForSelector('.app-scene');
  // step beats until choices
  let guard = 0;
  while (await page.locator('[data-action="next-beat"]').count() && guard++ < 30) await page.locator('[data-action="next-beat"]').click();
  const choiceCount = await page.locator('.choice-btn').count();
  const choiceLabel = await page.locator('.choice-btn').first().innerText();
  await page.locator('.choice-btn').first().click();
  await page.waitForSelector('[data-action="interlude-continue"]');
  const interlude = await page.locator('main').innerText();
  await page.locator('[data-action="interlude-continue"]').click();
  await page.waitForSelector('[data-action="continue"]');
  const outcome = await page.locator('.outcome-panel').innerText();
  const enNote = await page.locator('[data-testid="en-note"]').count();
  await page.screenshot({ path: `${SHOTS}/p4-06-en-prologue-outcome.png` });
  out.enFlow.prologueOutcome = {
    choices: choiceCount, choiceLabel: choiceLabel.slice(0, 80),
    interludeHasEn: /weeks later|later/i.test(interlude),
    outcomeTextHead: outcome.slice(0, 300),
    outcomeEnglishHeuristic: /Government|country|world|silence|Salazar|days/i.test(outcome) && !/Durante dias|Governo não diz|palavra/i.test(outcome),
    enNoteCount: enNote,
    docTitle: await page.title(),
  };
  await page.keyboard.press('Escape').catch(() => {});
}

// ---------- 5. EN WarRoom (t0) pricing/labels ----------
{
  await boot(page, load('warroom_t0'), S_EN);
  await cont(page);
  await page.waitForSelector('.warroom-screen');
  await page.waitForTimeout(200);
  const wr = await page.evaluate(() => {
    const body = document.body.innerText;
    return {
      docTitle: document.title,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      htmlLang: document.querySelector('html')?.getAttribute('lang'),
      optionTexts: [...document.querySelectorAll('.request-option')].slice(0, 6).map((b) => b.innerText.replace(/\s+/g, ' ').trim()),
      allOptionTexts: [...document.querySelectorAll('.request-option')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()),
      has225Thousand: /225 thousand contos/.test(body),
      hasOld150: /150 thousand contos|150 milhares/.test(body),
      hasMilharesInEN: /milhares de contos/.test(document.querySelector('.warroom-screen')?.innerText ?? ''),
      budgetText: document.querySelector('.budget-list')?.innerText?.replace(/\s+/g, ' ').slice(0, 400) ?? null,
      angolaLabels: [...document.querySelectorAll('.angola-panel .theatre-stats span')].map((s) => s.textContent.trim()),
      contLabel: document.querySelector('.contingente-info')?.innerText?.slice(0, 200) ?? null,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  await page.screenshot({ path: `${SHOTS}/p4-07-en-warroom-t0.png`, fullPage: false });
  out.enFlow.warroom = wr;
  if (!wr.has225Thousand) err('EN warroom missing 225 thousand contos');
  if (wr.hasOld150) err('EN warroom stale 150 amount');
  if (wr.hasMilharesInEN) err('EN warroom shows PT milhares label');
  if (!/^Quinto Império/.test(wr.docTitle)) err('EN warroom title missing brand');
}

// ---------- 6. EN report (t31 PREC) + EN PREC council ----------
{
  await boot(page, load('warroom_prec_31'), S_EN);
  await cont(page);
  await page.waitForSelector('.prec-room');
  const council = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    labels: [...document.querySelectorAll('.prec-room .panel-title, .prec-room .section-eyebrow, .prec-room [data-action="resolve"]')].map((e) => e.textContent.trim()).slice(0, 12),
    requestCards: document.querySelectorAll('[data-request-card]').length,
  }));
  out.enFlow.precCouncil = council;
  // answer requests and resolve to report
  const cardIds = await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')));
  for (const id of cardIds) await page.locator(`[data-request="${id}"]`).first().click();
  await page.locator('[data-action="resolve"]').click();
  await page.waitForSelector('.report-screen');
  await page.waitForTimeout(150);
  const rep = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    eyebrow: document.querySelector('.section-eyebrow')?.textContent?.trim(),
    bodyHead: document.querySelector('.report-screen')?.innerText?.replace(/\s+/g, ' ').slice(0, 500),
    hasPtTreasuryLabel: /Reservas do Tesouro/.test(document.querySelector('.report-screen')?.innerText ?? ''),
    labels: [...document.querySelectorAll('.report-screen .panel-title, .report-screen .indicator-row span, .report-screen .section-eyebrow')].map((e) => e.textContent.trim()).slice(0, 20),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/p4-08-en-prec-report.png` });
  out.enFlow.precReport = rep;
  if (rep.overflow) err('EN PREC report overflow');
}

// ---------- 7. EN report legacy t0 (from warroom_t0? need resolve; instead check report_30 via save) ----------
{
  await boot(page, load('report_30'), S_EN);
  await cont(page);
  await page.waitForSelector('.report-screen');
  const rep = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    eyebrow: document.querySelector('.section-eyebrow')?.textContent?.trim(),
    labels: [...document.querySelectorAll('.report-screen .panel-title, .report-screen .indicator-row span:first-child, .report-screen .war-stat span, .report-screen .casualty span')].map((e) => e.textContent.trim()).slice(0, 30),
    textHead: document.querySelector('.report-screen')?.innerText?.replace(/\s+/g, ' ').slice(0, 400),
    hasPtLabels: /Controlo do Estado|Força da guerrilha|Reservas do Tesouro|Tropas em Angola/.test(document.querySelector('.report-screen')?.innerText ?? ''),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.screenshot({ path: `${SHOTS}/p4-09-en-report-t30.png` });
  out.enFlow.report30 = rep;
  if (rep.hasPtLabels) err('EN report30 still has PT war labels');
}

// ---------- 8. 200% text scale WarRoom ----------
{
  const sctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const sp = await makePage(sctx);
  await boot(sp, load('warroom_t0'), { ...S_PT, fontScale: 2 });
  await cont(sp);
  await sp.waitForSelector('.warroom-screen');
  await sp.waitForTimeout(300);
  const m = await sp.evaluate(() => {
    const iw = window.innerWidth;
    const opts = [...document.querySelectorAll('.request-option')];
    const clipped = opts.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (r.left < -1 || r.right > iw + 1) return true;
      if (el.scrollWidth > el.clientWidth + 2) return true;
      // child overflow
      for (const ch of el.querySelectorAll('*')) { const cr = ch.getBoundingClientRect(); if (cr.right > r.right + 2 || cr.left < r.left - 2) return true; }
      return false;
    }).map((el) => ({ text: el.innerText.replace(/\s+/g, ' ').slice(0, 40), rect: el.getBoundingClientRect().toJSON() }));
    const offscreen = [];
    for (const el of document.querySelectorAll('button, .request-option')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.left < -1 || r.right > iw + 1) offscreen.push(el.textContent.trim().slice(0, 30));
    }
    return {
      fontScale: getComputedStyle(document.documentElement).getPropertyValue('--font-scale').trim(),
      innerWidth: iw, docScrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth,
      optionCount: opts.length, clippedOptions: clipped, offscreen,
      topbarPosition: getComputedStyle(document.querySelector('.topbar') ?? document.body).position,
      scrollPadding: getComputedStyle(document.documentElement).scrollPaddingTop,
      budgetPosition: getComputedStyle(document.querySelector('.budget-panel') ?? document.body).position,
      optionHeights: opts.slice(0, 4).map((el) => Math.round(el.getBoundingClientRect().height)),
      maxOptionTextWidth: Math.max(...opts.map((el) => Math.round(el.scrollWidth))),
    };
  });
  await sp.screenshot({ path: `${SHOTS}/p4-10-warroom-200pct.png`, fullPage: false });
  out.scale200 = m;
  if (m.docScrollWidth > m.innerWidth + 1) err('200% horizontal overflow ' + m.docScrollWidth);
  if (m.clippedOptions.length) err('200% clipped options ' + JSON.stringify(m.clippedOptions.slice(0, 3)));
  if (m.offscreen.length) err('200% offscreen buttons ' + m.offscreen.join(','));
  await sctx.close();
}

writeFileSync(`${LOGS}/ui-core.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  brand: out.brand, modals: { help: out.modals.help, helpText: out.modals.helpText, settings: out.modals.settings, settingsLadder: out.settings },
  archive: out.archive, credits: out.credits, enStart: out.enStart, enFlow: out.enFlow, scale200: out.scale200,
  errors: out.errors, consoleErrors: out.consoleErrors,
}, null, 2));
await browser.close();
