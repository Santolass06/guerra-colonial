import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const BASE = process.env.QA_URL ?? 'http://127.0.0.1:4182/';
const exe = [process.env.CHROME_PATH, '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
const browser = await chromium.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-PT' })).newPage();
const save = JSON.parse(readFileSync('/tmp/opencode/hyp-saves/ending_democracia1976.json', 'utf8'));
save.endingId = 'tutela-militar';
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.evaluate(({ save }) => {
  localStorage.clear();
  localStorage.setItem('guerra-colonial-save-v1', JSON.stringify(save));
  localStorage.setItem('guerra-colonial-settings-v1', JSON.stringify({ fontScale: 1, reduceMotion: true, audio: { mute: true, music: 0.5, sfx: 0.4, reduced: false }, lang: 'pt' }));
}, { save });
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForSelector('.start-actions');
const start = await page.evaluate(() => ({
  buttons: [...document.querySelectorAll('.start-actions button')].map((b) => b.textContent.trim()),
  notice: document.querySelector('[role="status"], .corrupt-note, .start-notice, .i18n-note, p')?.textContent?.trim() ?? null,
  body: document.querySelector('.start-screen')?.innerText?.slice(0, 500) ?? '',
}));
console.log(JSON.stringify({ injectedEndingId: save.endingId, startButtons: start.buttons, noticeHasCorrupt: /danificad|corromp|inválid|recuper|ilegível|não foi possível/i.test(start.body), startExcerpt: start.body.slice(0, 600) }, null, 2));
await browser.close();
