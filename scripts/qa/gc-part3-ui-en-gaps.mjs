import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:4185/';
const SAVES = '/tmp/opencode/qa-p3/saves';
const SHOTS = '/tmp/opencode/qa-p3/shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const load = (n) => JSON.parse(readFileSync(`${SAVES}/${n}.json`, 'utf8'));
const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const S_EN = { ...S_PT, lang: 'en' };
const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
const page = await context.newPage();
page.setDefaultTimeout(8000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
const out = { consoleErrors };
async function boot(save, settings) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
async function cont() { await page.locator('.start-actions button').filter({ hasText: /Continuar|Continue/ }).click(); }

// 1. EN report + TopBar
await boot(load('mv_hidden_report'), S_EN);
await cont();
await page.waitForSelector('.report-screen');
out.enReport = await page.evaluate(() => ({
  topbarButtons: [...document.querySelectorAll('.topbar-actions button')].map((b) => b.textContent.trim()),
  titleDoc: document.title,
  eyebrow: document.querySelector('.section-eyebrow')?.textContent?.trim(),
  h1: document.querySelector('main h1')?.textContent?.trim(),
  period: document.querySelector('.section-sub')?.textContent?.trim(),
  warLabels: [...document.querySelectorAll('.war-stats span, .human-cost span, .cost-total')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
  indicatorLabels: [...document.querySelectorAll('.ind-label')].map((e) => e.textContent.trim()),
  reservesLabel: document.querySelector('.indicator-reserves .ind-label')?.textContent?.trim(),
  narrativeFirst: document.querySelector('.report-narrative p')?.textContent?.slice(0, 80),
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent?.trim() ?? null,
  pressFirst: document.querySelector('.press-list li')?.textContent?.replace(/\s+/g, ' ').trim(),
}));
await page.screenshot({ path: `${SHOTS}/p3-en-report-mv.png` });

// 2. EN warroom + plan panel
await boot(load('warroom_t25_hiint'), S_EN);
await cont();
await page.waitForSelector('.warroom-screen');
await page.click('[data-op="op_mar_verde"]');
await page.waitForSelector('.op-plan-panel');
out.enWarroom = await page.evaluate(() => {
  const panel = document.querySelector('.op-plan-panel');
  return {
    headingEyebrow: document.querySelector('.briefing-heading .section-eyebrow')?.textContent?.trim(),
    sub: document.querySelector('.section-sub')?.textContent?.trim(),
    requestPanelLead: document.querySelector('.requests-panel .panel-lead')?.textContent?.trim(),
    budgetLabels: [...document.querySelectorAll('.budget-list dt')].map((e) => e.textContent.trim()),
    angolaLabels: [...document.querySelectorAll('.theatre-stats span')].map((e) => e.textContent.trim()),
    doctrineLabels: [...document.querySelectorAll('.mix-name')].map((e) => e.textContent.trim()),
    fitLine: document.querySelector('.fit-line')?.textContent?.replace(/\s+/g, ' ').trim(),
    warnings: [...document.querySelectorAll('.warn-line')].map((e) => e.textContent.trim()),
    panelTitle: panel.querySelector('.op-plan-title')?.textContent?.trim(),
    panelText: panel.textContent.replace(/\s+/g, ' ').trim().slice(0, 700),
    panelHasEnNote: Boolean(panel.querySelector('[data-testid="en-note"]')),
    pageEnNote: document.querySelector('[data-testid="en-note"]')?.textContent?.trim() ?? null,
    fundingNotes: [...panel.querySelectorAll('[data-plan-funding]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    commanders: [...panel.querySelectorAll('[data-plan-commander]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    covers: [...panel.querySelectorAll('[data-plan-cover]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    summary: panel.querySelector('.plan-summary')?.textContent?.replace(/\s+/g, ' ').trim(),
  };
});
await page.screenshot({ path: `${SHOTS}/p3-en-warroom-plan.png` });

// 3. EN briefing 31
await boot(load('briefing_31'), S_EN);
await cont();
await page.waitForSelector('.briefing-screen');
out.enBriefing = await page.evaluate(() => ({
  eyebrow: document.querySelector('.section-eyebrow')?.textContent?.trim(),
  h1: document.querySelector('main h1')?.textContent?.trim(),
  sub: document.querySelector('.section-sub')?.textContent?.trim(),
  enNote: document.querySelector('[data-testid="en-note"]')?.textContent?.trim() ?? null,
  textSnippet: document.querySelector('.briefing-heading')?.textContent?.replace(/\s+/g, ' ').trim(),
  buttons: [...document.querySelectorAll('button')].map((b) => b.textContent.trim()).filter(Boolean).slice(0, 12),
}));

// 4. EN prologue outcome
await boot(null, S_EN);
await page.getByRole('button', { name: 'New Government' }).click();
await page.waitForSelector('.prologue-screen');
await page.locator('.letter-actions button').click();
await page.waitForSelector('.scene-screen');
for (let i = 0; i < 20; i++) {
  if (await page.locator('.choice-btn').count()) break;
  if (await page.locator('[data-action="next-beat"]').count()) { await page.click('[data-action="next-beat"]'); await page.waitForTimeout(15); }
  else await page.waitForTimeout(20);
}
out.enPrologue = { choiceLabels: await page.locator('.choice-btn').allInnerTexts() };
await page.locator('.choice-btn[data-choice="silencio"]').click();
await page.waitForSelector('[data-action="interlude-continue"]');
out.enPrologue.interludeLine = await page.locator('.interlude-line').innerText().catch(() => null);
out.enPrologue.interludeEnNote = await page.locator('[data-testid="en-note"]').count();
await page.click('[data-action="interlude-continue"]');
await page.waitForSelector('[data-action="continue"]');
out.enPrologue.outcomeText = await page.locator('.outcome-text, .outcome-card p').first().innerText().catch(() => null);
out.enPrologue.outcomeHtmlSnippet = await page.evaluate(() => document.querySelector('.scene-screen')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 500));
out.enPrologue.outcomeEnNote = await page.locator('[data-testid="en-note"]').count();
await page.screenshot({ path: `${SHOTS}/p3-en-prologue-outcome.png` });

// 5. PREC council money check (T3)
await boot(load('warroom_prec_31'), S_PT);
await cont();
await page.waitForSelector('.prec-room');
out.precCouncil = await page.evaluate(() => ({
  budgetLists: document.querySelectorAll('.prec-room .budget-list').length,
  optionMeta: [...document.querySelectorAll('.prec-room .request-option span')].slice(0, 6).map((e) => e.textContent.trim()),
  topbarText: document.querySelector('.topbar')?.textContent?.replace(/\s+/g, ' ').trim(),
  hasReservasText: /Reservas|Tesouro/.test(document.querySelector('.topbar')?.textContent ?? ''),
  panelTitles: [...document.querySelectorAll('.prec-room .panel-title')].map((e) => e.textContent.trim()),
}));

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-p3/logs/ui-en-gaps-report.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
