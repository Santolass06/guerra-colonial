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

  it('codex and speaker mappings resolve to existing portraits', () => {
    for (const id of Object.values(CODEX_PORTRAITS)) expect(PORTRAITS[id], `codex portrait ${id}`).toBeDefined();
    for (const id of Object.values(SPEAKER_PORTRAITS)) expect(PORTRAITS[id], `speaker portrait ${id}`).toBeDefined();
  });
});
