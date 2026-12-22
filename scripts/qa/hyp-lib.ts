import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  nextTheatreCue,
  resolveTurn,
  startPrologue,
  validateOrders,
  LAST_TURN,
  PREC_START_TURN,
  LEGACY_LAST_TURN,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable, MAX_OPERATIONS } from '../../src/content/era1961/operations';
import { isValidGameState } from '../../src/sim/persist';
import { REFORM_PICKS, HARDLINE_PICKS, HARDLINE_ANSWERS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, ARRIVAL_PICKS } from './profiles';
import type { GameState, Orders } from '../../src/sim/types';

export { REFORM_PICKS, HARDLINE_PICKS, HARDLINE_ANSWERS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, ARRIVAL_PICKS };

export type AnswerSpec = Record<string, string>;
export type PickSpec = Record<string, string>;

export interface RunOpts {
  seed?: number;
  picks?: PickSpec;
  answers?: AnswerSpec;
  /** Override lowest-cost default per turn for unanswered requests. */
  answerRule?: 'cheapest' | 'first' | 'last' | 'priciest';
  /** Fallback pick when scene is unlisted: first / last / middle / index. */
  defaultPick?: 'first' | 'last' | 'middle';
  contingente?: (turn: number, state: GameState) => number;
  ops?: 'none' | 'all' | 'historical' | ((turn: number, state: GameState, orders: Orders) => string[]);
  ramos?: Partial<Orders['ramos']>;
  doutrina?: Partial<Orders['doutrina']>;
  opPlans?: Orders['opPlans'];
  stopAtStartTurn?: number;
  stopAtReportTurn?: number;
}

export interface RunTrace {
  state: GameState;
  checks: string[];
  startStates: Record<number, GameState>;
  warroomStates: Record<number, GameState>;
  reportStates: Record<number, GameState>;
  picks: PickSpec;
  answers: AnswerSpec;
  altSeen: string[];
}

const HISTORICAL_OPS = ['op_norte', 'op_fronteira', 'op_aldeamentos', 'op_guine_patrulhas', 'op_tridente', 'op_aguia', 'op_grifo', 'op_africanizacao', 'op_tete'];

export function pickAnswer(req: { id: string; options: { id: string; cost: number }[] }, spec: AnswerSpec, rule: RunOpts['answerRule']): string {
  const explicit = spec[req.id];
  if (explicit) return explicit;
  if (rule === 'first') return req.options[0].id;
  if (rule === 'last') return req.options[req.options.length - 1].id;
  if (rule === 'priciest') return [...req.options].sort((a, b) => b.cost - a.cost)[0].id;
  return [...req.options].sort((a, b) => a.cost - b.cost)[0].id;
}

export function drainScenes(
  s0: GameState,
  picks: PickSpec,
  defaultPick: 'first' | 'last' | 'middle' = 'first',
): { state: GameState; picked: PickSpec } {
  let s = s0;
  const picked: PickSpec = {};
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s);
    if (!sc) throw new Error('scene phase without current scene');
    const ids = sc.choices.map((c) => c.id);
    let pick = picks[sc.id];
    if (!pick || !ids.includes(pick)) {
      if (defaultPick === 'last') pick = ids[ids.length - 1];
      else if (defaultPick === 'middle') pick = ids[Math.min(1, ids.length - 1)];
      else pick = ids[0];
    }
    picked[sc.id] = pick;
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop guard');
  }
  return { state: s, picked };
}

export function ordersForTurn(
  s: GameState,
  turn: number,
  opts: Pick<RunOpts, 'answers' | 'answerRule' | 'contingente' | 'ops' | 'ramos' | 'doutrina' | 'opPlans'>,
  answered: AnswerSpec,
): Orders {
  const o = emptyOrders();
  for (const r of requestsForTurn(turn)) {
    o.answers[r.id] = pickAnswer(r, opts.answers ?? {}, opts.answerRule);
    answered[r.id] = o.answers[r.id];
  }
  if (turn >= PREC_START_TURN) return o;
  o.contingente = opts.contingente ? opts.contingente(turn, s) : (turn === 0 ? 15 : turn === 1 ? 5 : 0);
  o.ramos = { exercito: 50, forcaAerea: 30, fuzileiros: 20, ...(opts.ramos ?? {}) };
  o.doutrina = { mobilidade: 50, ocupacao: 30, psicossocial: 20, ...(opts.doutrina ?? {}) };
  const troopsAfter = s.theatres.angola.tropas + o.contingente;
  if (opts.ops === 'all' || opts.ops === 'historical') {
    for (const op of OPERATIONS) {
      if (o.operacoes.length >= MAX_OPERATIONS) break;
      if (opts.ops === 'historical' && !HISTORICAL_OPS.includes(op.id)) continue;
      if (operationAvailable(op, turn, troopsAfter, s.flags, o, s.operationProgress)) o.operacoes.push(op.id);
    }
  } else if (typeof opts.ops === 'function') {
    for (const id of opts.ops(turn, s, o)) {
      if (o.operacoes.length >= MAX_OPERATIONS) break;
      if (OPERATIONS.some((x) => x.id === id) && !o.operacoes.includes(id)) o.operacoes.push(id);
    }
  }
  if (opts.opPlans) o.opPlans = opts.opPlans;
  return o;
}

/** Full deterministic engine run with trace snapshots. */
export function runTrace(opts: RunOpts): RunTrace {
  const picks = opts.picks ?? {};
  const answers = opts.answers ?? {};
  const answered: AnswerSpec = {};
  const chosen: PickSpec = {};
  const checks: string[] = [];
  const startStates: Record<number, GameState> = {};
  const warroomStates: Record<number, GameState> = {};
  const reportStates: Record<number, GameState> = {};
  const altSeen: string[] = [];
  let s = startPrologue(createInitialState(opts.seed ?? 1961));
  s = enterScenes(s, -1);
  let d = drainScenes(s, picks, opts.defaultPick);
  s = d.state;
  Object.assign(chosen, d.picked);
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (opts.stopAtStartTurn === t && s.turn === t && s.phase === 'briefing') {
      startStates[t] = s;
      return { state: s, checks, startStates, warroomStates, reportStates, picks: chosen, answers: answered, altSeen };
    }
    if (s.turn !== t) throw new Error(`turn desync: expected ${t}, got ${s.turn} (${s.phase})`);
    if (s.phase === 'briefing') {
      startStates[t] = s;
      s = enterScenes(s, t);
    }
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altSeen.push(id);
      d = drainScenes(s, picks, opts.defaultPick);
      s = d.state;
      Object.assign(chosen, d.picked);
    }
    if (s.phase === 'epilogue') break;
    if (s.phase !== 'warroom') throw new Error(`expected warroom at t${t}, got ${s.phase}`);
    warroomStates[t] = s;
    const o = ordersForTurn(s, t, opts, answered);
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`invalid orders t${t}: ${errs.join(' ')}`);
    const res = resolveTurn(s, o);
    reportStates[t] = res.state;
    if (!isValidGameState(res.state)) checks.push(`invalid report state t${t}`);
    if (opts.stopAtReportTurn === t) {
      return { state: res.state, checks, startStates, warroomStates, reportStates, picks: chosen, answers: answered, altSeen };
    }
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    if (!isValidGameState(s)) checks.push(`invalid state after turn t${t} (${s.phase})`);
  }
  return { state: s, checks, startStates, warroomStates, reportStates, picks: chosen, answers: answered, altSeen };
}

/** Reach the briefing at start of a given turn from a legacy profile. */
export function legacyStartState(arrival: 'abril' | 'acordo' | 'democracia' = 'democracia', turn = PREC_START_TURN, seed = 1961): GameState {
  const picks = ARRIVAL_PICKS[arrival];
  const r = runTrace({
    seed,
    picks,
    answers: { ...HARDLINE_ANSWERS, req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' },
    answerRule: 'cheapest',
    stopAtStartTurn: turn,
  });
  if (r.state.phase !== 'briefing' || r.state.turn !== turn) throw new Error(`failed to reach start of turn ${turn}: ${r.state.phase}/${r.state.turn}`);
  if (turn === PREC_START_TURN && r.state.flags.precChegada !== arrival) {
    throw new Error(`legacyStartState(${arrival}) actually arrived ${String(r.state.flags.precChegada)} (reform? ${String(r.state.flags.finalEleicoes)} etc)`);
  }
  return r.state;
}

/** Simulate PREC turns from a briefing state at `fromTurn` (default 30) through t34/end. */
export function runPrecFrom(
  start: GameState,
  picks: PickSpec,
  answers: AnswerSpec,
  fromTurn = start.turn,
  defaultPick: 'first' | 'last' | 'middle' = 'first',
): { state: GameState; startStates: Record<number, GameState>; reportStates: Record<number, GameState>; picks: PickSpec; answers: AnswerSpec; altSeen: string[]; ending: string | null; report34: string } {
  let s = start;
  const chosen: PickSpec = {};
  const answered: AnswerSpec = {};
  const startStates: Record<number, GameState> = {};
  const reportStates: Record<number, GameState> = {};
  const altSeen: string[] = [];
  for (let t = fromTurn; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (s.turn !== t) throw new Error(`PREC turn desync expected ${t}, got ${s.turn}/${s.phase}`);
    if (s.phase === 'briefing') {
      startStates[t] = s;
      s = enterScenes(s, t);
    }
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altSeen.push(id);
      const d = drainScenes(s, picks, defaultPick);
      s = d.state;
      Object.assign(chosen, d.picked);
    }
    if (s.phase !== 'warroom') throw new Error(`expected PREC warroom at t${t}, got ${s.phase}`);
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) {
      const opt = answers[r.id] ?? r.options[0].id;
      if (!r.options.some((x) => x.id === opt)) throw new Error(`bad PREC answer ${r.id}:${opt}`);
      o.answers[r.id] = opt;
      answered[r.id] = opt;
    }
    const res = resolveTurn(s, o);
    reportStates[t] = res.state;
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  let report34 = '';
  if (reportStates[34]) report34 = reportStates[34].reports[reportStates[34].reports.length - 1].narrative.join(' ');
  return { state: s, startStates, reportStates, picks: chosen, answers: answered, altSeen, ending: s.endingId, report34 };
}

export function endingAtTurn(state: GameState): string {
  if (state.endingId) return state.endingId;
  return state.turn >= PREC_START_TURN ? (state as any).flags?.__dummy ?? '' : '';
}

export function summarizeRun(r: RunTrace): string {
  const s = r.state;
  return `ending=${s.endingId ?? 'none'} phase=${s.phase} turn=${s.turn} arrival=${String(s.flags.precChegada ?? '')} reserves=${Math.round(s.reservas)} alt=[${r.altSeen.join(',')}]`;
}

export { LAST_TURN, PREC_START_TURN, LEGACY_LAST_TURN };
