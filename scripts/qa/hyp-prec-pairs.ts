import { writeFileSync } from 'node:fs';
import { enterScenes, resolveTurn, afterReport, emptyOrders, advanceScene, chooseOption, currentScene } from '../../src/sim/engine';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { isValidGameState } from '../../src/sim/persist';
import {
  legacyStartState, runPrecFrom, REFORM_PICKS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, ARRIVAL_PICKS,
} from './hyp-lib';
import type { GameState } from '../../src/sim/types';

const C_CONST = ['constituicao_compromisso', 'constituicao_revolucionaria', 'constituicao_revisao'] as const;
const R_CONST = ['compromisso', 'revolucionaria', 'revisao'] as const;
const C_ELEC = ['eleicoes_1976', 'tutela_militar', 'presidente_forte_1976'] as const;
const R_ELEC = ['eleicoes', 'tutela', 'presidente'] as const;
const CONST_VALUE: Record<string, string> = {
  constituicao_compromisso: 'compromisso', constituicao_revolucionaria: 'revolucionaria', constituicao_revisao: 'revisao',
  compromisso: 'compromisso', revolucionaria: 'revolucionaria', revisao: 'revisao',
};
const ELEC_VALUE: Record<string, string> = {
  eleicoes_1976: 'eleicoes', tutela_militar: 'tutela', presidente_forte_1976: 'presidente',
  eleicoes: 'eleicoes', tutela: 'tutela', presidente: 'presidente',
};
const CONST_FLAG: Record<string, string> = {
  compromisso: 'precConstituicaoCompromisso', revolucionaria: 'precConstituicaoRevolucionaria', revisao: 'precConstituicaoConservadora',
};
const ELEC_FLAG: Record<string, string> = {
  eleicoes: 'precEleicoes1976', tutela: 'precTutelaMilitar', presidente: 'precPresidenteForte',
};

interface T34Result {
  c: string; r: string; e: string; p: string;
  cConflict: boolean; eConflict: boolean; anyDuplicateConflict: boolean;
  ending: string;
  flags: Record<string, boolean>;
  report: string;
  reportEndingConflict: boolean;
  conflictReasons: string[];
}

function simulateT34(pre34: GameState, c: string, r: string, e: string, p: string, altPicks: Record<string, string> = {}): T34Result {
  let s = enterScenes(pre34, 34);
  const picks: Record<string, string> = {
    ...MODERATE_PREC_PICKS, ...altPicks,
    p34_constituicao: c, p34_eleicoes_1976: e,
  };
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((x) => x.id);
    const want = picks[sc.id];
    const pick = want && ids.includes(want) ? want : ids[0];
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 20) throw new Error('scene loop t34');
  }
  if (s.phase !== 'warroom') throw new Error(`t34 expected warroom got ${s.phase}`);
  const o = emptyOrders();
  o.answers.req_prec_constituicao = r;
  o.answers.req_prec_presidencia = p;
  const res = resolveTurn(s, o);
  if (!isValidGameState(res.state)) throw new Error('invalid t34 report state');
  const fin = afterReport(res.state);
  const ending = fin.endingId ?? computePrecEndingId(res.state);
  const report = res.report.narrative.join(' ');
  const f = fin.flags;
  const cConflict = CONST_VALUE[c] !== CONST_VALUE[r];
  const eConflict = ELEC_VALUE[e] !== ELEC_VALUE[p];
  const reasons: string[] = [];
  if (cConflict) reasons.push(`constituição duplicada contraditória: cena=${CONST_VALUE[c]} vs pedido=${CONST_VALUE[r]}`);
  if (eConflict) reasons.push(`presidência/eleições duplicada contraditória: cena=${ELEC_VALUE[e]} vs pedido=${ELEC_VALUE[p]}`);
  const active = {
    precConstituicaoCompromisso: f.precConstituicaoCompromisso === true,
    precConstituicaoRevolucionaria: f.precConstituicaoRevolucionaria === true,
    precConstituicaoConservadora: f.precConstituicaoConservadora === true,
    precEleicoes1976: f.precEleicoes1976 === true,
    precTutelaMilitar: f.precTutelaMilitar === true,
    precPresidenteForte: f.precPresidenteForte === true,
    precNoveVitoria: f.precNoveVitoria === true,
    precCoroaAceita: f.precCoroaAceita === true,
    precOrdemRestaurada: f.precOrdemRestaurada === true,
    precLeiMarcial: f.precLeiMarcial === true,
    precPoderPopular: f.precPoderPopular === true,
    precRadicaisVitoria: f.precRadicaisVitoria === true,
    precUnidadeNacional: f.precUnidadeNacional === true,
    precAutogestao: f.precAutogestao === true,
    precSpinolaForte: f.precSpinolaForte === true,
    precSpinolaCaiu: f.precSpinolaCaiu === true,
    precChegada: f.precChegada,
  };
  // Report/ending coherence checks.
  const saysCompromise = report.includes('texto de compromisso');
  const saysRevolutionary = report.includes('Constituição consagrou a transição para o socialismo');
  const saysConservative = report.includes('revisão conservadora devolveu propriedade');
  const saysElectionsHeld = report.includes('eleições verdadeiras') || report.includes('Governo eleito tomou posse') || report.includes('País votou nas primeiras legislativas livres');
  const saysTutelage = report.includes('Conselho da Revolução mantém poderes de veto e tutela');
  const saysStrongman = report.includes('poderes excepcionais e governa com um executivo militarizado');
  if (saysCompromise && ending === 'ordem-conservadora') reasons.push('relatório diz Constituição de compromisso, ending=ordem-conservadora');
  if (saysCompromise && ending === 'republica-popular') reasons.push('relatório diz Constituição de compromisso, ending=republica-popular');
  if (saysCompromise && ending === 'guerra-civil') reasons.push('relatório diz Constituição de compromisso, ending=guerra-civil');
  if (saysRevolutionary && !['republica-popular', 'guerra-civil'].includes(ending)) reasons.push(`relatório diz Constituição revolucionária, ending=${ending}`);
  if (saysRevolutionary && active.precEleicoes1976) reasons.push('relatório diz Constituição revolucionária e também eleições livres de 1976');
  if (saysConservative && ending !== 'ordem-conservadora' && ending !== 'guerra-civil') reasons.push(`relatório diz revisão conservadora, ending=${ending}`);
  if (active.precTutelaMilitar && ending === 'democracia1976') reasons.push('tutela militar (democracia de fachada no relatório) -> ending democracia1976');
  if (saysTutelage && ending !== 'ordem-conservadora' && ending !== 'presidencialismo-spinolista' && ending !== 'guerra-civil' && ending !== 'republica-popular') reasons.push(`relatório descreve tutela militar -> ending=${ending}`);
  if (saysStrongman && ending === 'democracia1976') reasons.push('relatório descreve Presidente forte/tutor -> ending democracia1976');
  if (saysElectionsHeld && ending === 'republica-popular') reasons.push('relatório diz eleições livres/PS venceu -> ending republica-popular');
  if (saysElectionsHeld && ending === 'guerra-civil') reasons.push('relatório diz eleições livres -> ending guerra-civil');
  if (saysElectionsHeld && active.precTutelaMilitar && ending === 'democracia1976') reasons.push('relatório diz eleições verdadeiras mas também tutela militar -> ending democracia1976');
  if (active.precPoderPopular && saysElectionsHeld && ending === 'republica-popular') reasons.push('poder popular + relatório de eleições livres 1976 -> ending republica-popular');
  if (cConflict && saysCompromise && ending === 'ordem-conservadora') { /* already */ }
  if (eConflict && active.precEleicoes1976 && active.precTutelaMilitar && ending === 'democracia1976') reasons.push('eleições + tutela simultâneas -> ending democracia1976');
  if (active.precEleicoes1976 && active.precTutelaMilitar && ending === 'democracia1976') reasons.push('eleições + tutela simultâneas -> ending democracia1976');
  if (active.precEleicoes1976 && active.precPresidenteForte && ending === 'democracia1976') reasons.push('eleições + Presidente forte simultâneos -> ending democracia1976');
  if (active.precTutelaMilitar && saysStrongman && ending === 'democracia1976') reasons.push('tutela + Presidente forte simultâneos -> ending democracia1976');
  return {
    c, r, e, p, cConflict, eConflict, anyDuplicateConflict: cConflict || eConflict,
    ending, flags: active as any, report, reportEndingConflict: reasons.length > 0, conflictReasons: [...new Set(reasons)],
  };
}

function pre34Moderate(arrival: 'abril' | 'acordo' | 'democracia', overPicks: Record<string, string> = {}, overAnswers: Record<string, string> = {}): GameState {
  const s30 = legacyStartState(arrival, 30);
  const picks = { ...MODERATE_PREC_PICKS, ...overPicks };
  const answers = { ...MODERATE_PREC_ANSWERS, ...overAnswers };
  const r = runPrecFrom(s30, picks, answers, 30);
  if (!r.startStates[34]) throw new Error('no startStates[34]');
  return r.startStates[34];
}

function runMatrix(name: string, pre34: GameState, altPicks: Record<string, string> = {}) {
  const rows: T34Result[] = [];
  for (const c of C_CONST) for (const r of R_CONST) for (const e of C_ELEC) for (const p of R_ELEC) {
    rows.push(simulateT34(pre34, c, r, e, p, altPicks));
  }
  return { name, pre34Flags: pre34.flags, rows };
}

console.log('=== PREC TURN-34 EXHAUSTIVE PAIRS (81 combinations per context) ===');
let base30: GameState;
try {
  base30 = legacyStartState('democracia', 30);
  console.log('legacyStartState(democracia) OK: precChegada=', base30.flags.precChegada, 'sentiments=', JSON.stringify(base30.sentiments));
} catch (e) {
  console.error('legacyStartState FAILED:', (e as Error).message);
  throw e;
}
const pre34ByArrival: Record<string, GameState> = {};
for (const a of ['abril', 'acordo', 'democracia'] as const) {
  const s30 = legacyStartState(a, 30);
  const r = runPrecFrom(s30, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, 30);
  pre34ByArrival[a] = r.startStates[34];
  console.log(`pre34[${a}]: sentiments=${JSON.stringify(Object.fromEntries(Object.entries(r.startStates[34].sentiments).map(([k, v]) => [k, Math.round(v * 10) / 10])))} played=${r.startStates[34].playedScenes.filter((x) => x.startsWith('prec_')).join(',') || '-'}`);
}

// Contexts: arrival variants + 25 Nov variants (built from moderate pre-33 picks).
const contexts: { name: string; pre34: GameState; altPicks?: Record<string, string> }[] = [
  { name: 'base_democracia', pre34: pre34ByArrival.democracia },
  { name: 'base_abril', pre34: pre34ByArrival.abril },
  { name: 'base_acordo', pre34: pre34ByArrival.acordo },
  { name: '25nov_nove_vitoria', pre34: pre34Moderate('democracia', { p33_25_novembro: 'nove_vitoria' }) },
  { name: '25nov_negociar', pre34: pre34Moderate('democracia', { p33_25_novembro: 'negociar_25' }) },
  { name: '25nov_radicais', pre34: pre34Moderate('democracia', { p33_25_novembro: 'apoiar_radicais' }) },
];
const allContexts: Record<string, ReturnType<typeof runMatrix>> = {};
for (const ctx of contexts) {
  const m = runMatrix(ctx.name, ctx.pre34, ctx.altPicks ?? {});
  allContexts[ctx.name] = m;
  const endings: Record<string, number> = {};
  let dupConflict = 0; let reportConflict = 0; let tutelaDem = 0;
  for (const row of m.rows) {
    endings[row.ending] = (endings[row.ending] ?? 0) + 1;
    if (row.anyDuplicateConflict) dupConflict++;
    if (row.reportEndingConflict) reportConflict++;
    if (row.flags.precTutelaMilitar && row.ending === 'democracia1976') tutelaDem++;
  }
  console.log(`\n[${ctx.name}] endings=${JSON.stringify(endings)} duplicate-conflict=${dupConflict}/81 report/ending-conflict=${reportConflict}/81 tutela->democracia1976=${tutelaDem}`);
}

// Distinct row signatures across base arrival contexts.
const base = allContexts.base_democracia.rows;
const sig = (r: T34Result) => `${r.c}/${r.r}/${r.e}/${r.p} => ${r.ending} [${Object.entries(r.flags).filter(([, v]) => v === true).map(([k]) => k).join(',')}]`;
for (const name of ['base_abril', 'base_acordo']) {
  const other = allContexts[name].rows;
  const diffs = base.filter((r, i) => sig(r) !== sig(other[i]));
  console.log(`Base democracia vs ${name}: differing endings/flags on ${diffs.length}/81 combos`);
}

// Aggregate 81 matrix rows by (const conflict, election conflict) and ending.
const agg: Record<string, Record<string, number>> = {};
for (const row of base) {
  const key = `const:${row.cConflict ? 'CONFLITO' : 'igual'}|elec:${row.eConflict ? 'CONFLITO' : 'igual'}`;
  agg[key] ??= {};
  agg[key][row.ending] = (agg[key][row.ending] ?? 0) + 1;
}
console.log('\n[base_democracia] Aggregated by duplicate-lever agreement:');
for (const [k, v] of Object.entries(agg)) console.log(`  ${k}: ${JSON.stringify(v)}`);

// Full 81-row summary for base_democracia, compact.
console.log('\n--- BASE_DEMOCRACIA 81 ROWS (c/r/e/p -> ending; conflict flags) ---');
for (const row of base) {
  const flagsOn = [row.flags.precConstituicaoCompromisso && 'comp', row.flags.precConstituicaoRevolucionaria && 'rev', row.flags.precConstituicaoConservadora && 'cons', row.flags.precEleicoes1976 && 'elei', row.flags.precTutelaMilitar && 'tutela', row.flags.precPresidenteForte && 'pres'].filter(Boolean).join('+');
  const tags: string[] = [];
  if (row.cConflict) tags.push('C-CONFLITO');
  if (row.eConflict) tags.push('E-CONFLITO');
  if (row.flags.precTutelaMilitar && row.ending === 'democracia1976') tags.push('TUTELA->DEMOCRACIA');
  console.log(`${row.c}/${row.r} | ${row.e}/${row.p} -> ${row.ending} | ${flagsOn} | ${tags.join(',') || '-'}`);
}

writeFileSync('/tmp/opencode/hyp-logs/prec-pairs.json', JSON.stringify({ contexts: Object.fromEntries(Object.entries(allContexts).map(([k, v]) => [k, { pre34Flags: v.pre34Flags, rows: v.rows.map((r) => ({ ...r, report: undefined })) }])) }, null, 2));
console.log('\nJSON written: /tmp/opencode/hyp-logs/prec-pairs.json');
