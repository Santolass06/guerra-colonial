# Save versioning, slots and recovery (D23)

## Storage keys and envelope

Campaign slots live in `localStorage`:

| Slot | Primary key | Backup key |
|---|---|---|
| `slot1` (active default, legacy key) | `guerra-colonial-save-v1` | `guerra-colonial-save-v1-backup` |
| `slot2` | `guerra-colonial-save-slot-2` | `guerra-colonial-save-slot-2-backup` |
| `slot3` | `guerra-colonial-save-slot-3` | `guerra-colonial-save-slot-3-backup` |

Other keys:

- `guerra-colonial-active-slot`: `slot1` | `slot2` | `slot3` (missing/invalid falls back to `slot1`).
- `guerra-colonial-guided-v1`: single guided save ("A História Original"), with `-backup` beside it.
- `quinto-imperio-quarantine-v1`: JSON array of at most 5 `{ key, slot, savedAt, reason, raw }` entries.
- `guerra-colonial-settings-v1`: settings (unchanged, not migrated by this layer).

Every write stores a versioned envelope (`serializeSave` in `src/sim/persist.ts`):

```json
{
  "envelopeVersion": 1,
  "appVersion": "0.1.0",
  "savedAt": "2026-12-17T10:00:00.000Z",
  "state": { "version": 4, "...": "GameState" }
}
```

Reads accept both envelopes and legacy raw `GameState` JSON (the QA/proof injection path and old installs). `envelopeVersion > 1` or `state.version > STATE_VERSION` returns status `future`; known older `state.version` runs the sequential migration chain; malformed or invalid results return `corrupt`; nothing is deleted on boot.

`parseSaveDetailed(raw)` returns `{ status: 'empty' | 'ok' | 'migrated' | 'future' | 'corrupt', state?, migratedFrom?, meta?, ... }`. `safeParseSave(raw)` remains as the `{ state, corrupt }` compatibility wrapper.

## Slots, backup and quarantine rules

- `writeSlot(slot, state)` validates `isValidGameState` and refuses guided states. Before overwriting the primary:
  - existing primary `ok`/`migrated` raw is copied verbatim to the slot's `-backup` key;
  - existing primary `corrupt`/`future` raw is copied to quarantine first (never lost). If backup/quarantine cannot be written (quota), the write is aborted and the primary is left intact.
  - Then the new envelope is written with a fresh `savedAt`.
- `writeGuided` applies the same rules to the guided key.
- `loadSlot(slot)` / `loadGuided()`:
  - primary `ok` → state;
  - primary `migrated` → old raw is copied to backup, primary is repaired with a migrated envelope, state returned with `migratedFrom`;
  - primary `corrupt` → raw is quarantined (primary left in place), then backup is tried: valid backup is loaded, primary repaired from it, result has `recoveredFromBackup: true`; a corrupt backup is also quarantined (a future-version backup is left untouched); result `corrupt`;
  - primary `future` → returned untouched, never quarantined or overwritten;
  - primary empty → `empty`.
- `deleteSlot(slot)` / `deleteGuided()` are explicit user actions: the primary raw is copied to quarantine on a best-effort basis (a quota failure does not block the deletion), then primary and backup keys are removed.
- `listSlots()` / `getGuidedSummary()` are strictly read-only summaries (`savedAt`, `turn`, `phase`, `endingId`, `endingTitle`, `reserves`, `migratedFrom`, `backupAvailable`) — they never write to storage or quarantine. A non-active slot with a corrupt primary and a valid backup shows `backupAvailable` and can be loaded from the Saves modal: `loadSlot` recovers the backup, quarantines the corrupt raw and repairs the primary. Corrupt active/guided raws are quarantined at boot (or on load/delete/overwrite); non-active corrupt raws stay untouched in their slot until loaded with a backup, overwritten or deleted.
- Quarantine keeps the newest 5 entries (deduplicated by key + raw). `clearQuarantine()` is explicit (behind confirmation in the Saves modal) and takes effect immediately; `exportQuarantine()` returns the JSON array. If a corrupt primary raw still remains in its slot, a later boot/load can quarantine it again (the primary itself is never auto-deleted).
- Boot notices (single `.start-notice` status line): corrupt/quarantined, recovered from backup, future version (untouched), older save migrated. Unknown/future data is never silently removed.

## App behaviour

- Boot loads the active slot and guided save; the old boot `removeItem` calls are gone.
- Start screen: `Novo Governo` starts in the active slot (confirm if the active slot or current campaign is occupied); `Continuar` loads the active slot; `Jogos guardados` / `Saved games` (`data-testid="open-saves"`) opens the saves modal (`data-testid="saves-modal"`).
- Saves modal: three campaign slots with date/time, chapter/period, phase, ending title and reserves; actions Load, New game (confirm if occupied), Delete (confirm), Export (`quinto-imperio-slot-N.json`), Import (file picker, validated/migrated; invalid or future files leave the slot untouched). Guided section has the same load/export/import/delete actions. Quarantine section appears when entries exist with Export quarantine and Clear quarantine (confirm).
- Loading a slot sets the active slot and resumes that state; guided and campaign saves stay separate. TopBar remains 6 buttons.

## Optional fiscal fields in state v4 (2026-12-22, D27)

`taxPolicy`, `Orders.nextTaxPolicy` and `turnOpeningEconomy` are optional and structurally validated; state version remains 4 and no migration is required. Missing tax policy means Keep/Keep. `beginTurn` captures `turnOpeningEconomy` after delayed letters and before scenes; `enterScenes` also captures it for an old briefing save that lacks the field. An old save loaded already in scene/WarRoom phase cannot reconstruct that snapshot, so its next resolution uses the currently available Economy once; the following `beginTurn` restores the normal opening-snapshot rule. Old saves remain readable but use the new Economy-linked revenue curve from their next resolution, as recorded in D27.

## ErrorBoundary recovery targets (2026-12-22)

Destructive error recovery uses an explicit `RecoveryTarget { mode, slot }` and the single `deleteRecoverySave` gateway. Guided mode quarantines/removes only `GUIDED_SAVE_KEY` and its backup; campaign mode affects only the selected campaign slot. Start/menu and the outer App-level fallback have no target and therefore no destructive button. This adds no save field or migration. Actual reset tests cover guided, campaign and no-target preservation.

## Migration runbook (future `STATE_VERSION` bumps)

1. Bump `STATE_VERSION` in `src/sim/engine.ts` (e.g. 4 → 5) and update `createInitialState` / engine accordingly.
2. Add exactly one sequential migration keyed by the *source* version in `SAVE_MIGRATIONS` in `src/sim/persist.ts` (or call `registerMigration(4, fn)`): it receives the parsed object and must return a new object with `version: 5` and the new fields/defaults. Never mutate in place; never skip a version; a missing step makes the chain reject as corrupt (and quarantines the raw).
   - Example: `registerMigration(4, (s) => ({ ...s, version: 5, newField: default }))`.
3. Keep existing older migrations (e.g. 3 → 4 emits `version: 4`, then 4 → 5 runs) so v3 saves still reach the current version.
4. Add a fixture from the previous version (`tests/saves.test.ts` / `tests/persist.test.ts` pattern) and assert migration fields, `migratedFrom`, and `isValidGameState`.
5. If the envelope shape changes, bump `ENVELOPE_VERSION` similarly; old envelope versions must stay readable. Future state or envelope versions stay status `future` and untouched.
6. Run `npm run check` and proof; never auto-delete unknown/future/corrupt raw data — copy to quarantine and leave the primary in place until an explicit user overwrite/delete.

## Export / import JSON format

Export of a readable slot (`ok`/`migrated`) writes a normalized versioned envelope JSON (`envelopeVersion`, `appVersion`, `savedAt`, `state`). Export of a `corrupt` or `future` slot returns the raw stored text unchanged so it can be inspected or recovered; an empty slot returns nothing. Imports accept envelope or legacy raw `GameState` JSON (including older versions that migrate). `importSlot(slot, text)` / `importGuided(text)` parse, migrate and validate first; empty/corrupt/future/wrong-mode files are rejected without changing the existing slot. On success the old slot follows normal write rules (backup for ok/migrated, quarantine for corrupt/future) before the imported state is written. Campaign imports reject guided saves and vice versa.

## Known limits

- `localStorage` is typically ~5 MB per origin (browser/WebView/Tauri); exports are the manual transfer/backup path between devices and browsers.
- Quarantine is capped at 5 entries to stay inside the quota; export quarantine before clearing or before accumulating more.
- If storage is unavailable or full, writes return failure gracefully and gameplay continues in memory; no data is overwritten. Settings are stored separately and untouched by save operations.
- Devices/browsers do not sync automatically; use Export/Import JSON in the Saves modal.
