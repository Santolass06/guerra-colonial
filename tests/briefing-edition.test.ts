import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function editions(file: string): string[] {
  const text = readFileSync(resolve(ROOT, file), 'utf8');
  return [...text.matchAll(/edition:\s*'([^']+)'/g)].map((m) => m[1]);
}

describe('newspaper edition dateline', () => {
  it('uses Portugal (not Lisboa) on every Portuguese briefing edition', () => {
    const era1961 = editions('src/content/era1961/briefings.ts');
    const era1974 = editions('src/content/era1974/briefings.ts');
    expect(era1961).toHaveLength(30);
    expect(era1974).toHaveLength(5);
    for (const edition of [...era1961, ...era1974]) {
      expect(edition.startsWith('Portugal ·'), edition).toBe(true);
      expect(edition).not.toContain('Lisboa');
    }
  });

  it('uses Portugal (not Lisbon) on every English translated briefing edition', () => {
    const en = editions('src/content/era1961/en.ts');
    expect(en).toHaveLength(35);
    for (const edition of en) {
      expect(edition.startsWith('Portugal ·'), edition).toBe(true);
      expect(edition).not.toContain('Lisbon');
    }
  });
});
