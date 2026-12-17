// Renders the README / social media hero images for
// "Quinto Império — História de Semi-Ficção Portuguesa" from docs/media/src/hero.html.
// Usage (from repo root): node docs/media/src/render-hero.mjs
// Requires a Chromium binary (set CHROME_PATH or use the cached Playwright Chromium);
// launched with --no-sandbox.
// Outputs 1600x800 hero.png (PT), 1600x800 hero-en.png (EN) and 1280x640
// social-preview.png (PT hero scaled with CSS zoom); then quantise to 256-colour
// palette PNGs (run for each of the three files, e.g.):
//   magick docs/media/hero.png -strip +dither -colors 256 -define png:compression-level=9 docs/media/hero.png
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mediaDir = resolve(here, '..');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
];
const executablePath = CHROME_CANDIDATES.find((p) => p && existsSync(p));
if (!executablePath) throw new Error('Chromium not found: set CHROME_PATH');

const TARGETS = [
  { out: 'hero.png', lang: 'pt', width: 1600, height: 800 },
  { out: 'hero-en.png', lang: 'en', width: 1600, height: 800 },
  { out: 'social-preview.png', lang: 'pt', width: 1280, height: 640 },
];

mkdirSync(mediaDir, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
const url = pathToFileURL(resolve(here, 'hero.html')).href;
for (const t of TARGETS) {
  const page = await browser.newPage({ viewport: { width: t.width, height: t.height }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()); });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  await page.goto(`${url}?lang=${t.lang}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => window.__ready === true);
  await page.evaluate((w) => window.__applyZoom(w), t.width);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  const outPath = resolve(mediaDir, t.out);
  await page.screenshot({ path: outPath, clip: { x: 0, y: 0, width: t.width, height: t.height } });
  console.log('wrote', outPath);
  await page.close();
}
await browser.close();
