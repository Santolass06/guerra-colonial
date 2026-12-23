# Core-closure cycle 5 — objective audio, visual rights, map/proof integrity and telemetry trust

**Date:** 2026-12-23

**Branch:** `core-closure-prototype`

**Baseline:** `4a6e4d942863b9f44609fcfe3c189d1be9ff101d` (cycle-4 docs); previous product checkpoint `f547a8f84731197894292837745b3fa16282703d`

**State:** product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; register revision 5 docs checkpoint. **No push. No core-closure or CC-1 sign-off is claimed.**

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
| Browser proof | **360 capture events / 82 scenes / 35 turns / 1 natural alternative event (`Os colonos levantados`) / 0 console errors / 0 overflow** |
| Cleanup | No listener remained on 4173 or 4194; `git diff --check` passed |
| Telemetry | Production proof telemetry disabled; isolated `TELEMETRY_LOG` was set and the CEO log remained unchanged at `2026-12-23T07:13:35.395Z`, 819,263 bytes |

`proof/` contains **373 PNGs**. The earlier statement that `373 − 360 = 13` stale files was incorrect: the summary's `shots` value counts capture **events**, not unique filenames. The fresh revision-5 enumeration in §9 supersedes that subtraction with **354 unique fresh files + 19 enumerated older files**, while distinguishing **360 capture events** and six inferred filename reuses. The hygiene debt remains open and is not hidden by the green summary.

Earlier gate attempts are retained as evidence, not erased: the first full proof exposed a wrong-operation capture; a later combined run stopped on a sentiments test timeout under load average ~26. The isolated sentiments suite then passed **10/10** (long case 2.1 s), so no timeout or assertion was weakened. The final combined run above is the **product-commit** governing result; §9 records the required fresh final-tree gate for the revision-5 docs checkpoint.

## 2. Independent reviews

| Workstream | Verdict and scope |
|---|---|
| Objective audio | **SHIP twice** after scheduler, deterministic-variation, shared synthesis, true-peak-tail, strict-exit and telemetry-isolation remediation |
| Visual-rights revision 4 | **SHIP**, hash-pinned independent recomputation of inventory, rights/provenance semantics, generated mirror and negative controls |
| Map/proof | **SHIP** after visibility, pairwise-collision, mobile-200 and full-gate remediation; subsequent title/capture delta **SHIP** |
| Telemetry summary | **SHIP**; no code path can claim verified human playtest evidence |
| Final camera-restore/hidden-title delta | **SHIP**; exact initial-camera restoration and hidden-title mapping verified against the fresh full-flow logs |
| Documentation delta | **SHIP** after three independent rounds; source-name, ending-count, CJK-quoting, PD/CC0-wording, credits-date and mirror-hash evidence corrections verified, with enhanced Unicode and relative-link scans clean |
| Register revision-5 delta | **SHIP** with no blockers/majors; exact baseline, 17/6 scope, refs, validator, hashes and docs verified. Fresh final-tree proof and atomic refreshed artifacts were explicit conditions |
| Fresh proof artifacts | **SHIP** for one atomic 186-PNG + `summary.json` set, conditional on the capture-mechanics disclosure in §9. A follow-up corrected the stale count from 13 to **19 enumerated older files** without changing the verdict |
| Final disclosure delta | **SHIP** after correcting the notices metric to **UTF-16 code units**, separately from actual file bytes/hash; no blockers or majors remained |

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
- The revision-4 product candidate had **22 open items** and only OI-23 resolved; OI-08/OI-15/OI-17/OI-18/OI-19 stayed open pending the exact hash. Revision 5 at product commit `8fad925b8e69eec1c53e4073f623544910e3a308` now derives **17 open / 6 resolved**: those five close for process/gate scope only, OI-11 and every external source/rights item remain open, current open process-linked assets are **0**, and zero assets are rights-cleared.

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

Other residuals: greyscale coverage is strategic + Viriato rather than every theatre map and lacks an in-proof negative control; pairwise unit geometry is heuristic; proof-only guards have no CI protection because CI runs `npm run check` only; non-ancestor overlays and SVG descendants are not exhaustively scanned; **19 enumerated older PNGs** and the non-normalized/lazy-image capture mechanics in §9 remain open. If a future default camera already shows every target (`keyboardPan: false`), the reset control can be disabled and the restore step will fail loudly rather than silently skipping restoration; all four current checks pan and pass.

## 6. Telemetry trust and contamination

Ad-hoc headless QA wrote to the CEO telemetry log before isolation was enforced. The current `/tmp/opencode/guerra-telemetry.jsonl` is preserved unedited and contains **1,881 rows / 642 `session_start` events / 334 sessions, all HeadlessChrome**. It contains **no identifiable human playtest session** and must not be used as CEO playtest evidence.

After the earlier audio incident cutoff (`03:52:24Z`), the file gained **1,874 rows / 635 starts / 327 sessions**, from `04:20:04.089Z` to `07:13:35.278Z`; all 635 starts were HeadlessChrome. Details and event-type counts are in `research/qa/2026-12-23-telemetry-qa-contamination.md`.

`scripts/telemetry-summary.mjs` now emits `evidenceClass: automated-qa` for recognised headless markers, `unclassified` otherwise, and always emits `humanPlaytestEvidence: false` with an explicit text warning. The existing telemetry suite passes **8/8**; the old script fails both new classification tests. Independent review confirmed all 334 current sessions classify as automated QA. Marker-less automation remains `unclassified`, which is fail-closed but less precise; fallback and `--all` test coverage remain residuals.

The standing workflow now requires production preview or a unique isolated `TELEMETRY_LOG` for every ad-hoc browser/audio QA run. Final gates left the CEO log unchanged.

## 7. What remains open

- **CEO/product:** playtest and taste, musical listening/original-score direction, information-density judgement, fiscal tuning and explicit CC-1 acceptance. D18 seats and D17 eras remain paused.
- **Rights/publishing:** OI-01…OI-07, OI-09…OI-14, OI-16 and OI-20…OI-22, including PD/CC BY-SA evidence, neto choice, alternate SVGs, partial portrait manifest, dates/roles, interpretive likeness review, modern boundaries/photo dates, per-item map sources, likeness and root LICENSE/EULA. No external clearance was obtained.
- **Process closure:** OI-08/OI-15/OI-17/OI-18/OI-19 are resolved for process/gate scope only in register revision 5 at exact product commit `8fad925b8e69eec1c53e4073f623544910e3a308`. OI-11 remains open independently; historical/rights residuals are not closed.
- **History/localisation:** Resolution 183 verbatim source and codex wording, EN theatre tail and Conacry annotation localisation fallback, plus the exact Conacry distance basis.
- **Platform/manual:** real screen readers, visible Tauri window, non-Chromium browsers, real mobile devices and Android on-device/emulator checks.
- **Earlier crash:** not reproduced; root cause remains undetermined and no fix is invented.
- **Proof hygiene/CI:** cleanup of the 19 enumerated older PNGs, broader greyscale/negative controls and CI protection for proof-only guards. The `shotOn` scroll/image and notices-unit follow-ups were completed in cycle 6; see `research/qa/2026-12-23-core-closure-cycle-6.md`.

## 8. Checkpoint result and rule

The product commit exists at `8fad925b8e69eec1c53e4073f623544910e3a308` with the five gate-backed items explicitly open in revision 4. Register revision 5 now uses that exact hash to close only OI-08/OI-15/OI-17/OI-18/OI-19 for process/gate scope. Its derived state is **17 open / 6 resolved**, with OI-11 and all external items open. `npm run visual-rights:generate` and `visual-rights:check` pass **32/32**; the valid control and **5/5 negative closure fixtures** behave as required, with the restored valid control also passing. Independent revision-5 register/docs, final-disclosure and fresh-artifact reviews are **SHIP**, subject to the disclosure below. Because revision 5 edits `THIRD-PARTY-NOTICES.md`, which Vite bundles as `third-party-notices.txt`, a fresh full `npm run check && npm run proof` was run for the final app tree and exited **0**; §9 records its identity, artifact set and limits. Current mirror: **226,815 bytes**, SHA-256 `47a5d80a8d6d9ceba04aee3954c2eb02f188182cb0a4b1b4250d1adf4b48ef23`. The revision-5 docs checkpoint was completed locally at `ddd1d86937b7e9df64dd61c9f25ca828fa7b06d9`; cycle 6 subsequently completed the `shotOn` and notices-unit follow-ups with a fresh gate. **Neither checkpoint authorises a push, external clearance or CC-1 sign-off.**

## 9. Fresh revision-5 final-tree gate and artifact hygiene

**Historical scope:** this section records cycle 5 only. Cycle 6 later completed the capture-mechanics follow-up; the counts and blank-portrait observation below remain cycle-5 evidence, not current-state claims.

**Run identity.** Process `process-2ce53bb555be-2f8efb59585f545b2711eb97` ran `npm run check && npm run proof` from `2026-12-23T10:30:25Z` and exited **0**; `proof/summary.json` was written at `10:42:26.326Z`. The gate passed typecheck, ESLint **0 warnings**, **57 suites / 529 tests**, production build, a11y **0/11** and visual-rights **32/32**. Proof recorded **360 capture events / 82 scenes / 35 turns / 1 natural alternative (`Os colonos levantados`) / 0 console errors / 0 overflow**. Summary SHA-256: `d75c7cbd1f2012ecabd2f4cf6b5c646d0b1b564e374fdc8a3abfae0d14a2b7a8`. No listener remained on 4173/4174/4194. The production proof created no telemetry log; the CEO log remained unchanged at **1,881 rows / 819,263 bytes**, mtime `2026-12-23T07:13:35.395Z`.

**App-tree binding.** A manifest of **168** files covering `src/`, `public/`, root build/config files, `THIRD-PARTY-NOTICES.md` and `scripts/proof.mjs` was byte-identical before and after the run. Both manifests have SHA-256 `02987e2124c06e16916c2330fc13f12d9798b5fce65bc659f4647af323954f6c`. Thus the PNG differences below are capture-mechanics variance, not product changes during the run.

**Capture-mechanics limit.** `shotOn` (`scripts/proof.mjs:56-66`) captures the viewport at the current scroll, with no scroll normalization and no general lazy-image await. Beat captures follow `waitForFollowed('.theatre-actions')` (`:2292-2294`), so their scroll position can vary with layout. Individual PNGs are illustrative captures, **not pixel-stable or scroll-normalized evidence**; the functional evidence is the DOM-metric assertions and logs in `proof/summary.json`. In this run, `72a-theatre-beat-no-gordio.png` shows the Kaulza portrait container blank because the lazy image had not loaded at that capture moment. The same portrait is loaded in `72a-theatre-verify-no-gordio.png` from the same run, and dedicated portrait loading is separately asserted at `proof.mjs:3552/3573`; no functional guard depends on beat-capture pixels. The open follow-up is `shotOn` scroll normalization + lazy-image await as a **proof-script-only** change with its own proof rerun.

**Summary and artifact delta.** The summary changes are limited to the notices log value **47,449 → 47,791 UTF-16 code units** (the `b` suffix in `proof/summary.json` is a unit mislabel: `proof.mjs:673-685` logs JavaScript `text.length`; the actual `THIRD-PARTY-NOTICES.md` file grows **47,693 → 48,035 bytes**, with current SHA-256 `476e0129931b9d23e026f9eff9746f799f3b867b2e381e501537f80f2edbf9bf`, for the intended revision-5 edit), an annotation rectangle position variance of about **5 px** with overlap still **0**, and mobile WarRoom height **18,017 → 18,018 px**. This single run refreshed **186 tracked PNGs + `summary.json`**; they are included atomically in this checkpoint, with no old/new mixing. Independent artifact review is **SHIP** with this disclosure. Correcting the log suffix belongs to the open proof-script-only follow-up; the run's summary was not edited manually.

**Directory enumeration.** The proof window is bounded by the a11y report at `10:32:37.469Z` and summary at `10:42:26.326Z`; the earliest proof PNG is `10:32:41.916Z` and newest `10:42:23.558Z`. Within that window, `proof/` contains **373 PNGs = 354 unique fresh files + 19 older files**. The summary's **360 capture events** therefore exceed the 354 unique fresh filenames by **six inferred filename reuses**. The summary does not store the event filename list, so the six reused names are **not enumerated or independently verified**; a reused file reflects the run's last capture event for that name. The older files have mtimes from 2026-12-16/18/22 and are:

```text
02-prologue.png
08-warroom-empty.png
72a-theatre-beat-mar-verde.png
72b-theatre-beat-mar-verde-eco.png
73-alt-2-a-marcha-da-maioria-silenciosa.png
73a-interlude-alt-2-a-marcha-da-maioria-silenciosa.png
73b-alt-2-a-marcha-da-maioria-silenciosa.png
86-scene-constituinte.png
86a-interlude-scene-constituinte.png
prec-preview-01-briefing.png
prec-preview-02-scene.png
prec-preview-02b-scene-majoria.png
prec-preview-03-decisions.png
prec-preview-04-ending.png
prec-preview-04b-ending-full.png
theatre-preview-01-plan.png
theatre-preview-02-launch.png
theatre-preview-03-verify.png
theatre-preview-04-briefing10.png
```

Seventeen are legacy names with zero literal references in `scripts/proof.mjs`. The other two are dynamic Mar Verde beat names; their cues logged **0 beats**, so the beat-capture branch at `proof.mjs:2294` did not write them in this run. Independent review verified the filenames, references and cue logs and accepted the artifact set; the **Lead's mtime enumeration** supplied the 354/19/window counts, which the reviewer could not independently recompute with its toolset. These 19 files remain explicit hygiene debt and were not silently deleted.

The post-disclosure app-tree recheck and final full-check result are recorded in `plan/CONTEXT.md`.
