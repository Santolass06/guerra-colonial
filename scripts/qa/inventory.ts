import { SCENES } from '../../src/content/era1961/scenes';
import { PREC_SCENES } from '../../src/content/era1974/scenes';
import { REQUESTS, requestsForTurn } from '../../src/content/era1961/requests';
import { PREC_REQUESTS } from '../../src/content/era1974/requests';
import { OPERATIONS } from '../../src/content/era1961/operations';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { TURN_INFO } from '../../src/content/era1961/briefings';
import { PREC_TURN_INFO } from '../../src/content/era1974/briefings';

console.log('TURN_INFO', TURN_INFO.length, PREC_TURN_INFO.length);
console.log('SCENES total', SCENES.length, 'PREC_SCENES', PREC_SCENES.length, 'ALT', ALT_SCENES.length, 'PREC_ALT', PREC_ALT_SCENES.length);
console.log('REQUESTS', REQUESTS.length, 'PREC_REQUESTS', PREC_REQUESTS.length);
console.log('OPERATIONS', OPERATIONS.length);

console.log('\n--- Requests per turn ---');
for (let t = 0; t <= 34; t++) {
  const rs = requestsForTurn(t);
  const costs = rs.map(r => r.options.map(o => o.cost));
  const totalMin = costs.reduce((a, b) => a + Math.min(...b), 0);
  const totalMax = costs.reduce((a, b) => a + Math.max(...b), 0);
  console.log(`t${t} (${TURN_INFO[t].short}): ${rs.length} reqs [${rs.map(r => r.id + ':' + r.options.map(o=>o.id).join('/')).join(', ')}] cost min=${totalMin} max=${totalMax}`);
}

console.log('\n--- Requests oddities ---');
const allReq = REQUESTS;
const ids = new Set<string>();
let optCount = 0;
for (const r of allReq) {
  if (ids.has(r.id)) console.log('DUP req id', r.id);
  ids.add(r.id);
  if (r.options.length !== 3) console.log('REQ', r.id, 'options', r.options.length);
  const oids = new Set(r.options.map(o => o.id));
  if (oids.size !== r.options.length) console.log('DUP opt id', r.id);
  optCount += r.options.length;
  for (const o of r.options) {
    if (o.consequence && o.consequence.delay !== 1 && o.consequence.delay !== 2) console.log('delay odd', r.id, o.id, o.consequence.delay);
    if (o.consequence && r.turn + o.consequence.delay > 34) console.log('consequence after game end', r.id, o.id, r.turn, o.consequence.delay);
    if (o.effects?.reservas) console.log('option effects.reservas present', r.id, o.id, o.effects.reservas);
    if (!o.effects && !o.consequence) console.log('option no effect/consequence', r.id, o.id);
  }
  const labels = r.options.map(o => o.label);
  if (new Set(labels).size !== labels.length) console.log('dup labels', r.id);
}
console.log('total requests', allReq.length, 'total options', optCount);

console.log('\n--- Scene stats ---');
const byTurn: Record<number, string[]> = {};
for (const s of SCENES) {
  (byTurn[s.turn] ??= []).push(s.id + (s.when ? '(when)' : '') + ':' + s.choices.length);
}
for (const t of Object.keys(byTurn).map(Number).sort((a,b)=>a-b)) console.log(`scene turn ${t}:`, byTurn[t].join(', '));
console.log('PREC scenes:', PREC_SCENES.map(s=>`${s.turn}:${s.id}:${s.choices.length}${s.when?'(when)':''}`).join(', '));
const allScenes = [...SCENES, ...PREC_SCENES];
const sids = new Set<string>();
for (const s of allScenes) {
  if (sids.has(s.id)) console.log('DUP scene id', s.id);
  sids.add(s.id);
  const cids = new Set(s.choices.map(c=>c.id));
  if (cids.size !== s.choices.length) console.log('DUP choice id in', s.id);
  if (s.blocks.filter(b=>!b.when).length === 0) console.log('scene all blocks conditional', s.id);
  if (!s.daysLater) console.log('scene no daysLater', s.id);
}
console.log('all scenes', allScenes.length, 'scripted choices', allScenes.reduce((a,s)=>a+s.choices.length,0));

console.log('\n--- Operations ---');
for (const op of OPERATIONS) console.log(op.id, 'theatre=', op.theatre ?? 'angola', 'turns', op.fromTurn, '-', op.toTurn, 'cost', op.cost, 'minT', op.minTroops, 'eff', op.effortBonus, 'req', JSON.stringify(op.requires ?? {}), 'flag', op.flag ?? '-');
