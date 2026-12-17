import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const trace = (msg) => { if (process.env.QA_TRACE) appendFileSync('/tmp/opencode/qa-ui-trace.log', `${Date.now()} ${msg}\n`); };
import { chromium } from 'playwright';

const BASE_URL = process.env.QA_URL ?? 'http://127.0.0.1:4186/';
const SAVES = '/tmp/opencode/qa-p4/saves';
const SHOTS = '/tmp/opencode/qa-p4/shots';
mkdirSync(SHOTS, { recursive: true });

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));

const natural = JSON.parse(readFileSync(`${SAVES}/natural-run.json`, 'utf8'));
const sceneMap = JSON.parse(readFileSync(`${SAVES}/scene-map.json`, 'utf8'));

const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT', deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

const errors = [];
const slow = [];
const report = {
  steps: 0, shots: [], scenes: [], turns: [], overflow: [], brokenImages: [], clippedButtons: [], longClicks: [],
  consoleErrors, warnings: [], nextLabels: [], beatCounts: [],
};

async function phase() {
  return page.evaluate(() => {
    const app = document.querySelector('.app');
    if (!app) return 'start';
    const m = [...app.classList].find((c) => c.startsWith('app-'));
    return m ? m.slice(4) : 'unknown';
  });
}
async function checkLayout(label) {
  const res = await page.evaluate(() => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    const broken = [...document.images].filter((im) => im.complete && im.naturalWidth === 0).map((im) => im.getAttribute('src'));
    const clipped = [];
    for (const el of document.querySelectorAll('button, a.btn, [role="button"]')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.left < -1 || r.right > iw + 1) clipped.push(`${el.tagName}:${(el.textContent || '').trim().slice(0, 40)}@${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    return { sw, iw, broken, clipped, title: document.title };
  });
  if (res.sw > res.iw) report.overflow.push({ label, sw: res.sw, iw: res.iw, title: res.title });
  if (res.broken.length) report.brokenImages.push({ label, broken: res.broken });
  if (res.clipped.length) report.clippedButtons.push({ label, clipped: res.clipped });
  return res;
}
async function timedClick(locator, label) {
  const t0 = Date.now();
  await locator.click({ timeout: 6000 });
  const dt = Date.now() - t0;
  report.steps++;
  if (dt > 1200) report.longClicks.push({ label, ms: dt });
  if (dt > 250) slow.push({ label, ms: dt });
  return dt;
}
async function shot(name) {
  const file = `${SHOTS}/${name}.png`;
  await page.screenshot({ path: file, fullPage: false });
  report.shots.push(file);
}

const tStart = Date.now();
await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' }));
});
await page.reload({ waitUntil: 'domcontentloaded' });
await checkLayout('start');
await shot('01-start');

await timedClick(page.getByRole('button', { name: /Novo Governo/i }), 'new-government');
await page.waitForSelector('.prologue-screen');
await checkLayout('prologue');
await shot('02-prologue');
await timedClick(page.locator('.letter-actions button'), 'open-office');
await page.waitForSelector('.app-scene');

let guard = 0;
let pendingSceneId = null;
let beatsThisScene = 0;
let seenFirstScene = false;
let currentPhasePrev = '';

while (guard++ < 6000) {
  const ph = await phase();
  if (ph === 'epilogue') break;
  trace(`loop guard=${guard} ph=${ph} turnIdx=${report.turns.length - 1} pending=${pendingSceneId}`);
  if (ph !== currentPhasePrev) {
    currentPhasePrev = ph;
    await checkLayout(`phase-${ph}-turns${report.turns.length - 1}`);
  }

  if (ph === 'scene') {
    const inter = page.locator('[data-action="interlude-continue"]');
    if (await inter.count()) {
      if (pendingSceneId && !report.scenes.includes(pendingSceneId)) report.scenes.push(pendingSceneId);
      if (!report.seenInterlude) { await shot('04-interlude'); report.seenInterlude = true; }
      await timedClick(inter, `interlude-continue:${pendingSceneId}`);
      await page.waitForSelector('[data-action="continue"]');
      continue;
    }
    const cont = page.locator('[data-action="continue"]');
    if (await cont.count()) {
      if (!report.seenOutcome) { await shot('05-outcome'); report.seenOutcome = true; }
      await checkLayout(`outcome-${pendingSceneId}`);
      await timedClick(cont, `outcome-continue:${pendingSceneId}`);
      pendingSceneId = null;
      continue;
    }
    const beat = page.locator('[data-action="next-beat"]');
    if (await beat.count()) {
      if (pendingSceneId) beatsThisScene++;
      else {
        const title = await page.evaluate(() => document.querySelector('.scene-title')?.textContent?.trim() ?? '');
        pendingSceneId = sceneMap[title];
        if (!pendingSceneId) report.warnings.push(`unknown scene title: ${title}`);
        beatsThisScene = 1;
        if (!seenFirstScene && pendingSceneId) { seenFirstScene = true; await shot('03-first-scene'); }
      }
      await timedClick(beat, `next-beat:${pendingSceneId}`);
      continue;
    }
    const choiceBtns = page.locator('.choice-btn');
    if (await choiceBtns.count()) {
      await page.waitForTimeout(60);
      if ((await choiceBtns.count()) === 0) continue;
      if (await page.locator('[data-action="next-beat"]').count()) continue;
      if (!pendingSceneId) {
        const title = await page.evaluate(() => document.querySelector('.scene-title')?.textContent?.trim() ?? '');
        pendingSceneId = sceneMap[title];
        beatsThisScene = 1;
      }
      const wanted = natural.picks[pendingSceneId];
      const ids = await choiceBtns.evaluateAll((els) => els.map((e) => e.getAttribute('data-choice')).filter(Boolean));
      if (ids.length === 0) { report.warnings.push(`empty choice ids at scene ${pendingSceneId}`); await page.waitForTimeout(20); continue; }
      const pick = wanted && ids.includes(wanted) ? wanted : ids[0];
      if (!wanted) report.warnings.push(`no planned pick for scene ${pendingSceneId} (title lookup failed or new scene); using ${pick}`);
      if (wanted && !ids.includes(wanted)) report.warnings.push(`pick ${wanted} not offered in ${pendingSceneId} (got ${ids.join(',')}); used ${pick}`);
      report.beatCounts.push({ scene: pendingSceneId, beats: beatsThisScene });
      trace(`choices scene=${pendingSceneId} ids=${ids.join('|')} wanted=${wanted} pick=${pick} btnCount=${await page.locator(`.choice-btn[data-choice="${pick}"]`).count()}`);
      await timedClick(page.locator(`.choice-btn[data-choice="${pick}"]`), `choice:${pendingSceneId}=${pick}`);
      await page.waitForSelector('[data-action="interlude-continue"]');
      continue;
    }
    await page.waitForTimeout(15);
    continue;
  }

  if (ph === 'briefing') {
    if (report.turns.length === 0) {
      const periodText = await page.evaluate(() => document.querySelector('h1.section-title')?.textContent?.trim() ?? '');
      report.turns.push({ briefing: periodText });
      await shot('06-briefing-t0');
    }
    const eyebrow = await page.evaluate(() => document.querySelector('.section-eyebrow')?.textContent?.trim() ?? '');
    if (eyebrow.includes('período') && !report.seenPrecBriefing) {
      report.seenPrecBriefing = true;
      await shot('20-prec-briefing');
      report.precBriefing = await page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent,
        eyebrow: document.querySelector('.section-eyebrow')?.textContent,
        sentimentRows: document.querySelectorAll('[data-sentiment]').length,
        agenda: document.querySelectorAll('.agenda-list li').length,
        inboxLetters: document.querySelectorAll('.inbox-letter').length,
      }));
    }
    const cta = page.locator('.briefing-cta button');
    const ctaText = (await cta.textContent())?.trim();
    await timedClick(cta, `briefing-open:${ctaText}`);
    await page.waitForFunction((prev) => document.querySelector('.app')?.className !== `app app-${prev}`, 'briefing', { timeout: 5000 }).catch(() => {});
    continue;
  }

  if (ph === 'warroom') {
    const isPrec = (await page.locator('.prec-room').count()) > 0;
    const turnIdx = report.turns.length - 1;
    const cardIds = await page.locator('[data-request-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-request-card')));
    for (const cardId of cardIds) {
      const wanted = natural.answers[cardId];
      const btns = page.locator(`[data-request="${cardId}"]`);
      const optIds = await btns.evaluateAll((els) => els.map((e) => e.getAttribute('data-option')));
      const pick = wanted && optIds.includes(wanted) ? wanted : optIds[0];
      if (wanted && !optIds.includes(wanted)) report.warnings.push(`answer ${wanted} not offered for ${cardId} (got ${optIds.join(',')})`);
      await timedClick(page.locator(`[data-request="${cardId}"][data-option="${pick}"]`), `answer:${cardId}=${pick}`);
    }
    if (!isPrec) {
      const desired = turnIdx === 0 ? 15 : turnIdx === 1 ? 5 : 0;
      const inc = page.locator('.contingente-row button').last();
      for (let i = 0; i < desired / 5; i++) await timedClick(inc, 'contingente+');
      const contText = (await page.locator('[data-testid="contingente"]').textContent())?.trim();
      if (contText !== `+${desired} mil`) errors.push(`contingente mismatch turn ${turnIdx}: ${contText} != +${desired} mil`);
      if (turnIdx === 0) await shot('07-warroom-t0-filled');
    } else if (!report.seenPrecCouncil) {
      report.seenPrecCouncil = true;
      await shot('21-prec-council');
      await checkLayout(`prec-council-t${turnIdx}`);
      report.precCouncil = await page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent,
        requestCards: document.querySelectorAll('[data-request-card]').length,
        sentimentRows: document.querySelectorAll('.prec-room [data-sentiment]').length,
        resolveLabel: document.querySelector('[data-action="resolve"]')?.textContent?.trim(),
      }));
    }
    const resolveBtn = page.locator('[data-action="resolve"]');
    const answered = (await page.locator('[data-testid="requests-answered"]').textContent())?.trim();
    if (await resolveBtn.isDisabled()) {
      const warn = await page.locator('.warroom-actions .warn-line').textContent().catch(() => '');
      errors.push(`resolve disabled at warroom turn ${turnIdx}: ${warn}`);
      break;
    }
    report.turns[turnIdx].answered = answered;
    report.turns[turnIdx].prec = isPrec;
    await timedClick(resolveBtn, isPrec ? 'prec-resolve' : 'resolve-turn');
    await page.waitForSelector('.report-screen');
    continue;
  }

  if (ph === 'report') {
    const turnIdx = report.turns.length - 1;
    const nextBtn = page.locator('[data-action="next-turn"]');
    const nextLabel = (await nextBtn.textContent())?.trim();
    report.nextLabels.push({ turnIdx, label: nextLabel });
    await checkLayout(`report-t${turnIdx}`);
    if (turnIdx === 0) await shot('08-report-t0');
    const reportMeta = await page.evaluate(() => ({
      title: document.querySelector('main h1')?.textContent,
      eyebrow: document.querySelector('.section-eyebrow')?.textContent,
      narrativeParas: document.querySelectorAll('.report-narrative p').length,
      warnings: document.querySelectorAll('.report-warnings p').length,
      indicators: document.querySelectorAll('.indicator-row').length,
      press: document.querySelectorAll('.press-list li').length,
      reservesDelta: document.querySelector('.indicator-reserves .ind-delta')?.textContent,
    }));
    report.turns[turnIdx].report = reportMeta;
    if (turnIdx >= 30 && !report.seenPrecReport) {
      report.seenPrecReport = true;
      await shot('22-prec-report');
      report.precReport = reportMeta;
    }
    if (turnIdx === 34) { await shot('23-final-report'); report.finalReport = reportMeta; }
    await timedClick(nextBtn, `next-turn:${nextLabel}`);
    await page.waitForFunction(() => !document.querySelector('.report-screen'), null, { timeout: 5000 });
    const newPh = await phase();
    if (newPh === 'briefing') {
      const periodText = await page.evaluate(() => document.querySelector('h1.section-title')?.textContent?.trim() ?? '');
      report.turns.push({ briefing: periodText });
    } else if (newPh !== 'epilogue') {
      report.warnings.push(`unexpected phase after report: ${newPh}`);
    }
    continue;
  }

  report.warnings.push(`unhandled phase ${ph}`);
  break;
}

if ((await phase()) === 'epilogue') {
  await checkLayout('epilogue');
  await shot('24-epilogue');
  report.epilogue = await page.evaluate(() => ({
    title: document.querySelector('.epilogue-title')?.textContent,
    kicker: document.querySelector('.epilogue-kicker')?.textContent,
    paragraphs: document.querySelectorAll('.epilogue-body > p').length,
    seeds: document.querySelectorAll('.epilogue-seeds li').length,
    privateText: document.querySelector('[data-testid="epilogue-private"]')?.textContent?.slice(0, 90),
    successor: document.querySelector('[data-testid="successor-name"]')?.textContent,
    historyCount: document.querySelectorAll('.epilogue-history li').length,
    h1Count: document.querySelectorAll('h1').length,
    foot: document.querySelector('.epilogue-foot')?.textContent?.trim(),
  }));
}
report.elapsedMs = Date.now() - tStart;
report.turnCount = report.turns.length;
report.errors = errors;
writeFileSync('/tmp/opencode/qa-p4/logs/ui-natural-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  finalPhase: await phase(), elapsedMs: report.elapsedMs, steps: report.steps, turns: report.turnCount,
  scenesVisited: report.scenes.length, epilogue: report.epilogue,
  nextLabelsHead: report.nextLabels.slice(0, 4).map((n) => n.label),
  nextLabelsTail: report.nextLabels.slice(-6),
  consoleErrors: report.consoleErrors.length, errors,
  overflow: report.overflow.length, clippedButtons: report.clippedButtons.length, brokenImages: report.brokenImages.length,
  warnings: report.warnings.slice(0, 10), warningsCount: report.warnings.length,
  longClicks: report.longClicks.length, slowClicks: slow.slice(0, 10),
  precBriefing: report.precBriefing, precCouncil: report.precCouncil, precReport: report.precReport, finalReport: report.finalReport,
}, null, 2));
await browser.close();
