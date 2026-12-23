# Core-closure cycle 8 — EN theatre localisation and operation-fallback/history remediation (local checkpoint)

**Date:** 2026-12-23

**Branch:** `core-closure-prototype`

**Baseline:** `eca2927957f263786293b36af80ffa75f33191c5` (cycle-7 clean-head evidence checkpoint).

**State:** the cycle-8 diff is a **local checkpoint**; identity is recorded by `git log -1` once the local commit exists. It changes product/content/UI/test/proof-script sources and regenerates proof and QA artifacts on top of the baseline. **No push. No fiscal-tuning, target-hardware, external-rights or CC-1/core-closure sign-off is claimed.** Latest CEO instruction: after the local commit, stop for CEO testing; no push without a later explicit CEO order.

## 1. Checkpoint scope

- **EN theatre layer:** `src/content/era1961/enTheatre.ts`, `enTheatreReport.ts` and `theatre/en/` cover all 14 operation profiles (scene blocks, grades/hidden variants, maps, roles) plus engine report text via `theatreReportTextInLang`; TheatreView, WarRoom, ReportView, Journal, Briefing, ViewRail and StrategicMap render EN with per-item PT fallback and visible notices. The personal epilogue remains PT-only with its EN notice.
- **Operation-name fallback remediation:** derived metadata (`nameEnFallback` on `OpSummary`/`JournalOperationEntry`, `operationNameFallback` on `StrategicMapModel`) plus a visible EN notice at every consumer (StrategicMap, Briefing, ViewRail, Journal, GuidedCouncil); blank/whitespace EN dictionary values count as missing via `hasText`.
- **Journal grouping:** both journal builders (`buildJournal`/`buildJournalTurns`) share one operation grouping (`collectJournalOperations` in `src/sim/journal.ts`, re-exported through `src/ui/journalData.ts`), producing full per-turn Journal operation entries.
- **GuidedCouncil notice:** the EN notice condition now includes `opInLang.translated` (`launchedOps.some((op) => !op.translated)`).
- **D32 turn-aware theatre naming:** `src/sim/theatreNames.ts` centralises `theatreNameForTurn` — Guiné/Guinea through turn 28 (annual 1973), Guiné-Bissau/Guinea-Bissau from turn 29 (annual 1974), avoiding the new name for roughly nine pre-declaration months of 1973. Briefing, journal, strategic map, War Room and report share the helper; `tests/theatre-history-remediation.test.ts` covers the turn-28/29 boundary. Lead decision after History Desk review; settled.
- **New/extended tests:** `tests/i18n-operation-fallback.test.ts`, `tests/i18n-theatre.test.ts`, `tests/i18n-theatre-view.test.ts`, `tests/i18n-theatre-report.test.ts`, `tests/i18n-theatre-report-fallback.test.ts`, `tests/theatre-history-remediation.test.ts`, plus updates to existing i18n/journal/strategic-map/warroom/orthography suites.

## 2. Frozen process gate

Frozen process `process-2ce53bb555be-f9e7a11a4babb879a4f2a7e5` ran:

```bash
npm run check && npm run proof
```

Exit **0**.

| Item | Evidence |
|---|---|
| Static/tests | Typecheck passed; ESLint **0 warnings**; **65 suites / 661 tests** |
| Build | Production build passed |
| Accessibility | **0 failures / 11 checks** |
| Visual rights | Validation **0 failures**; register revision 5 and its open rights items unchanged |
| Proof | **371 shots / 82 scenes / 35 turns (0–34) / 1 natural alternative (`Os colonos levantados`) / 0 console errors / 0 overflow**; mobile overflow `[]` |
| Summary artifact | `proof/summary.json` **86,376 bytes**, **635 log lines**, SHA-256 `8f24cafcdb613df3916d26186c1113fb628d3c1b3f250a50e83c85cb930857ff` |
| Cleanup | Isolated telemetry absent; no listener on 4173/4174/4194 |

Artifact enumeration verified from the summary log and directory: **384 PNGs = 365 fresh files + 19 enumerated older files**; 371 capture events span 365 unique names, with six extra events explicitly from `11b-scene-gente-que-vem-de-longe` ×3, `14c-scene-recepcao` ×3 and `86b-scene-constituinte` ×3. `shots` counts capture events, not unique filenames. Universal pixel stability is not claimed; the cycle-6 repeatability limits still apply.

## 3. Balance report/check — PASS

`npm run balance:report` and `npm run balance:check` passed with an **exact fresh recalculation matched** against both committed renderings.

- **300 runs**, all **7 ending families** present, **0 invariant failures**; guided mode **`democracia1976`** (35 turns / 81 scenes / 0 alternative events, valid state).
- Negative-reserve runs: **22** overall / **3** budget-conscious / **19** free-spending.
- Artifact SHA-256:

```text
3c82bac842bb759e71484fafd91ea2108f8c12ea0944834ed10d2a28366c7113  research/qa/2026-12-23-balance.json
0217a8b960b7227d4f6263955dd0a68e101aee3b9be4bae4433424087a1f5128  research/qa/2026-12-23-balance.md
```

The payload is unchanged from cycle 7 (the Markdown is byte-identical); the JSON provenance now records baseline `eca2927957f263786293b36af80ffa75f33191c5` with `workingTreeDirty=true` because the evidence candidate was uncommitted at generation. No upper negative-share tolerance, fiscal tuning or CEO balance approval is inferred.

## 4. Review history

1. **Round 5 — NO-SHIP:** silent StrategicMap operation-name fallback (blank/whitespace EN name fell back to PT with no metadata and no visible notice). Remediated with shared derived metadata/notices at every consumer and full Journal operation entries.
2. **Round 6 — NO-SHIP:** GuidedCouncil ignored `opInLang.translated`, so untranslated operation copy showed no EN fallback notice. Fixed in the notice condition.
3. **Round 7 — independent delta review SHIP** by source/fixture inspection. The reviewer's test execution was **shell-denied and is not claimed**; the author focused gate was **21 suites / 242 tests**.
4. The earlier independent history review was **SHIP**, and **no historical copy changed** during these code-review rounds.
5. **Independent artifact reviews:** proof/balance precheck **SHIP**. Performance artifact recomputation was clean across budgets and all 83 served files. Turn 2 returned **NO-SHIP for stale documentation and unrecorded final-run provenance/hygiene**; the current-tree turn-3 re-review returned **SHIP** after marker, provenance and contended-artifact-retention remediation. Process exit/watcher output remains author-session evidence, and the overwritten contended bytes remain explicitly unavailable.
6. **Docs-delta follow-up:** turn 4 returned **NO-SHIP** after a global identity-wording replacement rewrote two historical cycle-6 sentences into a false uncommitted conditional. The actual cycle-6 code/docs hashes `aa27a1b6fac14fe3334be27934b55b3f4de759d1` and `40521a6413feb420d7b4ea9fa34472615a878265` were restored, conditional wording was confined to cycle 8, and review-label precision was corrected. Turn 5 returned **SHIP with no remaining majors**. Author checks after the fix: agent-docs/orthography **11/11**, **40** relative links with zero broken, changed-text Unicode scan zero findings, `git diff --check` and proof syntax exit 0.

## 5. Failing-first evidence

- New `tests/i18n-operation-fallback.test.ts`: baseline **9/9 failed** before the round-5 fix, then **9/9 passed**.
- Extended GuidedCouncil cases: baseline **3 failed / 12 total** before the round-6 fix, then **12/12 passed**.

## 6. Performance — contended failure retained, idle-host rerun green

The first cycle-8 performance run **failed only the first settings action at 598.15 ms versus the 100 ms budget**. Recorded values, retained without hiding the failure:

| Measurement | Samples (ms) | Budget | Result |
|---|---|---:|---|
| Cold starts | 1275.77 / 1421.68 / 1046.82 | each < 5,000 | PASS |
| Settings open, first action | 598.15 | < 100 | **FAIL** |
| Settings open, other actions | 65.15 / 97.29 / 37.83 / 29.25 | each < 100 | PASS |
| Start → prologue | 87.19 | < 100 | PASS |
| Console/page errors | 0 | 0 | PASS |

Host load was **16.03 on 12 CPUs** with another project's **rustc** build active, so that run is contention-affected and is not governing evidence. The contended artifact was generated at `2026-12-23T21:55:59.484Z` with SHA-256 `b955c070aec41c0f3be584899a320b010f030bd9fa95e74b6899a66f4571a5d4`; it was overwritten by the final rerun and its original bytes were not retained, so the table above is a transcription from the retained process output rather than a recoverable artifact.

Process `process-2ce53bb555be-e59ca77aa8fadc668e4cf208` then waited for load1 < 6.0 and no active rustc. At measurement start load1 was **5.04** with `active_rust=False`; after completion it was **4.71**. The fresh rerun exited **0**:

| Measurement | Samples (ms) | Budget | Result |
|---|---|---:|---|
| Cold starts | 255.43 / 234.78 / 239.38 | each < 5,000 | PASS |
| Settings open | 81.38 / 7.97 / 6.44 / 12.22 / 8.08 | each < 100 | PASS |
| Start → prologue | 16.66 | < 100 | PASS |
| Console/page errors | 0 | 0 | PASS |

Final `research/qa/2026-12-23-performance-smoke.json`: generated `2026-12-23T22:01:45.721Z`, baseline `eca2927957f263786293b36af80ffa75f33191c5`, `workingTreeDirty=true`, **24,092 bytes**, SHA-256 `b7ebe5de33b87d9ebfa530ad76f9b471b927a78e51b154942da98b423e9c5213`; `summary.ok=true`, zero violations. Dist manifest SHA-256 `027d7a56f03918791494c444fd6918ca87e7dad7add6825a4706365c1d5ee61c`; JS `dist/assets/index-D6WdpU2P.js` **2,181,870 raw / 637,539 gzip bytes**, SHA-256 `6c954f23da24625cc8bcf19363416a60e952efa41e95a893936f39c8a4564759`. Isolated telemetry was absent and no listener remained on 4173/4174/4194.

This remains local headless Chromium smoke, not target-hardware 60 fps, real-device, Tauri or universal platform approval. The earlier failed run and the capacity condition are retained here so the green rerun does not erase the contention incident.

## 7. CC-1 gate audit (G1–G9)

Audited against `research/qa/2026-12-19-core-closure-audit.md` §6 using current evidence and earlier cycle reports. **The core is not marked closed.** CC-1 requires all criteria on one pinned commit; the green rows were measured on the evidence candidate and must be reconfirmed on the pinned checkpoint before any closure claim.

| Gate | Evidence | Status |
|---|---|---|
| **G1 — static/unit/build** | Frozen gate exit 0 this cycle: typecheck, ESLint 0, **65 suites / 661 tests**, build, a11y **0/11** | Fresh green evidence on the evidence candidate; pinned-commit reconfirmation required for CC-1 |
| **G2 — trustworthy E2E** | Fresh proof exit 0: **371 shots / 82 scenes / 35 turns / 1 alternative / 0 console errors / 0 overflow**, mobile overflow `[]`; exit-enforced; summary hash `8f24cafc…057ff` matches the run-scoped artifacts | Fresh green evidence on the evidence candidate; pinned-commit reconfirmation required for CC-1 |
| **G3 — deterministic replay** | `tests/determinism-orders.test.ts`: shuffled answers/ramos/doutrina key order resolves to identical result and report; same-seed replay deterministic | Existing green test evidence cited; not re-audited this cycle |
| **G4 — reproducible balance** | `tests/balance.test.ts` reproduces the committed artifact across 300 runs; `npm run balance:check` exact equality against `research/qa/2026-12-23-balance.json`/`.md` (7 families, 0 invariants, negative-reserve paths, guided `democracia1976`); docs reference the artifact | Existing green test/artifact evidence cited; fresh recalculation matched this cycle |
| **G5 — interaction quality** | Preset/War Room/theatre prototypes still need agreed task-time, misclick, screen-count and comprehension measurement with the CEO | **Open** |
| **G6 — visual and historical fidelity** | External visual-rights clearance pending; register revision 5 remains **17 open / 6 resolved**, zero assets rights-cleared | **Open** |
| **G7 — audio experience** | Objective audio evidence exists from cycle 5, but human listening/taste sign-off is pending | **Open** |
| **G8 — saves, language and docs** | EN theatre layer and cycle-8 docs are implemented, but explicit CEO-accepted exclusions remain open | **Open** |
| **G9 — human and platform checks** | CEO playtest, screen-reader, real mobile/Android, visible Tauri and non-Chromium checks pending; local performance smoke is green but target-hardware evidence remains open | **Open** |

D18/D17 remain paused. Nothing here authorises a push or a closure claim.

## 8. Still open and next

- **Lead:** the checkpoint is local; **stop for CEO testing** per the latest CEO instruction and make **no push without a later explicit CEO order**. The idle-host performance rerun and all marker replacements are complete; report §6 retains both the contended failure and the governing green run.
- **CEO:** evaluate the EN theatre layer, operation-fallback notices, D32 turn-aware naming, interactive maps/cue flow, fiscal prototype, Archive/Spínola presentation, objective audio foundations, refreshed proof artifacts and current balance/performance evidence. Human listening, musical taste, fiscal tuning and information-density judgement remain explicit CEO gates.
- Remaining open items from earlier cycles still stand: target-hardware/platform checks, external rights/OI-11, Resolution 183 source and exact Conacry basis, 19 older-PNG cleanup, broader greyscale/negative controls, full-proof CI, manual screen-reader/non-Chromium/real-device/visible-Tauri/Android checks, and explicit CC-1 acceptance. The earlier crash remains unreproduced with root cause undetermined.
