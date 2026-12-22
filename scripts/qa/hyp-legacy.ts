import { writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders, enterScenes,
  nextTheatreCue, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN,
} from '../../src/sim/engine';
import { requestsForTurn, REQUESTS } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { computeEndingId, reformScore, hardScore, coupRisk, computeSuccessor, interimOutcome, getEnding } from '../../src/content/era1961/endings';
import { computePrecEndingId, getPrecEnding } from '../../src/content/era1974/endings';
import { isValidGameState } from '../../src/sim/persist';
import { mulberry32 } from '../../src/sim/rng';
import { METER_KEYS, BRANCH_KEYS, DOCTRINE_AXES, type GameState, type Orders } from '../../src/sim/types';
import { REFORM_PICKS, HARDLINE_PICKS, HARDLINE_ANSWERS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, ARRIVAL_PICKS, MODERATE_PREC_PICKS as MP, type PickSpec, type AnswerSpec } from './hyp-lib';

const BASE_PICKS: PickSpec = { ...ARRIVAL_PICKS.democracia };
const BASE_ANSWERS: AnswerSpec = { ...HARDLINE_ANSWERS, req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' };

function runScenesWith(s0: GameState, picks: PickSpec, defaultPick: 'first' | 'last' = 'first'): { state: GameState; chosen: PickSpec } {
  let s = s0;
  const chosen: PickSpec = {};
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    let pick = picks[sc.id];
    if (!pick || !ids.includes(pick)) pick = defaultPick === 'last' ? ids[ids.length - 1] : ids[0];
    chosen[sc.id] = pick;
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop');
  }
  return { state: s, chosen };
}
function pickAnswer(req: { id: string; options: { id: string; cost: number }[] }, answers: AnswerSpec, rule: 'cheapest' | 'first' | 'last' = 'cheapest') {
  const explicit = answers[req.id];
  if (explicit) return explicit;
  if (rule === 'first') return req.options[0].id;
  if (rule === 'last') return req.options[req.options.length - 1].id;
  return [...req.options].sort((a, b) => a.cost - b.cost)[0].id;
}
function ordersFor(s: GameState, answers: AnswerSpec, opts: { contingente?: number; rule?: 'cheapest' | 'first' | 'last'; ops?: string[] } = {}): Orders {
  const o = emptyOrders();
  for (const r of requestsForTurn(s.turn)) o.answers[r.id] = pickAnswer(r, answers, opts.rule ?? 'cheapest');
  if (s.turn < PREC_START_TURN) {
    o.contingente = opts.contingente ?? 0;
    o.ops = o.ops;
  }
  return o;
}

/** Run legacy to briefing at start of turn target using default profile; optionally custom per-turn. */
function legacyStart(target: number, pickOver: PickSpec = {}, answers: AnswerSpec = {}, opts: { contingente?: (t: number) => number; ops?: (t: number, s: GameState, o: Orders) => string[]; neutral?: boolean } = {}) {
  const picks = opts.neutral ? { ...pickOver } : { ...BASE_PICKS, ...pickOver };
  const ans = opts.neutral ? { ...answers } : { ...BASE_ANSWERS, ...answers };
  const defaultRule: 'cheapest' | 'first' = opts.neutral ? 'first' : 'cheapest';
  let s = startPrologue(createInitialState(1961));
  s = enterScenes(s, -1);
  let d = runScenesWith(s, picks); s = d.state;
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (s.turn !== t) throw new Error(`turn desync expected ${t} got ${s.turn}/${s.phase}`);
    if (t === target && s.phase === 'briefing') return s;
    if (s.phase === 'briefing') s = enterScenes(s, t);
    if (s.phase === 'scene') { d = runScenesWith(s, picks); s = d.state; }
    if (s.phase === 'epilogue') break;
    const o = ordersFor(s, ans, { contingente: opts.contingente ? opts.contingente(t) : (t === 0 ? 15 : t === 1 ? 5 : 0), rule: defaultRule });
    if (t >= PREC_START_TURN) { for (const r of requestsForTurn(t)) o.answers[r.id] = MODERATE_PREC_ANSWERS[r.id] ?? o.answers[r.id]; }
    for (const r of requestsForTurn(t)) { if (ans[r.id]) o.answers[r.id] = ans[r.id]; }
    if (opts.ops && t < PREC_START_TURN) o.operacoes = opts.ops(t, s, o);
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`invalid orders t${t}: ${errs.join(' ')}`);
    s = afterReport(resolveTurn(s, o).state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  return s;
}

/** Resolve one legacy turn t with custom scene & request picks from briefing start state, then continue to epilogue with continuation picks/answers. */
function runTurnAndFinish(startBriefing: GameState, t: number, pickOver: PickSpec, answerOver: AnswerSpec, contPicks: PickSpec = BASE_PICKS, contAnswers: AnswerSpec = BASE_ANSWERS, contPrecPicks: PickSpec = MP, contPrecAnswers: AnswerSpec = MODERATE_PREC_ANSWERS, contingente = (tt: number) => (tt === 0 ? 15 : tt === 1 ? 5 : 0)) {
  let s = enterScenes(startBriefing, t);
  const picks = { ...BASE_PICKS, ...pickOver };
  let chosen: PickSpec = {};
  if (s.phase === 'scene') { const d = runScenesWith(s, picks); s = d.state; chosen = d.chosen; }
  if (s.phase !== 'warroom') throw new Error(`t${t} expected warroom got ${s.phase}`);
  const o = emptyOrders();
  for (const r of requestsForTurn(t)) o.answers[r.id] = answerOver[r.id] ?? pickAnswer(r, BASE_ANSWERS, 'cheapest');
  if (t < PREC_START_TURN) o.contingente = contingente(t);
  const res = resolveTurn(s, o);
  const report = res.report;
  const turnState = res.state;
  let cur = afterReport(turnState);
  while (cur.phase === 'theatre') cur = nextTheatreCue(cur);
  for (let tt = t + 1; tt <= LAST_TURN; tt++) {
    if (cur.phase === 'epilogue') break;
    if (cur.turn !== tt) throw new Error(`continue desync expected ${tt} got ${cur.turn}/${cur.phase}`);
    if (cur.phase === 'briefing') cur = enterScenes(cur, tt);
    if (cur.phase === 'scene') {
      const picksUse = tt >= PREC_START_TURN ? { ...MODERATE_PREC_PICKS, ...contPrecPicks } : { ...contPicks, ...(tt === 23 ? { t23_cadeira_vazia: contPicks.t23_cadeira_vazia ?? 'caetano' } : {}) };
      cur = runScenesWith(cur, picksUse).state;
    }
    if (cur.phase === 'epilogue') break;
    const oo = emptyOrders();
    if (tt >= PREC_START_TURN) {
      for (const r of requestsForTurn(tt)) oo.answers[r.id] = contPrecAnswers[r.id] ?? r.options[0].id;
    } else {
      for (const r of requestsForTurn(tt)) oo.answers[r.id] = pickAnswer(r, contAnswers, 'cheapest');
      oo.contingente = contingente(tt);
    }
    const errs = validateOrders(cur, oo);
    if (errs.length) throw new Error(`continuation invalid orders t${tt}: ${errs.join(' ')}`);
    cur = afterReport(resolveTurn(cur, oo).state);
    while (cur.phase === 'theatre') cur = nextTheatreCue(cur);
  }
  return { flags: turnState.flags, report, stateAfterTurn: turnState, final: cur, chosen, ending: cur.endingId, arrival: cur.flags.precChegada, finalState: cur };
}

// ---------------- A. Legacy duplicate scene×request contradictions ----------------
console.log('=== LEGACY DUPLICATE SCENE×REQUEST DECISIONS (contradictory combos) ===');
const DUP_CASES = [
  { turn: 8, scene: 't8_resolucao_183', req: 'req_nogueira_183', pairs: [
    { sceneChoice: 'amnistia', reqOption: 'recusar', a: 'amnistia1963', b: 'recusa183', aName: 'amnistia (reforma +1)', bName: 'recusa183 (linha dura +1)' },
    { sceneChoice: 'recusar', reqOption: 'amnistia', a: 'recusa183', b: 'amnistia1963', aName: 'recusa183 (linha dura +1)', bName: 'amnistia (reforma +1)' },
  ] },
  { turn: 14, scene: 't14_udi', req: 'req_nogueira_udi', pairs: [
    { sceneChoice: 'aderir', reqOption: 'recusar', a: 'sancoesRodesia', b: 'recusaSancoesRodesia', aName: 'sanções (reforma +2)', bName: 'recusa sanções (linha dura +1)' },
    { sceneChoice: 'recusar_sancoes', reqOption: 'sancoes', a: 'recusaSancoesRodesia', b: 'sancoesRodesia', aName: 'recusa sanções (linha dura +1)', bName: 'sanções (reforma +2)' },
  ] },
  { turn: 17, scene: 't17_226', req: 'req_nogueira_226', pairs: [
    { sceneChoice: 'rejeitar', reqOption: 'gesto', a: 'recusa226', b: 'gesto226', aName: 'recusa 226 (linha dura +1)', bName: 'gesto 226 (reforma +1)' },
    { sceneChoice: 'gesto', reqOption: 'rejeitar', a: 'gesto226', b: 'recusa226', aName: 'gesto 226 (reforma +1)', bName: 'recusa 226 (linha dura +1)' },
  ] },
  { turn: 27, scene: 't27_senghor', req: 'req_senghor_1972', pairs: [
    { sceneChoice: 'negociar', reqOption: 'recusar', a: 'negociacao1972', b: 'recusaSenghor', aName: 'negociar (reforma +2)', bName: 'recusar (linha dura +1)' },
    { sceneChoice: 'recusar', reqOption: 'negociar', a: 'recusaSenghor', b: 'negociacao1972', aName: 'recusar (linha dura +1)', bName: 'negociar (reforma +2)' },
  ] },
  { turn: 28, scene: 't28_cerco', req: 'req_mendes_1973', pairs: [
    { sceneChoice: 'reformar_carreira', reqOption: 'reprimir', a: 'carreiraMilitar1973', b: 'reprimir1973', aName: 'reformar carreira (reforma +1)', bName: 'reprimir (linha dura +1)' },
    { sceneChoice: 'reprimir', reqOption: 'reformer', reqOptionReal: 'rever', a: 'reprimir1973', b: 'carreiraMilitar1973', aName: 'reprimir (linha dura +1)', bName: 'rever (reforma +1)' },
  ] },
] as any[];
const dupResults: any[] = [];
for (const dc of DUP_CASES) {
  const start = legacyStart(dc.turn, {}, {}, { neutral: true });
  console.log(`\nt${dc.turn} ${dc.scene} × ${dc.req}:`);
  for (const pair of dc.pairs) {
    const opt = pair.reqOptionReal ?? pair.reqOption;
    const r = runTurnAndFinish(start, dc.turn, { [dc.scene]: pair.sceneChoice }, { [dc.req]: opt });
    const flags = r.flags;
    const hasA = flags[pair.a] === true; const hasB = flags[pair.b] === true;
    console.log(`  ${dc.scene}:${pair.sceneChoice} + ${dc.req}:${opt} => ${pair.a}=${String(flags[pair.a])}, ${pair.b}=${String(flags[pair.b])} | reform=${reformScore({ ...start, flags } as GameState)} hard=${hardScore({ ...start, flags } as GameState)} | final ending=${r.ending} arrival=${String(r.arrival)}`);
    // verify isolated deltas vs neutral baseline? print values.
    const reqDef = REQUESTS.find((r) => r.id === dc.req)!;
    const neutralOpt = reqDef.options.find((x) => x.id !== opt && !['sim', 'amnistia', 'aderir', 'sancoes', 'gesto', 'negociar', 'rever'].includes(x.id) && !['excluir', 'travar', 'dissolver', 'reter', 'rigor', 'rejeitar', 'reprovar', 'recusar', 'negar'].includes(x.id))?.id ?? reqDef.options.find((x) => x.id !== opt)!.id;
    const baseRun = runTurnAndFinish(start, dc.turn, { [dc.scene]: pair.sceneChoice }, { [dc.req]: neutralOpt });
    dupResults.push({ turn: dc.turn, scene: dc.scene, choice: pair.sceneChoice, req: dc.req, option: opt, flagA: pair.a, a: hasA, flagB: pair.b, b: hasB, reform: reformScore({ ...start, flags } as GameState), hard: hardScore({ ...start, flags } as GameState), ending: r.ending, arrival: r.arrival, baselineEnding: baseRun.ending });
  }
}

// Exhaustive 3x3 summary for duplicate turns: count conflicting flag pairs & scores.
console.log('\n=== EXHAUSTIVE 3x3 DUPLICATE MATRICES ===');
const dupMatrixSummaries: any[] = [];
for (const dc of DUP_CASES.filter((x) => x.turn !== 28)) {
  const start = legacyStart(dc.turn, {}, {}, { neutral: true });
  const sceneIds = (await import('../../src/content/era1961/scenes')).SCENES.find((s) => s.id === dc.scene)!.choices.map((c) => c.id);
  const reqOpts = (REQUESTS.find((r) => r.id === dc.req)!).options.map((o) => o.id);
  let conflicts = 0; let rows = 0; const endings: Record<string, number> = {};
  const pairs: Record<number, [string, string]> = { 8: ['amnistia1963', 'recusa183'], 14: ['sancoesRodesia', 'recusaSancoesRodesia'], 17: ['gesto226', 'recusa226'], 27: ['negociacao1972', 'recusaSenghor'] };
  const [fa, fb] = pairs[dc.turn];
  for (const sc of sceneIds) for (const ro of reqOpts) {
    const r = runTurnAndFinish(start, dc.turn, { [dc.scene]: sc }, { [dc.req]: ro });
    rows++;
    const f = r.flags;
    const conflict = f[fa] === true && f[fb] === true;
    if (conflict) conflicts++;
    endings[String(r.ending)] = (endings[String(r.ending)] ?? 0) + 1;
  }
  console.log(`t${dc.turn}: ${rows} combos, contradictory flag combos (${fa} && ${fb})=${conflicts}, endings=${JSON.stringify(endings)}`);
  dupMatrixSummaries.push({ turn: dc.turn, rows, conflicts, endings });
}

// ---------------- B. Extreme strategies / war & treasury disconnect ----------------
console.log('\n=== EXTREME STRATEGY MATRIX (legacy -> PREC arrival & ending) ===');
const strategies: { name: string; picks: PickSpec; answersKind: 'refuse' | 'grant' | 'cheapest' | 'first'; contingente: (t: number) => number; ops: 'none' | 'all-available' | 'historical' }[] = [];
for (const [polName, polPicks] of [['reform', ARRIVAL_PICKS.democracia], ['hardline', HARDLINE_PICKS]] as [string, PickSpec][]) {
  for (const [warName, contingente, ops] of [
    ['passive-0-troops-no-ops', () => 0, 'none'],
    ['modest-historical', (t: number) => (t === 0 ? 15 : t === 1 ? 5 : 0), 'historical'],
    ['max-30k-all-ops', () => 30, 'all-available'],
    ['no-troops-all-available-ops', () => 0, 'all-available'],
  ] as [string, (t: number) => number, 'none' | 'all-available' | 'historical'][]) {
    for (const ansKind of ['refuse', 'grant'] as const) {
      strategies.push({ name: `${polName}/${warName}/${ansKind}`, picks: polPicks, answersKind: ansKind, contingente, ops });
    }
  }
}
function answerMode(req: { options: { id: string; label: string; cost: number }[] }, mode: 'refuse' | 'grant' | 'cheapest' | 'first') {
  if (mode === 'first') return req.options[0].id;
  if (mode === 'cheapest') return [...req.options].sort((a, b) => a.cost - b.cost)[0].id;
  if (mode === 'grant') return req.options[0].id;
  // refuse: prefer option id nao/recusar/negar/excluir/travar/dissolver; else last
  const refuseIds = ['nao', 'recusar', 'negar', 'excluir', 'travar', 'dissolver', 'reter', 'rigor', 'rejeitar', 'reprovar'];
  return req.options.find((o) => refuseIds.includes(o.id))?.id ?? req.options[req.options.length - 1].id;
}
function runStrategy(st: typeof strategies[number]) {
  let s = startPrologue(createInitialState(1961));
  const picks = st.picks;
  const chosen: PickSpec = {};
  const answers: AnswerSpec = {};
  const altSeen: string[] = [];
  s = enterScenes(s, -1);
  let d = runScenesWith(s, picks); s = d.state; Object.assign(chosen, d.chosen);
  const negTurns: number[] = [];
  let maxRisk = 0; let minReserves = Infinity;
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altSeen.push(id);
      // PREC alt events: choose moderate defaults when applicable (or first)
      const p = t >= PREC_START_TURN ? { ...MODERATE_PREC_PICKS, ...picks } : picks;
      d = runScenesWith(s, p); s = d.state; Object.assign(chosen, d.chosen);
    }
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) {
      let opt: string;
      if (t >= PREC_START_TURN) opt = st.answersKind === 'refuse' ? answerMode(r, 'refuse') : st.answersKind === 'grant' ? r.options[0].id : (MODERATE_PREC_ANSWERS[r.id] ?? r.options[0].id);
      else opt = answerMode(r, st.answersKind);
      o.answers[r.id] = opt; answers[r.id] = opt;
    }
    if (t < PREC_START_TURN) {
      o.contingente = st.contingente(t);
      if (st.ops !== 'none') {
        const troopsAfter = s.theatres.angola.tropas + o.contingente;
        for (const op of OPERATIONS) {
          if (o.operacoes.length >= 2) break;
          if (st.ops === 'historical' && !['op_norte', 'op_fronteira', 'op_aldeamentos', 'op_guine_patrulhas', 'op_tridente', 'op_aguia', 'op_grifo', 'op_africanizacao', 'op_tete'].includes(op.id)) continue;
          if (operationAvailable(op, t, troopsAfter, s.flags, o, s.operationProgress)) o.operacoes.push(op.id);
        }
      }
    }
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`strategy ${st.name} t${t}: ${errs.join(' ')}`);
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    if (s.reservas < 0) negTurns.push(t);
    minReserves = Math.min(minReserves, s.reservas);
    maxRisk = Math.max(maxRisk, coupRisk(s));
  }
  return {
    name: st.name, ending: s.endingId, arrival: s.flags.precChegada ?? null, reserves: Math.round(s.reservas), minReserves: Math.round(minReserves), negTurns: negTurns.length,
    angola: `${s.theatres.angola.controlo.toFixed(0)}/${s.theatres.angola.guerrilha.toFixed(0)}/${s.theatres.angola.apoio.toFixed(0)}`,
    meters: Object.fromEntries(METER_KEYS.map((k) => [k, Math.round(s.meters[k])])),
    reform: reformScore(s), hard: hardScore(s), risk: coupRisk(s), maxRisk, alt: altSeen, state: s,
  };
}
const strategyRows: any[] = [];
for (const st of strategies) {
  const r = runStrategy(st);
  strategyRows.push(r);
  console.log(`${st.name}: arrival=${r.arrival} ending=${r.ending} reserves=${r.reserves} (min ${r.minReserves}, neg ${r.negTurns}) angola=${r.angola} reform=${r.reform} hard=${r.hard} maxRisk=${r.maxRisk} alt=[${r.alt.join(',')}]`);
}

// ---------------- C. Natural reachability of all 7 endings & 3 arrivals + punho/junta ----------------
console.log('\n=== NATURAL ENGINE REACHABILITY (no state injection) ===');
function runFullProfile(name: string, picks: PickSpec, answers: AnswerSpec, rules: { answerRule?: 'cheapest' | 'first'; ops?: 'none' | 'historical'; contingente?: (t: number) => number } = {}) {
  let s = startPrologue(createInitialState(1961));
  const chosen: PickSpec = {};
  const ans: AnswerSpec = {};
  s = enterScenes(s, -1);
  let d = runScenesWith(s, picks); s = d.state; Object.assign(chosen, d.chosen);
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    s = enterScenes(s, t);
    if (s.phase === 'scene') {
      const pp = t >= PREC_START_TURN ? picks : picks;
      d = runScenesWith(s, pp); s = d.state; Object.assign(chosen, d.chosen);
    }
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) {
      o.answers[r.id] = answers[r.id] ?? pickAnswer(r, {}, rules.answerRule ?? 'cheapest');
      ans[r.id] = o.answers[r.id];
    }
    if (t < PREC_START_TURN) {
      o.contingente = rules.contingente ? rules.contingente(t) : (t === 0 ? 15 : t === 1 ? 5 : 0);
      if (rules.ops === 'historical') {
        for (const op of OPERATIONS) { if (o.operacoes.length >= 2) break; if (operationAvailable(op, t, s.theatres.angola.tropas + o.contingente, s.flags, o, s.operationProgress)) o.operacoes.push(op.id); }
      }
    }
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`${name} t${t}: ${errs.join(' ')}`);
    s = afterReport(resolveTurn(s, o).state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  return { name, ending: s.endingId, phase: s.phase, turn: s.turn, arrival: s.flags.precChegada ?? null, state: s, chosen, ans };
}
const REFORM_FULL = { ...REFORM_PICKS, ...MODERATE_PREC_PICKS };
const reachRows: any[] = [];
const reachSpecs: [string, PickSpec, AnswerSpec, any?][] = [
  ['arrival abril -> prec moderado -> democracia1976', { ...ARRIVAL_PICKS.abril, ...MODERATE_PREC_PICKS }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_estudantes: 'sim', req_escola: 'sim' }],
  ['arrival acordo -> prec moderado -> democracia1976', { ...ARRIVAL_PICKS.acordo, ...MODERATE_PREC_PICKS }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_estudantes: 'sim', req_escola: 'sim' }],
  ['arrival democracia -> prec moderado -> democracia1976', { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_estudantes: 'sim', req_escola: 'sim' }],
  ['presidencialismo-spinolista', { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, p34_eleicoes_1976: 'presidente_forte_1976' }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_prec_presidencia: 'presidente' }],
  ['ordem-conservadora', { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, p34_constituicao: 'constituicao_revisao' }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_prec_constituicao: 'revisao' }],
  ['republica-popular', { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, p33_25_novembro: 'apoiar_radicais', p34_constituicao: 'constituicao_revolucionaria' }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_prec_constituicao: 'revolucionaria' }],
  ['guerra-civil', { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, prec_ordem_conservadora: 'ordem_restaurada', p33_verao_quente: 'mobilizar_esquerda' }, { ...MODERATE_PREC_ANSWERS, ...BASE_ANSWERS, req_prec_verao: 'mobilizar' }],
  ['legacy punho', HARDLINE_PICKS, { ...HARDLINE_ANSWERS }],
  ['legacy junta', { ...HARDLINE_PICKS, t0_abrilada: 'purga', t3_estudantes: 'reprimir' }, { ...HARDLINE_ANSWERS }],
];
for (const [name, picks, answers, opt] of reachSpecs) {
  const r = runFullProfile(name, picks, answers, opt ?? {});
  reachRows.push({ name, ending: r.ending, arrival: r.arrival, phase: r.phase, turn: r.turn, reserves: Math.round(r.state.reservas), successor: computeSuccessor(r.state), risk: coupRisk(r.state), reform: reformScore(r.state), hard: hardScore(r.state) });
  console.log(`${name}: ending=${r.ending} arrival=${r.arrival} phase=${r.phase} turn=${r.turn} reserves=${Math.round(r.state.reservas)} succ=${computeSuccessor(r.state)} risk=${coupRisk(r.state)} reform=${reformScore(r.state)} hard=${hardScore(r.state)}`);
}

// ---------------- D. Random 1000-run invariant/coverage sweep ----------------
console.log('\n=== RANDOM SWEEP 1000 RUNS (invariants/coverage) ===');
function randomInt(rng: () => number, n: number) { return Math.floor(rng() * n); }
function randomShares(rng: () => number, keys: readonly string[]) {
  const cuts: number[] = []; for (let i = 0; i < keys.length - 1; i++) cuts.push(randomInt(rng, 21)); cuts.sort((a, b) => a - b);
  const parts: number[] = []; let prev = 0; for (const c of cuts) { parts.push((c - prev) * 5); prev = c; } parts.push((20 - prev) * 5);
  const rec: Record<string, number> = {}; keys.forEach((k, i) => (rec[k] = parts[i])); return rec;
}
const endDist: Record<string, number> = {}; const arrDist: Record<string, number> = {}; const altCounts: Record<string, number> = {};
const optSeen = new Set<string>(); const sceneChoicesSeen = new Set<string>(); const sceneSeen = new Set<string>();
let invRuns = 0; let negRuns = 0; let totalNegTurns = 0; const negByArrival: Record<string, number> = {};
let marchaOnModerate = 0; let precRuns = 0; let marchaCountPrec = 0;
const allSceneDefs = (await import('../../src/content/era1961/scenes')).SCENES;
const altDefs = [...(await import('../../src/content/era1961/altEvents')).ALT_SCENES, ...(await import('../../src/content/era1974/altEvents')).PREC_ALT_SCENES];
let totalOpts = 0; for (const r of REQUESTS) totalOpts += r.options.length;
let totalChoices = 0; for (const sc of [...allSceneDefs, ...altDefs]) totalChoices += sc.choices.length;
const N = 1000;
for (let seed = 1; seed <= N; seed++) {
  const rng = mulberry32(seed * 104729 + 101);
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  let guardScene = 0;
  const runScenesRandom = () => {
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      sceneSeen.add(sc.id);
      const ch = sc.choices[randomInt(rng, sc.choices.length)];
      sceneChoicesSeen.add(`${sc.id}:${ch.id}`);
      s = chooseOption(s, ch.id); s = advanceScene(s);
      if (++guardScene > 2000) throw new Error('scene loop');
    }
  };
  runScenesRandom();
  let neg = 0;
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altCounts[id] = (altCounts[id] ?? 0) + 1;
      runScenesRandom();
    }
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) {
      const op = r.options[randomInt(rng, r.options.length)];
      o.answers[r.id] = op.id; optSeen.add(`${r.id}:${op.id}`);
    }
    if (t < PREC_START_TURN) {
      o.contingente = randomInt(rng, 7) * 5;
      o.ramos = randomShares(rng, BRANCH_KEYS) as Orders['ramos'];
      o.doutrina = randomShares(rng, DOCTRINE_AXES) as Orders['doutrina'];
      const troopsAfter = s.theatres.angola.tropas + o.contingente;
      const avail = OPERATIONS.filter((op) => operationAvailable(op, t, troopsAfter, s.flags, o, s.operationProgress));
      const want = avail.length ? randomInt(rng, Math.min(2, avail.length) + 1) : 0;
      for (let i = 0; i < want; i++) o.operacoes.push(avail[i].id);
    }
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    if (!isValidGameState(s)) { invRuns++; break; }
    for (const k of METER_KEYS) if (!(s.meters[k] >= 0 && s.meters[k] <= 100)) invRuns++;
    for (const v of Object.values(s.sentiments)) if (!(v >= 0 && v <= 100)) invRuns++;
    if (s.reservas < 0) { neg++; totalNegTurns++; }
  }
  if (neg > 0) { negRuns++; negByArrival[String(s.flags.precChegada ?? s.endingId)] = (negByArrival[String(s.flags.precChegada ?? s.endingId)] ?? 0) + 1; }
  const end = s.endingId ?? 'none';
  endDist[end] = (endDist[end] ?? 0) + 1;
  const arr = String(s.flags.precChegada ?? s.endingId);
  arrDist[arr] = (arrDist[arr] ?? 0) + 1;
}
console.log(`endings: ${JSON.stringify(endDist)}`);
console.log(`arrivals: ${JSON.stringify(arrDist)}`);
console.log(`alt fired: ${JSON.stringify(altCounts)}`);
console.log(`invariant errors: ${invRuns}; runs with negative reserves: ${negRuns}/${N}; negative turns: ${totalNegTurns}`);
console.log(`request options covered: ${optSeen.size}/${totalOpts}; scene choices covered: ${sceneChoicesSeen.size}/${totalChoices}; scenes covered: ${sceneSeen.size}/${new Set([...allSceneDefs, ...altDefs].map((x) => x.id)).size}`);
const missingOpts: string[] = []; for (const r of REQUESTS) for (const op of r.options) if (!optSeen.has(`${r.id}:${op.id}`)) missingOpts.push(`${r.id}:${op.id}`);
const missingChoices: string[] = []; for (const sc of [...allSceneDefs, ...altDefs]) for (const c of sc.choices) if (!sceneChoicesSeen.has(`${sc.id}:${c.id}`)) missingChoices.push(`${sc.id}:${c.id}`);
console.log('missing options:', missingOpts.length ? JSON.stringify(missingOpts) : 'none (100%)');
console.log('missing scene choices:', missingChoices.length ? JSON.stringify(missingChoices.slice(0, 12)) + (missingChoices.length > 12 ? ` …+${missingChoices.length - 12}` : '') : 'none (100%)');

writeFileSync('/tmp/opencode/hyp-logs/legacy.json', JSON.stringify({ dupResults, dupMatrixSummaries, strategyRows: strategyRows.map(({ state, ...r }) => r), reachRows, random: { N, endDist, arrDist, altCounts, optSeen: optSeen.size, totalOpts, sceneChoicesSeen: sceneChoicesSeen.size, totalChoices, invRuns, negRuns, totalNegTurns, negByArrival } }, null, 2));
console.log('\nJSON written: /tmp/opencode/hyp-logs/legacy.json');
