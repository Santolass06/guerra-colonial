import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN, LEGACY_LAST_TURN,
  nextTheatreCue, guidedOrdersFor, convertToPrec, emptyOrders as eo,
} from '../../src/sim/engine';
import { METER_KEYS, type GameState, type Orders } from '../../src/sim/types';
import { requestsForTurn, REQUESTS } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable, MAX_OPERATIONS } from '../../src/content/era1961/operations';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { mulberry32 } from '../../src/sim/rng';
import { randomInt, randomOrdersFor } from './random-orders';
import { computeEndingId, coupRisk, reformScore, hardScore, getEnding, computeSuccessor } from '../../src/content/era1961/endings';
import { computePrecEndingId, isPositiveDemocracySettlement, normalizePrecFinalFlags, precPathAt34, PREC_ENDINGS } from '../../src/content/era1974/endings';
import { isValidGameState } from '../../src/sim/persist';
import { GUIDED_SCENE_CHOICES, GUIDED_REQUEST_CHOICES } from '../../src/content/guided';
import { EN_REQUESTS } from '../../src/content/era1961/en';
import { REFORM_PICKS, REFORM_MANDATE_ANSWERS, HARDLINE_PICKS, HARDLINE_ANSWERS, ARRIVAL_PICKS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS } from './profiles';

const out: Record<string, unknown> = {};
const fail: string[] = [];
const ok = (cond: boolean, msg: string) => { if (!cond) fail.push(msg); };

// ============ A. Guided full 35-turn run ============
{
  let s: GameState = { ...startPrologue(createInitialState(1961)), guided: true };
  const scenesSeen: string[] = [];
  const altSeen: string[] = [];
  const invalidOrders: string[] = [];
  const perTurn: any[] = [];
  const playScenes = () => {
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      const pick = GUIDED_SCENE_CHOICES[sc.id];
      if (!pick || !sc.choices.some((c) => c.id === pick)) throw new Error(`bad guided pick ${sc.id}:${pick}`);
      s = chooseOption(s, pick); s = advanceScene(s);
      if (++guard > 60) throw new Error('guided loop');
    }
  };
  s = enterScenes(s, -1);
  for (const id of s.sceneQueue) { scenesSeen.push(id); if (/^(alt_|prec_)/.test(id) && !PREC_ALT_SCENES.every(()=>true)) {} if (ALT_SCENES.some(a=>a.id===id) || PREC_ALT_SCENES.some(a=>a.id===id)) altSeen.push(id); }
  playScenes();
  let turns = 0;
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    s = enterScenes(s, t);
    for (const id of s.sceneQueue) { scenesSeen.push(id); if (ALT_SCENES.some(a=>a.id===id) || PREC_ALT_SCENES.some(a=>a.id===id)) altSeen.push(id); }
    playScenes();
    const o = guidedOrdersFor(s);
    const errs = validateOrders(s, o);
    if (errs.length) invalidOrders.push(`t${t}: ${errs.join('; ')}`);
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    perTurn.push({ t, reservas: Math.round(s.reservas), ops: o.operacoes, theatreOps: Object.keys(res.state.operationProgress ?? {}) });
    turns++;
  }
  const grades: Record<string, string> = {};
  for (const [id, p] of Object.entries(s.operationProgress ?? {})) grades[id] = (p as any).grade;
  const guided = {
    turns, phase: s.phase, turn: s.turn, ending: s.endingId, guidedFlag: s.guided,
    reports: s.reports.length, scenesSeen: scenesSeen.length, altSeen, invalidOrders,
    endingValue: Number(s.flags.precLegitimidade), guerraPerdida: s.flags.precGuerraPerdida ?? null,
    crise: s.flags.precCriseFinanceira ?? null, preLegit: s.flags.precLegitimidade,
    reservas: s.reservas, angola: s.theatres.angola, grades,
    positiveSettlement: isPositiveDemocracySettlement(s.flags),
    valid: isValidGameState(s),
  };
  out.guided = guided;
  ok(turns === 35, `guided turns ${turns}`);
  ok(s.phase === 'epilogue' && s.turn === LAST_TURN, 'guided not epilogue/34');
  ok(s.endingId === 'democracia1976', `guided ending ${s.endingId}`);
  ok(altSeen.length === 0, `guided alt seen ${altSeen}`);
  ok(invalidOrders.length === 0, `guided invalid orders ${invalidOrders}`);
  ok(s.guided === true, 'guided flag lost');
  ok(isValidGameState(s), 'guided final invalid state');
  ok(isPositiveDemocracySettlement(s.flags), 'guided final not positive settlement');
  for (const opId of Object.keys(s.operationProgress ?? {})) {
    // historical plans resolve historico (some ops not launched by guided policy have no progress)
  }
  const guidedScenes = GUIDED_SCENE_CHOICES;
  const badGrades = Object.entries(grades).filter(([, g]) => g !== 'historico');
  ok(badGrades.length === 0, `guided non-historico grades ${JSON.stringify(badGrades)}`);
  console.log('GUIDED', JSON.stringify(guided, null, 2));
}

// ============ B. 300 random runs instrumented ============
function runRandomInstrumented(seed: number) {
  const rng = mulberry32(seed * 7919 + 13);
  const requestsPicked: Record<string, string> = {};
  const scenesPicked: Record<string, string> = {};
  const altSeen: string[] = [];
  const invariantErrors: string[] = [];
  const negativeTurns: number[] = [];
  const crisisEntries: number[] = [];
  const warningsText: string[] = [];
  let wasCrisis = false; let everCrisis = false; let everBankrupt = false; let maxDeficitRun = 0; let recoveredCrisis = false;
  let negativeWarningMissing = 0; let crisisWarningMissing = 0;
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  const check = (st: GameState, label: string) => {
    for (const k of METER_KEYS) {
      if (!Number.isFinite(st.meters[k]) || st.meters[k] < 0 || st.meters[k] > 100) invariantErrors.push(`${label}: ${k}=${st.meters[k]}`);
    }
    for (const [k, v] of Object.entries(st.sentiments)) if (!Number.isFinite(v) || v < 0 || v > 100) invariantErrors.push(`${label}: sentiment ${k}=${v}`);
    for (const [tid, t] of Object.entries(st.theatres)) for (const f of ['controlo','guerrilha','apoio','equipamento','comando']) {
      const v = (t as any)[f]; if (!Number.isFinite(v) || v < 0 || v > 100) invariantErrors.push(`${label}: ${tid}.${f}=${v}`);
    }
    if (!Number.isFinite(st.reservas)) invariantErrors.push(`${label}: NaN reservas`);
    if (!isValidGameState(st)) invariantErrors.push(`${label}: invalid state ${st.phase} t${st.turn}`);
  };
  let at34: string | null = null;
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (t >= 0) s = enterScenes(s, t);
    if (t === 34) at34 = computePrecEndingId(s);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altSeen.push(id);
    }
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      const ch = sc.choices[randomInt(rng, sc.choices.length - 1)];
      scenesPicked[sc.id] = ch.id;
      s = chooseOption(s, ch.id); s = advanceScene(s);
      if (++guard > 40) throw new Error('stuck');
    }
    if (t >= 0) {
      const o = randomOrdersFor(s, mulberry32(seed * 104729 + s.turn * 17 + 7), seed);
      for (const [rid, oid] of Object.entries(o.answers)) requestsPicked[rid] = oid;
      if (validateOrders(s, o).length) throw new Error(`invalid orders seed ${seed} t${t}`);
      const res = resolveTurn(s, o);
      const negWarn = res.report.warnings.some((w) => w.includes('Reservas') || w.includes('reservas do Tesouro ficaram negativas'));
      if (t < PREC_START_TURN && res.state.reservas < 0 && !negWarn) negativeWarningMissing++;
      s = afterReport(res.state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
      check(s, `seed${seed}/t${t}`);
      if (s.reservas < 0) negativeTurns.push(t);
      if (s.reservas < -4000) everBankrupt = true;
      const crisis = s.flags.criseTesouro === true;
      if (crisis) everCrisis = true;
      if (crisis && !wasCrisis) { crisisEntries.push(t); }
      if (!crisis && wasCrisis) recoveredCrisis = true;
      if (wasCrisis && crisis) {
        const crisisWarn = res.report.warnings.some((w) => w.includes('Tesouro entrou em crise'));
        // warning only on transition turn; fine
      }
      if (crisis && !wasCrisis && !res.report.warnings.some((w) => w.includes('Tesouro entrou em crise'))) crisisWarningMissing++;
      wasCrisis = crisis;
      const dq = typeof s.flags.deficitQuarters === 'number' ? s.flags.deficitQuarters : 0;
      maxDeficitRun = Math.max(maxDeficitRun, dq);
    }
  }
  return {
    seed, state: s, ending: s.endingId ?? 'NONE', requestsPicked, scenesPicked, altSeen, invariantErrors, negativeTurns,
    crisisEntries, everCrisis, everBankrupt, recoveredCrisis, maxDeficitRun, negativeWarningMissing, crisisWarningMissing,
    at34, positiveSettlement: isPositiveDemocracySettlement(s.flags), reservas: s.reservas,
  };
}

const endings: Record<string, number> = {};
const arrivals: Record<string, number> = {};
const altCounts: Record<string, number> = {};
const reqOpts = new Map<string, Set<string>>();
const sceneChoices = new Map<string, Set<string>>();
let invariantRuns = 0; let negRuns = 0; let negTotal = 0; let crisisRuns = 0; let crisisEvents = 0;
let bankruptRuns = 0; let recoveredRuns = 0; let negWarnMissing = 0; let crisisWarnMissing = 0;
let demoNoPositive = 0; let demoFallbackLike = 0; let demoTotal = 0;
const flips: Record<string, number> = {}; let precRuns = 0; let flipCount = 0;
const precNoSettlement: Record<string, number> = {};
const demoLegit: number[] = []; const crisisEndings: Record<string, number> = {};
for (let seed = 1; seed <= 300; seed++) {
  const r = runRandomInstrumented(seed);
  endings[r.ending] = (endings[r.ending] ?? 0) + 1;
  if (r.state.flags.precChegada) { const k = String(r.state.flags.precChegada); arrivals[k] = (arrivals[k] ?? 0) + 1; }
  else arrivals[r.ending] = (arrivals[r.ending] ?? 0) + 1;
  for (const a of r.altSeen) altCounts[a] = (altCounts[a] ?? 0) + 1;
  for (const [rid, oid] of Object.entries(r.requestsPicked)) { if (!reqOpts.has(rid)) reqOpts.set(rid, new Set()); reqOpts.get(rid)!.add(oid); }
  for (const [sid, cid] of Object.entries(r.scenesPicked)) { if (!sceneChoices.has(sid)) sceneChoices.set(sid, new Set()); sceneChoices.get(sid)!.add(cid); }
  if (r.invariantErrors.length) invariantRuns++;
  if (r.negativeTurns.length) { negRuns++; negTotal += r.negativeTurns.length; }
  if (r.everCrisis) { crisisRuns++; crisisEndings[r.ending] = (crisisEndings[r.ending] ?? 0) + 1; }
  crisisEvents += r.crisisEntries.length;
  if (r.everBankrupt) bankruptRuns++;
  if (r.recoveredCrisis) recoveredRuns++;
  negWarnMissing += r.negativeWarningMissing; crisisWarnMissing += r.crisisWarningMissing;
  if (r.ending === 'democracia1976') {
    demoTotal++;
    if (!r.positiveSettlement) demoNoPositive++;
    if (r.state.flags.precLegitimidade !== undefined) demoLegit.push(Number(r.state.flags.precLegitimidade));
  }
  if (r.at34) {
    precRuns++;
    if (r.at34 !== r.ending) { flipCount++; flips[`${r.at34} -> ${r.ending}`] = (flips[`${r.at34} -> ${r.ending}`] ?? 0) + 1; }
    if (r.ending !== 'democracia1976') precNoSettlement[r.ending] = (precNoSettlement[r.ending] ?? 0) + 1;
  }
}
const allScenes = [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES];
const seenScenes = new Set(sceneChoices.keys());
const missingScenes = allScenes.filter((sc) => !seenScenes.has(sc.id)).map((sc) => sc.id);
const missingChoices: string[] = [];
let totalChoices = 0;
for (const sc of allScenes) for (const c of sc.choices) { totalChoices++; if (!sceneChoices.get(sc.id)?.has(c.id)) missingChoices.push(`${sc.id}:${c.id}`); }
const missingOpts: string[] = []; let totalOpts = 0;
for (let t = 0; t <= LAST_TURN; t++) for (const rq of requestsForTurn(t)) for (const o of rq.options) {
  totalOpts++; if (!reqOpts.get(rq.id)?.has(o.id)) missingOpts.push(`${rq.id}:${o.id}`);
}
out.random300 = {
  endings, arrivals, altCounts, invariantRuns,
  negative: { runs: negRuns, turns: negTotal, negWarnMissing },
  crisis: { runs: crisisRuns, events: crisisEvents, bankruptRuns, recoveredRuns, crisisWarnMissing, crisisEndings },
  democracia1976: { count: demoTotal, withoutPositiveSettlement: demoNoPositive, legitimidades: demoLegit.sort((a,b)=>a-b) },
  prec: { runs: precRuns, flips: flipCount, overridePct: Number((100 * flipCount / precRuns).toFixed(1)), flipDetail: flips },
  requestOptionCoverage: `${totalOpts - missingOpts.length}/${totalOpts}`, missingOpts,
  sceneCoverage: `${new Set(allScenes.map(s=>s.id)).size - missingScenes.length}/${new Set(allScenes.map(s=>s.id)).size}`, missingScenes,
  choiceCoverage: `${totalChoices - missingChoices.length}/${totalChoices}`, missingChoices,
};
ok(invariantRuns === 0, `invariant runs ${invariantRuns}`);
ok(Object.values(endings).filter((n) => n > 0).length === 7, 'not all 7 endings');
const families = ['punho','junta','democracia1976','republica-popular','ordem-conservadora','guerra-civil','presidencialismo-spinolista'];
for (const f of families) {
  const pct = (endings[f] ?? 0) / 300 * 100;
  ok((endings[f] ?? 0) >= 15, `family ${f} ${pct.toFixed(1)}% <5%`);
  ok((endings[f] ?? 0) <= 105, `family ${f} ${pct.toFixed(1)}% >35%`);
}
ok(flipCount / precRuns < 0.40, `turn-34 override ${flipCount}/${precRuns}`);
ok(demoNoPositive === 0, `democracia1976 without positive settlement ${demoNoPositive}`);
ok(negWarnMissing === 0, `negative reserves warning missing ${negWarnMissing}`);
ok(crisisWarnMissing === 0, `crisis warning missing ${crisisWarnMissing}`);
ok(missingOpts.length === 0, `request option coverage missing ${missingOpts.length}`);
console.log('RANDOM300', JSON.stringify(out.random300, null, 2));

// ============ C. PREC probes ============
const precBase = (flags: Record<string, boolean | number | string>, sentiments: Record<string, number> = {}): GameState => {
  const b = createInitialState(1961);
  return {
    ...b, phase: 'briefing', turn: 34,
    flags: { precAtivo: true, precChegada: 'abril', ...flags },
    sentiments: { monarquicos: 18, catolicos: 55, republicanos: 46, comunistas: 44, conservadores: 38, retornados: 42, ...sentiments },
    playedScenes: ['p_santa_maria'],
  };
};
const positiveFlags = { precNoveVitoria: true, precConstituicaoCompromisso: true, precEleicoes1976: true, precLegitimidade: 80 };
const gate: Record<string, string> = {
  positive: computePrecEndingId(precBase(positiveFlags)),
  negotiated: computePrecEndingId(precBase({ ...positiveFlags, precNoveVitoria: false, precNoveNegociado: true })),
  noNove: computePrecEndingId(precBase({ ...positiveFlags, precNoveVitoria: false })),
  noEleicoes: computePrecEndingId(precBase({ ...positiveFlags, precEleicoes1976: false })),
  noCompromisso: computePrecEndingId(precBase({ ...positiveFlags, precConstituicaoCompromisso: false })),
  constRev: computePrecEndingId(precBase({ ...positiveFlags, precConstituicaoCompromisso: false, precConstituicaoRevolucionaria: true })),
  constCons: computePrecEndingId(precBase({ ...positiveFlags, precConstituicaoCompromisso: false, precConstituicaoConservadora: true })),
  guerraPerdida: computePrecEndingId(precBase({ ...positiveFlags, precGuerraPerdida: true })),
  criseFinanceira: computePrecEndingId(precBase({ ...positiveFlags, precCriseFinanceira: true })),
  legit54: computePrecEndingId(precBase({ ...positiveFlags, precLegitimidade: 54 })),
  legit55: computePrecEndingId(precBase({ ...positiveFlags, precLegitimidade: 55 })),
  tutela: computePrecEndingId(precBase({ ...positiveFlags, precTutelaMilitar: true })),
  presidenteForte: computePrecEndingId(precBase({ ...positiveFlags, precPresidenteForte: true })),
  coroa: computePrecEndingId(precBase({ ...positiveFlags, precCoroaAceita: true })),
  autogestao25nov: computePrecEndingId(precBase({ ...positiveFlags, precAutogestao: true })),
  leiMarcialAlone: computePrecEndingId(precBase({ precLeiMarcial: true }, { conservadores: 20, comunistas: 20 })),
  leiMarcialSettlement: computePrecEndingId(precBase({ ...positiveFlags, precLeiMarcial: true })),
  leiMarcialCons: computePrecEndingId(precBase({ precLeiMarcial: true, precConstituicaoConservadora: true, precEleicoes1976: true })),
  leiMarcialRev: computePrecEndingId(precBase({ precLeiMarcial: true, precConstituicaoRevolucionaria: true, precEleicoes1976: true })),
  leiMarcialTutela: computePrecEndingId(precBase({ precLeiMarcial: true, precTutelaMilitar: true })),
  fallbackEmpty: computePrecEndingId(precBase({})),
  fallbackCons: computePrecEndingId(precBase({}, { conservadores: 50 })),
  fallbackCatCons: computePrecEndingId(precBase({}, { catolicos: 66, conservadores: 46, comunistas: 40 })),
  fallbackCom: computePrecEndingId(precBase({}, { conservadores: 30, catolicos: 40, comunistas: 50 })),
  fallbackPres: computePrecEndingId(precBase({}, { conservadores: 30, catolicos: 40, comunistas: 30 })),
};
out.precGate = gate;
ok(gate.positive === 'democracia1976', 'gate positive');
ok(gate.negotiated === 'democracia1976', 'gate negotiated');
for (const k of ['noNove','noEleicoes','guerraPerdida','criseFinanceira','legit54','tutela','presidenteForte','coroa','autogestao25nov']) ok(gate[k] !== 'democracia1976', `gate ${k} still democracy`);
ok(gate.constRev === 'republica-popular', `gate constRev ${gate.constRev}`);
ok(gate.constCons === 'ordem-conservadora', `gate constCons ${gate.constCons}`);
ok(gate.legit55 === 'democracia1976', 'gate legit55');
ok(gate.fallbackEmpty === 'presidencialismo-spinolista', 'fallback empty pretending democracy');
ok(gate.leiMarcialAlone === 'guerra-civil', 'lei marcial alone should be civil war');
ok(gate.leiMarcialSettlement === 'democracia1976', 'lei marcial + positive settlement');

// Natural full-run PREC probes using moderate arrival profile
type ProfileSim = { picks?: Record<string,string>; answers?: Record<string,string>; answerRule?: 'cheapest'|'first'|'last'|'priciest'; contingente?: (t:number,s:GameState)=>number; ops?: 'none'|'all'|'historical'; defaultPick?: 'first'|'last' };
function playFull(label: string, p: ProfileSim, seed = 1961) {
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  const runScenes = () => {
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      const pick = p.picks?.[sc.id] ?? (p.defaultPick === 'last' ? sc.choices[sc.choices.length-1].id : sc.choices[0].id);
      if (!sc.choices.some(c => c.id === pick)) throw new Error(`${label}: bad pick ${sc.id}:${pick}`);
      s = chooseOption(s, pick); s = advanceScene(s);
      if (++guard > 80) throw new Error('loop');
    }
  };
  runScenes();
  let report29: GameState | null = null;
  let briefing30: GameState | null = null;
  for (let t = 0; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    s = enterScenes(s, t); runScenes();
    if (s.phase !== 'warroom') throw new Error(`${label}: not warroom t${t} phase=${s.phase}`);
    const o = emptyOrders();
    for (const r of requestsForTurn(t)) {
      const ids = r.options.map(x=>x.id);
      let pick = p.answers?.[r.id];
      if (!pick) {
        const sorted = [...r.options];
        if (p.answerRule === 'first') pick = sorted[0].id;
        else if (p.answerRule === 'last') pick = sorted[sorted.length-1].id;
        else if (p.answerRule === 'priciest') pick = sorted.sort((a,b)=>b.cost-a.cost)[0].id;
        else pick = sorted.sort((a,b)=>a.cost-b.cost)[0].id;
      }
      if (!ids.includes(pick)) pick = ids[0];
      o.answers[r.id] = pick;
    }
    if (t < PREC_START_TURN) {
      o.contingente = p.contingente ? p.contingente(t, s) : 0;
      const tropas = s.theatres.angola.tropas + o.contingente;
      const avail = OPERATIONS.filter(op => operationAvailable(op, t, tropas, s.flags, o, s.operationProgress));
      if (p.ops === 'all') { for (const op of avail) if (o.operacoes.length < 2) o.operacoes.push(op.id); }
      else if (p.ops === 'historical') {
        for (const id of ['op_norte','op_fronteira','op_aldeamentos','op_guine_patrulhas','op_tridente','op_aguia','op_grifo','op_tete','op_mar_verde','op_no_gordio']) {
          const op = OPERATIONS.find(x=>x.id===id)!;
          if (avail.some(a=>a.id===id) && o.operacoes.length < 2) o.operacoes.push(id);
        }
      }
    }
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`${label} t${t}: ${errs.join('; ')}`);
    const res = resolveTurn(s, o);
    if (t === 29) report29 = res.state;
    s = afterReport(res.state);
    if (t === 29 && s.turn === 30) briefing30 = s;
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  return { ending: s.endingId, state: s, report29, briefing30 };
}

function precProbe(label: string, picks: Record<string,string>, answers: Record<string,string>) {
  const p = {
    picks: { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, ...picks },
    answers: { ...REFORM_MANDATE_ANSWERS, ...MODERATE_PREC_ANSWERS, ...answers },
    answerRule: 'cheapest' as const,
    contingente: (t: number) => (t === 0 ? 15 : t <= 4 ? 5 : 0),
    ops: 'historical' as const,
  };
  const r = playFull(label, p);
  const lastReport = r.state.reports[r.state.reports.length - 1];
  return { label, ending: r.ending, arrived: r.briefing30?.flags.precChegada, narrative: lastReport.narrative, warnings: lastReport.warnings, flags: {
    nove: r.state.flags.precNoveVitoria, negociado: r.state.flags.precNoveNegociado, autogestao: r.state.flags.precAutogestao, leiMarcial: r.state.flags.precLeiMarcial,
    unidade: r.state.flags.precUnidadeNacional, compromisso: r.state.flags.precConstituicaoCompromisso, eleicoes: r.state.flags.precEleicoes1976, constRev: r.state.flags.precConstituicaoRevolucionaria, constCons: r.state.flags.precConstituicaoConservadora,
  }, endingText: getEnding(r.ending as any, r.state).title };
}
const natAutogestao25 = precProbe('autogestao + 25nov', { prec_guerra_civil: 'autogestao', p33_25_novembro: 'nove_vitoria' }, {});
const natLeiMarcial = precProbe('lei_marcial moderate', { prec_guerra_civil: 'lei_marcial' }, {});
const natLeiMarcialNoSettle = precProbe('lei_marcial + reaction t34', { prec_guerra_civil: 'lei_marcial', p34_constituicao: 'constituicao_revolucionaria', p34_eleicoes_1976: 'tutela_militar' }, { req_prec_constituicao: 'revolucionaria', req_prec_presidencia: 'tutela' });
out.precNatural = { natAutogestao25, natLeiMarcial, natLeiMarcialNoSettle };
// natural alt-event firing for autogestao+25nov is covered by gc-part4-prec-natural.ts (triggered state)
ok(natLeiMarcialNoSettle.ending !== 'democracia1976', 'lei_marcial without positive settlement became democracy');

// Inheritance probes: three real legacy trajectories
const reformPicks = { ...REFORM_PICKS };
const healthy = playFull('healthy-arrival', {
  picks: { ...ARRIVAL_PICKS.democracia },
  answers: { ...REFORM_MANDATE_ANSWERS },
  answerRule: 'cheapest',
  contingente: (t) => (t === 0 ? 15 : t <= 4 ? 5 : 0),
  ops: 'historical',
});
const passive = playFull('passive-collapse', {
  picks: { ...reformPicks },
  answers: {},
  answerRule: 'last',
  contingente: () => 0,
  ops: 'none',
});
const maxExhaust = playFull('max-exhaust', {
  picks: { ...reformPicks, t29_abril: 'entrega' },
  answers: {},
  answerRule: 'first',
  contingente: (_t, s) => Math.max(0, Math.min(15, Math.floor((60 - s.theatres.angola.tropas) / 5) * 5)),
  ops: 'all',
});
function precSummary(r: ReturnType<typeof playFull>) {
  const b30 = r.briefing30!;
  const f = b30.flags;
  return {
    ending: r.ending, arrived: f.precChegada, reservas: r.report29?.reservas,
    angola: r.report29?.theatres.angola, guine: r.report29?.theatres.guine, moz: r.report29?.theatres.mocambique,
    crisisFlag: f.criseTesouro ?? null, bankrupt: r.report29 ? r.report29.reservas < -4000 : null,
    precLegadoGuerra: f.precLegadoGuerra, precLegadoDivida: f.precLegadoDivida, precLegitimidade: f.precLegitimidade,
    precGuerraPerdida: f.precGuerraPerdida ?? null, precCriseFinanceira: f.precCriseFinanceira ?? null, precTesouroSaudavel: f.precTesouroSaudavel ?? null,
    startCurrents: b30.sentiments,
  };
}
out.inheritance = { healthy: precSummary(healthy), passive: precSummary(passive), maxExhaust: precSummary(maxExhaust) };
ok(healthy.ending === 'democracia1976', `healthy ending ${healthy.ending}`);
ok(healthy.briefing30?.flags.precTesouroSaudavel === true && healthy.briefing30?.flags.precGuerraPerdida === undefined && healthy.briefing30?.flags.precCriseFinanceira === undefined, 'healthy inheritance flags');
ok(Number(healthy.briefing30?.flags.precLegitimidade) >= 55, `healthy legitimacy ${healthy.briefing30?.flags.precLegitimidade}`);
ok(passive.briefing30?.flags.precGuerraPerdida === true, 'passive not guerra perdida');
ok(passive.ending !== 'democracia1976', `passive ended ${passive.ending}`);
ok(maxExhaust.briefing30?.flags.precCriseFinanceira === true, 'max exhaust not crise financeira');
ok(Number(maxExhaust.briefing30?.flags.precLegadoDivida) > 0, 'max exhaust debt 0');
ok(maxExhaust.ending !== 'democracia1976', `max exhaust ended ${maxExhaust.ending}`);
ok(Number(passive.briefing30?.flags.precLegitimidade) < 55, `passive legit ${passive.briefing30?.flags.precLegitimidade}`);

// Locked-path normalisation probe
{
  const locked = precBase({ precCaminho: 'ordem-conservadora', precPretecaoIgreja: true, precConstituicaoCompromisso: true, precEleicoes1976: true } as any, { catolicos: 60 });
  // use proper flag name
  locked.flags.precProtecaoIgreja = true;
  delete locked.flags.precPretecaoIgreja;
  normalizePrecFinalFlags(locked.flags);
  const lockedEnding = computePrecEndingId(locked);
  const lockedPositive = precBase({ precCaminho: 'ordem-conservadora', precNoveVitoria: true, precLegitimidade: 80, precConstituicaoCompromisso: true, precEleicoes1976: true }, { catolicos: 60 });
  normalizePrecFinalFlags(lockedPositive.flags);
  const positiveEnding = computePrecEndingId(lockedPositive);
  out.lockedPath = { lockedEnding, lockedFlags: locked.flags, positiveEnding, positiveFlags: { compromisso: lockedPositive.flags.precConstituicaoCompromisso, eleicoes: lockedPositive.flags.precEleicoes1976 } };
  ok(lockedEnding === 'ordem-conservadora', `locked ordem ended ${lockedEnding}`);
  ok(locked.flags.precConstituicaoCompromisso === undefined && locked.flags.precEleicoes1976 === undefined, 'locked path kept settlement flags');
  ok(positiveEnding === 'democracia1976', `locked positive ended ${positiveEnding}`);
}

// ============ D. PT/EN request cost labels ============
{
  const issues: string[] = [];
  let requests = 0; let options = 0; let zeroCostOptions = 0;
  const legacy = REQUESTS.filter(r => r.turn < 30);
  let maxTotal = 0;
  for (const req of REQUESTS) {
    requests++;
    const en = EN_REQUESTS[req.id];
    if (!en) { issues.push(`missing EN request ${req.id}`); continue; }
    maxTotal += Math.max(...req.options.map(o => o.cost));
    const costs = req.options.map(o => o.cost);
    const maxCost = Math.max(...costs);
    const ptSummaryNums = [...req.summary.matchAll(/(\d[\d\s]*)\s*milhares/gi)].map(m => Number(m[1].replace(/\s/g,''))).filter(n => n === maxCost);
    if (maxCost > 0 && ptSummaryNums.length === 0) issues.push(`${req.id}: PT summary missing maxCost ${maxCost} ("${req.summary}")`);
    const enSummaryNums = [...en.summary.matchAll(/(\d[\d\s]*)\s*thousand/gi)].map(m => Number(m[1].replace(/[\s,]/g,''))).filter(n => n === maxCost);
    if (maxCost > 0 && enSummaryNums.length === 0) issues.push(`${req.id}: EN summary missing maxCost ${maxCost} ("${en.summary}")`);
    // Compare amounts (number followed by milhares/thousand) in PT vs EN per request
    const numsFollow = (texts: string[], unit: 'milhares' | 'thousand') => {
      const arr: number[] = [];
      for (const t of texts) for (const m of t.matchAll(new RegExp(`(\\d[\\d\\s]*)\\s*${unit}`, 'gi'))) arr.push(Number(m[1].replace(/[\s,]/g,'')));
      return arr.sort((a,b)=>a-b);
    };
    const ptAll = [req.summary, ...req.letter, ...req.options.map(o => o.label), ...req.options.flatMap(o => o.consequence ? [o.consequence.letter.title, ...o.consequence.letter.paragraphs] : [])];
    const enAll = [en.summary, ...en.letter, ...req.options.flatMap(o => { const eo = en.options[o.id]; return eo ? [eo.label, eo.letterTitle ?? '', ...(eo.letterParagraphs ?? [])] : []; })];
    const ptNums = numsFollow(ptAll, 'milhares');
    const enNums = numsFollow(enAll, 'thousand');
    if (JSON.stringify(ptNums) !== JSON.stringify(enNums)) issues.push(`${req.id}: PT/EN amount sets differ PT=${JSON.stringify(ptNums)} EN=${JSON.stringify(enNums)}`);
    for (const o of req.options) {
      options++;
      if (o.cost === 0) zeroCostOptions++;
      const eo = en.options[o.id];
      if (!eo) { issues.push(`missing EN option ${req.id}:${o.id}`); continue; }
      if (o.cost > 0) {
        const ptLabel = o.label.match(/(\d[\d\s]*)\s*milhares/);
        if (ptLabel && Number(ptLabel[1].replace(/\s/g,'')) !== o.cost) issues.push(`${req.id}:${o.id} PT label amount ${ptLabel[1]} != cost ${o.cost}`);
        const enLabel = eo.label.match(/(\d[\d\s,]*)\s*thousand/);
        if (enLabel && Number(enLabel[1].replace(/[\s,]/g,'')) !== o.cost) issues.push(`${req.id}:${o.id} EN label amount ${enLabel[1]} != cost ${o.cost}`);
        if (!ptLabel) issues.push(`${req.id}:${o.id} PT label has no amount for cost ${o.cost}: "${o.label}"`);
        if (!enLabel) issues.push(`${req.id}:${o.id} EN label has no amount for cost ${o.cost}: "${eo.label}"`);
        if (/\bthousands\b/i.test(eo.label)) issues.push(`${req.id}:${o.id} EN label says thousands: "${eo.label}"`);
        if (/\bmilhares de milhares\b/i.test(o.label)) issues.push(`${req.id}:${o.id} duplicate milhares`);
      } else {
        if (/\d+\s*(milhares|thousand)/i.test(o.label) || /\d+\s*(milhares|thousand)/i.test(eo.label)) issues.push(`${req.id}:${o.id} zero-cost label has amount`);
      }
    }
  }
  out.costs = {
    requests, options, zeroCostOptions, legacyRequests: legacy.length, maxTotal,
    enKeys: Object.keys(EN_REQUESTS).length, issues,
  };
  ok(legacy.reduce((a, r) => a + Math.max(...r.options.map(o => o.cost)), 0) === 5315, 'legacy max total != 5315');
  ok(Object.keys(EN_REQUESTS).length === REQUESTS.length, 'EN_REQUESTS count mismatch');
  ok(issues.length === 0, `cost label issues ${issues.slice(0,5).join(' | ')}`);
}

console.log('ENGINE_PROBE_FAILURES', fail.length, fail);
console.log('ENGINE_PROBE_RESULT', JSON.stringify(out, null, 2));
