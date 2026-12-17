import { mkdirSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, resolveTurn, startPrologue, validateOrders, PREC_START_TURN,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import type { GameState, Orders } from '../../src/sim/types';
import { runProfile } from './engine-runner';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { PROFILES, arrivalProfile, ARRIVAL_PICKS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS } from './profiles';

const OUT = '/tmp/opencode/qa-saves';
mkdirSync(OUT, { recursive: true });

function save(name: string, state: GameState) {
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(state));
  console.log(`saved ${name}: phase=${state.phase} turn=${state.turn} ending=${state.endingId} flags=${Object.keys(state.flags).length}`);
}

function runScenes(st: GameState, picks: Record<string, string>): GameState {
  let s = st;
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const pick = picks[sc.id] ?? ids[0];
    s = chooseOption(s, ids.includes(pick) ? pick : ids[0]);
    s = advanceScene(s);
    if (++guard > 60) throw new Error('scene loop');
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
  st = enterScenes(st, -1);
  st = runScenes(st, picks);
  for (let t = 0; t <= turnTarget; t++) {
    st = enterScenes(st, t);
    st = runScenes(st, picks);
    if (t === turnTarget) {
      if (st.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${st.phase}`);
      return st;
    }
    if (st.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${st.phase}`);
    const o = buildOrders(st, answers, contingent);
    st = afterReport(resolveTurn(st, o).state);
  }
  throw new Error('unreachable');
}

function playToReport(turnTarget: number, picks: Record<string, string>, answers: Record<string, string>, contingent: (t: number) => number): GameState {
  let st = startPrologue(createInitialState(1961));
  st = enterScenes(st, -1);
  st = runScenes(st, picks);
  for (let t = 0; t <= turnTarget; t++) {
    st = enterScenes(st, t);
    st = runScenes(st, picks);
    if (st.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${st.phase}`);
    const o = buildOrders(st, answers, contingent);
    const res = resolveTurn(st, o);
    st = t === turnTarget ? res.state : afterReport(res.state);
  }
  return st;
}

function playToReportFrom(start: GameState, turnTarget: number, picks: Record<string, string>, answers: Record<string, string>): GameState {
  let st = start;
  for (let t = st.turn; t <= turnTarget; t++) {
    st = enterScenes(st, t);
    st = runScenes(st, picks);
    if (st.phase !== 'warroom') throw new Error(`expected warroom at ${t}, got ${st.phase}`);
    const o = buildOrders(st, answers, () => 0);
    const res = resolveTurn(st, o);
    st = t === turnTarget ? res.state : afterReport(res.state);
  }
  return st;
}

// 1. Natural full-run plan (democracia arrival -> moderate PREC -> democracia1976)
const natural = runProfile(arrivalProfile('democracia', 'prec-moderado'));
writeFileSync(
  `${OUT}/natural-run.json`,
  JSON.stringify({ picks: natural.choices, answers: natural.answers, ending: natural.ending, arrived: natural.arrived, alt: natural.alt, scenes: natural.scenes }, null, 2),
);
writeFileSync(`${OUT}/scene-map.json`, JSON.stringify(Object.fromEntries([...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES].map((sc) => [sc.title, sc.id])), null, 2));
console.log('natural run:', natural.ending, 'arrived:', natural.arrived, 'alts:', natural.alt.join(','), 'scenes:', natural.scenes.length);

// 2. Final epilogue saves for all seven ending families
for (const key of [
  'legacy:punho',
  'legacy:junta-via-hard<6',
  'prec:democracia1976',
  'prec:presidencialismo-spinolista',
  'prec:ordem-conservadora',
  'prec:republica-popular',
  'prec:guerra-civil',
]) {
  const r = runProfile(PROFILES[key]);
  if (r.state.phase !== 'epilogue') throw new Error(`${key} did not reach epilogue`);
  save(`ending_${key.replace(/[^a-z0-9]+/gi, '_')}`, r.state);
}

// 3. Turn-29 report saves for all five arrival outcomes (UI next-turn transition checks)
for (const label of ['abril', 'acordo', 'democracia', 'punho', 'junta'] as const) {
  const base = label === 'punho' ? PROFILES['legacy:punho'] : label === 'junta' ? PROFILES['legacy:junta-via-hard<6'] : arrivalProfile(label, 'prec-moderado', 29);
  const r = runProfile({ ...base, stopAtReportTurn: 29 });
  if (r.state.phase !== 'report' || r.state.turn !== 29) throw new Error(`${label} not at report 29`);
  save(`report29_${label}`, r.state);
}

// 4. Legacy warroom saves (turn 1: 20k troops; turn 2: 30k troops, ops available)
const legacyPlan = ARRIVAL_PICKS.democracia;
const legacyContingent = (t: number) => (t === 0 ? 15 : t === 1 ? 5 : 10);
save('warroom_t1', playToWarroom(1, legacyPlan, {}, legacyContingent));
save('warroom_t2', playToWarroom(2, legacyPlan, {}, legacyContingent));

// 5. PREC saves
const precPicks = { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS };
const report30 = playToReport(30, precPicks, MODERATE_PREC_ANSWERS, legacyContingent);
save('report_30', report30);
const briefing31 = afterReport(report30);
save('briefing_31', briefing31);
save('warroom_prec_31', runScenes(enterScenes(briefing31, 31), precPicks));
const report31 = playToReportFrom(briefing31, 31, precPicks, MODERATE_PREC_ANSWERS);
save('report_31', report31);
const report32 = playToReportFrom(afterReport(report31), 32, precPicks, MODERATE_PREC_ANSWERS);
save('report_32', report32);

// 6. Mid-game saves for persistence/reload tests
const report11 = playToReport(11, legacyPlan, {}, legacyContingent);
save('report_11', report11);
save('briefing_12', afterReport(report11));
const report23 = playToReport(23, legacyPlan, {}, legacyContingent);
save('report_23', report23);
save('briefing_24', afterReport(report23));
