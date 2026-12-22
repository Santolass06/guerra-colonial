import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { CODEX } from '../src/content/era1961/codex';
import { CODEX_PLACES, PLACES } from '../src/content/era1961/places';
import { REQUESTS, requestsForTurn } from '../src/content/era1961/requests';
import { SCENES } from '../src/content/era1961/scenes';
import { INTERLUDES } from '../src/content/era1961/interludes';
import { OPERATIONS } from '../src/content/era1961/operations';

describe('content integrity', () => {
  it('ships every credited place photograph and links it to existing codex entries', () => {
    const entries = Object.values(PLACES);
    expect(entries.length).toBeGreaterThanOrEqual(5);
    for (const p of entries) {
      expect(p.credit.trim().length).toBeGreaterThan(0);
      expect(existsSync(resolve(process.cwd(), 'public', p.src.replace(/^\//, '')))).toBe(true);
    }
    for (const [entryId, placeId] of Object.entries(CODEX_PLACES)) {
      expect(CODEX.some((c) => c.id === entryId)).toBe(true);
      expect(PLACES[placeId]).toBeDefined();
    }
  });

  it('carries source, licence and change metadata for place photographs where known', () => {
    for (const p of Object.values(PLACES)) {
      expect(p.sourceUrl, `${p.id} sourceUrl`).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(p.changeNote, `${p.id} changeNote`).toBeTruthy();
      if (p.licenseUrl) {
        expect(p.licenseUrl, `${p.id} licenseUrl`).toMatch(/^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)\//);
      }
    }
    expect(PLACES.bissau.licenseUrl).toBeUndefined();
    expect(Object.values(PLACES).filter((p) => p.licenseUrl)).toHaveLength(5);
    expect(PLACES.goa.licenseUrl).toBe('https://creativecommons.org/licenses/by-sa/4.0/');
    expect(PLACES.goa.changeNote).toContain('adaptação sob a mesma licença');
    expect(CODEX_PLACES.pide).toBe('pide-carimbo');
    expect(PLACES['pide-carimbo'].sourceUrl).toContain('Carimbo_PIDE.png');
    expect(PLACES['pide-carimbo'].changeNote).toBe('imagem original, sem alterações');
  });

  it('gives every turn requests and every request a unique id with letters, options and consequences', () => {
    const ids = REQUESTS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (let turn = 0; turn <= 29; turn++) {
      const list = requestsForTurn(turn);
      expect(list.length).toBeGreaterThanOrEqual(2);
    }
    expect(requestsForTurn(0)).toHaveLength(7);
    for (const req of REQUESTS) {
      expect(req.letter.length).toBeGreaterThan(0);
      expect(req.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(req.options.map((o) => o.id)).size).toBe(req.options.length);
      for (const opt of req.options) {
        expect(opt.cost).toBeGreaterThanOrEqual(0);
        if (opt.consequence) {
          expect(opt.consequence.delay).toBeGreaterThanOrEqual(1);
          expect(opt.consequence.letter.paragraphs.length).toBeGreaterThan(0);
          expect(opt.consequence.letter.portrait.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('credits every RTP outbound reference with a link and a reuse note', () => {
    const withMedia = CODEX.filter((c) => c.media && c.media.length > 0);
    expect(withMedia.length).toBeGreaterThanOrEqual(3);
    expect(CODEX.some((c) => c.id === 'rtp-arquivos')).toBe(true);
    expect(CODEX.some((c) => c.id === 'declaracao-1963')).toBe(true);
    for (const entry of withMedia) {
      for (const m of entry.media!) {
        expect(m.url.startsWith('https://')).toBe(true);
        expect(m.url).toMatch(/rtp\.pt/);
        expect(m.credit).toContain('RTP');
        expect(m.label.length).toBeGreaterThan(5);
      }
    }
    const rtp = CODEX.find((c) => c.id === 'rtp-arquivos')!;
    expect(rtp.paragraphs.join(' ')).toContain('licenciamento');
    expect(rtp.paragraphs.join(' ')).toContain('direito de citação');
  });

  it('has an interlude for every authored scene, and operations only where authored', () => {
    for (const scene of SCENES) {
      expect(INTERLUDES[scene.id], `missing interlude for ${scene.id}`).toBeDefined();
      expect(scene.choices.length).toBeGreaterThanOrEqual(2);
    }
    expect(SCENES).toHaveLength(81);
    expect(OPERATIONS.length).toBeGreaterThanOrEqual(14);
  });
});
