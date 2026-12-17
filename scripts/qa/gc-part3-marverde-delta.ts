import { createInitialState, emptyOrders, resolveTurn } from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import type { GameState, OperationPlan, Orders } from '../../src/sim/types';
const base = createInitialState(1961);
const stateAt25 = (seed: number): GameState => ({ ...base, phase: 'warroom', turn: 25, rngSeed: seed, playedScenes: ['p_santa_maria'] });
function orders(op?: string, plan?: OperationPlan): Orders {
  const o = emptyOrders();
  const s = stateAt25(1);
  for (const r of requestsForTurn(25)) o.answers[r.id] = r.options[0].id;
  o.operacoes = op ? [op] : [];
  if (op && plan) o.opPlans = { [op]: plan };
  return o;
}
for (const [label, seed, op, plan] of [
  ['no-op', 1, undefined, undefined],
  ['hidden sucesso', 1, 'op_mar_verde', { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }],
  ['exposed sucesso', 3, 'op_mar_verde', { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }],
  ['historical plan', 1961, 'op_mar_verde', { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'negacao' }],
] as const) {
  const s = stateAt25(seed);
  const r = resolveTurn(s, orders(op, plan as OperationPlan | undefined));
  console.log(label, { seed, grade: op ? r.state.operationProgress[op].grade : '-', exposed: op ? r.state.operationProgress[op].exposed : '-', intlBefore: s.meters.internacional, intlAfter: r.state.meters.internacional, delta: Number((r.state.meters.internacional - s.meters.internacional).toFixed(3)), autoridade: Number((r.state.meters.autoridade - s.meters.autoridade).toFixed(3)), opiniao: Number((r.state.meters.opiniao - s.meters.opiniao).toFixed(3)) });
}
