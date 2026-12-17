import { writeFileSync } from 'node:fs';
import { computePrecEndingId, PREC_ENDING_IDS } from '../../src/content/era1974/endings';
import { mulberry32 } from '../../src/sim/rng';
import { legacyStartState, runPrecFrom, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, type PickSpec, type AnswerSpec } from './hyp-lib';
import type { GameState } from '../../src/sim/types';

const s30 = legacyStartState('democracia', 30);
const BASE_PICKS = { ...MODERATE_PREC_PICKS };
const BASE_ANSWERS = { ...MODERATE_PREC_ANSWERS };

function makeLevers() {
  return [
    { turn: 30, scenes: ['p30_junta', 'p30_majoria_silencio'], requests: ['req_prec_pcp', 'req_prec_descolonizacao'], choices: [
      ['governo_amplo', 'governo_moderado', 'governo_militar'],
      ['apoiar_spinola', 'defender_mfa', 'compromisso_belém'],
    ], answers: [['incluir', 'excluir', 'tolerar'], ['negociar', 'referendo', 'reter']] },
    { turn: 31, scenes: ['p31_onze_marco', 'p31_pacto_eleicoes'], requests: ['req_prec_seguranca', 'req_prec_economia'], choices: [
      ['nacionalizar', 'moderar_11_marco', 'militarizar_11_marco'],
      ['pacto_eleicoes', 'eleicoes_sem_pacto', 'adiar_eleicoes'],
    ], answers: [['apoiar', 'limitar', 'dissolver'], ['aprofundar', 'moderar', 'travar']] },
    { turn: 32, scenes: ['p32_constituinte', 'p32_descolonizacao'], requests: ['req_prec_resultados', 'req_prec_retornados'], choices: [
      ['respeitar_urnas', 'partilhar_poder', 'aprofundar_revolucao'],
      ['integrar', 'aquartelar', 'abandonar'],
    ], answers: [['governar_ps', 'partilhar', 'frente_popular'], ['acolher', 'campos', 'negar']] },
    { turn: 33, scenes: ['p33_verao_quente', 'p33_25_novembro'], requests: ['req_prec_verao', 'req_prec_norte'], choices: [
      ['defender_legalidade', 'estado_sitio', 'mobilizar_esquerda'],
      ['nove_vitoria', 'negociar_25', 'apoiar_radicais'],
    ], answers: [['legalidade', 'emergencia', 'mobilizar'], ['proteger_igreja', 'pacto_norte', 'reprovar']] },
    { turn: 34, scenes: ['p34_constituicao', 'p34_eleicoes_1976'], requests: ['req_prec_constituicao', 'req_prec_presidencia'], choices: [
      ['constituicao_compromisso', 'constituicao_revolucionaria', 'constituicao_revisao'],
      ['eleicoes_1976', 'tutela_militar', 'presidente_forte_1976'],
    ], answers: [['compromisso', 'revolucionaria', 'revisao'], ['eleicoes', 'tutela', 'presidente']] },
  ];
}
// Fix option id typo in t33 req_prec_norte: actual third id is reprimir_norte.
const LEVERS = makeLevers();
LEVERS[3].answers[1] = ['proteger_igreja', 'pacto_norte', 'reprimir_norte'];

interface OutcomeInfo {
  ending: string;
  flags: Record<string, any>;
  report: string;
  contradictions: string[];
  endingBefore34: string | null;
}

function reportEndingContradictions(state: GameState, report: string, ending: string): string[] {
  const f = state.flags;
  const out: string[] = [];
  if (f.precTutelaMilitar === true && ending === 'democracia1976') out.push('tutela->democracia1976');
  if (f.precTutelaMilitar === true && (report.includes('poderes de veto e tutela') || report.includes('democracia nasce de fachada'))) out.push('tutela report vs non-tutelary ending');
  if (f.precConstituicaoCompromisso === true && f.precConstituicaoConservadora === true) out.push('compromisso+conservadora flags');
  if (f.precConstituicaoRevolucionaria === true && f.precConstituicaoConservadora === true) out.push('revolucionaria+conservadora flags');
  if (f.precConstituicaoCompromisso === true && f.precConstituicaoRevolucionaria === true) out.push('compromisso+revolucionaria flags');
  if (f.precConstituicaoCompromisso === true && ending === 'ordem-conservadora') out.push('report-compromisso vs ending ordem');
  if (f.precConstituicaoCompromisso === true && ending === 'republica-popular') out.push('report-compromisso vs ending popular');
  if (f.precConstituicaoRevolucionaria === true && ending === 'ordem-conservadora') out.push('report-revolucionaria vs ending ordem');
  if (f.precConstituicaoRevolucionaria === true && ending === 'presidencialismo-spinolista') out.push('report-revolucionaria vs ending presidencialismo');
  if (f.precConstituicaoConservadora === true && (ending === 'republica-popular' || ending === 'democracia1976' || ending === 'presidencialismo-spinolista')) out.push(`report-revisao vs ending ${ending}`);
  if (f.precPoderPopular === true && ending !== 'republica-popular' && ending !== 'guerra-civil') out.push(`poder-popular vs ending ${ending}`);
  if (f.precPoderPopular === true && f.precEleicoes1976 === true && ending === 'republica-popular') out.push('poder-popular+elections1976 -> ending popular');
  if (f.precLeiMarcial === true && ending === 'guerra-civil' && (f.precConstituicaoCompromisso === true || f.precEleicoes1976 === true)) out.push('lei-marcial + compromise/elections -> guerra-civil');
  if (f.precUnidadeNacional === true && ending === 'guerra-civil') out.push('unidade-nacional -> guerra-civil');
  if (f.precAutogestao === true && ending === 'democracia1976') out.push('autogestao -> democracia1976');
  if (f.precAutogestao === true && f.precNoveVitoria === true && ending === 'democracia1976') out.push('autogestao+noke -> democracia1976');
  if (f.precCoroaAceita === true && ending !== 'presidencialismo-spinolista' && ending !== 'ordem-conservadora' && ending !== 'guerra-civil') out.push(`coroa-aceita vs ending ${ending}`);
  if (f.precCoroaAceita === true && ending === 'republica-popular') out.push('coroa-aceita -> republica-popular');
  if (f.precReterUltramar === true || f.precReferendoUltramar === true) out.push('reter/referendo ultramar: t32/t34 narrative still decolonises');
  if (f.precEleicoesAdiadas === true) out.push('eleicoes adiadas a t31: fixed t32/t34 scenes still narrate elected Constituent/1976 elections');
  if (f.precSpinolaForte === true && f.precSpinolaCaiu === true) out.push('spinola forte+caiu impossible pair');
  if (f.precSpinolaForte === true) out.push('spinola forte a t30: fixed t31 11 Marco scene says Spinola flees to Spain');
  if (f.precHojeNaoExiste) void 0;
  // duplicate lever contradictions
  if (f.precGovernoPS === true && f.precPoderPartilhado === true) out.push('governo PS + poder partilhado');
  if (f.precGovernoPS === true && f.precFrentePopular === true) out.push('governo PS + frente popular');
  if (f.precPoderPartilhado === true && f.precFrentePopular === true) out.push('poder partilhado + frente popular');
  if (f.precIntegracaoRetornados === true && f.precCamposRetornados === true) out.push('retornados integracao+campos');
  if (f.precIntegracaoRetornados === true && f.precRetornadosAbandonados === true) out.push('retornados integracao+abandono');
  if (f.precCamposRetornados === true && f.precRetornadosAbandonados === true) out.push('retornados campos+abandono');
  if (f.precLegalidadeDemocratica === true && f.precEstadoSitio === true) out.push('verao legalidade+estado sitio');
  if (f.precLegalidadeDemocratica === true && f.precMobilizacaoEsquerda === true) out.push('verao legalidade+mobilizacao');
  if (f.precEstadoSitio === true && f.precMobilizacaoEsquerda === true) out.push('verao estado sitio+mobilizacao');
  if (f.precEstadoSitio === true && f.precEstadoEmergencia === true) out.push('estado sitio+emergencia');
  if (f.precNacionalizacao === true && f.precReformaTravada === true) out.push('nacionalizar cena + travar economia');
  if (f.precNacionalizacao === true && f.precReformaModerada === true) out.push('nacionalizar cena + moderar economia');
  if (f.precNacionalizacao === true && f.prec11MarModerado === true) out.push('nacionalizar + 11mar moderado');
  if (f.precCopconForte === true && f.precCopconDissolvido === true) out.push('copcon forte+dissolvido');
  if (f.precCopconForte === true && f.precCopconLimitado === true) out.push('copcon forte+limitado');
  if (f.precPcpFora === true && f.prec30governo === 'amplo') out.push('governo amplo cena + PCP fora pedido');
  if (f.precPcpNoGoverno === true && f.prec30governo === 'moderado') out.push('governo moderado cena + PCP incluido pedido');
  if (f.precPcpNoGoverno === true && f.prec30governo === 'militar') out.push('governo militar cena + PCP incluido pedido');
  if (f.precPcpFora === true && f.prec30governo === 'militar') out.push('governo militar cena + PCP fora pedido');
  return out;
}

function analyzeRun(r: ReturnType<typeof runPrecFrom>): OutcomeInfo {
  const ending = r.ending ?? computePrecEndingId(r.state);
  const pre34 = r.startStates[34];
  const endingBefore34 = pre34 ? computePrecEndingId(pre34) : null;
  const report = r.report34;
  return { ending, flags: r.state.flags as any, report, contradictions: reportEndingContradictions(r.state, report, ending), endingBefore34 };
}

function runWith(period: number, c0: number, c1: number, a0: number, a1: number): OutcomeInfo {
  const lev = LEVERS[period - 30];
  const picks: PickSpec = { ...BASE_PICKS, [lev.scenes[0]]: lev.choices[0][c0], [lev.scenes[1]]: lev.choices[1][c1] };
  const answers: AnswerSpec = { ...BASE_ANSWERS, [lev.requests[0]]: lev.answers[0][a0], [lev.requests[1]]: lev.answers[1][a1] };
  const r = runPrecFrom(s30, picks, answers, 30);
  return analyzeRun(r);
}

function summarize(label: string, infos: OutcomeInfo[]) {
  const endings: Record<string, number> = {};
  const contra: Record<string, number> = {};
  let flagsSet = 0;
  for (const i of infos) {
    endings[i.ending] = (endings[i.ending] ?? 0) + 1;
    if (i.contradictions.length) flagsSet++;
    for (const c of i.contradictions) contra[c] = (contra[c] ?? 0) + 1;
  }
  console.log(`\n[${label}] runs=${infos.length} endings=${JSON.stringify(endings)} runsWithContradiction=${flagsSet}/${infos.length}`);
  const top = Object.entries(contra).sort((a, b) => b[1] - a[1]).slice(0, 12);
  console.log('  top flags:', top.map(([k, v]) => `${k}=${v}`).join(' | '));
  return { label, endings, runsWithContradiction: flagsSet, total: infos.length, contradictions: contra };
}

const periodSummaries: any[] = [];
for (let p = 30; p <= 34; p++) {
  const infos: OutcomeInfo[] = [];
  for (let c0 = 0; c0 < 3; c0++) for (let c1 = 0; c1 < 3; c1++) for (let a0 = 0; a0 < 3; a0++) for (let a1 = 0; a1 < 3; a1++) infos.push(runWith(p, c0, c1, a0, a1));
  periodSummaries.push(summarize(`exhaustive period t${p} (81 combos, others moderate)`, infos));
}

// Exhaustive pairs of periods: t30+t31 (3^8=6561), and t32+t33 (3^8=6561).
function exhaustivePair(pA: number, pB: number): OutcomeInfo[] {
  const A = LEVERS[pA - 30];
  const B = LEVERS[pB - 30];
  const out: OutcomeInfo[] = [];
  for (let a0 = 0; a0 < 3; a0++) for (let a1 = 0; a1 < 3; a1++) for (let a2 = 0; a2 < 3; a2++) for (let a3 = 0; a3 < 3; a3++) {
    for (let b0 = 0; b0 < 3; b0++) for (let b1 = 0; b1 < 3; b1++) for (let b2 = 0; b2 < 3; b2++) for (let b3 = 0; b3 < 3; b3++) {
      const picks: PickSpec = {
        ...BASE_PICKS,
        [A.scenes[0]]: A.choices[0][a0], [A.scenes[1]]: A.choices[1][a1],
        [B.scenes[0]]: B.choices[0][b0], [B.scenes[1]]: B.choices[1][b1],
      };
      const answers: AnswerSpec = {
        ...BASE_ANSWERS,
        [A.requests[0]]: A.answers[0][a2], [A.requests[1]]: A.answers[1][a3],
        [B.requests[0]]: B.answers[0][b2], [B.requests[1]]: B.answers[1][b3],
      };
      out.push(analyzeRun(runPrecFrom(s30, picks, answers, 30)));
    }
  }
  return out;
}
const pair3031 = summarize('exhaustive t30+t31 (3^8=6561; t32-34 moderate)', exhaustivePair(30, 31));
const pair3233 = summarize('exhaustive t32+t33 (3^8=6561; t30-31,34 moderate)', exhaustivePair(32, 33));

// Monte Carlo over all PREC levers (3000 runs).
function randomInt(rng: () => number, n: number) { return Math.floor(rng() * n); }
const MC = 3000;
const mcInfos: OutcomeInfo[] = [];
const mcAltCounts: Record<string, number> = {};
const mcAltChoices: Record<string, number> = {};
let flipsAt34 = 0;
let precReached = 0;
const flipsTable: Record<string, number> = {};
for (let seed = 1; seed <= MC; seed++) {
  const rng = mulberry32(seed * 104729 + 31);
  const picks: PickSpec = { ...BASE_PICKS };
  for (const lev of LEVERS) {
    picks[lev.scenes[0]] = lev.choices[0][randomInt(rng, 3)];
    picks[lev.scenes[1]] = lev.choices[1][randomInt(rng, 3)];
  }
  // random alt picks (only used when queued)
  picks.prec_restauracao = ['restauracao', 'presidencia_forte', 'republica_legal'][randomInt(rng, 3)];
  picks.prec_ordem_conservadora = ['ordem_restaurada', 'legalidade_norte', 'pacto_norte_alt'][randomInt(rng, 3)];
  picks.prec_republica_popular = ['poder_popular', 'conter_radicais', 'acordo_trabalhadores'][randomInt(rng, 3)];
  picks.prec_guerra_civil = ['unidade_nacional', 'lei_marcial', 'autogestao'][randomInt(rng, 3)];
  const answers: AnswerSpec = { ...BASE_ANSWERS };
  for (const lev of LEVERS) {
    answers[lev.requests[0]] = lev.answers[0][randomInt(rng, 3)];
    answers[lev.requests[1]] = lev.answers[1][randomInt(rng, 3)];
  }
  const r = runPrecFrom(s30, picks, answers, 30);
  const info = analyzeRun(r);
  mcInfos.push(info);
  for (const id of r.altSeen) {
    mcAltCounts[id] = (mcAltCounts[id] ?? 0) + 1;
    const ch = picks[id];
    mcAltChoices[`${id}:${ch}`] = (mcAltChoices[`${id}:${ch}`] ?? 0) + 1;
  }
  if (info.endingBefore34) {
    precReached++;
    if (info.endingBefore34 !== info.ending) {
      flipsAt34++;
      const k = `${info.endingBefore34} -> ${info.ending}`;
      flipsTable[k] = (flipsTable[k] ?? 0) + 1;
    }
  }
}
const mcSummary = summarize(`Monte Carlo PREC (${MC} random full PREC decision sequences)`, mcInfos);
console.log(`  alt fired: ${JSON.stringify(mcAltCounts)}`);
console.log(`  alt choices: ${JSON.stringify(mcAltChoices)}`);
console.log(`  last-period (t34) override: ${flipsAt34}/${precReached} = ${(100 * flipsAt34 / precReached).toFixed(1)}%`);
console.log('  flips:', JSON.stringify(flipsTable));

// Ending distribution by arrival for 500 random runs each (arrival conversion influence).
const arrivalSummary: Record<string, any> = {};
for (const a of ['abril', 'acordo', 'democracia'] as const) {
  const sA = legacyStartState(a, 30);
  const dist: Record<string, number> = {};
  for (let seed = 1; seed <= 400; seed++) {
    const rng = mulberry32(seed * 7919 + 17 + a.length);
    const picks: PickSpec = { ...BASE_PICKS };
    for (const lev of LEVERS) {
      picks[lev.scenes[0]] = lev.choices[0][randomInt(rng, 3)];
      picks[lev.scenes[1]] = lev.choices[1][randomInt(rng, 3)];
    }
    picks.prec_restauracao = ['restauracao', 'presidencia_forte', 'republica_legal'][randomInt(rng, 3)];
    picks.prec_ordem_conservadora = ['ordem_restaurada', 'legalidade_norte', 'pacto_norte_alt'][randomInt(rng, 3)];
    picks.prec_republica_popular = ['poder_popular', 'conter_radicais', 'acordo_trabalhadores'][randomInt(rng, 3)];
    picks.prec_guerra_civil = ['unidade_nacional', 'lei_marcial', 'autogestao'][randomInt(rng, 3)];
    const answers: AnswerSpec = { ...BASE_ANSWERS };
    for (const lev of LEVERS) {
      answers[lev.requests[0]] = lev.answers[0][randomInt(rng, 3)];
      answers[lev.requests[1]] = lev.answers[1][randomInt(rng, 3)];
    }
    const end = runPrecFrom(sA, picks, answers, 30).ending ?? 'none';
    dist[end] = (dist[end] ?? 0) + 1;
  }
  arrivalSummary[a] = dist;
}
console.log('\nArrival -> ending distribution (400 random PREC sequences each):');
for (const [a, d] of Object.entries(arrivalSummary)) console.log(`  ${a}: ${JSON.stringify(d)}`);

writeFileSync('/tmp/opencode/hyp-logs/prec-matrix.json', JSON.stringify({
  periodSummaries, pair3031, pair3233, mc: { summary: mcSummary, altCounts: mcAltCounts, altChoices: mcAltChoices, flipsAt34, precReached, flipsTable, arrivalSummary },
}, null, 2));
console.log('\nJSON written: /tmp/opencode/hyp-logs/prec-matrix.json');
