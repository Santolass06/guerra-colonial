import { mkdirSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, currentScene, emptyOrders, enterScenes, nextTheatreCue,
  resolveTurn, scenesForTurn, validateOrders, PREC_START_TURN, LAST_TURN,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { computeEndingId } from '../../src/content/era1961/endings';
import { isValidGameState } from '../../src/sim/persist';
import { mulberry32 } from '../../src/sim/rng';
import type { GameState, Orders, OperationPlan } from '../../src/sim/types';
import {
  runTrace, legacyStartState, runPrecFrom, REFORM_PICKS, HARDLINE_PICKS, HARDLINE_ANSWERS,
  MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, ARRIVAL_PICKS,
} from './hyp-lib';

const OUT = '/tmp/opencode/hyp-saves';
mkdirSync(OUT, { recursive: true });
function save(name: string, state: GameState, expect?: { phase?: string; turn?: number; ending?: string }) {
  if (!isValidGameState(state)) throw new Error(`${name}: invalid state (phase=${state.phase}, turn=${state.turn})`);
  if (expect?.phase && state.phase !== expect.phase) throw new Error(`${name}: phase ${state.phase} != ${expect.phase}`);
  if (expect?.turn !== undefined && state.turn !== expect.turn) throw new Error(`${name}: turn ${state.turn} != ${expect.turn}`);
  if (expect?.ending && state.endingId !== expect.ending) throw new Error(`${name}: ending ${state.endingId} != ${expect.ending}`);
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(state));
  console.log(`saved ${name}: phase=${state.phase} turn=${state.turn} ending=${state.endingId} flags=${Object.keys(state.flags).length}`);
}
const mandate = { req_estudantes: 'sim', req_escola: 'sim', req_professores: 'sim' };
const precAnswers = { ...MODERATE_PREC_ANSWERS, ...mandate };
const reformPicks = { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS };

function fullRun(picks: Record<string, string>, answers: Record<string, string>, rule: 'cheapest' | 'first' = 'cheapest') {
  const r = runTrace({ seed: 1961, picks, answers, answerRule: rule });
  return r;
}

// ---------- 1. All 7 final ending saves ----------
const ENDING_SAVES: { name: string; picks: Record<string, string>; answers: Record<string, string>; rule?: 'cheapest' | 'first'; expected: string }[] = [
  { name: 'ending_punho', picks: HARDLINE_PICKS, answers: HARDLINE_ANSWERS, expected: 'punho' },
  { name: 'ending_junta', picks: { ...HARDLINE_PICKS, t0_abrilada: 'purga', t3_estudantes: 'reprimir' }, answers: HARDLINE_ANSWERS, expected: 'junta' },
  { name: 'ending_democracia1976', picks: reformPicks, answers: precAnswers, expected: 'democracia1976' },
  {
    name: 'ending_presidencialismo_spinolista',
    picks: { ...reformPicks, p34_eleicoes_1976: 'presidente_forte_1976' },
    answers: { ...precAnswers, req_prec_presidencia: 'presidente' }, expected: 'presidencialismo-spinolista',
  },
  {
    name: 'ending_ordem_conservadora',
    picks: { ...reformPicks, p34_constituicao: 'constituicao_revisao' },
    answers: { ...precAnswers, req_prec_constituicao: 'revisao' }, expected: 'ordem-conservadora',
  },
  {
    name: 'ending_republica_popular',
    picks: { ...reformPicks, p33_25_novembro: 'apoiar_radicais', p34_constituicao: 'constituicao_revolucionaria' },
    answers: { ...precAnswers, req_prec_constituicao: 'revolucionaria' }, expected: 'republica-popular',
  },
  {
    name: 'ending_guerra_civil',
    picks: { ...reformPicks, prec_ordem_conservadora: 'ordem_restaurada', p33_verao_quente: 'mobilizar_esquerda' },
    answers: { ...precAnswers, ...HARDLINE_ANSWERS, req_prec_verao: 'mobilizar' }, expected: 'guerra-civil',
  },
];
for (const spec of ENDING_SAVES) {
  const r = fullRun(spec.picks, spec.answers, spec.rule ?? 'cheapest');
  if (r.state.endingId !== spec.expected) throw new Error(`${spec.name}: expected ${spec.expected}, got ${r.state.endingId} (phase ${r.state.phase}, arrival ${String(r.state.flags.precChegada)})`);
  save(spec.name, r.state, { phase: 'epilogue', ending: spec.expected });
}

// ---------- 2. Arrival report-29 saves ----------
for (const arrival of ['abril', 'acordo', 'democracia'] as const) {
  const picks = { ...ARRIVAL_PICKS[arrival], ...MODERATE_PREC_PICKS };
  const r = runTrace({ seed: 1961, picks, answers: precAnswers, answerRule: 'cheapest', stopAtReportTurn: 29 });
  if (r.state.phase !== 'report' || r.state.turn !== 29) throw new Error(`report29_${arrival}: bad phase ${r.state.phase}/${r.state.turn}`);
  const arr = computeEndingId(r.state);
  if (arr !== arrival) throw new Error(`report29_${arrival}: computeEndingId=${arr}`);
  save(`report29_${arrival}`, r.state, { phase: 'report', turn: 29 });
}
for (const [label, picks, answers] of [
  ['punho', HARDLINE_PICKS, HARDLINE_ANSWERS],
  ['junta', { ...HARDLINE_PICKS, t0_abrilada: 'purga', t3_estudantes: 'reprimir' }, HARDLINE_ANSWERS],
] as [string, Record<string, string>, Record<string, string>][]) {
  const r = runTrace({ seed: 1961, picks, answers, answerRule: 'cheapest', stopAtReportTurn: 29 });
  if (r.state.phase !== 'report' || r.state.turn !== 29) throw new Error(`report29_${label}: bad phase`);
  save(`report29_${label}`, r.state, { phase: 'report', turn: 29 });
}

// ---------- 3. Critical contradiction report saves ----------
const s30 = legacyStartState('democracia', 30);

// 3a. tutela militar -> ending democracia1976
{
  const picks = { ...MODERATE_PREC_PICKS, p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'tutela_militar' };
  const answers = { ...MODERATE_PREC_ANSWERS, req_prec_constituicao: 'compromisso', req_prec_presidencia: 'tutela' };
  const r = runPrecFrom(s30, picks, answers, 30);
  const rep = r.reportStates[34]!;
  const ep = afterReport(rep);
  console.log('crit_tutela ending=', ep.endingId, 'flags tutela=', rep.flags.precTutelaMilitar, 'report has tutela=', rep.reports[rep.reports.length - 1].narrative.join(' ').includes('tutela'));
  save('crit_report34_tutela', rep, { phase: 'report', turn: 34 });
  save('crit_epilogue_tutela', ep, { phase: 'epilogue', ending: 'democracia1976' });
}

// 3b. duplicate t34 conflict: scene compromise + request conservative revision -> ending ordem-conservadora, report says compromise
{
  const picks = { ...MODERATE_PREC_PICKS, p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976' };
  const answers = { ...MODERATE_PREC_ANSWERS, req_prec_constituicao: 'revisao', req_prec_presidencia: 'eleicoes' };
  const r = runPrecFrom(s30, picks, answers, 30);
  const rep = r.reportStates[34]!;
  const ep = afterReport(rep);
  console.log('crit_conflict ending=', ep.endingId, 'flags comp/cons=', rep.flags.precConstituicaoCompromisso, rep.flags.precConstituicaoConservadora, 'report has compromisso=', rep.reports[rep.reports.length - 1].narrative.join(' ').includes('texto de compromisso'));
  if (ep.endingId !== 'ordem-conservadora') throw new Error('crit_conflict expected ordem-conservadora');
  save('crit_report34_conflict_compromisso_revisao', rep, { phase: 'report', turn: 34 });
  save('crit_epilogue_conflict_compromisso_revisao', ep, { phase: 'epilogue', ending: 'ordem-conservadora' });
}

// 3c. poder popular + moderate t34 -> report says 1976 free elections/PS won, ending republica-popular
{
  const picks = {
    ...MODERATE_PREC_PICKS,
    p30_junta: 'governo_amplo', p31_onze_marco: 'nacionalizar', p31_pacto_eleicoes: 'pacto_eleicoes',
    prec_republica_popular: 'poder_popular', p33_25_novembro: 'nove_vitoria', p33_verao_quente: 'defender_legalidade',
    p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976',
    p30_majoria_silencio: 'compromisso_belém', p32_constituinte: 'respeitar_urnas', p32_descolonizacao: 'integrar',
    prec_restauracao: 'republica_legal', prec_ordem_conservadora: 'pacto_norte_alt', prec_guerra_civil: 'unidade_nacional',
  };
  const answers = {
    ...MODERATE_PREC_ANSWERS,
    req_prec_pcp: 'incluir', req_prec_descolonizacao: 'negociar', req_prec_seguranca: 'limitar', req_prec_economia: 'aprofundar',
    req_prec_resultados: 'governar_ps', req_prec_retornados: 'acolher', req_prec_verao: 'legalidade', req_prec_norte: 'pacto_norte',
    req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes',
  };
  const r = runPrecFrom(s30, picks, answers, 30);
  const rep = r.reportStates[34]!;
  const ep = afterReport(rep);
  console.log('crit_poder_popular ending=', ep.endingId, 'poderPopular=', rep.flags.precPoderPopular, 'eleicoes=', rep.flags.precEleicoes1976);
  if (ep.endingId !== 'republica-popular') throw new Error('crit_poder_popular expected republica-popular');
  save('crit_report34_poder_popular', rep, { phase: 'report', turn: 34 });
  save('crit_epilogue_poder_popular', ep, { phase: 'epilogue', ending: 'republica-popular' });
}

// 3d. clean guerra-civil alt contexts (autogestao -> democracia1976, unidade -> guerra-civil)
function findPre34(predicate: (pre34: GameState) => boolean, label: string, maxSeeds = 30000) {
  const sceneChoices: Record<string, string[]> = {
    p30_junta: ['governo_amplo', 'governo_moderado', 'governo_militar'],
    p30_majoria_silencio: ['apoiar_spinola', 'defender_mfa', 'compromisso_belém'],
    p31_onze_marco: ['nacionalizar', 'moderar_11_marco', 'militarizar_11_marco'],
    p31_pacto_eleicoes: ['pacto_eleicoes', 'eleicoes_sem_pacto', 'adiar_eleicoes'],
    p32_constituinte: ['respeitar_urnas', 'partilhar_poder', 'aprofundar_revolucao'],
    p32_descolonizacao: ['integrar', 'aquartelar', 'abandonar'],
    p33_verao_quente: ['defender_legalidade', 'estado_sitio', 'mobilizar_esquerda'],
    p33_25_novembro: ['nove_vitoria', 'negociar_25', 'apoiar_radicais'],
  };
  const answerChoices: Record<string, string[]> = {
    req_prec_pcp: ['incluir', 'excluir', 'tolerar'], req_prec_descolonizacao: ['negociar', 'referendo', 'reter'],
    req_prec_seguranca: ['apoiar', 'limitar', 'dissolver'], req_prec_economia: ['aprofundar', 'moderar', 'travar'],
    req_prec_resultados: ['governar_ps', 'partilhar', 'frente_popular'], req_prec_retornados: ['acolher', 'campos', 'negar'],
    req_prec_verao: ['legalidade', 'emergencia', 'mobilizar'], req_prec_norte: ['proteger_igreja', 'pacto_norte', 'reprimir_norte'],
  };
  const altScenes: Record<string, string[]> = {
    prec_restauracao: ['restauracao', 'presidencia_forte', 'republica_legal'],
    prec_ordem_conservadora: ['ordem_restaurada', 'legalidade_norte', 'pacto_norte_alt'],
    prec_republica_popular: ['poder_popular', 'conter_radicais', 'acordo_trabalhadores'],
    prec_guerra_civil: ['unidade_nacional', 'lei_marcial', 'autogestao'],
  };
  for (let seed = 1; seed <= maxSeeds; seed++) {
    const rng = mulberry32(seed * 2654435761 + 12345);
    const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];
    const picks: Record<string, string> = { ...MODERATE_PREC_PICKS };
    for (const [k, arr] of Object.entries(sceneChoices)) picks[k] = pick(arr);
    for (const [k, arr] of Object.entries(altScenes)) picks[k] = pick(arr);
    const answers: Record<string, string> = { ...MODERATE_PREC_ANSWERS };
    for (const [k, arr] of Object.entries(answerChoices)) answers[k] = pick(arr);
    const r = runPrecFrom(s30, picks, answers, 30);
    const pre34 = r.startStates[34];
    if (pre34 && predicate(pre34)) {
      console.log(`${label}: found seed=${seed} queuedAt34=${scenesForTurn(pre34, 34).map((x) => x.id).join(',')}`);
      return pre34;
    }
  }
  throw new Error(`${label}: not found`);
}
function t34ReportState(pre34: GameState, picksExtra: Record<string, string>, answersExtra: Record<string, string>) {
  let s = enterScenes(pre34, 34);
  const picks: Record<string, string> = { ...MODERATE_PREC_PICKS, p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976', ...picksExtra };
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const want = picks[sc.id];
    const pick = want && ids.includes(want) ? want : ids[0];
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 20) throw new Error('t34 loop');
  }
  const o = emptyOrders();
  const answers = { req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes', ...answersExtra };
  for (const [k, v] of Object.entries(answers)) o.answers[k] = v;
  const res = resolveTurn(s, o);
  return res.state;
}
{
  const preAuto = findPre34((pre34) => {
    const f = pre34.flags;
    return scenesForTurn(pre34, 34).some((x) => x.id === 'prec_guerra_civil') && !pre34.playedScenes.includes('prec_guerra_civil') && f.precNoveVitoria === true && !f.precCoroaAceita && !f.precPresidenteForte && !f.precOrdemRestaurada && !f.precApoioNorte && !f.precRadicaisVitoria && !f.precPoderPopular && !f.precLeiMarcial && !f.precUnidadeNacional && !f.precAutogestao && !f.precConstituicaoConservadora && !f.precConstituicaoRevolucionaria;
  }, 'cleanNoke');
  const repAuto = t34ReportState(preAuto, { prec_guerra_civil: 'autogestao' }, {});
  const epAuto = afterReport(repAuto);
  console.log('crit_autogestao ending=', epAuto.endingId, 'autogestao=', repAuto.flags.precAutogestao, 'noke=', repAuto.flags.precNoveVitoria);
  if (epAuto.endingId !== 'democracia1976') throw new Error('crit_autogestao expected democracia1976');
  save('crit_report34_autogestao', repAuto, { phase: 'report', turn: 34 });
  save('crit_epilogue_autogestao', epAuto, { phase: 'epilogue', ending: 'democracia1976' });

  const preUnid = findPre34((pre34) => {
    const f = pre34.flags;
    return scenesForTurn(pre34, 34).some((x) => x.id === 'prec_guerra_civil') && !pre34.playedScenes.includes('prec_guerra_civil') && f.precOrdemRestaurada === true && f.precMobilizacaoEsquerda === true && !f.precCoroaAceita && !f.precPresidenteForte && !f.precRadicaisVitoria && !f.precPoderPopular && !f.precLeiMarcial;
  }, 'cleanUnidade');
  const repUnid = t34ReportState(preUnid, { prec_guerra_civil: 'unidade_nacional' }, {});
  const epUnid = afterReport(repUnid);
  console.log('crit_unidade ending=', epUnid.endingId, 'unidade=', repUnid.flags.precUnidadeNacional, 'ordemRest=', repUnid.flags.precOrdemRestaurada, 'mobiliz=', repUnid.flags.precMobilizacaoEsquerda);
  if (epUnid.endingId !== 'guerra-civil') throw new Error('crit_unidade expected guerra-civil');
  save('crit_report34_unidade', repUnid, { phase: 'report', turn: 34 });
  save('crit_epilogue_unidade', epUnid, { phase: 'epilogue', ending: 'guerra-civil' });
}

// 3e. eleições adiadas at t31 -> scene 32 p32_constituinte still narrates 25 April 1975 election
{
  const picks = { ...MODERATE_PREC_PICKS, p31_pacto_eleicoes: 'adiar_eleicoes' };
  const r = runPrecFrom(s30, picks, { ...MODERATE_PREC_ANSWERS }, 30);
  const brief32 = r.startStates[32]!;
  const scene32 = enterScenes(brief32, 32);
  console.log('crit_scene32_eleicoes_adiadas: flagsEleicoesAdiadas=', scene32.flags.precEleicoesAdiadas, 'queue=', JSON.stringify(scene32.sceneQueue.slice(0, 4)));
  save('crit_scene32_eleicoes_adiadas', scene32, { phase: 'scene', turn: 32 });
}

// 3f. Mar Verde hidden sucesso & Nó Górdio sucesso report-25 saves
{
  const baseRun = runTrace({ seed: 1961, picks: reformPicks, answers: precAnswers, answerRule: 'cheapest' });
  const w25 = baseRun.warroomStates[25];
  if (!w25) throw new Error('no warroom t25');
  const makeReport25 = (opId: string, plan: OperationPlan, tweak?: (s: GameState) => void) => {
    const s = structuredClone(w25);
    if (tweak) tweak(s);
    const o = emptyOrders();
    for (const r of requestsForTurn(25)) o.answers[r.id] = r.options[0].id;
    o.operacoes = [opId];
    o.opPlans = { [opId]: plan };
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`${opId} report25 invalid: ${errs.join(' ')}`);
    const res = resolveTurn(s, o);
    return res.state;
  };
  const mv = makeReport25('op_mar_verde', { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' }, (s) => { s.secretFunds = 400; s.meters.internacional = Math.max(s.meters.internacional, 45); });
  console.log('crit_report25_marverde_hidden: grade=', mv.operationProgress.op_mar_verde.grade, 'exposed=', mv.operationProgress.op_mar_verde.exposed);
  save('crit_report25_marverde_hidden', mv, { phase: 'report', turn: 25 });
  const ng = makeReport25('op_no_gordio', { funding: 'orcamento', commander: 'kaulza', intel: 'reforcada' });
  console.log('crit_report25_nogordio_sucesso: grade=', ng.operationProgress.op_no_gordio.grade);
  save('crit_report25_nogordio_sucesso', ng, { phase: 'report', turn: 25 });
}
console.log('done');
