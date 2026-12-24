# Core-closure cycle 9 — audio, visual-rights preservation and platform evidence (uncommitted candidate)

**Date:** 2026-12-23/24
**Branch:** `core-closure-prototype`
**Baseline:** `2e24da7f3b1834cb56028d4c0b79af7148a47021`
**State:** all cycle-9 work is uncommitted. **No push and no CC-1/core-closure sign-off.** Independent platform review turn 2 returned NO-SHIP; the reusable-driver/raw-evidence remediation is now technically green, and independent platform turn-3 re-review is SHIP; independent final verification turn-2 re-review is SHIP (`research/qa/2026-12-24-final-verification-review.md`); final governed gate passed; local commit is pending. Create a local commit only after fresh final evidence and independent SHIP; formal OI-10/OI-11, CEO/human and external-rights gates remain separate.

## 1. Scope

- Audio mount/visibility/diagnostics remediation: phase-mount SFX through `decideMountSfx`, real `lastSfx`/`sfxStarts`/`sfxStartsById`, compile-time exhaustive ending-cue mapping, master-volume and coherent mute/disabled behaviour, plus regression suites.
- OI-10: nine unreferenced alternate SVGs preserved byte-identically under `research/assets/portraits-alternates/`; distributed wired SVGs reduced from 36 to 27, with inventory/hash/notices guards.
- OI-11: portrait manifest coverage completed to 18 entries with deterministic generation and core-field/coverage guards. Both items have independent implementation-review SHIP evidence but remain formally open for exact pinned-green-commit closure.
- Current playtest kit rewritten for the real 35-turn core, isolated telemetry, A1–A10 tasks and PXI/audio/evidence sheets. Proposed targets are not CEO-approved and observed cells are blank.
- QA-only platform delta: reusable headless Firefox BiDi smoke, visible Tauri debug-binary smoke and explicit Android exclusions. These do not replace the governing full proof or establish human/platform acceptance.

## 2. Governing full gate — green

Process `process-2ce53bb555be-324e38ce400e9eb69666cf86` ran `npm run check && npm run proof` with `VITE_TELEMETRY=0` and isolated log `/tmp/guerra-cycle9-qa-gate-1798069617907.jsonl`; it exited **0**. The log was absent and no listener remained on 4173/4194.

| Item | Evidence |
|---|---|
| Static/tests | Typecheck and ESLint clean; **68 suites / 687 tests** |
| Build | Production build passed |
| Accessibility | **0 failures / 11 checks** |
| Visual rights | **15 Python tests + 37/37 checks** |
| Proof | **375 capture events / 82 scenes / 35 turns / 1 natural alternative / 0 console errors / 0 overflow**; mobile overflow `[]`; 651 log lines |
| Summary | `proof/summary.json`, **350,986 bytes**, SHA-256 `9a4835e1683bff0ad26883083db8a1b7be6da61362443ad45d3dea9c1751c36e` |
| A11y artifact | SHA-256 `13911858b3be14f4c274188c9d5b007c9973886a49ec7a0d2d0035f372c9f9c9` |

A previous process, `process-2ce53bb555be-1afce4d74a160548c9c87a26`, exited 1 because the new proof used AudioSettings key `effects` instead of `sfx`. The one-line harness fix was followed by the green full gate above. Its 350 partial PNG refreshes are not accepted as a separate artifact set.

The final QA-only gate ran as `VITE_TELEMETRY=0 TELEMETRY_LOG=/tmp/guerra-cycle9-check-final-20261224.jsonl npm run check` and exited **0** with typecheck/ESLint clean, **68 suites / 687 tests**, a11y **0/11**, and **25 Python tests + 37/37 visual-rights checks**. The isolated telemetry log is absent and no listener remains on 4173/4194/5173. All 74 current `dist` files are byte-identical to both platform manifests at SHA-256 `c7bbc975a966921d8a8a403874ebe43ef78078c08f6ba4738425a318615f545d`; `proof/summary.json` and the a11y artifact retain the governing hashes above.

An intermediate check without `VITE_TELEMETRY=0` emitted a different bundle with the telemetry property absent (`{}`). The fail-closed platform gate rejected that form and the Lead inventory caught the dist mismatch. The governed rerun restored exact byte equality; no product source changed during the investigation. Evidence builds must use the governed environment and reverify the complete dist manifest before platform evidence is cited.

## 3. Proof audio and renewal evidence

- **193 cue checks** cover all 12 cue IDs. Initial title state has no active cue, an uninitialised context and zero cue/SFX starts.
- **35 report entries** have exactly one boom and one paper each. **29 report exits** (turns 0–28) add no exit boom.
- Four seeded real-save endings render the correct title/cue and one mount sequence each: `abril`, `republica-popular`, `ordem-conservadora`, `presidencialismo-spinolista`.
- Master slider probe: 70→100→70%; all sliders disable under mute without value loss, including after reload. Mute/reduced persistence and muted resume are covered.
- Simulated document visibility suspends/resumes the same cue/anchor with `cueStarts` 1→1. This is not a real OS tab-switch claim.
- Turn-8 Guiné renewal: manual **5 screens / 7 clicks**, skip-all **2 screens / 4 clicks**, `finalStatesMatch:true`. These scripted metrics are not human task-time, misclick or comprehension evidence.

## 4. Balance, performance and objective audio — green with limits

Process `process-2ce53bb555be-4eda9f5b8cf58be7b712abdd` exited **0**:

- Balance report/check: **300 runs / 7 ending families / 0 invariant failures**, guided `democracia1976`; negative reserves **22 all / 3 budget-conscious / 19 free-spending**. JSON SHA-256 `2f7c27e79d47ce27686d3ab5ebdcd2b184f7b1281c7f32e9ee24610d173fb05b`. No fiscal tuning or upper negative-share tolerance is approved.
- Local performance: cold starts **251.27 / 235.43 / 252.86 ms**; settings **65.29 / 8.78 / 10.32 / 6.43 / 7.49 ms**; start→prologue **14.19 ms**; **0 errors/violations**. Artifact SHA-256 `8a7dfe9dfa59874b45ad5205a87b9e0be33575e67921c65dcd9d22d0524540f4`. This is local headless Chromium only.
- Objective audio: **12 cues / 9 SFX / 3 stings**, deterministic/finite/variation gates true, **0 console errors**. JSON SHA-256 `4c3da6c53d10ceabb23d2cabec908c81ee2a81cb0ba26d7975fb942e2b1b2a4c`. Fresh FFmpeg remeasurement of all six new WAVs agreed within ≤0.05 LU/dBTP.
- Isolated audio telemetry contained one HeadlessChrome row, classified `automated-qa`, `humanPlaytestEvidence:false`; SHA-256 `7dbc028cd794682058ae63f23c4f805b6a506ad81787c4f2c45890123c2c81bc`.

These results do not establish loudness-target compliance, musical quality, human listening/taste or target-hardware performance.

## 5. Platform evidence

Actual fail-closed control evidence and its verification scope are recorded in `research/qa/2026-12-24-platform-negative-controls.md`; independent acceptance and reviewer limits are in `research/qa/2026-12-24-platform-evidence-review.md`.

### 5.1 Headless Firefox — technically green, independent turn-3 re-review SHIP

`scripts/qa/firefox-smoke.mjs` and `npm run platform:firefox` drive the existing production `dist` in headless Firefox 162.0.2 over WebDriver BiDi, with isolated temporary profile, port-0 Vite/Firefox transport and telemetry. Flow: start → prologue → scene → reload → Continue → same scene, including beat reveal and visible-image checks.

`research/qa/2026-12-23-firefox-smoke.json` is **ok=true**, SHA-256 `19664b8326bab9a2f66f7209d9cf53ee94c41d0df4e2c790f4f56007f5bf1c09`:

- **19/19 exact checks**, **0 console errors**, three screenshots, all **11 gates true**.
- Capabilities prove `browserName=firefox` and `moz:headless=true`.
- All 74 `dist` files are hashed before and after; manifest SHA-256 `c7bbc975a966921d8a8a403874ebe43ef78078c08f6ba4738425a318615f545d` is unchanged and still matches the current build byte-for-byte. Every PNG records that hash, a timestamp and a fresh semantic phase binding.
- The telemetry gate uses static production-bundle evidence (`VITE_TELEMETRY:"0"`, enable comparison and no compiled DEV=true), not runtime environment wording. Telemetry file presence/bytes/rows/SHA are captured after owned processes stop and **before** run-directory deletion; final result is absent/0 rows and `removedWithRunDir:true`.
- Lead negative controls all exited 1 without changing real artifacts: compiled telemetry enabled, nonempty capture with wrong phase semantics, and post-run manifest mutation.
- Lead verified `node --check`, actual PNG hashes and visual content, including the regenerated restored scene.

Scope: headless engine smoke only; not visible-browser, audible autoplay/device, manual screen-reader, Tauri, Android or target-hardware evidence. Independent turn-3 re-review is SHIP (`research/qa/2026-12-24-platform-evidence-review.md`).

### 5.2 Visible Tauri debug binary — reusable-driver remediation green, independent turn-3 re-review SHIP

Independent review turn 2 rejected the first ad-hoc artifact for destroyed raw SQLite evidence, missing reusable driver/exact-check declaration, transitional AT-SPI reads, geometry/document inconsistencies and vacuous telemetry-disabled wording. That artifact is rejected history, not current evidence.

The remediation uses `scripts/qa/tauri_smoke.py` (SHA-256 `9b9782879ebdb0a419609d829cb93e617f4c75c8abf5658f11721df0e7959729`) and `scripts/qa/test_tauri_smoke.py` (**10 helper tests**, passing under both `/usr/bin/python3` and PATH `python3`). Current `research/qa/2026-12-24-tauri-smoke.json` is **ok=true / 30 of 30 exact checks / 14 of 14 gates**, SHA-256 `3f80975d083cb8a7e044f3392eb4a011dfe25af522932c981212616f4dbb8b89`.

- Seven PNGs, eight AT-SPI trees, six background AT-SPI actions, five SQLite snapshots and **55 hash-verified artifact entries**. Owned launch/stop identity uses PID+address+class and `/proc` start time; no owned process or run directory remains.
- Isolated fresh start → Novo Governo → prologue → first scene → Guardar → Menu/Continuar → same scene → actual process stop/relaunch with the same isolated XDG profile → identical raw primary/backup save-value hashes across before-restart/after-stop/after-relaunch/after-continue and the same scene restored.
- Consistent read-only SQLite backup-API snapshots and immutable ItemTable UTF-16LE dumps are preserved with hashes; every database reports `integrityCheck=ok`. Raw state has no `guided` key; none is invented. Primary/backup `savedAt` may differ.
- Exact transient status text `PROGRESSO GUARDADO` is captured through unbound AT-SPI Text methods and matched case-insensitively while preserving the observed uppercase string.
- Menu is an `atMenu` overlay while `state.phase` remains `scene`, so its scene document title is expected. Actual restart boots `phase=start`, hence the title-screen document. Identical PNGs can legitimately have different document semantics.
- Every capture preserves raw Hyprland client before/after JSON and requires three identical pixel hashes, a new-phase hash and matching semantic documents/headings/buttons afterward; transient statuses are recorded separately. AT-SPI frames are semantic-only; no uniform mapping to Hyprland coordinates is claimed. Logical 752×758 capture at scale 1.25 produces physical 940×947 PNGs; both coordinate spaces and scale are recorded.
- Compiled-bundle telemetry disablement is the real gate; native log absence is informational only because the sink belongs to Vite middleware. The log is measured before cleanup.
- Actual negative controls using temporary output/dist overrides exited 1 without changing real artifacts: compiled telemetry enabled failed before launch; temporary dist mutation after the first capture ended at 29/30 with `distIdentityStable=false`. Unit controls cover stale signatures, missing/duplicate/failed checks and pixel stability.
- Existing debug binary: **199,023,112 bytes**, SHA-256 `ce2086cdd6aadbcf9e0941936eebf9ddf26b40d88b9906bfe1ffe0d7be4198bd`; WebKitGTK 2.54.3, Rust 1.100.0, Hyprland 0.57.2/Wayland. Build process `process-2ce53bb555be-c024455e0ce6eb5401582126` exited 0.

Limits: PNGs exclude the top 80 logical pixels because of a documented unrelated external notification; filtered layer JSON is preserved, with no full-window/top-bar pixel claim, full-desktop capture or notification interaction. The centered start screen with an additional Continue button can place its top label inside that excluded strip; this is not asserted as a product defect. Scope is visible Linux x86_64 debug/WebKitGTK only, not release/installers/other OS, human playtest, manual screen reader, audible audio, performance or store approval. Independent turn-3 re-review is SHIP (`research/qa/2026-12-24-platform-evidence-review.md`).

### 5.3 Android exclusion

Read-only feasibility review found that emulator console transport requires fixed even ports 5554–5682; port 0 is unsupported. Prior boot was unproven and no real device is available. Existing AVDs may belong to other work. No APK rebuild, AVD, emulator, user ADB server, SDK or Android profile was started or changed. Emulator and real-device checks remain explicit exclusions, not silent passes.

## 6. Atomic artifact inventory

Lead parsed every `capture <name>:` line in the governing summary and compared the directory with HEAD:

- **375 events / 369 unique root PNG names / 0 missing / 0 unparsed capture lines**.
- Repeated names exactly: `11b-scene-gente-que-vem-de-longe` ×3, `14c-scene-recepcao` ×3, `86b-scene-constituinte` ×3.
- Root `proof/*.png`: **388 = 369 fresh unique + 19 older**. Against HEAD, fresh files are **301 byte-identical + 64 modified + 4 untracked**. The four new files are the manual/skip renewal first/destination captures.
- All **19 older root PNGs are byte-identical to HEAD**; none belongs to the successful run and all remain an explicit cleanup item: `02-prologue.png`, `08-warroom-empty.png`, `72a-theatre-beat-mar-verde.png`, `72b-theatre-beat-mar-verde-eco.png`, `73-alt-2-a-marcha-da-maioria-silenciosa.png`, `73a-interlude-alt-2-a-marcha-da-maioria-silenciosa.png`, `73b-alt-2-a-marcha-da-maioria-silenciosa.png`, `86-scene-constituinte.png`, `86a-interlude-scene-constituinte.png`, `prec-preview-01-briefing.png`, `prec-preview-02-scene.png`, `prec-preview-02b-scene-majoria.png`, `prec-preview-03-decisions.png`, `prec-preview-04-ending.png`, `prec-preview-04b-ending-full.png`, `theatre-preview-01-plan.png`, `theatre-preview-02-launch.png`, `theatre-preview-03-verify.png`, `theatre-preview-04-briefing10.png`.
- `proof/platform/` is separate: **58 files = 10 PNGs + 8 AT-SPI JSON + 40 raw Tauri files**. The raw set contains 5 SQLite databases, 5 ItemTable dumps, 14 client before/after JSON files, 7 capture-candidate JSON files, 1 filtered notification-layer JSON, 4 process launch/stop JSON files and 4 stdout/stderr logs. These are not included in the governing proof's 375 events or 388 root PNGs.
- Failed full-gate fragments and early Tauri candidates were not accepted or mixed into the final sets.

Universal pixel stability is still not claimed for the governing Playwright proof; cycle-6 repeatability limits remain applicable.

## 7. Rights and documentation state

- Register revision 5 remains **17 open / 6 resolved / zero rights-cleared**. Current inventory: **50 public files / 59 current rows / 10 notDistributed / 27 shipped wired SVGs**; source **23 checked / 36 open**; rights **53 open / 6 licence-recorded / 0 cleared**.
- OI-10/OI-11 implementation and independent reviews are complete, but both remain formally open for exact pinned-green-commit closure. No external source or rights clearance is inferred.
- A stale generated narrative saying OI-10 review was pending was corrected in the source JSON and regenerated. The final gate passes **25 Python tests + 37/37 checks**; structured items and narrative agree.
- `plan/desktop-packaging.md` records the reusable drivers, current raw evidence, negative controls and exclusions. `HANDOFF.md`, `plan/CONTEXT.md`, `README.md` and `plan/lessons.md` identify cycle 9 as an uncommitted candidate with independent platform turn-3 re-review SHIP and final verification turn-2 re-review SHIP (`research/qa/2026-12-24-final-verification-review.md`) and final governed gate passed; local commit pending. Final review state and any commit hash must be updated after the reviews and local commit actually occur.

## 8. Review state

- **Platform review turn 2: NO-SHIP.** F1 blocked the first Tauri artifact for missing raw persistence evidence/reusable driver; F2 found transitional AT-SPI/document/geometry inconsistencies; F3 found build-unbound telemetry claims; F4 found Firefox captures unbound to dist identity. Firefox now has 19/19 checks and 11/11 gates; Tauri has a reusable declared 30-check driver, raw SQLite/hyprctl/proc evidence, a preserved final green run and actual negative controls. **Independent platform turn-3 re-review is SHIP** (`research/qa/2026-12-24-platform-evidence-review.md`); independent final verification turn-2 re-review is SHIP (`research/qa/2026-12-24-final-verification-review.md`); final governed gate passed; local commit remains pending.
- OI-10 independent review: **SHIP** on turn 2; earlier baseline/process objections were withdrawn and the stale test count fixed. Exact-commit formal closure remains open.
- OI-11 earlier independent reviews: **SHIP**; exact-commit formal closure remains open.
- Final audio/proof review: **SHIP** on turns 1–2, including the `effects`→`sfx` harness fix. Two prologue paper sounds and the 400 ms boom limiter were assessed as intentional, not closure defects. Human listening/taste remains separate.
- **Final independent verification turn-2 re-review is SHIP** (`research/qa/2026-12-24-final-verification-review.md`), with F1 remediated and mutation-tested. Final governed gate/local commit is pending. No review status in this section may be read as CEO acceptance.

## 9. CC-1 gate audit

Audited against `research/qa/2026-12-19-core-closure-audit.md` §6. All criteria must hold on one pinned commit; candidate evidence does not close the core.

| Gate | Current evidence | Status |
|---|---|---|
| **G1 — static/unit/build** | Governing full gate and final governed check: **68/687**, build, ESLint clean, a11y 0/11, rights **25 Python + 37/37** | Green on candidate; pinned-commit reconfirmation required |
| **G2 — trustworthy E2E** | Fresh proof **375 events / 82 scenes / 35 turns / 1 alt / 0 errors / 0 overflow**, exit-enforced; summary/artifact inventory matched | Green on candidate; pinned-commit reconfirmation required |
| **G3 — deterministic replay** | `tests/determinism-orders.test.ts` included in the green suite; shuffled-key and same-seed evidence remains cited | Existing green evidence; not independently re-audited this cycle |
| **G4 — reproducible balance** | Fresh report/check exact match, 300 runs/7 families/0 invariants/guided `democracia1976`; artifact hash recorded | Green on candidate; fiscal approval separate |
| **G5 — interaction quality** | Scripted renewal screen/click counts exist; agreed human task-time/misclick/comprehension targets are not approved or measured | **Open — CEO** |
| **G6 — visual/historical fidelity** | OI-10/OI-11 implementation reviews SHIP; revision 5 remains 17 open/6 resolved/zero cleared; external source/rights items remain | **Open** |
| **G7 — audio experience** | Objective render/cue/mute/reduced/simulated-visibility evidence green | **Open — human listening/taste and target compliance** |
| **G8 — saves, language and docs** | Save floor/tests, raw Tauri restart evidence and EN theatre evidence exist; personal epilogue remains PT-only with notice; explicit CEO-accepted exclusions are not settled | **Open** |
| **G9 — human and platform checks** | Remediated headless Firefox 19/19/11 and visible Tauri debug 30/30/14 are technically green; local performance is green. Independent platform turn-3 and final verification turn-2 re-reviews are SHIP; CEO playtest, manual screen reader, real mobile/Android, target hardware and explicit exclusions remain | **Open** |

D18/D17 remain paused. No push, formal OI-10/OI-11 register closure or CC-1 sign-off is authorised by this report.

## 10. Next

1. Independent platform turn-3 and final verification turn-2 re-reviews are SHIP (`research/qa/2026-12-24-platform-evidence-review.md`; `research/qa/2026-12-24-final-verification-review.md`). Rerun the governed final gate/scans after the last edit before the local commit.
2. After the last edit, rerun the governed final check, appropriate proof/platform gates, syntax/diff/link/foreign-script/invisible/new-comment scans and process/telemetry cleanup. Recompute root/platform inventories and exact dist/artifact hashes.
3. Finalize review state here and in `HANDOFF.md`, `plan/CONTEXT.md`, `README.md`, `plan/desktop-packaging.md`, lessons and publishing/release rows. Create a local commit only with fresh green evidence and independent SHIP, using the CEO identity and required trailer; record its hash.
4. Formal OI-10/OI-11 register closures likely require a subsequent revision on the exact pinned green commit. CEO playtest/taste/interaction targets, human audio, external rights/source items and explicit manual/platform exclusions remain open. **No CC-1 closure and no push without formal closure and separate explicit CEO authorisation.**
