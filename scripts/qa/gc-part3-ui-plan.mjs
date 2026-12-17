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
page.setDefaultTimeout(8000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
const out = { scenarios: {}, consoleErrors, findings: [] };
const findings = out.findings;

async function boot(saveName) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save: load(saveName), settings: S_PT });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.start-actions button').filter({ hasText: 'Continuar' }).click();
  await page.waitForSelector('.warroom-screen');
}
async function selectOp(opId) {
  await page.click(`[data-op="${opId}"]`);
  await page.waitForSelector(`.op-plan-panel[data-plan-panel="${opId}"]`);
}
async function panelState() {
  return page.evaluate(() => {
    const panel = document.querySelector('.op-plan-panel');
    if (!panel) return null;
    const btn = (sel) => [...panel.querySelectorAll(sel)].map((e) => ({
      id: e.getAttribute('data-plan-funding') ?? e.getAttribute('data-plan-commander') ?? e.getAttribute('data-plan-intel') ?? e.getAttribute('data-plan-cover'),
      text: e.textContent.replace(/\s+/g, ' ').trim(),
      selected: e.classList.contains('is-selected'),
      pressed: e.getAttribute('aria-pressed'),
      disabled: e.disabled,
    }));
    const budget = {};
    for (const row of document.querySelectorAll('.budget-list > div')) budget[row.querySelector('dt')?.textContent?.trim()] = row.querySelector('dd')?.textContent?.trim();
    return {
      title: panel.querySelector('.op-plan-title')?.textContent?.trim(),
      funding: btn('[data-plan-funding]'),
      commanders: btn('[data-plan-commander]'),
      intel: btn('[data-plan-intel]'),
      covers: btn('[data-plan-cover]'),
      summary: panel.querySelector('.plan-summary')?.textContent?.replace(/\s+/g, ' ').trim(),
      planError: panel.querySelector('[data-testid="plan-error"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      budget,
      reservesAfter: document.querySelector('[data-testid="reserves-after"]')?.textContent,
      resolveDisabled: document.querySelector('[data-action="resolve"]')?.disabled,
      fitLine: document.querySelector('.fit-line')?.textContent?.replace(/\s+/g, ' ').trim(),
      fuzileiros: document.querySelector('[data-branch="fuzileiros"]')?.textContent,
      mobilidade: document.querySelector('[data-doctrine="mobilidade"]')?.textContent,
    };
  });
}
async function clickOption(attr, id) {
  await page.click(`.op-plan-panel [${attr}="${id}"]`);
  await page.waitForTimeout(30);
}

// 1. Mar Verde high-int: panel, risk band, historical plan, options enabled
await boot('warroom_t25_hiint');
await selectOp('op_mar_verde');
let s = await panelState();
out.scenarios.marverde_hiint_default = s;
await page.screenshot({ path: `${SHOTS}/p3-plan-mv-hiint-default.png` });
if (!s.summary.includes('Risco de exposição')) findings.push('MV panel missing exposure risk band');
if (!s.summary.includes('Preparação incerta')) findings.push(`MV historical plan forecast not incerta: ${s.summary}`);
if (s.funding.find((f) => f.id === 'estrangeiro')?.disabled) findings.push('MV estrangeiro disabled at internacional 45');
if (s.funding.find((f) => f.id === 'reservados')?.disabled) findings.push('MV reservados disabled with secretFunds 400');
if (s.planError) findings.push(`MV hiint unexpected plan error ${s.planError}`);
if (s.covers.some((c) => c.disabled)) findings.push('MV cover disabled unexpectedly');
if (!s.budget['Operações autorizadas (1)']?.includes('77')) findings.push(`budget MV treasury wrong: ${JSON.stringify(s.budget)}`);
if (!s.summary.includes('Fundos reservados: 143')) findings.push(`MV summary secret cost wrong: ${s.summary}`);
// switch estrangeiro
await clickOption('data-plan-funding', 'estrangeiro');
s = await panelState();
out.scenarios.marverde_hiint_estrangeiro = s;
if (!s.summary.includes('Custo no Tesouro: 88')) findings.push(`MV estrangeiro cost wrong: ${s.summary}`);
if (s.summary.includes('Fundos reservados:')) findings.push(`MV estrangeiro summary still has secret cost: ${s.summary}`);

// 2. Low international: estrangeiro disabled with reason
await boot('warroom_t25_lowint');
await selectOp('op_mar_verde');
s = await panelState();
out.scenarios.marverde_lowint = s;
await page.screenshot({ path: `${SHOTS}/p3-plan-mv-lowint.png` });
const estr = s.funding.find((f) => f.id === 'estrangeiro');
if (!estr?.disabled) findings.push('MV estrangeiro not disabled at internacional 30');
if (!estr?.text.includes('Indisponível: Apoio estrangeiro indisponível com Internacional abaixo de 35')) findings.push(`MV estrangeiro disabled reason missing: ${estr?.text}`);
if (estr?.selected || estr?.pressed === 'true') findings.push('MV estrangeiro shown selected while disabled');
// clicking disabled should not change selection
await page.locator('.op-plan-panel [data-plan-funding="estrangeiro"]').click({ force: true }).catch(() => {});
await page.waitForTimeout(40);
const s2 = await panelState();
if (s2.funding.find((f) => f.id === 'estrangeiro')?.selected) findings.push('disabled funding option became selected after forced click');

// 3. Low secret funds: local error + reservados disabled reason; switching to estrangeiro clears error
await boot('warroom_t25_lowsecret');
await selectOp('op_mar_verde');
s = await panelState();
out.scenarios.marverde_lowsecret = s;
await page.screenshot({ path: `${SHOTS}/p3-plan-mv-lowsecret.png` });
if (!s.planError?.includes('Plano inválido: Fundos reservados insuficientes')) findings.push(`MV lowsecret missing local plan error: ${s.planError}`);
const resv = s.funding.find((f) => f.id === 'reservados');
if (!resv?.disabled || !resv?.text.includes('Indisponível: Fundos reservados insuficientes')) findings.push(`MV reservados disabled reason missing: ${resv?.text}`);
if (s.funding.find((f) => f.id === 'estrangeiro')?.disabled) findings.push('MV estrangeiro disabled at int 45/secret 100');
// answer requests and check bottom warning too
for (const card of await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')))) {
  await page.locator(`[data-request="${card}"]`).first().click();
}
const bottomWarn = await page.locator('.warroom-actions .warn-line').innerText().catch(() => null);
out.scenarios.marverde_lowsecret.bottomWarn = bottomWarn;
if (!bottomWarn?.includes('Fundos reservados insuficientes')) findings.push(`MV lowsecret bottom warning missing: ${bottomWarn}`);
await clickOption('data-plan-funding', 'estrangeiro');
s = await panelState();
out.scenarios.marverde_lowsecret_estrangeiro = s;
if (s.planError) findings.push('MV plan error did not clear after choosing valid estrangeiro');
if (s.resolveDisabled) findings.push('Resolve still disabled after valid plan and answered requests');

// 4. Gated forecast: high terrain, estrangeiro/calvao/minima/negacao, fit 165%
await boot('warroom_t25_highterrain');
await selectOp('op_mar_verde');
await clickOption('data-plan-funding', 'estrangeiro');
await clickOption('data-plan-commander', 'calvao');
await clickOption('data-plan-intel', 'minima');
await clickOption('data-plan-cover', 'negacao');
for (let i = 0; i < 8; i++) await page.click('.mix-row:has([data-branch="fuzileiros"]) button[aria-label^="Aumentar"]');
for (let i = 0; i < 5; i++) await page.click('.mix-row:has([data-doctrine="mobilidade"]) button[aria-label^="Aumentar"]');
await page.waitForTimeout(50);
s = await panelState();
out.scenarios.marverde_gated_minima = s;
await page.screenshot({ path: `${SHOTS}/p3-plan-mv-gated-minima.png` });
if (!s.summary.includes('Preparação fraca')) findings.push(`gated forecast not weak (raw sucesso gated parcial expected): ${s.summary}`);
// switch intel to normal (raw excepcional -> gated sucesso) -> forecast solid
await clickOption('data-plan-intel', 'normal');
s = await panelState();
out.scenarios.marverde_gated_normal = s;
if (!s.summary.includes('Preparação sólida')) findings.push(`normal intel forecast not solid: ${s.summary}`);
if (!s.fitLine?.includes('165%')) findings.push(`fit line not 165%: ${s.fitLine}`);

// 5. Tridente: no risk band, historical plan historico, paid vs free differ; costs/labels
await boot('warroom_t9');
await selectOp('op_tridente');
s = await panelState();
out.scenarios.tridente_default = s;
await page.screenshot({ path: `${SHOTS}/p3-plan-tri-default.png` });
if (s.summary.includes('Risco de exposição')) findings.push('Tridente panel shows exposure risk band');
if (!s.summary.includes('Preparação incerta')) findings.push(`Tridente historical plan forecast not incerta: ${s.summary}`);
if (!s.budget['Operações autorizadas (1)']?.includes('170')) findings.push(`Tridente budget cost wrong: ${JSON.stringify(s.budget)}`);
if (!s.summary.includes('Custo no Tesouro: 170')) findings.push(`Tridente summary cost wrong: ${s.summary}`);
await clickOption('data-plan-intel', 'reforcada');
s = await panelState();
out.scenarios.tridente_orcamento_reforcada = s;
if (!s.summary.includes('Preparação sólida')) findings.push(`Tridente orcamento/reforcada forecast not solid: ${s.summary}`);
await clickOption('data-plan-funding', 'colonos');
s = await panelState();
out.scenarios.tridente_colonos_reforcada = s;
if (s.summary.includes('Preparação sólida')) findings.push(`Tridente colonos/reforcada tied solid forecast: ${s.summary}`);
if (!s.summary.includes('Custo no Tesouro: 0')) findings.push(`Tridente colonos cost not 0: ${s.summary}`);
if (s.budget['Operações autorizadas (1)']) findings.push(`Tridente colonos still charges budget line: ${JSON.stringify(s.budget)}`);
await clickOption('data-plan-funding', 'requisicao');
s = await panelState();
out.scenarios.tridente_requisicao_reforcada = s;
if (s.summary.includes('Preparação sólida')) findings.push(`Tridente requisicao/reforcada tied solid forecast: ${s.summary}`);
await clickOption('data-plan-funding', 'orcamento');
await clickOption('data-plan-intel', 'minima');
s = await panelState();
out.scenarios.tridente_orcamento_minima = s;
if (!s.summary.includes('Preparação fraca')) findings.push(`Tridente orcamento/minima forecast unexpected: ${s.summary}`);

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-p3/logs/ui-plan-report.json', JSON.stringify(out, null, 2));
for (const [k, v] of Object.entries(out.scenarios)) {
  console.log(`--- ${k}: summary="${v.summary}" error=${v.planError} resolveDisabled=${v.resolveDisabled}`);
  console.log('   funding:', v.funding.map((f) => `${f.id}${f.selected ? '*' : ''}${f.disabled ? '[DISABLED]' : ''}: ${f.text.slice(0, 120)}`).join(' || '));
  console.log('   budget:', JSON.stringify(v.budget));
}
console.log('findings:', findings);
console.log('consoleErrors:', consoleErrors);
await browser.close();
