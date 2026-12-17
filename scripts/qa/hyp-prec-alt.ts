import { writeFileSync } from 'node:fs';
import { advanceScene, afterReport, chooseOption, currentScene, emptyOrders, enterScenes, resolveTurn, scenesForTurn } from '../../src/sim/engine';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { mulberry32 } from '../../src/sim/rng';
import { legacyStartState, runPrecFrom, drainScenes, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS, type PickSpec, type AnswerSpec } from './hyp-lib';
import type { GameState } from '../../src/sim/types';

const s30 = legacyStartState('democracia', 30);
const BASE_PICKS = { ...MODERATE_PREC_PICKS };
const BASE_ANSWERS = { ...MODERATE_PREC_ANSWERS };
const C_CONST = ['constituicao_compromisso', 'constituicao_revolucionaria', 'constituicao_revisao'] as const;
const R_CONST = ['compromisso', 'revolucionaria', 'revisao'] as const;
const C_ELEC = ['eleicoes_1976', 'tutela_militar', 'presidente_forte_1976'] as const;
const R_ELEC = ['eleicoes', 'tutela', 'presidente'] as const;
const ALT_CHOICES: Record<string, string[]> = {
  prec_restauracao: ['restauracao', 'presidencia_forte', 'republica_legal'],
  prec_ordem_conservadora: ['ordem_restaurada', 'legalidade_norte', 'pacto_norte_alt'],
  prec_republica_popular: ['poder_popular', 'conter_radicais', 'acordo_trabalhadores'],
  prec_guerra_civil: ['unidade_nacional', 'lei_marcial', 'autogestao'],
};

// Search natural pre-t34 states for each alt event choice (random t30-33 PREC sequences from real s30).
const found: Record<string, { pre34: GameState; seed: number; triggerAt34: boolean; altSeen: string[] }> = {};
function pickRandomForTurn(rng: () => number) {
  const picks: PickSpec = { ...BASE_PICKS };
  const choices: Record<string, string[]> = {
    p30_junta: ['governo_amplo', 'governo_moderado', 'governo_militar'],
    p30_majoria_silencio: ['apoiar_spinola', 'defender_mfa', 'compromisso_belém'],
    p31_onze_marco: ['nacionalizar', 'moderar_11_marco', 'militarizar_11_marco'],
    p31_pacto_eleicoes: ['pacto_eleicoes', 'eleicoes_sem_pacto', 'adiar_eleicoes'],
    p32_constituinte: ['respeitar_urnas', 'partilhar_poder', 'aprofundar_revolucao'],
    p32_descolonizacao: ['integrar', 'aquartelar', 'abandonar'],
    p33_verao_quente: ['defender_legalidade', 'estado_sitio', 'mobilizar_esquerda'],
    p33_25_novembro: ['nove_vitoria', 'negociar_25', 'apoiar_radicais'],
  };
  for (const [k, arr] of Object.entries(choices)) picks[k] = arr[Math.floor(rng() * arr.length)];
  for (const [k, arr] of Object.entries(ALT_CHOICES)) picks[k] = arr[Math.floor(rng() * arr.length)];
  return picks;
}
function randomAnswers(rng: () => number): AnswerSpec {
  const vals: Record<string, string[]> = {
    req_prec_pcp: ['incluir', 'excluir', 'tolerar'],
    req_prec_descolonizacao: ['negociar', 'referendo', 'reter'],
    req_prec_seguranca: ['apoiar', 'limitar', 'dissolver'],
    req_prec_economia: ['aprofundar', 'moderar', 'travar'],
    req_prec_resultados: ['governar_ps', 'partilhar', 'frente_popular'],
    req_prec_retornados: ['acolher', 'campos', 'negar'],
    req_prec_verao: ['legalidade', 'emergencia', 'mobilizar'],
    req_prec_norte: ['proteger_igreja', 'pacto_norte', 'reprimir_norte'],
  };
  const a: AnswerSpec = {};
  for (const [k, arr] of Object.entries(vals)) a[k] = arr[Math.floor(rng() * arr.length)];
  return a;
}

for (let seed = 1; seed <= 6000; seed++) {
  if (Object.keys(found).length >= 12) break;
  const rng = mulberry32(seed * 31337 + 7);
  const picks = pickRandomForTurn(rng);
  const answers = randomAnswers(rng);
  const r = runPrecFrom(s30, picks, answers, 30);
  const pre34 = r.startStates[34];
  if (!pre34) continue;
  const queuedAt34 = scenesForTurn(pre34, 34).map((x) => x.id);
  for (const [altId, choices] of Object.entries(ALT_CHOICES)) {
    for (const ch of choices) {
      const key = `${altId}:${ch}`;
      if (found[key]) continue;
      const flagChosen = r.altSeen.includes(altId) && picks[altId] === ch;
      const triggerAt34 = queuedAt34.includes(altId);
      if (flagChosen || (triggerAt34 && picks[altId] === ch)) {
        // For triggerAt34 with a different random pick, still valid state (choice will be applied at t34); record.
        if (!flagChosen && picks[altId] !== ch) continue;
        found[key] = { pre34, seed, triggerAt34: triggerAt34 && !r.altSeen.includes(altId), altSeen: r.altSeen };
      }
    }
  }
}

interface AltOutcome { ending: string; flags: Record<string, any>; report: string; reasons: string[] }
function t34WithAlt(pre34: GameState, c: string, r: string, e: string, p: string, altId: string, altChoice: string): AltOutcome {
  let s = enterScenes(pre34, 34);
  const altPicks: PickSpec = { ...BASE_PICKS, [altId]: altChoice, p34_constituicao: c, p34_eleicoes_1976: e };
  let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((x) => x.id);
    const want = altPicks[sc.id];
    const pick = want && ids.includes(want) ? want : ids[0];
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 20) throw new Error('t34 scene loop');
  }
  const o = emptyOrders();
  o.answers.req_prec_constituicao = r;
  o.answers.req_prec_presidencia = p;
  const res = resolveTurn(s, o);
  const fin = afterReport(res.state);
  const ending = fin.endingId ?? computePrecEndingId(res.state);
  const f = fin.flags;
  const report = res.report.narrative.join(' ');
  const reasons: string[] = [];
  if (altId === 'prec_guerra_civil' && altChoice === 'unidade_nacional' && ending === 'guerra-civil') reasons.push('unidade_nacional -> ending guerra-civil');
  if (altId === 'prec_guerra_civil' && altChoice === 'autogestao' && ending === 'democracia1976') reasons.push('autogestao -> ending democracia1976');
  if (altId === 'prec_guerra_civil' && altChoice === 'autogestao' && f.precNoveVitoria === true && ending === 'democracia1976') reasons.push('autogestao+noke -> ending democracia1976');
  if (altId === 'prec_guerra_civil' && altChoice === 'lei_marcial' && ending === 'guerra-civil' && (f.precConstituicaoCompromisso === true || f.precEleicoes1976 === true)) reasons.push('lei_marcial + compromise/elections -> guerra-civil');
  if (altId === 'prec_restauracao' && altChoice === 'restauracao' && ending === 'ordem-conservadora') reasons.push('coroa aceita + revisao conservadora -> ending ordem-conservadora');
  if (altId === 'prec_restauracao' && altChoice === 'restauracao' && ending === 'guerra-civil') reasons.push('coroa aceita -> ending guerra-civil (seed Coroa ainda acrescentado)');
  if (altId === 'prec_restauracao' && altChoice === 'restauracao' && f.precConstituicaoCompromisso === true && ending === 'presidencialismo-spinolista') reasons.push('coroa aceita + constituicao compromisso/eleicoes 1976 -> ending presidencialismo');
  if (altId === 'prec_republica_popular' && altChoice === 'poder_popular' && f.precEleicoes1976 === true && ending === 'republica-popular') reasons.push('poder_popular + eleicoes 1976 -> ending republica-popular');
  if (altId === 'prec_republica_popular' && altChoice === 'acordo_trabalhadores' && ending === 'republica-popular') reasons.push('acordo_trabalhadores -> ending republica-popular');
  if (altId === 'prec_ordem_conservadora' && altChoice === 'ordem_restaurada' && f.precNoveVitoria === true && ending === 'democracia1976') reasons.push('ordem_restaurada + 25 Nov vitoria -> ending democracia1976');
  if (f.precTutelaMilitar === true && ending === 'democracia1976') reasons.push('tutela -> ending democracia1976');
  if (f.precConstituicaoCompromisso === true && ending === 'ordem-conservadora') reasons.push('compromisso -> ending ordem-conservadora');
  if (f.precConstituicaoRevolucionaria === true && ending === 'ordem-conservadora') reasons.push('revolucionaria -> ending ordem-conservadora');
  if (f.precEleicoes1976 === true && ending === 'republica-popular') reasons.push('eleicoes1976 -> ending republica-popular');
  if (f.precEleicoes1976 === true && ending === 'guerra-civil') reasons.push('eleicoes1976 -> ending guerra-civil');
  return { ending, flags: { ...f }, report, reasons };
}

console.log('=== NATURAL PRE-T34 STATES FOR EACH PREC ALT-EVENT CHOICE ===');
for (const key of Object.keys(found).sort()) {
  const f = found[key];
  console.log(`${key}: seed=${f.seed} triggerAt34=${f.triggerAt34} playedAlt=[${f.altSeen.join(',')}]`);
}
const missing = Object.entries(ALT_CHOICES).flatMap(([id, chs]) => chs.map((c) => `${id}:${c}`)).filter((k) => !found[k]);
console.log('missing contexts:', missing.length ? missing : 'none');

const summaries: any[] = [];
for (const [key, ctx] of Object.entries(found).sort()) {
  const [altId, altChoice] = key.split(':');
  const endDist: Record<string, number> = {};
  const reasonCounts: Record<string, number> = {};
  let conflictRows = 0;
  const samples: string[] = [];
  for (const c of C_CONST) for (const r of R_CONST) for (const e of C_ELEC) for (const p of R_ELEC) {
    const o = t34WithAlt(ctx.pre34, c, r, e, p, altId, altChoice);
    endDist[o.ending] = (endDist[o.ending] ?? 0) + 1;
    if (o.reasons.length) {
      conflictRows++;
      for (const x of o.reasons) reasonCounts[x] = (reasonCounts[x] ?? 0) + 1;
      if (samples.length < 3) samples.push(`${c}/${r}/${e}/${p}->${o.ending} [${o.reasons.join('; ')}]`);
    }
  }
  console.log(`\n[${key}] endings(81)=${JSON.stringify(endDist)} conflictRows=${conflictRows}/81`);
  if (Object.keys(reasonCounts).length) console.log('  reasons:', JSON.stringify(reasonCounts));
  if (samples.length) console.log('  samples:', samples.join(' || '));
  summaries.push({ key, seed: ctx.seed, triggerAt34: ctx.triggerAt34, endings: endDist, conflictRows, reasonCounts, samples });
}

// Targeted reachable alt-event contradiction probes using found contexts.
console.log('\n=== TARGETED ALT-EVENT PROBES (full report/ending excerpts) ===');
function probe(label: string, key: string, c: string, r: string, e: string, p: string) {
  const ctx = found[key];
  if (!ctx) { console.log(`${label}: MISSING CONTEXT ${key}`); return; }
  const o = t34WithAlt(ctx.pre34, c, r, e, p, key.split(':')[0], key.split(':')[1]);
  console.log(`${label}: ending=${o.ending} | flags=${JSON.stringify(Object.fromEntries(Object.entries(o.flags).filter(([k]) => k.startsWith('prec')).map(([k, v]) => [k, v])))} | reasons=${JSON.stringify(o.reasons)}`);
  console.log('  report t34:', o.report.slice(0, 520));
  console.log('  report tail:', o.report.slice(-360));
}
probe('unidade_nacional after guerra-civil alt + moderate t34', 'prec_guerra_civil:unidade_nacional', 'constituicao_compromisso', 'compromisso', 'eleicoes_1976', 'eleicoes');
probe('autogestao after guerra-civil alt + moderate t34', 'prec_guerra_civil:autogestao', 'constituicao_compromisso', 'compromisso', 'eleicoes_1976', 'eleicoes');
probe('lei_marcial after guerra-civil alt + moderate t34', 'prec_guerra_civil:lei_marcial', 'constituicao_compromisso', 'compromisso', 'eleicoes_1976', 'eleicoes');
probe('poder_popular + 1976 elections + compromise', 'prec_republica_popular:poder_popular', 'constituicao_compromisso', 'compromisso', 'eleicoes_1976', 'eleicoes');
probe('coroa aceita + compromise + 1976 elections', 'prec_restauracao:restauracao', 'constituicao_compromisso', 'compromisso', 'eleicoes_1976', 'eleicoes');
probe('coroa aceita + conservative revision', 'prec_restauracao:restauracao', 'constituicao_revisao', 'revisao', 'eleicoes_1976', 'eleicoes');

// Check exact trigger thresholds and windows for alt events.
console.log('\n=== TRIGGER THRESHOLD NOTES ===');
console.log('prec_restauracao trigger: monarquicos>=36 && conservadores>=46 && (autoridade<48 || precSpinolaForte); window t31-33');
console.log('prec_ordem_conservadora trigger: catolicos>=60 && conservadores>=48 && retornados>=44; window t32-33');
console.log('prec_republica_popular trigger: comunistas>=58 && (precReformaAgraria||precCopconForte||precRadicaisVitoria||precNacionalizacao||precPoderPopular); window t32-34');
console.log('prec_guerra_civil trigger: comunistas>=54 && conservadores>=50 && (ordem<52||precMobilizacaoEsquerda||precApoioNorte||precEstadoEmergencia||precLeiMarcial); window t33-34');

writeFileSync('/tmp/opencode/hyp-logs/prec-alt.json', JSON.stringify({ found: Object.fromEntries(Object.entries(found).map(([k, v]) => [k, { seed: v.seed, triggerAt34: v.triggerAt34, altSeen: v.altSeen }])), summaries }, null, 2));
console.log('\nJSON written: /tmp/opencode/hyp-logs/prec-alt.json');
