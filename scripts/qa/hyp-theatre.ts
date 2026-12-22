import { writeFileSync } from 'node:fs';
import { THEATRE_PROFILES } from '../../src/content/era1961/theatre';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { requestsForTurn } from '../../src/content/era1961/requests';
import {
  OP_GRADES, exposureRiskFor, gradeFromScore, isExposureBand, isOperationExposed, opContextFromState,
  planIsHistorical, planSecretCost, planTreasuryCost, scoreOperation, validateOperationPlan,
  type OpContext, type OperationProfile,
} from '../../src/sim/theatre';
import type { GameState, OperationPlan, Orders } from '../../src/sim/types';
import { afterReport, emptyOrders, enterScenes, nextTheatreCue, resolveTurn, advanceScene, chooseOption, currentScene } from '../../src/sim/engine';
import { getEnding } from '../../src/content/era1961/endings';
import { getPrecEnding } from '../../src/content/era1974/endings';
import { runTrace, REFORM_PICKS, ARRIVAL_PICKS } from './hyp-lib';

const INTELS = ['minima', 'normal', 'reforcada'] as const;
const baseCtx = (profile: OperationProfile, over: Partial<OpContext> = {}): OpContext => ({
  turn: profile.baselineTurn,
  controlo: profile.reference.controlo,
  guerrilha: profile.reference.guerrilha,
  apoio: profile.reference.apoio,
  internacional: profile.reference.internacional,
  fit: profile.reference.fit,
  flags: {},
  ...over,
});
function plansFor(profile: OperationProfile): OperationPlan[] {
  const out: OperationPlan[] = [];
  for (const funding of profile.fundingAllowed) for (const c of profile.commanders) for (const intel of INTELS) {
    const covers = profile.secrecy === 'secreta' ? (profile.exposure?.coverOptions ?? []).map((x) => x.id) : [undefined];
    for (const cover of covers) out.push({ funding, commander: c.id, intel, ...(cover ? { cover } : {}) });
  }
  return out;
}
const planLabel = (p: OperationPlan) => `${p.funding}/${p.commander}/${p.intel}${p.cover ? '/' + p.cover : ''}`;

// Enumerate all 105 plans at reference context + context grid.
console.log('=== THEATRE PLAN GRID (reference context, all 105 plans) ===');
const planRows: any[] = [];
for (const profile of Object.values(THEATRE_PROFILES)) {
  const op = OPERATIONS.find((o) => o.id === profile.opId)!;
  const plans = plansFor(profile);
  const gradeCounts: Record<string, number> = {};
  const expCounts: Record<string, number> = {};
  const riskBands: Record<string, number> = {};
  let minScore = Infinity; let maxScore = -Infinity;
  const costPairs = new Set<string>();
  const gradeByFunding: Record<string, Record<string, number>> = {};
  let hiddenExamples: string[] = [];
  let excepcionalExamples: string[] = [];
  let falhaExamples: string[] = [];
  for (const plan of plans) {
    const err = validateOperationPlan(profile, plan, { secretFunds: 400, internacional: 50, opCost: op.cost });
    const sc = scoreOperation(profile, plan, baseCtx(profile));
    const risk = exposureRiskFor(profile, plan);
    const exposed = isOperationExposed(profile, plan, sc.grade, risk);
    const treasury = planTreasuryCost(op.cost, profile, plan);
    const secret = planSecretCost(op.cost, profile, plan);
    gradeCounts[sc.grade] = (gradeCounts[sc.grade] ?? 0) + 1;
    expCounts[exposed ? 'exposed' : 'hidden'] = (expCounts[exposed ? 'exposed' : 'hidden'] ?? 0) + 1;
    riskBands[isExposureBand(risk)] = (riskBands[isExposureBand(risk)] ?? 0) + 1;
    minScore = Math.min(minScore, sc.score); maxScore = Math.max(maxScore, sc.score);
    gradeByFunding[plan.funding] ??= {};
    gradeByFunding[plan.funding][sc.grade] = (gradeByFunding[plan.funding][sc.grade] ?? 0) + 1;
    costPairs.add(`${plan.funding}: treasury=${treasury}, secret=${secret}`);
    if (!exposed && profile.secrecy === 'secreta' && sc.grade !== 'falha') hiddenExamples.push(`${planLabel(plan)} score=${sc.score} grade=${sc.grade} risk=${risk} costT=${treasury} costS=${secret}`);
    if (sc.grade === 'excepcional') excepcionalExamples.push(`${planLabel(plan)} score=${sc.score} exposed=${exposed} risk=${risk}`);
    if (sc.grade === 'falha') falhaExamples.push(`${planLabel(plan)} score=${sc.score} exposed=${exposed} risk=${risk}`);
    planRows.push({ opId: profile.opId, plan, label: planLabel(plan), validAtRef: err === null, err, score: sc.score, grade: sc.grade, risk, band: isExposureBand(risk), exposed, treasury, secret, historical: planIsHistorical(profile, plan) });
  }
  console.log(`\n${profile.opId} (${profile.secrecy}, ${profile.theatre}, opCost=${op.cost}, plans=${plans.length})`);
  console.log(`  grades=${JSON.stringify(gradeCounts)} reachableAtRef=${OP_GRADES.filter((g) => gradeCounts[g])}`);
  console.log(`  exposure=${JSON.stringify(expCounts)} bands=${JSON.stringify(riskBands)} scoreRange=${minScore}..${maxScore}`);
  console.log(`  byFunding=${JSON.stringify(gradeByFunding)}`);
  console.log(`  costs=${[...costPairs].join(' ; ')}`);
  console.log(`  hidden plans: ${hiddenExamples.length ? hiddenExamples.join(' || ') : 'none'}`);
  console.log(`  excepcional plans: ${excepcionalExamples.length ? excepcionalExamples.join(' || ') : 'none'}`);
  console.log(`  falha plans: ${falhaExamples.length ? falhaExamples.join(' || ') : 'none'}`);
}

// Context grid + dominance: compare funding options holding commander/intel/cover.
console.log('\n=== DOMINANCE ACROSS CONTEXT GRID (fit 0.85..1.32, terrain etc.) ===');
const contexts: OpContext[] = [];
for (const fit of [0.85, 0.95, 1.09, 1.2, 1.3]) for (const controlo of [70, 82, 94]) for (const guerrilha of [8, 22, 36]) for (const apoio of [40, 55, 70]) for (const internacional of [25, 45, 65]) {
  contexts.push({ turn: 25, controlo, guerrilha, apoio, internacional, fit, flags: {} });
}
for (const profile of Object.values(THEATRE_PROFILES)) {
  const op = OPERATIONS.find((o) => o.id === profile.opId)!;
  const plans = plansFor(profile);
  // adjust turn to baseline for each context
  const ctxs = contexts.map((c) => ({ ...c, turn: profile.baselineTurn, internacional: Math.max(c.internacional, 35) }));
  const reachable = new Set<string>();
  const expReach = new Set<string>();
  let orcStrictlyBetter = 0; let orcEverBetter = 0; let freeTies = 0; let totalCompare = 0;
  let colonosVsReqBetter = 0; let reqBetterThanColonos = 0;
  for (const ctx of ctxs) {
    for (const plan of plans) {
      const sc = scoreOperation(profile, plan, ctx);
      const risk = exposureRiskFor(profile, plan);
      const exp = isOperationExposed(profile, plan, sc.grade, risk);
      reachable.add(sc.grade); expReach.add(exp ? 'exp' : 'hid');
    }
    // compare public funding pairs
    if (profile.fundingAllowed.includes('orcamento') && profile.fundingAllowed.includes('colonos')) {
      for (const c of profile.commanders) for (const intel of INTELS) {
        const base = { commander: c.id, intel } as OperationPlan;
        const orc = scoreOperation(profile, { ...base, funding: 'orcamento' }, ctx);
        const col = scoreOperation(profile, { ...base, funding: 'colonos' }, ctx);
        const req = scoreOperation(profile, { ...base, funding: 'requisicao' }, ctx);
        totalCompare++;
        if (orc.grade !== col.grade && orc.score > col.score) orcEverBetter++;
        if (gradeFromScore(orc.score) > gradeFromScore(col.score)) orcStrictlyBetter++;
        if (orc.grade === col.grade) freeTies++;
        if (col.score > req.score) colonosVsReqBetter++;
        if (req.score > col.score) reqBetterThanColonos++;
      }
    }
  }
  console.log(`${profile.opId}: reachable grades=${OP_GRADES.filter((g) => reachable.has(g)).join(',')} | exposure=${[...expReach].join(',')}`);
  if (profile.fundingAllowed.includes('orcamento')) {
    console.log(`  orcamento vs colonos: raw-score better ${orcEverBetter}/${totalCompare}; raw-grade better ${orcStrictlyBetter}/${totalCompare}; same final grade ${freeTies}/${totalCompare}`);
    console.log(`  colonos vs requisicao raw score: colonos better ${colonosVsReqBetter}, requisicao better ${reqBetterThanColonos}`);
  }
}

// Per-profile cleaned dominance at reference context.
console.log('\n=== REFERENCE-CONTEXT FUNDING COMPARISON (hold commander/intel/cover) ===');
for (const profile of Object.values(THEATRE_PROFILES)) {
  const op = OPERATIONS.find((o) => o.id === profile.opId)!;
  if (profile.fundingAllowed.length < 2) continue;
  console.log(`\n${profile.opId}:`);
  if (profile.fundingAllowed.includes('orcamento')) {
    const funds = profile.fundingAllowed;
    for (const c of profile.commanders) for (const intel of INTELS) {
      const row = funds.map((f) => { const p = { funding: f, commander: c.id, intel } as OperationPlan; const s = scoreOperation(profile, p, baseCtx(profile)); return `${f}:${s.score}/${s.grade}/T${planTreasuryCost(op.cost, profile, p)}`; });
      console.log(`  ${c.id}/${intel}: ${row.join(' | ')}`);
    }
  } else {
    for (const c of profile.commanders) for (const intel of INTELS) for (const cover of ['negacao', 'comercial']) {
      const row = profile.fundingAllowed.map((f) => { const p = { funding: f, commander: c.id, intel, cover } as OperationPlan; const s = scoreOperation(profile, p, baseCtx(profile)); const risk = exposureRiskFor(profile, p); return `${f}:${s.score}/${s.grade}/risk${risk}/${isOperationExposed(profile,p,s.grade,risk)?'EXP':'HID'}/T${planTreasuryCost(op.cost, profile, p)}/S${planSecretCost(op.cost, profile, p)}`; });
      console.log(`  ${c.id}/${intel}/${cover}: ${row.join(' | ')}`);
    }
  }
}

// Real engine probe states (legacy run with reform picks, capture warrooms t9/t13/t25)
const legacyRun = runTrace({
  seed: 1961,
  picks: ARRIVAL_PICKS.democracia,
  answers: { req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' },
  answerRule: 'cheapest',
});
const warroom = legacyRun.warroomStates;
console.log('\n=== REACHABLE WARROOM CONTEXTS (reform profile) ===');
for (const t of [9, 13, 25]) {
  const s = warroom[t];
  if (!s) { console.log(`t${t}: missing (maybe alt/ops changed?)`); continue; }
  console.log(`t${t}: reservas=${Math.round(s.reservas)} secretFunds=${s.secretFunds} internacional=${s.meters.internacional.toFixed(1)} guine=${s.theatres.guine.controlo.toFixed(1)}/${s.theatres.guine.guerrilha.toFixed(1)} moz=${s.theatres.mocambique.controlo.toFixed(1)}/${s.theatres.mocambique.guerrilha.toFixed(1)}`);
}

function runPlanAt(turn: number, opId: string, plan: OperationPlan, tweak?: (s: GameState) => void): { report: any; stateAfterLaunch: GameState; finalEndingText?: string } {
  const base = structuredClone(warroom[turn]);
  if (!base) throw new Error(`no warroom t${turn}`);
  if (tweak) tweak(base);
  const profile = THEATRE_PROFILES[opId]!;
  const op = OPERATIONS.find((o) => o.id === opId)!;
  let s = base;
  // ensure all turn requests answered
  const o = emptyOrders();
  for (const r of requestsForTurn(turn)) o.answers[r.id] = r.options[0].id;
  o.operacoes = [opId];
  o.opPlans = { [opId]: plan };
  // need operation available: check troops etc; ops chosen no restrictions for pilot ops
  if (!operationAvailable(op, turn, s.theatres.angola.tropas, s.flags, o, s.operationProgress)) throw new Error(`op ${opId} unavailable at t${turn}`);
  const res = resolveTurn(s, o);
  return { report: res.report, stateAfterLaunch: res.state };
}

function simulatePilot(opId: string, turn: number, plan: OperationPlan, tweak?: (s: GameState) => void) {
  const profile = THEATRE_PROFILES[opId]!;
  let { report, stateAfterLaunch } = runPlanAt(turn, opId, plan, tweak);
  // extract notes/warnings
  const notes = report.narrative.filter((x: string) => /Teatro de Operações|Comunicado oficial|Mar Verde|Tridente|Águia|Nó Górdio/.test(x));
  const warnings = [...report.warnings];
  const progress = stateAfterLaunch.operationProgress[opId];
  // phase 2 on next turn
  let s = afterReport(stateAfterLaunch);
  while (s.phase === 'theatre') s = nextTheatreCue(s);
  s = enterScenes(s, turn + 1);
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    s = chooseOption(s, sc.choices[0].id);
    s = advanceScene(s);
    if (++guard > 30) throw new Error('scene loop');
  }
  const o2 = emptyOrders();
  for (const r of requestsForTurn(turn + 1)) o2.answers[r.id] = r.options[0].id;
  const res2 = resolveTurn(s, o2);
  const notes2 = res2.report.narrative.filter((x: string) => /Teatro de Operações|Mar Verde|Tridente|Águia|Nó Górdio/.test(x));
  const warnings2 = [...res2.report.warnings];
  const prog2 = res2.state.operationProgress[opId];
  const prof = profile;
  const ending = getEnding('abril', { ...res2.state, flags: { ...res2.state.flags, precChegada: 'abril' } });
  const precEnding = getPrecEnding('democracia1976', { ...res2.state, flags: { ...res2.state.flags, precChegada: 'abril' } });
  return {
    opId, plan: planLabel(plan), grade: progress.grade, risk: progress.exposureRisk, exposed: progress.exposed,
    notes, warnings, progressText: prof.phases[0].progress[progress.grade], outcomeText: prof.outcomes[progress.grade].outcome,
    notes2, warnings2, progress2Text: prof.phases[1].progress[progress.grade], status2: prog2.status,
    marVerdeEndingSeed: ending.seeds.find((x) => x.includes('Mar Verde')) ?? null,
    precSeeds: precEnding.seeds,
  };
}

console.log('\n=== MAR VERDE ENGINE CONTRADICTION PROBES ===');
const mvProbes: [string, OperationPlan][] = [
  ['hidden sucesso (reservados/calvao/reforcada/negacao)', { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }],
  ['excepcional (estrangeiro/calvao/reforcada/negacao)', { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }],
  ['historical (reservados/calvao/normal/negacao)', { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'negacao' }],
  ['worst falha candidate (reservados/comando_fuzileiros/minima/comercial)', { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' }],
  ['falha candidate (estrangeiro/comando_fuzileiros/minima/comercial)', { funding: 'estrangeiro', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' }],
];
const marVerdeResults: any[] = [];
for (const [name, plan] of mvProbes) {
  const r = simulatePilot('op_mar_verde', 25, plan, (s) => { s.meters.internacional = Math.max(s.meters.internacional, 45); s.secretFunds = Math.max(s.secretFunds, 400); });
  marVerdeResults.push({ name, ...r });
  console.log(`\n[${name}] -> grade=${r.grade} risk=${r.risk} exposed=${r.exposed}`);
  console.log('  launch notes:', JSON.stringify(r.notes));
  console.log('  launch warnings:', JSON.stringify(r.warnings));
  console.log('  phase1 progress:', r.progressText);
  console.log('  outcome:', r.outcomeText);
  console.log('  phase2 notes:', JSON.stringify(r.notes2));
  console.log('  phase2 progress:', r.progress2Text);
  console.log('  legacy ending Mar Verde seed:', r.marVerdeEndingSeed);
  const mvMention = r.precSeeds.filter((x) => /Mar Verde|Conacri|Touré/.test(x));
  console.log('  PREC ending seeds mentioning Mar Verde:', JSON.stringify(mvMention));
}

console.log('\n=== OTHER PILOT ENGINE CONTRADICTION PROBES ===');
const triResults: any[] = [];
for (const [name, plan] of [
  ['sucesso (orcamento/cavaleiro/reforcada)', { funding: 'orcamento', commander: 'cavaleiro', intel: 'reforcada' }],
  ['worst falha candidate (requisicao/dfe/minima)', { funding: 'requisicao', commander: 'dfe', intel: 'minima' }],
] as [string, OperationPlan][]) {
  const r = simulatePilot('op_tridente', 9, plan);
  triResults.push({ name, ...r });
  console.log(`\n[Tridente ${name}] grade=${r.grade} risk=${r.risk} exposed=${r.exposed}`);
  console.log('  notes:', JSON.stringify(r.notes));
  console.log('  warnings2:', JSON.stringify(r.warnings2));
  console.log('  phase2 progress:', r.progress2Text);
}
const ngResults: any[] = [];
for (const [name, plan] of [
  ['sucesso (orcamento/kaulza/reforcada)', { funding: 'orcamento', commander: 'kaulza', intel: 'reforcada' }],
  ['historico (orcamento/kaulza/normal)', { funding: 'orcamento', commander: 'kaulza', intel: 'normal' }],
] as [string, OperationPlan][]) {
  const r = simulatePilot('op_no_gordio', 25, plan);
  ngResults.push({ name, ...r });
  console.log(`\n[Nó Górdio ${name}] grade=${r.grade} risk=${r.risk} exposed=${r.exposed}`);
  console.log('  notes:', JSON.stringify(r.notes));
  console.log('  warnings:', JSON.stringify(r.warnings));
  console.log('  warnings2:', JSON.stringify(r.warnings2));
  console.log('  outcome:', r.outcomeText);
}

// Ending seeds for Mar Verde/Nó Górdio/Marosca in PREC final vs legacy arrival
console.log('\n=== LEGACY EXTRAS IN PREC EPILOGUE? ===');
{
  const state = structuredClone(warroom[25]);
  state.flags.marVerdeFeito = true; state.flags.noGordioFeito = true; state.flags.maroscaFeita = true; state.flags.sucessor1968 = 'moreira';
  const legacy = getEnding('abril', state as GameState);
  const prec = getPrecEnding('democracia1976', state as GameState);
  console.log('legacy abril seeds mentioning extras:', JSON.stringify(legacy.seeds.filter((x) => /Mar Verde|Nó Górdio|Wiriyamu|sucessor|Senghor/.test(x))));
  console.log('PREC democracia1976 seeds mentioning extras:', JSON.stringify(prec.seeds.filter((x) => /Mar Verde|Nó Górdio|Wiriyamu|sucessor|Senghor/.test(x))));
}

writeFileSync('/tmp/opencode/hyp-logs/theatre.json', JSON.stringify({ planRows, marVerdeResults, triResults, ngResults }, null, 2));
console.log('\nJSON written: /tmp/opencode/hyp-logs/theatre.json');
