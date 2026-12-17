import {
  afterReport, createInitialState, emptyOrders, resolveTurn, nextTheatreCue,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { OPERATIONS } from '../../src/content/era1961/operations';
import { THEATRE_PROFILES, theatreProfileFor } from '../../src/content/era1961/theatre';
import {
  exposureRiskFor, gradeFromScore, planIsHistorical, planSecretCost, planTreasuryCost,
  scoreOperation, validateOperationPlan, type OpContext, type OperationProfile,
} from '../../src/sim/theatre';
import type { OperationPlan } from '../../src/sim/types';
import { getPrecEnding } from '../../src/content/era1974/endings';
import { precReportNarrative } from '../../src/content/era1974/reports';
import { mixFit } from '../../src/sim/types';

const fail: string[] = [];
const check = (c: boolean, m: string) => { if (!c) fail.push(m); };
const log = (...a: unknown[]) => console.log(...a);
const refCtx = (p: OperationProfile, over: Partial<OpContext> = {}): OpContext => ({
  turn: p.baselineTurn, controlo: p.reference.controlo, guerrilha: p.reference.guerrilha,
  apoio: p.reference.apoio, internacional: p.reference.internacional, fit: p.reference.fit, flags: {}, ...over,
});

const tri = theatreProfileFor('op_tridente')!;
const mv = theatreProfileFor('op_mar_verde')!;
const falcon = theatreProfileFor('op_aguia')!;
const nog = theatreProfileFor('op_no_gordio')!;
const triCost = OPERATIONS.find((o) => o.id === 'op_tridente')!.cost;
const mvCost = OPERATIONS.find((o) => o.id === 'op_mar_verde')!.cost;

log('=== TRIDENTE FUNDING GRID (reference context) ===');
let allDiffer = true;
for (const cmd of tri.commanders) {
  for (const intel of ['minima', 'normal', 'reforcada'] as const) {
    const plans: OperationPlan[] = [
      { funding: 'orcamento', commander: cmd.id, intel },
      { funding: 'colonos', commander: cmd.id, intel },
      { funding: 'requisicao', commander: cmd.id, intel },
    ];
    const scores = plans.map((p) => scoreOperation(tri, p, refCtx(tri)));
    const paid = scores[0], colonos = scores[1], req = scores[2];
    const ok = paid.grade !== colonos.grade && paid.grade !== req.grade && paid.score - colonos.score >= 10 && paid.score - req.score >= 10;
    if (!ok) allDiffer = false;
    log(`  ${cmd.id}/${intel}: orcamento ${paid.score} ${paid.grade} | colonos ${colonos.score} ${colonos.grade} | requisicao ${req.score} ${req.grade} | differ=${ok}`);
    check(paid.score > colonos.score && paid.score > req.score, `Tridente paid not stronger for ${cmd.id}/${intel}`);
  }
}
log('ALL 9 combos paid strictly stronger:', allDiffer);
log('Tridente historical plan:', tri.historicalPlan, 'cost treasury/secret:', planTreasuryCost(triCost, tri, tri.historicalPlan), planSecretCost(triCost, tri, tri.historicalPlan), 'planIsHistorical:', planIsHistorical(tri, tri.historicalPlan), 'score:', scoreOperation(tri, tri.historicalPlan, refCtx(tri)));
check(scoreOperation(tri, tri.historicalPlan, refCtx(tri)).grade === 'historico', 'Tridente historical plan not historico');
check(planIsHistorical(tri, tri.historicalPlan), 'Tridente historical not historical');
for (const funding of ['colonos', 'requisicao'] as const) {
  check(planTreasuryCost(triCost, tri, { funding, commander: 'cavaleiro', intel: 'normal' }) === 0, `Tridente ${funding} cost not 0`);
}

log('\n=== T8 GRADE REACHABILITY ===');
function plansFor(profile: OperationProfile): OperationPlan[] {
  const out: OperationPlan[] = [];
  for (const funding of profile.fundingAllowed) for (const c of profile.commanders) for (const intel of ['minima', 'normal', 'reforcada'] as const) {
    const covers = profile.secrecy === 'secreta' ? (profile.exposure?.coverOptions ?? []).map((x) => x.id) : [undefined];
    for (const cover of covers) out.push({ funding, commander: c.id, intel, ...(cover ? { cover } : {}) });
  }
  return out;
}
for (const profile of Object.values(THEATRE_PROFILES)) {
  const plans = plansFor(profile);
  const counts: Record<string, number> = {};
  let minS = 1e9, maxS = -1e9;
  for (const p of plans) {
    const s = scoreOperation(profile, p, refCtx(profile));
    counts[s.grade] = (counts[s.grade] ?? 0) + 1;
    minS = Math.min(minS, s.score); maxS = Math.max(maxS, s.score);
  }
  log(`${profile.opId}: ${plans.length} plans @reference:`, counts, `score ${minS}..${maxS}`);
  // fit threshold scan at reference terrain
  const bestPlan = plans.map((p) => ({ p, s: scoreOperation(profile, p, refCtx(profile)) })).sort((a, b) => b.s.score - a.s.score)[0].p;
  const worstPlan = plans.map((p) => ({ p, s: scoreOperation(profile, p, refCtx(profile)) })).sort((a, b) => a.s.score - b.s.score)[0].p;
  let firstExc: number | null = null, firstFail: number | null = null;
  for (let fit = 0.5; fit <= 1.5001; fit += 0.005) {
    const hi = scoreOperation(profile, bestPlan, refCtx(profile, { fit })).grade;
    const lo = scoreOperation(profile, worstPlan, refCtx(profile, { fit })).grade;
    if (hi === 'excepcional' && firstExc === null) firstExc = Math.round(fit * 1000) / 1000;
    if (lo === 'falha' && firstFail === null) firstFail = Math.round(fit * 1000) / 1000;
  }
  // max fit over mixes (grid)
  let maxFit = 0, minFit = 9;
  const keys = ['exercito', 'forcaAerea', 'fuzileiros'] as const;
  const dkeys = ['mobilidade', 'ocupacao', 'psicossocial'] as const;
  for (let a = 0; a <= 100; a += 10) for (let b = 0; a + b <= 100; b += 10) {
    const c = 100 - a - b;
    for (let x = 0; x <= 100; x += 10) for (let y = 0; x + y <= 100; y += 10) {
      const z = 100 - x - y;
      const f = mixFit({ exercito: a, forcaAerea: b, fuzileiros: c }, { mobilidade: x, ocupacao: y, psicossocial: z });
      maxFit = Math.max(maxFit, f); minFit = Math.min(minFit, f);
    }
  }
  log(`  best=${JSON.stringify(bestPlan)} first excepcional fit=${firstExc}; worst=${JSON.stringify(worstPlan)} first falha fit=${firstFail}; mixFit range 10%-grid ${minFit.toFixed(3)}..${maxFit.toFixed(3)}`);
}

log('\n=== MAR VERDE PLANS / SEEDED EXPOSURE / GATES ===');
const mvPlans = plansFor(mv);
const mvCounts: Record<string, number> = {};
const risks: number[] = [];
for (const p of mvPlans) {
  const s = scoreOperation(mv, p, refCtx(mv));
  mvCounts[s.grade] = (mvCounts[s.grade] ?? 0) + 1;
  risks.push(exposureRiskFor(mv, p));
}
log('Mar Verde baseline grades:', mvCounts, 'risk bands:', [...new Set(risks)].sort((a, b) => a - b));
for (const p of mvPlans) {
  const raw = gradeFromScore(scoreOperation(mv, p, refCtx(mv)).score);
  const gated = scoreOperation(mv, p, refCtx(mv)).grade;
  if (raw !== gated) log(`  gate downgrade: ${JSON.stringify(p)} raw=${raw} gated=${gated}`);
}
// Find a gate case that raw-scores sucesso/excepcional in a high-fit/high-terrain context but gates to parcial
let gateExample: { plan: OperationPlan; ctx: OpContext; score: number; raw: string; gated: string } | null = null;
for (const p of mvPlans) {
  for (const fit of [1.09, 1.25, 1.37, 1.45]) {
    const ctx = refCtx(mv, { fit, controlo: 98, guerrilha: 4, apoio: 100, internacional: 100 });
    const s = scoreOperation(mv, p, ctx);
    const raw = gradeFromScore(s.score);
    if ((raw === 'sucesso' || raw === 'excepcional') && s.grade === 'parcial') { gateExample = { plan: p, ctx, score: s.score, raw, gated: s.grade }; break; }
  }
  if (gateExample) break;
}
log('gate example (raw sucesso/excepcional -> gated parcial):', gateExample);
check(Boolean(gateExample), 'no gate example found');

log('\n=== VALIDATION REASONS ===');
log('marverde estrangeiro int=34:', validateOperationPlan(mv, { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, { secretFunds: 400, internacional: 34, opCost: mvCost }));
log('marverde estrangeiro int=35:', validateOperationPlan(mv, { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, { secretFunds: 400, internacional: 35, opCost: mvCost }));
log('marverde reservados secret=142:', validateOperationPlan(mv, { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, { secretFunds: 142, internacional: 50, opCost: mvCost }));
log('marverde reservados secret=143:', validateOperationPlan(mv, { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, { secretFunds: 143, internacional: 50, opCost: mvCost }));
log('marverde cover missing:', validateOperationPlan(mv, { funding: 'reservados', commander: 'calvao', intel: 'normal' }, { secretFunds: 400, internacional: 50, opCost: mvCost }));
log('marverde invalid cover:', validateOperationPlan(mv, { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'x' }, { secretFunds: 400, internacional: 50, opCost: mvCost }));
log('marverde orcamento:', validateOperationPlan(mv, { funding: 'orcamento', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 50, opCost: mvCost }));

log('\n=== T13 LABELS / RUN-ON ===');
const info = precReportNarrative({ ...createInitialState(1961), turn: 34, flags: { precAtivo: true }, sentiments: { monarquicos: 18, catolicos: 55, republicanos: 46, comunistas: 44, conservadores: 38, retornados: 42 } } as never, []);
log('t34 para 3:', info[2]);

log('\n=== T7 MALFORMED SAVES (persist) ===');
// handled separately in UI + tests; here verify engine validation of key shapes via persist import
import { isValidGameState, safeParseSave } from '../../src/sim/persist';
const s9 = { ...createInitialState(1961), phase: 'warroom' as const, turn: 9, playedScenes: ['p_santa_maria'] };
const o9 = emptyOrders();
for (const r of requestsForTurn(9)) o9.answers[r.id] = r.options[0].id;
o9.operacoes = ['op_tridente'];
const rep9 = resolveTurn(s9, o9).state;
const th9 = afterReport(rep9);
log('legit theatre isValid:', isValidGameState(th9), 'safeParse corrupt:', safeParseSave(JSON.stringify(th9)).corrupt);
for (const [label, mod] of [
  ['empty progress', { ...th9, operationProgress: {} }],
  ['wrong sceneId', { ...th9, theatreQueue: [{ ...th9.theatreQueue[0], sceneId: 'does_not_exist' }] }],
  ['wrong phaseIndex', { ...th9, theatreQueue: [{ ...th9.theatreQueue[0], phaseIndex: 1 }] }],
  ['unknown op', { ...th9, theatreQueue: [{ ...th9.theatreQueue[0], opId: 'op_nope' }] }],
  ['empty queue', { ...th9, theatreQueue: [] }],
  ['progress for other op', { ...th9, operationProgress: { op_mar_verde: { opId: 'op_mar_verde', plan: mv.historicalPlan, startedTurn: 25, resolvedTurn: 25, score: 50, grade: 'historico', alternateHistory: false, phaseIndex: 1, status: 'emCurso', exposed: true, exposureRisk: 57 } } }],
] as const) {
  const parsed = safeParseSave(JSON.stringify(mod));
  log(`  ${label}: isValid=${isValidGameState(mod)} corrupt=${parsed.corrupt} state=${parsed.state ? 'present' : 'null'}`);
  check(parsed.corrupt && parsed.state === null, `malformed save accepted: ${label}`);
}

log('\n=== T11 SEEDS ===');
void getPrecEnding;
log('\nFAILURES', fail);
import('node:fs').then((fs) => fs.writeFileSync('/tmp/opencode/qa-p3/logs/plan-balance.json', JSON.stringify({ fail, gateExample, allDiffer }, null, 2)));
