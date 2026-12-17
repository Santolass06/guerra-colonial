import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4181/';
const SAVES = '/tmp/opencode/qa-saves';
const OUTDIR = '/tmp/opencode/qa-r2/logs';
const SHOTS = '/tmp/opencode/qa-r2/shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const load = (name) => JSON.parse(readFileSync(`${SAVES}/${name}.json`, 'utf8'));
const S = (over = {}) => ({ fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt', ...over });

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const out = { consoleErrors: [], theatreStates: {}, reduceMotion: {}, mobile: {}, a11y: {}, i18n: {}, precCouncil: {}, errors: [] };
const wire = (page) => {
  page.on('console', (m) => { if (m.type() === 'error') out.consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => out.consoleErrors.push(`pageerror: ${e.message}`));
};
async function boot(page, save, settings) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
  if (save) {
    await page.locator('.start-actions button').filter({ hasText: /Continuar|Continue/ }).click();
  }
}
async function readTheatre(page) {
  return page.evaluate(() => ({
    h1: document.querySelector('.theatre-screen h1')?.textContent?.trim(),
    eyebrow: document.querySelector('.theatre-screen .section-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim(),
    enNote: document.querySelector('.theatre-screen [data-testid="en-note"]')?.textContent?.trim() ?? null,
    blocks: document.querySelectorAll('.theatre-stage .narrator-block, .theatre-stage .speech-row, .theatre-stage .doc-block').length,
    phases: [...document.querySelectorAll('.theatre-phase')].map((e) => e.className.trim()),
    verification: (() => {
      const v = document.querySelector('[data-testid="theatre-verification"]');
      if (!v) return null;
      return {
        progress: v.querySelector('[data-testid="theatre-progress-line"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        grade: v.querySelector('.theatre-grade')?.textContent?.trim(),
        alt: v.querySelector('[data-testid="alternate-history"]')?.textContent?.trim() ?? null,
        outcome: v.querySelector('.theatre-outcome')?.textContent?.replace(/\s+/g, ' ').trim(),
        cover: v.querySelector('[data-testid="theatre-cover"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
        exposure: v.querySelector('[data-testid="theatre-exposure"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      };
    })(),
  }));
}

// ---------- 1. Theatre states PT/EN rendering ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); wire(page);
  const cases = [
    ['tri_hist_p1', 'pt'], ['tri_hist_p2', 'pt'], ['tri_exc_p1', 'pt'],
    ['mv_hist_p1', 'pt'], ['mv_hidden_p1', 'pt'], ['mv_hidden_p2', 'pt'], ['mv_exc_p1', 'pt'], ['mv_low_p1', 'pt'],
    ['tri_hist_p1', 'en'], ['mv_hidden_p1', 'en'], ['mv_exc_p1', 'en'], ['mv_low_p2', 'en'],
  ];
  for (const [name, lang] of cases) {
    try {
      await boot(page, load(name), S({ lang }));
      await page.waitForSelector('.theatre-screen');
      const start = await readTheatre(page);
      await page.locator('[data-action="skip-theatre"]').click();
      await page.waitForSelector('[data-testid="theatre-verification"]');
      const verified = await readTheatre(page);
      await page.screenshot({ path: `${SHOTS}/state-${name}-${lang}.png` });
      out.theatreStates[`${name}:${lang}`] = { start, verified };
    } catch (e) { out.errors.push(`state ${name}:${lang}: ${e.message}`); }
  }
  // ---------- 2. Reduce motion on/off ----------
  for (const rm of [false, true]) {
    try {
      await boot(page, load('tri_hist_p1'), S({ reduceMotion: rm }));
      await page.waitForSelector('.theatre-screen');
      out.reduceMotion[rm ? 'on' : 'off'] = await page.evaluate(() => {
        const r = document.querySelector('.theatre-route.is-active');
        const p = document.querySelector('.theatre-point.is-active circle');
        return { bodyReduce: document.body.classList.contains('reduce-motion'), routeAnim: r ? getComputedStyle(r).animationName : null, pointAnim: p ? getComputedStyle(p).animationName : null };
      });
    } catch (e) { out.errors.push(`reduceMotion ${rm}: ${e.message}`); }
  }
  // ---------- 3. Keyboard & a11y basics on WarRoom, plan panel, modal ----------
  try {
    await boot(page, load('warroom_t9'), S());
    await page.waitForSelector('.warroom-screen');
    await page.waitForTimeout(350);
    const names = () => page.evaluate(() => {
      const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const controls = [...document.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(vis);
      const bad = [];
      for (const el of controls) {
        const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').replace(/\s+/g, ' ').trim() || (el.labels && el.labels[0]?.textContent?.trim()) || '';
        if (!name) bad.push(`${el.tagName}.${el.className}`);
      }
      const imgsNoAlt = [...document.images].filter((im) => !im.hasAttribute('alt')).map((im) => im.getAttribute('src'));
      const h1s = [...document.querySelectorAll('h1')].map((h) => h.textContent.trim());
      return { controls: controls.length, badNames: bad, imgsNoAlt, h1s };
    });
    out.a11y.warroom = await names();
    // skip link / first tab
    await page.evaluate(() => { document.querySelector('.skip-link')?.blur(); document.body.focus(); });
    await page.keyboard.press('Tab');
    out.a11y.firstTab = await page.evaluate(() => ({ tag: document.activeElement?.tagName, cls: document.activeElement?.className, text: document.activeElement?.textContent?.trim().slice(0, 60) }));
    // focus op card and toggle via keyboard
    await page.locator('[data-op="op_tridente"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-plan-panel="op_tridente"]');
    const afterEnter = await page.evaluate(() => document.querySelector('[data-op="op_tridente"]')?.getAttribute('aria-pressed'));
    await page.locator('[data-plan-intel="reforcada"]').focus();
    await page.keyboard.press('Space');
    const afterSpace = await page.evaluate(() => ({ pressed: document.querySelector('[data-plan-intel="reforcada"]')?.getAttribute('aria-pressed'), summary: document.querySelector('.plan-summary')?.textContent?.replace(/\s+/g, ' ').trim(), focused: document.activeElement?.getAttribute('data-plan-intel') }));
    out.a11y.keyboardPlan = { afterEnter, afterSpace };
    // modal
    await page.locator('.topbar-actions button').filter({ hasText: 'Definições' }).click();
    await page.waitForSelector('[data-testid="settings-modal"]');
    out.a11y.modalOpen = await page.evaluate(() => {
      const d = document.querySelector('[data-testid="settings-modal"]');
      return { role: d?.getAttribute('role'), ariaModal: d?.getAttribute('aria-modal'), labelledby: d?.getAttribute('aria-labelledby'), labelText: document.getElementById(d?.getAttribute('aria-labelledby') ?? '')?.textContent, activeInside: d?.contains(document.activeElement), activeTag: document.activeElement?.tagName, activeText: document.activeElement?.textContent?.trim().slice(0, 30) };
    });
    // Tab trap: press Tab 40 times and check focus stays inside
    let escaped = false;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => document.querySelector('[data-testid="settings-modal"]')?.contains(document.activeElement));
      if (!inside) { escaped = true; break; }
    }
    out.a11y.modalTabTrapEscaped = escaped;
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
    out.a11y.modalFocusAfterEsc = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: document.activeElement?.textContent?.trim().slice(0, 30) }));
    // focus-visible style on a button
    await page.locator('.request-option').first().focus();
    await page.keyboard.press('Tab');
    out.a11y.focusOutline = await page.evaluate(() => { const el = document.activeElement; const cs = el ? getComputedStyle(el) : null; return { tag: el?.tagName, outlineStyle: cs?.outlineStyle, outlineWidth: cs?.outlineWidth, boxShadow: cs?.boxShadow?.slice(0, 60) }; });
  } catch (e) { out.errors.push(`a11y: ${e.message}`); }
  // ---------- 4. EN localization gaps: TopBar save toast, confirm-new modal, title ----------
  try {
    await boot(page, load('warroom_t1'), S({ lang: 'en' }));
    await page.waitForSelector('.warroom-screen');
    out.i18n.enTitle = await page.title();
    out.i18n.topbarButtons = await page.locator('.topbar-actions button').allTextContents();
    await page.locator('.topbar-actions button').filter({ hasText: 'Guardar' }).click();
    await page.waitForSelector('.toast');
    out.i18n.saveToastEN = await page.locator('.toast').textContent();
    await page.locator('.topbar-actions button').filter({ hasText: 'Settings' }).click();
    await page.waitForSelector('[data-testid="settings-modal"]');
    await page.locator('[data-testid="settings-modal"] button').filter({ hasText: /Restart from the prologue/ }).click();
    await page.waitForSelector('[data-testid="confirm-modal"]');
    out.i18n.confirmModalEN = await page.evaluate(() => ({
      title: document.querySelector('#confirm-title')?.textContent,
      note: document.querySelector('[data-testid="confirm-modal"] .settings-note')?.textContent?.slice(0, 80),
      buttons: [...document.querySelectorAll('[data-testid="confirm-modal"] button')].map((b) => b.textContent.trim()),
    }));
    await page.locator('[data-testid="confirm-modal"] button').first().click();
    await page.keyboard.press('Escape');
  } catch (e) { out.errors.push(`i18n: ${e.message}`); }
  // ---------- 5. PREC council treasury/cost visibility ----------
  try {
    await boot(page, load('warroom_prec_31'), S());
    await page.waitForSelector('.prec-room');
    out.precCouncil = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent,
      budgetPanels: document.querySelectorAll('.prec-room .budget-panel').length,
      budgetList: document.querySelectorAll('.prec-room .budget-list').length,
      optionSample: [...document.querySelectorAll('.prec-room .request-option')].slice(0, 3).map((b) => b.textContent.replace(/\s+/g, ' ').trim()),
      optionInnerHTMLSample: document.querySelector('.prec-room .request-option')?.innerHTML?.slice(0, 120),
      topbarTreasury: document.querySelector('.chip-treasury')?.textContent?.replace(/\s+/g, ' ').trim(),
      panels: [...document.querySelectorAll('.prec-room .panel-title')].map((e) => e.textContent.trim()),
    }));
  } catch (e) { out.errors.push(`precCouncil: ${e.message}`); }
  // ---------- 6. Corrupt saves ----------
  try {
    const corrupt = [];
    for (const [label, raw] of [['bad-json', '{not json'], ['v3-valid', JSON.stringify({ ...load('warroom_t9'), version: 3 })], ['v4-missing-queue', JSON.stringify({ ...load('warroom_t9'), phase: 'theatre', theatreQueue: [] })]]) {
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.evaluate(({ raw }) => { localStorage.clear(); localStorage.setItem('guerra-colonial-save-v1', raw); localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' })); }, { raw });
      await page.reload({ waitUntil: 'domcontentloaded' });
      corrupt.push({ label, notice: await page.locator('.start-notice').textContent().catch(() => null), buttons: await page.locator('.start-actions button').allTextContents(), saveRemoved: await page.evaluate(() => localStorage.getItem('guerra-colonial-save-v1') === null) });
    }
    out.corrupt = corrupt;
  } catch (e) { out.errors.push(`corrupt: ${e.message}`); }
  await ctx.close();
}

// ---------- 7. Mobile 390x844 @132% ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-PT' });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); wire(page);
  const measure = async (label) => {
    const res = await page.evaluate(() => {
      const cw = document.documentElement.clientWidth;
      const iw = window.innerWidth;
      const sw = document.documentElement.scrollWidth;
      const wide = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > cw + 1) wide.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 40), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) });
      }
      wide.sort((a, b) => a.w - b.w);
      const clipped = [];
      for (const el of document.querySelectorAll('button, a.btn, [role="button"], .plan-option')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.left < -1 || r.right > cw + 1) clipped.push(`${el.tagName}:${(el.textContent || '').trim().slice(0, 30)}@${Math.round(r.left)}..${Math.round(r.right)}`);
      }
      return { cw, iw, sw, vvw: window.visualViewport?.width, fontScale: getComputedStyle(document.documentElement).getPropertyValue('--font-scale'), wide: wide.slice(0, 8), clipped };
    });
    out.mobile[label] = res;
    await page.screenshot({ path: `${SHOTS}/mob-${label}.png` });
    return res;
  };
  try {
    // PREC overflow checks
    for (const [name, waitSel] of [['briefing_31', '.briefing-screen'], ['warroom_prec_31', '.prec-room'], ['report_31', '.report-screen'], ['ending_prec_democracia1976', '.epilogue-screen'], ['briefing_24', '.briefing-screen'], ['warroom_t9', '.warroom-screen']]) {
      await boot(page, load(name), S({ fontScale: 1.32 }));
      await page.waitForSelector(waitSel);
      await page.waitForTimeout(150);
      await measure(`prec-${name}`);
    }
    // Warroom plan panel mobile
    await boot(page, load('warroom_t25_hiint'), S({ fontScale: 1.32 }));
    await page.waitForSelector('.warroom-screen');
    await page.locator('[data-op="op_mar_verde"]').scrollIntoViewIfNeeded();
    await page.locator('[data-op="op_mar_verde"]').click();
    await page.waitForSelector('[data-plan-panel="op_mar_verde"]');
    await page.locator('[data-plan-panel="op_mar_verde"]').scrollIntoViewIfNeeded();
    await measure('mv-plan-panel');
    // Theatre mobile states
    for (const name of ['tri_hist_p1', 'tri_hist_p2', 'mv_hidden_p1', 'mv_hidden_p2', 'mv_exc_p1', 'mv_low_p2']) {
      await boot(page, load(name), S({ fontScale: 1.32 }));
      await page.waitForSelector('.theatre-screen');
      await measure(`theatre-${name}`);
      await page.locator('[data-action="skip-theatre"]').click();
      await page.waitForSelector('[data-testid="theatre-verification"]');
      await measure(`theatre-${name}-verified`);
    }
    // Theatre EN mobile
    await boot(page, load('mv_hidden_p1'), S({ fontScale: 1.32, lang: 'en' }));
    await page.waitForSelector('.theatre-screen');
    await measure('theatre-mv_hidden_p1-en');
  } catch (e) { out.errors.push(`mobile: ${e.message}`); }
  await ctx.close();
}

out.consoleErrors = [...new Set(out.consoleErrors)];
writeFileSync(`${OUTDIR}/ui-theatre-states-report.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ errors: out.errors, consoleErrors: out.consoleErrors, mobileOverflow: Object.fromEntries(Object.entries(out.mobile).map(([k, v]) => [k, { cw: v.cw, iw: v.iw, sw: v.sw, clipped: v.clipped.length, widest: v.wide[0] ?? null }])), a11y: out.a11y, reduceMotion: out.reduceMotion, i18n: out.i18n, precCouncil: out.precCouncil }, null, 2));
await browser.close();
