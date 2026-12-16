import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * House style: pre-1990 Portuguese orthography (the "antigo acordo").
 * Scans all product source files for post-AO90 spellings so they cannot creep back in.
 */
const FORBIDDEN: { pattern: RegExp; fix: string }[] = [
  { pattern: /\bobjetiv\w*/gi, fix: 'objectiv-' },
  { pattern: /\bobjeto(s)?\b/gi, fix: 'objecto(s)' },
  { pattern: /\bação\b|\bações\b/gi, fix: 'acção/acções' },
  { pattern: /\bato(s)?\b/gi, fix: 'acto(s)' },
  { pattern: /\bator(es)?\b/gi, fix: 'actor(es)' },
  { pattern: /\batual\w*/gi, fix: 'actual- (except ' + "'atual' none)" },
  { pattern: /\bativ(o|a|os|as|idade|idades|ar)\b/gi, fix: 'activ-' },
  { pattern: /\bdire(t[oa]s?|tamente|tor(es)?|ção|ções|tório|tórios)\b/gi, fix: 'direct-' },
  { pattern: /\brebatiz\w*/gi, fix: 'rebaptiz-' },
  { pattern: /\bcoletiv\w*|\bcoleção|\bcoleções/gi, fix: 'colectiv-/colecção' },
  { pattern: /\bseleç\w*|\bselecion\w*/gi, fix: 'selecção/seleccion-' },
  { pattern: /\befetiv\w*/gi, fix: 'efectiv-' },
  { pattern: /\bprojet\w*|\bprojeção/gi, fix: 'project-' },
  { pattern: /\bperspetiv\w*/gi, fix: 'perspectiv-' },
  { pattern: /\bexceç\w*|\bexcecion\w*/gi, fix: 'excepç-/excepcion-' },
  { pattern: /\baspeto(s)?\b/gi, fix: 'aspecto(s)' },
  { pattern: /\bsetor(es)?\b/gi, fix: 'sector(es)' },
  { pattern: /\breceção\b/gi, fix: 'recepção' },
  { pattern: /\bconex(ão|ões)\b/gi, fix: 'connexão/connexões' },
  { pattern: /\bcorret(o|a|os|as|amente)\b/gi, fix: 'correct-' },
  { pattern: /\badot(a|am|ou|ar|ado|ada|ámos)\b|\badoção\b/gi, fix: 'adopt-' },
  { pattern: /\bótim[oa]s?\b/gi, fix: 'óptim-' },
  { pattern: /\bsuscetível\b/gi, fix: 'susceptível' },
  { pattern: /\breaç(ão|ões)\b/gi, fix: 'reacção/reacções' },
  { pattern: /\bexat(o|a|os|as|amente)\b/gi, fix: 'exact-' },
  { pattern: /\bcontat(o|os|ar|ou)\b/gi, fix: 'contact-' },
  { pattern: /\bótic[oa]s?\b/gi, fix: 'óptic-' },
];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx)$/.test(entry)) out.push(p);
  }
  return out;
}

describe('orthography (pre-AO90 house style)', () => {
  it('contains no post-AO90 spellings in product sources', () => {
    const files = walk('src');
    const hits: string[] = [];
    for (const file of files) {
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, i) => {
        for (const { pattern, fix } of FORBIDDEN) {
          // "atual" regex also flags words like "atualizar"; that is intended (actualizar).
          const m = line.match(pattern);
          if (m) {
            // allow "atual" inside identifiers? report everything; product strings must be fixed.
            hits.push(`${file}:${i + 1} [${fix}] -> ${m.join(', ')} :: ${line.trim().slice(0, 90)}`);
          }
        }
      });
    }
    if (hits.length) console.log('AO90 spellings found:\n' + hits.slice(0, 25).join('\n'));
    expect(hits).toEqual([]);
  });
});
