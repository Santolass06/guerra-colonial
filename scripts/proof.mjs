import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = `${ROOT}proof`;
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}/`;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));

mkdirSync(OUT, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
  cwd: ROOT,
  stdio: ['ignore', 'pipe', 'pipe'],
});

async function waitForServer() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(BASE_URL);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await delay(250);
  }
  throw new Error('preview server did not start');
}

const shots = [];
const log = [];

async function main() {
  await waitForServer();
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT', deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

  const overflow = [];
  const shot = async (name, opts = {}) => {
    const file = `${OUT}/${name}.png`;
    await page.screenshot({ path: file, fullPage: opts.fullPage ?? false });
    shots.push(file);
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
      sx: window.scrollX,
    }));
    if (m.sw > m.iw || m.sx !== 0) overflow.push({ name, ...m });
  };

  const picks = {
    p_santa_maria: 'silencio',
    t0_cassanje: 'inspeccao',
    t0_marco: 'forca',
    t0_abrilada: 'assume',
    t1_gente: 'um_a_um',
    t1_chegada: 'locais',
    t1_onu: 'dialogo',
    t2_goa: 'poupar',
    t2_rostos: 'prometer_mais',
    t2_balanco: 'franqueza',
    t3_estudantes: 'recuar',
    t3_o_que_o_norte_pede: 'discurso',
    t3_reformas: 'apoiar',
    t4_leste: 'reforcar',
    t4_estudos: 'alfabetizar',
    t4_guerra: 'angolanos',
    t4_recepcao: 'reformas',
    t5_conselho: 'autonomia',
    t5_moreira: 'manter',
    t5_natal: 'quartel',
    priv_t0: 'cozinha',
    priv_t1: 'caminhada',
    priv_t2: 'falar_goa',
    priv_t3: 'semana',
    priv_t4: 'despedida',
    priv_t5: 'ceia',
    t6_tite: 'reforcar',
    t7_oua: 'contactos',
    t7_declaracao: 'consulta',
    t8_resolucao_183: 'amnistia',
    priv_t6: 'jantar',
    priv_t7: 'ouvir',
    priv_t8: 'mesa',
    t9_tridente: 'aprovar',
    t10_comando_bissau: 'quadricula',
    t11_chai: 'dialogo',
    t12_delgado: 'inquerito',
    t12_orgulhosamente: 'abertura',
    t13_aguia: 'aldeamentos',
    t14_udi: 'aderir',
    priv_t9: 'jantar',
    priv_t10: 'visitar',
    priv_t11: 'mesa',
    priv_t12: 'visitar',
    priv_t13: 'fundao',
    priv_t14: 'mesa',
    t15_unita: 'reforcar_leste',
    t16_recrutas: 'recrutar',
    t17_226: 'gesto',
    t18_emigracao: 'legalizar',
    t19_igreja: 'dialogo',
    t20_tete: 'dialogo',
    t20_cheias: 'brigadas',
    t22_spinola: 'apoiar',
    t22_queda: 'delegar',
    t23_cadeira_vazia: 'caetano',
    priv_t15: 'jantar',
    priv_t16: 'fundao',
    priv_t17: 'mesa',
    priv_t18: 'jantar',
    priv_t19: 'descanso',
    priv_t20: 'mesa',
    priv_t21: 'jantar',
    priv_t22: 'exame',
    priv_t23: 'ficcao',
    t24_primavera: 'abertura',
    t25_grandes_operacoes: 'autorizar',
    t26_lei_3_71: 'autonomia_real',
    t27_senghor: 'negociar',
    t28_cerco: 'reformar_carreira',
    t29_abril: 'acordo',
  };

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  // QA proof: a corrupt/legacy save must not crash the app; it is discarded with a notice.
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-save-v1', JSON.stringify({ version: 1, phase: 'report', reports: [], turn: 0 }));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  const notice = await page.locator('.start-notice').count();
  if (notice !== 1) throw new Error('corrupt save notice not shown');
  await page.waitForTimeout(500);
  await shot('00-corrupt-save-recovered');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.waitForTimeout(900);
  await shot('01-start');
  const startBrand = await page.evaluate(() => ({
    docTitle: document.title,
    h1: document.querySelector('.start-screen h1')?.textContent?.trim() ?? '',
    subtitle: document.querySelector('.start-subtitle')?.textContent?.trim() ?? '',
    kicker: document.querySelector('.start-kicker')?.textContent?.trim() ?? '',
  }));
  if (!startBrand.docTitle.includes('Quinto Império')) throw new Error('document title missing brand: ' + startBrand.docTitle);
  if (startBrand.h1 !== 'Quinto Império') throw new Error('start hero title mismatch: ' + startBrand.h1);
  if (startBrand.subtitle !== 'História de Semi-Ficção Portuguesa') throw new Error('start subtitle mismatch: ' + startBrand.subtitle);
  if (startBrand.kicker !== 'Livros I–VI · 1961–1976') throw new Error('start campaign line mismatch: ' + startBrand.kicker);

  // Credits modal from the start screen: bilingual sections, 23 photo/place rows, links, scroll,
  // bundled third-party notices file reachable, focus trap, Escape close and focus restored.
  const creditsBtn = page.locator('[data-testid="open-credits"]');
  if ((await creditsBtn.count()) !== 1) throw new Error('credits start button missing');
  await creditsBtn.focus();
  await creditsBtn.click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  const creditsInfo = await page.evaluate(() => {
    const d = document.querySelector('[data-testid="credits-modal"]');
    if (!d) return null;
    const id = d.getAttribute('aria-labelledby');
    const body = d.querySelector('.credits-body');
    return {
      role: d.getAttribute('role'),
      ariaModal: d.getAttribute('aria-modal'),
      labelExists: Boolean(id && document.getElementById(id)),
      focusInside: Boolean(document.activeElement?.closest('[role="dialog"]')),
      rows: d.querySelectorAll('.credits-row').length,
      portraitRows: d.querySelectorAll('[data-testid="credits-portrait-rows"] .credits-row').length,
      placeRows: d.querySelectorAll('[data-testid="credits-place-rows"] .credits-row').length,
      photoLinks: [...d.querySelectorAll('.credits-row a')].filter((a) => a.getAttribute('href')?.startsWith('https://')).length,
      scrollable: body ? body.scrollHeight > body.clientHeight : false,
      noticesHref: d.querySelector('[data-testid="credits-notices-link"]')?.getAttribute('href') ?? null,
    };
  });
  if (!creditsInfo || creditsInfo.role !== 'dialog' || creditsInfo.ariaModal !== 'true') throw new Error('credits modal semantics missing');
  if (!creditsInfo.labelExists) throw new Error('credits aria-labelledby does not resolve');
  if (!creditsInfo.focusInside) throw new Error('credits focus did not enter dialog');
  if (creditsInfo.rows !== 23 || creditsInfo.portraitRows !== 18 || creditsInfo.placeRows !== 5) {
    throw new Error('credits rows expected 18 portraits + 5 places = 23, got ' + JSON.stringify(creditsInfo));
  }
  if (creditsInfo.photoLinks < 18) throw new Error('credits photo source/licence links missing: ' + creditsInfo.photoLinks);
  if (!creditsInfo.scrollable) throw new Error('credits body is not scrollable');
  const creditsText = await page.locator('[data-testid="credits-modal"]').innerText();
  for (const needle of [
    'Fotografias históricas',
    'Ilustrações originais',
    'Fotografias de lugares',
    'Tipos de letra e bibliotecas de código aberto',
    'Fontes externas creditadas (RTP)',
    'Aviso histórico',
    'Acessibilidade',
    'Contacto e ligações',
    'André Santos (CEO)',
    'CC BY-SA 4.0',
    'Quinto Império — História de Semi-Ficção Portuguesa',
  ]) {
    if (!creditsText.includes(needle)) throw new Error('credits copy missing: ' + needle);
  }
  for (let i = 0; i < 10; i++) await page.keyboard.press('Tab');
  const creditsTrapped = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
  if (!creditsTrapped) throw new Error('credits focus escaped the dialog');
  const noticesCheck = await page.evaluate(async () => {
    const a = document.querySelector('[data-testid="credits-notices-link"]');
    if (!a) return { ok: false, status: 0, len: 0 };
    const r = await fetch(a.href);
    const text = await r.text();
    return { ok: r.ok, status: r.status, len: text.length, hasMit: text.includes('MIT License') };
  });
  if (!noticesCheck.ok || noticesCheck.len < 1000 || !noticesCheck.hasMit) {
    throw new Error('bundled third-party notices not reachable: ' + JSON.stringify(noticesCheck));
  }
  await page.waitForTimeout(250);
  await shot('01d-credits');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  const creditsRestored = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
  if (creditsRestored !== 'open-credits') throw new Error('credits focus not restored to trigger: ' + creditsRestored);
  log.push(`credits modal ok: 18 portraits + 5 places, ${creditsInfo.photoLinks} external links, bundled notices ${noticesCheck.status}/${noticesCheck.len}b, focus trap/Escape/restore`);
  // U4: closing Settings/Help from the start screen restores focus to the trigger (no jump to main h1).
  for (const [trigger, modal] of [['start-settings', '[data-testid="settings-modal"]'], ['start-help', '[data-testid="help-modal"]']]) {
    await page.locator(`[data-testid="${trigger}"]`).focus();
    await page.locator(`[data-testid="${trigger}"]`).click();
    await page.waitForSelector(modal);
    await page.keyboard.press('Escape');
    await page.waitForSelector(modal, { state: 'detached' });
    await page.waitForTimeout(120);
    const restoredTrigger = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
    if (restoredTrigger !== trigger) throw new Error(`modal focus not restored to ${trigger}: ${restoredTrigger}`);
  }
  log.push('start modal focus restore ok: Settings, Help, Credits; Help reachable from start');

  // Guided mode ("A História Original"): separate button, no choices, historical decision badge,
  // guided briefing note, read-only GuidedCouncil, report, and resumption from its own save key.
  const guidedBtn = page.locator('[data-testid="start-guided"]');
  if ((await guidedBtn.count()) !== 1) throw new Error('guided start button missing');
  const guidedBtnText = (await guidedBtn.innerText()).toLowerCase();
  if (!guidedBtnText.includes('a história original') || !guidedBtnText.includes('sem escolhas nem desvios')) {
    throw new Error('guided start button copy missing: ' + guidedBtnText.replace(/\s+/g, ' '));
  }
  if ((await page.getByRole('button', { name: 'Continuar', exact: true }).count()) !== 0) {
    throw new Error('campaign Continue must not appear for a guided-only save');
  }
  await page.waitForTimeout(400);
  await shot('01c-start-guided');
  await guidedBtn.click();
  await page.waitForSelector('.letter-sheet');
  if ((await page.locator('[data-testid="guided-pill"]').innerText()).trim().toLowerCase() !== 'modo guiado') {
    throw new Error('guided topbar pill missing on prologue');
  }
  const guidedKeys = await page.evaluate(() => ({
    campaign: localStorage.getItem('guerra-colonial-save-v1'),
    guided: localStorage.getItem('guerra-colonial-guided-v1'),
  }));
  if (guidedKeys.campaign !== null) throw new Error('guided mode wrote the campaign save key');
  if (!guidedKeys.guided || JSON.parse(guidedKeys.guided).guided !== true) throw new Error('guided save missing guided flag');
  await page.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(300);
  while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
    await page.locator('[data-action="next-beat"]').first().click();
    await page.waitForTimeout(110);
  }
  if ((await page.locator('.choice-btn').count()) !== 0) throw new Error('guided scene must not show choice buttons');
  await page.waitForSelector('[data-action="guided-choose"]');
  await page.waitForTimeout(250);
  const guidedCtaFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-action') ?? '');
  if (guidedCtaFocus !== 'guided-choose') throw new Error('guided-choose CTA did not receive focus: ' + guidedCtaFocus);
  await shot('02c-guided-scene');
  await page.locator('[data-action="guided-choose"]').click();
  await page.waitForSelector('.interlude-card');
  await page.waitForTimeout(60);
  const guidedInterludeFocus = await page.evaluate(() => document.activeElement?.tagName ?? '');
  if (guidedInterludeFocus !== 'H2') throw new Error('guided interlude heading not focused: ' + guidedInterludeFocus);
  const guidedBadgeInterlude = (await page.locator('[data-testid="guided-decision"]').innerText()).toLowerCase();
  if (!guidedBadgeInterlude.includes('decisão histórica') || !guidedBadgeInterlude.includes('silêncio')) {
    throw new Error('guided interlude badge missing historical decision: ' + guidedBadgeInterlude);
  }
  await page.locator('[data-action="interlude-continue"]').click();
  await page.waitForSelector('.outcome-panel');
  const guidedBadgeOutcome = (await page.locator('.outcome-panel [data-testid="guided-decision"]').innerText()).toLowerCase();
  if (!guidedBadgeOutcome.includes('decisão histórica')) throw new Error('guided outcome badge missing');
  await page.locator('[data-action="continue"]').click();
  await page.waitForSelector('.briefing-screen');
  const guidedBriefNote = (await page.locator('.briefing-screen [data-testid="guided-note"]').innerText()).toLowerCase();
  if (!guidedBriefNote.includes('modo guiado') || !guidedBriefNote.includes('sem escolhas nem desvios')) {
    throw new Error('guided briefing note missing: ' + guidedBriefNote);
  }
  await page.locator('[data-action="guided-open"]').click();
  for (let g = 0; g < 8; g++) {
    await page.waitForSelector('.scene-card');
    await page.waitForTimeout(250);
    while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
      await page.locator('[data-action="next-beat"]').first().click();
      await page.waitForTimeout(110);
    }
    if ((await page.locator('.choice-btn').count()) !== 0) throw new Error('guided turn-0 scene shows choices');
    await page.waitForSelector('[data-action="guided-choose"]');
    await page.waitForTimeout(50);
    const guidedLoopFocus = await page.evaluate(() => document.activeElement?.getAttribute('data-action') ?? '');
    if (guidedLoopFocus !== 'guided-choose') throw new Error('guided-choose CTA focus lost in guided loop: ' + guidedLoopFocus);
    await page.locator('[data-action="guided-choose"]').click();
    await page.waitForSelector('.interlude-card');
    await page.waitForTimeout(50);
    const guidedLoopInterlude = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (guidedLoopInterlude !== 'H2') throw new Error('guided interlude heading not focused: ' + guidedLoopInterlude);
    await page.locator('[data-testid="guided-decision"]').waitFor();
    await page.locator('[data-action="interlude-continue"]').click();
    await page.waitForSelector('.outcome-panel');
    await page.locator('[data-action="continue"]').click();
    await page.waitForTimeout(350);
    if ((await page.locator('[data-testid="guided-council"]').count()) > 0) break;
  }
  await page.waitForSelector('[data-testid="guided-council"]');
  await page.waitForTimeout(350);
  const guidedCouncil = page.locator('[data-testid="guided-council"]');
  if ((await guidedCouncil.locator('.request-option').count()) !== 0) throw new Error('guided council shows request options');
  if ((await guidedCouncil.locator('button').count()) !== 1) throw new Error('guided council must expose a single Continue CTA');
  if ((await guidedCouncil.locator('input, select, textarea').count()) !== 0) throw new Error('guided council must be read-only');
  const guidedCouncilText = (await guidedCouncil.innerText()).toLowerCase();
  for (const expected of [
    'a história segue o seu curso',
    'a picada entre uíge e sanza pombo',
    'conceder os 225 milhares de contos',
    'decisão histórica',
  ]) {
    if (!guidedCouncilText.includes(expected)) {
      throw new Error('guided council missing "' + expected + '": ' + guidedCouncilText.replace(/\s+/g, ' ').slice(0, 220));
    }
  }
  await shot('09g-guided-council');
  await page.locator('[data-action="guided-resolve"]').click();
  await page.waitForSelector('.report-screen');
  await page.waitForTimeout(300);
  const guidedResolveFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, cls: String(document.activeElement?.className ?? '') }));
  if (guidedResolveFocus.tag !== 'H1' || !guidedResolveFocus.cls.includes('section-title')) {
    throw new Error('guided council resolution did not focus the report heading: ' + JSON.stringify(guidedResolveFocus));
  }
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  const guidedResumeText = (await page.locator('[data-testid="start-guided"]').innerText()).toLowerCase();
  if (!guidedResumeText.includes('continuar')) throw new Error('guided start button does not indicate resume: ' + guidedResumeText.replace(/\s+/g, ' '));
  if ((await page.getByRole('button', { name: 'Continuar', exact: true }).count()) !== 0) {
    throw new Error('campaign Continue appeared after guided save');
  }
  await page.locator('[data-testid="start-guided"]').click();
  await page.waitForSelector('.report-screen');
  log.push('guided mode ok: separate start button, no choices, historical decision badge, guided briefing, read-only council, report and guided-only resume');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');

  // English language switch: interface and prologue translate; html lang follows; then switch back to PT.
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-en"]').click();
  await page.waitForTimeout(150);
  if ((await page.locator('#settings-title').innerText()) !== 'Settings') throw new Error('settings did not switch to English');
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') throw new Error('html lang not en after switching language');
  const newGovEn = page.getByRole('button', { name: 'New Government' });
  if ((await newGovEn.count()) !== 1) throw new Error('start screen did not switch to English');
  const startBrandEn = await page.evaluate(() => ({
    docTitle: document.title,
    h1: document.querySelector('.start-screen h1')?.textContent?.trim() ?? '',
    subtitle: document.querySelector('.start-subtitle')?.textContent?.trim() ?? '',
    kicker: document.querySelector('.start-kicker')?.textContent?.trim() ?? '',
  }));
  if (!startBrandEn.docTitle.includes('Quinto Império')) throw new Error('EN document title missing brand: ' + startBrandEn.docTitle);
  if (startBrandEn.h1 !== 'Quinto Império') throw new Error('EN start hero title mismatch: ' + startBrandEn.h1);
  if (startBrandEn.subtitle !== 'A Semi-Fictional History of Portugal') throw new Error('EN start subtitle mismatch: ' + startBrandEn.subtitle);
  if (startBrandEn.kicker !== 'Books I–VI · 1961–1976') throw new Error('EN start campaign line mismatch: ' + startBrandEn.kicker);
  await shot('01b-start-en');
  // Credits modal follows the EN language switch.
  await page.locator('[data-testid="open-credits"]').click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  const creditsEnText = await page.locator('[data-testid="credits-modal"]').innerText();
  for (const needle of [
    'Historical photographs',
    'Photograph: Manuel Alves de San Payo',
    'Historical disclaimer',
    'Published and owned by:',
    'Quinto Império — A Semi-Fictional History of Portugal',
  ]) {
    if (!creditsEnText.includes(needle)) throw new Error('EN credits copy missing: ' + needle);
  }
  await page.waitForTimeout(200);
  await shot('01e-credits-en');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  log.push('credits modal EN ok');
  await newGovEn.click();
  await page.waitForSelector('.letter-sheet');
  const prologueEn = await page.locator('.letter-title').innerText();
  if (!prologueEn.includes('President of the Council')) throw new Error('prologue did not switch to English: ' + prologueEn);
  await page.getByRole('button', { name: 'Open the office' }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(300);
  const sceneEnTitle = await page.locator('.scene-title').innerText();
  if (sceneEnTitle !== 'The missing liner') throw new Error('prologue scene did not switch to English: ' + sceneEnTitle);
  const sceneEnBeat = await page.locator('.beat').first().innerText();
  if (!sceneEnBeat.includes('telephone rings')) throw new Error('scene beat not in English: ' + sceneEnBeat.slice(0, 80));
  const sceneEnDocTitle = await page.title();
  if (!sceneEnDocTitle.includes('The missing liner')) throw new Error('EN document title not localized: ' + sceneEnDocTitle);
  if ((await page.locator('[data-testid="en-note"]').count()) !== 0) throw new Error('translated scene should not show fallback notice');
  await shot('02b-scene-santa-maria-en');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-pt"]').click();
  await page.waitForTimeout(150);
  if ((await page.locator('#settings-title').innerText()) !== 'Definições') throw new Error('settings did not switch back to Portuguese');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  const scenePtTitle = await page.locator('.scene-title').innerText();
  if (scenePtTitle !== 'O paquete desaparecido') throw new Error('scene did not return to Portuguese: ' + scenePtTitle);
  log.push('language switch ok: EN start/settings/prologue/scene, html lang=en -> back to PT');
  await page.waitForTimeout(450);
  log.push('prologue intro ok');
  await shot('03-scene-santa-maria');

  // Generic helper to resolve current scene: advance beats, optional term-link check, choose, interlude, outcome.
  let sceneCount = 0;
  let termLinkTested = false;
  const advanceBeats = async () => {
    let guard = 0;
    while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
      await page.locator('[data-action="next-beat"]').first().click();
      await page.waitForTimeout(140);
      if (++guard > 20) throw new Error('beat loop stuck');
    }
  };
  // Alternative events (triggered by historical sentiments) are queued before a turn's regular scenes.
  const altPicks = {
    'A causa do Rei': 'tolerar',
    'A greve que parou o Tejo': 'negociar',
    'A Igreja na rua': 'dialogar',
    'Os colonos levantados': 'negociar',
    'A Frente Democrática': 'dialogar',
    'A Liga da Nação': 'canalizar',
    'A Coroa como saída': 'republica_legal',
    'A Marcha da Maioria Silenciosa': 'pacto_norte_alt',
    'Todo o Poder aos Trabalhadores': 'conter_radicais',
    'O País Dividido': 'unidade_nacional',
  };
  const altTitles = new Set(Object.keys(altPicks));
  const altFired = [];
  const finishCurrentScene = async (title, pick, photoName) => {
    if (photoName) await shot(photoName);
    const beatsBefore = await page.locator('.beat').count();
    if ((await page.locator('.scene-blocks[aria-live="polite"]').count()) !== 1) throw new Error('scene beat live region missing in ' + title);
    await advanceBeats();
    const choicesVisible = await page.locator('.choice-btn').count();
    if (choicesVisible === 0) throw new Error('choices not visible after beats in ' + title);
    const choiceFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, cls: String(document.activeElement?.className ?? '') }));
    if (choiceFocus.tag !== 'DIV' || !choiceFocus.cls.includes('choices')) {
      throw new Error('focus did not move to the choices group after last beat in ' + title + ': ' + JSON.stringify(choiceFocus));
    }
    // Term-linking proof: click a terminology link inside the scene and check the Archive opens on that entry.
    if (!termLinkTested && (await page.locator('.scene-card .term-link').count()) > 0) {
      termLinkTested = true;
      const term = await page.locator('.scene-card .term-link').first().innerText();
      await page.locator('.scene-card .term-link').first().click();
      await page.waitForSelector('.archive-modal');
      const openedTitle = await page.locator('.archive-entry h3').innerText();
      log.push(`term link ok: "${term}" -> archive entry "${openedTitle}"`);
      await page.waitForTimeout(250);
      await shot('03c-term-link-archive');
      await page.keyboard.press('Escape');
      await page.waitForSelector('.archive-modal', { state: 'detached' });
      await page.waitForTimeout(80);
      const restoredTerm = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
      if (restoredTerm !== term.trim()) throw new Error('archive focus not restored to term link: ' + restoredTerm + ' vs ' + term);
    }
    await page.locator(`[data-choice="${pick}"]`).click();
    // Interlude "some days later" with the fictional aide, then the consequence.
    await page.waitForSelector('.interlude-card');
    await page.waitForTimeout(60);
    const interludeFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, id: document.activeElement?.id }));
    if (interludeFocus.tag !== 'H2' || interludeFocus.id !== 'interlude-heading') {
      throw new Error('interlude heading not focused in ' + title + ': ' + JSON.stringify(interludeFocus));
    }
    const interludeStatus = await page.locator('.scene-screen > [role="status"]').innerText();
    if (!interludeStatus.includes('Interlúdio')) throw new Error('interlude live announcement missing: ' + interludeStatus);
    if (photoName) {
      await page.waitForTimeout(300);
      await shot(photoName.replace(/^(\d+)-/, '$1a-interlude-'));
    }
    const days = await page.locator('.interlude-days').innerText();
    await page.locator('[data-action="interlude-continue"]').click();
    await page.waitForSelector('.outcome-panel');
    await page.waitForTimeout(60);
    const outcomeFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, id: document.activeElement?.id }));
    if (outcomeFocus.tag !== 'H2' || outcomeFocus.id !== 'outcome-heading') {
      throw new Error('outcome heading not focused in ' + title + ': ' + JSON.stringify(outcomeFocus));
    }
    const outcomeStatus = await page.locator('.scene-screen > [role="status"]').innerText();
    if (!outcomeStatus.includes('Consequência')) throw new Error('outcome live announcement missing: ' + outcomeStatus);
    if (photoName) {
      await page.waitForTimeout(300);
      await shot(photoName.replace(/^(\d+)-/, '$1b-'));
    }
    await page.locator('[data-action="continue"]').click();
    sceneCount++;
    log.push(`scene: ${title} (${beatsBefore}+ beats, ${days}) -> ${pick}`);
  };
  const resolveScene = async (photoName) => {
    // Resolve any triggered alternative events queued before the expected regular scene.
    for (let altGuard = 0; altGuard < 6; altGuard++) {
      await page.waitForSelector('.scene-card');
      await page.waitForTimeout(300);
      const altTitle = await page.locator('.scene-title').innerText();
      if (!altTitles.has(altTitle)) break;
      altFired.push(altTitle);
      const slug = altTitle
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      log.push(`alternative event fired: ${altTitle}`);
      await finishCurrentScene(altTitle, altPicks[altTitle], `73-alt-${altFired.length}-${slug}`);
      await page.waitForTimeout(300);
    }
    await page.waitForSelector('.scene-card');
    await page.waitForTimeout(300);
    const title = await page.locator('.scene-title').innerText();
    if (altTitles.has(title)) throw new Error('alternative event loop stuck: ' + title);
    const titleToPick = {
      'O paquete desaparecido': picks.p_santa_maria,
      'A revolta da Baixa do Cassange': picks.t0_cassanje,
      'O Norte de Angola': picks.t0_marco,
      'A Abrilada': picks.t0_abrilada,
      'Gente que vem de longe': picks.t1_gente,
      'As primeiras tropas': picks.t1_chegada,
      'Nova Iorque condena': picks.t1_onu,
      'Trinta e seis horas': picks.t2_goa,
      'O que se semeou': picks.t2_rostos,
      'O balanço do ano': picks.t2_balanco,
      'A Cidade Universitária': picks.t3_estudantes,
      'O que o Norte pede': picks.t3_o_que_o_norte_pede,
      'O Código e os colonos': picks.t3_reformas,
      'Estudos Gerais': picks.t4_estudos,
      'A guerrilha aprende': picks.t4_guerra,
      'Um brinde no Palácio Foz': picks.t4_recepcao,
      'Notícias do Leste': picks.t4_leste,
      'O Conselho Ultramarino': picks.t5_conselho,
      'O ministro incómodo': picks.t5_moreira,
      'O Natal de 1962': picks.t5_natal,
      'A casa de São Bento': picks.priv_t0,
      'O café do Dr. Antero': picks.priv_t1,
      'A cadeira à mesa': picks.priv_t2,
      'A carta de D. Helena': picks.priv_t3,
      'O último serviço do Sr. Rebola': picks.priv_t4,
      'A última ceia do ano': picks.priv_t5,
      Tite: picks.t6_tite,
      'Os setenta e quatro anos': picks.priv_t6,
      'A voz da África': picks.t7_oua,
      'Não está para venda': picks.t7_declaracao,
      'A discussão na sala': picks.priv_t7,
      'Onze de Dezembro': picks.t8_resolucao_183,
      'O Natal de 1963': picks.priv_t8,
      Tridente: picks.t9_tridente,
      'Os setenta e cinco anos': picks.priv_t9,
      'Comando unido em Bissau': picks.t10_comando_bissau,
      'A semana sem D. Emília': picks.priv_t10,
      Chai: picks.t11_chai,
      'O Natal de 1964': picks.priv_t11,
      'Treze de Fevereiro': picks.t12_delgado,
      'Orgulhosamente sós': picks.t12_orgulhosamente,
      'O coração do Dr. Antero': picks.priv_t12,
      Águia: picks.t13_aguia,
      'A cadeira vazia': picks.priv_t13,
      'Onze de Novembro': picks.t14_udi,
      'O Natal de 1965': picks.priv_t14,
      'Tchocué do Muangai': picks.t15_unita,
      'Os setenta e sete anos': picks.priv_t15,
      'Tropas da terra': picks.t16_recrutas,
      'Uma semana no Fundão': picks.priv_t16,
      'Resolução 226': picks.t17_226,
      'O Natal de 1966': picks.priv_t17,
      'Os que partem': picks.t18_emigracao,
      'Os setenta e oito anos': picks.priv_t18,
      'A Igreja dividida': picks.t19_igreja,
      'As mãos de D. Emília': picks.priv_t19,
      'Sector F': picks.t20_tete,
      'As cheias': picks.t20_cheias,
      'O Natal de 1967': picks.priv_t20,
      'Os setenta e nove anos': picks.priv_t21,
      'Spínola em Bissau': picks.t22_spinola,
      'A queda no Estoril': picks.t22_queda,
      'O quarto do Estoril': picks.priv_t22,
      'A Cadeira Vazia': picks.t23_cadeira_vazia,
      'O jornal de D. Emília': picks.priv_t23,
      'A Primavera': picks.t24_primavera,
      'O Ano das Grandes Operações': picks.t25_grandes_operacoes,
      'Autonomia progressiva': picks.t26_lei_3_71,
      'O Plano de Senghor': picks.t27_senghor,
      'O Cerco': picks.t28_cerco,
      'O 25 de Abril': picks.t29_abril,
      'A Junta de Salvação Nacional': 'governo_moderado',
      'A maioria silenciosa': 'compromisso_belém',
      'Onze de Março': 'moderar_11_marco',
      'O Pacto e as eleições': 'pacto_eleicoes',
      'A Assembleia Constituinte': 'respeitar_urnas',
      'O regresso': 'integrar',
      'O Verão Quente': 'defender_legalidade',
      '25 de Novembro': 'nove_vitoria',
      'A Constituição': 'constituicao_compromisso',
      '25 de Abril de 1976': 'eleicoes_1976',
    };
    const pick = titleToPick[title] ?? (await page.locator('.choice-btn').first().getAttribute('data-choice'));
    await finishCurrentScene(title, pick, photoName);
    return title;
  };

  await resolveScene('04-scene-santa-maria');

  // Now turn 0 briefing
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(500);
  await shot('05-briefing-1961-I');
  const briefCue = await page.locator('[data-testid="briefing-scene-cue"]').innerText();
  if (!briefCue.includes('4 cenas')) throw new Error('briefing scene cue missing or wrong: ' + briefCue);
  const briefCtaText = await page.locator('.briefing-cta button').innerText();
  if (!briefCtaText.toLowerCase().includes('continuar o trimestre')) throw new Error('briefing CTA label not clarified: ' + briefCtaText);
  log.push('briefing CTA + scene cue ok: ' + briefCue.replace(/\s+/g, ' '));
  // Turn-0 briefing is fully translated: switch to EN, check newspaper lead/memo, then back to PT.
  const leadPt = await page.locator('.newspaper-lead').innerText();
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-en"]').click();
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  if ((await page.locator('.newspaper-lead').innerText()) !== 'THE SANTA MARIA IS STILL MISSING') throw new Error('turn-0 briefing lead not in English');
  if (!(await page.locator('.briefing-screen h1').innerText()).includes('January — April 1961')) throw new Error('turn-0 briefing period not in English');
  if ((await page.locator('[data-testid="en-note"]').count()) !== 0) throw new Error('translated turn-0 briefing should not show fallback notice');
  const memoEn = await page.locator('.memo-subject').innerText();
  if (!memoEn.includes('Province of Angola')) throw new Error('turn-0 memo not in English: ' + memoEn);
  await shot('05b-briefing-1961-I-en');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  await page.locator('[data-testid="lang-pt"]').click();
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
  if ((await page.locator('.newspaper-lead').innerText()) !== leadPt) throw new Error('briefing did not return to Portuguese');
  log.push('EN narrative ok: turn-0 briefing lead/memo translated -> back to PT');
  log.push('briefing 1961-I ok');
  // Historical sentiments card: six currents, including the monarchists, with bands.
  const sentimentRows = await page.locator('[data-testid="sentiments-card"] .sentiment-row').count();
  if (sentimentRows !== 6) throw new Error('expected 6 historical sentiments on the briefing, got ' + sentimentRows);
  const sentimentText = await page.locator('[data-testid="sentiments-card"]').innerText();
  if (!sentimentText.includes('Monárquicos e Causa do Rei')) throw new Error('monarchist sentiment missing from briefing: ' + sentimentText.slice(0, 120));
  if (!sentimentText.includes('Sentimentos históricos')) throw new Error('sentiments card title missing');
  const monarBand = await page.locator('[data-sentiment="monarquicos"] .sentiment-band').innerText();
  if (!/latente/i.test(monarBand)) throw new Error('unexpected monarchist band at start: ' + monarBand);
  await page.locator('[data-testid="sentiments-card"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await shot('05c-briefing-sentiments');
  await page.evaluate(() => window.scrollTo(0, 0));
  log.push('historical sentiments card ok: 6 currents (monarchists: ' + monarBand.replace(/\s+/g, ' ').trim() + ')');

  const requestPicks = {
    req_estrada: 'sim',
    req_helicopteros: 'parcial',
    req_missoes: 'sim',
    req_escola: 'sim',
    req_milicias: 'nao',
    req_pide: 'nao',
    req_estudantes: 'sim',
    req_guine_defesa: 'sim',
    req_mendes_licencas: 'sim',
    req_silvino_aldeamentos: 'sim',
    req_mbala_professores: 'sim',
    req_nogueira_183: 'amnistia',
    req_aida_nomes: 'sim',
    req_mendes_enfermaria: 'parcial',
    req_mbala_livros: 'parcial',
    req_schulz_quadricula: 'parcial',
    req_silvino_leste: 'parcial',
    req_almeida_norte: 'parcial',
    req_aida_feridos: 'parcial',
    req_lobo_delgado: 'nao',
    req_padre_escolas_1965: 'parcial',
    req_almeida_planalto: 'parcial',
    req_amelia_escola: 'parcial',
    req_nogueira_udi: 'sancoes',
    req_mendes_natal_1965: 'parcial',
    req_mendes_unita: 'parcial',
    req_mbala_bolsas: 'parcial',
    req_schulz_tropas: 'parcial',
    req_aida_desertores: 'amnistia',
    req_nogueira_226: 'gesto',
    req_rebocho_1966: 'parcial',
    req_rebocho_leste: 'parcial',
    req_padre_1967: 'parcial',
    req_lobo_mocambique: 'nao',
    req_amelia_1967: 'parcial',
    req_almeida_tete: 'parcial',
    req_aida_cheias: 'parcial',
    req_schulz_1968: 'parcial',
    req_mbala_1968: 'parcial',
    req_spinola_guine: 'parcial',
    req_rebocho_1968: 'parcial',
    req_nogueira_1968: 'abertura',
    req_mbala_escola_1968: 'parcial',
    req_mbala_1969: 'parcial',
    req_mendes_1969: 'parcial',
    req_spinola_1970: 'parcial',
    req_rebocho_1970: 'parcial',
    req_aida_1971: 'servico_civico',
    req_lobo_1971: 'nao',
    req_senghor_1972: 'negociar',
    req_amelia_1972: 'parcial',
    req_mendes_1973: 'rever',
    req_mbala_1973: 'parcial',
    req_mendes_1974: 'parcial',
    req_mbala_1974: 'parcial',
    req_prec_pcp: 'incluir',
    req_prec_descolonizacao: 'negociar',
    req_prec_seguranca: 'limitar',
    req_prec_economia: 'moderar',
    req_prec_resultados: 'governar_ps',
    req_prec_retornados: 'acolher',
    req_prec_verao: 'legalidade',
    req_prec_norte: 'pacto_norte',
    req_prec_constituicao: 'compromisso',
    req_prec_presidencia: 'eleicoes',
  };
  const resolveTheatre = async (photoName, expectations = [], expectationsByTitle = {}) => {
    let guard = 0;
    while ((await page.locator('.theatre-screen').count()) > 0) {
      await page.waitForSelector('.theatre-screen');
      await page.waitForTimeout(350);
      const title = await page.locator('.theatre-screen .section-title').innerText();
      if (photoName && guard === 0) await shot(photoName);
      const timeline = await page.locator('[data-testid="theatre-timeline"]').innerText();
      if (timeline.trim().length < 20) throw new Error('theatre timeline missing for ' + title);
      let beats = 0;
      if (guard === 1 && (await page.locator('[data-action="skip-theatre"]').count()) > 0) {
        await page.locator('[data-action="skip-theatre"]').click();
        log.push('theatre skip-to-verification exercised: ' + title);
      } else {
        while ((await page.locator('[data-action="theatre-next-beat"]').count()) > 0 && beats < 15) {
          await page.locator('[data-action="theatre-next-beat"]').first().click();
          await page.waitForTimeout(130);
          beats++;
          if (beats === 1 && photoName && guard === 0) await shot(photoName.replace(/-scene-/, '-theatre-beat-'));
        }
      }
      await page.waitForSelector('[data-testid="theatre-verification"]');
      await page.waitForTimeout(60);
      const verifyFocus = await page.evaluate(() => {
        const el = document.activeElement;
        return { tag: el?.tagName ?? '', id: el?.id ?? '', inVerify: Boolean(el?.closest('[data-testid="theatre-verification"]')) };
      });
      if (verifyFocus.tag !== 'H2' || verifyFocus.id !== 'theatre-verify-heading' || !verifyFocus.inVerify) {
        throw new Error('theatre verification heading not focused after ' + title + ': ' + JSON.stringify(verifyFocus));
      }
      const verifyStatus = await page.locator('.theatre-screen > [role="status"]').innerText();
      if (!verifyStatus.includes('Verificação da fase')) throw new Error('theatre verification live announcement missing: ' + verifyStatus);
      const verify = await page.locator('[data-testid="theatre-verification"]').innerText();
      if (!verify.includes('Verificação da fase') || !verify.includes('Progresso verificado')) {
        throw new Error('theatre verification incomplete: ' + verify.slice(0, 120));
      }
      const expectedList = [...(guard === 0 ? expectations : []), ...(expectationsByTitle[title] ?? [])];
      if (expectedList.length > 0) {
        const screenText = `${title}\n${timeline}\n${verify}`;
        for (const expected of expectedList) {
          if (!screenText.includes(expected)) {
            throw new Error(`theatre screen missing "${expected}" for ${title}: ${screenText.replace(/\s+/g, ' ').slice(0, 220)}`);
          }
        }
      }
      if (photoName && guard === 0) await shot(photoName.replace(/-scene-/, '-theatre-verify-'));
      log.push(`theatre: ${title} (${beats} beats) -> ${verify.replace(/\s+/g, ' ').slice(0, 170)}`);
      await page.locator('[data-action="next-theatre"]').click();
      await page.waitForTimeout(700);
      if (++guard > 8) throw new Error('theatre loop stuck');
    }
  };

  const ordersForTurn = async (turn) => {
    await page.waitForSelector('.warroom-screen');
    await page.waitForTimeout(350);
    if (turn === 0) {
      const wrLayout = await page.evaluate(() => {
        const budget = document.querySelector('.budget-panel')?.getBoundingClientRect();
        const requests = document.querySelector('.requests-panel')?.getBoundingClientRect();
        return {
          budgetBeforeRequests: Boolean(budget && requests && budget.top < requests.top),
          budgetPosition: document.querySelector('.budget-panel') ? getComputedStyle(document.querySelector('.budget-panel')).position : '',
          resolveStatus: document.querySelector('[data-testid="resolve-status"]')?.textContent ?? '',
          reservesLive: document.querySelector('[data-testid="reserves-after"]')?.getAttribute('aria-live') ?? '',
          warnLive: document.querySelector('.warroom-screen .warn-line')?.getAttribute('aria-live') ?? '',
          metersRole: document.querySelector('.topbar-meters')?.getAttribute('role') ?? '',
          metersLabel: document.querySelector('.topbar-meters')?.getAttribute('aria-label') ?? '',
          sub: document.querySelector('.warroom-screen .section-sub')?.textContent ?? '',
        };
      });
      if (!wrLayout.budgetBeforeRequests || wrLayout.budgetPosition !== 'sticky') throw new Error('budget panel not above requests/sticky: ' + JSON.stringify(wrLayout));
      if (!/Faltam 7 pedidos/.test(wrLayout.resolveStatus)) throw new Error('remaining requests counter missing near Resolve: ' + wrLayout.resolveStatus);
      if (wrLayout.reservesLive !== 'polite' || wrLayout.warnLive !== 'polite') throw new Error('budget validation live regions missing: ' + JSON.stringify(wrLayout));
      if (wrLayout.metersRole !== 'group' || wrLayout.metersLabel !== 'Indicadores nacionais') throw new Error('topbar meters semantics missing: ' + JSON.stringify(wrLayout));
      if (wrLayout.sub.includes('operações')) throw new Error('turn-0 copy mentions operations when none are available: ' + wrLayout.sub);
      log.push('warroom clarity ok: budget above requests/sticky, resolve counter, live warnings, meters group');
      await shot('08-warroom-requests');
      // Archive opened from a term link mid-WarRoom restores focus to that term trigger.
      const warTerm = page.locator('.warroom-screen .term-link').first();
      if ((await warTerm.count()) > 0) {
        const warTermText = (await warTerm.innerText()).trim();
        await warTerm.click();
        await page.waitForSelector('.archive-modal');
        await page.keyboard.press('Escape');
        await page.waitForSelector('.archive-modal', { state: 'detached' });
        await page.waitForTimeout(80);
        const restoredWarTerm = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
        if (restoredWarTerm !== warTermText) throw new Error('warroom archive focus not restored to term: ' + restoredWarTerm + ' vs ' + warTermText);
        log.push('warroom term-link archive focus restore ok: ' + warTermText);
      }
      // Turn-0 requests and options are translated: switch to EN, check the first card, then back to PT.
      await page.getByRole('button', { name: 'Definições' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      await page.locator('[data-testid="lang-en"]').click();
      await page.waitForTimeout(150);
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      const reqTitleEn = await page.locator('[data-request-card="req_estrada"] .request-title').innerText();
      if (reqTitleEn !== 'The track between Uíge and Sanza Pombo') throw new Error('turn-0 request not in English: ' + reqTitleEn);
      const optEn = await page.locator('[data-request-card="req_estrada"] .request-option').first().innerText();
      if (!optEn.includes('Grant the 225 thousand contos')) throw new Error('turn-0 request option not in English: ' + optEn.slice(0, 80));
      const warEnText = await page.locator('.warroom-screen').innerText();
      if (!warEnText.includes('Reserved funds available') || !warEnText.includes('Requests answered') || !warEnText.includes('requests still unanswered')) {
        throw new Error('EN warroom budget labels missing');
      }
      await shot('08b-warroom-requests-en');
      await page.getByRole('button', { name: 'Settings' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      await page.locator('[data-testid="lang-pt"]').click();
      await page.waitForTimeout(150);
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      if (!(await page.locator('[data-request-card="req_estrada"] .request-title').innerText()).includes('picada')) throw new Error('request did not return to Portuguese');
      log.push('EN requests ok: turn-0 request title/option translated -> back to PT');
      // U6: 200% in-app text scale on WarRoom — options wrap without clipping, topbar unpinned, no overflow.
      await page.getByRole('button', { name: 'Definições' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      for (let i = 0; i < 8; i++) {
        if (await page.locator('[data-testid="font-inc"]').isDisabled()) break;
        await page.locator('[data-testid="font-inc"]').click();
      }
      const scaleAtMax = await page.locator('[data-testid="font-scale-value"]').innerText();
      if (scaleAtMax !== '200%' || !(await page.locator('[data-testid="font-inc"]').isDisabled())) {
        throw new Error('text scale did not reach 200% with disabled limit: ' + scaleAtMax);
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      await page.waitForTimeout(250);
      const war200 = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        clippedOptions: [...document.querySelectorAll('.request-option')].filter((el) => el.scrollWidth > el.clientWidth + 1).length,
        topbarPosition: getComputedStyle(document.querySelector('.topbar')).position,
        scrollPadding: getComputedStyle(document.documentElement).scrollPaddingTop,
        budgetPosition: getComputedStyle(document.querySelector('.budget-panel')).position,
      }));
      if (war200.overflow || war200.clippedOptions > 0 || war200.topbarPosition !== 'static' || war200.scrollPadding !== '0px' || war200.budgetPosition !== 'static') {
        throw new Error('200% WarRoom reflow/topbar failed: ' + JSON.stringify(war200));
      }
      await shot('08s-warroom-200');
      await page.getByRole('button', { name: 'Definições' }).click();
      await page.waitForSelector('[data-testid="settings-modal"]');
      await page.locator('[data-testid="font-reset"]').click();
      if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '100%' || !(await page.locator('[data-testid="font-reset"]').isDisabled())) {
        throw new Error('text scale reset to 100% failed');
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });
      log.push('text scale 200% WarRoom + reset 100% ok: ' + JSON.stringify(war200));
    }
    // Answer every request of the quarter.
    const cards = page.locator('[data-request-card]');
    const n = await cards.count();
    for (let i = 0; i < n; i++) {
      const reqId = await cards.nth(i).getAttribute('data-request-card');
      const pick = requestPicks[reqId] ?? 'parcial';
      const btn = cards.nth(i).locator(`[data-request="${reqId}"][data-option="${pick}"]`);
      if ((await btn.count()) > 0) await btn.click();
      else await cards.nth(i).locator(`[data-request="${reqId}"]`).first().click();
      await page.waitForTimeout(80);
    }
    const cont = turn === 0 ? 3 : turn <= 2 ? 1 : 0;
    for (let i = 0; i < cont; i++) await page.getByRole('button', { name: 'Aumentar contingente' }).click();
    if (turn === 1) {
      const op = page.locator('[data-op="op_norte"]');
      if (!(await op.isEnabled())) throw new Error('op_norte unavailable in 1961 II');
      await op.click();
      await page.waitForSelector('[data-plan-panel="op_norte"]');
      const viriatoPlan = await page.locator('[data-plan-panel="op_norte"]').innerText();
      if (!viriatoPlan.includes('Plano da operação') || !viriatoPlan.includes('Previsão')) {
        throw new Error('Viriato plan panel incomplete: ' + viriatoPlan.slice(0, 140));
      }
      if (viriatoPlan.includes('Operação secreta')) throw new Error('Viriato public plan panel shows secret warning');
      if (!viriatoPlan.includes('Custo no Tesouro:') || !viriatoPlan.includes('milhares de contos')) {
        throw new Error('Viriato plan summary units missing: ' + viriatoPlan.slice(-180));
      }
      const planSemantics = await page.evaluate(() => {
        const panel = document.querySelector('[data-plan-panel="op_norte"]');
        const title = panel?.querySelector('.op-plan-title');
        const group = panel?.querySelector('.plan-options');
        const labelId = group?.getAttribute('aria-labelledby') ?? '';
        return {
          titleTag: title?.tagName ?? '',
          groupRole: group?.getAttribute('role') ?? '',
          labelExists: Boolean(labelId && document.getElementById(labelId)),
        };
      });
      if (planSemantics.titleTag !== 'H3' || planSemantics.groupRole !== 'group' || !planSemantics.labelExists) {
        throw new Error('plan heading/group semantics missing: ' + JSON.stringify(planSemantics));
      }
      await page.waitForTimeout(200);
      await shot('08c-plan-viriato');
      log.push('Viriato plan panel ok: public funding/command/intel forecast, H3 title, labelled option group, summary units');
    }
    if (turn === 4) {
      const op = page.locator('[data-op="op_fronteira"]');
      if (await op.isEnabled()) await op.click();
    }
    if (turn === 6) {
      const op = page.locator('[data-op="op_guine_patrulhas"]');
      if (!(await op.isEnabled())) throw new Error('op_guine_patrulhas unavailable in 1963 I');
      await op.click();
    }
    if (turn === 7) {
      await page.getByRole('button', { name: 'Aumentar Ocupação e controlo' }).click();
      await page.waitForTimeout(90);
      await page.getByRole('button', { name: 'Aumentar Ocupação e controlo' }).click();
      await page.waitForTimeout(90);
      const op = page.locator('[data-op="op_aldeamentos"]');
      if (!(await op.isEnabled())) throw new Error('op_aldeamentos unavailable in 1963 II');
      await op.click();
    }
    if (turn === 9) {
      const op = page.locator('[data-op="op_tridente"]');
      if (!(await op.isEnabled())) throw new Error('op_tridente unavailable in 1964 I');
      await op.click();
      await page.waitForSelector('[data-plan-panel="op_tridente"]');
      const planText = await page.locator('[data-plan-panel="op_tridente"]').innerText();
      if (!planText.includes('Plano da operação') || !planText.includes('Previsão')) throw new Error('Tridente plan panel incomplete: ' + planText.slice(0, 120));
      await page.waitForTimeout(200);
      await shot('08e-plan-tridente');
      await page.locator('[data-plan-panel="op_tridente"] [data-plan-intel="reforcada"]').click();
      await page.waitForTimeout(120);
      const pressed = await page.locator('[data-plan-panel="op_tridente"] [data-plan-intel="reforcada"]').getAttribute('aria-pressed');
      if (pressed !== 'true') throw new Error('plan intel selection did not update');
      await shot('08e2-plan-tridente-reforcada');
      await page.locator('[data-plan-panel="op_tridente"] [data-plan-intel="normal"]').click();
      await page.waitForTimeout(120);
      log.push('Tridente plan panel ok: forecast, intel toggle and reset to historical plan');
    }
    if (turn === 13) {
      const op = page.locator('[data-op="op_aguia"]');
      if (!(await op.isEnabled())) throw new Error('op_aguia unavailable in 1965 II');
      await op.click();
    }
    if (turn === 15) {
      const g = page.locator('[data-op="op_grifo"]');
      if (!(await g.isEnabled())) throw new Error('op_grifo unavailable in 1966 I');
      await g.click();
      await page.waitForSelector('[data-plan-panel="op_grifo"]');
      const grifoPlan = await page.locator('[data-plan-panel="op_grifo"]').innerText();
      if (!grifoPlan.includes('Plano da operação') || !grifoPlan.includes('Previsão')) {
        throw new Error('Grifo plan panel incomplete: ' + grifoPlan.slice(0, 140));
      }
      if (grifoPlan.includes('Operação secreta') || grifoPlan.includes('Risco de exposição')) {
        throw new Error('Grifo discreet plan panel should not show secrecy/cover section');
      }
      await page.waitForTimeout(150);
      await shot('08g-plan-grifo');
      log.push('Grifo plan panel ok: discreet operation without cover/risk block');
      await page.waitForTimeout(80);
      const a = page.locator('[data-op="op_africanizacao"]');
      if (!(await a.isEnabled())) throw new Error('op_africanizacao unavailable in 1966 I');
      await a.click();
      await page.waitForSelector('[data-plan-panel="op_africanizacao"]');
      const africanizacaoPlan = await page.locator('[data-plan-panel="op_africanizacao"]').innerText();
      if (
        !africanizacaoPlan.includes('Plano da operação') ||
        !africanizacaoPlan.includes('Previsão') ||
        africanizacaoPlan.includes('Operação secreta') ||
        africanizacaoPlan.includes('Risco de exposição')
      ) {
        throw new Error('Africanização public plan panel incomplete: ' + africanizacaoPlan.replace(/\s+/g, ' ').slice(0, 160));
      }
      log.push('Africanização plan panel ok: public funding/command/intel forecast');
    }
    if (turn === 20) {
      const t = page.locator('[data-op="op_tete"]');
      if (!(await t.isEnabled())) throw new Error('op_tete unavailable in 1967 III');
      await t.click();
      await page.waitForSelector('[data-plan-panel="op_tete"]');
      const tetePlan = await page.locator('[data-plan-panel="op_tete"]').innerText();
      if (
        !tetePlan.includes('Plano da operação') ||
        !tetePlan.includes('Previsão') ||
        tetePlan.includes('Operação secreta') ||
        tetePlan.includes('Risco de exposição')
      ) {
        throw new Error('Sector F public plan panel incomplete: ' + tetePlan.replace(/\s+/g, ' ').slice(0, 160));
      }
      log.push('Sector F plan panel ok: public funding/command/intel forecast');
    }
    if (turn === 25) {
      const n = page.locator('[data-op="op_no_gordio"]');
      if (!(await n.isEnabled())) throw new Error('op_no_gordio unavailable in 1970');
      await n.click();
      await page.waitForTimeout(80);
      const m = page.locator('[data-op="op_mar_verde"]');
      if (!(await m.isEnabled())) throw new Error('op_mar_verde unavailable in 1970');
      await m.click();
      await page.waitForSelector('[data-plan-panel="op_mar_verde"]');
      const mvPlan = await page.locator('[data-plan-panel="op_mar_verde"]').innerText();
      if (!mvPlan.includes('Operação secreta') || !mvPlan.includes('Risco de exposição')) throw new Error('Mar Verde secret plan panel incomplete: ' + mvPlan.slice(0, 140));
      await page.locator('[data-plan-panel="op_mar_verde"] [data-plan-cover="comercial"]').click();
      await page.waitForTimeout(100);
      await page.locator('[data-plan-panel="op_mar_verde"] [data-plan-cover="negacao"]').click();
      await page.waitForTimeout(100);
      await shot('08f-plan-mar-verde');
      log.push('Mar Verde secret plan panel ok: cover options, exposure forecast and historical plan restored');
    }
    if (turn === 27) {
      const m = page.locator('[data-op="op_marosca"]');
      if (!(await m.isEnabled())) throw new Error('op_marosca unavailable in 1972');
      await m.click();
      await page.waitForSelector('[data-plan-panel="op_marosca"]');
      const maroscaPlan = await page.locator('[data-plan-panel="op_marosca"]').innerText();
      if (
        !maroscaPlan.includes('Operação secreta') ||
        !maroscaPlan.includes('Risco de exposição') ||
        !maroscaPlan.includes('Sem comunicado público')
      ) {
        throw new Error('Marosca secret plan panel incomplete: ' + maroscaPlan.slice(0, 160));
      }
      const summary = page.locator('[data-plan-panel="op_marosca"] .plan-summary');
      const summaryBefore = await summary.innerText();
      if (!summaryBefore.includes('Risco de exposição: Elevado')) {
        throw new Error('Marosca historical plan risk band is not Elevado: ' + summaryBefore);
      }
      if (!summaryBefore.includes('Custo no Tesouro:') || !summaryBefore.includes('Fundos reservados:') || !summaryBefore.includes('milhares de contos')) {
        throw new Error('Marosca plan summary units missing: ' + summaryBefore);
      }
      await page.waitForTimeout(150);
      await shot('08h-plan-marosca');
      await page.locator('[data-plan-panel="op_marosca"] [data-plan-cover="rotina"]').click();
      await page.waitForTimeout(150);
      const summaryRoutine = await summary.innerText();
      if (!summaryRoutine.includes('Risco de exposição: Crítico')) {
        throw new Error('Marosca routine cover did not raise risk to Crítico: ' + summaryRoutine);
      }
      await shot('08h2-plan-marosca-risco');
      await page.locator('[data-plan-panel="op_marosca"] [data-plan-cover="sem_comunicado"]').click();
      await page.waitForTimeout(150);
      const summaryRestored = await summary.innerText();
      if (!summaryRestored.includes('Risco de exposição: Elevado')) {
        throw new Error('Marosca historical cover did not restore risk band: ' + summaryRestored);
      }
      const pressedCover = await page.locator('[data-plan-panel="op_marosca"] [data-plan-cover="sem_comunicado"]').getAttribute('aria-pressed');
      if (pressedCover !== 'true') throw new Error('Marosca historical cover not restored');
      log.push('Marosca secret plan panel ok: cover toggle Elevado <-> Crítico, historical plan restored');
    }
    await page.waitForTimeout(300);
    await shot(`09-warroom-filled-t${turn}`);
    await page.locator('[data-action="resolve"]').click();
    await page.waitForSelector('.report-screen');
    await page.waitForTimeout(450);
    await shot(`10-report-t${turn}`);
    log.push(`turn ${turn} resolved (requests answered: ${n})`);
    await page.locator('[data-action="next-turn"]').click();
  };

  // Turn 0
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene(); // Cassanje
  await resolveScene('06-scene-norte-angola'); // Norte
  await resolveScene('07-scene-abrilada'); // Abrilada
  await resolveScene('24-scene-casa-sao-bento'); // private life: the house of São Bento
  await ordersForTurn(0);

  // Turn 1 (briefing now carries the delayed letters from the first requests)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('11-briefing-1961-II');
  const lettersCount = await page.locator('.inbox-letter').count();
  if (lettersCount < 4) throw new Error('expected delayed letters in inbox, got ' + lettersCount);
  log.push(`inbox letters at turn 1: ${lettersCount}`);
  // Private-life card reflects the previous quarter's choice at São Bento.
  const privSaude = await page.locator('[data-testid="private-saude"]').innerText();
  const privCasa = await page.locator('[data-testid="private-casa"]').innerText();
  if (privCasa !== 'Aquecida') throw new Error('expected private casa Aquecida after t0 cozinha, got ' + privCasa);
  log.push(`private card at turn 1: saúde=${privSaude}, casa=${privCasa}`);
  const bondRows = await page.locator('.bond-row').count();
  if (bondRows !== 4) throw new Error('expected 4 relationship bonds in briefing, got ' + bondRows);
  log.push('bonds at turn 1: ' + (await page.locator('.bond-row .bond-level').allInnerTexts()).join(', '));
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('11b-scene-gente-que-vem-de-longe');
  await resolveScene();
  await resolveScene();
  await resolveScene('25-scene-cafe-dr-antero');
  await ordersForTurn(1);
  await resolveTheatre('71f-scene-viriato', ['Viriato — as colunas para Nambuangongo', 'Nambuangongo']);

  // Turn 2 (also help, save, menu and archive proofs at briefing)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  // Ajuda (legend of indicators)
  await page.getByRole('button', { name: 'Ajuda: como ler os indicadores' }).click();
  await page.waitForSelector('.help-modal'.replace('.help-modal', '[data-testid="help-modal"]'));
  await page.waitForTimeout(250);
  await shot('12a-help');
  await page.getByRole('button', { name: 'Entendido' }).click();
  await page.waitForSelector('[data-testid="help-modal"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const helpRestored = await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? '').trim());
  if (!helpRestored.includes('Ajuda')) throw new Error('help focus not restored to trigger: ' + helpRestored);
  // In-game Credits access from Help: opens over the briefing without leaving the run.
  await page.getByRole('button', { name: 'Ajuda: como ler os indicadores' }).click();
  await page.waitForSelector('[data-testid="help-modal"]');
  await page.locator('[data-testid="help-open-credits"]').click();
  await page.waitForSelector('[data-testid="credits-modal"]');
  if ((await page.locator('.briefing-screen').count()) !== 1) throw new Error('in-game credits left the current run');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  if ((await page.locator('.briefing-screen').count()) !== 1) throw new Error('closing in-game credits left the briefing');
  log.push('in-game credits modal reachable from Help without leaving the run');
  // Guardar toast
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await page.waitForSelector('.toast');
  log.push('save toast ok: ' + (await page.locator('.toast').innerText()));
  // Menu -> title -> Continuar resumes the same briefing
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.waitForSelector('.start-screen');
  await page.waitForTimeout(300);
  await shot('12m-menu');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  log.push('menu -> continuar resumes briefing ok');
  // Archive (fixed size, tabs, cross-links)
  await page.getByRole('button', { name: 'Arquivo' }).first().click();
  await page.waitForSelector('.archive-modal');
  await page.waitForTimeout(350);
  await shot('12-archive');
  await page.locator('.archive-tab').nth(2).click();
  await page.waitForTimeout(250);
  await shot('12b-archive-timeline');
  // A codex entry in «Cronologia e lugares» carries a credited place photograph.
  await page.locator('.archive-item', { hasText: 'Abrilada' }).click();
  const place = page.locator('.place-photo img');
  await place.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const img = document.querySelector('.place-photo img');
    return img && img.complete && img.naturalWidth > 0;
  });
  const placeCaption = await page.locator('.place-photo figcaption').innerText();
  if (!placeCaption.includes('Fotografia:')) throw new Error('place photo missing credit: ' + placeCaption);
  const placeSourceLink = await page.locator('.place-photo .credit-links a').first().getAttribute('href');
  const placeLicenceLink = await page.locator('.place-photo .credit-links a').nth(1).getAttribute('href');
  if (!placeSourceLink || !placeSourceLink.startsWith('https://commons.wikimedia.org/wiki/File:')) {
    throw new Error('place photo source link missing: ' + placeSourceLink);
  }
  if (!placeLicenceLink || !placeLicenceLink.startsWith('https://creativecommons.org/licenses/by/2.0/')) {
    throw new Error('place photo licence link missing: ' + placeLicenceLink);
  }
  const placeCreditTargets = await page.locator('.place-photo .credit-links a').evaluateAll((els) => els.map((a) => ({ target: a.getAttribute('target'), rel: a.getAttribute('rel'), label: a.getAttribute('aria-label') })));
  if (placeCreditTargets.length !== 2 || placeCreditTargets.some((x) => x.target !== '_blank' || x.rel !== 'noopener noreferrer' || !x.label)) {
    throw new Error('place photo credit links are not safe/accessible: ' + JSON.stringify(placeCreditTargets));
  }
  await page.waitForTimeout(250);
  await shot('12c-archive-place-photo');
  log.push('place photo ok: ' + placeCaption.replace(/\s+/g, ' ').trim());
  // Second place photo: Moçambique entry carries the Maputo photo with credit.
  await page.locator('.archive-item').filter({ has: page.locator('strong', { hasText: 'Moçambique' }) }).first().click();
  await page.waitForFunction(() => {
    const cap = document.querySelector('.place-photo figcaption');
    return cap && cap.textContent && cap.textContent.includes('Maputo');
  });
  const maputoCaption = await page.locator('.place-photo figcaption').innerText();
  if (!maputoCaption.includes('Fotografia:')) throw new Error('Maputo photo missing credit: ' + maputoCaption);
  log.push('place photo ok: ' + maputoCaption.replace(/\s+/g, ' ').trim());
  // RTP credited outbound reference (no media copied): Instituições e termos -> RTP Arquivos.
  await page.locator('.archive-tab').nth(1).click();
  await page.waitForTimeout(200);
  await page.locator('.archive-item').filter({ has: page.locator('strong', { hasText: 'RTP Arquivos' }) }).first().click();
  await page.waitForSelector('[data-testid="media-credit"] a');
  const rtpLink = await page.locator('[data-testid="media-credit"] a').first().getAttribute('href');
  if (!rtpLink || !rtpLink.startsWith('https://arquivos.rtp.pt/')) throw new Error('RTP outbound link missing: ' + rtpLink);
  const rtpCredit = await page.locator('[data-testid="media-credit"]').innerText();
  if (!rtpCredit.includes('RTP')) throw new Error('RTP credit missing');
  log.push('RTP credited outbound link ok: ' + rtpLink);
  await page.getByRole('button', { name: 'Fechar arquivo' }).click();
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('13-scene-goa');
  await resolveScene('20-scene-o-que-se-semeou');
  await resolveScene();
  await resolveScene('26-scene-cadeira-a-mesa');
  await ordersForTurn(2);
  await resolveTheatre('71g-scene-viriato-proclamacao', ['Viriato — a proclamação e o balanço', '7 de Outubro']);

  // Turn 3 (three scenes: estudantes, o que o Norte pede, reformas)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('14-scene-crise-academica');
  await resolveScene('21-scene-o-que-o-norte-pede');
  await resolveScene();
  await resolveScene('27-scene-carta-d-helena');
  await ordersForTurn(3);

  // Turn 4 (four scenes: guerra, recepção no Palácio Foz, Notícias do Leste, Estudos Gerais)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene('14c-scene-recepcao');
  await resolveScene('22-scene-noticias-do-leste');
  await resolveScene();
  await resolveScene('28-scene-ultimo-servico-rebola');
  await ordersForTurn(4);
  await resolveTheatre('71n-scene-fronteira', ['Fronteira — os postos', 'Noqui', 'barragem']);

  // Turn 5 (three scenes: Conselho Ultramarino, Moreira, Natal de 1962)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await resolveScene('23-scene-natal-de-1962');
  await resolveScene('29-scene-ultima-ceia-do-ano');
  await ordersForTurn(5);
  await resolveTheatre('71o-scene-fronteira-interdicao', ['Fronteira — a interdição', 'Interdição e contra-infiltração', 'fronteira continua porosa']);

  // Turn 6 (1963 I — Guiné opens at Tite)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('30-briefing-1963-I');
  if ((await page.locator('[data-testid="guine-card"]').count()) !== 1) throw new Error('missing Guinea situation card in 1963 I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('31-scene-tite');
  await resolveScene('32-scene-sao-bento-74');
  await ordersForTurn(6);
  await resolveTheatre('71p-scene-guine-patrulhas', ['Patrulhas — os rios do Sul', 'Tite', '23 de Janeiro']);

  // Turn 7 (1963 II — OUA, declaração de 12 de Agosto)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('33-briefing-1963-II');
  const letters7 = await page.locator('.inbox-letter').count();
  if (letters7 < 2) throw new Error('expected delayed 1963 letters at turn 7, got ' + letters7);
  log.push(`inbox letters at turn 7: ${letters7}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('34-scene-voz-da-africa');
  await resolveScene('35-scene-nao-esta-para-venda');
  await resolveScene('36-scene-discussao-na-sala');
  await ordersForTurn(7);
  await resolveTheatre(
    '71q-scene-guine-bolanhas',
    ['Patrulhas — as bolanhas e o Cacheu', 'Cacheu', 'Trevo, Seta e Lima'],
    { 'Aldeamentos — concentrar para proteger': ['Aldeamentos — concentrar para proteger', 'Sanzalas dos Dembos', 'concentradas em aldeamentos'] },
  );

  // Turn 8 (1963 III — Resolução 183, Natal de 1963)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('37-briefing-1963-III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('38-scene-onze-de-dezembro');
  await resolveScene('39-scene-natal-1963');
  await ordersForTurn(8);
  await resolveTheatre('71r-scene-aldeamentos-colheitas', ['Aldeamentos — as colheitas', 'primeiras colheitas']);

  // Turn 9 (1964 I — Tridente)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('40-briefing-1964-I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('41-scene-tridente');
  await resolveScene('42-scene-sao-bento-75');
  await ordersForTurn(9);
  await resolveTheatre('71a-scene-tridente-teatro');

  // Turn 10 (1964 II — Comando unido em Bissau)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  if ((await page.locator('[data-testid="theatre-card"]').count()) !== 1) throw new Error('missing theatre card on turn 10 briefing');
  const theatreCard10 = await page.locator('[data-testid="theatre-card"]').innerText();
  if (!theatreCard10.includes('Operação Tridente') || !theatreCard10.includes('Progresso verificado')) {
    throw new Error('theatre card incomplete at turn 10: ' + theatreCard10.replace(/\s+/g, ' ').slice(0, 140));
  }
  await shot('71c-briefing-theatre-card');
  const letters10 = await page.locator('.inbox-letter').count();
  if (letters10 < 2) throw new Error('expected delayed 1964 letters at turn 10, got ' + letters10);
  log.push(`inbox letters at turn 10: ${letters10}`);
  // Alternative-event UI proof: start from a copy of this real turn-10 save, lift monarchist sentiment and weaken authority,
  // reload, continue, open the council and confirm «A causa do Rei» is queued before the regular scenes; then restore the save.
  const saveKey = 'guerra-colonial-save-v1';
  const savedBeforeAlt = await page.evaluate((k) => localStorage.getItem(k), saveKey);
  if (!savedBeforeAlt) throw new Error('no save found for alternative-event proof');
  const mutated = JSON.parse(savedBeforeAlt);
  mutated.sentiments.monarquicos = 70;
  mutated.meters.autoridade = 35;
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKey, v: JSON.stringify(mutated) });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(400);
  const injectedAltTitle = await page.locator('.scene-title').innerText();
  if (injectedAltTitle !== 'A causa do Rei') throw new Error('expected injected alternative event «A causa do Rei», got: ' + injectedAltTitle);
  await shot('71-alt-injected-causa-do-rei');
  log.push('alternative event UI ok: «A causa do Rei» queued before regular scenes on injected save');
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKey, v: savedBeforeAlt });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(350);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(10);
  await resolveTheatre('71b-scene-tridente-retirada');

  // Turn 11 (1964 III — Chai, third front opens)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('43-briefing-1964-III');
  if ((await page.locator('[data-testid="mocambique-card"]').count()) !== 1) throw new Error('missing Mozambique situation card in 1964 III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('44-scene-chai');
  await resolveScene();
  await ordersForTurn(11);

  // Turn 12 (1965 I — Delgado murdered, «orgulhosamente sós»)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('45-briefing-1965-I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('46-scene-treze-de-fevereiro');
  await resolveScene();
  await resolveScene();
  await ordersForTurn(12);

  // Turn 13 (1965 II — Águia)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const letters13 = await page.locator('.inbox-letter').count();
  if (letters13 < 2) throw new Error('expected delayed 1965 letters at turn 13, got ' + letters13);
  log.push(`inbox letters at turn 13: ${letters13}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(13);
  await resolveTheatre('71d-scene-aguia');

  // Turn 14 (1965 III — UDI da Rodésia, Resolução 218)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('47-scene-onze-de-novembro');
  await resolveScene();
  await ordersForTurn(14);
  await resolveTheatre('71e-scene-aguia-planalto');

  // Turn 15 (1966 I — UNITA at Tchocué do Muangai)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('50-briefing-1966-I');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('51-scene-tchocue');
  await resolveScene('52-scene-sao-bento-77');
  await ordersForTurn(15);
  await resolveTheatre(
    '71h-scene-grifo',
    ['Grifo — a emboscada do Guileje', 'Tinoco de Faria', 'crédito político'],
    { 'Africanização — recrutar e instruir': ['Africanização — recrutar e instruir', 'Imposto sobre as Transações', 'Carmona (Uíge)'] },
  );

  // Turn 16 (1966 II — Tropas da terra)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const letters16 = await page.locator('.inbox-letter').count();
  if (letters16 < 2) throw new Error('expected delayed 1966 letters at turn 16, got ' + letters16);
  log.push(`inbox letters at turn 16: ${letters16}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(16);
  await resolveTheatre(
    '71i-scene-grifo-consequencias',
    ['Grifo — o que ficou do Guileje'],
    { 'Africanização — unidades especiais e custos': ['Africanização — unidades especiais e custos', '13 000', 'Nova Lisboa'] },
  );

  // Turn 17 (1966 III — Resolução 226)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(17);

  // Turn 18 (1967 I — Os que partem)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(18);

  // Turn 19 (1967 II — A Igreja dividida)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(19);

  // Turn 20 (1967 III — Sector F and the floods)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('53-briefing-1967-III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(20);
  await resolveTheatre('71l-scene-tete', ['Sector F — o quartel de Tete', 'Fingoé', 'Cahora Bassa']);

  // Turn 21 (1968 I — private scene only)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(21);
  await resolveTheatre('71m-scene-tete-frente', ['Sector F — a frente de Tete abre-se', 'Chofombo', '8 de Março de 1968']);

  // Turn 22 (1968 II — Spínola in Bissau, the fall at Estoril)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('54-briefing-1968-II');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(22);

  // Turn 23 (1968 III — A Cadeira Vazia)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('55-briefing-1968-III');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('56-scene-cadeira-vazia');
  await resolveScene();
  await ordersForTurn(23);

  // Turn 24 (1969 — the successor governs; A Primavera de Caetano)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('60-briefing-1969');
  const headGov = await page.locator('[data-testid="head-of-government"]').innerText();
  if (!headGov.includes('Presidente do Conselho')) throw new Error('missing head of government on 1969 briefing: ' + headGov);
  log.push('head of government 1969: ' + headGov.replace(/\s+/g, ' ').trim());
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('61-scene-primavera');
  await ordersForTurn(24);

  // Turn 25 (1970 — Nó Górdio and Mar Verde)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const letters25 = await page.locator('.inbox-letter').count();
  if (letters25 < 2) throw new Error('expected delayed 1969 letters at turn 25, got ' + letters25);
  log.push(`inbox letters at turn 25: ${letters25}`);
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(25);
  await resolveTheatre('72a-scene-mar-verde');

  // Turn 26 (1971 — Lei 3/71)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(350);
  const theatreCard26 = await page.locator('[data-testid="theatre-card"]').innerText();
  if (!theatreCard26.includes('Operação Mar Verde') || !theatreCard26.includes('Progresso verificado')) {
    throw new Error('Mar Verde theatre card missing at turn 26: ' + theatreCard26.replace(/\s+/g, ' ').slice(0, 140));
  }
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(26);
  await resolveTheatre('72b-scene-mar-verde-eco');

  // Turn 27 (1972 — Plano de Senghor)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(27);
  await resolveTheatre('71j-scene-marosca', ['Marosca — a madrugada de Tete', 'Cobertura mantida', 'Elevado']);

  // Turn 28 (1973 — O Cerco)
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene();
  await ordersForTurn(28);
  await resolveTheatre('71k-scene-marosca-exposicao', ['Marosca — o que se soube em Londres', 'Operação exposta', 'The Times']);

  // Turn 29 (1974 — O 25 de Abril)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  const theatreCard29 = await page.locator('[data-testid="theatre-card"]').innerText();
  if (
    !theatreCard29.includes('Operação Marosca') ||
    !/exposta/i.test(theatreCard29) ||
    !theatreCard29.includes('Progresso verificado')
  ) {
    throw new Error('Marosca theatre card incomplete at turn 29: ' + theatreCard29.replace(/\s+/g, ' ').slice(0, 180));
  }
  log.push('Marosca theatre card at turn 29 ok: exposed, verified progress');
  await shot('63-briefing-1974');
  await page.getByRole('button', { name: /Continuar o trimestre/ }).click();
  await resolveScene('64-scene-25-de-abril');
  await ordersForTurn(29);

  // ---------------- Livro VI · PREC (1974–1976, turns 30–34) ----------------
  // Turn 30 (Apr–Sep 1974 — A Junta e a maioria silenciosa)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(500);
  const chapter30 = await page.locator('.topbar-chapter').innerText();
  if (!chapter30.includes('Livro VI')) throw new Error('expected Livro VI chapter on 1974 briefing, got: ' + chapter30);
  const precSentiments = await page.locator('[data-testid="sentiments-card"]').innerText();
  if (!precSentiments.includes('Comunistas e esquerda revolucionária') || !precSentiments.includes('Retornados e colonos')) {
    throw new Error('PREC currents missing from briefing: ' + precSentiments.replace(/\s+/g, ' ').slice(0, 160));
  }
  if ((await page.locator('[data-testid="mocambique-card"]').count()) !== 0) throw new Error('war theatre card should be hidden in PREC briefing');
  if ((await page.locator('[data-testid="private-card"]').count()) !== 0) throw new Error('private card should be hidden in PREC briefing');
  await shot('80-briefing-prec-1974');
  log.push('PREC briefing ok: ' + chapter30.replace(/\s+/g, ' ').trim() + ' · currents: ' + (await page.locator('[data-testid="sentiments-card"] .sentiment-row').count()));
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('81-scene-junta');
  await resolveScene();
  await ordersForTurn(30);

  // Turn 31 (Oct 1974–Mar 1975 — O 11 de Março)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  const precLetters31 = await page.locator('.inbox-letter').count();
  if (precLetters31 < 2) throw new Error('expected delayed PREC letters at turn 31, got ' + precLetters31);
  log.push(`PREC inbox letters at turn 31: ${precLetters31}`);
  await shot('82-briefing-prec-1975-marco');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('83-scene-onze-marco');
  await resolveScene();
  await ordersForTurn(31);

  // Turn 32 (Apr–Jul 1975 — O 25 de Abril de 1975)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  // PREC alternative-event UI proof: lift the communist current and a radical flag on a copy of this save;
  // «Todo o Poder aos Trabalhadores» must be queued before the regular scenes; then restore the untouched save.
  const saveKeyPrec = 'guerra-colonial-save-v1';
  const savedBeforePrecAlt = await page.evaluate((k) => localStorage.getItem(k), saveKeyPrec);
  if (!savedBeforePrecAlt) throw new Error('no save found for PREC alternative-event proof');
  const mutatedPrec = JSON.parse(savedBeforePrecAlt);
  mutatedPrec.sentiments.comunistas = 70;
  mutatedPrec.sentiments.monarquicos = 15;
  mutatedPrec.sentiments.conservadores = 30;
  mutatedPrec.sentiments.catolicos = 50;
  mutatedPrec.sentiments.retornados = 40;
  mutatedPrec.meters.autoridade = 60;
  mutatedPrec.meters.ordem = 60;
  mutatedPrec.flags.precReformaAgraria = true;
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKeyPrec, v: JSON.stringify(mutatedPrec) });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(400);
  const injectedPrecAltTitle = await page.locator('.scene-title').innerText();
  if (injectedPrecAltTitle !== 'Todo o Poder aos Trabalhadores') {
    throw new Error('expected injected PREC alternative event «Todo o Poder aos Trabalhadores», got: ' + injectedPrecAltTitle);
  }
  await shot('84-alt-injected-prec-popular');
  log.push('PREC alternative event UI ok: «Todo o Poder aos Trabalhadores» queued before regular scenes on injected save');
  await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: saveKeyPrec, v: savedBeforePrecAlt });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await shot('85-briefing-prec-1975-abril');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('86-scene-constituinte');
  await resolveScene();
  await ordersForTurn(32);

  // Turn 33 (Jul–Nov 1975 — O Verão Quente)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  await shot('87-briefing-prec-verao-quente');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('88-scene-verao-quente');
  await resolveScene();
  await ordersForTurn(33);

  // Turn 34 (Dec 1975–Apr 1976 — A Constituição)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(450);
  await shot('89-briefing-prec-1976');
  await page.getByRole('button', { name: /Continuar o período/ }).click();
  await resolveScene('90-scene-constituicao');
  await resolveScene();
  await ordersForTurn(34);

  // Epilogue
  await page.waitForSelector('.epilogue-screen');
  await page.waitForTimeout(600);
  await shot('15-epilogue');
  await shot('15b-epilogue-full', { fullPage: true });
  const privEpi = await page.locator('[data-testid="epilogue-private"]').innerText();
  if (!privEpi.includes('povoada')) throw new Error('expected best-path private epilogue, got: ' + privEpi);
  log.push('private epilogue ok: ' + privEpi.slice(0, 80).replace(/\s+/g, ' '));
  const successorName = await page.locator('[data-testid="successor-name"]').innerText();
  if (!successorName.trim()) throw new Error('missing 1968 successor block');
  log.push('1968 successor ok: ' + successorName.trim());
  const endingTitle = await page.locator('.epilogue-title').innerText();
  if (endingTitle.trim() !== 'A República dos Cravos') throw new Error('expected PREC ending «A República dos Cravos», got: ' + endingTitle);
  log.push('final ending: ' + endingTitle.trim());
  log.push('epilogue ok');

  // Settings modal proof (focus trap + accessible switch names)
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('.settings-modal');
  await page.waitForTimeout(250);
  const switchesNamed = await page.locator('[role="switch"][aria-label]').count();
  if (switchesNamed < 3) throw new Error('settings switches missing accessible names: ' + switchesNamed);
  // U6: text scale ladder 90–200%, disabled limits and 100% reset.
  await page.locator('[data-testid="font-dec"]').click();
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '90%' || !(await page.locator('[data-testid="font-dec"]').isDisabled())) {
    throw new Error('text scale minimum 90% / disabled limit failed');
  }
  await page.locator('[data-testid="font-reset"]').click();
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '100%' || !(await page.locator('[data-testid="font-reset"]').isDisabled())) {
    throw new Error('text scale 100% reset failed');
  }
  for (let i = 0; i < 8; i++) {
    if (await page.locator('[data-testid="font-inc"]').isDisabled()) break;
    await page.locator('[data-testid="font-inc"]').click();
  }
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '200%' || !(await page.locator('[data-testid="font-inc"]').isDisabled())) {
    throw new Error('text scale maximum 200% / disabled limit failed');
  }
  await page.locator('[data-testid="font-reset"]').click();
  if ((await page.locator('[data-testid="font-scale-value"]').innerText()) !== '100%') throw new Error('text scale reset after 200% failed');
  log.push('text scale controls ok: 90–200%, limits disabled, 100% reset');
  await page.locator('#settings-title').scrollIntoViewIfNeeded();
  await page.locator('[data-testid="lang-pt"]').focus();
  // Tab from the last focusable inside the dialog must wrap inside the dialog.
  for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  if (!focusInside) throw new Error('focus escaped the settings dialog');
  await shot('16-settings');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.settings-modal', { state: 'detached' });
  await page.waitForTimeout(80);
  const focusRestored = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
  if (!focusRestored.includes('Definições')) throw new Error('settings focus not restored to trigger: ' + focusRestored);
  log.push('settings focus trap + escape ok; focus restored to trigger: ' + focusRestored.slice(0, 40));
  // U4: Restart confirm opened from Settings closes Settings first — single dialog, one Escape.
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('.settings-modal');
  await page.getByRole('button', { name: 'Recomeçar do prólogo' }).click();
  await page.waitForSelector('[data-testid="confirm-modal"]');
  await page.waitForTimeout(80);
  if ((await page.locator('[role="dialog"]').count()) !== 1 || (await page.locator('[data-testid="settings-modal"]').count()) !== 0) {
    throw new Error('restart confirm from settings nests dialogs');
  }
  await shot('16c-confirm-restart');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="confirm-modal"]', { state: 'detached' });
  await page.waitForTimeout(80);
  const confirmRestored = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
  if (!confirmRestored.includes('Definições')) throw new Error('restart confirm focus not restored to settings trigger: ' + confirmRestored);
  log.push('restart confirm single-dialog + Escape + focus restore ok');

  // Persistence proof: reload -> start screen with Continue -> resume into epilogue
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.start-screen');
  await shot('16b-start-with-continue');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForSelector('.epilogue-screen');
  log.push('autosave reload -> continuar -> epilogue ok');

  // Mobile proof at 390x844 with 132% text scale: start -> scene -> war room, checking overflow at each step.
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', deviceScaleFactor: 2 });
  const mpage = await mobile.newPage();
  const mobileOverflow = [];
  const checkMobile = async (label) => {
    const m = await mpage.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    if (m.sw > m.iw) mobileOverflow.push({ label, ...m });
  };
  await mpage.goto(BASE_URL, { waitUntil: 'networkidle' });
  await mpage.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 1.32, reduceMotion: false }));
  });
  await mpage.reload({ waitUntil: 'networkidle' });
  await mpage.waitForSelector('.start-screen');
  await mpage.waitForTimeout(700);
  await mpage.screenshot({ path: `${OUT}/17-mobile-start.png` });
  await checkMobile('start');
  // Credits modal on mobile 390x844 @132%: readable, scrollable, no horizontal overflow.
  await mpage.locator('[data-testid="open-credits"]').click();
  await mpage.waitForSelector('[data-testid="credits-modal"]');
  await mpage.waitForTimeout(300);
  await mpage.screenshot({ path: `${OUT}/17b-mobile-credits-132.png` });
  await checkMobile('credits@132%');
  const mobileCredits = await mpage.evaluate(() => {
    const b = document.querySelector('.credits-body');
    const d = document.querySelector('[data-testid="credits-modal"]');
    const r = d?.getBoundingClientRect();
    return {
      bodyScroll: b ? { sw: b.scrollWidth, cw: b.clientWidth } : { sw: 0, cw: 0 },
      modal: r ? { left: r.left, right: r.right, width: r.width, height: r.height } : null,
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  });
  if (mobileCredits.bodyScroll.sw > mobileCredits.bodyScroll.cw + 1) {
    mobileOverflow.push({ label: 'credits-body@132%', ...mobileCredits.bodyScroll });
  }
  if (!mobileCredits.modal || mobileCredits.modal.left < -1 || mobileCredits.modal.right > mobileCredits.vw + 1 || mobileCredits.modal.height > mobileCredits.vh) {
    throw new Error('mobile credits modal does not fit viewport: ' + JSON.stringify(mobileCredits));
  }
  await mpage.keyboard.press('Escape');
  await mpage.waitForSelector('[data-testid="credits-modal"]', { state: 'detached' });
  await mpage.getByRole('button', { name: 'Novo Governo' }).click();
  await mpage.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await mpage.waitForSelector('.scene-card');
  await mpage.waitForTimeout(400);
  await mpage.screenshot({ path: `${OUT}/18-mobile-scene.png`, fullPage: false });
  await checkMobile('scene');
  while ((await mpage.locator('[data-action="next-beat"]').count()) > 0) {
    await mpage.locator('[data-action="next-beat"]').first().click();
    await mpage.waitForTimeout(260);
  }
  await mpage.waitForSelector('.choice-btn', { state: 'visible' });
  await mpage.waitForTimeout(400);
  await mpage.locator('.choice-btn').first().click();
  await mpage.waitForSelector('.interlude-card');
  await mpage.locator('[data-action="interlude-continue"]').click();
  await mpage.waitForSelector('.outcome-panel');
  await mpage.locator('[data-action="continue"]').click();
  // turn 0 briefing -> 4 scenes (incl. private life) -> war room
  await mpage.waitForSelector('.briefing-screen');
  await checkMobile('briefing');
  await mpage.getByRole('button', { name: /Continuar o trimestre/ }).click();
  for (let i = 0; i < 4; i++) {
    await mpage.waitForSelector('.scene-card');
    await mpage.waitForTimeout(450);
    while ((await mpage.locator('[data-action="next-beat"]').count()) > 0) {
      await mpage.locator('[data-action="next-beat"]').first().click();
      await mpage.waitForTimeout(260);
    }
    await mpage.waitForSelector('.choice-btn', { state: 'visible' });
    await mpage.waitForTimeout(400);
    await mpage.locator('.choice-btn').first().click();
    await mpage.waitForSelector('.interlude-card');
    await mpage.locator('[data-action="interlude-continue"]').click();
    await mpage.waitForSelector('.outcome-panel');
    await mpage.waitForTimeout(150);
    await mpage.locator('[data-action="continue"]').click();
    await mpage.waitForTimeout(450);
  }
  await mpage.waitForSelector('.warroom-screen');
  await mpage.waitForTimeout(400);
  await mpage.screenshot({ path: `${OUT}/19-mobile-warroom-132.png`, fullPage: false });
  await checkMobile('warroom@132%');
  const mobileTop = await mpage.evaluate(() => {
    const bar = document.querySelector('.topbar');
    const r = bar?.getBoundingClientRect();
    const buttons = [...document.querySelectorAll('.topbar-actions button')];
    return {
      height: r?.height ?? 0,
      buttons: buttons.length,
      minButtonHeight: buttons.length ? Math.min(...buttons.map((b) => b.getBoundingClientRect().height)) : 0,
      skipLink: Boolean(document.querySelector('.skip-link')),
      chips: document.querySelectorAll('.topbar-meters .chip').length,
    };
  });
  if (mobileTop.height > 260) throw new Error('mobile topbar not compact at 390@132%: ' + JSON.stringify(mobileTop));
  if (mobileTop.buttons !== 5 || mobileTop.minButtonHeight < 44 || !mobileTop.skipLink || mobileTop.chips !== 7) {
    throw new Error('mobile topbar controls/touch targets missing: ' + JSON.stringify(mobileTop));
  }
  log.push('mobile 390x844 @132% topbar compact ok: ' + JSON.stringify(mobileTop));
  shots.push(`${OUT}/17-mobile-start.png`, `${OUT}/17b-mobile-credits-132.png`, `${OUT}/18-mobile-scene.png`, `${OUT}/19-mobile-warroom-132.png`);
  log.push('mobile 390x844 @132% overflow events: ' + JSON.stringify(mobileOverflow));
  if (mobileOverflow.length) overflow.push(...mobileOverflow);
  // U6: mobile WarRoom at 200% text — request options wrap without clipping and no horizontal overflow.
  const mobileSave = await mpage.evaluate(() => localStorage.getItem('guerra-colonial-save-v1'));
  await mpage.evaluate((save) => {
    localStorage.setItem('guerra-colonial-save-v1', save);
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 2, reduceMotion: false }));
  }, mobileSave);
  await mpage.reload({ waitUntil: 'networkidle' });
  await mpage.waitForSelector('.start-screen');
  await mpage.getByRole('button', { name: 'Continuar', exact: true }).click();
  await mpage.waitForSelector('.warroom-screen');
  await mpage.waitForTimeout(300);
  const mobile200 = await mpage.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    clippedOptions: [...document.querySelectorAll('.request-option')].filter((el) => el.scrollWidth > el.clientWidth + 1).length,
    topbarPosition: getComputedStyle(document.querySelector('.topbar')).position,
  }));
  if (mobile200.overflow || mobile200.clippedOptions > 0) throw new Error('mobile 200% WarRoom overflow: ' + JSON.stringify(mobile200));
  await mpage.screenshot({ path: `${OUT}/19b-mobile-warroom-200.png`, fullPage: false });
  shots.push(`${OUT}/19b-mobile-warroom-200.png`);
  log.push('mobile 390x844 @200% WarRoom reflow ok: ' + JSON.stringify(mobile200));
  await mobile.close();

  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('CONSOLE ERRORS:', consoleErrors);
  }
  writeFileSync(
    `${OUT}/summary.json`,
    JSON.stringify({ shots: shots.length, scenes: sceneCount, altEvents: altFired, log, consoleErrors, overflow }, null, 2),
  );
  console.log(log.join('\n'));
  console.log(
    `shots: ${shots.length}; scenes: ${sceneCount}; alt events: ${altFired.length}; console errors: ${consoleErrors.length}; overflow: ${overflow.length}`,
  );
  if (overflow.length) console.log('OVERFLOW:', JSON.stringify(overflow));
  if (consoleErrors.length > 0) process.exitCode = 1;
}

main()
  .catch((err) => {
    console.error('PROOF FAILED:', err);
    process.exitCode = 1;
  })
  .finally(() => {
    server.kill('SIGKILL');
    process.exit(process.exitCode ?? 0);
  });
