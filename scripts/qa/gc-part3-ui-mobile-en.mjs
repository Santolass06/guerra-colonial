import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:4185/';
const SAVES = '/tmp/opencode/qa-p3/saves';
const SHOTS = '/tmp/opencode/qa-p3/shots';
const LOGS = '/tmp/opencode/qa-p3/logs';
mkdirSync(SHOTS, { recursive: true });
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const load = (n) => JSON.parse(readFileSync(`${SAVES}/${n}.json`, 'utf8'));
const expectedCodex = JSON.parse(readFileSync(`${LOGS}/codex-en-expected.json`, 'utf8'));
const portraitsInfo = JSON.parse(readFileSync(`${LOGS}/portraits.json`, 'utf8'));
const photoIds = new Set(portraitsInfo.photoIds);
const NEW15 = portraitsInfo.new15;
const S_PT = { fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' };
const S_EN = { ...S_PT, lang: 'en' };
const S_MOBILE = { ...S_PT, fontScale: 1.32 };

const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const out = { mobile: {}, archive: { entries: [], issues: [] }, photoCredits: {}, consoleErrors: [] };

function hook(page) {
  page.setDefaultTimeout(8000);
  page.on('console', (m) => { if (m.type() === 'error') out.consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => out.consoleErrors.push(`pageerror: ${e.message}`));
}
async function boot(page, save, settings) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(({ save, settings }) => {
    localStorage.clear();
    if (save !== null) localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
    localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify(settings));
  }, { save, settings });
  await page.reload({ waitUntil: 'domcontentloaded' });
}
async function cont(page) {
  await page.locator('.start-actions button').filter({ hasText: /Continuar|Continue/ }).click();
}

// ---------- A. Mobile 390x844 @132% ----------
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-PT' });
const mpage = await mctx.newPage();
hook(mpage);
async function measure(label, shotName) {
  const res = await mpage.evaluate(() => {
    const iw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    const bodySw = document.body.scrollWidth;
    const clipped = [];
    for (const el of document.querySelectorAll('button, a.btn, [role="button"], input, .plan-option')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > iw + 1 || r.left < -1) clipped.push(`${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 35)}@${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    const wide = [];
    for (const el of document.querySelectorAll('main *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (r.right > iw + 1 || r.left < -1)) wide.push(`${el.tagName}.${String(el.className).slice(0, 30)}@${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    const office = document.querySelector('.topbar-office');
    const offR = office?.getBoundingClientRect();
    return {
      innerWidth: iw, docScrollWidth: sw, bodyScrollWidth: bodySw,
      topbarOffice: offR ? { right: Math.round(offR.right), width: Math.round(offR.width) } : null,
      clipped: clipped.slice(0, 8), wide: wide.slice(0, 8),
      h1: document.querySelector('main h1')?.textContent?.trim() ?? null,
      fontScale: getComputedStyle(document.documentElement).getPropertyValue('--font-scale').trim(),
    };
  });
  if (shotName) await mpage.screenshot({ path: `${SHOTS}/${shotName}.png`, fullPage: false });
  out.mobile[label] = { ...res, shot: shotName };
  return res;
}
// PREC briefing 31
await boot(mpage, load('briefing_31'), S_MOBILE);
await cont(mpage);
await mpage.waitForSelector('.briefing-screen');
await measure('prec_briefing_31', 'p3-m-prec-briefing-31');
// PREC council 31
await boot(mpage, load('warroom_prec_31'), S_MOBILE);
await cont(mpage);
await mpage.waitForSelector('.prec-room');
await measure('prec_council_31', 'p3-m-prec-council-31');
// PREC epilogue
await boot(mpage, load('ending_prec_democracia1976'), S_MOBILE);
await cont(mpage);
await mpage.waitForSelector('.epilogue-screen');
await measure('prec_epilogue', 'p3-m-prec-epilogue');
// Mar Verde plan panel (desktop warroom on mobile viewport)
await boot(mpage, load('warroom_t25_hiint'), S_MOBILE);
await cont(mpage);
await mpage.waitForSelector('.warroom-screen');
await mpage.click('[data-op="op_mar_verde"]');
await mpage.waitForSelector('.op-plan-panel[data-plan-panel="op_mar_verde"]');
await measure('mv_plan_panel', 'p3-m-mv-plan-panel');
// Hidden Mar Verde theatre phase 1 + verification
await boot(mpage, load('mv_hidden_p1'), S_MOBILE);
await cont(mpage);
await mpage.waitForSelector('.theatre-screen');
await measure('mv_theatre_p1', 'p3-m-mv-theatre-p1');
await mpage.click('[data-action="skip-theatre"]');
await mpage.waitForSelector('[data-testid="theatre-verification"]');
await measure('mv_theatre_p1_verify', 'p3-m-mv-theatre-p1-verify');
for (const [k, v] of Object.entries(out.mobile)) {
  if (v.docScrollWidth > v.innerWidth + 1 || v.clipped.length || v.wide.length) out.archive.issues.push(`mobile ${k} overflow: iw=${v.innerWidth} sw=${v.docScrollWidth} clipped=${JSON.stringify(v.clipped)} wide=${JSON.stringify(v.wide)}`);
}

// ---------- B. EN Archive 82 entries + Moniz photo ----------
const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
const page = await dctx.newPage();
hook(page);
await boot(page, null, S_EN);
await page.getByRole('button', { name: 'Historical archive' }).click();
await page.waitForSelector('[data-testid="archive-modal"]');
out.archive.title = await page.locator('#archive-title').innerText().catch(() => null);
out.archive.tabs = await page.locator('.archive-tab').allInnerTexts();
out.archive.initialEnNote = await page.locator('.archive-tabs ~ [data-testid="en-note"]').count();
if (out.archive.initialEnNote > 0) out.archive.issues.push('EN archive shows en-note initially');
const expectedByName = new Map(expectedCodex.map((e) => [e.name, e]));
const seenNames = new Set();
const archivePortraitSummary = { photoEntries: [], monoEntries: [], noPortrait: [] };
for (let tab = 0; tab < 3; tab++) {
  await page.locator('.archive-tab').nth(tab).click();
  await page.waitForTimeout(60);
  const names = await page.locator('.archive-item strong').allInnerTexts();
  out.archive[`tab${tab}`] = { label: out.archive.tabs[tab], count: names.length };
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    await page.locator('.archive-item').nth(i).click();
    await page.waitForFunction((n) => document.querySelector('.archive-entry h3')?.textContent?.trim() === n, name, { timeout: 3000 }).catch(() => {});
    await page.waitForFunction(() => { const img = document.querySelector('.archive-entry .portrait img'); return !img || (img.complete && img.naturalWidth > 0); }, null, { timeout: 1500 }).catch(() => {});
    const data = await page.evaluate(() => {
      const art = document.querySelector('.archive-entry');
      if (!art) return null;
      const fig = art.querySelector('.portrait');
      const img = fig?.querySelector('img');
      return {
        name: art.querySelector('h3')?.textContent?.trim(),
        kicker: art.querySelector('.archive-kicker')?.textContent?.trim(),
        paragraphs: [...art.querySelectorAll(':scope > p')].filter((p) => !p.classList.contains('archive-fiction')).map((p) => p.textContent.trim()),
        fiction: art.querySelector('.archive-fiction')?.textContent?.trim() ?? null,
        mediaCreditTitle: art.querySelector('[data-testid="media-credit"] .media-credit-title')?.textContent?.trim() ?? null,
        mediaCount: art.querySelectorAll('[data-testid="media-credit"] .media-credit-item').length,
        placePhoto: art.querySelector('.place-photo img')?.getAttribute('src') ?? null,
        enNote: Boolean(art.querySelector('[data-testid="en-note"]')),
        modalEnNote: Boolean(document.querySelector('.archive-modal [data-testid="en-note"]')),
        portrait: fig ? {
          id: fig.getAttribute('data-portrait'),
          src: img?.getAttribute('src') ?? null,
          loaded: img ? img.naturalWidth > 0 : null,
          illustration: Boolean(fig.querySelector('.portrait-illustration')),
          credit: fig.querySelector('.portrait-credit')?.textContent?.trim() ?? null,
        } : null,
      };
    });
    const exp = expectedByName.get(name);
    if (!exp) out.archive.issues.push(`unexpected archive entry name in EN: "${name}"`);
    else {
      seenNames.add(exp.id);
      if (data.kicker !== exp.kicker) out.archive.issues.push(`kicker mismatch ${exp.id}: "${data.kicker}" != "${exp.kicker}"`);
      const normExp = exp.paragraphs.map((x) => x.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1'));
      if (JSON.stringify(data.paragraphs) !== JSON.stringify(normExp)) out.archive.issues.push(`paragraphs mismatch ${exp.id}: got ${JSON.stringify(data.paragraphs).slice(0, 260)} expected ${JSON.stringify(normExp).slice(0, 260)}`);
      if (exp.fiction && !(data.fiction ?? '').includes(exp.fiction)) out.archive.issues.push(`fiction mismatch ${exp.id}`);
      if (data.enNote || data.modalEnNote) out.archive.issues.push(`en-note shown on translated entry ${exp.id}`);
      if (exp.portraitId) {
        const pid = exp.portraitId;
        if (!data.portrait) out.archive.issues.push(`missing portrait for ${exp.id} (${pid})`);
        else if (photoIds.has(pid)) {
          archivePortraitSummary.photoEntries.push({ id: exp.id, portraitId: pid, src: data.portrait.src, loaded: data.portrait.loaded, credit: data.portrait.credit, illustration: data.portrait.illustration });
          if (data.portrait.illustration || !data.portrait.loaded || !data.portrait.src?.endsWith('.jpg') || !data.portrait.credit?.includes('Fotografia:')) out.archive.issues.push(`photo portrait broken for ${exp.id}/${pid}: ${JSON.stringify(data.portrait)}`);
        } else {
          archivePortraitSummary.monoEntries.push({ id: exp.id, portraitId: pid, illustration: data.portrait.illustration, src: data.portrait.src, credit: data.portrait.credit });
          if (!data.portrait.illustration || data.portrait.src || data.portrait.credit?.includes('Fotografia:')) out.archive.issues.push(`monogram portrait replaced/unexpected for ${exp.id}/${pid}: ${JSON.stringify(data.portrait)}`);
        }
      } else if (data.portrait) out.archive.issues.push(`unexpected portrait on ${exp.id}`);
      if (!out.archive.entries.find((e) => e.id === exp.id)) {
        out.archive.entries.push({ id: exp.id, name: exp.name, kicker: exp.kicker, paragraphs: data.paragraphs.length, fiction: Boolean(data.fiction), mediaTitle: data.mediaCreditTitle, mediaCount: data.mediaCount, portrait: data.portrait });
      }
    }
  }
}
out.archive.uniqueIdsSeen = seenNames.size;
out.archive.portraitSummary = archivePortraitSummary;
if (seenNames.size !== 82) out.archive.issues.push(`EN archive opened ${seenNames.size}/82 unique entries`);
// Open Moniz and screenshot
await page.locator('.archive-tab').nth(0).click();
await page.waitForTimeout(50);
const monizBtn = page.locator('.archive-item').filter({ hasText: 'Júlio Botelho Moniz' });
await monizBtn.click();
await page.waitForFunction(() => document.querySelector('.archive-entry h3')?.textContent?.trim() === 'Júlio Botelho Moniz');
const moniz = await page.evaluate(() => {
  const art = document.querySelector('.archive-entry');
  const fig = art.querySelector('.portrait');
  const img = fig?.querySelector('img');
  return { name: art.querySelector('h3')?.textContent?.trim(), kicker: art.querySelector('.archive-kicker')?.textContent?.trim(), src: img?.getAttribute('src'), loaded: img ? img.naturalWidth > 0 : null, credit: fig?.querySelector('.portrait-credit')?.textContent?.trim(), illustration: Boolean(fig?.querySelector('.portrait-illustration')), paragraphs: [...art.querySelectorAll(':scope > p')].filter((p) => !p.classList.contains('archive-fiction')).map((p) => p.textContent.trim()).slice(0, 1), fiction: art.querySelector('.archive-fiction')?.textContent?.trim() };
});
out.archive.moniz = moniz;
await page.screenshot({ path: `${SHOTS}/p3-en-archive-moniz.png` });
if (moniz.src !== '/portraits/moniz.jpg' || !moniz.loaded || moniz.illustration || !moniz.credit?.includes('Fotografia: autor desconhecido · domínio público')) out.archive.issues.push(`Moniz photo/credit wrong: ${JSON.stringify(moniz)}`);
// Open two more entries for screenshots/verification
for (const [selName, shot] of [['António de Oliveira Salazar', 'p3-en-archive-salazar'], ['The Constitution of 1976', 'p3-en-archive-constitution']]) {
  await page.locator('.archive-tab').nth(selName === 'The Constitution of 1976' ? 2 : 0).click();
  await page.waitForTimeout(50);
  const btn = page.locator('.archive-item').filter({ hasText: selName });
  if (await btn.count()) { await btn.first().click(); await page.waitForTimeout(100); await page.screenshot({ path: `${SHOTS}/${shot}.png` }); }
  else out.archive.issues.push(`could not find archive item ${selName} for screenshot`);
}
await page.locator('.archive-modal button[aria-label="Close"]').click().catch(async () => { await page.locator('.archive-modal .btn-ghost-dark').click(); });
await page.waitForTimeout(100);

// ---------- C. Photo credit lines for all 15 new photos via UI ----------
function checkPortrait(page, id) {
  return page.evaluate((pid) => {
    const fig = document.querySelector(`.portrait[data-portrait="${pid}"]`);
    if (!fig) return null;
    const img = fig.querySelector('img');
    return { id: pid, src: img?.getAttribute('src') ?? null, loaded: img ? img.naturalWidth > 0 : null, credit: fig.querySelector('.portrait-credit')?.textContent?.trim() ?? null, illustration: Boolean(fig.querySelector('.portrait-illustration')), alt: img?.getAttribute('alt') ?? null };
  }, id);
}
const expectedCredit = {
  moniz: 'Fotografia: autor desconhecido · domínio público', nogueira: 'Fotografia: Harry Pot / Anefo · CC0', caetano: 'Fotografia: Anefo / Nationaal Archief · CC0',
  vassalo: 'Fotografia: autor desconhecido · domínio público', liborio: 'Fotografia: autor desconhecido · domínio público', tavares: 'Fotografia: autor desconhecido · domínio público',
  deslandes: 'Fotografia: autor desconhecido · domínio público', schulz: 'Fotografia: Manuel Alves de San Payo · domínio público', spinola: 'Fotografia: autor desconhecido · domínio público',
  costagomes: 'Fotografia: autor desconhecido · domínio público', soares: 'Fotografia: Claude Truong-Ngoc · CC BY-SA 3.0', otelo: 'Fotografia: Manuelvbotelho · CC BY-SA 4.0',
  eanes: 'Fotografia: White House Photographic Collection · domínio público', calvao: 'Fotografia: autor desconhecido · domínio público', kaulza: 'Fotografia: autor desconhecido · domínio público',
};
async function recordPortrait(label, id) {
  const p = await checkPortrait(page, id);
  out.photoCredits[id] = { ...(out.photoCredits[id] ?? {}), [label]: p };
  if (!p) out.archive.issues.push(`${id} portrait not found on ${label}`);
  else if (!p.loaded || p.illustration || !p.credit?.includes('Fotografia:') || (expectedCredit[id] && p.credit !== expectedCredit[id])) out.archive.issues.push(`${id} photo/credit wrong on ${label}: ${JSON.stringify(p)}`);
}
async function advanceUntilPortrait(id, max = 14) {
  for (let i = 0; i < max; i++) {
    if (await page.locator(`.portrait[data-portrait="${id}"]`).count()) return true;
    const beat = page.locator('[data-action="next-beat"], [data-action="theatre-next-beat"]');
    if (await beat.count()) { await beat.first().click(); await page.waitForTimeout(25); continue; }
    await page.waitForTimeout(25);
  }
  return (await page.locator(`.portrait[data-portrait="${id}"]`).count()) > 0;
}

// liborio at warroom t0 request card
await boot(page, load('warroom_t0'), S_PT);
await cont(page);
await page.waitForSelector('.warroom-screen');
await recordPortrait('warroom_t0_request_card', 'liborio');
// otelo at warroom_prec_31 request card
await boot(page, load('warroom_prec_31'), S_PT);
await cont(page);
await page.waitForSelector('.prec-room');
await recordPortrait('prec_council_t31_request_card', 'otelo');
// costagomes via t29 report -> briefing 30 -> p30_junta scene speech
await boot(page, load('report29_abril'), S_PT);
await cont(page);
await page.waitForSelector('.report-screen');
await page.click('[data-action="next-turn"]');
await page.waitForSelector('.briefing-screen');
await page.click('.briefing-cta button');
await page.waitForSelector('.scene-screen');
out.photoCredits.costagomes_found = await advanceUntilPortrait('costagomes');
await recordPortrait('p30_junta_scene', 'costagomes');
// soares via briefing_31 -> p31_onze_marco choose -> p31_pacto_eleicoes scene speech
await boot(page, load('briefing_31'), S_PT);
await cont(page);
await page.waitForSelector('.briefing-screen');
await page.click('.briefing-cta button');
await page.waitForSelector('.scene-screen');
// finish first scene quickly
for (let i = 0; i < 20; i++) {
  if (await page.locator('.choice-btn').count()) break;
  if (await page.locator('[data-action="next-beat"]').count()) { await page.click('[data-action="next-beat"]'); await page.waitForTimeout(15); }
  else await page.waitForTimeout(20);
}
await page.locator('.choice-btn').first().click();
await page.waitForSelector('[data-action="interlude-continue"]');
await page.click('[data-action="interlude-continue"]');
await page.waitForSelector('[data-action="continue"]');
await page.click('[data-action="continue"]');
await page.waitForTimeout(80);
out.photoCredits.soares_found = await advanceUntilPortrait('soares');
await recordPortrait('p31_pacto_eleicoes_scene', 'soares');
// eanes via briefing_34 -> p34_constituicao -> p34_eleicoes_1976 scene speech
await boot(page, load('briefing_34'), S_PT);
await cont(page);
await page.waitForSelector('.briefing-screen');
await page.click('.briefing-cta button');
await page.waitForSelector('.scene-screen');
for (let i = 0; i < 20; i++) {
  if (await page.locator('.choice-btn').count()) break;
  if (await page.locator('[data-action="next-beat"]').count()) { await page.click('[data-action="next-beat"]'); await page.waitForTimeout(15); }
  else await page.waitForTimeout(20);
}
await page.locator('.choice-btn').first().click();
await page.waitForSelector('[data-action="interlude-continue"]');
await page.click('[data-action="interlude-continue"]');
await page.waitForSelector('[data-action="continue"]');
await page.click('[data-action="continue"]');
await page.waitForTimeout(80);
out.photoCredits.eanes_found = await advanceUntilPortrait('eanes');
await recordPortrait('p34_eleicoes_scene', 'eanes');
// calvao via hidden Mar Verde theatre phase 1 beat 2
await boot(page, load('mv_hidden_p1'), S_PT);
await cont(page);
await page.waitForSelector('.theatre-screen');
out.photoCredits.calvao_found = await advanceUntilPortrait('calvao');
await recordPortrait('marverde_theatre_scene', 'calvao');
// kaulza via Nó Górdio theatre p1
await boot(page, load('nog_p1'), S_PT);
await cont(page);
await page.waitForSelector('.theatre-screen');
out.photoCredits.kaulza_found = await advanceUntilPortrait('kaulza');
await recordPortrait('nogordio_theatre_scene', 'kaulza');

const missingNew = NEW15.filter((id) => {
  const rec = out.photoCredits[id];
  return !rec || !Object.values(rec).some((v) => v && v.loaded && v.credit);
});
if (missingNew.length) out.archive.issues.push(`new photo credit not verified in UI: ${missingNew.join(', ')}`);

out.archive.issues.forEach((i) => console.log('ISSUE:', i));
writeFileSync(`${LOGS}/ui-mobile-en-report.json`, JSON.stringify(out, null, 2));
for (const [k, v] of Object.entries(out.mobile)) console.log(`mobile ${k}: h1="${v.h1}" iw=${v.innerWidth} sw=${v.docScrollWidth} bodySw=${v.bodyScrollWidth} clipped=${v.clipped.length} wide=${v.wide.length} topbar=${JSON.stringify(v.topbarOffice)}`);
console.log('archive:', { title: out.archive.title, tabs: out.archive.tabs, counts: [out.archive.tab0, out.archive.tab1, out.archive.tab2], uniqueSeen: out.archive.uniqueIdsSeen, photoEntries: out.archive.portraitSummary.photoEntries.length, monoEntries: out.archive.portraitSummary.monoEntries.length, moniz: out.archive.moniz });
console.log('photo credits:', Object.entries(out.photoCredits).map(([k, v]) => `${k}: ${v && typeof v === 'object' ? Object.entries(v).map(([label, x]) => x && x.src ? `${label}=${x.loaded}/${x.credit}` : `${label}=${x}`).join(' ') : v}`).join(' ; '));
console.log('issues:', out.archive.issues);
console.log('consoleErrors:', out.consoleErrors);
await browser.close();
