import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { PORTRAITS, CODEX_PORTRAITS, SPEAKER_PORTRAITS } from '../src/content/era1961/portraits';

describe('portraits: no monogram placeholders', () => {
  it('every portrait has a local photograph or original illustration, with the right credit rule', () => {
    for (const [id, p] of Object.entries(PORTRAITS)) {
      expect(p.src, `${id} has no src`).toBeTruthy();
      expect(p.src!.startsWith('/portraits/'), `${id} src path`).toBe(true);
      expect(existsSync(`public${p.src}`), `${id} missing file ${p.src}`).toBe(true);
      if (p.illustration) {
        expect(p.src!.startsWith('/portraits/illus_'), `${id} illustration file`).toBe(true);
        expect(p.credit, `${id} illustration must not carry photo credit`).toBeUndefined();
      } else {
        expect(p.src!.endsWith('.jpg'), `${id} photo file`).toBe(true);
        expect(p.credit, `${id} photo needs credit`).toBeTruthy();
        expect(p.credit!.startsWith('Fotografia:'), `${id} credit wording`).toBe(true);
      }
    }
  });

  it('carries source/licence/change metadata only on photo-backed portraits and fills known URLs', () => {
    const photos = Object.values(PORTRAITS).filter((p) => !p.illustration);
    expect(photos).toHaveLength(18);
    for (const p of photos) {
      expect(p.sourceUrl, `${p.id} sourceUrl`).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(p.changeNote ?? '', `${p.id} changeNote`).toBeTypeOf('string');
      if (p.licenseUrl) {
        expect(p.licenseUrl, `${p.id} licenseUrl`).toMatch(/^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)\//);
      }
    }
    const licenceToVerify = ['salazar', 'tomas', 'galvao', 'delgado', 'cabral'];
    for (const id of licenceToVerify) {
      expect(PORTRAITS[id].licenseUrl, `${id} licence must stay absent until verified`).toBeUndefined();
    }
    const withLicence = [
      'moreira', 'neto', 'roberto', 'moniz', 'nogueira', 'caetano', 'vassalo',
      'deslandes', 'spinola', 'soares', 'otelo', 'calvao', 'kaulza',
    ];
    expect(withLicence).toHaveLength(13);
    for (const id of withLicence) {
      expect(PORTRAITS[id].licenseUrl, `${id} licence URL`).toMatch(/^https:\/\//);
    }
    for (const id of ['roberto', 'soares', 'otelo']) {
      expect(PORTRAITS[id].changeNote, `${id} share-alike change note`).toContain('adaptação sob a mesma licença');
    }
    for (const p of Object.values(PORTRAITS)) {
      if (!p.illustration) continue;
      expect(p.credit, `${p.id} illustration credit`).toBeUndefined();
      expect(p.sourceUrl, `${p.id} illustration sourceUrl`).toBeUndefined();
      expect(p.licenseUrl, `${p.id} illustration licenseUrl`).toBeUndefined();
      expect(p.changeNote, `${p.id} illustration changeNote`).toBeUndefined();
    }
    for (const id of ['liborio', 'tavares', 'schulz', 'costagomes', 'eanes']) {
      expect(PORTRAITS[id].illustration, `${id} uses original illustration`).toBe(true);
      expect(PORTRAITS[id].src, `${id} illustration src`).toBe(`/portraits/illus_${id}.svg`);
      expect(PORTRAITS[id].credit, `${id} removed research photo credit`).toBeUndefined();
      expect(PORTRAITS[id].sourceUrl, `${id} removed research photo URL`).toBeUndefined();
    }
  });

  it('codex and speaker mappings resolve to existing portraits', () => {
    for (const id of Object.values(CODEX_PORTRAITS)) expect(PORTRAITS[id], `codex portrait ${id}`).toBeDefined();
    for (const id of Object.values(SPEAKER_PORTRAITS)) expect(PORTRAITS[id], `speaker portrait ${id}`).toBeDefined();
  });
});
