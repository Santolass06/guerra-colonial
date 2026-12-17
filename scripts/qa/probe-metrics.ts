import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, startPrologue, validateOrders, LAST_TURN,
} from '../../src/sim/engine';
import type { GameState, OperationPlan, Orders } from '../../src/sim/types';
import { requestsForTurn, REQUESTS } from '../../src/content/era1961/requests';
import { PREC_REQUESTS } from '../../src/content/era1974/requests';
import { OPERATIONS, operationBlockedReason } from '../../src/content/era1961/operations';
import { THEATRE_PROFILES } from '../../src/content/era1961/theatre';
import { OP_GRADES, scoreOperation, type OpContext } from '../../src/sim/theatre';
import { runProfile } from './engine-runner';
import { arrivalProfile, MODERATE_PREC_ANSWERS, MODERATE_PREC_PICKS, REFORM_PICKS } from './profiles';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_SCENES } from '../../src/content/era1974/scenes';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { EN_BRIEFINGS } from '../../src/content/era1961/en';
import { TURN_INFO } from '../../src/content/era1961/briefings';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { computeEndingId } from '../../src/content/era1961/endings';
import { mulberry32 } from '../../src/sim/rng';

console.log('=== DETERMINISM ===');
{
  const a = runProfile(arrivalProfile('democracia', 'prec-moderado'));
  const b = runProfile(arrivalProfile('democracia', 'prec-moderado'));
  console.log('runProfile twice identical:', JSON.stringify(a.state) === JSON.stringify(b.state), '| ending', a.ending);
  const s = startPrologue(createInitialState(1961)); const e = enterScenes(s, -1);
  const o = emptyOrders(); for (const r of requestsForTurn(0)) o.answers[r.id] = r.options[0].id; o.contingente = 15;
  const wrm = enterScenes(e, 0);
  const sc = currentScene(wrm)!;
  const chosen = chooseOption(wrm, sc.choices[0].id);
  const r1 = resolveTurn(wrm, o); const r2 = resolveTurn(wrm, o);
  console.log('resolveTurn pure (same state+orders => identical report/state):', JSON.stringify(r1.state) === JSON.stringify(r2.state), JSON.stringify(r1.report) === JSON.stringify(r2.report));
  console.log('chooseOption records history:', chosen.history.length === 1 ? 'ok' : 'missing');
  const rng = mulberry32(42); const seq1 = [rng(), rng(), rng()]; const rng2 = mulberry32(42); const seq2 = [rng2(), rng2(), rng2()];
  console.log('mulberry32 deterministic:', JSON.stringify(seq1) === JSON.stringify(seq2));
}

console.log('\n=== THEATRE GRADE THRESHOLD BY DOCTRINE FIT (baseline plan extremes, other context = reference) ===');
{
  const ctxFor = (fit: number): OpContext => ({ turn: 0, controlo: 0, guerrilha: 0, apoio: 0, internacional: 0, fit, flags: {} });
  for (const profile of Object.values(THEATRE_PROFILES)) {
    const plans: OperationPlan[] = [];
    for (const funding of profile.fundingAllowed) for (const c of profile.commanders) for (const intel of ['minima', 'normal', 'reforcada'] as const) {
      const covers = profile.secrecy === 'secreta' ? (profile.exposure?.coverOptions ?? []).map((x) => x.id) : [undefined];
      for (const cover of covers) plans.push({ funding, commander: c.id, intel, ...(cover ? { cover } : {}) });
    }
    const ref = { ...ctxFor(profile.reference.fit), turn: profile.baselineTurn, controlo: profile.reference.controlo, guerrilha: profile.reference.guerrilha, apoio: profile.reference.apoio, internacional: profile.reference.internacional };
    const gradesAtRef = new Set<string>();
    for (const p of plans) gradesAtRef.add(scoreOperation(profile, p, ref).grade);
    let exMinFit: number | null = null; let failMaxFit: number | null = null;
    for (let fit = 0.05; fit <= 1.6501; fit += 0.01) {
      const ctx = { ...ref, fit };
      const grades = new Set(plans.map((p) => scoreOperation(profile, p, ctx).grade));
      if (grades.has('excepcional') && exMinFit === null) exMinFit = Math.round(fit * 100) / 100;
      if (grades.has('falha')) failMaxFit = Math.round(fit * 100) / 100;
    }
    console.log(`${profile.opId}: grades at reference context (fit ${profile.reference.fit}) = [${[...gradesAtRef].join(', ')}] | excepcional first reachable at fit=${exMinFit} | falha reachable for fit<=${failMaxFit}`);
  }
}

console.log('\n=== PREC TUTELA & OTHER ENDING PROBES ===');
{
  const basePicks = { ...REFORM_PICKS, ...MODERATE_PREC_PICKS };
  const run = (name: string, overPicks: Record<string, string>, overAnswers: Record<string, string>) => {
    let s = startPrologue(createInitialState(1961));
    s = enterScenes(s, -1);
    let lastReport = '';
    for (let t = -1; t <= LAST_TURN; t++) {
      if (s.phase === 'epilogue') break;
      if (t >= 0) { s = enterScenes(s, t); }
      let g = 0;
      while (s.phase === 'scene') {
        const sc = currentScene(s)!;
        const want = overPicks[sc.id] ?? basePicks[sc.id];
        const pick = sc.choices.find((c) => c.id === want)?.id ?? sc.choices[0].id;
        s = chooseOption(s, pick); s = advanceScene(s);
        if (++g > 60) throw new Error('loop');
      }
      if (t >= 0) {
        const o = emptyOrders();
        for (const r of requestsForTurn(s.turn)) o.answers[r.id] = overAnswers[r.id] ?? MODERATE_PREC_ANSWERS[r.id] ?? [...r.options].sort((a, b) => a.cost - b.cost)[0].id;
        if (s.turn < 30) o.contingente = 0;
        const res = resolveTurn(s, o);
        lastReport = res.report.narrative.join(' ');
        s = afterReport(res.state);
        while (s.phase === 'theatre') s = nextTheatreCue(s);
      }
    }
    console.log(`${name}: ending=${s.endingId} | flags tutela=${String(s.flags.precTutelaMilitar)} forte=${String(s.flags.precPresidenteForte)} noke=${String(s.flags.precNoveVitoria)} | t34 report tail="${lastReport.slice(-260)}"`);
    return s;
  };
  run('tutela militar (scene+request) after moderate path', { p34_eleicoes_1976: 'tutela_militar' }, { req_prec_presidencia: 'tutela' });
  run('presidente forte (scene+request) NO noke', { p33_25_novembro: 'negociar_25', p34_eleicoes_1976: 'presidente_forte_1976' }, { req_prec_presidencia: 'presidente' });
  run('tutela militar (scene+request) NO noke', { p33_25_novembro: 'negociar_25', p34_eleicoes_1976: 'tutela_militar' }, { req_prec_presidencia: 'tutela' });
  run('constituicao conservadora request only (scene compromise)', {}, { req_prec_constituicao: 'revisao' });
  run('constituicao revolucionaria request only (scene compromise, comunistas low)', {}, { req_prec_constituicao: 'revolucionaria' });
}

console.log('\n=== FLAG OVERLAP BETWEEN PREC SCENES AND PREC REQUESTS (same period) ===');
{
  const sceneFlagsByTurn: Record<number, { scene: string; choice: string; flags: string[] }[]> = {};
  for (const sc of [...PREC_SCENES, ...PREC_ALT_SCENES]) {
    for (const c of sc.choices) {
      const f = Object.keys(c.effects?.flags ?? {});
      if (f.length) (sceneFlagsByTurn[sc.turn] ??= []).push({ scene: sc.id, choice: c.id, flags: f });
    }
  }
  const reqFlagsByTurn: Record<number, { req: string; opt: string; flags: string[] }[]> = {};
  for (const r of PREC_REQUESTS) for (const o of r.options) {
    const f = Object.keys(o.effects?.flags ?? {});
    if (f.length) (reqFlagsByTurn[r.turn] ??= []).push({ req: r.id, opt: o.id, flags: f });
  }
  for (let t = 30; t <= 34; t++) {
    const overlaps: string[] = [];
    for (const sc of sceneFlagsByTurn[t] ?? []) for (const rq of reqFlagsByTurn[t] ?? []) {
      const shared = sc.flags.filter((f) => rq.flags.includes(f));
      if (shared.length) overlaps.push(`${sc.scene}:${sc.choice} ∩ ${rq.req}:${rq.opt} = [${shared.join(',')}]`);
    }
    console.log(`turn ${t}: ${(sceneFlagsByTurn[t] ?? []).length} flagged scene choices, ${(reqFlagsByTurn[t] ?? []).length} flagged request options, ${overlaps.length} overlapping scene/request choice pairs`);
    for (const o of overlaps.slice(0, 14)) console.log('   ', o);
  }
}

console.log('\n=== PREC RESERVES EFFECTS IN REQUESTS/SCENES ===');
for (const r of PREC_REQUESTS) for (const o of r.options) {
  if (o.effects?.reservas || o.consequence?.effects?.reservas) console.log(`  request ${r.id}/${o.id}: reservas=${o.effects?.reservas ?? 0} consequence=${o.consequence?.effects?.reservas ?? 0} cost=${o.cost}`);
}
for (const sc of PREC_SCENES) for (const c of sc.choices) if (c.effects?.reservas) console.log(`  scene ${sc.id}/${c.id}: reservas=${c.effects.reservas}`);

console.log('\n=== COST AGGREGATES (LEGACY) ===');
{
  let maxReq = 0; let maxReqFirst = 0; let reqCount = 0; let optCount = 0;
  for (let t = 0; t < 30; t++) for (const r of requestsForTurn(t)) {
    reqCount++; optCount += r.options.length;
    maxReq += Math.max(...r.options.map((o) => o.cost));
    maxReqFirst += r.options[0].cost;
  }
  console.log(`legacy requests: count=${reqCount} options=${optCount} maxCostTotal=${maxReq} firstOptionTotal=${maxReqFirst} baseIncome30=${600 * 30} incomeWithIT=${600 * 30 + 120 * 14}`);
  console.log('operations cost sum (single launch each):', OPERATIONS.reduce((a, o) => a + o.cost, 0), '| count', OPERATIONS.length);
  console.log('PREC requests:', PREC_REQUESTS.length, 'options:', PREC_REQUESTS.reduce((a, r) => a + r.options.length, 0), '| total declared cost:', PREC_REQUESTS.reduce((a, r) => a + r.options.reduce((x, o) => x + o.cost, 0), 0));
  console.log('all requests:', REQUESTS.length, 'options:', REQUESTS.reduce((a, r) => a + r.options.length, 0), '| scripted scenes:', SCENES.length + PREC_SCENES.length, '| alt scenes:', ALT_SCENES.length + PREC_ALT_SCENES.length, '| EN_SCENES:', Object.keys(EN_BRIEFINGS).length ? 'n/a' : '');
}

console.log('\n=== WORD COUNTS (PT narrative) ===');
{
  const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
  let sceneWords = 0; for (const sc of SCENES) { for (const b of sc.blocks) sceneWords += wc(b.text); for (const c of sc.choices) sceneWords += wc(c.label) + wc(c.outcome); }
  let precSceneWords = 0; for (const sc of PREC_SCENES) { for (const b of sc.blocks) precSceneWords += wc(b.text); for (const c of sc.choices) precSceneWords += wc(c.label) + wc(c.outcome); }
  let altWords = 0; for (const sc of [...ALT_SCENES, ...PREC_ALT_SCENES]) { for (const b of sc.blocks) altWords += wc(b.text); for (const c of sc.choices) altWords += wc(c.label) + wc(c.outcome); }
  let reqWords = 0; for (const r of REQUESTS) { reqWords += wc(r.title) + wc(r.summary) + r.letter.reduce((a, p) => a + wc(p), 0); for (const o of r.options) reqWords += wc(o.label); }
  let briefWords = 0; for (const b of Object.values(EN_BRIEFINGS)) void b;
  console.log(`scenes1961=${SCENES.length} (~${sceneWords} words), precScenes=${PREC_SCENES.length} (~${precSceneWords} words), alt=${ALT_SCENES.length + PREC_ALT_SCENES.length} (~${altWords} words), requests=${REQUESTS.length} (~${reqWords} words), briefings=35`);
  console.log('scenes per legacy turn (t0..t29):', Array.from({ length: 30 }, (_, t) => SCENES.filter((s) => s.turn === t).length).join(','));
  console.log('scenes per PREC turn (t30..t34):', Array.from({ length: 5 }, (_, i) => PREC_SCENES.filter((s) => s.turn === 30 + i).length).join(','));
  console.log('requests per turn:', Array.from({ length: 35 }, (_, t) => requestsForTurn(t).length).join(','));
  console.log('TURN_INFO chapters:', TURN_INFO.length);
}
void validateOrders; void operationBlockedReason; void computePrecEndingId; void computeEndingId; void OP_GRADES;
