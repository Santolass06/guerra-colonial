import { writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders, enterScenes,
  nextTheatreCue, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN,
} from '../../src/sim/engine';
import { requestsForTurn, REQUESTS } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { computeEndingId, reformScore, hardScore, coupRisk, computeSuccessor, interimOutcome, getEnding } from '../../src/content/era1961/endings';
import { computePrecEndingId, getPrecEnding } from '../../src/content/era1974/endings';
import { THEATRE_PROFILES } from '../../src/content/era1961/theatre';
import { scoreOperation, exposureRiskFor, isOperationExposed, opContextFromState, planTreasuryCost, planSecretCost } from '../../src/sim/theatre';
import type { GameState, Orders, OperationPlan } from '../../src/sim/types';
import { runTrace, REFORM_PICKS, HARDLINE_PICKS, HARDLINE_ANSWERS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, ARRIVAL_PICKS, legacyStartState } from './hyp-lib';

console.log('=== PROBE 1: mar_verde grade falha real engine run (duplicated contradictory warnings) ===');
{
  const baseRun = runTrace({ seed: 1961, picks: ARRIVAL_PICKS.democracia, answers: { ...HARDLINE_ANSWERS, req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' }, answerRule: 'cheapest' });
  const s25 = structuredClone(baseRun.warroomStates[25]);
  s25.theatres.guine = { ...s25.theatres.guine, controlo: 10, guerrilha: 80, apoio: 10 };
  s25.meters.internacional = 35;
  s25.secretFunds = 400;
  const plan: OperationPlan = { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' };
  const o = emptyOrders();
  for (const r of requestsForTurn(25)) o.answers[r.id] = r.options[0].id;
  o.ramos = { exercito: 0, forcaAerea: 0, fuzileiros: 100 };
  o.doutrina = { mobilidade: 0, ocupacao: 0, psicossocial: 100 };
  o.operacoes = ['op_mar_verde'];
  o.opPlans = { op_mar_verde: plan };
  const errs = validateOrders(s25, o);
  console.log('validateOrders:', errs.length ? errs.join(' | ') : 'OK');
  const profile = THEATRE_PROFILES.op_mar_verde!;
  const op = OPERATIONS.find((x) => x.id === 'op_mar_verde')!;
  const ctx = opContextFromState({ turn: s25.turn, theatres: s25.theatres, meters: s25.meters, flags: s25.flags }, o, profile.theatre);
  const sc = scoreOperation(profile, plan, ctx);
  const risk = exposureRiskFor(profile, plan);
  const exp = isOperationExposed(profile, plan, sc.grade, risk);
  console.log('score=', sc.score, 'grade=', sc.grade, 'risk=', risk, 'exposed=', exp);
  const res = resolveTurn(s25, o);
  const notes = res.report.narrative.filter((x) => /Mar Verde|Comunicado/.test(x));
  console.log('notes:', JSON.stringify(notes));
  console.log('warnings:', JSON.stringify(res.report.warnings.filter((x) => /Mar Verde/.test(x))));
  const mvWarn = res.report.warnings.filter((x) => /Mar Verde/.test(x));
  console.log('warning list has both "libertou 26 prisioneiros" and "não são libertados":', mvWarn.some((x) => x.includes('libertou 26 prisioneiros')) && mvWarn.some((x) => x.includes('não são libertados')));
}

console.log('\n=== PROBE 2: alt_colonos_levantados "ceder" suspends autonomy? (dead flag autonomiaSuspensa) ===');
{
  function runColonos(choice: string) {
    const picks = { ...REFORM_PICKS, ...MODERATE_PREC_PICKS, alt_colonos_levantados: choice };
    const r = runTrace({ seed: 1961, picks, answers: { req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' }, answerRule: 'first' });
    return r;
  }
  for (const choice of ['ceder', 'firme', 'negociar']) {
    const r = runColonos(choice);
    const f = r.state.flags;
    const fired = r.altSeen.includes('alt_colonos_levantados');
    console.log(`choice=${choice}: alt fired=${fired} altSeen=[${r.altSeen.join(',')}] ending=${r.state.endingId} arrival=${String(f.precChegada)} reform=${reformScore(r.state)} hard=${hardScore(r.state)} | autonomiaAceite=${String(f.autonomiaAceite)} autonomiaSuspensa=${String(f.autonomiaSuspensa)} otherAlt=${String(f.altColonosCeder ?? f.altColonosFirme ?? f.altColonosNegociar)}`);
  }
}

console.log('\n=== PROBE 3: successor vs 1974 arrival (Nogueira advice + Deslandes 1968) ===');
{
  const basePicks = { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, t23_cadeira_vazia: 'nogueira' };
  const r = runTrace({ seed: 1961, picks: basePicks, answers: { ...MODERATE_PREC_ANSWERS, req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' }, answerRule: 'cheapest' });
  console.log('Nogueira advice: successor1968=', String(r.state.flags.sucessor1968), 'arrival=', String(r.state.flags.precChegada), 'ending=', r.state.endingId);
  const rep27 = r.state.reports[27]?.narrative?.find((x) => x.includes('Caetano')) ?? null;
  console.log('t27 report paragraph mentions Caetano:', rep27);
  // Search combinations of hardline overrides on top of REFORM picks yielding successor Deslandes and arrival democracia.
  const hardOpts: [string, string][] = [
    ['t0_cassanje', 'esmagar'], ['t0_marco', 'esperar'], ['t0_abrilada', 'purga'], ['t1_chegada', 'defender'],
    ['t1_onu', 'rejeitar'], ['t2_goa', 'resistir'], ['t2_balanco', 'censura'], ['t3_estudantes', 'reprimir'], ['t3_reformas', 'travar'], ['t5_moreira', 'demitir'],
  ];
  let found: any = null;
  for (let mask = 0; mask < (1 << hardOpts.length) && !found; mask++) {
    const picks: Record<string, string> = { ...REFORM_PICKS, ...MODERATE_PREC_PICKS };
    let bitCount = 0;
    hardOpts.forEach(([id, val], i) => { if (mask & (1 << i)) { picks[id] = val; bitCount++; } });
    if (bitCount < 2 || bitCount > 6) continue;
    // Run to start of turn 24, then continue to 30 using our trace by stopping at 24 and 30 is not possible in one call; run full and inspect flags at turn 24 via a custom loop.
    // Use runTrace but stopAtStartTurn is single; instead simulate with full trace? runTrace does not expose turn24 flags. We'll run full and check final sucessor flag/arrival after completing t24-29.
    try {
      const tr = runTrace({ seed: 1961, picks, answers: { req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' }, answerRule: 'cheapest' });
      if (tr.state.flags.sucessor1968 === 'deslandes' && tr.state.flags.precChegada === 'democracia') {
        found = { mask, overrides: hardOpts.filter((_, i) => mask & (1 << i)), successor: tr.state.flags.sucessor1968, arrival: tr.state.flags.precChegada, ending: tr.state.endingId, risk: coupRisk(tr.state), reform: reformScore(tr.state), hard: hardScore(tr.state), alt: tr.altSeen };
      }
    } catch { /* invalid combo due operation requirements or similar */ }
  }
  console.log('Deslandes 1968 -> democracia 1974 search:', found ? JSON.stringify(found) : 'not found in 1024 combos');
  if (found) {
    const tr = runTrace({ seed: 1961, picks: { ...REFORM_PICKS, ...MODERATE_PREC_PICKS, ...Object.fromEntries(found.overrides) }, answers: { req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' }, answerRule: 'cheapest' });
    console.log('  verify: successor=', String(tr.state.flags.sucessor1968), 'arrival=', String(tr.state.flags.precChegada), 'ending=', tr.state.endingId, 'interim at t23? risk final=', coupRisk(tr.state));
  }
}

console.log('\n=== PROBE 4: unreachable PREC branch / static dead-branch conditions ===');
{
  const { PREC_REQUESTS } = await import('../../src/content/era1974/requests');
  const reqNorte = PREC_REQUESTS.find((r) => r.id === 'req_prec_norte')!;
  console.log('prec_repressao + prec_protecao igreja: flags from req_prec_norte =', reqNorte.options.map((o) => `${o.id}:${Object.keys(o.effects?.flags ?? {}).join('+')}`).join(' | '));
  // all writers of these two flags outside this request?
  const flags = ['precProtecaoIgreja', 'precRepressaoNorte', 'precTutelaMilitar'];
  for (const flag of flags) {
    const src = await import('node:fs');
    const files = ['src/content/era1961/scenes.ts', 'src/content/era1961/altEvents.ts', 'src/content/era1974/scenes.ts', 'src/content/era1974/requests.ts', 'src/content/era1974/altEvents.ts', 'src/sim/engine.ts'];
    const hits: string[] = [];
    for (const file of files) {
      const txt = src.readFileSync(file, 'utf8');
      if (txt.includes(flag)) {
        // count occurrences in writer contexts
        const lines = txt.split('\n');
        lines.forEach((line, i) => { if (line.includes(flag) && /flags\s*:|prec[A-Z]/.test(line)) hits.push(`${file}:${i + 1}`); });
      }
    }
    console.log(`${flag} occurrences (writer-ish): ${hits.length ? hits.join(', ').slice(0, 240) : 'none'}`);
  }
}

console.log('\n=== PROBE 5: economy / request cost / funding dominance numbers ===');
{
  let totalMax = 0; let totalMin = 0; let totalCheapest = 0; let totalFirst = 0; let totalRefuse = 0;
  const byTurn: string[] = [];
  for (let t = 0; t <= LAST_TURN; t++) {
    const rs = requestsForTurn(t);
    let mx = 0; let mn = 0; let cheapest = 0; let first = 0; let refuse = 0;
    for (const r of rs) {
      const costs = r.options.map((o) => o.cost);
      mx += Math.max(...costs); mn += Math.min(...costs);
      cheapest += [...r.options].sort((a, b) => a.cost - b.cost)[0].cost;
      first += r.options[0].cost;
      const refuseOpt = r.options.find((o) => ['nao', 'recusar', 'negar', 'excluir', 'travar', 'dissolver', 'reter', 'rigor', 'rejeitar', 'reprovar'].includes(o.id)) ?? r.options[r.options.length - 1];
      refuse += refuseOpt.cost;
    }
    totalMax += mx; totalMin += mn; totalCheapest += cheapest; totalFirst += first; totalRefuse += refuse;
    if (mx > 0 || mn > 100) byTurn.push(`t${t}:max=${mx},min=${mn}`);
  }
  console.log({ totalMax, totalMin, totalCheapest, totalFirst, totalRefuse, baseIncomeLegacy30: 600 * 30, withITtax14turns: 600 * 30 + 120 * 14, startReserves: 2600, maxContingentTotal: 30 * 30, contingentRemainingBy1974: 900 });
  console.log('turns with positive request cost:', byTurn.join(' ; '));
  // secret funds cap timing with zero/one Mar Verde
  const s0 = createInitialState(1961);
  let secret = s0.secretFunds; let capTurn = -1; const vals: number[] = [secret];
  for (let t = 0; t < 29; t++) { secret = Math.min(400, secret + 35); vals.push(secret); if (secret >= 400 && capTurn < 0) capTurn = t; }
  console.log('secretFunds path from 180 (+35/clamp400):', vals.slice(0, 12).join(','), '... reaches 400 after turn', capTurn, 'value at t25=', vals[25]);
  // income vs spending on strategy examples from legacy output not repeated here.
}

console.log('\n=== PROBE 6: epilogue seed contradictions for PREC endings (dynamic seeds/flags) ===');
{
  const s = legacyStartState('democracia', 30);
  const state: GameState = {
    ...s,
    turn: 34,
    endingId: 'ordem-conservadora',
    flags: {
      ...s.flags,
      precChegada: 'democracia',
      precPcpNoGoverno: true,
      precIntegracaoRetornados: true,
      precCoroaAceita: true,
      precConstituicaoConservadora: true,
      precEleicoes1976: true,
      marVerdeFeito: true,
      noGordioFeito: true,
      maroscaFeita: true,
      sucessor1968: 'moreira',
    },
  };
  const ep = getPrecEnding('ordem-conservadora', state);
  console.log('PREC ordem-conservadora epilogue dynamic seeds:', JSON.stringify(ep.seeds.slice(3)));
  console.log('legacy abril extras for same state:', JSON.stringify(getEnding('abril', state).seeds.slice(3)));
}
