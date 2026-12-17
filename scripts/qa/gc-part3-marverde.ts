import {
  afterReport, createInitialState, emptyOrders, enterScenes, nextTheatreCue, resolveTurn,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { theatreProfileFor } from '../../src/content/era1961/theatre';
import {
  exposureRiskFor, exposureRoll, isOperationExposed, outcomeTextFor, progressLineFor,
  sceneBlocksFor, scoreOperation, opContextFromState, planIsHistorical, type OpContext,
} from '../../src/sim/theatre';
import { getEnding } from '../../src/content/era1961/endings';
import type { GameState, OperationPlan, Orders } from '../../src/sim/types';
import { isValidGameState } from '../../src/sim/persist';

const mv = theatreProfileFor('op_mar_verde')!;
const base = createInitialState(1961);
const stateAt25 = (seed: number): GameState => ({ ...base, phase: 'warroom', turn: 25, rngSeed: seed, playedScenes: ['p_santa_maria'] });
const ordersFor = (state: GameState, opId: string, plan: OperationPlan): Orders => {
  const o = emptyOrders();
  for (const req of requestsForTurn(state.turn)) o.answers[req.id] = req.options[0].id;
  o.operacoes = [opId];
  o.opPlans = { [opId]: plan };
  return o;
};
const ctxFor = (s: GameState, orders: Orders): OpContext => opContextFromState(
  { turn: s.turn, theatres: s.theatres, meters: s.meters, flags: s.flags }, orders, mv.theatre);

const hiddenPlan: OperationPlan = { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
const excPlan: OperationPlan = { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
const failPlan: OperationPlan = { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' };
const histPlan: OperationPlan = mv.historicalPlan;

function findSeed(plan: OperationPlan, pred: (roll: number) => boolean, max = 500000): number {
  for (let seed = 1; seed <= max; seed++) if (pred(exposureRoll(seed, 25, 'op_mar_verde', plan))) return seed;
  throw new Error('no seed');
}

const riskHidden = exposureRiskFor(mv, hiddenPlan);
const riskExc = exposureRiskFor(mv, excPlan);
const riskHist = exposureRiskFor(mv, histPlan);
console.log('RISKS', { hiddenPlan: riskHidden, excPlan: riskExc, histPlan: riskHist, failPlanRisk: exposureRiskFor(mv, failPlan) });

const hiddenSeed = findSeed(hiddenPlan, (r) => r * 100 >= riskHidden);
const hiddenExposedSeed = findSeed(hiddenPlan, (r) => r * 100 < riskHidden);
const excHiddenSeed = findSeed(excPlan, (r) => r * 100 >= riskExc);
const excExposedSeed = findSeed(excPlan, (r) => r * 100 < riskExc);
console.log('SEEDS', { hiddenSeed, hiddenExposedSeed, excHiddenSeed, excExposedSeed, hiddenRoll: exposureRoll(hiddenSeed, 25, 'op_mar_verde', hiddenPlan), excHiddenRoll: exposureRoll(excHiddenSeed, 25, 'op_mar_verde', excPlan) });

const out: Record<string, unknown> = {};
const fail: string[] = [];
const check = (cond: boolean, msg: string) => { if (!cond) fail.push(msg); };

// Determinism + historical always exposed + distribution across seeds
const sA = stateAt25(hiddenSeed);
const oA = ordersFor(sA, 'op_mar_verde', hiddenPlan);
const ctxA = ctxFor(sA, oA);
const scA1 = scoreOperation(mv, hiddenPlan, ctxA);
const scA2 = scoreOperation(mv, hiddenPlan, ctxA);
check(scA1.score === scA2.score && scA1.grade === scA2.grade, 'score not deterministic');
const rA1 = resolveTurn(sA, oA);
const rA2 = resolveTurn(sA, oA);
check(JSON.stringify(rA1.state) === JSON.stringify(rA2.state), 'same seed resolveTurn differs');
let histAlwaysExposed = true;
for (let seed = 1; seed <= 200; seed++) {
  const roll = exposureRoll(seed, 25, 'op_mar_verde', histPlan);
  if (!isOperationExposed(mv, histPlan, 'historico', riskHist, roll)) histAlwaysExposed = false;
}
let hiddenCount = 0;
for (let seed = 1; seed <= 200; seed++) {
  if (!isOperationExposed(mv, hiddenPlan, scA1.grade, riskHidden, exposureRoll(seed, 25, 'op_mar_verde', hiddenPlan))) hiddenCount++;
}
const tridente = theatreProfileFor('op_tridente')!;
check(isOperationExposed(tridente, tridente.historicalPlan, 'historico', 0, 0) === false, 'public op exposed');
console.log('DETERMINISM', { sameSeedSameResult: JSON.stringify(rA1.state) === JSON.stringify(rA2.state), grade: scA1.grade, score: scA1.score, histAlwaysExposedOver200: histAlwaysExposed, hiddenCountOf200: hiddenCount });

// Helpers to gather every player-visible string for a theatre progress
const BANNED = /(?:expost[ao]s?|expus|condena(?:do|da|ram|ção)?|Resolu[çc][ãa]o\s*2(?:89|90)|\bOUA\b|\bONU\b|Na[çc][õo]es Unidas|imprensa internacional|cr[ée]dito p[úu]blico)/gi;
function scanString(label: string, text: string, allowNegated = true): string[] {
  const hits: string[] = [];
  const rx = new RegExp(BANNED.source, 'gi');
  let m: RegExpExecArray | null;
  while ((m = rx.exec(text))) {
    const around = text.slice(Math.max(0, m.index - 45), Math.min(text.length, m.index + m[0].length + 45));
    if (allowNegated && /(?:n[ãa]o h[áa]|sem|nem|n[ãa]o obt[ée]m|n[ãa]o reclama|nunca|sem qualquer)/i.test(around)) continue;
    hits.push(`${label}: …${around}…`);
  }
  return hits;
}

function collectRun(seed: number, plan: OperationPlan, label: string) {
  const s0 = stateAt25(seed);
  const orders = ordersFor(s0, 'op_mar_verde', plan);
  const res = resolveTurn(s0, orders);
  const p = res.state.operationProgress.op_mar_verde;
  const launchNarrative = res.report.narrative;
  const warnings = res.report.warnings;
  const press = res.report.press;
  // phase 0 theatre + phase 2 next turn
  const th0 = afterReport(res.state);
  const b26 = nextTheatreCue(th0);
  // Force warroom at t26 with a valid minimal report by resolving t26 from briefing turn (set phase warroom)
  const s26: GameState = { ...b26, phase: 'warroom' };
  const o26 = emptyOrders();
  for (const r of requestsForTurn(26)) o26.answers[r.id] = r.options[0].id;
  const res26 = resolveTurn(s26, o26);
  const th1 = afterReport(res26.state);
  const b27 = nextTheatreCue(th1);
  // progress lines / outcomes / scene blocks for both phases
  const phases = mv.phases.map((ph, i) => ({
    phaseIndex: i,
    title: ph.title,
    progress: progressLineFor(mv, ph, p.grade, p.exposed),
    progressHidden: ph.progressHidden?.[p.grade] ?? null,
  }));
  const outcomeText = outcomeTextFor(mv, p.grade, p.exposed);
  const sceneBlocks0 = sceneBlocksFor(mv, mv.scenes.marverde_assalto, p.exposed);
  const sceneBlocks1 = sceneBlocksFor(mv, mv.scenes.marverde_eco, p.exposed ?? false);
  // Progress after t26 (same grade/exposed)
  const p26 = res26.state.operationProgress.op_mar_verde;
  const scene1Blocks = sceneBlocksFor(mv, mv.scenes.marverde_eco, p26.exposed);
  const seedLine = getEnding('abril', res26.state).seeds.join(' ');

  // Briefing theatre card line: same logic as Screens.tsx L302-318
  const phaseForCard = mv.phases[Math.max(0, Math.min(p.phaseIndex - 1, mv.phases.length - 1))];
  const cardLine = progressLineFor(mv, phaseForCard, p.grade, p.exposed);

  const strings: [string, string][] = [
    ['launch report', launchNarrative.join('\n')],
    ['launch warnings', warnings.join('\n')],
    ['launch press', press.map((x) => `${x.paper}: ${x.line}`).join('\n')],
    ['t26 report', res26.report.narrative.join('\n')],
    ['t26 warnings', res26.report.warnings.join('\n')],
    ['t26 press', res26.report.press.map((x) => `${x.paper}: ${x.line}`).join('\n')],
    ['phase0 progress', phases[0].progress],
    ['phase1 progress', phases[1].progress],
    ['outcome', outcomeText],
    ['briefing card line', cardLine],
    ['launch scene blocks', sceneBlocks0.map((b) => b.text).join('\n')],
    ['eco scene blocks', sceneBlocks1.map((b) => b.text).join('\n')],
    ['epilogue seed', seedLine],
  ];
  const bannedHits: string[] = [];
  const negatedHits: string[] = [];
  for (const [lbl, text] of strings) {
    for (const h of scanString(lbl, text)) bannedHits.push(h);
    // also record negated hits for manual review
    const rx = new RegExp(BANNED.source, 'gi');
    let m: RegExpExecArray | null;
    while ((m = rx.exec(text))) {
      const around = text.slice(Math.max(0, m.index - 45), Math.min(text.length, m.index + m[0].length + 45));
      if (!/(?:n[ãa]o h[áa]|sem|nem|n[ãa]o obt[ée]m|n[ãa]o reclama|nunca|sem qualquer)/i.test(around)) {
        if (!bannedHits.some((b) => b.includes(around.slice(0, 20)))) negatedHits.push(`${lbl}: …${around}…`);
      } else negatedHits.push(`${lbl}: …${around}…`);
    }
  }
  return {
    label, seed, plan, grade: p.grade, exposed: p.exposed, risk: p.exposureRisk, flags: Object.keys(res.state.flags).filter((k) => k.startsWith('marVerde')),
    internacionalDelta: Number((res.state.meters.internacional - s0.meters.internacional).toFixed(2)),
    autoridadeDelta: Number((res.state.meters.autoridade - s0.meters.autoridade).toFixed(2)),
    guine: { c: res.state.theatres.guine.controlo, g: res.state.theatres.guine.guerrilha },
    launchNarrative, warnings, press,
    progress0: phases[0].progress, progress1: phases[1].progress, outcomeText, cardLine, seed: seedLine, seedNum: seed,
    scene0Text: sceneBlocks0.map((b) => b.text),
    scene1Text: sceneBlocks1.map((b) => b.text),
    bannedHits, negatedHits,
    phase2ReportHasMarVerdeLine: res26.report.narrative.filter((l) => l.includes('Mar Verde') || l.includes('O que se soube')),
    state26Phase: b27.phase, turn26ReportWarnings: res26.report.warnings,
    validState: isValidGameState(res.state) && isValidGameState(th0) && isValidGameState(res26.state),
  };
}

// 1. Hidden sucesso run
const hidden = collectRun(hiddenSeed, hiddenPlan, 'hidden sucesso (reservados/calvao/reforcada/negacao)');
console.log('\n=== HIDDEN SUCESSO ===');
console.log(JSON.stringify({ grade: hidden.grade, exposed: hidden.exposed, risk: hidden.risk, flags: hidden.flags, internacionalDelta: hidden.internacionalDelta, autoridadeDelta: hidden.autoridadeDelta, guine: hidden.guine, bannedHits: hidden.bannedHits, validState: hidden.validState }, null, 2));
console.log('launch narrative:'); for (const l of hidden.launchNarrative) console.log(' -', l);
console.log('warnings:', hidden.warnings);
console.log('progress0:', hidden.progress0);
console.log('progress1:', hidden.progress1);
console.log('outcome:', hidden.outcomeText);
console.log('cardLine:', hidden.cardLine);
console.log('epilogue seed:', hidden.seed);
console.log('eco blocks:'); for (const b of hidden.scene1Text) console.log(' -', b);

// 2. Same plan, exposed seed
const hiddenExposed = collectRun(hiddenExposedSeed, hiddenPlan, 'sucesso exposed seed');
console.log('\n=== SUCESSO EXPOSED SEED ===');
console.log(JSON.stringify({ grade: hiddenExposed.grade, exposed: hiddenExposed.exposed, risk: hiddenExposed.risk, flags: hiddenExposed.flags, internacionalDelta: hiddenExposed.internacionalDelta, warnings: hiddenExposed.warnings, seed: hiddenExposed.seed }, null, 2));

// 3. Historical plan (exposed baseline)
const hist = collectRun(1961, histPlan, 'historical plan');
console.log('\n=== HISTORICAL PLAN ===');
console.log(JSON.stringify({ grade: hist.grade, exposed: hist.exposed, risk: hist.risk, flags: hist.flags, internacionalDelta: hist.internacionalDelta, autoridadeDelta: hist.autoridadeDelta, warnings: hist.warnings, progress1: hist.progress1, seed: hist.seed, bannedHits: hist.bannedHits }, null, 2));
console.log('launch narrative:'); for (const l of hist.launchNarrative) console.log(' -', l);

// 4. Excepcional exposed + hidden
const excExposed = collectRun(excExposedSeed, excPlan, 'excepcional exposed');
const excHidden = collectRun(excHiddenSeed, excPlan, 'excepcional hidden');
console.log('\n=== EXCEPCIONAL EXPOSED ===');
console.log(JSON.stringify({ grade: excExposed.grade, exposed: excExposed.exposed, risk: excExposed.risk, flags: excExposed.flags, warnings: excExposed.warnings, progress0: excExposed.progress0, progress1: excExposed.progress1, seed: excExposed.seed, internacionalDelta: excExposed.internacionalDelta, bannedHits: excExposed.bannedHits }, null, 2));
console.log('=== EXCEPCIONAL HIDDEN ===');
console.log(JSON.stringify({ grade: excHidden.grade, exposed: excHidden.exposed, risk: excHidden.risk, flags: excHidden.flags, warnings: excHidden.warnings, progress0: excHidden.progress0, progress1: excHidden.progress1, seed: excHidden.seed, internacionalDelta: excHidden.internacionalDelta, bannedHits: excHidden.bannedHits }, null, 2));
console.log('exc hidden eco blocks:'); for (const b of excHidden.scene1Text) console.log(' -', b);
console.log('exc hidden scene0 blocks:'); for (const b of excHidden.scene0Text) console.log(' -', b);

// 5. Falha
const sWeak: GameState = {
  ...stateAt25(1961),
  meters: { ...base.meters, internacional: 10 },
  theatres: { ...base.theatres, guine: { ...base.theatres.guine, controlo: 30, guerrilha: 70, apoio: 10 } },
};
const oFail = ordersFor(sWeak, 'op_mar_verde', failPlan);
const resFail = resolveTurn(sWeak, oFail);
const pFail = resFail.state.operationProgress.op_mar_verde;
const failOutcome = outcomeTextFor(mv, pFail.grade, pFail.exposed);
const failSeed = getEnding('abril', resFail.state).seeds.join(' ');
console.log('\n=== FALHA ===');
console.log(JSON.stringify({ grade: pFail.grade, exposed: pFail.exposed, flags: Object.keys(resFail.state.flags).filter((k) => k.startsWith('marVerde')), warnings: resFail.report.warnings, narrative: resFail.report.narrative.filter((l) => /Mar Verde|prisioneir/i.test(l)), progress0: progressLineFor(mv, mv.phases[0], pFail.grade, pFail.exposed), outcome: failOutcome, seed: failSeed }, null, 2));
console.log('falha launch scene blocks (shared blocks!):'); for (const b of sceneBlocksFor(mv, mv.scenes.marverde_assalto, pFail.exposed)) console.log(' -', b.text);
console.log('falha eco scene blocks:'); for (const b of sceneBlocksFor(mv, mv.scenes.marverde_eco, pFail.exposed)) console.log(' -', b.text);

// 6. hidden parcial (constructed weak-ish that lands parcial with reservados/comando/minima/comercial risk 99)
const sPartial: GameState = {
  ...stateAt25(1),
  meters: { ...base.meters, internacional: 45 },
  theatres: { ...base.theatres, guine: { ...base.theatres.guine, controlo: 60, guerrilha: 45, apoio: 35 } },
};
const partialPlan: OperationPlan = { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' };
const partialSeed = findSeed(partialPlan, (r) => r * 100 >= exposureRiskFor(mv, partialPlan));
console.log('\nPARCIAL RISK', exposureRiskFor(mv, partialPlan), 'seed', partialSeed);
if (partialSeed) {
  const sP = { ...sPartial, rngSeed: partialSeed };
  const rP = resolveTurn(sP, ordersFor(sP, 'op_mar_verde', partialPlan));
  const pp = rP.state.operationProgress.op_mar_verde;
  console.log('partial result', { grade: pp.grade, exposed: pp.exposed, internacionalDelta: Number((rP.state.meters.internacional - sP.meters.internacional).toFixed(2)), warnings: rP.report.warnings, narrative: rP.report.narrative.filter((l) => /Mar Verde|cobertura|expost|conden/i.test(l)) });
}

// summary assertions
check(hidden.grade === 'sucesso' && hidden.exposed === false, 'hidden plan should be sucesso hidden');
check(hidden.bannedHits.length === 0, `hidden banned hits: ${hidden.bannedHits.join(' | ')}`);
check(hidden.internacionalDelta === 0, `hidden sucesso should not change internacional but delta=${hidden.internacionalDelta}`);
check(hist.exposed === true && hist.grade === 'historico', 'historical plan should be historico exposed');
check(hist.internacionalDelta <= -1.2, 'historical plan should apply exposure intensity');
check(excExposed.warnings.join(' ').includes('derrubou') && !/sobreviveu/i.test(excExposed.warnings.join(' ')), 'excepcional exposed warning wrong');
check(excHidden.warnings.join(' ').includes('derrubou') && !/sobreviveu/i.test(excHidden.warnings.join(' ')), 'excepcional hidden warning wrong');
check(!/libertou 26|Os 26 prisioneiros são libertados/i.test(resFail.report.warnings.join(' ') + resFail.report.narrative.join(' ') + failSeed), 'falha claims 26 freed somewhere');

const result = { fail, hidden, hiddenExposed, hist, excExposed, excHidden, failRun: { warnings: resFail.report.warnings, narrative: resFail.report.narrative, seed: failSeed }, risks: { riskHidden, riskExc, riskHist } };
import('node:fs').then((fs) => fs.writeFileSync('/tmp/opencode/qa-p3/logs/marverde-engine.json', JSON.stringify(result, null, 2)));
console.log('\nFAILURES', fail);
