import { BRANCH_KEYS, DOCTRINE_AXES, METER_KEYS, isTaxPolicy, type GameState, type MeterKey, type OperationPlan, type Orders, type Phase } from './types';
import { STATE_VERSION, LAST_TURN, currentScene, sceneById } from './engine';
import { SCENES } from '../content/era1961/scenes';
import { ALT_SCENES } from '../content/era1961/altEvents';
import { ERA1961_SENTIMENTS } from '../content/era1961/sentiments';
import { PREC_ALT_SCENES } from '../content/era1974/altEvents';
import { theatreProfileFor } from '../content/era1961/theatre';
import { ERA1974_SENTIMENTS } from '../content/era1974/sentiments';
import { getEnding, type EndingId } from '../content/era1961/endings';
import { endingInLang } from '../content/era1961/en';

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

export const APP_VERSION = '0.1.0';
export const ENVELOPE_VERSION = 1;
export const STATE_VERSION_CURRENT = STATE_VERSION;

export type CampaignSlotId = 'slot1' | 'slot2' | 'slot3';
export interface RecoveryTarget {
  mode: 'campaign' | 'guided';
  slot: CampaignSlotId;
}
export const CAMPAIGN_SLOTS: readonly CampaignSlotId[] = ['slot1', 'slot2', 'slot3'];
export const SLOT_KEYS: Record<CampaignSlotId, string> = {
  slot1: 'guerra-colonial-save-v1',
  slot2: 'guerra-colonial-save-slot-2',
  slot3: 'guerra-colonial-save-slot-3',
};
export const ACTIVE_SLOT_KEY = 'guerra-colonial-active-slot';
export const GUIDED_SAVE_KEY = 'guerra-colonial-guided-v1';
export const QUARANTINE_KEY = 'quinto-imperio-quarantine-v1';
export const MAX_QUARANTINE_ENTRIES = 5;

export function backupKeyFor(key: string): string {
  return `${key}-backup`;
}

export function isCampaignSlot(value: unknown): value is CampaignSlotId {
  return value === 'slot1' || value === 'slot2' || value === 'slot3';
}

export type SaveStatus = 'empty' | 'ok' | 'migrated' | 'future' | 'corrupt';

export interface SaveMeta {
  envelopeVersion?: number;
  appVersion?: string;
  savedAt?: string;
}

export interface ParseSaveResult {
  status: SaveStatus;
  state?: GameState;
  migratedFrom?: number;
  meta?: SaveMeta;
  rawVersion?: number;
  legacy?: boolean;
  reason?: string;
}

export interface SaveWriteMeta {
  savedAt?: string;
  appVersion?: string;
}

export interface SaveEnvelope {
  envelopeVersion: number;
  appVersion: string;
  savedAt: string;
  state: GameState;
}

export type MigrationFn = (state: Record<string, unknown>) => Record<string, unknown>;

export const SAVE_MIGRATIONS: Record<number, MigrationFn> = {
  3: (state) => ({
    ...state,
    version: 4,
    operationProgress: {},
    secretFunds: 180,
    theatreQueue: [],
  }),
};

export function registerMigration(fromVersion: number, migrate: MigrationFn): void {
  SAVE_MIGRATIONS[fromVersion] = migrate;
}

export interface MigrationChainResult {
  ok: boolean;
  state?: Record<string, unknown>;
  fromVersion?: number;
  steps?: number;
  reason?: string;
}

export function runMigrationChain(
  input: Record<string, unknown>,
  fromVersion: number,
  targetVersion: number = STATE_VERSION,
  migrations: Record<number, MigrationFn> = SAVE_MIGRATIONS,
): MigrationChainResult {
  if (!Number.isInteger(fromVersion) || fromVersion < 0) return { ok: false, reason: 'invalid-version' };
  if (fromVersion > targetVersion) return { ok: false, reason: 'future-version' };
  if (fromVersion === targetVersion) return { ok: true, state: input, fromVersion, steps: 0 };
  let current: Record<string, unknown> = input;
  let version = fromVersion;
  let steps = 0;
  while (version < targetVersion) {
    const migrate = migrations[version];
    if (!migrate) return { ok: false, reason: `missing-migration-${version}` };
    let next: unknown;
    try {
      next = migrate(current);
    } catch {
      return { ok: false, reason: `migration-failed-${version}` };
    }
    if (!isRecord(next)) return { ok: false, reason: `migration-invalid-${version}` };
    const nextVersion = next.version;
    if (typeof nextVersion !== 'number' || nextVersion !== version + 1) {
      return { ok: false, reason: `migration-version-${version}` };
    }
    current = next;
    version = nextVersion;
    steps++;
    if (steps > 100) return { ok: false, reason: 'migration-loop' };
  }
  if (version !== targetVersion) return { ok: false, reason: 'migration-overshoot' };
  return { ok: true, state: current, fromVersion, steps };
}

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
  if (v.nextTaxPolicy !== undefined && !isTaxPolicy(v.nextTaxPolicy)) return false;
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
  if (v.taxPolicy !== undefined && !isTaxPolicy(v.taxPolicy)) return false;
  if (v.turnOpeningEconomy !== undefined && (!isFiniteNumber(v.turnOpeningEconomy) || v.turnOpeningEconomy < 0 || v.turnOpeningEconomy > 100)) return false;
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

export function serializeSave(state: GameState, meta?: SaveWriteMeta): string {
  const envelope: SaveEnvelope = {
    envelopeVersion: ENVELOPE_VERSION,
    appVersion: meta?.appVersion ?? APP_VERSION,
    savedAt: meta?.savedAt ?? new Date().toISOString(),
    state,
  };
  return JSON.stringify(envelope);
}

function parseStateObject(
  state: Record<string, unknown>,
  meta: SaveMeta | undefined,
  legacy: boolean,
): ParseSaveResult {
  const version = state.version;
  if (typeof version === 'number' && Number.isFinite(version)) {
    if (version > STATE_VERSION) {
      return { status: 'future', meta, rawVersion: version, legacy, reason: 'future-version' };
    }
    if (version < STATE_VERSION) {
      const chain = runMigrationChain(state, version);
      if (!chain.ok || !chain.state) {
        return {
          status: 'corrupt',
          meta,
          rawVersion: version,
          legacy,
          reason: chain.reason ?? 'migration-failed',
        };
      }
      if (!isValidGameState(chain.state)) {
        return { status: 'corrupt', meta, rawVersion: version, legacy, reason: 'invalid-after-migration' };
      }
      return { status: 'migrated', state: chain.state, migratedFrom: version, meta, rawVersion: version, legacy };
    }
  }
  if (isValidGameState(state)) {
    return {
      status: 'ok',
      state,
      meta,
      legacy,
      rawVersion: typeof version === 'number' ? version : undefined,
    };
  }
  return {
    status: 'corrupt',
    meta,
    legacy,
    rawVersion: typeof version === 'number' ? version : undefined,
    reason: 'invalid-state',
  };
}

export function parseSaveDetailed(raw: string | null | undefined): ParseSaveResult {
  if (raw === null || raw === undefined || raw.trim() === '') return { status: 'empty' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'corrupt', reason: 'invalid-json' };
  }
  if (!isRecord(parsed)) return { status: 'corrupt', reason: 'not-an-object' };
  if ('envelopeVersion' in parsed) {
    const envVersion = parsed.envelopeVersion;
    if (typeof envVersion !== 'number' || !Number.isInteger(envVersion) || envVersion < 1) {
      return { status: 'corrupt', reason: 'invalid-envelope' };
    }
    if (envVersion > ENVELOPE_VERSION) {
      return { status: 'future', reason: 'future-envelope', meta: { envelopeVersion: envVersion } };
    }
    const state = parsed.state;
    const savedAt = parsed.savedAt;
    const appVersion = parsed.appVersion;
    if (
      !isRecord(state) ||
      typeof savedAt !== 'string' ||
      savedAt.length === 0 ||
      (appVersion !== undefined && typeof appVersion !== 'string')
    ) {
      return { status: 'corrupt', reason: 'invalid-envelope', meta: { envelopeVersion: envVersion } };
    }
    const meta: SaveMeta = { envelopeVersion: envVersion, savedAt, ...(appVersion !== undefined ? { appVersion } : {}) };
    return parseStateObject(state, meta, false);
  }
  return parseStateObject(parsed, undefined, true);
}

export function safeParseSave(raw: string | null): { state: GameState | null; corrupt: boolean } {
  if (raw === null || raw === undefined) return { state: null, corrupt: false };
  if (raw.trim() === '') return { state: null, corrupt: false };
  const parsed = parseSaveDetailed(raw);
  if (parsed.status === 'ok' || parsed.status === 'migrated') return { state: parsed.state ?? null, corrupt: false };
  return { state: null, corrupt: parsed.status === 'corrupt' };
}

function getStorage(): Storage | null {
  try {
    return (globalThis as { localStorage?: Storage }).localStorage ?? null;
  } catch {
    return null;
  }
}

function storageGet(storage: Storage | null, key: string): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(storage: Storage | null, key: string, value: string): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function storageRemove(storage: Storage | null, key: string): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export interface QuarantineEntry {
  key: string;
  slot: string;
  savedAt: string;
  reason: string;
  raw: string;
}

export function quarantineList(): QuarantineEntry[] {
  const storage = getStorage();
  const raw = storageGet(storage, QUARANTINE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is QuarantineEntry =>
        isRecord(entry) &&
        typeof entry.key === 'string' &&
        typeof entry.slot === 'string' &&
        typeof entry.savedAt === 'string' &&
        typeof entry.reason === 'string' &&
        typeof entry.raw === 'string',
    );
  } catch {
    return [];
  }
}

function quarantineRaw(key: string, slot: string, raw: string, reason: string): boolean {
  if (!raw) return true;
  const storage = getStorage();
  if (!storage) return false;
  const list = quarantineList();
  if (list.some((entry) => entry.key === key && entry.raw === raw)) return true;
  const entry: QuarantineEntry = {
    key,
    slot,
    savedAt: new Date().toISOString(),
    reason,
    raw,
  };
  const next = [...list, entry].slice(-MAX_QUARANTINE_ENTRIES);
  return storageSet(storage, QUARANTINE_KEY, JSON.stringify(next));
}

export function clearQuarantine(): boolean {
  return storageRemove(getStorage(), QUARANTINE_KEY);
}

export function exportQuarantine(): string {
  return JSON.stringify(quarantineList(), null, 2);
}

export interface SlotReadResult {
  slot: CampaignSlotId;
  status: SaveStatus;
  state?: GameState;
  meta?: SaveMeta;
  migratedFrom?: number;
  reason?: string;
}

export function readSlot(slot: CampaignSlotId): SlotReadResult {
  const parsed = parseSaveDetailed(storageGet(getStorage(), SLOT_KEYS[slot]));
  return {
    slot,
    status: parsed.status,
    state: parsed.state,
    meta: parsed.meta,
    migratedFrom: parsed.migratedFrom,
    reason: parsed.reason,
  };
}

function writeStoredKey(
  key: string,
  slotLabel: string,
  state: GameState,
  accept: (state: GameState) => boolean,
): boolean {
  if (!accept(state)) return false;
  const storage = getStorage();
  if (!storage) return false;
  const existingRaw = storageGet(storage, key);
  if (existingRaw) {
    const existing = parseSaveDetailed(existingRaw);
    if (existing.status === 'ok' || existing.status === 'migrated') {
      if (!storageSet(storage, backupKeyFor(key), existingRaw)) return false;
    } else if (existing.status === 'corrupt' || existing.status === 'future') {
      const reason = existing.status === 'future' ? 'overwrite-future' : 'overwrite-corrupt';
      if (!quarantineRaw(key, slotLabel, existingRaw, reason)) return false;
    }
  }
  return storageSet(storage, key, serializeSave(state));
}

export function writeSlot(slot: CampaignSlotId, state: GameState): boolean {
  return writeStoredKey(SLOT_KEYS[slot], slot, state, (s) => isValidGameState(s) && s.guided !== true);
}

interface GenericLoadResult {
  status: SaveStatus;
  state?: GameState;
  meta?: SaveMeta;
  migratedFrom?: number;
  recoveredFromBackup?: boolean;
  quarantined?: boolean;
  backupQuarantined?: boolean;
  reason?: string;
}

function loadStoredKey(key: string, slotLabel: string): GenericLoadResult {
  const storage = getStorage();
  const raw = storageGet(storage, key);
  const primary = parseSaveDetailed(raw);
  if (primary.status === 'empty') return { status: 'empty' };
  if (primary.status === 'future') return { status: 'future', meta: primary.meta, reason: primary.reason };
  if (primary.status === 'ok' && primary.state) {
    return { status: 'ok', state: primary.state, meta: primary.meta };
  }
  if (primary.status === 'migrated' && primary.state) {
    if (raw && storageSet(storage, backupKeyFor(key), raw)) {
      storageSet(
        storage,
        key,
        serializeSave(primary.state, { savedAt: primary.meta?.savedAt, appVersion: primary.meta?.appVersion }),
      );
    }
    return { status: 'migrated', state: primary.state, meta: primary.meta, migratedFrom: primary.migratedFrom };
  }
  let quarantined = false;
  if (raw) quarantined = quarantineRaw(key, slotLabel, raw, 'corrupt');
  const backupKey = backupKeyFor(key);
  const backupRaw = storageGet(storage, backupKey);
  const backup = parseSaveDetailed(backupRaw);
  if ((backup.status === 'ok' || backup.status === 'migrated') && backup.state) {
    const savedAt = backup.meta?.savedAt ?? new Date().toISOString();
    const appVersion = backup.meta?.appVersion ?? APP_VERSION;
    storageSet(storage, key, serializeSave(backup.state, { savedAt, appVersion }));
    return {
      status: backup.status,
      state: backup.state,
      meta: { envelopeVersion: ENVELOPE_VERSION, savedAt, appVersion },
      migratedFrom: backup.migratedFrom,
      recoveredFromBackup: true,
      quarantined,
    };
  }
  let backupQuarantined = false;
  if (backupRaw && backup.status === 'corrupt') {
    backupQuarantined = quarantineRaw(backupKey, slotLabel, backupRaw, 'corrupt-backup');
  }
  return {
    status: 'corrupt',
    quarantined,
    backupQuarantined,
    reason: primary.reason ?? 'corrupt',
  };
}

export interface LoadSlotResult {
  slot: CampaignSlotId;
  status: SaveStatus;
  state?: GameState;
  meta?: SaveMeta;
  migratedFrom?: number;
  recoveredFromBackup?: boolean;
  quarantined?: boolean;
  backupQuarantined?: boolean;
  reason?: string;
}

export function loadSlot(slot: CampaignSlotId): LoadSlotResult {
  return { slot, ...loadStoredKey(SLOT_KEYS[slot], slot) };
}

export interface LoadGuidedResult {
  status: SaveStatus;
  state?: GameState;
  meta?: SaveMeta;
  migratedFrom?: number;
  recoveredFromBackup?: boolean;
  quarantined?: boolean;
  backupQuarantined?: boolean;
  reason?: string;
}

export function loadGuided(): LoadGuidedResult {
  return loadStoredKey(GUIDED_SAVE_KEY, 'guided');
}

export function writeGuided(state: GameState): boolean {
  return writeStoredKey(GUIDED_SAVE_KEY, 'guided', state, (s) => isValidGameState(s) && s.guided === true);
}

export function deleteSlot(slot: CampaignSlotId): boolean {
  const storage = getStorage();
  if (!storage) return false;
  const key = SLOT_KEYS[slot];
  const raw = storageGet(storage, key);
  if (raw) quarantineRaw(key, slot, raw, 'deleted');
  const removedPrimary = storageRemove(storage, key);
  const removedBackup = storageRemove(storage, backupKeyFor(key));
  return removedPrimary && removedBackup;
}

export function deleteGuided(): boolean {
  const storage = getStorage();
  if (!storage) return false;
  const raw = storageGet(storage, GUIDED_SAVE_KEY);
  if (raw) quarantineRaw(GUIDED_SAVE_KEY, 'guided', raw, 'deleted');
  const removedPrimary = storageRemove(storage, GUIDED_SAVE_KEY);
  const removedBackup = storageRemove(storage, backupKeyFor(GUIDED_SAVE_KEY));
  return removedPrimary && removedBackup;
}

export function deleteRecoverySave(target: RecoveryTarget): boolean {
  return target.mode === 'guided' ? deleteGuided() : deleteSlot(target.slot);
}

function exportStoredKey(key: string): string | null {
  const raw = storageGet(getStorage(), key);
  const parsed = parseSaveDetailed(raw);
  if ((parsed.status === 'ok' || parsed.status === 'migrated') && parsed.state) {
    return serializeSave(parsed.state, {
      savedAt: parsed.meta?.savedAt,
      appVersion: parsed.meta?.appVersion,
    });
  }
  if ((parsed.status === 'corrupt' || parsed.status === 'future') && raw) return raw;
  return null;
}

export function exportSlot(slot: CampaignSlotId): string | null {
  return exportStoredKey(SLOT_KEYS[slot]);
}

export function exportGuided(): string | null {
  return exportStoredKey(GUIDED_SAVE_KEY);
}

export type ImportFailureReason = 'empty' | 'corrupt' | 'future' | 'storage' | 'wrong-mode';

export interface ImportResult {
  ok: boolean;
  status?: SaveStatus;
  reason?: ImportFailureReason;
  state?: GameState;
  migratedFrom?: number;
}

export function importSlot(slot: CampaignSlotId, text: string | null | undefined): ImportResult {
  const parsed = parseSaveDetailed(text);
  if (parsed.status === 'empty') return { ok: false, status: 'empty', reason: 'empty' };
  if (parsed.status === 'future') return { ok: false, status: 'future', reason: 'future' };
  if (parsed.status === 'corrupt' || !parsed.state) return { ok: false, status: 'corrupt', reason: 'corrupt' };
  if (parsed.state.guided === true) return { ok: false, status: parsed.status, reason: 'wrong-mode' };
  if (!writeSlot(slot, parsed.state)) return { ok: false, status: parsed.status, reason: 'storage' };
  return { ok: true, status: parsed.status, state: parsed.state, migratedFrom: parsed.migratedFrom };
}

export function importGuided(text: string | null | undefined): ImportResult {
  const parsed = parseSaveDetailed(text);
  if (parsed.status === 'empty') return { ok: false, status: 'empty', reason: 'empty' };
  if (parsed.status === 'future') return { ok: false, status: 'future', reason: 'future' };
  if (parsed.status === 'corrupt' || !parsed.state) return { ok: false, status: 'corrupt', reason: 'corrupt' };
  if (parsed.state.guided !== true) return { ok: false, status: parsed.status, reason: 'wrong-mode' };
  if (!writeGuided(parsed.state)) return { ok: false, status: parsed.status, reason: 'storage' };
  return { ok: true, status: parsed.status, state: parsed.state, migratedFrom: parsed.migratedFrom };
}

export interface SlotSummary {
  slot: CampaignSlotId;
  status: SaveStatus;
  savedAt?: string;
  turn?: number;
  phase?: Phase;
  endingId?: string | null;
  endingTitle?: string;
  endingTitleEn?: string;
  reserves?: number;
  guided?: boolean;
  migratedFrom?: number;
  reason?: string;
  backupAvailable?: boolean;
}

function summaryFromState(state: GameState): Pick<SlotSummary, 'turn' | 'phase' | 'endingId' | 'endingTitle' | 'endingTitleEn' | 'reserves' | 'guided'> {
  const out: Pick<SlotSummary, 'turn' | 'phase' | 'endingId' | 'endingTitle' | 'endingTitleEn' | 'reserves' | 'guided'> = {
    turn: state.turn,
    phase: state.phase,
    endingId: state.endingId,
    reserves: state.reservas,
    guided: state.guided === true,
  };
  if (state.phase === 'epilogue' && state.endingId) {
    try {
      const ending = getEnding(state.endingId as EndingId, state);
      out.endingTitle = ending.title;
      out.endingTitleEn = endingInLang(ending, ending.id as EndingId, 'en').ending.title;
    } catch {
      /* unknown ending: keep id only */
    }
  }
  return out;
}

function backupAvailableFor(storage: Storage | null, key: string): boolean {
  const raw = storageGet(storage, backupKeyFor(key));
  if (!raw) return false;
  const parsed = parseSaveDetailed(raw);
  return parsed.status === 'ok' || parsed.status === 'migrated';
}

export function listSlots(): SlotSummary[] {
  const storage = getStorage();
  return CAMPAIGN_SLOTS.map((slot) => {
    const key = SLOT_KEYS[slot];
    const raw = storageGet(storage, key);
    const parsed = parseSaveDetailed(raw);
    const summary: SlotSummary = {
      slot,
      status: parsed.status,
      backupAvailable: backupAvailableFor(storage, key),
    };
    if (parsed.meta?.savedAt) summary.savedAt = parsed.meta.savedAt;
    if (parsed.migratedFrom !== undefined) summary.migratedFrom = parsed.migratedFrom;
    if (parsed.reason) summary.reason = parsed.reason;
    if (parsed.state) Object.assign(summary, summaryFromState(parsed.state));
    return summary;
  });
}

export interface GuidedSummary {
  status: SaveStatus;
  savedAt?: string;
  turn?: number;
  phase?: Phase;
  endingId?: string | null;
  endingTitle?: string;
  endingTitleEn?: string;
  reserves?: number;
  migratedFrom?: number;
  reason?: string;
  backupAvailable?: boolean;
}

export function getGuidedSummary(): GuidedSummary {
  const storage = getStorage();
  const raw = storageGet(storage, GUIDED_SAVE_KEY);
  const parsed = parseSaveDetailed(raw);
  const summary: GuidedSummary = {
    status: parsed.status,
    backupAvailable: backupAvailableFor(storage, GUIDED_SAVE_KEY),
  };
  if (parsed.meta?.savedAt) summary.savedAt = parsed.meta.savedAt;
  if (parsed.migratedFrom !== undefined) summary.migratedFrom = parsed.migratedFrom;
  if (parsed.reason) summary.reason = parsed.reason;
  if (parsed.state) {
    const state = parsed.state;
    Object.assign(summary, {
      turn: state.turn,
      phase: state.phase,
      endingId: state.endingId,
      reserves: state.reservas,
      ...(state.phase === 'epilogue' && state.endingId
        ? (() => {
            try {
              const ending = getEnding(state.endingId as EndingId, state);
              return {
                endingTitle: ending.title,
                endingTitleEn: endingInLang(ending, ending.id as EndingId, 'en').ending.title,
              };
            } catch {
              return {};
            }
          })()
        : {}),
    });
  }
  return summary;
}

export function getActiveSlot(): CampaignSlotId {
  const raw = storageGet(getStorage(), ACTIVE_SLOT_KEY);
  return isCampaignSlot(raw) ? raw : 'slot1';
}

export function setActiveSlot(slot: CampaignSlotId): boolean {
  return storageSet(getStorage(), ACTIVE_SLOT_KEY, slot);
}
