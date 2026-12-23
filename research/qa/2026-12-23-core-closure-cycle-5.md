# Core-closure cycle 5 — objective audio, visual rights, map/proof integrity and telemetry trust

**Date:** 2026-12-23

**Branch:** `core-closure-prototype`

**Baseline:** `4a6e4d942863b9f44609fcfe3c189d1be9ff101d` (cycle-4 docs); previous product checkpoint `f547a8f84731197894292837745b3fa16282703d`

**State:** green release-candidate working tree; exact product hash is recorded in the following docs checkpoint. **No push. No core-closure or CC-1 sign-off is claimed.**

## 1. Final evidence gate

The final code/proof-frozen candidate ran `npm run check && npm run proof` after the last proof edit:

| Item | Evidence |
|---|---|
| Process | `process-2ce53bb555be-399ed5845b0f23d744d5383e` |
| Ordering | `scripts/proof.mjs` mtime `2026-12-23T08:29:45.936Z`; run started `08:29:56.581Z`; `proof/summary.json` mtime `08:42:15.436Z` |
| Exit | **0** for the combined command |
| Static/tests | Typecheck passed; ESLint **0 warnings**; **57 suites / 529 tests** |
| Build | Production build passed; existing large-chunk advisory only |
| Accessibility | **0 failures / 11 checks** |
| Visual-rights validator | **32 PASS / 0 FAIL**; generated Markdown mirror byte-for-byte current |
| Browser proof | **360 screenshots / 82 scenes / 35 turns / 1 natural alternative event (`Os colonos levantados`) / 0 console errors / 0 overflow** |
| Cleanup | No listener remained on 4173 or 4194; `git diff --check` passed |
| Telemetry | Production proof telemetry disabled; isolated `TELEMETRY_LOG` was set and the CEO log remained unchanged at `2026-12-23T07:13:35.395Z`, 819,263 bytes |

`proof/` contains **373 PNGs** while the current summary records **360 shots**. The 13-file difference is pre-existing proof-directory hygiene debt, not 13 extra assertions in this run; it remains open and is not hidden by the green summary.

Earlier gate attempts are retained as evidence, not erased: the first full proof exposed a wrong-operation capture; a later combined run stopped on a sentiments test timeout under load average ~26. The isolated sentiments suite then passed **10/10** (long case 2.1 s), so no timeout or assertion was weakened. The final combined run above is the governing result.

## 2. Independent reviews

| Workstream | Verdict and scope |
|---|---|
| Objective audio | **SHIP twice** after scheduler, deterministic-variation, shared synthesis, true-peak-tail, strict-exit and telemetry-isolation remediation |
| Visual-rights revision 4 | **SHIP**, hash-pinned independent recomputation of inventory, rights/provenance semantics, generated mirror and negative controls |
| Map/proof | **SHIP** after visibility, pairwise-collision, mobile-200 and full-gate remediation; subsequent title/capture delta **SHIP** |
| Telemetry summary | **SHIP**; no code path can claim verified human playtest evidence |
| Final camera-restore/hidden-title delta | **SHIP**; exact initial-camera restoration and hidden-title mapping verified against the fresh full-flow logs |
| Documentation delta | **SHIP** after three independent rounds; source-name, ending-count, CJK-quoting, PD/CC0-wording, credits-date and mirror-hash evidence corrections verified, with enhanced Unicode and relative-link scans clean |

Author and approver remained separate. No review treated a green automated gate as CEO taste approval, legal clearance or CC-1 acceptance.

## 3. Objective audio foundation

Implemented in `src/audio/engine.ts`, `src/audio/policy.ts` and new `src/audio/measure.ts`:

- Scheduler catch-up drops missed bars instead of scheduling past-dated bursts; finite one-shots finish cleanly.
- Seeded noise and deterministic three-step SFX variation replace unseeded randomness and sample-identical repetition.
- Realtime and offline rendering share one synthesis/graph path.
- BS.1770-style integrated-loudness helpers and 4× true-peak measurement include the full interpolation tail.
- `scripts/audio-objective.mjs` / `npm run audio:objective` uses port 0, condition-based rendering waits, strict exit gates, working-tree provenance and isolated telemetry.

The final objective run at `2026-12-23T04:03:35Z` exited 0 with deterministic/finite/variation gates true and 0 console errors. Six WAV ffmpeg cross-checks agreed at reported precision. The end-loaded impulse regression changed from **−72.0475 dBTP** before the tail fix to agreement with the first-sample impulse after it. Full method and values are in `research/qa/2026-12-23-audio-objective.md` and `.json`.

**Limits:** no human listening, musical-taste approval, original-score direction or loudness-target compliance is claimed. The true-peak filter remains an approximation (about ±0.5 dB), offline rendering does not capture every realtime transition, and visibility suspend/resume remains unimplemented. The CEO's criticism of the procedural score's musical quality is not answered by these measurements.

## 4. Spínola, credits and visual-rights register

D25 was executed by **removal, not RTP clearance**:

- `public/portraits/spinola.jpg` is deleted; the existing original `illus_spinola.svg` is wired with «Ilustração» / «Illustration» and no photographer credit/source/licence/change note.
- Current product metrics: **44 PORTRAITS definitions / 43 render-referenced** (neto sole unwired); **17 photo-backed definitions / 16 rendered**; **27 illustration-backed definitions / 27 rendered**; **23 credit rows = 17 portrait JPEG + 6 place/document**.
- Disk/inventory: **68 current register rows = 58 distributed-referenced + 1 distributed-unwired + 9 alternate-unreferenced**, plus one separate removed-Spínola traceability row. There are 59 public media files and 9 referenced map layers.
- Rights semantics are independent from provenance: **23 source-checked / 45 source-open** and **62 rights-open / 6 licence-recorded / 0 rights-cleared**. `licence-recorded` is not clearance. Process and register-wide items are not counted as assets.
- Open items remain **22**: 14 asset-specific, 2 register-wide rights and 6 process; only OI-23 was resolved before the exact product commit. OI-08/OI-15/OI-17/OI-18/OI-19 stayed open in the product candidate even after the green gate, pending that exact hash.

Revision 4 added a durable stdlib generator/validator (`npm run visual-rights:generate` / `visual-rights:check`). Fourteen negative fixtures rejected wrong rights/provenance states, process-as-asset classification, missing/extra files even with recomputed totals, stale mirrors, manifest drift and forged clearance records. The validator proves internal consistency, not legal sufficiency or external truth.

The Archive proof now waits for computed lightbox opacity 1 and asserts that entry/lightbox PNG buffers differ. Final-gate hashes are distinct: entry `9a955a0c1f11b842c497117fa8cf20c5f88fdac05d497bc1dc2437df5c66cf59`; lightbox `c8c156e10bee3d4a32db157addc19fbb3c1fbb66f6fe09aef1ae354549f06098`. The final lightbox was visually inspected as a genuinely enlarged illustration with no photographer credit and correct focus restoration.

## 5. Maps, historical honesty and proof integrity

### Product/content changes

- `guine_como`: «a noroeste, fora da carta» moved from y 344 to y 430. Old browser overlap **2,073.036 px² → 0**.
- Conacry: «a ~300 km NW» → **«a ~220–300 km NO»**. IUM records ~220 km; Memória Comum says «pouco mais de 300 km» for the same Soga→Conacry pair. The range preserves the documented conflict instead of selecting a winner; exact distance basis remains unresolved. See `research/history/2026-12-23-conacry-distance-verification.md`.
- Strategic map: PT+EN honesty copy now discloses **different panel scales**.
- Strategic modal at mobile 200%: header wrap/min-width/close alignment fixed; close is visible and genuinely hit-testable before/after scrolling, body scrolling and Escape focus/scroll-lock restoration pass.
- Greyscale helpers verify patterns/text/numbers/glyphs and restore the original computed filter for the expanded strategic and Viriato maps.

### Proof corrections

- Annotation checks now intersect the SVG viewport and clipping ancestors and require visible, fully inside targets with zero overlaps/occluders. They log initial/final cameras and `keyboardPan`; offscreen nonzero rectangles no longer count as visibility proof. No pointer-event CSS is injected.
- Pairwise unit tests cover `guine_como` and Conacry. Old-position/old-wording mutations fail; restored code passes **25/25** focused map tests. The unit rectangle model is heuristic and is backed by real browser measurements.
- `resolveTheatre` no longer assigns an expected filename merely because a cue is first in a shared queue. Capture names require an actual mapped title or exact `expectations[0]` match, and `expectedCaptureSeen` fails when the intended cue never appears. All 20 callers were independently checked. This fixed real mislabelling of Nó Górdio as Mar Verde and also covers Águia and secondary cues.
- Normal scene captures occur at the rest camera. After each of the four annotation-visible captures, the proof clicks the real reset control and waits for the exact initial viewBox plus 100% readout; four `annotation camera restored` log lines confirm restoration before beat/verify captures.
- Hidden Mar Verde and Marosca exposure titles are mapped, so a future hidden-path flow fails loudly rather than silently losing or mislabelling the intended capture.
- Spínola entry/lightbox evidence waits for the 0.2 s backdrop fade to finish and rejects byte-identical captures.

**Accepted residual:** the default phase-focus camera can still clip decorative root-space annotations. The map is aria-hidden and has a canonical text timeline/legend; drag/wheel/keyboard navigation remains available. Proof logs any required pan and keeps separate rest-camera and annotation-visible captures. This is documented in `plan/v04-visual-map-journal.md`; it is not claimed that every annotation is visible by default.

Other residuals: greyscale coverage is strategic + Viriato rather than every theatre map and lacks an in-proof negative control; pairwise unit geometry is heuristic; proof-only guards have no CI protection because CI runs `npm run check` only; non-ancestor overlays and SVG descendants are not exhaustively scanned; about 13 stale PNGs remain in `proof/`. If a future default camera already shows every target (`keyboardPan: false`), the reset control can be disabled and the restore step will fail loudly rather than silently skipping restoration; all four current checks pan and pass.

## 6. Telemetry trust and contamination

Ad-hoc headless QA wrote to the CEO telemetry log before isolation was enforced. The current `/tmp/opencode/guerra-telemetry.jsonl` is preserved unedited and contains **1,881 rows / 642 `session_start` events / 334 sessions, all HeadlessChrome**. It contains **no identifiable human playtest session** and must not be used as CEO playtest evidence.

After the earlier audio incident cutoff (`03:52:24Z`), the file gained **1,874 rows / 635 starts / 327 sessions**, from `04:20:04.089Z` to `07:13:35.278Z`; all 635 starts were HeadlessChrome. Details and event-type counts are in `research/qa/2026-12-23-telemetry-qa-contamination.md`.

`scripts/telemetry-summary.mjs` now emits `evidenceClass: automated-qa` for recognised headless markers, `unclassified` otherwise, and always emits `humanPlaytestEvidence: false` with an explicit text warning. The existing telemetry suite passes **8/8**; the old script fails both new classification tests. Independent review confirmed all 334 current sessions classify as automated QA. Marker-less automation remains `unclassified`, which is fail-closed but less precise; fallback and `--all` test coverage remain residuals.

The standing workflow now requires production preview or a unique isolated `TELEMETRY_LOG` for every ad-hoc browser/audio QA run. Final gates left the CEO log unchanged.

## 7. What remains open

- **CEO/product:** playtest and taste, musical listening/original-score direction, information-density judgement, fiscal tuning and explicit CC-1 acceptance. D18 seats and D17 eras remain paused.
- **Rights/publishing:** OI-01…OI-07, OI-09…OI-14, OI-16 and OI-20…OI-22, including PD/CC BY-SA evidence, neto choice, alternate SVGs, partial portrait manifest, dates/roles, interpretive likeness review, modern boundaries/photo dates, per-item map sources, likeness and root LICENSE/EULA. No external clearance was obtained.
- **Process closure:** OI-08/OI-15/OI-17/OI-18/OI-19 may close only in the following register revision using the exact green product hash and this report. OI-11 remains open independently.
- **History/localisation:** Resolution 183 verbatim source and codex wording, EN theatre tail and Conacry annotation localisation fallback, plus the exact Conacry distance basis.
- **Platform/manual:** real screen readers, visible Tauri window, non-Chromium browsers, real mobile devices and Android on-device/emulator checks.
- **Earlier crash:** not reproduced; root cause remains undetermined and no fix is invented.
- **Proof hygiene/CI:** stale PNG cleanup, broader greyscale/negative controls and CI protection for proof-only guards.

## 8. Checkpoint rule

The product commit may include this green candidate with gate-backed register items explicitly open. Only after that commit exists may a register revision close OI-08/OI-15/OI-17/OI-18/OI-19 using its exact hash and the evidence above. That register/docs checkpoint must rerun `npm run visual-rights:generate`, `npm run visual-rights:check` and all affected doc/agent/orthography/Unicode checks. **Neither checkpoint authorises a push.**
