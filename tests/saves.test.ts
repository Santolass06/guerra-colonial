import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  startPrologue,
  STATE_VERSION,
} from '../src/sim/engine';
import {
  ACTIVE_SLOT_KEY,
  APP_VERSION,
  backupKeyFor,
  CAMPAIGN_SLOTS,
  clearQuarantine,
  deleteGuided,
  deleteSlot,
  ENVELOPE_VERSION,
  exportGuided,
  exportQuarantine,
  exportSlot,
  getActiveSlot,
  getGuidedSummary,
  GUIDED_SAVE_KEY,
  importGuided,
  importSlot,
  isValidGameState,
  listSlots,
  loadGuided,
  loadSlot,
  parseSaveDetailed,
  QUARANTINE_KEY,
  quarantineList,
  readSlot,
  registerMigration,
  runMigrationChain,
  safeParseSave,
  SAVE_MIGRATIONS,
  serializeSave,
  setActiveSlot,
  SLOT_KEYS,
  writeGuided,
  writeSlot,
} from '../src/sim/persist';
import type { GameState, Orders } from '../src/sim/types';
import { ErrorBoundary } from '../src/ui/ErrorBoundary';
import { answerRequestsCompatibly } from '../scripts/qa/order-compatibility';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  clear(): void {
    this.map.clear();
  }

  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }

  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  setItem(key: string, value: string): void {
    this.map.set(String(key), String(value));
  }
}

function answered(state: GameState, o: Orders): Orders {
  return answerRequestsCompatibly(state, o, (optionIds) => optionIds[optionIds.length - 1]);
}

function playTo(phase: 'prologue' | 'briefing' | 'scene' | 'warroom' | 'report'): GameState {
  let s = startPrologue(createInitialState());
  s = enterScenes(s, -1);
  if (phase === 'prologue') return s;
  s = chooseOption(s, currentScene(s)!.choices[0].id);
  s = advanceScene(s);
  if (phase === 'briefing') return s;
  s = enterScenes(s, 0);
  if (phase === 'scene') return s;
  while (s.phase === 'scene') {
    s = chooseOption(s, currentScene(s)!.choices[0].id);
    s = advanceScene(s);
  }
  if (phase === 'warroom') return s;
  const res = resolveTurn(s, answered(s, emptyOrders()));
  return res.state;
}

function v3Fixture(state: GameState = playTo('report')): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...state, version: 3 };
  delete copy.operationProgress;
  delete copy.secretFunds;
  delete copy.theatreQueue;
  return copy;
}

function guidedState(): GameState {
  const state = playTo('report');
  return { ...state, guided: true };
}

let storage: MemoryStorage;

beforeEach(() => {
  storage = new MemoryStorage();
  vi.stubGlobal('localStorage', storage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('save envelope (D23)', () => {
  it('serializes a versioned envelope and parses it back with metadata', () => {
    const state = playTo('briefing');
    const savedAt = '2026-12-17T10:00:00.000Z';
    const raw = serializeSave(state, { savedAt });
    const envelope = JSON.parse(raw) as Record<string, unknown>;
    expect(envelope.envelopeVersion).toBe(ENVELOPE_VERSION);
    expect(envelope.appVersion).toBe(APP_VERSION);
    expect(envelope.savedAt).toBe(savedAt);
    expect(envelope.state).toEqual(state);

    const parsed = parseSaveDetailed(raw);
    expect(parsed.status).toBe('ok');
    expect(parsed.state).toEqual(state);
    expect(parsed.meta?.savedAt).toBe(savedAt);
    expect(parsed.meta?.appVersion).toBe(APP_VERSION);
    expect(parsed.legacy).toBe(false);
  });

  it('accepts legacy raw GameState payloads in the legacy slot-1 key', () => {
    const state = playTo('briefing');
    storage.setItem(SLOT_KEYS.slot1, JSON.stringify(state));
    const parsed = parseSaveDetailed(storage.getItem(SLOT_KEYS.slot1));
    expect(parsed.status).toBe('ok');
    expect(parsed.legacy).toBe(true);
    expect(parsed.state).toEqual(state);
    const loaded = loadSlot('slot1');
    expect(loaded.status).toBe('ok');
    expect(loaded.state).toEqual(state);
    expect(safeParseSave(storage.getItem(SLOT_KEYS.slot1))).toEqual({ state, corrupt: false });
  });

  it('validates envelope shape strictly on read', () => {
    expect(parseSaveDetailed('[]').status).toBe('corrupt');
    expect(parseSaveDetailed('42').status).toBe('corrupt');
    expect(parseSaveDetailed('{bad json').status).toBe('corrupt');
    expect(parseSaveDetailed(null).status).toBe('empty');
    expect(parseSaveDetailed('   ').status).toBe('empty');
    const state = playTo('briefing');
    expect(parseSaveDetailed(JSON.stringify({ envelopeVersion: 1, state })).status).toBe('corrupt');
    expect(
      parseSaveDetailed(JSON.stringify({ envelopeVersion: 1, savedAt: '2026-12-17T00:00:00.000Z', state: null }))
        .status,
    ).toBe('corrupt');
    expect(
      parseSaveDetailed(JSON.stringify({ envelopeVersion: 1, savedAt: 123, state })).status,
    ).toBe('corrupt');
    expect(
      parseSaveDetailed(JSON.stringify({ envelopeVersion: 0, savedAt: 'x', state })).status,
    ).toBe('corrupt');
  });

  it('keeps safeParseSave compatibility for ok, corrupt, future and empty payloads', () => {
    const state = playTo('report');
    expect(safeParseSave(JSON.stringify(state))).toEqual({ state, corrupt: false });
    expect(safeParseSave(serializeSave(state))).toEqual({ state, corrupt: false });
    expect(safeParseSave('{not json')).toEqual({ state: null, corrupt: true });
    expect(safeParseSave(JSON.stringify({ version: 1, phase: 'report', reports: [], turn: 0 }))).toEqual({
      state: null,
      corrupt: true,
    });
    expect(safeParseSave(null)).toEqual({ state: null, corrupt: false });
    expect(safeParseSave(JSON.stringify({ ...state, version: STATE_VERSION + 1 }))).toEqual({
      state: null,
      corrupt: false,
    });
  });

  it('refuses future state and envelope versions as future', () => {
    const state = playTo('briefing');
    const futureState = JSON.stringify({ ...state, version: STATE_VERSION + 1 });
    const parsed = parseSaveDetailed(futureState);
    expect(parsed.status).toBe('future');
    expect(parsed.state).toBeUndefined();
    expect(parseSaveDetailed(JSON.stringify({ ...state, version: 99 })).status).toBe('future');
    expect(
      parseSaveDetailed(serializeSave({ ...state, version: STATE_VERSION + 1 })),
    ).toEqual(expect.objectContaining({ status: 'future' }));
    expect(
      parseSaveDetailed(
        JSON.stringify({ envelopeVersion: ENVELOPE_VERSION + 1, savedAt: '2026-12-17T00:00:00.000Z', state }),
      ).status,
    ).toBe('future');
  });
});

describe('sequential migration framework', () => {
  it('migrates a v3 fixture to the current version with theatre defaults', () => {
    const fixture = v3Fixture();
    const parsed = parseSaveDetailed(JSON.stringify(fixture));
    expect(parsed.status).toBe('migrated');
    expect(parsed.migratedFrom).toBe(3);
    expect(parsed.state?.version).toBe(STATE_VERSION);
    expect(parsed.state?.operationProgress).toEqual({});
    expect(parsed.state?.secretFunds).toBe(180);
    expect(parsed.state?.theatreQueue).toEqual([]);
    expect(isValidGameState(parsed.state)).toBe(true);
    expect(safeParseSave(JSON.stringify(fixture)).state?.version).toBe(STATE_VERSION);
  });

  it('migrates a legacy slot-1 v3 save, repairs the primary and keeps the old raw in backup', () => {
    const fixture = v3Fixture();
    const raw = JSON.stringify(fixture);
    storage.setItem(SLOT_KEYS.slot1, raw);
    const loaded = loadSlot('slot1');
    expect(loaded.status).toBe('migrated');
    expect(loaded.migratedFrom).toBe(3);
    expect(loaded.state?.version).toBe(STATE_VERSION);
    expect(loaded.state?.secretFunds).toBe(180);
    expect(storage.getItem(backupKeyFor(SLOT_KEYS.slot1))).toBe(raw);
    const repaired = parseSaveDetailed(storage.getItem(SLOT_KEYS.slot1));
    expect(repaired.status).toBe('ok');
    expect(repaired.state?.version).toBe(STATE_VERSION);
    expect(repaired.meta?.envelopeVersion).toBe(ENVELOPE_VERSION);
  });

  it('rejects and quarantines an invalid old save without deleting it', () => {
    const broken = { ...v3Fixture(), meters: { ...playTo('report').meters, economia: 999 } };
    const raw = JSON.stringify(broken);
    storage.setItem(SLOT_KEYS.slot1, raw);
    const parsed = parseSaveDetailed(raw);
    expect(parsed.status).toBe('corrupt');
    const loaded = loadSlot('slot1');
    expect(loaded.status).toBe('corrupt');
    expect(storage.getItem(SLOT_KEYS.slot1)).toBe(raw);
    const quarantine = quarantineList();
    expect(quarantine).toHaveLength(1);
    expect(quarantine[0].raw).toBe(raw);
    expect(quarantine[0].key).toBe(SLOT_KEYS.slot1);
    expect(quarantine[0].slot).toBe('slot1');
  });

  it('chains synthetic migrations sequentially through the registry', () => {
    registerMigration(2, (state) => ({ ...state, version: 3 }));
    try {
      const v2 = { ...v3Fixture(), version: 2 };
      const parsed = parseSaveDetailed(JSON.stringify(v2));
      expect(parsed.status).toBe('migrated');
      expect(parsed.migratedFrom).toBe(2);
      expect(parsed.state?.version).toBe(STATE_VERSION);
      expect(parsed.state?.operationProgress).toEqual({});
      expect(parsed.state?.secretFunds).toBe(180);
      expect(parsed.state?.theatreQueue).toEqual([]);
    } finally {
      delete SAVE_MIGRATIONS[2];
    }
  });

  it('supports future v4→v5→v6 style chains through the pure runner', () => {
    const chain = runMigrationChain(
      { version: 4, value: 'a' },
      4,
      6,
      {
        4: (s) => ({ ...s, version: 5, four: true }),
        5: (s) => ({ ...s, version: 6, five: true }),
      },
    );
    expect(chain.ok).toBe(true);
    expect(chain.steps).toBe(2);
    expect(chain.state).toEqual({ version: 6, value: 'a', four: true, five: true });
    const missing = runMigrationChain({ version: 4 }, 4, 5, {});
    expect(missing.ok).toBe(false);
    expect(missing.reason).toBe('missing-migration-4');
    const badStep = runMigrationChain({ version: 4 }, 4, 5, { 4: (s) => ({ ...s, version: 6 }) });
    expect(badStep.ok).toBe(false);
  });
});

describe('campaign slots, backups and quarantine', () => {
  it('writes/reads a slot roundtrip and rejects invalid states on write', () => {
    const state = playTo('briefing');
    expect(writeSlot('slot2', state)).toBe(true);
    const raw = storage.getItem(SLOT_KEYS.slot2);
    expect(raw).toBeTruthy();
    const envelope = JSON.parse(raw!) as Record<string, unknown>;
    expect(envelope.envelopeVersion).toBe(ENVELOPE_VERSION);
    expect(typeof envelope.savedAt).toBe('string');
    expect(readSlot('slot2').state).toEqual(state);
    const loaded = loadSlot('slot2');
    expect(loaded.status).toBe('ok');
    expect(loaded.state).toEqual(state);
    expect(loadSlot('slot2').state).toEqual(state);

    const bad = { ...state, turn: 99 };
    expect(writeSlot('slot3', bad as GameState)).toBe(false);
    expect(storage.getItem(SLOT_KEYS.slot3)).toBeNull();
    const guided = guidedState();
    expect(writeSlot('slot3', guided)).toBe(false);
    expect(writeGuided(state)).toBe(false);
  });

  it('backs up the previous primary on overwrite and recovers automatically when primary is corrupt', () => {
    const first = { ...playTo('briefing'), reservas: 111 };
    const second = { ...playTo('report'), reservas: 222 };
    expect(writeSlot('slot2', first)).toBe(true);
    const firstRaw = storage.getItem(SLOT_KEYS.slot2)!;
    expect(writeSlot('slot2', second)).toBe(true);
    expect(storage.getItem(backupKeyFor(SLOT_KEYS.slot2))).toBe(firstRaw);
    expect(loadSlot('slot2').state?.reservas).toBe(222);

    const corruptRaw = '{"version":4,"phase":"broken"';
    storage.setItem(SLOT_KEYS.slot2, corruptRaw);
    const recovered = loadSlot('slot2');
    expect(recovered.status).toBe('ok');
    expect(recovered.recoveredFromBackup).toBe(true);
    expect(recovered.quarantined).toBe(true);
    expect(recovered.state).toEqual(first);
    const repaired = parseSaveDetailed(storage.getItem(SLOT_KEYS.slot2));
    expect(repaired.status).toBe('ok');
    expect(repaired.state).toEqual(first);
    expect(storage.getItem(backupKeyFor(SLOT_KEYS.slot2))).toBe(firstRaw);
    const quarantine = quarantineList();
    expect(quarantine.some((entry) => entry.raw === corruptRaw && entry.reason === 'corrupt')).toBe(true);
    const summary = listSlots().find((s) => s.slot === 'slot2')!;
    expect(summary.status).toBe('ok');
    expect(summary.backupAvailable).toBe(true);
  });

  it('recovers a migrated backup when the primary is corrupt', () => {
    const old = v3Fixture();
    const oldRaw = JSON.stringify(old);
    const newer = playTo('briefing');
    storage.setItem(backupKeyFor(SLOT_KEYS.slot1), oldRaw);
    storage.setItem(SLOT_KEYS.slot1, 'not json at all');
    const recovered = loadSlot('slot1');
    expect(recovered.status).toBe('migrated');
    expect(recovered.recoveredFromBackup).toBe(true);
    expect(recovered.migratedFrom).toBe(3);
    expect(recovered.state?.version).toBe(STATE_VERSION);
    expect(loadSlot('slot1').state?.version).toBe(STATE_VERSION);
    expect(writeSlot('slot3', newer)).toBe(true);
  });

  it('quarantines corrupt primary without backup and keeps the raw data intact', () => {
    const corruptRaw = JSON.stringify({ version: 1, phase: 'report', reports: [], turn: 0 });
    storage.setItem(SLOT_KEYS.slot1, corruptRaw);
    const loaded = loadSlot('slot1');
    expect(loaded.status).toBe('corrupt');
    expect(loaded.state).toBeUndefined();
    expect(loaded.quarantined).toBe(true);
    expect(storage.getItem(SLOT_KEYS.slot1)).toBe(corruptRaw);
    const quarantine = quarantineList();
    expect(quarantine).toHaveLength(1);
    expect(quarantine[0].raw).toBe(corruptRaw);
    expect(loadSlot('slot1').status).toBe('corrupt');
    expect(quarantineList()).toHaveLength(1);
  });

  it('quarantines both corrupt primary and corrupt backup', () => {
    storage.setItem(SLOT_KEYS.slot1, '{broken-primary');
    storage.setItem(backupKeyFor(SLOT_KEYS.slot1), '{broken-backup');
    const loaded = loadSlot('slot1');
    expect(loaded.status).toBe('corrupt');
    expect(loaded.quarantined).toBe(true);
    expect(loaded.backupQuarantined).toBe(true);
    const raws = quarantineList().map((entry) => entry.raw);
    expect(raws).toContain('{broken-primary');
    expect(raws).toContain('{broken-backup');
    expect(storage.getItem(SLOT_KEYS.slot1)).toBe('{broken-primary');
    expect(storage.getItem(backupKeyFor(SLOT_KEYS.slot1))).toBe('{broken-backup');
  });

  it('leaves future-version saves untouched and reports future', () => {
    const state = playTo('briefing');
    const futureRaw = JSON.stringify({ ...state, version: STATE_VERSION + 1 });
    storage.setItem(SLOT_KEYS.slot1, futureRaw);
    const loaded = loadSlot('slot1');
    expect(loaded.status).toBe('future');
    expect(loaded.state).toBeUndefined();
    expect(storage.getItem(SLOT_KEYS.slot1)).toBe(futureRaw);
    expect(quarantineList()).toHaveLength(0);
    expect(listSlots().find((s) => s.slot === 'slot1')?.status).toBe('future');
    expect(importSlot('slot1', futureRaw).reason).toBe('future');
    expect(storage.getItem(SLOT_KEYS.slot1)).toBe(futureRaw);
    expect(quarantineList()).toHaveLength(0);
  });

  it('quarantines a future or corrupt primary before an explicit overwrite', () => {
    const state = playTo('briefing');
    const futureRaw = JSON.stringify({ ...state, version: STATE_VERSION + 1 });
    storage.setItem(SLOT_KEYS.slot1, futureRaw);
    expect(writeSlot('slot1', state)).toBe(true);
    const quarantine = quarantineList();
    expect(quarantine).toHaveLength(1);
    expect(quarantine[0].raw).toBe(futureRaw);
    expect(quarantine[0].reason).toBe('overwrite-future');
    expect(loadSlot('slot1').state).toEqual(state);

    const corruptRaw = '{broken-again';
    storage.setItem(SLOT_KEYS.slot2, corruptRaw);
    expect(writeSlot('slot2', state)).toBe(true);
    expect(quarantineList().some((entry) => entry.raw === corruptRaw && entry.reason === 'overwrite-corrupt')).toBe(true);
  });

  it('exports and imports JSON roundtrip, rejecting invalid imports without touching the slot', () => {
    const first = { ...playTo('briefing'), reservas: 501 };
    const second = { ...playTo('report'), reservas: 502 };
    expect(writeSlot('slot1', first)).toBe(true);
    const exported = exportSlot('slot1');
    expect(exported).toBeTruthy();
    const envelope = JSON.parse(exported!) as Record<string, unknown>;
    expect(envelope.envelopeVersion).toBe(ENVELOPE_VERSION);
    expect((envelope.state as GameState).reservas).toBe(501);
    expect(exportSlot('slot3')).toBeNull();

    expect(importSlot('slot2', exported).ok).toBe(true);
    expect(loadSlot('slot2').state).toEqual(first);
    expect(writeSlot('slot2', second)).toBe(true);
    const backupBefore = storage.getItem(backupKeyFor(SLOT_KEYS.slot2));

    const corruptResult = importSlot('slot2', '{not json');
    expect(corruptResult.ok).toBe(false);
    expect(corruptResult.reason).toBe('corrupt');
    expect(loadSlot('slot2').state).toEqual(second);
    expect(storage.getItem(backupKeyFor(SLOT_KEYS.slot2))).toBe(backupBefore);

    const futureRaw = JSON.stringify({ ...second, version: STATE_VERSION + 1 });
    const futureResult = importSlot('slot2', futureRaw);
    expect(futureResult.ok).toBe(false);
    expect(futureResult.reason).toBe('future');
    expect(loadSlot('slot2').state).toEqual(second);
    expect(quarantineList().some((entry) => entry.raw === futureRaw)).toBe(false);

    expect(importSlot('slot2', '').reason).toBe('empty');
    expect(importSlot('slot2', JSON.stringify(guidedState())).reason).toBe('wrong-mode');
    expect(loadSlot('slot2').state).toEqual(second);

    const oldRaw = JSON.stringify(v3Fixture());
    expect(importSlot('slot2', oldRaw).ok).toBe(true);
    const migratedImport = loadSlot('slot2');
    expect(migratedImport.status).toBe('ok');
    expect(migratedImport.state?.version).toBe(STATE_VERSION);
    expect(migratedImport.state?.secretFunds).toBe(180);
  });

  it('exports raw future or corrupt data for recovery', () => {
    const state = playTo('briefing');
    const futureRaw = JSON.stringify({ ...state, version: STATE_VERSION + 1 });
    storage.setItem(SLOT_KEYS.slot2, futureRaw);
    expect(exportSlot('slot2')).toBe(futureRaw);
    storage.setItem(SLOT_KEYS.slot3, '{broken');
    expect(exportSlot('slot3')).toBe('{broken');
  });

  it('deletes a slot explicitly, copying the primary to quarantine and removing primary plus backup', () => {
    const first = playTo('briefing');
    const second = playTo('report');
    expect(writeSlot('slot3', first)).toBe(true);
    expect(writeSlot('slot3', second)).toBe(true);
    const primaryRaw = storage.getItem(SLOT_KEYS.slot3)!;
    expect(deleteSlot('slot3')).toBe(true);
    expect(storage.getItem(SLOT_KEYS.slot3)).toBeNull();
    expect(storage.getItem(backupKeyFor(SLOT_KEYS.slot3))).toBeNull();
    expect(loadSlot('slot3').status).toBe('empty');
    expect(quarantineList().some((entry) => entry.key === SLOT_KEYS.slot3 && entry.raw === primaryRaw && entry.reason === 'deleted')).toBe(true);
  });

  it('caps the quarantine at five entries and allows explicit clear/export', () => {
    for (let i = 0; i < 6; i++) {
      storage.setItem(SLOT_KEYS.slot1, `{broken-${i}`);
      expect(loadSlot('slot1').status).toBe('corrupt');
    }
    const quarantine = quarantineList();
    expect(quarantine).toHaveLength(5);
    expect(quarantine.some((entry) => entry.raw === '{broken-0')).toBe(false);
    expect(quarantine[quarantine.length - 1].raw).toBe('{broken-5');
    const exported = exportQuarantine();
    expect(JSON.parse(exported)).toHaveLength(5);
    expect(clearQuarantine()).toBe(true);
    expect(quarantineList()).toEqual([]);
  });

  it('summarizes slots read-only without modifying storage or quarantine', () => {
    const state = { ...playTo('report'), reservas: 333 };
    expect(writeSlot('slot1', state)).toBe(true);
    storage.setItem(SLOT_KEYS.slot2, JSON.stringify(v3Fixture()));
    storage.setItem(SLOT_KEYS.slot3, '{broken-slot3');
    const summaries = listSlots();
    expect(summaries.map((s) => s.slot)).toEqual([...CAMPAIGN_SLOTS]);
    const slot1 = summaries[0];
    expect(slot1.status).toBe('ok');
    expect(typeof slot1.savedAt).toBe('string');
    expect(slot1.turn).toBe(state.turn);
    expect(slot1.phase).toBe('report');
    expect(slot1.endingId).toBeNull();
    expect(slot1.reserves).toBe(333);
    const slot2 = summaries[1];
    expect(slot2.status).toBe('migrated');
    expect(slot2.migratedFrom).toBe(3);
    expect(slot2.turn).toBe(state.turn);
    const slot3 = summaries[2];
    expect(slot3.status).toBe('corrupt');
    expect(storage.getItem(SLOT_KEYS.slot3)).toBe('{broken-slot3');
    expect(quarantineList()).toEqual([]);
  });

  it('keeps quarantine cleared across slot/guided refresh while the corrupt raw stays untouched', () => {
    storage.setItem(SLOT_KEYS.slot1, '{broken-active');
    expect(loadSlot('slot1').status).toBe('corrupt');
    storage.setItem(GUIDED_SAVE_KEY, '{broken-guided');
    expect(loadGuided().status).toBe('corrupt');
    expect(quarantineList()).toHaveLength(2);
    expect(clearQuarantine()).toBe(true);
    expect(listSlots().find((s) => s.slot === 'slot1')?.status).toBe('corrupt');
    expect(getGuidedSummary().status).toBe('corrupt');
    expect(quarantineList()).toEqual([]);
    expect(storage.getItem(SLOT_KEYS.slot1)).toBe('{broken-active');
    expect(storage.getItem(GUIDED_SAVE_KEY)).toBe('{broken-guided');
  });

  it('recovers a non-active corrupt slot from its valid backup and repairs the primary', () => {
    const state = playTo('report');
    expect(writeSlot('slot2', state)).toBe(true);
    const validRaw = storage.getItem(SLOT_KEYS.slot2)!;
    storage.setItem(SLOT_KEYS.slot2, '{broken-slot2');
    storage.setItem(backupKeyFor(SLOT_KEYS.slot2), validRaw);
    const summary = listSlots().find((s) => s.slot === 'slot2')!;
    expect(summary.status).toBe('corrupt');
    expect(summary.backupAvailable).toBe(true);
    const recovered = loadSlot('slot2');
    expect(recovered.recoveredFromBackup).toBe(true);
    expect(recovered.state).toEqual(state);
    expect(parseSaveDetailed(storage.getItem(SLOT_KEYS.slot2)).status).toBe('ok');
    expect(quarantineList().some((entry) => entry.key === SLOT_KEYS.slot2 && entry.raw === '{broken-slot2' && entry.reason === 'corrupt')).toBe(true);
  });

  it('persists the active slot with slot1 as fallback', () => {
    expect(getActiveSlot()).toBe('slot1');
    expect(setActiveSlot('slot2')).toBe(true);
    expect(getActiveSlot()).toBe('slot2');
    expect(JSON.parse(JSON.stringify(storage.getItem(ACTIVE_SLOT_KEY)))).toBe('slot2');
    storage.setItem(ACTIVE_SLOT_KEY, 'slot9');
    expect(getActiveSlot()).toBe('slot1');
    expect(setActiveSlot('slot3')).toBe(true);
    expect(getActiveSlot()).toBe('slot3');
  });

  it('handles storage quota failures gracefully', () => {
    const state = playTo('briefing');
    const failing = new MemoryStorage();
    failing.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    vi.stubGlobal('localStorage', failing);
    expect(writeSlot('slot1', state)).toBe(false);
    expect(writeGuided(guidedState())).toBe(false);
    expect(loadSlot('slot1').status).toBe('empty');
    expect(listSlots()).toHaveLength(3);
    expect(listSlots().every((s) => s.status === 'empty')).toBe(true);
    expect(quarantineList()).toEqual([]);
    expect(getActiveSlot()).toBe('slot1');
    expect(setActiveSlot('slot2')).toBe(false);
    expect(() => deleteSlot('slot1')).not.toThrow();
    expect(QUARANTINE_KEY.length).toBeGreaterThan(0);
    expect(() => clearQuarantine()).not.toThrow();
  });
});

describe('guided save robustness', () => {
  it('writes with backup, recovers from backup, quarantines corrupt data and deletes explicitly', () => {
    const first = guidedState();
    const second = { ...guidedState(), reservas: 777 };
    expect(writeGuided(first)).toBe(true);
    const firstRaw = storage.getItem(GUIDED_SAVE_KEY)!;
    expect(JSON.parse(firstRaw).state.guided).toBe(true);
    expect(writeGuided(second)).toBe(true);
    expect(storage.getItem(backupKeyFor(GUIDED_SAVE_KEY))).toBe(firstRaw);
    expect(getGuidedSummary().status).toBe('ok');

    storage.setItem(GUIDED_SAVE_KEY, '{broken-guided');
    const recovered = loadGuided();
    expect(recovered.recoveredFromBackup).toBe(true);
    expect(recovered.status).toBe('ok');
    expect(recovered.state).toEqual(first);
    expect(parseSaveDetailed(storage.getItem(GUIDED_SAVE_KEY)).state).toEqual(first);
    expect(quarantineList().some((entry) => entry.raw === '{broken-guided' && entry.slot === 'guided')).toBe(true);

    storage.setItem(GUIDED_SAVE_KEY, '{broken-guided-no-backup');
    storage.removeItem(backupKeyFor(GUIDED_SAVE_KEY));
    expect(loadGuided().status).toBe('corrupt');
    expect(storage.getItem(GUIDED_SAVE_KEY)).toBe('{broken-guided-no-backup');

    expect(writeGuided(second)).toBe(true);
    const primaryRaw = storage.getItem(GUIDED_SAVE_KEY)!;
    expect(deleteGuided()).toBe(true);
    expect(storage.getItem(GUIDED_SAVE_KEY)).toBeNull();
    expect(storage.getItem(backupKeyFor(GUIDED_SAVE_KEY))).toBeNull();
    expect(quarantineList().some((entry) => entry.key === GUIDED_SAVE_KEY && entry.raw === primaryRaw && entry.reason === 'deleted')).toBe(true);
  });

  it('roundtrips guided export/import and refuses future or wrong-mode saves', () => {
    const guided = guidedState();
    expect(writeGuided(guided)).toBe(true);
    const exported = exportGuided();
    expect(exported).toBeTruthy();
    expect(importGuided(exported).ok).toBe(true);
    expect(loadGuided().state).toEqual(guided);

    const campaignState = playTo('briefing');
    expect(importGuided(JSON.stringify(campaignState)).reason).toBe('wrong-mode');
    const futureRaw = JSON.stringify({ ...guided, version: STATE_VERSION + 1 });
    storage.setItem(GUIDED_SAVE_KEY, futureRaw);
    const futureLoaded = loadGuided();
    expect(futureLoaded.status).toBe('future');
    expect(storage.getItem(GUIDED_SAVE_KEY)).toBe(futureRaw);
    expect(importGuided(futureRaw).reason).toBe('future');
    expect(storage.getItem(GUIDED_SAVE_KEY)).toBe(futureRaw);
    expect(quarantineList().some((entry) => entry.raw === futureRaw)).toBe(false);
  });
});

describe('fuzz and corruption resilience', () => {
  it('never throws on mutated states and classifies corrupt or future correctly', () => {
    const base = playTo('report');
    const keys = Object.keys(base);
    const replacements: unknown[] = [null, 'invalido', [], 123, {}];
    for (const key of keys) {
      for (const replacement of replacements) {
        const mutated: Record<string, unknown> = { ...base, [key]: replacement };
        const raw = JSON.stringify(mutated);
        let result: ReturnType<typeof parseSaveDetailed> | null = null;
        expect(() => {
          result = parseSaveDetailed(raw);
        }).not.toThrow();
        if (key === 'version' && replacement === 123) {
          expect(result!.status).toBe('future');
        } else if (isValidGameState(mutated)) {
          expect(result!.status).toBe('ok');
        } else {
          expect(result!.status).toBe('corrupt');
        }
        expect(() => safeParseSave(raw)).not.toThrow();
      }
    }
    const nested: Array<[string, unknown]> = [
      ['meters', { ...base.meters, economia: 'x' }],
      ['theatres', { ...base.theatres, angola: { ...base.theatres.angola, controlo: Number.NaN } }],
      ['sentiments', { ...base.sentiments, catolicos: 101 }],
      ['flags', { ...base.flags, bad: { nested: true } }],
      ['casualties', { ...base.casualties, civis: 'x' }],
      ['reports', [{ ...base.reports[0], turn: 'x' }]],
    ];
    for (const [key, value] of nested) {
      const raw = JSON.stringify({ ...base, [key]: value });
      const parsed = parseSaveDetailed(raw);
      expect(parsed.status).toBe('corrupt');
      expect(safeParseSave(raw)).toEqual({ state: null, corrupt: true });
    }
    const validRaw = JSON.stringify(base);
    for (let cut = 0; cut < validRaw.length; cut += Math.max(1, Math.floor(validRaw.length / 40))) {
      expect(() => parseSaveDetailed(validRaw.slice(0, cut))).not.toThrow();
    }
    for (const junk of ['null', 'true', '"text"', '[]', '{}', '{"envelopeVersion":"x"}']) {
      expect(() => parseSaveDetailed(junk)).not.toThrow();
      expect(parseSaveDetailed(junk).status).toBe('corrupt');
    }
  });

  it('works without localStorage being available', () => {
    vi.unstubAllGlobals();
    expect(() => loadSlot('slot1')).not.toThrow();
    expect(loadSlot('slot1').status).toBe('empty');
    expect(listSlots()).toHaveLength(3);
    expect(quarantineList()).toEqual([]);
    expect(getActiveSlot()).toBe('slot1');
    expect(writeSlot('slot1', playTo('briefing'))).toBe(false);
    expect(loadGuided().status).toBe('empty');
    expect(() => deleteSlot('slot1')).not.toThrow();
  });
});

describe('epilogue summary', () => {
  it('includes ending title and reserves for completed campaigns', () => {
    let s = createInitialState();
    s = enterScenes(s, -1);
    for (let t = -1; t <= 34; t++) {
      if (s.phase === 'epilogue') break;
      if (t >= 0) s = enterScenes(s, t);
      while (s.phase === 'scene') {
        s = chooseOption(s, currentScene(s)!.choices[0].id);
        s = advanceScene(s);
      }
      if (t >= 0) {
        const res = resolveTurn(s, answered(s, emptyOrders()));
        s = afterReport(res.state);
      }
    }
    expect(s.phase).toBe('epilogue');
    expect(writeSlot('slot1', s)).toBe(true);
    const summary = listSlots()[0];
    expect(summary.phase).toBe('epilogue');
    expect(summary.endingId).toBe(s.endingId);
    expect(summary.endingTitle).toBeTruthy();
    expect(summary.endingTitleEn).toBeTruthy();
    expect(summary.reserves).toBe(s.reservas);
  });
});

describe('ErrorBoundary recovery reset', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { location: { reload: vi.fn() } });
  });

  it('deletes only the guided save in guided mode', () => {
    expect(writeSlot('slot2', playTo('briefing'))).toBe(true);
    expect(writeGuided(guidedState())).toBe(true);
    setActiveSlot('slot2');
    const boundary = new ErrorBoundary({ children: null, resetTarget: { mode: 'guided', slot: 'slot2' } });
    (boundary as unknown as { reset: () => void }).reset();
    expect(loadGuided().status).toBe('empty');
    expect(loadSlot('slot2').status).toBe('ok');
    expect(quarantineList().map((entry) => entry.key)).toEqual([GUIDED_SAVE_KEY]);
    expect(window.location.reload).toHaveBeenCalledOnce();
  });

  it('deletes only the selected campaign slot in campaign mode', () => {
    expect(writeSlot('slot1', playTo('briefing'))).toBe(true);
    expect(writeSlot('slot2', playTo('briefing'))).toBe(true);
    expect(writeGuided(guidedState())).toBe(true);
    setActiveSlot('slot2');
    const boundary = new ErrorBoundary({ children: null, resetTarget: { mode: 'campaign', slot: 'slot2' } });
    (boundary as unknown as { reset: () => void }).reset();
    expect(loadSlot('slot2').status).toBe('empty');
    expect(loadSlot('slot1').status).toBe('ok');
    expect(loadGuided().status).toBe('ok');
    expect(quarantineList().map((entry) => entry.key)).toEqual([SLOT_KEYS.slot2]);
  });

  it('never deletes a save when no recovery target is available', () => {
    expect(writeSlot('slot1', playTo('briefing'))).toBe(true);
    expect(writeGuided(guidedState())).toBe(true);
    const boundary = new ErrorBoundary({ children: null });
    (boundary as unknown as { reset: () => void }).reset();
    expect(loadSlot('slot1').status).toBe('ok');
    expect(loadGuided().status).toBe('ok');
    expect(quarantineList()).toEqual([]);
  });
});
