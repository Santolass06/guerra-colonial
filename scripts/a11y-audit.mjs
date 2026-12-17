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

const log = [];

const auditInPage = () => {
  const fails = [];
  const push = (rule, detail) => fails.push({ rule, detail });

  const parse = (s) => {
    const m = String(s).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const over = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const bgOf = (el) => {
    const layers = [];
    let node = el;
    while (node && node.nodeType === 1) {
      const c = parse(getComputedStyle(node).backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 0.999) break;
      }
      node = node.parentElement;
    }
    let base = { r: 228, g: 217, b: 194, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.1) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const label = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/).slice(0, 2).join('.') : ''}`;

  if (document.documentElement.lang !== 'pt-PT') push('lang', `html lang is "${document.documentElement.lang}"`);
  if (!document.title || !document.title.includes('Quinto Império')) push('title', `unexpected title "${document.title}"`);

  const mains = [...document.querySelectorAll('main')].filter(visible);
  if (mains.length !== 1) push('landmark', `expected 1 visible <main>, found ${mains.length}`);
  if (mains[0] && mains[0].id !== 'main-content') push('skip-target', 'main lacks id="main-content"');
  const h1s = [...document.querySelectorAll('h1')].filter(visible);
  if (h1s.length !== 1) push('h1', `expected 1 visible h1, found ${h1s.length}`);

  // Heading hierarchy (visible, not inside aria-hidden)
  let prev = 0;
  for (const h of [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]) {
    if (!visible(h) || h.closest('[aria-hidden="true"]')) continue;
    const lvl = Number(h.tagName[1]);
    if (prev && lvl > prev + 1) push('heading-order', `${h.tagName} after H${prev}: "${h.innerText.trim().slice(0, 50)}"`);
    prev = lvl;
  }

  // Accessible names for interactive controls + no positive tabindex
  const controls = [...document.querySelectorAll('button, a[href], input, select, textarea, [role="button"], [role="switch"], [role="tab"]')];
  for (const el of controls) {
    if (!visible(el) || el.closest('[aria-hidden="true"]')) continue;
    let name = (el.getAttribute('aria-label') || '').trim() || (el.innerText || '').trim() || (el.getAttribute('title') || '').trim();
    if (!name && el.id && el.labels && el.labels.length) name = [...el.labels].map((l) => l.innerText.trim()).join(' ').trim();
    if (!name) push('control-name', `${label(el)} has no accessible name`);
    if (Number(el.getAttribute('tabindex')) > 0) push('tabindex', `${label(el)} has positive tabindex`);
    if (el.getAttribute('role') === 'switch' && !['true', 'false'].includes(el.getAttribute('aria-checked'))) {
      push('switch', `${label(el)} switch lacks aria-checked`);
    }
    if (el.tagName === 'INPUT' && !name) push('input-label', `${label(el)} lacks label/aria-label`);
  }

  // Images alt
  for (const img of [...document.querySelectorAll('img')]) {
    if (!visible(img)) continue;
    if (img.closest('[aria-hidden="true"]')) continue;
    const alt = img.getAttribute('alt');
    if (alt === null) push('img-alt', `${img.getAttribute('src')} missing alt attribute`);
    else if (!alt.trim() && img.getAttribute('role') !== 'presentation') push('img-alt', `${img.getAttribute('src')} empty alt on non-decorative image`);
  }

  // Text contrast
  const seen = new Set();
  for (const el of [...document.querySelectorAll('body *')]) {
    if (!visible(el)) continue;
    if (el.closest('.sr-only') || el.closest('[aria-hidden="true"]')) continue;
    const direct = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (!direct.length) continue;
    const text = direct.map((n) => n.textContent.trim()).join(' ').slice(0, 48);
    const cs = getComputedStyle(el);
    const fgRaw = parse(cs.color);
    if (!fgRaw) continue;
    const bg = bgOf(el);
    const fg = fgRaw.a < 1 ? over(fgRaw, bg) : fgRaw;
    const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    const size = parseFloat(cs.fontSize);
    const weight = Number(cs.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    if (ratio + 0.02 < need) {
      const key = `${label(el)}|${cs.color}|${Math.round(ratio * 10)}`;
      if (!seen.has(key)) {
        seen.add(key);
        push('contrast', `${ratio.toFixed(2)} < ${need} (${size.toFixed(1)}px w${weight}) ${cs.color}: "${text}" (${label(el)})`);
      }
    }
  }
  return fails;
};

async function auditScreen(page, name) {
  await page.waitForTimeout(250);
  const res = await page.evaluate(() => {
    const el = document.querySelector('main');
    return el ? el.className : 'none';
  });
  const failures = await page.evaluate(auditInPage);
  log.push(`[${name}] main=${res} failures=${failures.length}`);
  return failures;
}

async function main() {
  await waitForServer();
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  const allFails = [];
  const add = (screen, fails) => fails.forEach((f) => allFails.push({ screen, ...f }));

  // 1. Start screen
  add('start', await auditScreen(page, 'start'));

  // Focus visibility on start: Tab to first control and check outline
  await page.keyboard.press('Tab');
  const startFocus = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40), outline: cs.outlineStyle, width: parseFloat(cs.outlineWidth), shadow: cs.boxShadow };
  });
  if (!['OUTLINE', 'BOX-SHADOW'].includes(startFocus.outline === 'none' ? (startFocus.shadow !== 'none' ? 'BOX-SHADOW' : 'NONE') : 'OUTLINE') || (startFocus.outline !== 'none' && startFocus.width < 2)) {
    allFails.push({ screen: 'start', rule: 'focus-visible', detail: `start focus indicator missing: ${JSON.stringify(startFocus)}` });
  } else {
    log.push(`start focus visible: ${startFocus.tag} "${startFocus.text}" outline=${startFocus.outline} ${startFocus.width}px`);
  }

  // 2. Help modal semantics + focus trap + Escape restore
  await page.getByRole('button', { name: 'Abrir arquivo' }).click().catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await page.getByRole('button', { name: 'Novo Governo' }).click();
  await page.waitForSelector('.prologue-screen');
  add('prologue', await auditScreen(page, 'prologue'));
  await page.getByRole('button', { name: 'Abrir o gabinete' }).click();
  await page.waitForSelector('.scene-card');
  add('scene', await auditScreen(page, 'scene'));

  // Skip link must be the first tabbable element in the in-game DOM and move focus to main.
  const skipInfo = await page.evaluate(() => {
    const vis = (el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const list = [...document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')].filter(vis);
    const first = list[0];
    const skip = document.querySelector('.skip-link');
    if (!skip) return { ok: false, detail: 'no .skip-link element' };
    skip.focus();
    const cs = getComputedStyle(skip);
    const r = skip.getBoundingClientRect();
    return {
      ok: first === skip,
      firstClass: first ? first.className : null,
      onScreen: r.left >= 0 && r.top >= 0 && r.width > 10,
      outline: cs.outlineStyle,
      width: parseFloat(cs.outlineWidth),
      text: (skip.innerText || '').trim(),
    };
  });
  if (!skipInfo.ok) {
    allFails.push({ screen: 'scene', rule: 'skip-link-order', detail: `first tabbable is not skip link: ${JSON.stringify(skipInfo)}` });
  } else if (!skipInfo.onScreen) {
    allFails.push({ screen: 'scene', rule: 'skip-link-visible', detail: `skip link not on screen when focused: ${JSON.stringify(skipInfo)}` });
  } else {
    log.push(`skip link is first tabbable and visible on focus: "${skipInfo.text}"`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const afterSkip = await page.evaluate(() => ({ tag: document.activeElement.tagName, id: document.activeElement.id, hash: location.hash }));
    if (afterSkip.id !== 'main-content') allFails.push({ screen: 'scene', rule: 'skip-link-target', detail: `skip link focused ${JSON.stringify(afterSkip)}` });
    else log.push('skip link moves focus to #main-content');
  }

  // Tab focus indicators: start from top of page and inspect the first controls reached.
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo(0, 0);
  });
  let checked = 0;
  const visited = [];
  for (let i = 0; i < 24 && checked < 6; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { tag: 'BODY' };
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName,
        name: (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 32),
        cls: String(el.className || '').slice(0, 30),
        outlineStyle: cs.outlineStyle,
        outlineWidth: parseFloat(cs.outlineWidth),
        boxShadow: cs.boxShadow,
      };
    });
    if (info.tag === 'BODY') continue;
    const visible = (info.outlineStyle !== 'none' && info.outlineWidth >= 2) || (info.boxShadow && info.boxShadow !== 'none');
    if (!visible) {
      allFails.push({ screen: 'topbar', rule: 'focus-visible', detail: `no focus indicator on ${info.tag} "${info.name}" (${JSON.stringify(info)})` });
    }
    visited.push(`${info.tag}:${info.name || info.cls}`);
    checked++;
  }
  if (checked < 4) allFails.push({ screen: 'topbar', rule: 'keyboard-order', detail: `only ${checked} tabbable controls reached: ${visited.join(' > ')}` });
  log.push(`tab focus indicators checked (${checked}): ${visited.join(' > ')}`);

  // Finish prologue scene -> briefing
  while ((await page.locator('[data-action="next-beat"]').count()) > 0) {
    await page.locator('[data-action="next-beat"]').first().click();
    await page.waitForTimeout(220);
  }
  await page.waitForSelector('.choice-btn', { state: 'visible' });
  await page.locator('.choice-btn').first().click();
  await page.waitForSelector('.interlude-card');
  await page.locator('[data-action="interlude-continue"]').click();
  await page.waitForSelector('.outcome-panel');
  await page.locator('[data-action="continue"]').click();
  await page.waitForSelector('.briefing-screen');
  add('briefing', await auditScreen(page, 'briefing'));

  // Help modal semantics and focus recovery
  const helpTrigger = page.getByRole('button', { name: 'Ajuda: como ler os indicadores' });
  await helpTrigger.focus();
  await helpTrigger.click();
  await page.waitForSelector('[data-testid="help-modal"]');
  const modal = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    const id = d?.getAttribute('aria-labelledby');
    return {
      ariaModal: d?.getAttribute('aria-modal'),
      labelExists: Boolean(id && document.getElementById(id)),
      focusInside: Boolean(document.activeElement?.closest('[role="dialog"]')),
      overflow: getComputedStyle(document.body).overflow,
    };
  });
  if (modal.ariaModal !== 'true') allFails.push({ screen: 'help', rule: 'modal', detail: 'aria-modal missing' });
  if (!modal.labelExists) allFails.push({ screen: 'help', rule: 'modal', detail: 'aria-labelledby does not resolve' });
  if (!modal.focusInside) allFails.push({ screen: 'help', rule: 'modal', detail: 'focus did not move into dialog' });
  if (modal.overflow !== 'hidden') allFails.push({ screen: 'help', rule: 'modal', detail: 'body scroll not locked' });
  for (let i = 0; i < 16; i++) await page.keyboard.press('Tab');
  const trapped = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
  if (!trapped) allFails.push({ screen: 'help', rule: 'modal', detail: 'focus escaped the dialog' });
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="help-modal"]', { state: 'detached' });
  const restored = await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') || document.activeElement?.innerText || '').trim());
  if (!restored.includes('Ajuda')) allFails.push({ screen: 'help', rule: 'modal', detail: `focus not restored to trigger: "${restored}"` });
  log.push('help modal dialog/trap/Escape/restore ok');

  // Settings: reduced motion toggle + slider labels
  await page.getByRole('button', { name: 'Definições' }).click();
  await page.waitForSelector('[data-testid="settings-modal"]');
  const rangeLabels = await page.evaluate(() => [...document.querySelectorAll('input[type="range"]')].every((el) => Boolean(el.getAttribute('aria-label') || el.labels?.length)));
  if (!rangeLabels) allFails.push({ screen: 'settings', rule: 'input-label', detail: 'range input without label' });
  const reduceSwitch = page.getByRole('switch', { name: 'Reduzir animações' });
  await reduceSwitch.click();
  const rm = await page.evaluate(() => ({
    body: document.body.classList.contains('reduce-motion'),
    dur: getComputedStyle(document.querySelector('.btn-primary')).transitionDuration,
  }));
  if (!rm.body) allFails.push({ screen: 'settings', rule: 'reduce-motion', detail: 'body.reduce-motion not applied' });
  if (parseFloat(rm.dur) > 0.01) allFails.push({ screen: 'settings', rule: 'reduce-motion', detail: `transition-duration still ${rm.dur}` });
  log.push(`reduce-motion: class=${rm.body} transitionDuration=${rm.dur}`);
  await reduceSwitch.click();
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-testid="settings-modal"]', { state: 'detached' });

  // 200% text zoom-equivalent (font scale max via settings local storage is 132%; check zoom 2x at 1440)
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '32px';
  });
  await page.waitForTimeout(200);
  const zoomOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  if (zoomOverflow) allFails.push({ screen: 'briefing', rule: 'reflow', detail: 'horizontal overflow at 200% text size' });
  log.push(`200% text reflow overflow: ${zoomOverflow}`);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '';
  });

  await context.close();
  await browser.close();

  writeFileSync(`${OUT}/a11y-report.json`, JSON.stringify({ log, failures: allFails }, null, 2));
  console.log(log.join('\n'));
  if (allFails.length) {
    console.log(`\nA11Y FAILURES (${allFails.length}):`);
    for (const f of allFails.slice(0, 40)) console.log(`- [${f.screen}] ${f.rule}: ${f.detail}`);
  }
  console.log(`\na11y audit: ${allFails.length} failure(s) across ${log.length} checks`);
  return allFails.length;
}

let code = 1;
try {
  code = await main();
} finally {
  server.kill();
}
process.exit(code ? 1 : 0);
