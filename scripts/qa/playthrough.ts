import { LAST_TURN } from '../../src/sim/engine';
import { METER_KEYS } from '../../src/sim/types';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { runRandom } from './random-playthrough';

const N = Number(process.argv[2] ?? 300);
const endings: Record<string, number> = {};
const arrivals: Record<string, number> = {};
const altCounts: Record<string, number> = {};
const reqOpts = new Map<string, Set<string>>();
const sceneChoices = new Map<string, Set<string>>();
const allFlags: Record<string, number> = {};
let invariantRuns = 0;
let negRuns = 0;
let negTotal = 0;
const angolaSamples: string[] = [];
const guineSamples: string[] = [];
const mozSamples: string[] = [];
let sumRisk = 0;
let maxRiskAll = 0;
const meterSums: Record<string, number> = {};

for (let seed = 1; seed <= N; seed++) {
  const r = runRandom(seed);
  endings[r.ending] = (endings[r.ending] ?? 0) + 1;
  if (r.state.flags.precChegada) {
    const k = String(r.state.flags.precChegada);
    arrivals[k] = (arrivals[k] ?? 0) + 1;
  } else arrivals[r.ending] = (arrivals[r.ending] ?? 0) + 1;
  for (const a of r.altSeen) altCounts[a] = (altCounts[a] ?? 0) + 1;
  for (const [rid, oid] of Object.entries(r.requestsPicked)) {
    if (!reqOpts.has(rid)) reqOpts.set(rid, new Set());
    reqOpts.get(rid)!.add(oid);
  }
  for (const [sid, cid] of Object.entries(r.scenesPicked)) {
    if (!sceneChoices.has(sid)) sceneChoices.set(sid, new Set());
    sceneChoices.get(sid)!.add(cid);
  }
  for (const [k, v] of Object.entries(r.state.flags)) if (v === true) allFlags[k] = (allFlags[k] ?? 0) + 1;
  if (r.invariantErrors.length) {
    invariantRuns++;
    if (invariantRuns <= 5) console.log('INVARIANT', r.invariantErrors.slice(0, 5));
  }
  if (r.negativeReservesTurns.length) {
    negRuns++;
    negTotal += r.negativeReservesTurns.length;
  }
  if (seed <= 5) {
    angolaSamples.push(r.finalAngola);
    guineSamples.push(r.finalGuine);
    mozSamples.push(r.finalMoz);
  }
  sumRisk += r.maxRisk;
  maxRiskAll = Math.max(maxRiskAll, r.maxRisk);
  for (const k of METER_KEYS) meterSums[k] = (meterSums[k] ?? 0) + r.state.meters[k];
}
console.log(`\n=== Random playthroughs: ${N} runs ===`);
console.log('Endings:', endings);
console.log('Arrivals (legacy ending or PREC arrival):', arrivals);
console.log('Alt events:', altCounts);
console.log('Invariant failing runs:', invariantRuns, '| runs with negative reserves:', negRuns, 'total negative-reserve turns:', negTotal);
console.log('avg of per-run max coup risk:', (sumRisk / N).toFixed(1), 'max:', maxRiskAll);
console.log('avg final meters:', Object.fromEntries(METER_KEYS.map((k) => [k, (meterSums[k] / N).toFixed(1)])));
console.log('angola c/g/a samples:', angolaSamples);
console.log('guine c/g/a samples:', guineSamples);
console.log('moz c/g/a samples:', mozSamples);

const missingOpts: string[] = [];
let totalOpts = 0;
for (let t = 0; t <= LAST_TURN; t++) {
  for (const rq of requestsForTurn(t)) {
    for (const o of rq.options) {
      totalOpts++;
      if (!reqOpts.get(rq.id)?.has(o.id)) missingOpts.push(`${rq.id}:${o.id}`);
    }
  }
}
console.log(`Request option coverage: ${totalOpts - missingOpts.length}/${totalOpts}`, missingOpts.length ? { missingOpts } : '');
const { SCENES } = await import('../../src/content/era1961/scenes');
const { ALT_SCENES } = await import('../../src/content/era1961/altEvents');
const { PREC_ALT_SCENES } = await import('../../src/content/era1974/altEvents');
const allScenes = [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES];
const seenScenes = new Set(sceneChoices.keys());
const missingScenes = allScenes.filter((sc) => !seenScenes.has(sc.id)).map((sc) => sc.id);
const missingChoices: string[] = [];
let totalChoices = 0;
for (const sc of allScenes) {
  for (const c of sc.choices) {
    totalChoices++;
    if (!sceneChoices.get(sc.id)?.has(c.id)) missingChoices.push(`${sc.id}:${c.id}`);
  }
}
console.log(`Scene coverage: ${new Set(allScenes.map((s) => s.id)).size - missingScenes.length}/${new Set(allScenes.map((s) => s.id)).size}`, missingScenes.length ? { missingScenes } : '');
console.log(`Scene choice coverage: ${totalChoices - missingChoices.length}/${totalChoices}`, missingChoices.length ? { missingChoices } : '');
