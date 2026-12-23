import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene,
  enterScenes, resolveTurn, startPrologue, validateOrders, LAST_TURN, nextTheatreCue,
} from '../../src/sim/engine';
import { METER_KEYS, type GameState, type Orders } from '../../src/sim/types';
import { mulberry32 } from '../../src/sim/rng';
import { randomInt, randomOrdersFor } from './random-orders';
import { coupRisk } from '../../src/content/era1961/endings';
import { isValidGameState } from '../../src/sim/persist';
import { isBankrupt } from '../../src/sim/legacy';

const THEATRE_METER_KEYS = ['controlo', 'guerrilha', 'apoio', 'equipamento', 'comando'] as const;

export interface RunResult {
  seed: number;
  state: GameState;
  ending: string;
  requestsPicked: Record<string, string>;
  scenesPicked: Record<string, string>;
  ordersLog: Orders[];
  altSeen: string[];
  invariantErrors: string[];
  negativeReservesTurns: number[];
  treasuryCrisisTurns: number[];
  bankruptTurns: number[];
  minReserves: number;
  finalAngola: string;
  finalGuine: string;
  finalMoz: string;
  maxRisk: number;
  minMeters: Record<string, number>;
  maxMeters: Record<string, number>;
}

export function ordersForSeed(state: GameState, seed: number): Orders {
  return randomOrdersFor(state, mulberry32(seed * 104729 + state.turn * 17 + 7), seed);
}

export function runRandom(seed: number): RunResult {
  const rng = mulberry32(seed * 7919 + 13);
  const requestsPicked: Record<string, string> = {};
  const scenesPicked: Record<string, string> = {};
  const ordersLog: Orders[] = [];
  const altSeen: string[] = [];
  const invariantErrors: string[] = [];
  const negativeReservesTurns: number[] = [];
  const treasuryCrisisTurns: number[] = [];
  const bankruptTurns: number[] = [];
  const minMeters: Record<string, number> = {};
  const maxMeters: Record<string, number> = {};
  let maxRisk = 0;
  const check = (s: GameState, label: string) => {
    for (const k of METER_KEYS) {
      if (!Number.isFinite(s.meters[k]) || s.meters[k] < 0 || s.meters[k] > 100) invariantErrors.push(`${label}: meter ${k}=${s.meters[k]}`);
      minMeters[k] = Math.min(minMeters[k] ?? 100, s.meters[k]);
      maxMeters[k] = Math.max(maxMeters[k] ?? 0, s.meters[k]);
    }
    for (const [k, v] of Object.entries(s.sentiments)) {
      if (!Number.isFinite(v) || v < 0 || v > 100) invariantErrors.push(`${label}: sentiment ${k}=${v}`);
    }
    for (const [tid, t] of Object.entries(s.theatres)) {
      for (const f of THEATRE_METER_KEYS) {
        const v = t[f];
        if (!Number.isFinite(v) || v < 0 || v > 100) invariantErrors.push(`${label}: ${tid}.${f}=${v}`);
      }
      if (!Number.isFinite(t.tropas) || t.tropas < 0) invariantErrors.push(`${label}: ${tid}.tropas=${t.tropas}`);
    }
    if (!Number.isFinite(s.reservas)) invariantErrors.push(`${label}: reservas NaN`);
    const validState = Boolean(isValidGameState(s));
    if (!validState && s.phase !== 'start') invariantErrors.push(`${label}: invalid state (${s.phase}, t${s.turn})`);
  };
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  let minReserves = s.reservas;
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
      const o = ordersForSeed(s, seed);
      for (const [rid, oid] of Object.entries(o.answers)) requestsPicked[rid] = oid;
      ordersLog.push(o);
      const errs = validateOrders(s, o);
      if (errs.length) throw new Error(`invalid random orders seed ${seed} t${t}: ${errs.join(' ')}`);
      const res = resolveTurn(s, o);
      s = afterReport(res.state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
      check(s, `seed${seed}/t${t}`);
      minReserves = Math.min(minReserves, s.reservas);
      if (s.reservas < 0) negativeReservesTurns.push(t);
      if (s.flags.criseTesouro === true) treasuryCrisisTurns.push(t);
      if (isBankrupt(s)) bankruptTurns.push(t);
      maxRisk = Math.max(maxRisk, coupRisk(s));
    }
  }
  return {
    seed,
    state: s,
    ending: s.endingId ?? 'NONE',
    requestsPicked,
    scenesPicked,
    ordersLog,
    altSeen,
    invariantErrors,
    negativeReservesTurns,
    treasuryCrisisTurns,
    bankruptTurns,
    minReserves,
    finalAngola: `${s.theatres.angola.controlo.toFixed(1)}/${s.theatres.angola.guerrilha.toFixed(1)}/${s.theatres.angola.apoio.toFixed(1)}`,
    finalGuine: `${s.theatres.guine.controlo.toFixed(1)}/${s.theatres.guine.guerrilha.toFixed(1)}/${s.theatres.guine.apoio.toFixed(1)}`,
    finalMoz: `${s.theatres.mocambique.controlo.toFixed(1)}/${s.theatres.mocambique.guerrilha.toFixed(1)}/${s.theatres.mocambique.apoio.toFixed(1)}`,
    maxRisk,
    minMeters,
    maxMeters,
  };
}
