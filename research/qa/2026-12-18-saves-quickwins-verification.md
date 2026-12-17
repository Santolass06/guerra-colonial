# Independent verification — quick wins + multiple saves / D23 (2026-12-18)

**Verifier:** independent Verification / Game Tester cell (fresh subagent), working tree on top of `4138926`, built app served on private port 4198; no repo edits by the verifier. **Lead fixes applied after the report and re-verified with unit tests + full proof.**

## Verdict

**Ship to CEO tablet playtest: YES** — no data loss, crashes, overflow or console errors in required flows; all quick-wins regressions pass. Two **Medium** save-recovery UI defects (B1, B2) plus one Low copy issue (B3) were found and fixed before the block commit; doc mismatches were corrected.

## 1. Multiple saves UI — 12/12 PASS

| Check | Evidence |
|---|---|
| Clean storage modal | `role=dialog`, `aria-modal=true`; 3 slots «Vazia»; guided empty; PT labels pre-AO90; Escape closes, focus `open-saves`, body overflow restored |
| New game slot 2 + play | active-slot=`slot2`; envelope `{envelopeVersion:1, appVersion:"0.1.0", state.version:4}`; played to turn 0 briefing; backup envelope present; slot1/3/guided untouched |
| Slot summary after Menu | date `17/12/2026, 20:27`; chapter/period, phase, reserves, «Activa» badge |
| Export JSON | `quinto-imperio-slot-2.json`, valid envelope, feedback «Ficheiro exportado.» |
| Valid import into empty slot 3 | file input `slot-slot3-file`; feedback «Save importado.»; slot3 state equals export; active stays slot2 |
| Corrupt / future import rejection | `Ficheiro inválido ou save corrompido. Nada foi alterado.` / `Save de uma versão mais recente…`; slot bytes unchanged |
| Wrong-mode + guided import | guided→campaign and campaign→guided rejected «Este save pertence ao outro modo de jogo.»; valid guided upload works |
| Occupied «Novo jogo» confirm | nested confirm, Escape/cancel keep slot; confirm writes prologue envelope, backup equals old primary |
| Load slot1/slot2 switching | active slot + chapter resume correctly; active badge moves |
| «Apagar» + quarantine | confirm; primary+backup removed; quarantine entry `reason:"deleted"` with exact raw; export and clear confirm work |
| EN labels + back PT | `Saved games`, `Slot 1–3`, `Active`, `Load/New game/Delete/Export/Import`, phase labels; PT restored |
| Cleanliness | 0 console errors / page errors / stray notices |

## 2. Save robustness / recovery (D23)

| Check | Result |
|---|---|
| Corrupt primary + valid backup (active) | PASS — single notice «…Recuperado do último ponto seguro.», primary repaired from backup, backup unchanged, quarantine entry `corrupt`, Continuar resumes; second boot 0 notices |
| Corrupt primary + no backup (active) | PASS — raw byte-identical, quarantined, notice mentions quarantine, load disabled, summary corrupt, export raw, clear confirm exists |
| **B1 — clear quarantine** | **FAIL before fix → FIXED.** Feedback «Quarentena limpa.» but quarantine immediately repopulated because `refresh()` → `listSlots()` re-quarantined the still-present corrupt primary. Root cause: read-only listing had side effects. Fixed: `listSlots()` and `getGuidedSummary()` are strictly read-only; clear stays clear (primary raw untouched; a later boot/load may quarantine it again by policy). Regression: `tests/saves.test.ts` + proof clear-quarantine check. |
| Future versions | PASS — `state.version:999`, `envelopeVersion:999`, guided future all byte-identical and untouched, future notice, load disabled, raw export enabled |
| Legacy raw v4 | PASS — loads cleanly; autosave writes envelope and backups old raw |
| Legacy v3 migration | PASS — notice «Save antigo migrado…», envelope v1 + state v4 with `secretFunds:180`, `operationProgress:{}`, `theatreQueue:[]`, backup = v3 raw, resumes |
| Corrupt v3 | PASS — quarantined, notice, load disabled |
| Envelope on autosave | PASS — prologue/scene envelopes v1, backup = previous |
| Guided separation / backup / corrupt / delete | PASS — guided key only, isolated from campaign slots, backup recovery repairs primary, corrupt raw kept + quarantined, guided delete leaves campaign intact |
| **B2 — non-active corrupt slot + valid backup** | **FAIL before fix → FIXED.** Slot 2 showed «Cópia de segurança disponível» but «Carregar» disabled and export returned corrupt raw; backup unreachable via UI. Fixed: `SavesModal` enables Load when `status === 'corrupt' && backupAvailable`; `loadSlot` recovers backup, quarantines corrupt raw and repairs primary. Regression: `tests/saves.test.ts` + proof non-active slot 3 recovery check. |
| **B3 — main confirm copy** | **FIXED.** `cf.note`/`cf.noteGuided` no longer say progress is lost; they state previous progress stays in this slot's backup/quarantine and other slots are unaffected. `sv.quarantineClearNote` notes a remaining corrupt primary can be copied to quarantine again on reopen. |

## 3. Quick wins regressions — 7/7 PASS

| Check | Evidence |
|---|---|
| Fine-tune sliders | default 50/30/20; 6 labelled range sliders (0–100/5); Psicosocial→0 = 60/40/0; Mobilidade→50 = 50/50/0; branch zeroing; reset default; 0 preset buttons |
| Theatre zoom/expand | 100→150%, scrollable internal canvas, no page overflow; modal dialog with expanded map + legend, Escape focus restore; next cue resets 100% |
| Archive photo lightbox | nested dialog, title/credit/licence link, Escape closes only lightbox + restores focus to trigger; second Escape closes Archive |
| Journal rail 1440px | complementary, 6 meters, 2 sections, no scroll lock, focus returns to toggle |
| Journal drawer 1280px | dialog/aria-modal, backdrop, body scroll lock, Escape + focus restore |
| Mobile 390×844 @200% | WarRoom `scrollWidth=390=innerWidth`, 0 offenders, topbar static, fine-tune open also clean |
| Mobile 390×844 @132% Saved games | modal fits viewport (339×743), no horizontal overflow, 3 cards + guided + quarantine |

## 4. Doc check — `plan/save-versioning.md`

Matches keys, envelope, functions, labels and boot policy. Discrepancies corrected after the report: export of corrupt/future returns raw unchanged (normalized envelope only for ok/migrated); `deleteSlot`/`deleteGuided` quarantine is best-effort (quota failure does not block explicit delete); only corrupt backups are quarantined (future backups untouched); `listSlots`/`getGuidedSummary` are strictly read-only; clear-quarantine reappearance caveat documented.

## 5. Final Lead evidence after fixes

- `npm run check`: **25 suites / 219 tests** (31 in `tests/saves.test.ts`), ESLint 0 warnings, Vite build, a11y **0 failures / 11 checks**.
- `npm run proof`: **320 screenshots, 83 scenes, 35 turns, 2 alternative events, 0 console errors, 0 overflow** — includes B1 clear-quarantine and B2 non-active backup recovery checks.
