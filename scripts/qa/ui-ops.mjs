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
const natural = JSON.parse(readFileSync(`${SAVES}/natural-run.json`, 'utf8'));
const state = JSON.parse(readFileSync(`${SAVES}/warroom_t2.json`, 'utf8'));

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.evaluate(({ save, settings }) => {
  localStorage.clear();
  localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
  localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
}, { save: state, settings: S_PT });
await page.reload({ waitUntil: 'domcontentloaded' });
await page.locator('.start-actions button').filter({ hasText: 'Continuar' }).click();
await page.waitForSelector('.warroom-screen');

const out = { consoleErrors, steps: {} };
const readOps = () => page.evaluate(() => {
  return [...document.querySelectorAll('.op-card')].map((b) => ({
    op: b.getAttribute('data-op'),
    disabled: b.disabled,
    pressed: b.getAttribute('aria-pressed'),
    selected: b.classList.contains('is-selected'),
    note: b.querySelector('.op-note')?.textContent?.trim(),
    req: b.querySelector('.op-req')?.textContent?.trim(),
  }));
});
const readBudget = () => page.evaluate(() => ({
  dts: [...document.querySelectorAll('.budget-list dt')].map((x) => x.textContent.trim()),
  dds: [...document.querySelectorAll('.budget-list dd')].map((x) => x.textContent.trim()),
  reservesAfter: document.querySelector('[data-testid="reserves-after"]')?.textContent,
  fit: document.querySelector('.fit-line')?.textContent?.replace(/\s+/g, ' ').trim(),
  doctrine: [...document.querySelectorAll('[data-doctrine]')].map((e) => `${e.getAttribute('data-doctrine')}=${e.textContent}`),
  branch: [...document.querySelectorAll('[data-branch]')].map((e) => `${e.getAttribute('data-branch')}=${e.textContent}`),
  warn: document.querySelector('.warroom-actions .warn-line')?.textContent ?? null,
  resolveDisabled: document.querySelector('[data-action="resolve"]')?.disabled,
  cont: document.querySelector('[data-testid="contingente"]')?.textContent,
}));

out.steps.initialOps = await readOps();
out.steps.initialBudget = await readBudget();

// Try clicking a disabled op (force) - should not select
await page.locator('[data-op="op_sanzalas"]').click({ force: true });
out.steps.afterDisabledClick = await readOps();

// Answer the two requests
const cardIds = await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')));
for (const card of cardIds) {
  const wanted = natural.answers[card];
  await page.locator(`[data-request="${card}"][data-option="${wanted}"]`).click();
}
out.steps.afterAnswers = await readBudget();
out.steps.answeredCounter = await page.locator('[data-testid="requests-answered"]').textContent();

// Increase Acção psicológica twice (+20) and Fuzileiros twice (+20)
const clickStepper = async (label) => {
  await page.getByRole('button', { name: label, exact: true }).click();
};
await clickStepper('Aumentar Acção psicológica');
await clickStepper('Aumentar Acção psicológica');
await clickStepper('Aumentar Fuzileiros e Comandos');
await clickStepper('Aumentar Fuzileiros e Comandos');
out.steps.afterMixChange = await readBudget();
out.steps.opsAfterMixChange = await readOps();

// Select op_norte and op_comandos (2 ops)
await page.locator('[data-op="op_norte"]').click();
await page.locator('[data-op="op_comandos"]').click();
out.steps.afterSelectTwo = { ops: await readOps(), budget: await readBudget() };
await page.screenshot({ path: `${SHOTS}/ops-two-selected.png`, fullPage: false });

// Try keyboard / click third op (should be disabled by max limit)
await page.locator('[data-op="op_sanzalas"]').click({ force: true });
out.steps.afterThirdAttempt = await readOps();

// Deselect op_norte, select op_sanzalas
await page.locator('[data-op="op_norte"]').click();
await page.locator('[data-op="op_sanzalas"]').click();
out.steps.afterSwap = { ops: await readOps(), budget: await readBudget() };

// Resolve
await page.locator('[data-action="resolve"]').click();
await page.waitForSelector('.report-screen');
out.steps.report = await page.evaluate(() => ({
  title: document.querySelector('main h1')?.textContent,
  narrative: [...document.querySelectorAll('.report-narrative p')].map((p) => p.textContent.trim().slice(0, 260)),
  warnings: [...document.querySelectorAll('.report-warnings p')].map((p) => p.textContent.trim()),
  savedFlags: (() => { const s = JSON.parse(localStorage.getItem('guerra-colonial-save-v1')); return { psicoSanzalas: s.flags.psicoSanzalas, psicoAtivaAte: s.flags.psicoAtivaAte, tropas: s.theatres.angola.tropas, reservas: s.reservas, ops: s.lastOrders?.operacoes }; })(),
}));
out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-ui-ops-report.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
