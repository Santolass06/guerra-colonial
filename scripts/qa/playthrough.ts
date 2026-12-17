import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN, LEGACY_LAST_TURN, nextTheatreCue,
} from '../../src/sim/engine';
import { METER_KEYS, BRANCH_KEYS, DOCTRINE_AXES, type GameState, type Orders } from '../../src/sim/types';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { OPERATIONS, MAX_OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { mulberry32 } from '../../src/sim/rng';
import { coupRisk, computeEndingId, reformScore, hardScore, interimOutcome } from '../../src/content/era1961/endings';
import { isValidGameState } from '../../src/sim/persist';

function randomInt(rng: () => number, maxInclusive: number): number {
  return Math.floor(rng() * (maxInclusive + 1));
}
function randomShares(rng: () => number, keys: readonly string[]): Record<string, number> {
  const cuts: number[] = [];
  for (let i = 0; i < keys.length - 1; i++) cuts.push(randomInt(rng, 20));
  cuts.sort((a, b) => a - b);
  const parts: number[] = [];
  let prev = 0;
  for (const c of cuts) { parts.push((c - prev) * 5); prev = c; }
  parts.push((20 - prev) * 5);
  const rec: Record<string, number> = {};
  keys.forEach((k, i) => (rec[k] = parts[i]));
  return rec;
}
function randomOrders(s: GameState, rng: () => number): Orders {
  const o = emptyOrders();
  for (const req of requestsForTurn(s.turn)) {
    o.answers[req.id] = req.options[randomInt(rng, req.options.length - 1)].id;
  }
  o.contingente = randomInt(rng, 6) * 5;
  o.ramos = randomShares(rng, BRANCH_KEYS) as Orders['ramos'];
  o.doutrina = randomShares(rng, DOCTRINE_AXES) as Orders['doutrina'];
  const tropas = s.theatres.angola.tropas + o.contingente;
  const avail = OPERATIONS.filter((op) => operationAvailable(op, s.turn, tropas, s.flags, o));
  const picks: string[] = [];
  const max = Math.min(MAX_OPERATIONS, avail.length);
  const want = max > 0 ? randomInt(rng, max) : 0;
  for (let i = 0; i < want; i++) picks.push(avail[i].id);
  o.operacoes = picks;
  return o;
}

export interface RunResult {
  seed: number;
  state: GameState;
  ending: string;
  arrivedPrec: boolean;
  requestsPicked: Record<string, string>;
  scenesPicked: Record<string, string>;
  altSeen: string[];
  invariantErrors: string[];
  negativeReservesTurns: number[];
  finalAngola: string;
  finalGuine: string;
  finalMoz: string;
  maxRisk: number;
  minMeters: Record<string, number>;
  maxMeters: Record<string, number>;
}

export function runRandom(seed: number): RunResult {
  const rng = mulberry32(seed * 7919 + 13);
  const requestsPicked: Record<string, string> = {};
  const scenesPicked: Record<string, string> = {};
  const altSeen: string[] = [];
  const invariantErrors: string[] = [];
  const negativeReservesTurns: number[] = [];
  const minMeters: Record<string, number> = {}; const maxMeters: Record<string, number> = {};
  let maxRisk = 0;
  const check = (s: GameState, label: string) => {
    for (const k of METER_KEYS) {
      if (!Number.isFinite(s.meters[k]) || s.meters[k] < 0 || s.meters[k] > 100) invariantErrors.push(`${label}: meter ${k}=${s.meters[k]}`);
      minMeters[k] = Math.min(minMeters[k] ?? 100, s.meters[k]); maxMeters[k] = Math.max(maxMeters[k] ?? 0, s.meters[k]);
    }
    for (const [k, v] of Object.entries(s.sentiments)) if (!Number.isFinite(v) || v < 0 || v > 100) invariantErrors.push(`${label}: sentiment ${k}=${v}`);
    for (const [tid, t] of Object.entries(s.theatres)) {
      for (const f of ['controlo','guerrilha','apoio','equipamento','comando']) {
        const v = (t as any)[f]; if (!Number.isFinite(v) || v < 0 || v > 100) invariantErrors.push(`${label}: ${tid}.${f}=${v}`);
      }
      if (!Number.isFinite(t.tropas) || t.tropas < 0) invariantErrors.push(`${label}: ${tid}.tropas=${t.tropas}`);
    }
    if (!Number.isFinite(s.reservas)) invariantErrors.push(`${label}: reservas NaN`);
    if (!isValidGameState(s) && s.phase !== 'start') invariantErrors.push(`${label}: invalid state (${s.phase}, t${s.turn})`);
  };
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (t >= 0) s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altSeen.push(id);
    }
    let guard = 0;
    while (s.phase === 'scene') {
      const scene = currentScene(s);
      if (!scene) throw new Error(`scene phase without scene seed ${seed} t${t}`);
      const choice = scene.choices[randomInt(rng, scene.choices.length - 1)];
      scenesPicked[scene.id] = choice.id;
      s = chooseOption(s, choice.id);
      s = advanceScene(s);
      if (++guard > 40) throw new Error('stuck in scenes');
    }
    if (t >= 0) {
      const o = randomOrders(s, rng);
      for (const [rid, oid] of Object.entries(o.answers)) requestsPicked[rid] = oid;
      const errs = validateOrders(s, o);
      if (errs.length) throw new Error(`invalid random orders seed ${seed} t${t}: ${errs.join(' ')}`);
      const res = resolveTurn(s, o);
      s = afterReport(res.state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
      check(s, `seed${seed}/t${t}`);
      if (s.reservas < 0) negativeReservesTurns.push(t);
      maxRisk = Math.max(maxRisk, coupRisk(s));
    }
  }
  return {
    seed, state: s, ending: s.endingId ?? 'NONE', arrivedPrec: s.turn >= PREC_START_TURN || s.flags.precChegada !== undefined,
    requestsPicked, scenesPicked, altSeen, invariantErrors, negativeReservesTurns,
    finalAngola: `${s.theatres.angola.controlo.toFixed(1)}/${s.theatres.angola.guerrilha.toFixed(1)}/${s.theatres.angola.apoio.toFixed(1)}`,
    finalGuine: `${s.theatres.guine.controlo.toFixed(1)}/${s.theatres.guine.guerrilha.toFixed(1)}/${s.theatres.guine.apoio.toFixed(1)}`,
    finalMoz: `${s.theatres.mocambique.controlo.toFixed(1)}/${s.theatres.mocambique.guerrilha.toFixed(1)}/${s.theatres.mocambique.apoio.toFixed(1)}`,
    maxRisk, minMeters, maxMeters,
  };
}

const N = Number(process.argv[2] ?? 300);
const endings: Record<string, number> = {};
const arrivals: Record<string, number> = {};
const altCounts: Record<string, number> = {};
const reqOpts = new Map<string, Set<string>>();
const sceneChoices = new Map<string, Set<string>>();
const allFlags: Record<string, number> = {};
let invariantRuns = 0; let negRuns = 0; let negTotal = 0;
const angolaSamples: string[] = []; const guineSamples: string[] = []; const mozSamples: string[] = [];
let sumRisk = 0; let maxRiskAll = 0;
const meterSums: Record<string, number> = {};
let precArrivalCounts: Record<string, number> = {};

for (let seed = 1; seed <= N; seed++) {
  const r = runRandom(seed);
  endings[r.ending] = (endings[r.ending] ?? 0) + 1;
  if (r.state.flags.precChegada) { const k = String(r.state.flags.precChegada); arrivals[k] = (arrivals[k] ?? 0) + 1; }
  else arrivals[r.ending] = (arrivals[r.ending] ?? 0) + 1;
  for (const a of r.altSeen) altCounts[a] = (altCounts[a] ?? 0) + 1;
  for (const [rid, oid] of Object.entries(r.requestsPicked)) { if (!reqOpts.has(rid)) reqOpts.set(rid, new Set()); reqOpts.get(rid)!.add(oid); }
  for (const [sid, cid] of Object.entries(r.scenesPicked)) { if (!sceneChoices.has(sid)) sceneChoices.set(sid, new Set()); sceneChoices.get(sid)!.add(cid); }
  for (const [k, v] of Object.entries(r.state.flags)) if (v === true) allFlags[k] = (allFlags[k] ?? 0) + 1;
  if (r.invariantErrors.length) { invariantRuns++; if (invariantRuns <= 5) console.log('INVARIANT', r.invariantErrors.slice(0, 5)); }
  if (r.negativeReservesTurns.length) { negRuns++; negTotal += r.negativeReservesTurns.length; }
  if (seed <= 5) { angolaSamples.push(r.finalAngola); guineSamples.push(r.finalGuine); mozSamples.push(r.finalMoz); }
  sumRisk += r.maxRisk; maxRiskAll = Math.max(maxRiskAll, r.maxRisk);
  for (const k of METER_KEYS) meterSums[k] = (meterSums[k] ?? 0) + r.state.meters[k];
}
console.log(`\n=== Random playthroughs: ${N} runs ===`);
console.log('Endings:', endings);
console.log('Arrivals (legacy ending or PREC arrival):', arrivals);
console.log('Alt events:', altCounts);
console.log('Invariant failing runs:', invariantRuns, '| runs with negative reserves:', negRuns, 'total negative-reserve turns:', negTotal);
console.log('avg of per-run max coup risk:', (sumRisk / N).toFixed(1), 'max:', maxRiskAll);
console.log('avg final meters:', Object.fromEntries(METER_KEYS.map(k => [k, (meterSums[k] / N).toFixed(1)])));
console.log('angola c/g/a samples:', angolaSamples);
console.log('guine c/g/a samples:', guineSamples);
console.log('moz c/g/a samples:', mozSamples);

// Coverage of request options
const missingOpts: string[] = [];
let totalOpts = 0;
for (let t = 0; t <= LAST_TURN; t++) for (const rq of requestsForTurn(t)) for (const o of rq.options) {
  totalOpts++; if (!reqOpts.get(rq.id)?.has(o.id)) missingOpts.push(`${rq.id}:${o.id}`);
}
console.log(`Request option coverage: ${totalOpts - missingOpts.length}/${totalOpts}`, missingOpts.length ? { missingOpts } : '');
// Coverage of scenes & choices (all scripted + alt)
const { SCENES } = await import('../../src/content/era1961/scenes');
const { ALT_SCENES } = await import('../../src/content/era1961/altEvents');
const { PREC_ALT_SCENES } = await import('../../src/content/era1974/altEvents');
const allScenes = [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES];
const seenScenes = new Set(sceneChoices.keys());
const missingScenes = allScenes.filter(sc => !seenScenes.has(sc.id)).map(sc => sc.id);
const missingChoices: string[] = [];
let totalChoices = 0;
for (const sc of allScenes) for (const c of sc.choices) { totalChoices++; if (!sceneChoices.get(sc.id)?.has(c.id)) missingChoices.push(`${sc.id}:${c.id}`); }
console.log(`Scene coverage: ${new Set(allScenes.map(s=>s.id)).size - missingScenes.length}/${new Set(allScenes.map(s=>s.id)).size}`, missingScenes.length ? { missingScenes } : '');
console.log(`Scene choice coverage: ${totalChoices - missingChoices.length}/${totalChoices}`, missingChoices.length ? { missingChoices } : '');
