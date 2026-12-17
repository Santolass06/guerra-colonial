import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_SCENES } from '../../src/content/era1974/scenes';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { REQUESTS, requestsForTurn } from '../../src/content/era1961/requests';
import { PREC_REQUESTS } from '../../src/content/era1974/requests';
import { OPERATIONS } from '../../src/content/era1961/operations';
import { THEATRE_PROFILES } from '../../src/content/era1961/theatre';

interface Writer { flag: string; turn: number; kind: string; id: string; file: string }
const writers: Writer[] = [];
function addEffect(effects: any, turn: number, kind: string, id: string, file: string) {
  if (!effects) return;
  for (const k of Object.keys(effects.flags ?? {})) writers.push({ flag: k, turn, kind, id, file });
  for (const k of Object.keys(effects.flagAdd ?? {})) writers.push({ flag: k, turn, kind, id, file });
}
for (const sc of SCENES) for (const c of sc.choices) addEffect(c.effects, sc.turn, 'scene', `${sc.id}:${c.id}`, 'scenes.ts');
for (const sc of ALT_SCENES) {
  const [from, to] = [sc.fromTurn ?? 0, sc.toTurn ?? 34];
  for (const c of sc.choices) addEffect(c.effects, -1, 'alt', `${sc.id}:${c.id}`, `alt ${from}-${to}`);
}
for (const sc of PREC_ALT_SCENES) {
  const [from, to] = [sc.fromTurn ?? 0, sc.toTurn ?? 34];
  for (const c of sc.choices) addEffect(c.effects, -1, 'prec-alt', `${sc.id}:${c.id}`, `prec-alt ${from}-${to}`);
}
for (const r of REQUESTS) {
  for (const o of r.options) {
    addEffect(o.effects, r.turn, 'request', `${r.id}:${o.id}`, 'requests.ts');
    if (o.consequence) addEffect(o.consequence.effects, r.turn, 'request-consequence', `${r.id}:${o.id}`, `requests.ts(delay ${o.consequence.delay})`);
  }
}
for (const op of OPERATIONS) if (op.flag) writers.push({ flag: op.flag, turn: -1, kind: 'operation-def', id: op.id, file: 'operations.ts' });
for (const prof of Object.values(THEATRE_PROFILES)) {
  for (const g of Object.keys(prof.outcomes)) addEffect(prof.outcomes[g as keyof typeof prof.outcomes].effects, prof.baselineTurn, 'theatre-outcome', `${prof.opId}:${g}`, 'theatre prof');
  for (const ph of prof.phases) {
    addEffect(ph.effects, prof.baselineTurn, 'theatre-phase', `${prof.opId}:${ph.id}`, 'theatre prof');
    for (const g of Object.keys(ph.effectsByGrade ?? {})) addEffect(ph.effectsByGrade?.[g as keyof typeof ph.effectsByGrade], prof.baselineTurn, 'theatre-phase', `${prof.opId}:${ph.id}:${g}`, 'theatre prof');
  }
  if (prof.exposure) addEffect(prof.exposure.effects, prof.baselineTurn, 'theatre-exposure', prof.opId, 'theatre prof');
}
for (const f of ['colonosAgradecidos', 'apoioEstrangeiroTeatro', 'maroscaFeita', 'maroscaSegredo', 'maroscaExposta', 'tridenteRetirado', 'psicoSanzalas', 'psicoAtivaAte', 'fronteiraInterditada', 'fronteiraAtivaAte', 'opFronteiraFeita', 'precAtivo', 'precChegada', 'sucessor1968', 'inbox_due_0']) {
  if (!writers.some((w) => w.flag === f)) writers.push({ flag: f, turn: -1, kind: 'engine-dynamic', id: 'engine', file: 'engine.ts' });
}

const srcFiles: string[] = [];
function walk(dir: string) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name)) srcFiles.push(p);
  }
}
walk('src');
const fileText = new Map(srcFiles.map((p) => [p, readFileSync(p, 'utf8')]));

function readerSites(flag: string): string[] {
  const re = new RegExp(`(?<![A-Za-z0-9_])${flag}(?![A-Za-z0-9_])`);
  const sites: string[] = [];
  for (const [p, text] of fileText) {
    if (p.endsWith('/en.ts') || p.endsWith('/codex.ts') || p.endsWith('/briefings.ts') || p.endsWith('/interludes.ts')) continue;
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      if (!re.test(line)) return;
      const trimmed = line.trim();
      // Writer-only object literals / type-ish data lines.
      const isWriterLiteral = /flags\s*:\s*\{/.test(line) && !/read|if\s*\(|===|!==|\?\?/.test(line);
      const isDynamicWrite = /^(flags|const flags)[.\[]/.test(trimmed) && /=\s*(true|false|'|"|state\.)/.test(trimmed) && !/===|!==/.test(trimmed);
      const isFlagsSpread = /\.\.\.\w+\.flags|flags\s*=\s*\{/.test(line) && !/===|!==|\?\?|\./.test(line.replace(/state\.flags/g, '').replace(/working\.flags/g, ''));
      if (isWriterLiteral || isDynamicWrite) return;
      if (p.endsWith('/endings.ts') && /flags\s*:\s*\{/.test(line)) return;
      // content files: only reader lines count (when/trigger/conditions), pure flags: literal lines skipped above.
      sites.push(`${p.replace(/^src\//, '')}:${i + 1}: ${trimmed.slice(0, 120)}`);
    });
  }
  return sites;
}

const allFlagNames = [...new Set(writers.map((w) => w.flag))].sort();
const dead: { flag: string; writerCount: number; origins: string }[] = [];
const used: { flag: string; sites: number }[] = [];
for (const flag of allFlagNames) {
  const sites = readerSites(flag);
  const ws = writers.filter((w) => w.flag === flag);
  if (sites.length === 0) dead.push({ flag, writerCount: ws.length, origins: ws.map((w) => `${w.file}:${w.id}`).slice(0, 4).join(' | ') + (ws.length > 4 ? ` …+${ws.length - 4}` : '') });
  else used.push({ flag, sites: sites.length });
}

console.log('=== FLAG STATIC ANALYSIS (snapshot 2f2e90f) ===');
console.log(`unique written flags: ${allFlagNames.length}; writers: ${writers.length}; dead (no logic/UI/text reader found): ${dead.length}; read: ${used.length}`);
console.log('\n--- DEAD FLAGS (written, no read reference outside writer lines) ---');
for (const d of dead) console.log(`${d.flag} (x${d.writerCount}) <- ${d.origins}`);

// Flags written by more than one decision/option (exact same flag, distinct ids).
console.log('\n--- FLAGS WRITTEN BY >1 DISTINCT DECISION ---');
const byFlag = new Map<string, Writer[]>();
for (const w of writers) { if (!byFlag.has(w.flag)) byFlag.set(w.flag, []); byFlag.get(w.flag)!.push(w); }
for (const flag of allFlagNames) {
  const ws = byFlag.get(flag)!;
  const ids = [...new Set(ws.map((w) => w.id))];
  if (ids.length > 1) console.log(`${flag}: ${ids.join(' ; ')}`);
}

// Exact same-turn multi-writer flags (potential scene×request duplicates)
console.log('\n--- SAME-TURN FLAG WRITTEN BY >1 SOURCE (exact duplicates) ---');
const sameTurn = new Map<string, Writer[]>();
for (const w of writers) {
  if (w.turn < 0) continue;
  const key = `${w.turn}:${w.flag}`;
  if (!sameTurn.has(key)) sameTurn.set(key, []);
  sameTurn.get(key)!.push(w);
}
for (const [key, ws] of [...sameTurn.entries()].sort((a, b) => Number(a[0].split(':')[0]) - Number(b[0].split(':')[0]))) {
  if (ws.length > 1) console.log(`${key}: ${ws.map((w) => `${w.kind}:${w.id}`).join(' ; ')}`);
}

// Conceptual sibling families written by different decisions in the same turn (PREC cadre).
const FAMILIES: Record<number, Record<string, string[]>> = {
  30: { governo: ['prec30governo'], pcp: ['precPcpNoGoverno', 'precPcpFora', 'precPcpTolerado'], descolonizacao: ['precArgelLusaka', 'precReferendoUltramar', 'precReterUltramar'] },
  31: { onzeMarco: ['precNacionalizacao', 'prec11MarModerado', 'precCopconForte'], pacto: ['precPactoEleicoes', 'precEleicoesSemPacto', 'precEleicoesAdiadas'], copcon: ['precCopconApoiado', 'precCopconLimitado', 'precCopconDissolvido'], economia: ['precReformaAgraria', 'precReformaModerada', 'precReformaTravada'] },
  32: { governo: ['precRespeitarEleicoes', 'precPoderPartilhado', 'precAprofundarRevolucao', 'precPartilhaPoder', 'precFrentePopular', 'precGovernoPS'], retornados: ['precIntegracaoRetornados', 'precAcolhimentoRetornados', 'precCamposRetornados', 'precRetornadosAbandonados'] },
  33: { verao: ['precFirmezaDemocratica', 'precLegalidadeDemocratica', 'precEstadoSitio', 'precMobilizacaoEsquerda', 'precEstadoEmergencia'], norte: ['precProtecaoIgreja', 'precPactoNorte', 'precRepressaoNorte'], vinte5: ['precNoveVitoria', 'precNoveNegociado', 'precRadicaisVitoria'] },
  34: { constituicao: ['precConstituicaoCompromisso', 'precConstituicaoRevolucionaria', 'precConstituicaoConservadora'], eleicoes: ['precEleicoes1976', 'precTutelaMilitar', 'precPresidenteForte'] },
};
console.log('\n--- PREC SAME-PERIOD LEVER OVERLAPS (flags from different decisions in same turn) ---');
for (const [turnStr, families] of Object.entries(FAMILIES)) {
  const turn = Number(turnStr);
  for (const [lever, flags] of Object.entries(families)) {
    for (const flag of flags) {
      const ws = writers.filter((w) => w.turn === turn && w.flag === flag);
      if (ws.length > 1) console.log(`t${turn} ${lever} ${flag}: ${ws.map((w) => w.id).join(' ; ')}`);
    }
  }
}

// Same lever scene+request overlap pairs for PREC turns (flag sets per decision)
console.log('\n--- PREC SAME-PERIOD SCENE vs REQUEST FLAG OVERLAP ---');
for (let t = 30; t <= 34; t++) {
  const sceneFlags = new Map<string, Set<string>>();
  const reqFlags = new Map<string, Set<string>>();
  const addSet = (m: Map<string, Set<string>>, id: string, eff: any) => { m.set(id, new Set(Object.keys(eff?.flags ?? {}))); };
  for (const sc of PREC_SCENES.filter((x) => x.turn === t)) for (const c of sc.choices) addSet(sceneFlags, `${sc.id}:${c.id}`, c.effects);
  for (const r of PREC_REQUESTS.filter((x) => x.turn === t)) for (const o of r.options) addSet(reqFlags, `${r.id}:${o.id}`, o.effects);
  for (const [sid, sf] of sceneFlags) for (const [rid, rf] of reqFlags) {
    const inter = [...sf].filter((x) => rf.has(x));
    if (inter.length) console.log(`t${t} ${sid} ∩ ${rid} = [${inter.join(', ')}]`);
  }
}

console.log('\n--- PER-TURN DECISION INVENTORY (scenes/requests/options) ---');
for (let t = 0; t <= 34; t++) {
  const sc = SCENES.filter((s) => s.turn === t);
  const rs = requestsForTurn(t);
  console.log(`t${t}: scenes=${sc.length} [${sc.map((s) => `${s.id}${s.when ? '*' : ''}(${s.choices.length})`).join(',')}] requests=${rs.length} options=${rs.reduce((a, r) => a + r.options.length, 0)}`);
}

void PREC_SCENES;
