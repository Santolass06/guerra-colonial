import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, guidedOrdersFor, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN, nextTheatreCue,
} from '../../src/sim/engine';
import type { GameState, Orders } from '../../src/sim/types';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { coupRisk, reformScore, hardScore, computeEndingId } from '../../src/content/era1961/endings';
import { GUIDED_SCENE_CHOICES } from '../../src/content/guided';

export interface Profile {
  name: string;
  guided?: boolean;
  seed?: number;
  picks?: Record<string, string>;
  defaultPick?: 'first' | 'last' | 'middle';
  answers?: Record<string, string>;
  answerRule?: 'cheapest' | 'first' | 'last' | 'priciest';
  contingente?: (t: number, s: GameState) => number;
  ops?: 'none' | 'all' | 'historical';
  ramos?: Record<string, number>;
  doutrina?: Record<string, number>;
  stopAtReportTurn?: number;
}

export interface RunSummary {
  profile: string;
  ending: string | null;
  phase: string;
  turn: number;
  arrived: string | null;
  legacyEnding: string | null;
  reform: number;
  hard: number;
  risk: number;
  reserves: number;
  minReserves: number;
  negTurns: number[];
  meters: Record<string, number>;
  scenes: string[];
  alt: string[];
  choices: Record<string, string>;
  answers: Record<string, string>;
  state: GameState;
}

export function runProfile(p: Profile): RunSummary {
  const picks = p.picks ?? {};
  const answers = p.answers ?? {};
  const defIdx = p.defaultPick === 'last' ? -1 : p.defaultPick === 'middle' ? 1 : 0;
  let s = startPrologue(createInitialState(p.seed ?? 1961));
  if (p.guided) s = { ...s, guided: true };
  s = enterScenes(s, -1);
  const scenes: string[] = [];
  const alt: string[] = [];
  const chosen: Record<string, string> = {};
  const answered: Record<string, string> = {};
  const negTurns: number[] = [];
  let minReserves = Infinity;
  const runScenes = () => {
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      scenes.push(sc.id);
      if (sc.id.startsWith('alt_') || sc.id.startsWith('prec_')) alt.push(sc.id);
      const ids = sc.choices.map((c) => c.id);
      const pick = p.guided
        ? GUIDED_SCENE_CHOICES[sc.id]
        : picks[sc.id] ?? ids[defIdx < 0 ? ids.length - 1 : Math.min(defIdx, ids.length - 1)];
      if (!ids.includes(pick)) throw new Error(`Profile ${p.name}: scene ${sc.id} has no choice ${pick} (has ${ids.join(',')})`);
      chosen[sc.id] = pick;
      s = chooseOption(s, pick);
      s = advanceScene(s);
      if (++guard > 60) throw new Error(`Profile ${p.name}: scene loop stuck`);
    }
  };
  runScenes();
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (s.turn !== t) throw new Error(`Profile ${p.name}: expected turn ${t}, got ${s.turn} (${s.phase})`);
    s = enterScenes(s, t);
    runScenes();
    if (s.phase === 'epilogue') break;
    if (s.phase !== 'warroom') throw new Error(`Profile ${p.name}: expected warroom at t${t}, got ${s.phase}`);
    const o: Orders = p.guided ? guidedOrdersFor(s) : emptyOrders();
    if (!p.guided) {
      for (const r of requestsForTurn(t)) {
        let opt = answers[r.id];
        if (!opt) {
          if (p.answerRule === 'first') opt = r.options[0].id;
          else if (p.answerRule === 'last') opt = r.options[r.options.length - 1].id;
          else if (p.answerRule === 'priciest') opt = [...r.options].sort((a, b) => b.cost - a.cost)[0].id;
          else opt = [...r.options].sort((a, b) => a.cost - b.cost)[0].id;
        }
        if (!r.options.some((x) => x.id === opt)) throw new Error(`Profile ${p.name}: request ${r.id} has no option ${opt}`);
        o.answers[r.id] = opt;
        answered[r.id] = opt;
      }
      if (t < PREC_START_TURN) {
        o.contingente = p.contingente ? p.contingente(t, s) : t === 0 ? 15 : t === 1 ? 5 : 0;
        o.ramos = { exercito: 50, forcaAerea: 30, fuzileiros: 20, ...(p.ramos ?? {}) };
        o.doutrina = { mobilidade: 50, ocupacao: 30, psicossocial: 20, ...(p.doutrina ?? {}) };
        if (p.ops === 'all' || p.ops === 'historical') {
          const tAfter = s.theatres.angola.tropas + o.contingente;
          for (const op of OPERATIONS) {
            if (o.operacoes.length >= 2) break;
            if (
              p.ops === 'historical' &&
              !['op_norte', 'op_fronteira', 'op_aldeamentos', 'op_guine_patrulhas', 'op_tridente', 'op_aguia', 'op_grifo', 'op_africanizacao', 'op_tete'].includes(op.id)
            )
              continue;
            if (operationAvailable(op, t, tAfter, s.flags, o, s.operationProgress)) o.operacoes.push(op.id);
          }
        }
      }
    } else {
      Object.assign(answered, o.answers);
    }
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`Profile ${p.name} t${t}: ${errs.join(' ')}`);
    const res = resolveTurn(s, o);
    if (!Number.isFinite(res.state.reservas)) {
      console.log(`[NaN] ${p.name} turn ${t}: before=${s.reservas} committed=${JSON.stringify(o.answers)} -> ${res.state.reservas}`);
      throw new Error(`reserves NaN at turn ${t}`);
    }
    if (p.stopAtReportTurn === t) {
      s = res.state;
      break;
    }
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    if (!Number.isFinite(s.reservas)) {
      console.log(`[NaN-afterReport] ${p.name} turn ${t}: afterReport -> ${s.reservas} phase=${s.phase} turn=${s.turn}`);
      throw new Error(`reserves NaN after afterReport turn ${t}`);
    }
    if (s.reservas < 0) negTurns.push(t);
    minReserves = Math.min(minReserves, s.reservas);
  }
  return {
    profile: p.name,
    ending: s.endingId,
    phase: s.phase,
    turn: s.turn,
    arrived: typeof s.flags.precChegada === 'string' ? s.flags.precChegada : null,
    legacyEnding: s.turn === 29 ? (s.endingId ?? computeEndingId(s)) : null,
    reform: reformScore(s),
    hard: hardScore(s),
    risk: coupRisk(s),
    reserves: Math.round(s.reservas),
    minReserves: Math.round(minReserves === Infinity ? s.reservas : minReserves),
    negTurns,
    meters: s.meters,
    scenes,
    alt,
    choices: chosen,
    answers: answered,
    state: s,
  };
}

export function summarize(r: RunSummary): string {
  return `${r.profile}: ending=${r.ending} phase=${r.phase} turn=${r.turn} arrived=${r.arrived} reform=${r.reform} hard=${r.hard} risk=${r.risk} reserves=${r.reserves} (min ${r.minReserves}, neg turns ${r.negTurns.length}) alts=[${r.alt.join(',')}]`;
}
