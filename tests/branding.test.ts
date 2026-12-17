import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CREDITS } from '../src/content/credits';
import { dictionaryEntry, dictionaryKeys } from '../src/i18n';

const root = process.cwd();
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const RETIRED_BRAND = /1961 · O Ano Horrível|1961 O Ano Horrivel|O Ano Horrível|O Ano Horrivel|The Dreadful Year|The Horrible Year/i;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx)$/.test(entry)) out.push(p);
  }
  return out;
}

describe('brand D19 — Quinto Império', () => {
  it('index.html carries the new title, description and Open Graph metadata', () => {
    const html = read('index.html');
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
    expect(title).toBe('Quinto Império — História de Semi-Ficção Portuguesa');
    expect(html).toMatch(/<meta name="description" content="[^"]*Quinto Império[^"]*"/);
    expect(html).toContain('Livros I–VI · 1961–1976');
    for (const prop of ['og:title', 'og:description', 'og:image']) {
      const m = html.match(new RegExp(`<meta property="${prop}" content="([^"]+)"`));
      expect(m, `${prop} missing`).not.toBeNull();
      expect(m![1].trim().length, `${prop} empty`).toBeGreaterThan(0);
    }
    expect(html).toMatch(/<meta property="og:title" content="Quinto Império[^"]*"/);
    expect(html).toMatch(/<meta property="og:image" content="docs\/media\/social-preview\.png"/);
    expect(html).not.toMatch(RETIRED_BRAND);
  });

  it('package, Cargo and Tauri metadata carry the new brand and identifier', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.description).toContain('Quinto Império');
    expect(pkg.description).toMatch(/Books I–VI/);
    expect(pkg.description).not.toMatch(RETIRED_BRAND);

    const cargo = read('src-tauri/Cargo.toml');
    expect(cargo).toMatch(/^description = "Quinto Império[^"]*"/m);
    expect(cargo).not.toMatch(RETIRED_BRAND);

    const conf = JSON.parse(read('src-tauri/tauri.conf.json'));
    expect(conf.productName).toBe('Quinto Imperio');
    expect(conf.productName).toMatch(/^[\x20-\x7E]+$/);
    expect(conf.identifier).toBe('pt.quintoimperio.jogo');
    expect(conf.identifier).not.toMatch(/estudio|anon-horrivel/);
    expect(conf.app.windows[0].title).toContain('Quinto Império');
    expect(conf.bundle.shortDescription).toContain('Quinto Império');
    expect(conf.bundle.longDescription).toContain('Quinto Império');
    expect(JSON.stringify(conf)).not.toMatch(RETIRED_BRAND);
  });

  it('start-screen i18n, credits, App and Screens use Quinto Império PT/EN', () => {
    expect(dictionaryEntry('st.title')).toEqual({ pt: 'Quinto Império', en: 'Quinto Império' });
    expect(dictionaryEntry('st.subtitle')).toEqual({
      pt: 'História de Semi-Ficção Portuguesa',
      en: 'A Semi-Fictional History of Portugal',
    });
    expect(dictionaryEntry('st.kicker')).toEqual({
      pt: 'Livros I–VI · 1961–1976',
      en: 'Books I–VI · 1961–1976',
    });
    for (const key of dictionaryKeys()) {
      const entry = dictionaryEntry(key)!;
      expect(`${entry.pt}\n${entry.en}`, `i18n ${key}`).not.toMatch(RETIRED_BRAND);
    }

    expect(CREDITS.pt.workTitle).toBe('Quinto Império — História de Semi-Ficção Portuguesa');
    expect(CREDITS.en.workTitle).toBe('Quinto Império — A Semi-Fictional History of Portugal');
    expect(JSON.stringify(CREDITS)).not.toMatch(RETIRED_BRAND);

    const app = read('src/App.tsx');
    expect(app).toContain('document.title = `Quinto Império — ${liveMessage}`');
    expect(app).toContain('Quinto Império — História de Semi-Ficção Portuguesa');
    expect(app).toContain('Quinto Império — A Semi-Fictional History of Portugal');
    expect(app).not.toMatch(RETIRED_BRAND);

    const screens = read('src/ui/Screens.tsx');
    expect(screens).toContain('<h1 className="start-title">{t(\'st.title\')}</h1>');
    expect(screens).toContain('className="start-subtitle">{t(\'st.subtitle\')}');
    expect(screens).toContain('className="start-kicker">{t(\'st.kicker\')}');
    expect(screens).not.toContain('aria-label="1961"');
    expect(screens).not.toMatch(RETIRED_BRAND);

    const styles = read('src/ui/styles.css');
    expect(styles).toContain('Quinto Império — stylesheet');
    expect(styles).toContain('.start-subtitle');
    expect(styles).not.toMatch(RETIRED_BRAND);
  });

  it('README carries the new brand and keeps media paths', () => {
    const readme = read('README.md');
    expect(readme).toMatch(/^# Quinto Império$/m);
    const heroAlt = readme.match(/!\[([^\]]+)\]\(docs\/media\/hero\.png\)/)?.[1] ?? '';
    expect(heroAlt).toContain('Quinto Império');
    expect(heroAlt).toContain('História de Semi-Ficção Portuguesa');
    expect(readme).toContain('**Livros I–VI · 1961–1976**');
    expect(readme).toContain('docs/media/demo.gif');
    expect(readme).toContain('docs/media/demo.mp4');
    expect(readme).toContain('## Português');
    expect(readme).toContain('**Quinto Império — História de Semi-Ficção Portuguesa**');
    expect(readme).not.toMatch(RETIRED_BRAND);
  });

  it('allows O Ano Horrível only as 1961 TURN_INFO chapter flavour in briefings.ts', () => {
    const hits: string[] = [];
    for (const file of walk(join(root, 'src'))) {
      const rel = file.slice(root.length + 1).replace(/\\/g, '/');
      const text = readFileSync(file, 'utf8');
      if (RETIRED_BRAND.test(text)) hits.push(rel);
    }
    expect(hits).toEqual(['src/content/era1961/briefings.ts']);
    const briefings = read('src/content/era1961/briefings.ts');
    const chapterLines = briefings.split('\n').filter((line) => /O Ano Horrível/.test(line));
    expect(chapterLines).toHaveLength(3);
    for (const line of chapterLines) {
      expect(line).toMatch(/chapter: 'O Ano Horrível · (I|II|III)', short:/);
    }
  });
});
