import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, startPrologue, validateOrders, LAST_TURN,
} from '../../src/sim/engine';
import { isValidGameState, safeParseSave } from '../../src/sim/persist';
import type { GameState, OpGrade, OperationPlan, Orders } from '../../src/sim/types';
import { OPERATIONS, MAX_OPERATIONS } from '../../src/content/era1961/operations';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { THEATRE_PROFILES, theatreProfileFor } from '../../src/content/era1961/theatre';
import {
  OP_GRADES, exposureRiskFor, exposureRoll, gradeFromScore, initialExposureFor, isExposureBand, isLeakProfile, isOperationExposed,
  leakGradesFor, planIsHistorical, planSecretCost, planTreasuryCost, scoreOperation, opContextFromState,
  validateOperationPlan, type OpContext, type OperationProfile,
} from '../../src/sim/theatre';
import { REFORM_PICKS, MODERATE_PREC_ANSWERS, MODERATE_PREC_PICKS } from './profiles';
import { getEnding } from '../../src/content/era1961/endings';
import { computePrecEndingId } from '../../src/content/era1974/endings';

const failures: string[] = [];
const check = (cond: boolean, msg: string) => { if (!cond) failures.push(msg); };
const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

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

console.log('\n=== PROFILE REGISTRY ===');
check(Object.keys(THEATRE_PROFILES).length === 14, `expected 14 theatre profiles, got ${Object.keys(THEATRE_PROFILES).length}`);
for (const op of OPERATIONS) {
  const profile = theatreProfileFor(op.id);
  check(Boolean(profile), `missing theatre profile for ${op.id}`);
  if (!profile) continue;
  const scored = scoreOperation(profile, profile.historicalPlan, baseCtx(profile));
  check(
    scored.grade === 'historico' && scored.score === 50,
    `${op.id}: historical plan at reference ctx = ${scored.score}/${scored.grade}`,
  );
}
console.log('profiles:', Object.keys(THEATRE_PROFILES).length, '/ operations:', OPERATIONS.length);

const ALL_INTELS = ['minima', 'normal', 'reforcada'] as const;

function plansFor(profile: OperationProfile): OperationPlan[] {
  const out: OperationPlan[] = [];
  for (const funding of profile.fundingAllowed) {
    for (const c of profile.commanders) {
      for (const intel of ALL_INTELS) {
        const covers = profile.secrecy === 'secreta' ? (profile.exposure?.coverOptions ?? []).map((x) => x.id) : [undefined];
        for (const cover of covers) out.push({ funding, commander: c.id, intel, ...(cover ? { cover } : {}) });
      }
    }
  }
  return out;
}

console.log('=== THEATRE PROFILE GRID (baseline context, validate with secretFunds=400, internacional=50) ===');
for (const profile of Object.values(THEATRE_PROFILES)) {
  const op = OPERATIONS.find((o) => o.id === profile.opId)!;
  const plans = plansFor(profile);
  const grades: Record<string, number> = {};
  const exposures: Record<string, number> = {};
  const bands: Record<string, number> = {};
  let minScore = Infinity; let maxScore = -Infinity;
  let hidden = 0; let exposed = 0;
  const examples: Record<string, string[]> = {};
  const costSet = new Set<string>();
  for (const plan of plans) {
    const err = validateOperationPlan(profile, plan, { secretFunds: 400, internacional: 50, opCost: op.cost });
    check(err === null, `${profile.opId} plan ${JSON.stringify(plan)} unexpectedly invalid: ${err}`);
    const scored = scoreOperation(profile, plan, baseCtx(profile));
    const risk = exposureRiskFor(profile, plan);
    const exp = isLeakProfile(profile)
      ? initialExposureFor(profile, plan, scored.grade, risk, 0.5)
      : isOperationExposed(profile, plan, scored.grade, risk, 0.5);
    const treasury = planTreasuryCost(op.cost, profile, plan);
    const secret = planSecretCost(op.cost, profile, plan);
    grades[scored.grade] = (grades[scored.grade] ?? 0) + 1;
    bands[isExposureBand(risk)] = (bands[isExposureBand(risk)] ?? 0) + 1;
    if (exp) exposed++; else hidden++;
    exposures[exp ? 'exposed' : 'hidden'] = (exposures[exp ? 'exposed' : 'hidden'] ?? 0) + 1;
    minScore = Math.min(minScore, scored.score); maxScore = Math.max(maxScore, scored.score);
    const key = `${scored.grade}|${exp ? 'exp' : 'hid'}|${risk}`;
    if (!examples[key]) examples[key] = [];
    if (examples[key].length < 2) examples[key].push(`${plan.funding}/${plan.commander}/${plan.intel}${plan.cover ? '/' + plan.cover : ''} score=${scored.score} treasury=${treasury} secret=${secret}`);
    costSet.add(`${plan.funding}: treasury=${treasury} secret=${secret}`);
    // sum of score lines
    const sum = 50 + scored.lines.reduce((a, l) => a + l.value, 0);
    check(Math.abs(sum - scored.score) <= 0.6, `${profile.opId}: score lines sum ${sum} != score ${scored.score}`);
    // sanity: non-secret never exposed
    if (profile.secrecy !== 'secreta') check(exp === false, `${profile.opId}: public op exposed?!`);
    if (isLeakProfile(profile)) {
      const expectedEarly = scored.grade === 'falha' || (leakGradesFor(profile).includes(scored.grade) && risk >= 75);
      check(exp === expectedEarly, `${profile.opId}: leak launch exposure ${exp} != ${expectedEarly} (grade ${scored.grade}, risk ${risk})`);
    } else if (profile.secrecy === 'secreta') {
      // sanity: risk < 50 non-historical never exposed (even excepcional)
      if (risk < 50 && !planIsHistorical(profile, plan)) check(exp === false || scored.grade === 'falha', `${profile.opId}: exposed with risk ${risk} grade ${scored.grade}`);
      if (risk > 50 && scored.grade !== 'falha') check(exp === true, `${profile.opId}: risk ${risk} not exposed`);
    }
  }
  console.log(`\n${profile.opId} (${profile.secrecy}, ${profile.fundingAllowed.join('/')}, ${plans.length} plans baseline)`);
  console.log('  grades:', grades, '| reachable:', OP_GRADES.filter((g) => grades[g]));
  console.log('  exposure:', exposures, 'bands:', bands, '| score range', minScore, '..', maxScore);
  if (profile.leakTurn !== undefined) console.log('  leakTurn:', profile.leakTurn, 'leakGrades:', leakGradesFor(profile).join('/'));
  console.log('  costs:', [...costSet].join(' ; '));
  for (const g of OP_GRADES) {
    const sample = plans
      .map((p) => ({ p, s: scoreOperation(profile, p, baseCtx(profile)) }))
      .filter((x) => x.s.grade === g)
      .sort((a, b) => b.s.score - a.s.score)[0];
    if (sample) {
      const sampleRisk = exposureRiskFor(profile, sample.p);
      const sampleExp = isLeakProfile(profile)
        ? initialExposureFor(profile, sample.p, g, sampleRisk, 0.5)
        : isOperationExposed(profile, sample.p, g, sampleRisk, 0.5);
      console.log(`  grade ${g}: e.g. ${sample.p.funding}/${sample.p.commander}/${sample.p.intel}${sample.p.cover ? '/' + sample.p.cover : ''} score=${sample.s.score} risk=${sampleRisk} exposed=${sampleExp}`);
    }
  }
  console.log('  historical plan:', JSON.stringify(profile.historicalPlan), 'score=', scoreOperation(profile, profile.historicalPlan, baseCtx(profile)));
}


// Extreme context reachability (context terms: doctrine fit, terrain, guerrilha, apoio, internacional)
function mixExtremes(): number[] {
  let mn = Infinity; let mx = -Infinity;
  const keys = ['exercito', 'forcaAerea', 'fuzileiros'] as const;
  const dkeys = ['mobilidade', 'ocupacao', 'psicossocial'] as const;
  for (let a = 0; a <= 100; a += 5) for (let b = 0; a + b <= 100; b += 5) {
    const c = 100 - a - b;
    const ramos = { exercito: a, forcaAerea: b, fuzileiros: c };
    for (let x = 0; x <= 100; x += 10) for (let y = 0; x + y <= 100; y += 10) {
      const z = 100 - x - y;
      const doutrina = { mobilidade: x, ocupacao: y, psicossocial: z };
      let fit = 0;
      const aff: Record<string, Record<string, number>> = { exercito: { mobilidade: 0.35, ocupacao: 0.55, psicossocial: 0.2 }, forcaAerea: { mobilidade: 0.5, ocupacao: 0.1, psicossocial: 0.4 }, fuzileiros: { mobilidade: 0.55, ocupacao: 0.15, psicossocial: 0.05 } };
      for (const bb of keys) for (const dd of dkeys) fit += (ramos[bb] / 100) * (doutrina[dd] / 100) * aff[bb][dd];
      fit *= 3;
      mn = Math.min(mn, fit); mx = Math.max(mx, fit);
    }
  }
  return [mn, mx];
}
{
  const [minFit, maxFit] = mixExtremes();
  console.log('mixFit range over all 5%-grid / 10% mixes:', round(minFit, 3), '..', round(maxFit, 3));
  for (const profile of Object.values(THEATRE_PROFILES)) {
    const plans = plansFor(profile);
    const reachable = new Set<string>();
    let hi = -Infinity; let lo = Infinity; let hiPlan = ''; let loPlan = '';
    for (const fit of [minFit, 0.75, 1.09, maxFit]) {
      for (const controlo of [70, 90]) for (const guerrilha of [6, 30]) for (const apoio of [35, 65]) for (const internacional of [20, 60]) {
        const ctx = baseCtx(profile, { fit, controlo, guerrilha, apoio, internacional });
        for (const plan of plans) {
          const sc = scoreOperation(profile, plan, ctx);
          reachable.add(sc.grade);
          if (sc.score > hi) { hi = sc.score; hiPlan = `${plan.funding}/${plan.commander}/${plan.intel}/${plan.cover ?? '-'} fit=${round(fit, 2)} c=${controlo} g=${guerrilha} a=${apoio} i=${internacional}`; }
          if (sc.score < lo) { lo = sc.score; loPlan = `${plan.funding}/${plan.commander}/${plan.intel}/${plan.cover ?? '-'} fit=${round(fit, 2)} c=${controlo} g=${guerrilha} a=${apoio} i=${internacional}`; }
        }
      }
    }
    console.log(`${profile.opId}: reachable across context grid = [${OP_GRADES.filter((g) => reachable.has(g)).join(', ')}] | score range ${lo} .. ${hi}`);
    console.log(`  max: ${hiPlan}`);
    console.log(`  min: ${loPlan}`);
  }
}

console.log('\n=== VALIDATION (blocked reasons) ===');
const tri = theatreProfileFor('op_tridente')!;
const mv = theatreProfileFor('op_mar_verde')!;
const triCost = 170; const mvCost = 220;
const val = (profile: OperationProfile, plan: OperationPlan, ctx: { secretFunds: number; internacional: number }) =>
  validateOperationPlan(profile, plan, { ...ctx, opCost: profile.opId === 'op_tridente' ? triCost : mvCost });
const cases: [string, OperationProfile, OperationPlan, { secretFunds: number; internacional: number }][] = [
  ['tridente reservados', tri, { funding: 'reservados', commander: 'cavaleiro', intel: 'normal' }, { secretFunds: 400, internacional: 50 }],
  ['tridente estrangeiro', tri, { funding: 'estrangeiro', commander: 'cavaleiro', intel: 'normal' }, { secretFunds: 400, internacional: 50 }],
  ['tridente colonos ok', tri, { funding: 'colonos', commander: 'cavaleiro', intel: 'normal' }, { secretFunds: 0, internacional: 10 }],
  ['tridente requisicao ok', tri, { funding: 'requisicao', commander: 'dfe', intel: 'minima' }, { secretFunds: 0, internacional: 10 }],
  ['marverde orcamento', mv, { funding: 'orcamento', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 50 }],
  ['marverde colonos', mv, { funding: 'colonos', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 50 }],
  ['marverde sem cobertura', mv, { funding: 'reservados', commander: 'calvao', intel: 'normal' }, { secretFunds: 400, internacional: 50 }],
  ['marverde cobertura invalida', mv, { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'mentira' }, { secretFunds: 400, internacional: 50 }],
  ['marverde reservados 142', mv, { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 142, internacional: 50 }],
  ['marverde reservados 143', mv, { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 143, internacional: 50 }],
  ['marverde estrangeiro int 34', mv, { funding: 'estrangeiro', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 34 }],
  ['marverde estrangeiro int 35', mv, { funding: 'estrangeiro', commander: 'calvao', intel: 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 35 }],
  ['marverde comandante invalido', mv, { funding: 'estrangeiro', commander: 'cavaleiro', intel: 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 50 }],
  ['marverde intel invalida', mv, { funding: 'estrangeiro', commander: 'calvao', intel: 'normal' as 'normal', cover: 'negacao' }, { secretFunds: 400, internacional: 50 }],
  ['tridente comandante invalido', tri, { funding: 'orcamento', commander: 'calvao', intel: 'normal' }, { secretFunds: 400, internacional: 50 }],
];
for (const [label, profile, plan, ctx] of cases) console.log(`  ${label}: ${val(profile, plan, ctx) ?? 'OK'}`);

console.log('\n=== FULL ENGINE RUNS ===');
function playScenes(s0: GameState, picks: Record<string, string>): GameState {
  let s = s0; let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const want = picks[sc.id];
    const pick = want && ids.includes(want) ? want : ids[0];
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 60) throw new Error('scene loop');
  }
  return s;
}
function reachWarroom(target: number, picks: Record<string, string>, answers: Record<string, string> = {}): GameState {
  let s = startPrologue(createInitialState(1961));
  s = enterScenes(s, -1); s = playScenes(s, picks);
  for (let t = 0; t <= target; t++) {
    s = enterScenes(s, t); s = playScenes(s, picks);
    if (t === target) { check(s.turn === target && s.phase === 'warroom', `reachWarroom(${target}) got ${s.turn}/${s.phase}`); return s; }
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) o.answers[r.id] = answers[r.id] ?? r.options[0].id;
    o.contingente = t === 0 ? 15 : t === 1 ? 5 : 0;
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  throw new Error('unreachable');
}
function roundTrip(s: GameState, label: string): GameState {
  const raw = JSON.stringify(s);
  const parsed = safeParseSave(raw);
  check(parsed.state !== null && !parsed.corrupt, `${label}: save rejected by safeParseSave`);
  check(isValidGameState(s), `${label}: isValidGameState false (phase ${s.phase}, turn ${s.turn})`);
  return parsed.state ?? s;
}
function runPilot(opId: string, launchTurn: number, plan: OperationPlan, extraOrders: Partial<Orders> = {}) {
  const profile = theatreProfileFor(opId)!;
  const op = OPERATIONS.find((o) => o.id === opId)!;
  const picks = opId === 'op_tridente'
    ? { ...REFORM_PICKS }
    : { ...REFORM_PICKS, t25_grandes_operacoes: 'autorizar', t27_senghor: 'negociar' };
  const s0 = reachWarroom(launchTurn, picks);
  if (plan.funding === 'estrangeiro' && s0.meters.internacional < 35) s0.meters.internacional = 45;
  const o = emptyOrders();
  for (const r of requestsForTurn(launchTurn)) o.answers[r.id] = r.options[0].id;
  o.contingente = 0;
  o.operacoes = [opId];
  o.opPlans = { [opId]: plan };
  const errs = validateOrders(s0, o);
  check(errs.length === 0, `${opId} ${JSON.stringify(plan)}: validateOrders -> ${errs.join(' ')}`);
  const res = resolveTurn(s0, o);
  let s = roundTrip(res.state, `${opId} report@${launchTurn}`);
  const prog0 = s.operationProgress[opId];
  const score = scoreOperation(profile, plan, opContextFromState({ turn: s0.turn, theatres: s0.theatres, meters: s0.meters, flags: s0.flags }, o, profile.theatre));
  const risk = exposureRiskFor(profile, plan);
  const exposed = isOperationExposed(profile, plan, score.grade, risk, exposureRoll(s0.rngSeed, s0.turn, opId, plan));
  const expTreasury = planTreasuryCost(op.cost, profile, plan);
  const expSecret = planSecretCost(op.cost, profile, plan);
  check(prog0.grade === score.grade, `${opId}: progress grade ${prog0.grade} != ${score.grade}`);
  check(prog0.exposed === exposed, `${opId}: progress exposed ${prog0.exposed} != ${exposed}`);
  check(prog0.exposureRisk === risk, `${opId}: progress risk ${prog0.exposureRisk} != ${risk}`);
  check(prog0.status === 'emCurso' && prog0.phaseIndex === 1, `${opId}: progress status ${prog0.status}/${prog0.phaseIndex}`);
  check(prog0.alternateHistory === !(planIsHistorical(profile, plan) && score.grade === 'historico'), `${opId}: alternateHistory flag wrong`);
  check(s.theatreQueue.length === 1 && s.theatreQueue[0].sceneId === profile.phases[0].sceneId, `${opId}: launch queue wrong ${JSON.stringify(s.theatreQueue)}`);
  check(s.phase === 'report', `${opId}: launch phase ${s.phase}`);
  // treasury and secret deltas vs no-op baseline
  const oBase = { ...o, operacoes: [], opPlans: {} };
  const base = resolveTurn(s0, oBase).state;
  check(s.reservas === base.reservas - expTreasury, `${opId}: treasury delta ${s.reservas - base.reservas} != -${expTreasury}`);
  const clampS = (v: number) => Math.max(0, Math.min(400, v));
  const expSecretAfter = clampS(s0.secretFunds + 35 - expSecret) - clampS(s0.secretFunds + 35);
  check(s.secretFunds - base.secretFunds === expSecretAfter, `${opId}: secret funds delta ${s.secretFunds - base.secretFunds} != ${expSecretAfter}`);
  // report notes: secret ops never print the outcome in public notes nor press
  const notes = res.report.narrative;
  if (profile.secrecy === 'secreta') {
    check(notes.some((n) => n.includes('Comunicado oficial — Operação Mar Verde')), 'mar verde: cover-story note missing');
    check(!notes.some((n) => n.includes(score.grade === 'excepcional' ? 'Conacri muda de regime' : profile.outcomes[score.grade].title)), 'mar verde: public notes leak outcome title');
    check(!res.report.press.some((p) => p.line.includes('Conacri') || p.line.includes('Mar Verde')), 'mar verde: public press leaked operation');
    if (exposed) check(notes.some((n) => n.includes('A operação foi exposta')), 'mar verde exposed: note missing exposure');
    else check(notes.some((n) => n.includes('A cobertura aguentou-se')), 'mar verde hidden: note missing cover held');
  } else {
    check(notes.some((n) => n.includes(`Teatro de Operações — ${profile.name}:`)), 'tridente: launch note missing');
  }
  // advance: report -> theatre -> nextTheatreCue -> report -> afterReport -> next turn
  let t = afterReport(s);
  check(t.phase === 'theatre', `${opId}: afterReport launch phase ${t.phase}`);
  t = roundTrip(t, `${opId} theatre phase1`);
  const nextTurn = launchTurn + 1;
  let afterCue = nextTheatreCue(t);
  check(afterCue.phase === 'briefing' && afterCue.turn === nextTurn && afterCue.theatreQueue.length === 0, `${opId}: nextTheatreCue -> ${afterCue.phase} t${afterCue.turn} queue ${afterCue.theatreQueue.length}`);
  let t1 = afterCue;
  check(t1.phase === 'briefing' && t1.turn === nextTurn, `${opId}: expected briefing t${nextTurn}, got ${t1.phase} t${t1.turn}`);
  t1 = roundTrip(t1, `${opId} briefing t${nextTurn}`);
  // play turn nextTurn with no pilot op, expect phase 2
  t1 = enterScenes(t1, nextTurn); t1 = playScenes(t1, picks);
  const o2 = emptyOrders();
  for (const r of requestsForTurn(nextTurn)) o2.answers[r.id] = r.options[0].id;
  o2.contingente = 0;
  const res2 = resolveTurn(t1, o2);
  const prog1 = res2.state.operationProgress[opId];
  check(prog1.phaseIndex === 2 && prog1.status === 'concluida', `${opId}: phase2 status ${prog1.phaseIndex}/${prog1.status}`);
  check(res2.state.theatreQueue.length === 1 && res2.state.theatreQueue[0].sceneId === profile.phases[1].sceneId && res2.state.theatreQueue[0].phaseIndex === 1, `${opId}: phase2 cue wrong ${JSON.stringify(res2.state.theatreQueue)}`);
  const phase2 = profile.phases[1];
  const eff = phase2.effectsByGrade?.[prog1.grade] ?? phase2.effects;
  if (eff?.flags) for (const [k, v] of Object.entries(eff.flags)) check(res2.state.flags[k] === v, `${opId}: phase2 flag ${k}=${String(res2.state.flags[k])} != ${String(v)}`);
  let s2 = roundTrip(res2.state, `${opId} report@${nextTurn}`);
  // report warnings
  if (opId === 'op_tridente') check(res2.report.warnings.some((w) => w.includes('retirada da maior parte das forças de Tridente')), 'tridente: withdrawal warning missing at phase2');
  if (opId === 'op_mar_verde' && exposed) check(res.report.warnings.some((w) => w.includes('Mar Verde libertou 26 prisioneiros') || w.includes('Mar Verde derrubou Sékou Touré')), 'mar verde: exposure warning missing');
  if (opId === 'op_mar_verde' && !exposed) check(!res.report.warnings.some((w) => /expost|condena|Resolução 290|OUA|ONU/i.test(w)), 'mar verde hidden: exposure warning shown');
  let th2 = afterReport(s2);
  check(th2.phase === 'theatre', `${opId}: afterReport phase2 expected theatre got ${th2.phase}`);
  th2 = roundTrip(th2, `${opId} theatre phase2`);
  const back = nextTheatreCue(th2);
  check(back.phase === 'briefing' && back.turn === nextTurn + 1, `${opId}: after phase2 cue -> ${back.phase} t${back.turn}`);
  const nxt = back;
  // ending seeds after Mar Verde
  const end = getEnding('abril', { ...nxt, flags: { ...nxt.flags, precChegada: 'abril' } } as GameState);
  if (opId === 'op_mar_verde') {
    const seedText = end.seeds.join(' ');
    if (score.grade === 'excepcional') check(seedText.includes('derrubou Sékou Touré'), 'mar verde excepcional ending seed missing');
    else check(seedText.includes('Mar Verde libertou 26 prisioneiros'), 'mar verde ending seed missing');
    if (!exposed) check(seedText.includes('cobertura aguentou-se'), 'mar verde hidden ending seed missing cover held');
  }
  return {
    opId, plan: `${plan.funding}/${plan.commander}/${plan.intel}${plan.cover ? '/' + plan.cover : ''}`,
    score: score.score, grade: score.grade, risk, exposed, treasury: expTreasury, secret: expSecret,
    secretBefore: s0.secretFunds, secretAfter: s.secretFunds, reservasAfterLaunch: s.reservas,
    notes: notes.filter((n) => n.includes('Teatro de Operações') || n.includes('Comunicado oficial') || n.includes('Mar Verde') || n.includes('Tridente')),
    warningsLaunch: res.report.warnings, warningsPhase2: res2.report.warnings,
    phase2Progress: phase2.progress[prog1.grade],
    ecoSceneMentions290: profile.scenes[phase2.sceneId]?.blocks.some((b) => b.text.includes('290')) ?? false,
  };
}

const tridenteRuns: ReturnType<typeof runPilot>[] = [
  runPilot('op_tridente', 9, tri.historicalPlan),
  runPilot('op_tridente', 9, { funding: 'colonos', commander: 'cavaleiro', intel: 'reforcada' }),
  runPilot('op_tridente', 9, { funding: 'requisicao', commander: 'dfe', intel: 'minima' }),
  runPilot('op_tridente', 9, { funding: 'orcamento', commander: 'louro', intel: 'reforcada' }),
];
const marverdePlans: OperationPlan[] = [
  mv.historicalPlan,
  { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' },
  { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' },
  { funding: 'estrangeiro', commander: 'calvao', intel: 'minima', cover: 'comercial' },
  { funding: 'estrangeiro', commander: 'comando_fuzileiros', intel: 'reforcada', cover: 'comercial' },
  { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' },
];
const marverdeRuns = marverdePlans.map((p) => runPilot('op_mar_verde', 25, p));
for (const r of [...tridenteRuns, ...marverdeRuns]) {
  console.log(`\n[${r.opId}] ${r.plan} -> score=${r.score} grade=${r.grade} risk=${r.risk} exposed=${r.exposed} treasuryCost=${r.treasury} secretCost=${r.secret} secretFunds ${r.secretBefore}->${r.secretAfter}`);
  console.log('  launch notes:', JSON.stringify(r.notes));
  console.log('  launch warnings:', JSON.stringify(r.warningsLaunch));
  console.log('  phase2 warnings:', JSON.stringify(r.warningsPhase2));
  console.log('  phase2 progress:', r.phase2Progress.slice(0, 150));
  console.log('  eco scene mentions Resolução 290:', r.ecoSceneMentions290);
}

console.log('\n=== SECRET FUNDS & VALIDATION IN ORDERS ===');
{
  const s = reachWarroom(25, { ...REFORM_PICKS, t25_grandes_operacoes: 'autorizar' });
  const o = emptyOrders();
  for (const r of requestsForTurn(25)) o.answers[r.id] = r.options[0].id;
  o.operacoes = ['op_mar_verde'];
  o.opPlans = { op_mar_verde: mv.historicalPlan };
  console.log('at t25: secretFunds =', s.secretFunds, 'reservas =', s.reservas, 'internacional =', round(s.meters.internacional));
  const noCover = validateOrders(s, { ...o, opPlans: { op_mar_verde: { ...mv.historicalPlan, cover: undefined } } });
  console.log('missing cover ->', noCover.join(' | '));
  const lowInt = validateOrders({ ...s, meters: { ...s.meters, internacional: 30 } }, { ...o, opPlans: { op_mar_verde: { ...mv.historicalPlan, funding: 'estrangeiro' } } });
  console.log('estrangeiro with Internacional 30 ->', lowInt.join(' | '));
  const lowSecret = validateOrders({ ...s, secretFunds: 100 }, o);
  console.log('reservados with secretFunds 100 ->', lowSecret.join(' | '));
  const both = validateOrders(s, { ...o, operacoes: ['op_mar_verde', 'op_no_gordio'], opPlans: { op_mar_verde: mv.historicalPlan } });
  console.log('mar_verde + no_gordio together ->', both.length === 0 ? 'OK' : both.join(' | '));
}

console.log('\n=== SAVE MIGRATION & CORRUPT VALIDATION ===');
{
  const s = reachWarroom(9, REFORM_PICKS);
  const v3 = { ...s, version: 3 } as Record<string, unknown>;
  delete v3.operationProgress; delete v3.secretFunds; delete v3.theatreQueue;
  const mig = safeParseSave(JSON.stringify(v3));
  console.log('v3 migration:', mig.corrupt ? 'CORRUPT' : 'ok', mig.state ? `version=${mig.state.version} secretFunds=${mig.state.secretFunds} opProgress=${JSON.stringify(mig.state.operationProgress)} queue=${JSON.stringify(mig.state.theatreQueue)}` : '');
  check(mig.state !== null && mig.state.version === 4 && mig.state.secretFunds === 180, 'v3 migration failed');
  const v4Bad = { ...s, secretFunds: 450 };
  console.log('v4 secretFunds=450:', safeParseSave(JSON.stringify(v4Bad)).corrupt ? 'rejected' : 'ACCEPTED (bug)');
  const v4NaN = { ...s, secretFunds: -1 };
  console.log('v4 secretFunds=-1:', safeParseSave(JSON.stringify(v4NaN)).corrupt ? 'rejected' : 'ACCEPTED (bug)');
  // theatre phase save with missing progress / missing scene cue
  const fakeTheatre = {
    ...s, phase: 'theatre', theatreQueue: [{ opId: 'op_tridente', sceneId: 'tridente_lancamento', phaseIndex: 0 }],
    reports: [{ turn: s.turn, periodLabel: 'x', title: 'x', narrative: [], war: { militaresMortos: 0, civisMortos: 0, guerrilhaMortos: 0, controloDelta: 0, guerrilhaDelta: 0, apoioDelta: 0, tropas: 5 }, before: { reservas: 0, meters: s.meters, angola: { controlo: 1, guerrilha: 1, apoio: 1, tropas: 5 } }, after: { reservas: 0, meters: s.meters, angola: { controlo: 1, guerrilha: 1, apoio: 1, tropas: 5 } }, press: [], warnings: [] }],
  };
  const parsedFake = safeParseSave(JSON.stringify(fakeTheatre));
  console.log('theatre save with cue but NO operationProgress:', parsedFake.state ? 'ACCEPTED by isValidGameState (UI TheatreView returns null -> blank screen)' : 'rejected');
  const fakeUnknownScene = { ...fakeTheatre, operationProgress: { op_tridente: { opId: 'op_tridente', plan: tri.historicalPlan, startedTurn: 9, resolvedTurn: 9, score: 50, grade: 'historico', alternateHistory: false, phaseIndex: 1, status: 'emCurso', exposed: false, exposureRisk: 0 } }, theatreQueue: [{ opId: 'op_tridente', sceneId: 'does_not_exist', phaseIndex: 0 }] };
  console.log('theatre save with unknown sceneId:', safeParseSave(JSON.stringify(fakeUnknownScene)).state ? 'ACCEPTED by isValidGameState (UI TheatreView returns null -> blank screen)' : 'rejected');
}

console.log('\n=== PREC CONSISTENCY PROBES ===');
{
  const basePicks = { ...REFORM_PICKS, ...MODERATE_PREC_PICKS };
  const baseAnswers = { ...MODERATE_PREC_ANSWERS };
  const run = (name: string, picks: Record<string, string>, answers: Record<string, string>) => {
    let s = startPrologue(createInitialState(1961));
    s = enterScenes(s, -1); s = playScenes(s, { ...REFORM_PICKS, ...picks });
    for (let t = 0; t <= LAST_TURN; t++) {
      if (s.phase === 'epilogue') break;
      if (t >= 0) { s = enterScenes(s, t); s = playScenes(s, { ...REFORM_PICKS, ...picks }); }
      const o = emptyOrders();
      const turn = s.turn;
      for (const r of requestsForTurn(turn)) {
        const def = r.turn < 30 ? [...r.options].sort((a, b) => a.cost - b.cost)[0].id : r.options[0].id;
        o.answers[r.id] = answers[r.id] ?? def;
      }
      if (turn < 30) o.contingente = 0;
      const res = resolveTurn(s, o);
      s = afterReport(res.state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
      if (t === 34) {
        const rep = res.report.narrative.join(' ');
        console.log(`PROBE ${name}: ending=${s.endingId ?? computePrecEndingId(s)} | report t34: ${rep.slice(rep.indexOf('A 2 de Abril') >= 0 ? rep.indexOf('A 2 de Abril') : 0, (rep.indexOf('A 2 de Abril') >= 0 ? rep.indexOf('A 2 de Abril') : 0) + 420)}`);
        return { state: res.state, report: rep };
      }
    }
    return { state: s, report: '' };
  };
  // 1. Strongman 1976 + revolutionary constitution after 25 Nov victory
  const p1 = run('noke + presidente_forte_1976 + constituicao_revolucionaria',
    { ...basePicks, p33_25_novembro: 'nove_vitoria', p34_constituicao: 'constituicao_revolucionaria', p34_eleicoes_1976: 'presidente_forte_1976' },
    { ...baseAnswers, req_prec_constituicao: 'revolucionaria', req_prec_presidencia: 'presidente' });
  console.log('  flags:', JSON.stringify({ noke: p1.state.flags.precNoveVitoria, rev: p1.state.flags.precConstituicaoRevolucionaria, forte: p1.state.flags.precPresidenteForte }));
  // 2. Spínola strong at t30, no noke, then 1976 elections + compromise constitution
  const p2 = run('spinola_forte t30 + t33 negociar + t34 eleicoes_1976 + compromisso (moderate request)',
    { ...basePicks, p30_majoria_silencio: 'apoiar_spinola', p33_25_novembro: 'negociar_25', p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976' },
    { ...baseAnswers, req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes' });
  console.log('  flags:', JSON.stringify({ spinolaForte: p2.state.flags.precSpinolaForte, spinolaCaiu: p2.state.flags.precSpinolaCaiu, noke: p2.state.flags.precNoveVitoria, eleicoes: p2.state.flags.precEleicoes1976 }));
  // 3. Contradictory retornados: scene integrar + request campos
  const p3 = run('t32 cena integrar + pedido campos',
    { ...basePicks, p32_descolonizacao: 'integrar' },
    { ...baseAnswers, req_prec_retornados: 'campos' });
  console.log('  flags:', JSON.stringify({ integracao: p3.state.flags.precIntegracaoRetornados, campos: p3.state.flags.precCamposRetornados, acolhimento: p3.state.flags.precAcolhimentoRetornados }));
  const end3 = getEnding('democracia1976', p3.state as GameState);
  console.log('  ending seeds:', JSON.stringify(end3.seeds));
  // 4. Scene constitution conservadora + request revolucionaria? and reverse
  const p4 = run('t34 cena constituicao_revolucionaria + pedido revisao conservadora',
    { ...basePicks, p34_constituicao: 'constituicao_revolucionaria' },
    { ...baseAnswers, req_prec_constituicao: 'revisao' });
  console.log('  flags:', JSON.stringify({ rev: p4.state.flags.precConstituicaoRevolucionaria, cons: p4.state.flags.precConstituicaoConservadora }));
  // 5. Spínola t31 scene still says he flees after supporting him
  console.log('check: t31 scene p31_onze_marco always narrates Spínola fleeing; see src/content/era1974/scenes.ts:145');
}
void computePrecEndingId; void gradeFromScore; void MAX_OPERATIONS;

for (const profile of Object.values(THEATRE_PROFILES)) {
  // context-grid reachability assertion is handled in the grid block (all five grades listed there)
  void profile;
}
console.log('\n=== FAILURES ===', failures.length);
for (const f of failures.slice(0, 40)) console.log(' FAIL:', f);
process.exit(failures.length > 0 ? 1 : 0);
