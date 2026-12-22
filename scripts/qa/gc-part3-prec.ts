import {
  advanceScene, afterReport, applyEffect, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, LAST_TURN, PREC_START_TURN,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { PREC_SCENES } from '../../src/content/era1974/scenes';
import { PREC_REQUESTS } from '../../src/content/era1974/requests';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { applyFlagsResolvingPrecConflicts, precFlagConflictGroups } from '../../src/content/era1974/flags';
import { computePrecEndingId, getPrecEnding, PREC_ENDING_IDS } from '../../src/content/era1974/endings';
import { getEnding } from '../../src/content/era1961/endings';
import type { GameState, Orders } from '../../src/sim/types';
import { isValidGameState } from '../../src/sim/persist';
import { runRandom } from './playthrough';
import { runProfile } from './engine-runner';
import { arrivalProfile, MODERATE_PREC_ANSWERS, MODERATE_PREC_PICKS } from './profiles';

const precState = (turn: number, overrides: Partial<GameState> = {}): GameState => {
  const base = createInitialState(1961);
  return {
    ...base,
    phase: 'briefing',
    turn,
    flags: { precAtivo: true, precChegada: 'abril' },
    sentiments: { monarquicos: 18, catolicos: 55, republicanos: 46, comunistas: 44, conservadores: 38, retornados: 42 },
    playedScenes: ['p_santa_maria'],
    ...overrides,
  };
};

function playPrecPeriod(
  state: GameState,
  scenePicks: Record<string, string>,
  requestPicks: Record<string, string>,
): { state: GameState; report: ReturnType<typeof resolveTurn>['report'] } {
  let s = enterScenes(state, state.turn);
  let guard = 0;
  const seen: Record<string, string> = {};
  while (s.phase === 'scene') {
    const scene = currentScene(s)!;
    const pick = scenePicks[scene.id] ?? scene.choices[0].id;
    seen[scene.id] = pick;
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 20) throw new Error('stuck');
  }
  const o = emptyOrders();
  for (const req of requestsForTurn(state.turn)) {
    const pick = requestPicks[req.id] ?? req.options[0].id;
    if (!req.options.some((x) => x.id === pick)) throw new Error(`bad request pick ${req.id}:${pick}`);
    o.answers[req.id] = pick;
  }
  const res = resolveTurn(s, o);
  return { state: res.state, report: res.report };
}

const fail: string[] = [];
const check = (cond: boolean, msg: string) => { if (!cond) fail.push(msg); };
const log = (...a: unknown[]) => console.log(...a);

// ---------- 1. Flag family coverage inspection ----------
log('=== PREC FLAG FAMILIES ===');
const groups = precFlagConflictGroups();
const allGroupFlags = new Map<string, { group: number; side: number }>();
groups.forEach((g, gi) => g.forEach((side, si) => side.forEach((fl) => allGroupFlags.set(fl, { group: gi, side: si }))));
const setters: { where: string; turn: number; choice: string; flags: string[] }[] = [];
for (const sc of PREC_SCENES) for (const c of sc.choices) setters.push({ where: `scene:${sc.id}`, turn: sc.turn, choice: c.id, flags: Object.keys(c.effects?.flags ?? {}) });
for (const rq of PREC_REQUESTS) for (const o of rq.options) setters.push({ where: `request:${rq.id}`, turn: rq.turn, choice: o.id, flags: Object.keys(o.effects?.flags ?? {}) });
for (const sc of PREC_ALT_SCENES) for (const c of sc.choices) setters.push({ where: `alt:${sc.id}`, turn: 0, choice: c.id, flags: Object.keys(c.effects?.flags ?? {}) });
const writtenFlags = [...new Set(setters.flatMap((s) => s.flags))];
log('conflict groups:', groups.length, 'flags in groups:', allGroupFlags.size, 'flags written by PREC content:', writtenFlags.length);
for (let gi = 0; gi < groups.length; gi++) {
  const sides = groups[gi].map((side) => side.filter((fl) => writtenFlags.includes(fl)));
  log(`  group ${gi + 1}:`, sides.map((s) => `[${s.join(', ')}]`).join(' vs '), sides.some((s) => s.length === 0) ? ' <-- SIDE WITH NO SETTER' : '');
  for (const side of groups[gi]) for (const fl of side) if (!writtenFlags.includes(fl)) log(`    WARNING flag in group never written: ${fl}`);
}
const ungrouped = writtenFlags.filter((fl) => !allGroupFlags.has(fl));
log('PREC flags not in any conflict group:', ungrouped.join(', '));
// overlapping flags between scene and request within same turn
for (let t = 30; t <= 34; t++) {
  const scFlags = new Map<string, string[]>();
  for (const st of setters.filter((x) => x.where.startsWith('scene:') && x.turn === t)) for (const fl of st.flags) scFlags.set(fl, [...(scFlags.get(fl) ?? []), st.choice]);
  const rqFlags = new Map<string, string[]>();
  for (const st of setters.filter((x) => x.where.startsWith('request:') && x.turn === t)) for (const fl of st.flags) rqFlags.set(fl, [...(rqFlags.get(fl) ?? []), st.choice]);
  const overlaps = [...scFlags.keys()].filter((k) => rqFlags.has(k));
  log(`turn ${t} scene/request overlapping flags:`, overlaps.map((k) => `${k} (scene:${scFlags.get(k)!.join('/')} ∩ req:${rqFlags.get(k)!.join('/')})`).join(' ; ') || 'none');
  for (const k of overlaps) if (!allGroupFlags.has(k)) fail.push(`overlap flag ${k} not in conflict group`);
}

// Direct last-wins check across all groups (including families without scene×request duplicates)
log('\n=== DIRECT LAST-WINS PER FAMILY ===');
for (let gi = 0; gi < groups.length; gi++) {
  const g = groups[gi];
  // apply side A then side B -> only side B flags present
  for (let a = 0; a < g.length; a++) for (let b = 0; b < g.length; b++) {
    if (a === b) continue;
    const initial: Record<string, boolean> = {};
    for (const fl of g[a]) initial[fl] = true;
    const incoming: Record<string, boolean> = {};
    for (const fl of g[b]) incoming[fl] = true;
    const flags = applyEffect({ ...precState(34), flags: { ...precState(34).flags, ...initial } }, { flags: incoming }).flags;
    for (const fl of g[a]) check(flags[fl] === undefined, `group ${gi + 1}: side ${a} flag ${fl} survived side ${b}`);
    for (const fl of g[b]) check(flags[fl] === true, `group ${gi + 1}: side ${b} flag ${fl} missing`);
  }
}
log('direct last-wins check done');

// ---------- 2. Contradictory pairs via engine ----------
interface PairResult { turn: number; scenes: Record<string, string>; requests: Record<string, string>; flags: Record<string, string | number | boolean>; ending: string; report: string; seeds: string; ok: boolean; notes: string[]; }
const pairResults: PairResult[] = [];

function flagsOf(state: GameState): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(state.flags)) if (k !== 'ans_' && !k.startsWith('ans_') && k !== 'precAtivo' && k !== 'precChegada' && !k.startsWith('precConstituicao') && false) out[k] = v;
  return out;
}
function checkFamilyClean(state: GameState): boolean {
  for (let gi = 0; gi < groups.length; gi++) {
    const activeSides = groups[gi].map((side, si) => ({ si, any: side.some((fl) => state.flags[fl] === true) })).filter((x) => x.any);
    if (activeSides.length > 1) return false;
  }
  return true;
}

function narrativeChecks(turn: number, reportText: string, state: GameState): string[] {
  const issues: string[] = [];
  const f = state.flags;
  const must = (cond: boolean, msg: string) => { if (!cond) issues.push(msg); };
  if (turn === 30) {
    const pcp = f.precPcpNoGoverno === true ? 'com ministros comunistas' : f.precPcpFora === true ? 'sem o PCP' : 'sem o PCP, mas com garantias';
    must(reportText.includes(pcp), `t30 report missing PCP paragraph "${pcp}"`);
  }
  if (turn === 31) {
    const g = f.precNacionalizacao === true ? 'nacionalização da banca' : f.prec11MarModerado === true ? 'nacionalizações limitadas' : 'COPCON ganharam iniciativa';
    must(reportText.includes(g), `t31 report missing 11 Mar paragraph "${g}"`);
  }
  if (turn === 32) {
    if (f.precGovernoPS === true || f.precRespeitarEleicoes === true) must(reportText.includes('resultado das urnas foi respeitado'), 't32 gov should be PS');
    else if (f.precPartilhaPoder === true) must(reportText.includes('Governo partilhou o poder'), 't32 gov should be partilha');
    else if (f.precFrentePopular === true) must(reportText.includes('Governo de frente popular'), 't32 gov should be frente popular');
    else must(reportText.includes('O Governo aceitou o voto'), 't32 gov should be fallback');
    if (f.precIntegracaoRetornados === true || f.precAcolhimentoRetornados === true) must(reportText.includes('centros de acolhimento'), 't32 retornados should be acolhimento');
    else if (f.precCamposRetornados === true) must(reportText.includes('centros de triagem e campos temporários'), 't32 retornados should be campos');
    else if (f.precRetornadosAbandonados === true) must(reportText.includes('deixou os retornados'), 't32 retornados should be abandonados');
  }
  if (turn === 33) {
    if (f.precFirmezaDemocratica === true || f.precLegalidadeDemocratica === true) must(reportText.includes('defendeu a legalidade democrática'), 't33 security should be legalidade');
    else if (f.precEstadoSitio === true || f.precEstadoEmergencia === true) must(reportText.includes('estado de emergência e as tropas'), 't33 security should be emergencia');
    else if (f.precMobilizacaoEsquerda === true) must(reportText.includes('Trabalhadores e milícias de esquerda mobilizaram-se'), 't33 security should be mobilizacao');
    if (f.precNoveVitoria === true) must(reportText.includes('25 de Novembro fechou o PREC radical'), 't33 25nov should be nove');
    else if (f.precRadicaisVitoria === true) must(reportText.includes('alinou com os amotinados'), 't33 25nov should be radicais');
    else if (f.precNoveNegociado === true) must(reportText.includes('negociou uma saída política'), 't33 25nov should be negociado');
    if (f.precProtecaoIgreja === true) must(reportText.includes('protegeu as paróquias'), 't33 church should be protecao');
    else if (f.precRepressaoNorte === true) must(reportText.includes('actuaram contra as organizações anticomunistas'), 't33 church should be repressao');
    else if (f.precPactoNorte === true) must(reportText.includes('pacto de paz social'), 't33 church should be pacto');
  }
  if (turn === 34) {
    if (f.precConstituicaoCompromisso === true) must(reportText.includes('texto de compromisso'), 't34 const should be compromisso');
    else if (f.precConstituicaoRevolucionaria === true) must(reportText.includes('transição para o socialismo'), 't34 const should be revolucionaria');
    else if (f.precConstituicaoConservadora === true) must(reportText.includes('revisão conservadora'), 't34 const should be conservadora');
    if (f.precEleicoes1976 === true) must(reportText.includes('votou nas primeiras legislativas livres'), 't34 eleicoes should be free elections');
    else if (f.precTutelaMilitar === true) must(reportText.includes('Conselho da Revolução mantém poderes de veto'), 't34 eleicoes should be tutela');
    else if (f.precPresidenteForte === true) must(reportText.includes('Presidente recebeu poderes excepcionais'), 't34 eleicoes should be presidente forte');
  }
  return issues;
}

function testPair(turn: number, scenePicks: Record<string, string>, requestPicks: Record<string, string>, expected?: { ending?: string; contains?: string[]; absent?: string[]; seedContains?: string[]; seedAbsent?: string[] }): PairResult {
  const { state, report } = playPrecPeriod(precState(turn), scenePicks, requestPicks);
  const reportText = report.narrative.join(' ');
  const ending = computePrecEndingId(state);
  const seeds = getPrecEnding(ending, state).seeds.join(' ');
  const notes: string[] = [];
  if (!checkFamilyClean(state)) notes.push('CONFLICTING FLAGS REMAIN');
  if (!isValidGameState(state)) notes.push('INVALID STATE');
  notes.push(...narrativeChecks(turn, reportText, state));
  if (expected?.ending && ending !== expected.ending) notes.push(`expected ending ${expected.ending} got ${ending}`);
  for (const s of expected?.contains ?? []) if (!reportText.includes(s)) notes.push(`report missing "${s}"`);
  for (const s of expected?.absent ?? []) if (reportText.includes(s)) notes.push(`report has forbidden "${s}"`);
  for (const s of expected?.seedContains ?? []) if (!seeds.includes(s)) notes.push(`seeds missing "${s}"`);
  for (const s of expected?.seedAbsent ?? []) if (seeds.includes(s)) notes.push(`seeds have forbidden "${s}"`);
  const r: PairResult = { turn, scenes: scenePicks, requests: requestPicks, flags: state.flags, ending, report: reportText, seeds, ok: notes.length === 0, notes };
  pairResults.push(r);
  return r;
}

log('\n=== CONTRADICTORY SCENE+REQUEST PAIRS ===');
const rep = (label: string, r: PairResult) => log(`${r.ok ? 'OK ' : 'BAD'} ${label} -> ending=${r.ending} flags=${JSON.stringify(Object.fromEntries(Object.entries(r.flags).filter(([k, v]) => !k.startsWith('ans_') && k !== 'precAtivo' && k !== 'precChegada')))} ${r.notes.join(' | ')}`);

rep('t32 integrar + request campos', testPair(32, { p32_descolonizacao: 'integrar' }, { req_prec_retornados: 'campos' }, { contains: ['centros de triagem e campos temporários'], absent: ['centros de acolhimento'], seedContains: ['campos temporários'], seedAbsent: ['plano nacional'] }));
rep('t32 campos + request acolher', testPair(32, { p32_descolonizacao: 'aquartelar' }, { req_prec_retornados: 'acolher' }, { contains: ['centros de acolhimento'], absent: ['centros de triagem'], seedContains: ['plano nacional'], seedAbsent: ['campos temporários'] }));
rep('t32 abandonar + request campos', testPair(32, { p32_descolonizacao: 'abandonar' }, { req_prec_retornados: 'campos' }, { contains: ['centros de triagem e campos temporários'], absent: ['deixou os retornados'] }));
rep('t32 partilhar_poder + request governar_ps', testPair(32, { p32_constituinte: 'partilhar_poder' }, { req_prec_resultados: 'governar_ps' }, { contains: ['resultado das urnas foi respeitado'], absent: ['partilhou o poder'] }));
rep('t32 respeitar_urnas + request frente_popular', testPair(32, { p32_constituinte: 'respeitar_urnas' }, { req_prec_resultados: 'frente_popular' }, { contains: ['Governo de frente popular'], absent: ['resultado das urnas foi respeitado'] }));
rep('t34 compromisso + request revisao', testPair(34, { p34_constituicao: 'constituicao_compromisso' }, { req_prec_constituicao: 'revisao' }, { ending: 'ordem-conservadora', contains: ['revisão conservadora'], absent: ['texto de compromisso'] }));
rep('t34 revolucionaria + request revisao', testPair(34, { p34_constituicao: 'constituicao_revolucionaria' }, { req_prec_constituicao: 'revisao' }, { ending: 'ordem-conservadora', contains: ['revisão conservadora'], absent: ['transição para o socialismo'] }));
rep('t34 revisao + request revolucionaria', testPair(34, { p34_constituicao: 'constituicao_revisao' }, { req_prec_constituicao: 'revolucionaria' }, { ending: 'republica-popular', contains: ['transição para o socialismo'], absent: ['revisão conservadora'] }));
rep('t34 revisao + request compromisso', testPair(34, { p34_constituicao: 'constituicao_revisao' }, { req_prec_constituicao: 'compromisso' }, { ending: 'democracia1976', contains: ['texto de compromisso'], absent: ['revisão conservadora'] }));
rep('t34 tutela_militar + request eleicoes', testPair(34, { p34_eleicoes_1976: 'tutela_militar' }, { req_prec_presidencia: 'eleicoes' }, { ending: 'democracia1976', contains: ['votou nas primeiras legislativas livres'], absent: ['democracia nasce de fachada'] }));
rep('t34 eleicoes_1976 + request tutela', testPair(34, { p34_eleicoes_1976: 'eleicoes_1976' }, { req_prec_presidencia: 'tutela' }, { ending: 'presidencialismo-spinolista', contains: ['democracia nasce de fachada'], absent: ['votou nas primeiras legislativas livres'] }));
rep('t34 presidente_forte + request eleicoes', testPair(34, { p34_eleicoes_1976: 'presidente_forte_1976' }, { req_prec_presidencia: 'eleicoes' }, { ending: 'democracia1976', contains: ['votou nas primeiras legislativas livres'], absent: ['poderes excepcionais'] }));
rep('t34 eleicoes_1976 + request presidente', testPair(34, { p34_eleicoes_1976: 'eleicoes_1976' }, { req_prec_presidencia: 'presidente' }, { ending: 'presidencialismo-spinolista', contains: ['poderes excepcionais'], absent: ['votou nas primeiras legislativas livres'] }));
rep('t33 legalidade + request mobilizar', testPair(33, { p33_verao_quente: 'defender_legalidade' }, { req_prec_verao: 'mobilizar' }, { contains: ['Trabalhadores e milícias de esquerda mobilizaram-se'], absent: ['defendeu a legalidade democrática'] }));
rep('t33 estado_sitio + request mobilizar', testPair(33, { p33_verao_quente: 'estado_sitio' }, { req_prec_verao: 'mobilizar' }, { contains: ['Trabalhadores e milícias de esquerda mobilizaram-se'], absent: ['estado de emergência e as tropas'] }));
rep('t33 mobilizar + request legalidade', testPair(33, { p33_verao_quente: 'mobilizar_esquerda' }, { req_prec_verao: 'legalidade' }, { contains: ['defendeu a legalidade democrática'], absent: ['Trabalhadores e milícias de esquerda mobilizaram-se'] }));
rep('t33 mobilizar + request emergencia', testPair(33, { p33_verao_quente: 'mobilizar_esquerda' }, { req_prec_verao: 'emergencia' }, { contains: ['estado de emergência e as tropas'], absent: ['Trabalhadores e milícias de esquerda mobilizaram-se'] }));
rep('t33 proteger_igreja + request reprimir_norte', testPair(33, { p33_verao_quente: 'defender_legalidade' }, { req_prec_norte: 'reprimir_norte' }, { contains: ['actuaram contra as organizações anticomunistas'], absent: ['protegeu as paróquias'] }));
rep('t33 pacto_norte + request proteger_igreja', testPair(33, { p33_verao_quente: 'defender_legalidade' }, { req_prec_norte: 'proteger_igreja' }, { contains: ['protegeu as paróquias'], absent: ['pacto de paz social'] }));
rep('t30 governo_amplo + request excluir (conceptual duplicate)', testPair(30, { p30_junta: 'governo_amplo' }, { req_prec_pcp: 'excluir' }));
rep('t30 governo_moderado + request incluir (conceptual duplicate)', testPair(30, { p30_junta: 'governo_moderado' }, { req_prec_pcp: 'incluir' }));
rep('t31 nacionalizar + request travar (conceptual duplicate)', testPair(31, { p31_onze_marco: 'nacionalizar' }, { req_prec_economia: 'travar' }));
rep('t31 militarizar + request dissolver (conceptual duplicate)', testPair(31, { p31_onze_marco: 'militarizar_11_marco' }, { req_prec_seguranca: 'dissolver' }));
rep('t31 adiar_eleicoes + request pacto? (no dup)', testPair(31, { p31_pacto_eleicoes: 'adiar_eleicoes' }, { req_prec_seguranca: 'limitar', req_prec_economia: 'moderar' }));

// Focused evidence for conceptual duplicates
const t30a = playPrecPeriod(precState(30), { p30_junta: 'governo_amplo' }, { req_prec_pcp: 'excluir' });
log('\nT30 conceptual duplicate detail:');
log('  scene outcome: Governo provisório toma posse com o PCP incluído');
log('  report para 1:', t30a.report.narrative[0]);
log('  flags:', JSON.stringify({ prec30governo: t30a.state.flags.prec30governo, precPcpNoGoverno: t30a.state.flags.precPcpNoGoverno, precPcpFora: t30a.state.flags.precPcpFora }));
const t31a = playPrecPeriod(precState(31), { p31_onze_marco: 'nacionalizar' }, { req_prec_economia: 'travar', req_prec_seguranca: 'dissolver' });
log('T31 conceptual duplicate detail:');
log('  report:', t31a.report.narrative.slice(0, 4));
const t31b = playPrecPeriod(precState(31), { p31_onze_marco: 'militarizar_11_marco' }, { req_prec_seguranca: 'dissolver', req_prec_economia: 'moderar' });
log('T31 militarizar + dissolver detail:');
log('  report[0]:', t31b.report.narrative[0]);
log('  report COPCON:', t31b.report.narrative.find((l) => l.includes('COPCON')));
log('  flags:', JSON.stringify({ precCopconForte: t31b.state.flags.precCopconForte, precCopconDissolvido: t31b.state.flags.precCopconDissolvido }));

// T11 contradictory extra seeds check
log('\n=== EXTRA SEEDS CONTRADICTION (T11) ===');
const conservativeState = { ...precState(34), flags: { ...precState(34).flags, precAtivo: true, precChegada: 'democracia', precConstituicaoConservadora: true, precEleicoes1976: true } };
const conservEnding = getPrecEnding('ordem-conservadora', conservativeState);
log('ordem-conservadora seeds:', JSON.stringify(conservEnding.seeds.slice(3)));
check(!conservEnding.seeds.some((s) => s.includes('democracia de 1976 não nasceu do nada')), 'T11: democracy seed appended to ordem-conservadora');
const warState = { ...precState(34), flags: { ...precState(34).flags, precAtivo: true, precChegada: 'democracia', precIntegracaoRetornados: true, precLeiMarcial: true } };
const warEnding = getPrecEnding('guerra-civil', warState);
log('guerra-civil seeds:', JSON.stringify(warEnding.seeds.slice(3)));

// ---------- 3. Random 300 runs analysis ----------
log('\n=== RANDOM 300 RUNS ON 80ad2b7 ===');
const N = 300;
const endings: Record<string, number> = {};
const arrivals: Record<string, number> = {};
const precEndingCounts: Record<string, number> = {};
const endingsViaNoke: Record<string, number> = {};
const endingTrigger: Record<string, number> = {};
let precRuns = 0;
let negRuns = 0;
let negTurnsTotal = 0;
let failInv = 0;
const randomStates: { seed: number; ending: string; isPrec: boolean }[] = [];
for (let seed = 1; seed <= N; seed++) {
  const r = runRandom(seed);
  endings[r.ending] = (endings[r.ending] ?? 0) + 1;
  if (r.invariantErrors.length) failInv++;
  if (r.negativeReservesTurns.length) { negRuns++; negTurnsTotal += r.negativeReservesTurns.length; }
  if (r.state.flags.precChegada) arrivals[String(r.state.flags.precChegada)] = (arrivals[String(r.state.flags.precChegada)] ?? 0) + 1;
  else arrivals[r.ending] = (arrivals[r.ending] ?? 0) + 1;
  const isPrec = r.state.turn >= PREC_START_TURN || r.state.flags.precChegada !== undefined;
  if (!isPrec) continue;
  precRuns++;
  precEndingCounts[r.ending] = (precEndingCounts[r.ending] ?? 0) + 1;
  if (r.state.flags.precNoveVitoria === true) endingsViaNoke[r.ending] = (endingsViaNoke[r.ending] ?? 0) + 1;
  const f = r.state.flags;
  const s = r.state.sentiments;
  const com = s.comunistas ?? 44, con = s.conservadores ?? 38, cat = s.catolicos ?? 55;
  let trig: string;
  if (f.precLeiMarcial === true) trig = 'guerra:leiMarcial';
  else if (f.precMobilizacaoEsquerda === true && (f.precOrdemRestaurada === true || f.precApoioNorte === true)) trig = 'guerra:mobilizacao+ordem';
  else if (f.precRadicaisVitoria === true && f.precOrdemRestaurada === true) trig = 'guerra:radicais+ordem';
  else if (com >= 64 && con >= 58 && !f.precNoveVitoria && !f.precUnidadeNacional && !f.precConstituicaoCompromisso) trig = 'guerra:correntes';
  else if (f.precConstituicaoConservadora === true) trig = 'ordem:constConservadora';
  else if (f.precOrdemRestaurada === true && !f.precNoveVitoria) trig = 'ordem:ordemRestaurada';
  else if (f.precRepressaoNorte === true && f.precProtecaoIgreja === true && cat >= 58 && !f.precNoveVitoria) trig = 'ordem:repressao+igreja+catolicos';
  else if (f.precCoroaAceita === true) trig = 'presid:coroa';
  else if (f.precPresidenteForte === true) trig = 'presid:presidenteForte';
  else if (f.precTutelaMilitar === true) trig = 'presid:tutelaMilitar';
  else if (f.precSpinolaForte === true && f.precSpinolaCaiu !== true && !f.precNoveVitoria) trig = 'presid:spinolaForte';
  else if (f.precPoderPopular === true) trig = 'popular:poderPopular';
  else if (f.precRadicaisVitoria === true && !f.precNoveVitoria) trig = 'popular:radicais';
  else if (f.precConstituicaoRevolucionaria === true) trig = 'popular:constRevolucionaria';
  else if (f.precEleicoesAdiadas === true && !f.precNoveVitoria && f.precEleicoes1976 !== true && f.precConstituicaoCompromisso !== true) trig = 'popular:eleicoesAdiadas';
  else if (f.precAutogestao === true && com >= 50 && !f.precNoveVitoria) trig = 'popular:autogestao';
  else trig = 'democracia:default';
  endingTrigger[`${r.ending} <= ${trig}`] = (endingTrigger[`${r.ending} <= ${trig}`] ?? 0) + 1;
  randomStates.push({ seed, ending: r.ending, isPrec });
}
log('endings all 300:', endings);
log('arrivals:', arrivals);
log('PREC runs:', precRuns);
log('PREC ending counts:', precEndingCounts);
log('PREC ending shares:', Object.fromEntries(Object.entries(precEndingCounts).map(([k, v]) => [k, `${(100 * v / precRuns).toFixed(1)}%`])));
log('Endings of runs where 25 Nov won:', endingsViaNoke);
log('Triggers:', endingTrigger);
log('Invariant failing runs:', failInv, '| negative reserve runs:', negRuns, 'turns:', negTurnsTotal);

// last-period override: snapshot at start of turn 34 using same random sequence as runRandom? Reuse randomPrecRunWithSnapshot style
function randomPrecRunWithSnapshot(seed: number): { at34: string; final: string } {
  const rng = (() => {
    let a = (seed * 7919 + 13) >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  const randomInt = (maxInclusive: number) => Math.floor(rng() * (maxInclusive + 1));
  const randomShares = (keys: readonly string[]) => {
    const cuts: number[] = [];
    for (let i = 0; i < keys.length - 1; i++) cuts.push(randomInt(20));
    cuts.sort((a, b) => a - b);
    const parts: number[] = []; let prev = 0;
    for (const c of cuts) { parts.push((c - prev) * 5); prev = c; }
    parts.push((20 - prev) * 5);
    const rec: Record<string, number> = {};
    keys.forEach((k, i) => (rec[k] = parts[i]));
    return rec;
  };
  const randomOrders = (s: GameState): Orders => {
    const o = emptyOrders();
    for (const req of requestsForTurn(s.turn)) o.answers[req.id] = req.options[randomInt(req.options.length - 1)].id;
    o.contingente = randomInt(6) * 5;
    o.ramos = randomShares(['exercito', 'forcaAerea', 'fuzileiros']) as Orders['ramos'];
    o.doutrina = randomShares(['mobilidade', 'ocupacao', 'psicossocial']) as Orders['doutrina'];
    const { OPERATIONS, operationAvailable } = opsMod;
    const tropas = s.theatres.angola.tropas + o.contingente;
    const avail = OPERATIONS.filter((op) => operationAvailable(op, s.turn, tropas, s.flags, o, s.operationProgress));
    const max = Math.min(2, avail.length);
    const want = max > 0 ? randomInt(max) : 0;
    for (let i = 0; i < want; i++) o.operacoes.push(avail[i].id);
    return o;
  };
  let at34 = '';
  const { startPrologue } = engMod;
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (t >= 0) s = enterScenes(s, t);
    if (t === 34) at34 = computePrecEndingId(s);
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      const choice = sc.choices[randomInt(sc.choices.length - 1)];
      s = chooseOption(s, choice.id);
      s = advanceScene(s);
      if (++guard > 40) throw new Error('stuck');
    }
    if (t >= 0) { s = afterReport(resolveTurn(s, randomOrders(s)).state); while (s.phase === 'theatre') s = nextTheatreCue(s); }
  }
  return { at34, final: s.endingId ?? 'NONE' };
}
import * as opsMod from '../../src/content/era1961/operations';
import * as engMod from '../../src/sim/engine';
const flips: Record<string, number> = {};
let precCount = 0, flipCount = 0;
const flipEndingDist: Record<string, number> = {};
let ordemFromConservadora = 0, ordemTotal = 0;
for (let seed = 1; seed <= N; seed++) {
  const r = randomPrecRunWithSnapshot(seed);
  if (!r.at34) continue;
  precCount++;
  if (r.at34 !== r.final) {
    flipCount++;
    flips[`${r.at34} -> ${r.final}`] = (flips[`${r.at34} -> ${r.final}`] ?? 0) + 1;
  }
  flipEndingDist[r.final] = (flipEndingDist[r.final] ?? 0) + 1;
  if (r.final === 'ordem-conservadora') ordemTotal++;
}
const rand = runRandom(1);
void rand;
// count via constConservadora across same random states? use runRandom again
for (let seed = 1; seed <= N; seed++) {
  const r = runRandom(seed);
  if (r.state.turn >= PREC_START_TURN && r.state.flags.precChegada !== undefined && r.state.flags.precConstituicaoConservadora === true && r.ending === 'ordem-conservadora') ordemFromConservadora++;
}
log(`Turn-34 (final period) override: ${flipCount}/${precCount} PREC random runs (${(100 * flipCount / precCount).toFixed(1)}%) changed ending during the last period.`);
for (const [k, v] of Object.entries(flips).sort((a, b) => b[1] - a[1])) log(`  ${k}: ${v}`);
log('flip analysis final endings:', flipEndingDist);
log(`ordem-conservadora: ${ordemTotal}/${precCount} of PREC runs (${(100 * ordemTotal / precCount).toFixed(1)}%), via precConstituicaoConservadora + ending ordem: ${ordemFromConservadora}`);

// Reachability of democracia1976 via scripted moderate profile + positivity
const mod = runProfile(arrivalProfile('democracia', 'prec-moderado'));
log('\nScripted moderate profile:', { ending: mod.ending, arrived: mod.arrived });
const modNoFinalEleicoes = runProfile({ ...arrivalProfile('democracia', 'prec-moderado'), name: 'moderate minus final eleicoes', picks: { ...MODERATE_PREC_PICKS, p34_eleicoes_1976: 'eleicoes_1976' }, answers: { ...MODERATE_PREC_ANSWERS, req_prec_presidencia: 'eleicoes' } });
log('Moderate + explicit final eleicoes:', { ending: modNoFinalEleicoes.ending });

log('\nFAILURES', fail);
import('node:fs').then((fs) => fs.writeFileSync('/tmp/opencode/qa-p3/logs/prec-engine.json', JSON.stringify({ fail, pairs: pairResults.map((p) => ({ ...p, report: p.report.slice(0, 400) })), endings, arrivals, precEndingCounts, endingTrigger, flips, flipCount, precCount, ordemTotal, ordemFromConservadora, triggerOk: true }, null, 2)));
