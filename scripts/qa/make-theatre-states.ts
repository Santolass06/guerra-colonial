import { readFileSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, startPrologue, validateOrders,
} from '../../src/sim/engine';
import { isValidGameState } from '../../src/sim/persist';
import { requestsForTurn } from '../../src/content/era1961/requests';
import type { GameState, OperationPlan, Orders } from '../../src/sim/types';

const OUT = '/tmp/opencode/qa-saves';
const natural = JSON.parse(readFileSync(`${OUT}/natural-run.json`, 'utf8')) as {
  picks: Record<string, string>; answers: Record<string, string>;
};
function playScenes(s0: GameState, picks: Record<string, string>): GameState {
  let s = s0; let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const want = picks[sc.id];
    s = chooseOption(s, want && ids.includes(want) ? want : ids[0]);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop');
  }
  return s;
}
function reachWarroom(target: number, picks = natural.picks, answers = natural.answers): GameState {
  let s = startPrologue(createInitialState(1961));
  s = enterScenes(s, -1); s = playScenes(s, picks);
  for (let t = 0; t <= target; t++) {
    s = enterScenes(s, t); s = playScenes(s, picks);
    if (t === target) return s;
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) o.answers[r.id] = answers[r.id] ?? r.options[0].id;
    if (t < 30) o.contingente = t === 0 ? 15 : t === 1 ? 5 : 0;
    s = afterReport(resolveTurn(s, o).state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  throw new Error('unreachable');
}
function saveState(name: string, s: GameState) {
  if (!isValidGameState(s)) throw new Error(`invalid state for ${name}: ${s.phase} t${s.turn}`);
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(s));
  console.log(`saved ${name}: phase=${s.phase} turn=${s.turn} queue=${JSON.stringify(s.theatreQueue)} ops=${JSON.stringify(Object.fromEntries(Object.entries(s.operationProgress).map(([k, v]) => [k, { grade: v.grade, exposed: v.exposed, risk: v.exposureRisk, phaseIndex: v.phaseIndex, status: v.status }])))} internacional=${s.meters.internacional.toFixed(1)} secrets=${s.secretFunds}`);
}

function launch(name: string, turn: number, opId: string, plan: OperationPlan, picks = natural.picks, answers = natural.answers, bumpInt = false) {
  const s0 = reachWarroom(turn, picks, answers);
  if (bumpInt) s0.meters.internacional = 45;
  const o: Orders = emptyOrders();
  for (const r of requestsForTurn(turn)) o.answers[r.id] = answers[r.id] ?? r.options[0].id;
  o.contingente = 0;
  o.operacoes = [opId];
  o.opPlans = { [opId]: plan };
  const errs = validateOrders(s0, o);
  if (errs.length) throw new Error(`${name}: ${errs.join(' ')}`);
  const res = resolveTurn(s0, o);
  saveState(`${name}_report`, res.state);
  const th = afterReport(res.state);
  saveState(`${name}_p1`, th);
  // advance through next turn to phase 2
  let t1 = nextTheatreCue(th);
  if (t1.phase !== 'briefing') throw new Error(`${name}: expected briefing got ${t1.phase}`);
  t1 = enterScenes(t1, t1.turn); t1 = playScenes(t1, picks);
  const o2 = emptyOrders();
  for (const r of requestsForTurn(t1.turn)) o2.answers[r.id] = answers[r.id] ?? r.options[0].id;
  o2.contingente = 0;
  const res2 = resolveTurn(t1, o2);
  saveState(`${name}_p2report`, res2.state);
  const th2 = afterReport(res2.state);
  saveState(`${name}_p2`, th2);
}

const triPlan: OperationPlan = { funding: 'orcamento', commander: 'cavaleiro', intel: 'normal' };
launch('tri_hist', 9, 'op_tridente', triPlan);
launch('tri_exc', 9, 'op_tridente', { funding: 'orcamento', commander: 'cavaleiro', intel: 'reforcada' });
launch('mv_hist', 25, 'op_mar_verde', { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'negacao' });
launch('mv_hidden', 25, 'op_mar_verde', { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, natural.picks, natural.answers, true);
launch('mv_exc', 25, 'op_mar_verde', { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, natural.picks, natural.answers, true);
launch('mv_low', 25, 'op_mar_verde', { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' }, natural.picks, natural.answers, true);
