import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { dictionaryEntry, dictionaryKeys } from '../src/i18n';

describe('i18n (PT/EN)', () => {
  it('has a non-empty Portuguese and English string for every key', () => {
    const keys = dictionaryKeys();
    expect(keys.length).toBeGreaterThan(80);
    for (const k of keys) {
      const e = dictionaryEntry(k)!;
      expect(e.pt.trim().length, `pt empty for ${k}`).toBeGreaterThan(0);
      expect(e.en.trim().length, `en empty for ${k}`).toBeGreaterThan(0);
      const sameAllowed = ['tb.menu', 'help.angola', 'set.langPt', 'set.langEn'];
      if (!sameAllowed.includes(k)) expect(e.pt, `untranslated key ${k}`).not.toBe(e.en);
    }
  });

  it('keeps pre-AO90 orthography in Portuguese entries and avoids placeholder leaks', () => {
    const bad = /\b(objetiv\w*|ação|ações|atual\w*|ativid\w*|direto|direta|diretamente|diretor|projeto|projetos|exceção|exceções|setor|setores|contato|contatos|correto|correta|adotar|adotou|exato|exata|ótimo|ótima)\b/i;
    for (const k of dictionaryKeys()) {
      const e = dictionaryEntry(k)!;
      expect(bad.test(e.pt), `AO90 spelling in pt for ${k}: ${e.pt}`).toBe(false);
      expect(e.pt).not.toMatch(/\{[a-z]+\}/);
      expect(e.en).not.toMatch(/\{[a-z]+\}/);
    }
  });

  it('is wired through the UI components (no component left outside the provider)', () => {
    const dir = 'src/ui';
    const files = readdirSync(dir).filter((f) => f.endsWith('.tsx') && statSync(join(dir, f)).isFile());
    const users = files.filter((f) => readFileSync(join(dir, f), 'utf8').includes('useI18n'));
    expect(users).toEqual(expect.arrayContaining(['Screens.tsx', 'TopBar.tsx', 'SceneView.tsx', 'WarRoom.tsx', 'ReportView.tsx', 'Archive.tsx']));
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain('I18nProvider');
    expect(app).toContain("lang === 'en' ? 'en' : 'pt-PT'");
  });
});
