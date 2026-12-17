import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4185/';
const SAVES = '/tmp/opencode/qa-p3/saves';
const SHOTS = '/tmp/opencode/qa-p3/shots';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT', deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

async function bootSave(saveObj, settings) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save: saveObj, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
const settingsPt = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const settingsEn = { ...settingsPt, lang: 'en' };

const ENDINGS = [
  { file: 'ending_legacy_punho', id: 'punho', pt: 'O Punho Fechado', en: 'The Closed Fist' },
  { file: 'ending_legacy_junta_via_hard_6', id: 'junta', pt: 'A Junta Militar', en: 'The Military Junta' },
  { file: 'ending_prec_democracia1976', id: 'democracia1976', pt: 'A República dos Cravos', en: 'The Republic of Carnations' },
  { file: 'ending_prec_republica_popular', id: 'republica-popular', pt: 'A República Popular', en: "The People's Republic" },
  { file: 'ending_prec_ordem_conservadora', id: 'ordem-conservadora', pt: 'A Ordem Restaurada', en: 'The Restored Order' },
  { file: 'ending_prec_guerra_civil', id: 'guerra-civil', pt: 'O País Dividido', en: 'The Divided Country' },
  { file: 'ending_prec_presidencialismo_spinolista', id: 'presidencialismo-spinolista', pt: 'O Presidente-Soldado', en: 'The Soldier-President' },
];

const out = { endings: [], arrivals: [], consoleErrors, errors: [] };

async function readEpilogue() {
  return page.evaluate(() => {
    const txt = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null;
    return {
      title: txt('.epilogue-title'),
      kicker: txt('.epilogue-kicker'),
      paragraphs: [...document.querySelectorAll('.epilogue-body > p')].map((p) => p.textContent.trim()),
      seedsHeading: txt('.epilogue-seeds h2'),
      seeds: [...document.querySelectorAll('.epilogue-seeds li')].map((li) => li.textContent.trim()),
      stateHeading: txt('.epilogue-state h2'),
      meters: [...document.querySelectorAll('.epilogue-meter span:first-child')].map((s) => s.textContent.trim()),
      casualtiesLabels: [...document.querySelectorAll('.epilogue-casualties span')].map((s) => s.textContent.trim()),
      decisionsHeading: txt('.epilogue-history h2'),
      historyCount: document.querySelectorAll('.epilogue-history li').length,
      successorAria: document.querySelector('[data-testid="successor-card"]')?.getAttribute('aria-label'),
      successorKicker: document.querySelector('[data-testid="successor-card"] .section-eyebrow')?.textContent?.trim(),
      successorName: txt('[data-testid="successor-name"]'),
      successorSeedsTitle: txt('.successor-seeds-title'),
      successorSeeds: [...document.querySelectorAll('.successor-seeds li')].length,
      privateText: txt('[data-testid="epilogue-private"]'),
      enNote: document.querySelector('[data-testid="en-note"]')?.textContent?.trim() ?? null,
      foot: txt('.epilogue-foot'),
      actionButtons: [...document.querySelectorAll('.epilogue-actions button')].map((b) => b.textContent.trim()),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      titleDoc: document.title,
      h1Count: document.querySelectorAll('h1').length,
      lang: document.documentElement.lang,
    };
  });
}

for (const e of ENDINGS) {
  const save = JSON.parse(readFileSync(`${SAVES}/${e.file}.json`, 'utf8'));
  const entry = { id: e.id, file: e.file };
  for (const lang of ['pt', 'en']) {
    await bootSave(save, lang === 'pt' ? settingsPt : settingsEn);
    const startButtons = await page.locator('.start-actions button').allTextContents();
    await page.locator('.start-actions button').nth(1).click();
    await page.waitForSelector('.epilogue-screen');
    await page.waitForFunction(() => document.querySelector('h1.epilogue-title'));
    const data = await readEpilogue();
    const expected = lang === 'pt' ? e.pt : e.en;
    if (data.title !== expected) out.errors.push(`${e.id} ${lang}: title "${data.title}" != "${expected}"`);
    if (!data.privateText || data.privateText.length < 20) out.errors.push(`${e.id} ${lang}: missing private epilogue`);
    if (!data.successorName) out.errors.push(`${e.id} ${lang}: missing successor name`);
    if (data.paragraphs.length < 3) out.errors.push(`${e.id} ${lang}: paragraphs ${data.paragraphs.length}`);
    if (data.seeds.length < 3) out.errors.push(`${e.id} ${lang}: seeds ${data.seeds.length}`);
    if (data.overflow) out.errors.push(`${e.id} ${lang}: horizontal overflow`);
    if (lang === 'pt') {
      await page.screenshot({ path: `${SHOTS}/epilogue-${e.id}-pt.png`, fullPage: false });
    }
    entry[lang] = {
      startButtons,
      title: data.title, kicker: data.kicker, lang: data.lang,
      paragraphCount: data.paragraphs.length, paragraph1: data.paragraphs[0].slice(0, 200),
      privateLen: data.privateText?.length, seedsHeading: data.seedsHeading, seedsCount: data.seeds.length, seeds: data.seeds,
      stateHeading: data.stateHeading, decisionsHeading: data.decisionsHeading, historyCount: data.historyCount,
      successorAria: data.successorAria, successorName: data.successorName, successorSeedsTitle: data.successorSeedsTitle, successorSeeds: data.successorSeeds,
      meters: data.meters, casualtiesLabels: data.casualtiesLabels, foot: data.foot, actionButtons: data.actionButtons,
      enNote: data.enNote, titleDoc: data.titleDoc, h1Count: data.h1Count,
    };
  }
  out.endings.push(entry);
}

// Arrival transitions from turn-29 report
for (const [label, expectPhase, expectTitle] of [
  ['abril', 'briefing', 'abril — setembro de 1974'],
  ['acordo', 'briefing', 'abril — setembro de 1974'],
  ['democracia', 'briefing', 'abril — setembro de 1974'],
  ['punho', 'epilogue', 'O Punho Fechado'],
  ['junta', 'epilogue', 'A Junta Militar'],
]) {
  const save = JSON.parse(readFileSync(`${SAVES}/report29_${label}.json`, 'utf8'));
  await bootSave(save, settingsPt);
  await page.locator('.start-actions button').nth(1).click();
  await page.waitForSelector('.report-screen');
  const before = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    nextLabel: document.querySelector('[data-action="next-turn"]')?.textContent?.trim(),
    period: document.querySelector('.briefing-heading .section-sub')?.textContent?.trim(),
  }));
  const perfBefore = await page.evaluate(() => performance.now());
  await page.locator('[data-action="next-turn"]').click();
  let firstIgnored = false;
  try {
    await page.waitForFunction(() => !document.querySelector('.report-screen'), null, { timeout: 1200 });
  } catch {
    firstIgnored = true;
    await page.waitForTimeout(500);
    await page.locator('[data-action="next-turn"]').click();
    await page.waitForFunction(() => !document.querySelector('.report-screen'), null, { timeout: 5000 });
  }
  const after = await page.evaluate(() => {
    const app = document.querySelector('.app');
    const ph = app ? [...app.classList].find((c) => c.startsWith('app-'))?.slice(4) : 'none';
    return {
      phase: ph,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      eyebrow: document.querySelector('.section-eyebrow')?.textContent?.trim(),
      topbarPeriod: document.querySelector('.topbar-period')?.textContent?.trim(),
      topbarChapter: document.querySelector('.topbar-chapter')?.textContent?.trim(),
      precSentiments: document.querySelectorAll('[data-sentiment]').length,
      prevButton: document.querySelector('.report-screen') ? true : false,
      bodyClass: document.querySelector('.app')?.className,
    };
  });
  // If briefing (PREC), also click open to make sure the PREC path starts
  let precOpen = null;
  if (after.phase === 'briefing') {
    precOpen = await page.evaluate(() => ({
      cta: document.querySelector('.briefing-cta button')?.textContent?.trim(),
      angolaCard: document.querySelectorAll('.situation-card').length,
      privateCard: document.querySelectorAll('[data-testid="private-card"]').length,
      sentimentRows: document.querySelectorAll('[data-sentiment]').length,
      inbox: document.querySelectorAll('.inbox-letter').length,
    }));
    await page.locator('.briefing-cta button').click();
    await page.waitForFunction(() => document.querySelector('.app')?.className !== 'app app-briefing', null, { timeout: 5000 });
    precOpen.firstScene = await page.evaluate(() => ({
      phase: [...document.querySelector('.app').classList].find((c) => c.startsWith('app-'))?.slice(4),
      title: document.querySelector('.scene-title')?.textContent?.trim(),
      firstBlock: document.querySelector('.beat')?.textContent?.trim().slice(0, 100),
    }));
  } else if (after.phase === 'epilogue') {
    await page.screenshot({ path: `${SHOTS}/arrival-${label}-epilogue.png` });
  }
  if (after.phase !== expectPhase) out.errors.push(`arrival ${label}: phase ${after.phase} != ${expectPhase}`);
  if (expectPhase === 'epilogue' && after.h1 !== expectTitle) out.errors.push(`arrival ${label}: epilogue title ${after.h1} != ${expectTitle}`);
  if (expectPhase === 'briefing' && after.h1 !== expectTitle) out.errors.push(`arrival ${label}: PREC briefing title ${after.h1} != ${expectTitle}`);
  out.arrivals.push({ label, before, after, precOpen, perfBeforeMs: Math.round(perfBefore), firstNextIgnored: firstIgnored });
  console.log(`arrival ${label}: perfBefore=${Math.round(perfBefore)}ms firstNextIgnored=${firstIgnored} -> ${after.phase} "${after.h1}"`);
}

out.consoleErrors = consoleErrors;
writeFileSync('/tmp/opencode/qa-p3/logs/ui-endings-report.json', JSON.stringify(out, null, 2));
console.log('errors:', JSON.stringify(out.errors));
console.log('consoleErrors:', JSON.stringify(consoleErrors));
for (const e of out.endings) {
  console.log(`\n${e.id}: PT="${e.pt.title}" kicker="${e.pt.kicker}" seedsHeading="${e.pt.seedsHeading}" seeds=${e.pt.seedsCount} stateHeading="${e.pt.stateHeading}" foot="${e.pt.foot}"`);
  console.log(`   EN="${e.en.title}" kicker="${e.en.kicker}" seedsHeading="${e.en.seedsHeading}" seeds=${e.en.seedsCount} stateHeading="${e.en.stateHeading}" enNote=${JSON.stringify(e.en.enNote)}`);
  console.log(`   PT meters=${e.pt.meters.join('|')} casualties=${e.pt.casualtiesLabels.join('|')}`);
  console.log(`   EN meters=${e.en.meters.join('|')} casualties=${e.en.casualtiesLabels.join('|')} successorSeedsTitle="${e.en.successorSeedsTitle}" successorAria="${e.en.successorAria}" foot="${e.en.foot}"`);
  console.log(`   PT successor=${e.pt.successorName}; PT seeds=${JSON.stringify(e.pt.seeds.slice(3))}`);
}
console.log('\nArrivals:');
for (const a of out.arrivals) console.log(JSON.stringify(a));
await browser.close();
