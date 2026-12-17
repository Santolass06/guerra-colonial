import { enterScenes, afterReport, resolveTurn, emptyOrders, scenesForTurn, chooseOption, advanceScene, currentScene } from '../../src/sim/engine';
import { computePrecEndingId, getPrecEnding } from '../../src/content/era1974/endings';
import { mulberry32 } from '../../src/sim/rng';
import { legacyStartState, runPrecFrom, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, type PickSpec, type AnswerSpec } from './hyp-lib';
import type { GameState } from '../../src/sim/types';

const s30 = legacyStartState('democracia', 30);
const BASE_PICKS: PickSpec = { ...MODERATE_PREC_PICKS };
const BASE_ANSWERS: AnswerSpec = { ...MODERATE_PREC_ANSWERS };

function t34Run(pre34: GameState, picksExtra: PickSpec, answersExtra: AnswerSpec) {
  let s = enterScenes(pre34, 34);
  const picks: PickSpec = { ...BASE_PICKS, p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976', ...picksExtra };
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const want = picks[sc.id];
    const pick = want && ids.includes(want) ? want : ids[0];
    s = chooseOption(s, pick);
    s = advanceScene(s);
  }
  const o = emptyOrders();
  const answers: AnswerSpec = { req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes', ...answersExtra };
  for (const [k, v] of Object.entries(answers)) o.answers[k] = v;
  const res = resolveTurn(s, o);
  const fin = afterReport(res.state);
  const ending = fin.endingId ?? computePrecEndingId(res.state);
  const report = res.report.narrative.join(' ');
  return { ending, flags: fin.flags, report, state: fin, reportState: res.state };
}

console.log('=== TARGETED NATURAL PREC ALT-EVENT PROBES FROM REAL s30 ===');

// A. prec_republica_popular:poder_popular then moderate t33-34 -> report says 1976 elections succeeded, ending popular.
{
  const picks: PickSpec = {
    ...BASE_PICKS,
    p30_junta: 'governo_amplo', p31_onze_marco: 'nacionalizar', p31_pacto_eleicoes: 'pacto_eleicoes',
    prec_republica_popular: 'poder_popular', p33_25_novembro: 'nove_vitoria', p33_verao_quente: 'defender_legalidade',
    p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976',
    p30_majoria_silencio: 'compromisso_belém', p32_constituinte: 'respeitar_urnas', p32_descolonizacao: 'integrar',
    prec_restauracao: 'republica_legal', prec_ordem_conservadora: 'pacto_norte_alt', prec_guerra_civil: 'unidade_nacional',
  };
  const answers: AnswerSpec = {
    ...BASE_ANSWERS,
    req_prec_pcp: 'incluir', req_prec_descolonizacao: 'negociar', req_prec_seguranca: 'limitar', req_prec_economia: 'aprofundar',
    req_prec_resultados: 'governar_ps', req_prec_retornados: 'acolher', req_prec_verao: 'legalidade', req_prec_norte: 'pacto_norte',
    req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes',
  };
  const r = runPrecFrom(s30, picks, answers, 30);
  console.log('\n[A] poder_popular @t32 then compromise+elections t34:');
  console.log('  altSeen=', r.altSeen.join(','), '| ending=', r.ending);
  console.log('  decisive flags=', JSON.stringify(Object.fromEntries(Object.entries(r.state.flags).filter(([k]) => ['precPoderPopular', 'precConstituicaoCompromisso', 'precEleicoes1976', 'precNoveVitoria', 'precReformaAgraria', 'precNacionalizacao'].includes(k)))));
  console.log('  t34 report:', r.report34.slice(0, 440));
  const end = getPrecEnding(r.ending as any, r.state);
  console.log('  epilogue title:', end.title, '| paragraph1:', end.paragraphs[0].slice(0, 260));
}

// B. prec_guerra_civil clean context search at t34 (not yet played), with noke=true for autogestao probe.
function findPre34(predicate: (pre34: GameState, picks: PickSpec) => boolean, label: string, maxSeeds = 30000) {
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
    const picks: PickSpec = { ...BASE_PICKS };
    for (const [k, arr] of Object.entries(sceneChoices)) picks[k] = pick(arr);
    for (const [k, arr] of Object.entries(altScenes)) picks[k] = pick(arr);
    const answers: AnswerSpec = { ...BASE_ANSWERS };
    for (const [k, arr] of Object.entries(answerChoices)) answers[k] = pick(arr);
    const r = runPrecFrom(s30, picks, answers, 30);
    const pre34 = r.startStates[34];
    if (!pre34) continue;
    if (predicate(pre34, picks)) {
      console.log(`\n[${label}] found seed=${seed} triggerAt34=${scenesForTurn(pre34, 34).map((x) => x.id).filter((x) => x.startsWith('prec_')).join(',')} playedAlt=[${r.altSeen.join(',')}]`);
      console.log('  sentiments=', JSON.stringify(Object.fromEntries(Object.entries(pre34.sentiments).map(([k, v]) => [k, Math.round(v * 10) / 10]))));
      console.log('  key flags=', JSON.stringify(Object.fromEntries(Object.entries(pre34.flags).filter(([k]) => k.startsWith('prec') && k !== 'precAtivo' && k !== 'precChegada'))));
      return { seed, pre34, picks, answers, altSeen: r.altSeen };
    }
  }
  console.log(`\n[${label}] NOT FOUND in ${maxSeeds} seeds`);
  return null;
}

// Clean pre34 triggering prec_guerra_civil at t34, noke=true, no strong prior alt flags.
const cleanNoke = findPre34((pre34) => {
  const queued = scenesForTurn(pre34, 34).map((x) => x.id);
  const f = pre34.flags;
  return queued.includes('prec_guerra_civil') &&
    !pre34.playedScenes.includes('prec_guerra_civil') &&
    f.precNoveVitoria === true &&
    !f.precCoroaAceita && !f.precPresidenteForte && !f.precOrdemRestaurada && !f.precApoioNorte && !f.precRadicaisVitoria && !f.precPoderPopular && !f.precLeiMarcial && !f.precUnidadeNacional && !f.precAutogestao && !f.precConstituicaoConservadora && !f.precConstituicaoRevolucionaria && !f.precConstituicaoCompromisso;
}, 'clean guerra-civil trigger + noke');

// Clean pre34 where ordemRestaurada + mobilization true, triggering guerra-civil at t34.
const cleanUnidade = findPre34((pre34) => {
  const queued = scenesForTurn(pre34, 34).map((x) => x.id);
  const f = pre34.flags;
  return queued.includes('prec_guerra_civil') &&
    !pre34.playedScenes.includes('prec_guerra_civil') &&
    f.precOrdemRestaurada === true && f.precMobilizacaoEsquerda === true &&
    !f.precCoroaAceita && !f.precPresidenteForte && !f.precRadicaisVitoria && !f.precPoderPopular && !f.precLeiMarcial && !f.precConstituicaoConservadora;
}, 'clean guerra-civil trigger + ordemRestaurada + mobilizacao');

function probeAltClean(label: string, ctx: ReturnType<typeof findPre34>, altChoice: string, t34Picks: PickSpec = {}, t34Answers: AnswerSpec = {}) {
  if (!ctx) { console.log(`\n${label}: NO CONTEXT`); return; }
  const picksExtra = { prec_guerra_civil: altChoice, ...t34Picks };
  const o = t34Run(ctx.pre34, picksExtra, t34Answers);
  console.log(`\n${label}: ending=${o.ending}`);
  console.log('  flags=', JSON.stringify(Object.fromEntries(Object.entries(o.flags).filter(([k]) => /^prec(UnidadeNacional|Autogestao|LeiMarcial|NoveVitoria|OrdemRestaurada|MobilizacaoEsquerda|ConstituicaoCompromisso|Eleicoes1976|TutelaMilitar|PresidenteForte|PoderPopular|RadicaisVitoria|ConstituicaoConservadora|CoroaAceita)$/.test(k)))));
  console.log('  report t34:', o.report.slice(0, 480));
  console.log('  report t34 tail:', o.report.slice(-320));
  const ep = getPrecEnding(o.ending as any, o.state);
  console.log('  epilogue title/para1:', ep.title, '|', ep.paragraphs[0].slice(0, 220));
  return o;
}
const unid = probeAltClean('[B1] guerra-civil alt + unidade_nacional (with mobilization+ordemRestaurada)', cleanUnidade, 'unidade_nacional');
const auto = probeAltClean('[B2] guerra-civil alt + autogestao (noke=true, moderate t34)', cleanNoke, 'autogestao');
const lei = probeAltClean('[B3] guerra-civil alt + lei_marcial (moderate t34)', cleanNoke, 'lei_marcial');
const unidNoke = probeAltClean('[B4] guerra-civil alt + unidade_nacional (cleanNoke context)', cleanNoke, 'unidade_nacional');

// C. Crown accepted + conservative revision -> Ordem Restaurada ending but Coroa epilogue seed.
{
  // Use natural context seed found earlier in prec-alt for coroa? Find clean natural pre34 where precCoroaAceita true via search.
  const crow = findPre34((pre34) => pre34.flags.precCoroaAceita === true && !pre34.flags.precPresidenteForte && !pre34.flags.precOrdemRestaurada, 'natural coroaAceita pre34');
  if (crow) {
    const o1 = t34Run(crow.pre34, { p34_constituicao: 'constituicao_revisao', p34_eleicoes_1976: 'eleicoes_1976' }, { req_prec_constituicao: 'revisao', req_prec_presidencia: 'eleicoes' });
    console.log(`\n[C1] coroaAceita + conservative revision + elections: ending=${o1.ending}`);
    console.log('  t34 report:', o1.report.slice(0, 360));
    const ep1 = getPrecEnding(o1.ending as any, o1.state);
    console.log('  epilogue seeds:', JSON.stringify(ep1.seeds));
    const o2 = t34Run(crow.pre34, { p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976' }, { req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes' });
    console.log(`\n[C2] coroaAceita + compromise + elections: ending=${o2.ending}`);
    console.log('  t34 report:', o2.report.slice(0, 360));
    const ep2 = getPrecEnding(o2.ending as any, o2.state);
    console.log('  epilogue seeds:', JSON.stringify(ep2.seeds));
  }
}
