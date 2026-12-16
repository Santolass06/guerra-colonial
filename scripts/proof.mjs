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
    t1_chegada: 'locais',
    t1_onu: 'dialogo',
    t2_goa: 'poupar',
    t2_balanco: 'franqueza',
    t3_estudantes: 'recuar',
    t3_reformas: 'apoiar',
    t4_estudos: 'alfabetizar',
    t4_guerra: 'angolanos',
    t5_conselho: 'autonomia',
    t5_moreira: 'manter',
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

  await page.getByRole('button', { name: 'Novo Governo' }).click();
  await page.waitForSelector('.letter-sheet');
  await page.waitForTimeout(450);
  await shot('02-prologue');
  log.push('prologue intro ok');

  await page.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await page.waitForSelector('.scene-card');
  await page.waitForTimeout(450);
  await shot('03-scene-santa-maria');

  // Generic helper to resolve current scene
  let sceneCount = 0;
  const resolveScene = async (photoName) => {
    await page.waitForSelector('.scene-card');
    const sceneKey = await page.evaluate(() => {
      const btn = document.querySelector('.choice-btn');
      return btn ? btn.getAttribute('data-choice') : null;
    });
    // Determine scene title for logging
    const title = await page.locator('.scene-title').innerText();
    // Find a desired pick if present in current choices
    const desired = Object.entries(picks).find(([k]) => k === currentSceneId)?.[1];
    void desired;
    if (photoName) {
      await page.waitForTimeout(350);
      await shot(photoName);
    }
    const buttons = page.locator('.choice-btn');
    const count = await buttons.count();
    let chosen = null;
    for (let i = 0; i < count; i++) {
      const dc = await buttons.nth(i).getAttribute('data-choice');
      if (dc && Object.values(picks).includes(dc)) {
        chosen = dc;
        // prefer the pick that belongs to the scene whose title matches? we only have choices; pick first matching known list in order of scene keys
        break;
      }
    }
    // We use an ordered list of scene picks by title instead (more reliable)
    const titleToPick = {
      'O paquete desaparecido': picks.p_santa_maria,
      'A revolta da Baixa do Cassange': picks.t0_cassanje,
      'O Norte de Angola': picks.t0_marco,
      'A Abrilada': picks.t0_abrilada,
      'As primeiras tropas': picks.t1_chegada,
      'Nova Iorque condena': picks.t1_onu,
      'Trinta e seis horas': picks.t2_goa,
      'O balanço do ano': picks.t2_balanco,
      'A Cidade Universitária': picks.t3_estudantes,
      'O Código e os colonos': picks.t3_reformas,
      'Estudos Gerais': picks.t4_estudos,
      'A guerrilha aprende': picks.t4_guerra,
      'O Conselho Ultramarino': picks.t5_conselho,
      'O ministro incómodo': picks.t5_moreira,
    };
    const pick = titleToPick[title] ?? chosen ?? (await buttons.first().getAttribute('data-choice'));
    await page.locator(`[data-choice="${pick}"]`).click();
    await page.waitForSelector('.outcome-panel');
    if (photoName) {
      await page.waitForTimeout(350);
      await shot(photoName.replace(/^(\d+)-/, '$1b-'));
    }
    await page.locator('[data-action="continue"]').click();
    sceneCount++;
    log.push(`scene: ${title} -> ${pick}`);
    return title;
  };

  let currentSceneId = 'p_santa_maria';
  await resolveScene('04-scene-santa-maria');

  // Now turn 0 briefing
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(500);
  await shot('05-briefing-1961-I');
  log.push('briefing 1961-I ok');

  const ordersForTurn = async (turn) => {
    await page.waitForSelector('.warroom-screen');
    await page.waitForTimeout(350);
    if (turn === 0) await shot('08-warroom-empty');
    const clickPlus = async (label, times) => {
      for (let i = 0; i < times; i++) await page.getByRole('button', { name: `Aumentar ${label}` }).click();
    };
    await clickPlus('Reforço militar e equipamento', 3);
    await clickPlus('Desenvolvimento e infraestruturas no Ultramar', 3);
    await clickPlus('Educação, literacia e serviços', 2);
    await clickPlus('Informação e propaganda', 2);
    await clickPlus('Diplomacia', 2);
    const cont = turn === 0 ? 3 : 1;
    for (let i = 0; i < cont; i++) await page.getByRole('button', { name: 'Aumentar contingente' }).click();
    if (turn === 1) {
      const op = page.locator('[data-op="op_norte"]');
      if (await op.isEnabled()) await op.click();
    }
    if (turn === 4) {
      const op = page.locator('[data-op="op_fronteira"]');
      if (await op.isEnabled()) await op.click();
    }
    await page.waitForTimeout(300);
    await shot(`09-warroom-filled-t${turn}`);
    await page.locator('[data-action="resolve"]').click();
    await page.waitForSelector('.report-screen');
    await page.waitForTimeout(450);
    await shot(`10-report-t${turn}`);
    log.push(`turn ${turn} resolved`);
    await page.locator('[data-action="next-turn"]').click();
  };

  // Turn 0
  await page.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  await resolveScene(); // Cassanje
  await resolveScene('06-scene-norte-angola'); // Norte
  await resolveScene('07-scene-abrilada'); // Abrilada
  await ordersForTurn(0);

  // Turn 1
  await page.waitForSelector('.briefing-screen');
  await shot('11-briefing-1961-II');
  await page.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(1);

  // Turn 2 (also archive proof at briefing)
  await page.waitForSelector('.briefing-screen');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Arquivo' }).first().click();
  await page.waitForSelector('.archive-modal');
  await page.waitForTimeout(350);
  await shot('12-archive');
  await page.locator('.archive-tab').nth(2).click();
  await page.waitForTimeout(250);
  await shot('12b-archive-timeline');
  await page.getByRole('button', { name: 'Fechar arquivo' }).click();
  await page.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  await resolveScene('13-scene-goa');
  await resolveScene();
  await ordersForTurn(2);

  // Turn 3
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  await resolveScene('14-scene-crise-academica');
  await resolveScene();
  await ordersForTurn(3);

  // Turn 4
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(4);

  // Turn 5
  await page.waitForSelector('.briefing-screen');
  await page.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  await resolveScene();
  await resolveScene();
  await ordersForTurn(5);

  // Epilogue
  await page.waitForSelector('.epilogue-screen');
  await page.waitForTimeout(600);
  await shot('15-epilogue');
  await shot('15b-epilogue-full', { fullPage: true });
  log.push('epilogue ok');

  // Settings modal proof (focus trap + accessible switch names)
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('.settings-modal');
  await page.waitForTimeout(250);
  const switchesNamed = await page.locator('[role="switch"][aria-label]').count();
  if (switchesNamed < 3) throw new Error('settings switches missing accessible names: ' + switchesNamed);
  // Tab from the last focusable inside the dialog must wrap inside the dialog.
  for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  if (!focusInside) throw new Error('focus escaped the settings dialog');
  await shot('16-settings');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.settings-modal', { state: 'detached' });
  const focusRestored = await page.evaluate(() => (document.activeElement?.textContent ?? '').trim());
  log.push('settings focus trap + escape ok; focus restored to: ' + focusRestored.slice(0, 40));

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
  await mpage.getByRole('button', { name: 'Novo Governo' }).click();
  await mpage.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await mpage.waitForSelector('.scene-card');
  await mpage.waitForTimeout(400);
  await mpage.screenshot({ path: `${OUT}/18-mobile-scene.png`, fullPage: false });
  await checkMobile('scene');
  await mpage.locator('.choice-btn').first().click();
  await mpage.waitForSelector('.outcome-panel');
  await mpage.locator('[data-action="continue"]').click();
  // turn 0 briefing -> 3 scenes -> war room
  await mpage.waitForSelector('.briefing-screen');
  await checkMobile('briefing');
  await mpage.getByRole('button', { name: /Abrir o Conselho de Ministros/ }).click();
  for (let i = 0; i < 3; i++) {
    await mpage.waitForSelector('.scene-card');
    await mpage.locator('.choice-btn').first().click();
    await mpage.waitForSelector('.outcome-panel');
    await mpage.waitForTimeout(120);
    await mpage.locator('[data-action="continue"]').click();
  }
  await mpage.waitForSelector('.warroom-screen');
  await mpage.waitForTimeout(400);
  await mpage.screenshot({ path: `${OUT}/19-mobile-warroom-132.png`, fullPage: false });
  await checkMobile('warroom@132%');
  shots.push(`${OUT}/17-mobile-start.png`, `${OUT}/18-mobile-scene.png`, `${OUT}/19-mobile-warroom-132.png`);
  log.push('mobile 390x844 @132% overflow events: ' + JSON.stringify(mobileOverflow));
  if (mobileOverflow.length) overflow.push(...mobileOverflow);
  await mobile.close();

  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('CONSOLE ERRORS:', consoleErrors);
  }
  writeFileSync(
    `${OUT}/summary.json`,
    JSON.stringify({ shots: shots.length, scenes: sceneCount, log, consoleErrors, overflow }, null, 2),
  );
  console.log(log.join('\n'));
  console.log(`shots: ${shots.length}; scenes: ${sceneCount}; console errors: ${consoleErrors.length}; overflow: ${overflow.length}`);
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
