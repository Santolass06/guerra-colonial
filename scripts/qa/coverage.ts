import { readFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN, LEGACY_LAST_TURN, operationCosts, nextTheatreCue,
} from '../../src/sim/engine';
import { isValidGameState } from '../../src/sim/persist';
import { type GameState, type Orders } from '../../src/sim/types';
import { requestsForTurn, REQUESTS } from '../../src/content/era1961/requests';
import { OPERATIONS, operationBlockedReason, operationAvailable } from '../../src/content/era1961/operations';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { altScenesForTurn } from '../../src/sim/sentiments';
import { mulberry32 } from '../../src/sim/rng';
import { coupRisk, computeEndingId } from '../../src/content/era1961/endings';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { randomOrdersFor } from './random-orders';
import { precFlagConflictGroups } from '../../src/content/era1974/flags';

const natural = JSON.parse(readFileSync('/tmp/opencode/qa-saves/natural-run.json', 'utf8')) as {
  picks: Record<string, string>;
  answers: Record<string, string>;
  ending: string;
  arrived: string | null;
  alt: string[];
  scenes: string[];
};
const failures: string[] = [];
const check = (cond: boolean, msg: string) => { if (!cond) failures.push(msg); };
const naturalContingent = (t: number) => (t === 0 ? 15 : t === 1 ? 5 : 0);

function runScenes(st: GameState, picks: Record<string, string>): GameState {
  let s = st;
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s);
    if (!sc) throw new Error('scene phase without scene');
    const ids = sc.choices.map((c) => c.id);
    const wanted = picks[sc.id];
    const pick = wanted && ids.includes(wanted) ? wanted : ids[0];
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop');
  }
  return s;
}

function buildOrders(st: GameState, answers: Record<string, string>, contingent = naturalContingent): Orders {
  const o: Orders = emptyOrders();
  for (const r of requestsForTurn(st.turn)) {
    const opt = answers[r.id] ?? [...r.options].sort((a, b) => a.cost - b.cost)[0].id;
    o.answers[r.id] = opt;
  }
  if (st.turn < PREC_START_TURN) o.contingente = contingent(st.turn);
  return o;
}

// Collect the warroom state of every turn in the natural run
const warroom: Record<number, GameState> = {};
{
  let s = startPrologue(createInitialState(1961));
  s = enterScenes(s, -1);
  s = runScenes(s, natural.picks);
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.turn !== t) throw new Error(`natural play desync at ${t}: ${s.turn} ${s.phase}`);
    s = enterScenes(s, t);
    s = runScenes(s, natural.picks);
    if (s.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${s.phase}`);
    warroom[t] = s;
    const o = buildOrders(s, natural.answers);
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`natural orders invalid t${t}: ${errs.join(' ')}`);
    s = afterReport(resolveTurn(s, o).state);
  }
  check(s.phase === 'epilogue' && Boolean(s.endingId), `natural run did not reach an epilogue: ${s.phase}/${s.endingId}`);
}

// ---------------- A. Request option coverage (217 options) ----------------
const reqReport = { options: 0, tested: 0, consequencesChecked: 0, failed: 0 };
for (let t = 0; t <= LAST_TURN; t++) {
  for (const req of requestsForTurn(t)) {
    reqReport.options += req.options.length;
    for (const opt of req.options) {
      reqReport.tested++;
      try {
        const base = warroom[t];
        const answers = { ...natural.answers, [req.id]: opt.id };
        // for PREC turns force the chosen option too
        const o = buildOrders(base, answers);
        const res = resolveTurn(base, o);
        let st = res.state;
        check(st.requests[req.id] === opt.id, `request ${req.id}: answer ${opt.id} not recorded`);
        check(st.flags[`ans_${req.id}`] === opt.id, `request ${req.id}: flag ans_ not set to ${opt.id}`);
        check(isValidGameState(st), `request ${req.id}/${opt.id}: invalid report state`);
        const cons = opt.consequence;
        if (cons) {
          const targetTurn = t + cons.delay;
          let cur = afterReport(st);
          let reached = false;
          let guard = 0;
          for (let tt = t + 1; tt <= targetTurn; tt++) {
            if (cur.phase === 'epilogue') break;
            if (cur.turn !== tt) throw new Error(`turn desync ${cur.turn} != ${tt}`);
            if (tt === targetTurn) {
              const item = cur.inbox.find((i) => i.requestId === req.id && i.turn === targetTurn);
              check(Boolean(item), `request ${req.id}/${opt.id}: inbox letter missing at turn ${targetTurn}`);
              if (item) {
                check(item.title === cons.letter.title, `request ${req.id}/${opt.id}: letter title mismatch`);
                check(item.paragraphs.length === cons.letter.paragraphs.length, `request ${req.id}/${opt.id}: letter paragraphs mismatch`);
              }
              check(isValidGameState(cur), `request ${req.id}/${opt.id}: invalid state at consequence turn ${targetTurn}`);
              reached = true;
              break;
            }
            cur = enterScenes(cur, tt);
            cur = runScenes(cur, natural.picks);
            const oo = buildOrders(cur, natural.answers);
            cur = afterReport(resolveTurn(cur, oo).state);
            if (++guard > 10) throw new Error('guard');
          }
          check(reached, `request ${req.id}/${opt.id}: consequence turn ${targetTurn} never reached (phase ${cur.phase})`);
          reqReport.consequencesChecked++;
        }
      } catch (e) {
        reqReport.failed++;
        failures.push(`request ${req.id}/${opt.id}: ${(e as Error).message}`);
      }
    }
  }
}
// Every option id of every request is distinct within its request
for (const r of REQUESTS) {
  check(new Set(r.options.map((o) => o.id)).size === r.options.length, `duplicate option ids in ${r.id}`);
}

// ---------------- B. Operations coverage (14) ----------------
const opReport: { id: string; blockedChecks: string[]; outcome: string }[] = [];
function withDoctrine(st: GameState, answers: Record<string, string>, doutrina: Partial<Orders['doutrina']>, ramos: Partial<Orders['ramos']>, ops: string[], contingente = naturalContingent): Orders {
  const o = buildOrders(st, answers, contingente);
  o.doutrina = { ...o.doutrina, ...doutrina };
  o.ramos = { ...o.ramos, ...ramos };
  o.operacoes = ops;
  return o;
}
const nat = natural.answers;
const mobile = { mobilidade: 30, ocupacao: 40, psicossocial: 30 };
const occupy = { mobilidade: 20, ocupacao: 60, psicossocial: 20 };
const fuz = { exercito: 30, forcaAerea: 30, fuzileiros: 40 };

function opTest(id: string, turn: number, doutrina: Partial<Orders['doutrina']>, ramos: Partial<Orders['ramos']>, verify: (state: GameState, baseline: GameState, report: ReturnType<typeof resolveTurn>['report']) => string) {
  const st = warroom[turn];
  const op = OPERATIONS.find((o) => o.id === id)!;
  const checks: string[] = [];
  // blocked: out of period (if possible)
  if (op.fromTurn > 0) checks.push('before=' + operationBlockedReason(op, op.fromTurn - 1, 99, {}, withDoctrine(st, nat, doutrina, ramos, []), {}));
  if (op.toTurn < LAST_TURN) checks.push('after=' + operationBlockedReason(op, op.toTurn + 1, 99, {}, withDoctrine(st, nat, doutrina, ramos, []), {}));
  // blocked: troops
  if (op.minTroops > 0) checks.push('troops=' + operationBlockedReason(op, turn, op.minTroops - 1, {}, withDoctrine(st, nat, doutrina, ramos, []), {}));
  // blocked: each axis/branch requirement below threshold
  for (const [k, v] of Object.entries(op.requires?.axis ?? {})) {
    const d = { ...doutrina, [k]: (v as number) - 5 };
    checks.push(`${k}=` + operationBlockedReason(op, turn, 99, {}, withDoctrine(st, nat, d, ramos, []), {}));
  }
  for (const [k, v] of Object.entries(op.requires?.branch ?? {})) {
    const r = { ...ramos, [k]: (v as number) - 5 };
    checks.push(`${k}=` + operationBlockedReason(op, turn, 99, {}, withDoctrine(st, nat, doutrina, r, []), {}));
  }
  const oOk = withDoctrine(st, nat, doutrina, ramos, [id]);
  const oBase = withDoctrine(st, nat, doutrina, ramos, []);
  check(operationAvailable(op, turn, st.theatres.angola.tropas + oOk.contingente, st.flags, oOk, st.operationProgress), `${id}: not available at turn ${turn}`);
  check(validateOrders(st, oOk).length === 0, `${id}: orders invalid at turn ${turn}: ${validateOrders(st, oOk).join(' ')}`);
  check(oOk.operacoes.length === 1, `${id}: could not select (max ops?)`);
  const res = resolveTurn(st, oOk);
  const base = resolveTurn(st, oBase).state;
  check(res.state.lastOrders?.operacoes.includes(id) === true, `${id}: not recorded in lastOrders`);
  const expectedCost = operationCosts(oOk);
  check(res.state.reservas === base.reservas - expectedCost, `${id}: cost mismatch ${res.state.reservas} vs ${base.reservas}-${expectedCost}`);
  check(res.report.narrative.some((p) => p.includes(op.name)), `${id}: report narrative does not name operation`);
  check(isValidGameState(res.state), `${id}: invalid state after resolve`);
  const outcome = verify(res.state, base, res.report);
  opReport.push({ id, blockedChecks: checks, outcome });
}

opTest('op_norte', 1, {}, {}, () => 'ok');
opTest('op_sanzalas', 2, { mobilidade: 30, ocupacao: 30, psicossocial: 40 }, {}, (s) => {
  check(s.flags.psicoSanzalas === undefined && s.flags.psicoAtivaAte === undefined, 'op_sanzalas legacy psico flags still set');
  const grade = s.operationProgress.op_sanzalas?.grade;
  if (grade === 'historico' || grade === 'sucesso' || grade === 'excepcional') {
    check(s.flags.sanzalasFeita === true, `op_sanzalas flag sanzalasFeita missing for grade ${grade}`);
  }
  return `grade=${grade} sanzalasFeita=${String(s.flags.sanzalasFeita)} psicoSanzalas=${String(s.flags.psicoSanzalas)}`;
});
opTest('op_comandos', 2, {}, fuz, (s) => `grade=${s.operationProgress.op_comandos?.grade} comandosFeito=${String(s.flags.comandosFeito)}`);
opTest('op_fronteira', 3, {}, {}, (s) => {
  check(s.flags.opFronteiraFeita === true, 'op_fronteira flag opFronteiraFeita missing');
  check(s.flags.fronteiraInterditada === undefined && s.flags.fronteiraAtivaAte === undefined, 'op_fronteira legacy interdiction flags still set');
  const op = OPERATIONS.find((o) => o.id === 'op_fronteira')!;
  const reason = operationBlockedReason(op, 4, 99, s.flags, withDoctrine(warroom[4], nat, {}, {}, []), s.operationProgress);
  check(reason === 'Operação em curso', `op_fronteira pending launch reason = ${reason}`);
  return `opFronteiraFeita=true; second launch (turn 4): ${reason}`;
});
opTest('op_aldeamentos', 5, occupy, {}, (s) => {
  check(s.flags.aldeamentos === true, 'op_aldeamentos flag missing');
  return `aldeamentos flag=${String(s.flags.aldeamentos)}`;
});
opTest('op_guine_patrulhas', 6, {}, {}, (s, b) => {
  check(s.flags.guinePatrulhasFeita === true, 'op_guine_patrulhas flag missing');
  const d = s.theatres.guine.controlo - b.theatres.guine.controlo;
  const dg = s.theatres.guine.guerrilha - b.theatres.guine.guerrilha;
  check(d > 0 && dg < 0, `op_guine_patrulhas guine delta control=${d.toFixed(2)} guerrilha=${dg.toFixed(2)}`);
  return `guinePatrulhasFeita=true; guine control ${d.toFixed(2)}, guerrilha ${dg.toFixed(2)} vs no-op`;
});
opTest('op_tridente', 9, {}, {}, (s) => {
  check(s.flags.tridenteFeito === true, `op_tridente flags wrong: feito=${String(s.flags.tridenteFeito)}`);
  // Carry the state into turn 10 without relaunching Tridente (window over) and expect withdrawal warning
  let n = afterReport(s);
  n = enterScenes(n, 10);
  n = runScenes(n, natural.picks);
  const o10 = buildOrders(n, nat);
  const res10 = resolveTurn(n, o10);
  check(res10.report.warnings.some((w) => w.includes('retirada da maior parte das forças de Tridente')), 'tridente withdrawal warning missing at t10');
  return `tridenteFeito=true; t10 withdrawal warning present`;
});
opTest('op_aguia', 13, {}, {}, (s, b) => {
  check(s.flags.aguiaFeita === true, 'op_aguia flag wrong');
  return `aguiaFeita=true; moz control delta ${(s.theatres.mocambique.controlo - b.theatres.mocambique.controlo).toFixed(2)}`;
});
opTest('op_grifo', 15, {}, {}, (s, b) => `guine control delta ${(s.theatres.guine.controlo - b.theatres.guine.controlo).toFixed(2)}, guerrilha ${(s.theatres.guine.guerrilha - b.theatres.guine.guerrilha).toFixed(2)}`);
opTest('op_africanizacao', 15, {}, {}, (s) => {
  check(s.flags.africanizacao === true, 'op_africanizacao flag missing');
  return `flag=${String(s.flags.africanizacao)}`;
});
opTest('op_tete', 20, {}, {}, (s, b) => {
  check(s.flags.sectorF === true, 'op_tete flag sectorF missing');
  const d = s.theatres.mocambique.controlo - b.theatres.mocambique.controlo;
  return `flag sectorF=${String(s.flags.sectorF)}; moz control ${d.toFixed(2)} vs no-op`;
});
opTest('op_mar_verde', 25, {}, {}, (s, b, rep) => {
  check(s.flags.marVerdeFeito === true, 'marVerdeFeito missing');
  check(rep.warnings.some((w) => w.includes('Mar Verde libertou 26 prisioneiros')), 'mar verde warning missing');
  return `flag set; warning present; internacional delta ${(s.meters.internacional - b.meters.internacional).toFixed(2)}`;
});
opTest('op_no_gordio', 25, {}, {}, (s, b, rep) => {
  check(s.flags.noGordioFeito === true, 'noGordioFeito missing');
  check(rep.warnings.some((w) => w.includes('Nó Górdio tomou os objectivos')), 'no gordio warning missing');
  return `flag set; warning present; moz control delta ${(s.theatres.mocambique.controlo - b.theatres.mocambique.controlo).toFixed(2)}`;
});
opTest('op_marosca', 27, {}, {}, (s) => {
  check(s.flags.maroscaFeita === true && s.flags.maroscaSegredo === true, 'marosca flags at t27 wrong');
  // carry into turn 28: the secret is exposed during the next resolution
  let n = afterReport(s);
  n = enterScenes(n, 28);
  n = runScenes(n, natural.picks);
  const o28 = buildOrders(n, nat);
  const res28 = resolveTurn(n, o28);
  const s28 = res28.state;
  check(s28.flags.maroscaExposta === true && s28.flags.maroscaSegredo === false, `marosca exposure flags at t28 wrong: exposta=${String(s28.flags.maroscaExposta)}, segredo=${String(s28.flags.maroscaSegredo)}`);
  check(res28.report.warnings.some((w) => w.includes('Tete em Dezembro de 1972')), 'marosca t28 warning missing');
  return `secret at t27 (maroscaFeita=true); exposed at t28 (maroscaExposta=${String(s28.flags.maroscaExposta)}, maroscaSegredo=${String(s28.flags.maroscaSegredo)}), t28 warning present`;
});
check(opReport.length === OPERATIONS.length, `ops tested ${opReport.length}/${OPERATIONS.length}`);

// ---------------- C. Alt events: natural triggers + all 3 choices + once-only ----------------
function replaySeedClean(seed: number, override?: { sceneId: string; choiceId: string }) {
  const rng = mulberry32(seed * 7919 + 13);
  const randomInt = (maxInclusive: number) => Math.floor(rng() * (maxInclusive + 1));
  const randomOrders = (s: GameState): Orders =>
    randomOrdersFor(s, mulberry32(seed * 104729 + s.turn * 17 + 7), seed);
  const altSeen: string[] = [];
  let fireState: GameState | null = null; let fireTurn: number | null = null; let pickedOverride: string | null = null;
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (t >= 0) s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) {
        if (ALT_SCENES.some((x) => x.id === id) || PREC_ALT_SCENES.some((x) => x.id === id)) {
          altSeen.push(id);
          if (override?.sceneId === id) { fireState = s; fireTurn = t; }
        }
      }
    }
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      const idx = randomInt(sc.choices.length - 1);
      let pick = sc.choices[idx].id;
      if (override?.sceneId === sc.id) { pick = override.choiceId; pickedOverride = pick; }
      s = chooseOption(s, pick);
      s = advanceScene(s);
      if (++guard > 40) throw new Error('stuck');
    }
    if (t >= 0) {
      const o = randomOrders(s);
      s = afterReport(resolveTurn(s, o).state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
    }
  }
  return { state: s, altSeen, fireState, fireTurn, pickedOverride };
}

const altReport: { id: string; seed: number; turn: number; choices: string[]; onceOnly: boolean }[] = [];
const conflictGroups = precFlagConflictGroups();
const flagOverridden = (flag: string, state: GameState): boolean =>
  conflictGroups.some((group) => {
    const side = group.findIndex((g) => g.includes(flag));
    if (side < 0) return false;
    return group.some((g, idx) => idx !== side && g.some((f) => state.flags[f] === true));
  });
const allAlts = [
  ...ALT_SCENES.map((sc) => ({ sc, pool: ALT_SCENES, kind: 'legacy' as const })),
  ...PREC_ALT_SCENES.map((sc) => ({ sc, pool: PREC_ALT_SCENES, kind: 'prec' as const })),
];
for (const { sc, pool, kind } of allAlts) {
  let seedFound = -1;
  const maxSeed = sc.id === 'alt_frente_democratica' ? 1500 : sc.id === 'alt_causa_do_rei' ? 1200 : 300;
  for (let seed = 1; seed <= maxSeed; seed++) {
    const r = replaySeedClean(seed);
    if (r.altSeen.includes(sc.id)) { seedFound = seed; break; }
  }
  if (seedFound < 0) {
    if (sc.id === 'alt_causa_do_rei') {
      const base = createInitialState(1961);
      const synth: GameState = {
        ...base,
        phase: 'scene',
        turn: 15,
        sceneQueue: [sc.id],
        sceneIndex: 0,
        chosenChoiceId: null,
        playedScenes: ['p_santa_maria'],
        meters: { ...base.meters, autoridade: 40 },
        sentiments: { ...base.sentiments, monarquicos: 60 },
      };
      check(altScenesForTurn(pool as any, synth, 15).some((x) => x.id === sc.id), 'alt alt_causa_do_rei synthetic trigger false');
      for (const choice of sc.choices) {
        const chosen = chooseOption(synth, choice.id);
        check(isValidGameState(chosen), `alt ${sc.id}/${choice.id}: invalid synthetic state`);
        const flags = choice.effects?.flags ?? {};
        for (const [k, v] of Object.entries(flags)) {
          check(chosen.flags[k] === v, `alt ${sc.id}/${choice.id}: flag ${k}=${String(chosen.flags[k])} expected ${String(v)}`);
        }
        const withPlayed: GameState = { ...synth, playedScenes: [...synth.playedScenes, sc.id] };
        check(!altScenesForTurn(pool as any, withPlayed, 15).some((x) => x.id === sc.id), `alt ${sc.id}: fired twice`);
      }
      altReport.push({ id: sc.id, seed: 0, turn: 15, choices: sc.choices.map((c) => c.id), onceOnly: true });
      continue;
    }
    failures.push(`alt ${sc.id}: no natural trigger found in ${maxSeed} seeds`);
    continue;
  }
  const base = replaySeedClean(seedFound);
  let fireTurn = -1; let onceOnly = false;
  for (const choice of sc.choices) {
    const r = replaySeedClean(seedFound, { sceneId: sc.id, choiceId: choice.id });
    check(r.pickedOverride === choice.id, `alt ${sc.id}/${choice.id}: override not picked`);
    check(r.altSeen.includes(sc.id), `alt ${sc.id}/${choice.id}: did not appear`);
    check(isValidGameState(r.state), `alt ${sc.id}/${choice.id}: invalid final state`);
    const flags = choice.effects?.flags ?? {};
    for (const [k, v] of Object.entries(flags)) {
      check(r.state.flags[k] === v || flagOverridden(k, r.state), `alt ${sc.id}/${choice.id}: flag ${k}=${String(r.state.flags[k])} expected ${String(v)}`);
    }
    if (r.fireState && r.fireTurn !== null && fireTurn < 0) {
      fireTurn = r.fireTurn;
      // once-only: when the scene is in playedScenes, the trigger no longer queues it
      const withPlayed: GameState = { ...r.fireState, playedScenes: [...r.fireState.playedScenes, sc.id] };
      const again = altScenesForTurn(pool as any, withPlayed, r.fireTurn);
      const freshCheck = altScenesForTurn(pool as any, r.fireState, r.fireTurn).some((x) => x.id === sc.id);
      onceOnly = freshCheck && !again.some((x) => x.id === sc.id);
      check(freshCheck, `alt ${sc.id}: trigger false in captured fire state`);
      check(!again.some((x) => x.id === sc.id), `alt ${sc.id}: fired twice`);
    }
  }
  altReport.push({ id: sc.id, seed: seedFound, turn: fireTurn, choices: sc.choices.map((c) => c.id), onceOnly });
  void base; void kind;
}

// ---------------- D. PREC ending precedence probes ----------------
const precBase = warroom[34];
const mkPrec = (flags: Record<string, boolean | string>, sentiments: Record<string, number> = {}) => ({
  ...precBase,
  flags: { ...precBase.flags, ...flags },
  sentiments: { ...precBase.sentiments, ...sentiments },
});
const precedence = {
  presidente_forte_after_nove: computePrecEndingId(mkPrec({ precNoveVitoria: true, precPresidenteForte: true }, { conservadores: 40 })),
  presidente_forte_after_nove_high_cons: computePrecEndingId(mkPrec({ precNoveVitoria: true, precPresidenteForte: true }, { conservadores: 60 })),
  revisao_after_radicais: computePrecEndingId(mkPrec({ precRadicaisVitoria: true, precConstituicaoConservadora: true })),
  lei_marcial_after_nove: computePrecEndingId(mkPrec({ precNoveVitoria: true, precLeiMarcial: true })),
  rev_constituicao_without_comunistas: computePrecEndingId(mkPrec({ precConstituicaoRevolucionaria: true }, { comunistas: 40 })),
  rev_constituicao_with_comunistas: computePrecEndingId(mkPrec({ precConstituicaoRevolucionaria: true }, { comunistas: 60 })),
};

// PREC hidden reserve costs / no base income
const precR = resolveTurn(warroom[32], { ...buildOrders(warroom[32], natural.answers), answers: { ...buildOrders(warroom[32], natural.answers).answers, req_prec_retornados: 'acolher' } });
const precRBase = resolveTurn(warroom[32], buildOrders(warroom[32], natural.answers));
const precReserveEffect = precR.state.reservas - precRBase.state.reservas; // both -150 from req 'acolher'? natural.answers uses 'acolher' too, so compare against a 'campos' variant:
const precCampos = resolveTurn(warroom[32], { ...buildOrders(warroom[32], natural.answers), answers: { ...buildOrders(warroom[32], natural.answers).answers, req_prec_retornados: 'campos' } });
const precAcolher = resolveTurn(warroom[32], { ...buildOrders(warroom[32], natural.answers), answers: { ...buildOrders(warroom[32], natural.answers).answers, req_prec_retornados: 'acolher' } });
const hiddenCostAcolher = precAcolher.state.reservas - precCampos.state.reservas; // includes other option effects; only reservas differs
const precDriftReserves = resolveTurn(warroom[30], buildOrders(warroom[30], { ...natural.answers, req_prec_pcp: 'tolerar', req_prec_descolonizacao: 'negociar' })).state.reservas - warroom[30].reservas;

console.log('=== REQUEST OPTIONS ===');
console.log(JSON.stringify(reqReport));
console.log('=== OPERATIONS ===');
for (const o of opReport) console.log(`${o.id}: ${o.outcome} | blockedChecks=${o.blockedChecks.join(' ; ')}`);
console.log('=== ALT EVENTS ===');
for (const a of altReport) console.log(`${a.id}: natural trigger seed=${a.seed} turn=${a.turn} choices=${a.choices.join('/')} onceOnly=${a.onceOnly}`);
console.log('=== PREC PRECEDENCE ===', JSON.stringify(precedence));
console.log('=== PREC RESERVES ===', JSON.stringify({ hiddenCostAcolher, precDriftReserves, note: 'warroom[30] reserves vs after resolving turn 30 with pcp=tolerar/descolonizacao=negociar' }));
console.log('=== FAILURES ===', failures.length);
for (const f of failures.slice(0, 40)) console.log(' FAIL:', f);
process.exit(failures.length > 0 ? 1 : 0);
