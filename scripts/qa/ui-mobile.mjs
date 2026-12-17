import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4180/';
const SAVES = '/tmp/opencode/qa-saves';
const SHOTS = '/tmp/opencode/qa-shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-PT' });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
const S_MOBILE = { fontScale: 1.32, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const out = { screens: {}, consoleErrors };
const natural = JSON.parse(readFileSync(`${SAVES}/natural-run.json`, 'utf8'));

async function measure(label, shotName, fullPage = false) {
  const res = await page.evaluate(() => {
    const iw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    const bodySw = document.body.scrollWidth;
    const clipped = [];
    for (const el of document.querySelectorAll('button, a.btn, [role="button"], input')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > iw + 1 || r.left < -1) clipped.push(`${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 35)}@${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    const wideEls = [];
    for (const el of document.querySelectorAll('main *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (r.right > iw + 1 || r.left < -1)) wideEls.push(`${el.tagName}.${String(el.className).slice(0, 30)}@${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    return {
      iw, sw, bodySw, clipped: clipped.slice(0, 8), wideEls: wideEls.slice(0, 8),
      fontScale: getComputedStyle(document.documentElement).getPropertyValue('--font-scale').trim(),
      h1: document.querySelector('main h1')?.textContent?.trim() ?? null,
      topbar: (() => { const t = document.querySelector('.topbar'); if (!t) return null; const r = t.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), position: getComputedStyle(t).position }; })(),
    };
  });
  if (shotName) await page.screenshot({ path: `${SHOTS}/${shotName}.png`, fullPage });
  out.screens[label] = { ...res, shot: shotName ?? null };
  return res;
}
async function boot(saveObj) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save: saveObj, settings: S_MOBILE });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
const cont = () => page.locator('.start-actions button').filter({ hasText: 'Continuar' }).click();
const load = (f) => JSON.parse(readFileSync(`${SAVES}/${f}.json`, 'utf8'));

// Start
await boot(null);
await measure('start', 'm-start');
await page.getByRole('button', { name: /Definições/ }).click();
await page.waitForSelector('[data-testid="settings-modal"]');
await measure('settings-modal', 'm-settings');
await page.getByRole('button', { name: 'Fechar', exact: true }).click();
// Prologue
await page.locator('.start-actions button').first().click();
await page.waitForSelector('.prologue-screen');
await measure('prologue', 'm-prologue', true);
await page.locator('.letter-actions button').click();
await page.waitForSelector('.scene-card');
await measure('scene-beats', 'm-scene');
let g = 0;
while (g++ < 40) {
  if (await page.locator('[data-action="next-beat"]').count()) { await page.locator('[data-action="next-beat"]').click(); await page.waitForTimeout(25); continue; }
  if (await page.locator('.choice-btn').count()) { await page.waitForTimeout(80); if (await page.locator('.choice-btn').count()) break; }
  await page.waitForTimeout(20);
}
await measure('scene-choices', 'm-scene-choices');
await page.locator('.choice-btn[data-choice="silencio"]').click();
await page.waitForSelector('[data-action="interlude-continue"]');
await measure('interlude', 'm-interlude', true);
await page.locator('[data-action="interlude-continue"]').click();
await page.waitForSelector('[data-action="continue"]');
await measure('outcome', 'm-outcome');
await page.locator('[data-action="continue"]').click();
await page.waitForSelector('.briefing-screen');
await measure('briefing-t0', 'm-briefing-t0', true);

// Warroom t1
await boot(load('warroom_t1'));
await cont();
await page.waitForSelector('.warroom-screen');
await measure('warroom-t1', 'm-warroom-t1');
for (const card of await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')))) {
  const opt = natural.answers[card];
  await page.locator(`[data-request="${card}"][data-option="${opt}"]`).click();
}
await measure('warroom-t1-filled', 'm-warroom-t1-filled');

// Report t11
await boot(load('report_11'));
await cont();
await page.waitForSelector('.report-screen');
await measure('report-t11', 'm-report-t11');

// PREC briefing 31 -> scenes -> PrecCouncil -> report -> next briefing 32
await boot(load('briefing_31'));
await cont();
await page.waitForSelector('.briefing-screen');
await measure('prec-briefing-31', 'm-prec-briefing-31');
await page.locator('.briefing-cta button').click();
try { await page.waitForSelector('.scene-card', { timeout: 1000 }); } catch { await page.waitForTimeout(500); await page.locator('.briefing-cta button').click(); await page.waitForSelector('.scene-card'); }
await measure('prec-scene', 'm-prec-scene');
const playFirst = async () => {
  await page.waitForTimeout(90);
  let gg = 0;
  while (gg++ < 50) {
    if (await page.locator('[data-action="next-beat"]').count()) { await page.locator('[data-action="next-beat"]').click(); await page.waitForTimeout(20); continue; }
    if (await page.locator('.choice-btn').count()) { await page.waitForTimeout(80); if ((await page.locator('.choice-btn').count()) > 0 && !(await page.locator('[data-action="next-beat"]').count())) break; }
    await page.waitForTimeout(20);
  }
  await page.locator('.choice-btn').first().click();
  await page.waitForSelector('[data-action="interlude-continue"]');
  await page.locator('[data-action="interlude-continue"]').click();
  await page.waitForSelector('[data-action="continue"]');
  await page.locator('[data-action="continue"]').click();
};
await playFirst();
await page.waitForFunction(() => document.querySelector('.scene-title')?.textContent?.includes('Pacto'), null, { timeout: 5000 });
await playFirst();
await page.waitForSelector('.prec-room');
await measure('prec-council-31', 'm-prec-council-31');
for (const card of await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')))) {
  await page.locator(`[data-request="${card}"]`).first().click();
}
await page.locator('[data-action="resolve"]').click();
await page.waitForSelector('.report-screen');
await measure('prec-report-31', 'm-prec-report-31');
await page.locator('[data-action="next-turn"]').click();
await page.waitForFunction(() => document.querySelector('.app')?.className.includes('briefing'), null, { timeout: 5000 });
await measure('prec-briefing-32', 'm-prec-briefing-32');

// Epilogue PREC
await boot(load('ending_prec_democracia1976'));
await cont();
await page.waitForSelector('.epilogue-screen');
await measure('epilogue-prec', 'm-epilogue-prec', true);

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-ui-mobile-report.json', JSON.stringify(out, null, 2));
for (const [k, v] of Object.entries(out.screens)) {
  console.log(`${k}: h1="${v.h1}" sw=${v.sw}/${v.iw} bodySw=${v.bodySw} clipped=${v.clipped.length} wide=${v.wideEls.length} fontScale=${v.fontScale}${v.clipped.length ? ' CLIP=' + JSON.stringify(v.clipped) : ''}${v.wideEls.length ? ' WIDE=' + JSON.stringify(v.wideEls) : ''}`);
}
console.log('consoleErrors', JSON.stringify(consoleErrors));
await browser.close();
