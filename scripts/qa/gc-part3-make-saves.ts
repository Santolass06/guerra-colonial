import { mkdirSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, startPrologue, validateOrders, PREC_START_TURN, LAST_TURN,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { isValidGameState } from '../../src/sim/persist';
import { exposureRiskFor, exposureRoll } from '../../src/sim/theatre';
import { theatreProfileFor } from '../../src/content/era1961/theatre';
import type { GameState, OperationPlan, Orders } from '../../src/sim/types';
import { runProfile } from './engine-runner';
import {
  PROFILES, arrivalProfile, ARRIVAL_PICKS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS,
} from './profiles';

const OUT = '/tmp/opencode/qa-p3/saves';
mkdirSync(OUT, { recursive: true });

function save(name: string, state: GameState) {
  if (!isValidGameState(state)) throw new Error(`invalid state for ${name}: ${state.phase} t${state.turn}`);
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(state));
  console.log(`saved ${name}: phase=${state.phase} turn=${state.turn} ending=${state.endingId} queue=${JSON.stringify(state.theatreQueue)}`);
}

function runScenes(st: GameState, picks: Record<string, string>): GameState {
  let s = st; let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const pick = picks[sc.id] ?? ids[0];
    s = chooseOption(s, ids.includes(pick) ? pick : ids[0]);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop');
  }
  return s;
}
function buildOrders(st: GameState, answers: Record<string, string>, contingent: (t: number) => number): Orders {
  const o: Orders = emptyOrders();
  for (const r of requestsForTurn(st.turn)) {
    const opt = answers[r.id] ?? [...r.options].sort((a, b) => a.cost - b.cost)[0].id;
    o.answers[r.id] = opt;
  }
  if (st.turn < PREC_START_TURN) o.contingente = contingent(st.turn);
  const errs = validateOrders(st, o);
  if (errs.length) throw new Error(`t${st.turn}: ${errs.join(' ')}`);
  return o;
}
function playToWarroom(turnTarget: number, picks: Record<string, string>, answers: Record<string, string>, contingent: (t: number) => number): GameState {
  let st = startPrologue(createInitialState(1961));
  st = enterScenes(st, -1); st = runScenes(st, picks);
  for (let t = 0; t <= turnTarget; t++) {
    st = enterScenes(st, t); st = runScenes(st, picks);
    if (st.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${st.phase}`);
    if (t === turnTarget) return st;
    let res = afterReport(resolveTurn(st, buildOrders(st, answers, contingent)).state);
    while (res.phase === 'theatre') res = nextTheatreCue(res);
    st = res;
    if (st.phase !== 'briefing') throw new Error(`expected briefing after t${t}, got ${st.phase}`);
  }
  throw new Error('unreachable');
}
function playToReportFrom(start: GameState, turnTarget: number, picks: Record<string, string>, answers: Record<string, string>, contingent: (t: number) => number = () => 0): GameState {
  let st = start;
  for (let t = st.turn; t <= turnTarget; t++) {
    st = enterScenes(st, t); st = runScenes(st, picks);
    if (st.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${st.phase}`);
    const res = resolveTurn(st, buildOrders(st, answers, contingent));
    st = t === turnTarget ? res.state : afterReport(res.state);
  }
  return st;
}

// 1. Natural run artifacts
const natural = runProfile(arrivalProfile('democracia', 'prec-moderado'));
writeFileSync(`${OUT}/natural-run.json`, JSON.stringify({ picks: natural.choices, answers: natural.answers, ending: natural.ending, arrived: natural.arrived, alt: natural.alt, scenes: natural.scenes }, null, 2));
writeFileSync(`${OUT}/scene-map.json`, JSON.stringify(Object.fromEntries([...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES].map((sc) => [sc.title, sc.id])), null, 2));
console.log('natural run:', natural.ending, 'arrived:', natural.arrived, 'alts:', natural.alt.join(','), 'scenes:', natural.scenes.length);

// 2. Ending saves from PROFILES (ordem-conservadora needs matching revision answer: last-choice-wins clears the scene flag)
const EXPECT_ENDING: Record<string, string> = {
  'legacy:punho': 'punho',
  'legacy:junta-via-hard<6': 'junta',
  'prec:democracia1976': 'democracia1976',
  'prec:presidencialismo-spinolista': 'presidencialismo-spinolista',
  'prec:ordem-conservadora': 'ordem-conservadora',
  'prec:republica-popular': 'republica-popular',
  'prec:guerra-civil': 'guerra-civil',
};
for (const key of Object.keys(EXPECT_ENDING)) {
  const prof = key === 'prec:ordem-conservadora'
    ? { ...PROFILES[key], answers: { ...MODERATE_PREC_ANSWERS, req_prec_constituicao: 'revisao' } }
    : PROFILES[key];
  const r = runProfile(prof);
  if (r.state.phase !== 'epilogue') throw new Error(`${key} did not reach epilogue`);
  if (r.ending !== EXPECT_ENDING[key]) throw new Error(`${key} ended ${r.ending}, expected ${EXPECT_ENDING[key]}`);
  save(`ending_${key.replace(/[^a-z0-9]+/gi, '_')}`, r.state);
}

// 3. Legacy warroom saves
const legacyContingent = (t: number) => (t === 0 ? 15 : t === 1 ? 5 : 0);
const picks0 = arrivalProfile('democracia', 'prec-moderado').picks;
const answers0 = arrivalProfile('democracia', 'prec-moderado').answers;
const baseW9 = playToWarroom(9, picks0, answers0, legacyContingent);
save('warroom_t9', baseW9);
const baseW25 = playToWarroom(25, picks0, answers0, legacyContingent);
save('warroom_t25', baseW25);
save('warroom_t25_hiint', { ...baseW25, meters: { ...baseW25.meters, internacional: 45 }, secretFunds: 400 });
save('warroom_t25_lowint', { ...baseW25, meters: { ...baseW25.meters, internacional: 30 }, secretFunds: 400 });
save('warroom_t25_lowsecret', { ...baseW25, meters: { ...baseW25.meters, internacional: 45 }, secretFunds: 100 });
save('warroom_t25_highterrain', {
  ...baseW25,
  meters: { ...baseW25.meters, internacional: 100 },
  secretFunds: 400,
  theatres: { ...baseW25.theatres, guine: { ...baseW25.theatres.guine, controlo: 98, guerrilha: 4, apoio: 100 } },
});

// 4. PREC saves
const precPicks = { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS };
const report30 = playToReportFrom((() => { let s = startPrologue(createInitialState(1961)); s = enterScenes(s, -1); s = runScenes(s, picks0); for (let t = 0; t <= 30; t++) { s = enterScenes(s, t); s = runScenes(s, precPicks); if (t === 30) return s; const res = resolveTurn(s, buildOrders(s, answers0, legacyContingent)); s = afterReport(res.state); } throw new Error('no'); })(), 30, precPicks, answers0);
save('report_30', report30);
const briefing31 = afterReport(report30);
save('briefing_31', briefing31);
const warroomPrec31 = runScenes(enterScenes(briefing31, 31), precPicks);
save('warroom_prec_31', warroomPrec31);
const report31 = playToReportFrom(briefing31, 31, precPicks, answers0);
save('report_31', report31);
const briefing32 = afterReport(report31);
save('briefing_32', briefing32);
const report32 = playToReportFrom(briefing32, 32, precPicks, answers0);
save('report_32', report32);
const briefing33 = afterReport(report32);
save('briefing_33', briefing33);
const report33 = playToReportFrom(briefing33, 33, precPicks, answers0);
save('report_33', report33);
const briefing34 = afterReport(report33);
save('briefing_34', briefing34);

// 5. Theatre saves (Tridente + Mar Verde)
const mvProfile = theatreProfileFor('op_mar_verde')!;
const hiddenPlan: OperationPlan = { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
const excPlan: OperationPlan = { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
const histPlan: OperationPlan = mvProfile.historicalPlan;
const failPlan: OperationPlan = { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' };
const hiddenSeed = 1; // exposureRoll(1,25,op_mar_verde,hiddenPlan) ~0.44 >= risk 0.39 -> hidden
const hiddenExposedSeed = 3;
const excHiddenSeed = 2;
const excExposedSeed = 1;
console.log('rolls:', {
  hiddenSeed: exposureRoll(hiddenSeed, 25, 'op_mar_verde', hiddenPlan),
  hiddenExposedSeed: exposureRoll(hiddenExposedSeed, 25, 'op_mar_verde', hiddenPlan),
  excHiddenSeed: exposureRoll(excHiddenSeed, 25, 'op_mar_verde', excPlan),
  excExposedSeed: exposureRoll(excExposedSeed, 25, 'op_mar_verde', excPlan),
  hiddenRisk: exposureRiskFor(mvProfile, hiddenPlan), excRisk: exposureRiskFor(mvProfile, excPlan),
});

function launchSet(prefix: string, s0: GameState, opId: string, plan: OperationPlan, opts: { keepSeed?: boolean; saveEpilogue?: boolean; throughEnd?: boolean } = {}) {
  const o = emptyOrders();
  for (const r of requestsForTurn(s0.turn)) o.answers[r.id] = answers0[r.id] ?? r.options[0].id;
  o.contingente = 0;
  o.operacoes = [opId];
  o.opPlans = { [opId]: plan };
  const errs = validateOrders(s0, o);
  if (errs.length) throw new Error(`${prefix}: ${errs.join(' ')}`);
  const res = resolveTurn(s0, o);
  const p = res.state.operationProgress[opId];
  console.log(`${prefix}: grade=${p.grade} exposed=${p.exposed} risk=${p.exposureRisk} seed=${s0.rngSeed} intlAfter=${res.state.meters.internacional.toFixed(2)}`);
  save(`${prefix}_report`, res.state);
  const th = afterReport(res.state);
  save(`${prefix}_p1`, th);
  let t1 = nextTheatreCue(th);
  if (t1.phase !== 'briefing') throw new Error(`${prefix}: expected briefing got ${t1.phase}`);
  if (prefix.includes('hidden') || prefix.includes('hist') || prefix.includes('exc')) save(`${prefix}_briefing`, t1);
  t1 = enterScenes(t1, t1.turn); t1 = runScenes(t1, picks0);
  const o2 = emptyOrders();
  for (const r of requestsForTurn(t1.turn)) o2.answers[r.id] = answers0[r.id] ?? r.options[0].id;
  o2.contingente = 0;
  const res2 = resolveTurn(t1, o2);
  save(`${prefix}_p2report`, res2.state);
  const th2 = afterReport(res2.state);
  save(`${prefix}_p2`, th2);
  if (opts.saveEpilogue || opts.throughEnd) {
    let s = nextTheatreCue(th2);
    if (s.phase !== 'briefing') throw new Error(`${prefix} end: expected briefing got ${s.phase}`);
    for (let t = s.turn; t <= LAST_TURN; t++) {
      if (s.phase === 'epilogue') break;
      if (s.phase === 'briefing') {
        s = enterScenes(s, t); s = runScenes(s, picks0);
        if (s.phase === 'epilogue') break;
      }
      if (s.phase === 'warroom') {
        const oo = emptyOrders();
        for (const r of requestsForTurn(t)) oo.answers[r.id] = answers0[r.id] ?? r.options[0].id;
        if (t < PREC_START_TURN) oo.contingente = 0;
        const rr = resolveTurn(s, oo);
        s = afterReport(rr.state);
        while (s.phase === 'theatre') s = nextTheatreCue(s);
        continue;
      }
      if (s.phase === 'scene') { s = runScenes(s, picks0); continue; }
      throw new Error(`${prefix} end: unexpected phase ${s.phase} t${t}`);
    }
    if (s.phase !== 'epilogue') throw new Error(`${prefix} end: not epilogue (${s.phase} t${s.turn})`);
    save(`${prefix}_epilogue`, s);
  }
  return res.state;
}

// Tridente at t9
const triPlanHist: OperationPlan = { funding: 'orcamento', commander: 'cavaleiro', intel: 'normal' };
launchSet('tri_hist', baseW9, 'op_tridente', triPlanHist);

// Mar Verde hidden sucesso
const w25Hidden = { ...baseW25, rngSeed: hiddenSeed };
launchSet('mv_hidden', w25Hidden, 'op_mar_verde', hiddenPlan, { saveEpilogue: true });
// Mar Verde exposed sucesso (same plan, exposed seed)
launchSet('mv_exp', { ...baseW25, rngSeed: hiddenExposedSeed }, 'op_mar_verde', hiddenPlan);
// Mar Verde historical plan
launchSet('mv_hist', baseW25, 'op_mar_verde', histPlan, { saveEpilogue: true });
// Mar Verde excepcional (needs international >= 35)
const w25Hi = { ...baseW25, meters: { ...baseW25.meters, internacional: 45 } };
launchSet('mv_exc', { ...w25Hi, rngSeed: excExposedSeed }, 'op_mar_verde', excPlan);
launchSet('mv_exc_hidden', { ...w25Hi, rngSeed: excHiddenSeed }, 'op_mar_verde', excPlan);
// Mar Verde falha (weak state)
const weak25: GameState = {
  ...baseW25,
  meters: { ...baseW25.meters, internacional: 10 },
  theatres: { ...baseW25.theatres, guine: { ...baseW25.theatres.guine, controlo: 30, guerrilha: 70, apoio: 10 } },
};
launchSet('mv_fail', weak25, 'op_mar_verde', failPlan);

// Tridente report t10 with withdrawal cue queued (for debounce test)
const triState = (() => {
  let s = nextTheatreCue(afterReport(resolveTurn(baseW9, (() => {
    const o = emptyOrders();
    for (const r of requestsForTurn(9)) o.answers[r.id] = answers0[r.id] ?? r.options[0].id;
    o.contingente = 0; o.operacoes = ['op_tridente']; o.opPlans = { op_tridente: triPlanHist };
    return o;
  })()).state));
  // s briefing t10
  s = enterScenes(s, 10); s = runScenes(s, picks0);
  const o10 = emptyOrders();
  for (const r of requestsForTurn(10)) o10.answers[r.id] = answers0[r.id] ?? r.options[0].id;
  o10.contingente = 0;
  return resolveTurn(s, o10).state;
})();
save('tri_report10_with_cue', triState);

// Nó Górdio p1 save for Kaúlza portrait check
const nogPlan = theatreProfileFor('op_no_gordio')!.historicalPlan;
const nogState = (() => {
  const o = emptyOrders();
  for (const r of requestsForTurn(25)) o.answers[r.id] = answers0[r.id] ?? r.options[0].id;
  o.contingente = 0; o.operacoes = ['op_no_gordio']; o.opPlans = { op_no_gordio: nogPlan };
  return afterReport(resolveTurn({ ...baseW25, meters: { ...baseW25.meters, internacional: 45 } }, o).state);
})();
save('nog_p1', nogState);

console.log('done');
