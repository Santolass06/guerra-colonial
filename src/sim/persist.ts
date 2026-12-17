import { BRANCH_KEYS, DOCTRINE_AXES, METER_KEYS, type GameState, type MeterKey, type OperationPlan, type Orders, type Phase } from './types';
import { STATE_VERSION, LAST_TURN, currentScene, sceneById } from './engine';
import { SCENES } from '../content/era1961/scenes';
import { ALT_SCENES } from '../content/era1961/altEvents';
import { ERA1961_SENTIMENTS } from '../content/era1961/sentiments';
import { PREC_ALT_SCENES } from '../content/era1974/altEvents';
import { theatreProfileFor } from '../content/era1961/theatre';
import { ERA1974_SENTIMENTS } from '../content/era1974/sentiments';

const PHASES: Phase[] = ['start', 'prologue', 'scene', 'briefing', 'warroom', 'report', 'theatre', 'epilogue'];
const GRADES = ['falha', 'parcial', 'historico', 'sucesso', 'excepcional'];
const FUNDINGS = ['orcamento', 'reservados', 'colonos', 'estrangeiro', 'requisicao'];
const INTELS = ['minima', 'normal', 'reforcada'];
const ENDINGS = [
  'abril',
  'acordo',
  'democracia',
  'punho',
  'junta',
  'democracia1976',
  'republica-popular',
  'ordem-conservadora',
  'guerra-civil',
  'presidencialismo-spinolista',
  'golpe',
  'abertura',
  'guerra',
];
const THEATRE_IDS = ['angola', 'guine', 'mocambique'] as const;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isMix(v: unknown, keys: readonly string[]): boolean {
  if (!isRecord(v)) return false;
  let total = 0;
  for (const k of keys) {
    const n = v[k];
    if (!isFiniteNumber(n) || n < 0 || n > 100) return false;
    total += n;
  }
  return total === 100;
}

function isValidPlan(v: unknown): v is OperationPlan {
  if (!isRecord(v)) return false;
  if (typeof v.funding !== 'string' || !FUNDINGS.includes(v.funding)) return false;
  if (typeof v.commander !== 'string' || v.commander.length === 0) return false;
  if (typeof v.intel !== 'string' || !INTELS.includes(v.intel)) return false;
  if (v.cover !== undefined && typeof v.cover !== 'string') return false;
  return true;
}

function isValidOrders(v: unknown): v is Orders {
  if (!isRecord(v)) return false;
  if (!isRecord(v.answers)) return false;
  if (!Object.values(v.answers).every((x) => typeof x === 'string')) return false;
  if (!isFiniteNumber(v.contingente) || v.contingente < 0) return false;
  if (!isMix(v.ramos, BRANCH_KEYS)) return false;
  if (!isMix(v.doutrina, DOCTRINE_AXES)) return false;
  if (!Array.isArray(v.operacoes) || !v.operacoes.every((x) => typeof x === 'string') || v.operacoes.length > 2) return false;
  if (v.opPlans !== undefined) {
    if (!isRecord(v.opPlans)) return false;
    for (const p of Object.values(v.opPlans)) if (!isValidPlan(p)) return false;
  }
  return true;
}

function isValidInbox(v: unknown): boolean {
  if (!Array.isArray(v)) return false;
  return v.every(
    (it) =>
      isRecord(it) &&
      isFiniteNumber(it.turn) &&
      typeof it.requestId === 'string' &&
      typeof it.title === 'string' &&
      typeof it.from === 'string' &&
      typeof it.role === 'string' &&
      typeof it.portrait === 'string' &&
      Array.isArray(it.paragraphs) &&
      it.paragraphs.every((p) => typeof p === 'string'),
  );
}

/**
 * Structural + referential validation of a saved GameState.
 * Rejects legacy, corrupt or tampered saves before they can crash a render.
 */
export function isValidGameState(v: unknown): v is GameState {
  if (!isRecord(v)) return false;
  if (v.version !== STATE_VERSION) return false;
  if (typeof v.phase !== 'string' || !PHASES.includes(v.phase as Phase)) return false;
  if (v.guided !== undefined && typeof v.guided !== 'boolean') return false;
  if (v.phase === 'start') return false;
  if (!Number.isInteger(v.turn) || (v.turn as number) < -1 || (v.turn as number) > LAST_TURN) return false;
  if (!Number.isInteger(v.sceneIndex) || (v.sceneIndex as number) < 0) return false;
  if (v.chosenChoiceId !== null && typeof v.chosenChoiceId !== 'string') return false;
  if (!Array.isArray(v.sceneQueue) || !v.sceneQueue.every((x) => typeof x === 'string')) return false;
  if (!Array.isArray(v.playedScenes) || !v.playedScenes.every((x) => typeof x === 'string')) return false;
  if (!isRecord(v.meters)) return false;
  for (const k of METER_KEYS) {
    const m = (v.meters as Record<string, unknown>)[k as MeterKey];
    if (!isFiniteNumber(m) || m < 0 || m > 100) return false;
  }
  if (!isFiniteNumber(v.reservas)) return false;
  if (!isRecord(v.theatres)) return false;
  for (const id of THEATRE_IDS) {
    const t = (v.theatres as Record<string, unknown>)[id];
    if (!isRecord(t)) return false;
    for (const field of ['controlo', 'guerrilha', 'apoio', 'tropas', 'equipamento', 'comando']) {
      if (!isFiniteNumber(t[field])) return false;
    }
    if (typeof t.active !== 'boolean') return false;
  }
  if (!isRecord(v.sentiments)) return false;
  const sentimentConfig = (v.turn as number) >= 30 ? ERA1974_SENTIMENTS : ERA1961_SENTIMENTS;
  for (const def of sentimentConfig.sentiments) {
    const sv = (v.sentiments as Record<string, unknown>)[def.id];
    if (!isFiniteNumber(sv) || sv < 0 || sv > 100) return false;
  }
  for (const sv of Object.values(v.sentiments)) {
    if (!isFiniteNumber(sv) || sv < 0 || sv > 100) return false;
  }
  if (!isRecord(v.flags)) return false;
  for (const fv of Object.values(v.flags)) {
    if (!['number', 'string', 'boolean'].includes(typeof fv)) return false;
    if (typeof fv === 'number' && !Number.isFinite(fv)) return false;
  }
  if (!isRecord(v.casualties)) return false;
  if (!isFiniteNumber(v.casualties.militares) || !isFiniteNumber(v.casualties.civis) || !isFiniteNumber(v.casualties.guerrilha)) return false;
  if (!Array.isArray(v.history)) return false;
  for (const h of v.history) {
    if (!isRecord(h) || typeof h.title !== 'string' || typeof h.choiceLabel !== 'string' || !isFiniteNumber(h.turn)) return false;
  }
  if (!Array.isArray(v.reports)) return false;
  for (const r of v.reports) {
    if (!isRecord(r)) return false;
    if (!Array.isArray(r.narrative) || !r.narrative.every((x) => typeof x === 'string')) return false;
    if (!isFiniteNumber(r.turn) || !isRecord(r.after) || !isRecord(r.before) || !isRecord(r.war)) return false;
    if (!isRecord(r.after.angola) || !isFiniteNumber(r.after.angola.controlo)) return false;
    if (!Array.isArray(r.press) || !Array.isArray(r.warnings)) return false;
  }
  if (!isFiniteNumber(v.rngSeed)) return false;
  if (v.lastOrders !== null && !isValidOrders(v.lastOrders)) return false;
  if (v.endingId !== null && (typeof v.endingId !== 'string' || !ENDINGS.includes(v.endingId))) return false;
  if (!isRecord(v.requests) || !Object.values(v.requests).every((x) => typeof x === 'string')) return false;
  if (!isValidInbox(v.inbox)) return false;
  if (!isFiniteNumber(v.secretFunds) || v.secretFunds < 0 || v.secretFunds > 400) return false;
  if (!isRecord(v.operationProgress)) return false;
  for (const [key, p] of Object.entries(v.operationProgress)) {
    if (!isRecord(p)) return false;
    if (typeof p.opId !== 'string' || key !== p.opId || !isValidPlan(p.plan)) return false;
    const profile = theatreProfileFor(p.opId);
    if (!profile) return false;
    if (!Number.isInteger(p.startedTurn) || !Number.isInteger(p.resolvedTurn)) return false;
    if (!isFiniteNumber(p.score)) return false;
    if (typeof p.grade !== 'string' || !GRADES.includes(p.grade)) return false;
    if (typeof p.alternateHistory !== 'boolean' || typeof p.exposed !== 'boolean') return false;
    if (!Number.isInteger(p.phaseIndex) || (p.phaseIndex as number) < 0) return false;
    if ((p.phaseIndex as number) > profile.phases.length) return false;
    if (p.status !== 'emCurso' && p.status !== 'concluida') return false;
    if (!isFiniteNumber(p.exposureRisk) || p.exposureRisk < 0 || p.exposureRisk > 100) return false;
    if (p.coverStory !== undefined && typeof p.coverStory !== 'string') return false;
    if (p.leakedAtTurn !== undefined && (!Number.isInteger(p.leakedAtTurn) || (p.leakedAtTurn as number) < 0)) return false;
  }
  if (!Array.isArray(v.theatreQueue)) return false;
  for (const cue of v.theatreQueue) {
    if (!isRecord(cue) || typeof cue.opId !== 'string' || typeof cue.sceneId !== 'string' || !Number.isInteger(cue.phaseIndex)) return false;
    const profile = theatreProfileFor(cue.opId);
    if (!profile) return false;
    const progress = (v.operationProgress as Record<string, unknown>)[cue.opId];
    if (!isRecord(progress)) return false;
    const scene = profile.scenes[cue.sceneId];
    if (!scene || scene.opId !== cue.opId) return false;
    if (scene.phaseIndex !== cue.phaseIndex) return false;
    if (profile.phases[cue.phaseIndex as number]?.sceneId !== cue.sceneId) return false;
  }

  // Referential integrity for the interactive phases.
  if (v.phase === 'scene') {
    const knownIds = new Set([
      ...SCENES.map((s) => s.id),
      ...ALT_SCENES.map((s) => s.id),
      ...PREC_ALT_SCENES.map((s) => s.id),
    ]);
    if ((v.sceneQueue as string[]).length === 0) return false;
    if ((v.sceneIndex as number) >= (v.sceneQueue as string[]).length) return false;
    if (!(v.sceneQueue as string[]).every((id) => knownIds.has(id))) return false;
    const nextId = (v.sceneQueue as string[])[v.sceneIndex as number];
    const scene = sceneById(nextId);
    if (!scene) return false;
    if (v.chosenChoiceId !== null && !scene.choices.some((c) => c.id === v.chosenChoiceId)) return false;
    void currentScene;
  }
  if (v.phase === 'report' || v.phase === 'theatre' || v.phase === 'epilogue') {
    if ((v.reports as unknown[]).length === 0) return false;
    const last = (v.reports as { turn: number }[])[(v.reports as unknown[]).length - 1];
    if (last.turn !== v.turn) return false;
  }
  if (v.phase === 'theatre' && (v.theatreQueue as unknown[]).length === 0) return false;
  if (v.phase === 'epilogue' && (typeof v.endingId !== 'string' || !ENDINGS.includes(v.endingId))) return false;
  if (v.phase === 'briefing' || v.phase === 'warroom' || v.phase === 'report' || v.phase === 'theatre' || v.phase === 'epilogue') {
    if ((v.turn as number) < 0) return false;
  }
  return true;
}

export function safeParseSave(raw: string | null): { state: GameState | null; corrupt: boolean } {
  if (!raw) return { state: null, corrupt: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed) && parsed.version === 3) {
      const migrated: unknown = { ...parsed, version: STATE_VERSION, operationProgress: {}, secretFunds: 180, theatreQueue: [] };
      if (isValidGameState(migrated)) return { state: migrated, corrupt: false };
      return { state: null, corrupt: true };
    }
    if (isValidGameState(parsed)) return { state: parsed, corrupt: false };
    return { state: null, corrupt: true };
  } catch {
    return { state: null, corrupt: true };
  }
}
