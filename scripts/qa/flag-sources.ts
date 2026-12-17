import { REQUESTS } from '../../src/content/era1961/requests';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { readFileSync } from 'node:fs';
const endingsSrc = readFileSync('src/content/era1961/endings.ts', 'utf8');
const reformBlock = endingsSrc.slice(endingsSrc.indexOf('export function reformScore'), endingsSrc.indexOf('export function hardScore'));
const hardBlock = endingsSrc.slice(endingsSrc.indexOf('export function hardScore'), endingsSrc.indexOf('export function interimOutcome'));
const reformFlags = new Set([...reformBlock.matchAll(/f\.([a-zA-Z0-9_]+)/g)].map(m => m[1]));
const hardFlags = new Set([...hardBlock.matchAll(/f\.([a-zA-Z0-9_]+)/g)].map(m => m[1]));
console.log('reform flags', [...reformFlags].join(', '));
console.log('hard flags', [...hardFlags].join(', '));
const srcs: Record<string, {kind:string, flags:Set<string>, choices: Record<string,string>}> = {};
for (const r of REQUESTS) for (const o of r.options) {
  if (!o.effects?.flags) continue;
  for (const k of Object.keys(o.effects.flags)) {
    if (reformFlags.has(k) || hardFlags.has(k)) console.log(`REQ ${r.id} (t${r.turn}) opt=${o.id} cost=${o.cost} -> ${k} ${reformFlags.has(k)?'REFORM':''}${hardFlags.has(k)?'HARD':''}`);
  }
}
for (const sc of [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES]) for (const c of sc.choices) {
  for (const k of Object.keys(c.effects?.flags ?? {})) {
    if (reformFlags.has(k) || hardFlags.has(k)) console.log(`SCENE ${sc.id} choice=${c.id} -> ${k} ${reformFlags.has(k)?'REFORM':''}${hardFlags.has(k)?'HARD':''}`);
  }
}
