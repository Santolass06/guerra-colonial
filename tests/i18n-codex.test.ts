import { describe, expect, it } from 'vitest';
import { CODEX, type CodexEntry } from '../src/content/era1961/codex';
import { EN_CODEX, codexInLang } from '../src/content/era1961/enCodex';

describe('i18n codex (PT/EN)', () => {
  it('has an EN_CODEX entry for every CODEX id with full structural parity', () => {
    expect(CODEX).toHaveLength(93);
    for (const entry of CODEX) {
      const en = EN_CODEX[entry.id];
      expect(en, `missing EN codex entry ${entry.id}`).toBeDefined();
      const e = en!;

      expect(typeof e.name).toBe('string');
      expect(e.name.trim().length, `${entry.id} name`).toBeGreaterThan(0);
      expect(typeof e.kicker).toBe('string');
      expect(e.kicker.trim().length, `${entry.id} kicker`).toBeGreaterThan(0);

      expect(e.paragraphs, `${entry.id} paragraphs length`).toHaveLength(entry.paragraphs.length);
      e.paragraphs.forEach((p, i) => {
        expect(typeof p).toBe('string');
        expect(p.trim().length, `${entry.id} paragraph ${i}`).toBeGreaterThan(0);
        expect(p, `${entry.id} paragraph ${i} differs from PT`).not.toBe(entry.paragraphs[i]);
      });

      if (entry.fiction !== undefined) {
        expect(typeof e.fiction, `${entry.id} fiction presence`).toBe('string');
        expect(e.fiction!.trim().length, `${entry.id} fiction`).toBeGreaterThan(0);
        expect(e.fiction, `${entry.id} fiction differs from PT`).not.toBe(entry.fiction);
      } else {
        expect(e.fiction, `${entry.id} fiction absence`).toBeUndefined();
      }
    }
  });

  it('has no EN_CODEX keys absent from CODEX', () => {
    const ids = new Set(CODEX.map((e) => e.id));
    const extra = Object.keys(EN_CODEX).filter((id) => !ids.has(id));
    expect(extra).toEqual([]);
  });

  it('merges English fields through codexInLang and preserves PT metadata', () => {
    for (const entry of CODEX) {
      const en = EN_CODEX[entry.id];
      expect(en, `missing EN codex entry ${entry.id}`).toBeDefined();
      const loc = codexInLang(entry, 'en');
      expect(loc.translated, `${entry.id} translated`).toBe(true);
      expect(loc.entry.id).toBe(entry.id);
      expect(loc.entry.category).toBe(entry.category);
      expect(loc.entry.aliases).toEqual(entry.aliases);
      expect(loc.entry.media).toEqual(entry.media);
      expect(loc.entry.name).toBe(en.name);
      expect(loc.entry.kicker).toBe(en.kicker);
      expect(loc.entry.paragraphs).toEqual(en.paragraphs);
      expect(loc.entry.fiction).toBe(en.fiction);
      expect(loc.entry).not.toBe(entry);
    }
    const withMedia = CODEX.find((e) => e.id === '25-abril')!;
    const mediaLoc = codexInLang(withMedia, 'en');
    expect(mediaLoc.entry.media).toEqual(withMedia.media);
    expect(mediaLoc.entry.name).toBe(EN_CODEX['25-abril'].name);
  });

  it('returns the original entry in Portuguese and falls back on unknown ids', () => {
    const entry = CODEX[0];
    const pt = codexInLang(entry, 'pt');
    expect(pt.translated).toBe(true);
    expect(pt.entry).toBe(entry);

    const synthetic: CodexEntry = {
      ...entry,
      id: 'synthetic_untranslated_codex_entry',
    };
    const fallback = codexInLang(synthetic, 'en');
    expect(fallback.translated).toBe(false);
    expect(fallback.entry).toBe(synthetic);
    expect(fallback.entry.name).toBe(entry.name);
    expect(fallback.entry.paragraphs).toEqual(entry.paragraphs);
  });
});
