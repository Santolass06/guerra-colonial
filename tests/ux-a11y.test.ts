import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { CODEX } from '../src/content/era1961/codex';
import { EN_CODEX } from '../src/content/era1961/enCodex';
import { CODEX_PORTRAITS } from '../src/content/era1961/portraits';
import { dictionaryEntry } from '../src/i18n';
import {
  FONT_SCALES,
  FONT_SCALE_DEFAULT,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  atMaxFontScale,
  atMinFontScale,
  clampFontScale,
  stepFontScale,
} from '../src/ui/textScale';
import { chapterInLang, periodInLang, shortInLang, turnInfoInLang } from '../src/ui/turnLabels';

describe('text scale controls (U6)', () => {
  it('reaches 100% and 200% from the ladder and steps never overshoot', () => {
    expect(FONT_SCALES).toContain(1);
    expect(FONT_SCALES).toContain(2);
    let up = FONT_SCALE_DEFAULT;
    const seenUp = [up];
    for (let i = 0; i < 20 && !atMaxFontScale(up); i++) {
      up = stepFontScale(up, 1);
      seenUp.push(up);
    }
    expect(up).toBe(FONT_SCALE_MAX);
    expect(seenUp).toContain(1);
    expect(atMaxFontScale(2)).toBe(true);
    expect(stepFontScale(2, 1)).toBe(2);

    let down = 1;
    for (let i = 0; i < 20 && !atMinFontScale(down); i++) down = stepFontScale(down, -1);
    expect(down).toBe(FONT_SCALE_MIN);
    expect(atMinFontScale(FONT_SCALE_MIN)).toBe(true);
    expect(stepFontScale(FONT_SCALE_MIN, -1)).toBe(FONT_SCALE_MIN);
    expect(stepFontScale(1.32, -1)).toBe(1.15);
    expect(stepFontScale(1.32, 1)).toBe(1.5);
  });

  it('clamps persisted values to 90–200% and rejects non-finite input', () => {
    expect(clampFontScale(0.5)).toBe(FONT_SCALE_MIN);
    expect(clampFontScale(3)).toBe(FONT_SCALE_MAX);
    expect(clampFontScale(1.32)).toBe(1.32);
    expect(clampFontScale(Number.NaN)).toBe(FONT_SCALE_DEFAULT);
    expect(clampFontScale(2)).toBe(2);
  });
});

describe('UX/a11y copy keys and content guards', () => {
  it('has the briefing CTA, plan units, live announcements and chrome keys in PT and EN', () => {
    expect(dictionaryEntry('br.open')).toEqual({ pt: 'Continuar o trimestre →', en: 'Continue the quarter →' });
    expect(dictionaryEntry('br.openPrec')).toEqual({ pt: 'Continuar o período →', en: 'Continue the period →' });
    expect(dictionaryEntry('th.treasuryCost')).toEqual({ pt: 'Custo no Tesouro', en: 'Treasury cost' });
    expect(dictionaryEntry('th.secretFunds')).toEqual({ pt: 'Fundos reservados', en: 'Reserved funds' });
    expect(dictionaryEntry('wr.secretAvailable')).toEqual({ pt: 'Fundos reservados disponíveis', en: 'Reserved funds available' });
    expect(dictionaryEntry('unit.thousandContos')).toEqual({ pt: 'milhares de contos', en: 'thousand contos' });
    expect(dictionaryEntry('a11y.skip')).toEqual({ pt: 'Saltar para o conteúdo principal', en: 'Skip to main content' });
    expect(dictionaryEntry('tb.saved')).toEqual({ pt: 'Progresso guardado', en: 'Progress saved' });
    expect(dictionaryEntry('ep.treasury')).toEqual({ pt: 'Reservas do Tesouro', en: 'Treasury reserves' });
    for (const key of ['sc.interludeStatus', 'sc.outcomeStatus', 'sc.cueWord', 'sc.of', 'set.reset', 'st.help', 'help.language'] as const) {
      const entry = dictionaryEntry(key)!;
      expect(entry.pt.trim().length, key).toBeGreaterThan(0);
      expect(entry.en.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('keeps every codex wiki link and codex portrait mapping pointing to an existing entry', () => {
    const ids = new Set(CODEX.map((c) => c.id));
    expect(CODEX).toHaveLength(82);
    const wikiRe = /\[\[([a-z0-9-]+)(?:\|[^\]]+)?\]\]/g;
    for (const entry of CODEX) {
      for (const p of entry.paragraphs) {
        for (const m of p.matchAll(wikiRe)) expect(ids.has(m[1]), `${entry.id} -> [[${m[1]}]]`).toBe(true);
      }
      for (const p of EN_CODEX[entry.id].paragraphs) {
        for (const m of p.matchAll(wikiRe)) expect(ids.has(m[1]), `EN ${entry.id} -> [[${m[1]}]]`).toBe(true);
      }
    }
    for (const key of Object.keys(CODEX_PORTRAITS)) expect(ids.has(key), `CODEX_PORTRAITS.${key}`).toBe(true);
    expect(JSON.stringify(CODEX)).not.toContain('[[neto');
    expect(JSON.stringify(EN_CODEX)).not.toContain('[[neto');
  });

  it('localizes turn period/chapter/short labels for EN chrome and leaves PT untouched', () => {
    expect(periodInLang('janeiro — abril de 1961', 'pt')).toBe('janeiro — abril de 1961');
    expect(periodInLang('janeiro — abril de 1961', 'en')).toBe('January — April 1961');
    expect(periodInLang('dezembro de 1975 — abril de 1976', 'en')).toBe('December 1975 — April 1976');
    expect(chapterInLang('O Ano da Guiné · I', 'en')).toBe('The Year of Guinea · I');
    expect(chapterInLang('O Ano Horrível · I', 'en')).toBe('The Grim Year · I');
    expect(chapterInLang('O Ano Horrível · I', 'pt')).toBe('O Ano Horrível · I');
    expect(shortInLang('Mai–Ago 1961', 'en')).toBe('May–Aug 1961');
    expect(turnInfoInLang({ period: 'abril — setembro de 1974', chapter: 'Livro VI · O 11 de Março', short: 'Out 74–Mar 75' }, 'en')).toEqual({
      period: 'April — September 1974',
      chapter: 'Book VI · 11 March',
      short: 'Oct 74–Mar 75',
    });
  });

  it('fixes the t34 PREC report comma splice with proper sentence punctuation', () => {
    const src = readFileSync('src/content/era1974/reports.ts', 'utf8');
    expect(src).not.toContain('Angola independente a 11 de Novembro de 1975, Timor-Leste');
    expect(src).toContain('Angola tornou-se independente a 11 de Novembro de 1975; Timor-Leste');
  });
});
