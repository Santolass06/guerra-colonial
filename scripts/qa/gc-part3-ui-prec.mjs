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
  await page.waitForFunction(() => document.querySelector('.app-briefing, .app-report, .app-warroom, .app-epilogue, .app-theatre'));
}
const saveState = () => page.evaluate(() => JSON.parse(localStorage.getItem('guerra-colonial-save-v1')));
async function playSceneChoice(choiceId) {
  let guard = 0;
  while (!(await page.locator(`.choice-btn[data-choice="${choiceId}"]`).count())) {
    const beat = page.locator('[data-action="next-beat"]');
    if (await beat.count()) { await beat.click(); await page.waitForTimeout(15); continue; }
    if (await page.locator('[data-action="continue"]').count()) { await page.locator('[data-action="continue"]').click(); await page.waitForTimeout(30); continue; }
    await page.waitForTimeout(25);
    if (++guard > 200) throw new Error(`choice ${choiceId} never appeared (phase ${await page.evaluate(() => document.querySelector('.app')?.className)})`);
  }
  await page.click(`.choice-btn[data-choice="${choiceId}"]`);
  await page.waitForSelector('[data-action="interlude-continue"]');
  await page.click('[data-action="interlude-continue"]');
  await page.waitForSelector('[data-action="continue"]');
  await page.click('[data-action="continue"]');
  await page.waitForTimeout(60);
}
async function runPrecScenario(label, saveName, sceneChoices, requestAnswers, shotPrefix) {
  await boot(saveName);
  const sceneOrder = await page.evaluate(() => null);
  void sceneOrder;
  await page.click('.briefing-cta button');
  await page.waitForSelector('.scene-screen');
  for (const choice of sceneChoices) await playSceneChoice(choice);
  await page.waitForSelector('.prec-room');
  for (const a of requestAnswers) await page.click(`[data-request="${a.id}"][data-option="${a.option}"]`);
  await page.click('[data-action="resolve"]');
  await page.waitForSelector('.report-screen');
  const reportText = await page.locator('.report-screen').innerText();
  await page.screenshot({ path: `${SHOTS}/${shotPrefix}-report.png` });
  const st = await saveState();
  const rec = { reportText: reportText.slice(0, 6000), flags: Object.fromEntries(Object.entries(st.flags).filter(([k]) => k.startsWith('prec'))), turn: st.turn };
  // next-turn to epilogue if pattern allows
  await page.click('[data-action="next-turn"]');
  await page.waitForFunction(() => document.querySelector('.app-epilogue, .app-theatre, .app-briefing, .app-scene'), null, { timeout: 5000 });
  if (await page.locator('.app-epilogue').count()) {
    rec.epilogueTitle = await page.locator('.epilogue-title').innerText();
    rec.epilogueSeeds = await page.locator('.epilogue-seeds').innerText();
    await page.screenshot({ path: `${SHOTS}/${shotPrefix}-epilogue.png`, fullPage: false });
  }
  out.scenarios[label] = rec;
  return rec;
}

// Scenario A: t32 integrar + request campos
const a = await runPrecScenario(
  't32_integrar_then_campos', 'briefing_32',
  ['respeitar_urnas', 'integrar'],
  [{ id: 'req_prec_resultados', option: 'governar_ps' }, { id: 'req_prec_retornados', option: 'campos' }],
  'p3-prec-t32',
);
if (!a.reportText.includes('centros de triagem e campos temporários')) findings.push('t32 report missing campos paragraph');
if (a.reportText.includes('centros de acolhimento')) findings.push('t32 report has acolhimento paragraph too');
if (a.flags.precCamposRetornados !== true || a.flags.precIntegracaoRetornados !== undefined || a.flags.precAcolhimentoRetornados !== undefined) findings.push(`t32 flags conflicting: ${JSON.stringify(a.flags)}`);

// Scenario B: t34 revolutionary scene + conservative request -> Ordem Restaurada
const b = await runPrecScenario(
  't34_revolucionaria_then_revisao', 'briefing_34',
  ['constituicao_revolucionaria', 'eleicoes_1976'],
  [{ id: 'req_prec_constituicao', option: 'revisao' }, { id: 'req_prec_presidencia', option: 'eleicoes' }],
  'p3-prec-t34-rev',
);
if (!b.reportText.includes('revisão conservadora')) findings.push('t34 rev+revisao report missing conservative paragraph');
if (b.reportText.includes('transição para o socialismo')) findings.push('t34 rev+revisao report still has revolutionary paragraph');
if (b.flags.precConstituicaoConservadora !== true || b.flags.precConstituicaoRevolucionaria !== undefined) findings.push(`t34 rev+revisao flags conflicting: ${JSON.stringify(b.flags)}`);
if (b.epilogueTitle !== 'A Ordem Restaurada') findings.push(`t34 rev+revisao epilogue title ${b.epilogueTitle}`);
if (/transição para o socialismo|Constituição para o socialismo/i.test(b.epilogueSeeds ?? '')) findings.push('t34 ordem epilogue seeds mention socialism');

// Scenario C: t34 tutela request overrides elections scene -> Presidente-Soldado
const c = await runPrecScenario(
  't34_eleicoes_then_tutela', 'briefing_34',
  ['constituicao_compromisso', 'eleicoes_1976'],
  [{ id: 'req_prec_constituicao', option: 'compromisso' }, { id: 'req_prec_presidencia', option: 'tutela' }],
  'p3-prec-t34-tutela',
);
if (!c.reportText.includes('democracia nasce de fachada')) findings.push('t34 tutela report missing facade paragraph');
if (c.reportText.includes('votou nas primeiras legislativas livres')) findings.push('t34 tutela report has free-elections paragraph');
if (c.flags.precTutelaMilitar !== true || c.flags.precEleicoes1976 !== undefined) findings.push(`t34 tutela flags conflicting: ${JSON.stringify(c.flags)}`);
if (c.epilogueTitle !== 'O Presidente-Soldado') findings.push(`t34 tutela epilogue title ${c.epilogueTitle}`);

// Scenario D: t33 legality scene + mobilise request; protect-igreja? choose repressao_norte request
const d = await runPrecScenario(
  't33_legalidade_then_mobilizar_and_norte', 'briefing_33',
  ['defender_legalidade', 'nove_vitoria'],
  [{ id: 'req_prec_verao', option: 'mobilizar' }, { id: 'req_prec_norte', option: 'reprimir_norte' }],
  'p3-prec-t33',
);
if (!d.reportText.includes('Trabalhadores e milícias de esquerda mobilizaram-se')) findings.push('t33 report missing mobilizacao paragraph');
if (d.reportText.includes('defendeu a legalidade democrática')) findings.push('t33 report has legalidade paragraph');
if (!d.reportText.includes('actuaram contra as organizações anticomunistas')) findings.push('t33 report missing repressao norte paragraph');
if (d.reportText.includes('protegeu as paróquias')) findings.push('t33 report has protecao igreja paragraph');
if (d.flags.precMobilizacaoEsquerda !== true || d.flags.precLegalidadeDemocratica !== undefined || d.flags.precFirmezaDemocratica !== undefined) findings.push(`t33 security flags conflicting: ${JSON.stringify(d.flags)}`);
if (d.flags.precRepressaoNorte !== true || d.flags.precPactoNorte !== undefined || d.flags.precProtecaoIgreja !== undefined) findings.push(`t33 church flags conflicting: ${JSON.stringify(d.flags)}`);

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-p3/logs/ui-prec-report.json', JSON.stringify(out, null, 2));
for (const [k, v] of Object.entries(out.scenarios)) {
  console.log(`--- ${k}: title=${v.epilogueTitle ?? '-'} flags=${JSON.stringify(v.flags)}`);
  console.log('  report excerpt:', v.reportText.replace(/\n+/g, ' | ').slice(0, 500));
  if (v.epilogueSeeds) console.log('  seeds:', v.epilogueSeeds.replace(/\n+/g, ' | ').slice(0, 500));
}
console.log('findings:', findings);
console.log('consoleErrors:', consoleErrors);
await browser.close();
