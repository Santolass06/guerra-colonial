# Core-closure R6 — OI-11 exact-commit process closure

**Date:** 2026-12-24

**Base:** `e52753795c3abb2bba35dad1826ed2cd5952d8ce`

**State:** product/evidence commit `f8ba618fabc4f0554c03134e01b342f3ab5014d5` is local on `core-closure-prototype`; this docs follow-up is uncommitted. Independent technical/complete reviews through turn 3 and staged-commit review turn 4 are **SHIP**; the post-verdict final gate passed. This docs follow-up requires its own gate/review. **No push, G6 closure, CC-1 sign-off or CEO acceptance is claimed.**

## 1. Scope and trust anchors

Revision 6 closes **only OI-11 for process/gate scope** at exact cycle-9 product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`. The register moves from **17 open / 6 resolved** to **16 open / 7 resolved**. OI-10 and every asset-specific/register-wide source/rights item remain open; zero assets are rights-cleared.

The five older process closures (OI-08/OI-15/OI-17/OI-18/OI-19) retain legacy product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; OI-23 history is unchanged. Each resolved process item now has structured `commitEvidence.productCommit`, checked against its own anchor and the full hash in state/resolution/evidence. No future R6 commit hash is embedded in the candidate.

OI-11 has exactly **18 unique one-way assetRefs**: 17 current `portrait-photo:*` assets, including distributed-unwired neto, plus `portrait-illustration:spinola`. Removed Spínola JPEG, nine preserved alternates, places and maps are excluded. No asset or manifest receives a reciprocal OI-11 `processRefs`; these refs do not affect source/rights status or inventory totals.

## 2. Register, validator and tests

- `research/sources/visual-rights-register.json`: **275,132 bytes**, SHA-256 `13449c0d40552aa870d27f9e271a0dacb6cb9c0f4016fba77d6c29d36aeef474`.
- Generated `research/sources/visual-rights-register.md`: **239,240 bytes**, SHA-256 `1e0e7eb02769aef58dd1971ebfe7b5de93b62a094911dd721952a137dc18828c`.
- `research/sources/portraits-manifest.json` remains byte-identical at **37,032 bytes**, SHA-256 `ac3e9ed668a63d10100e8881a46de9c44164800697bac9aa5fb8f80cb655fb10`; `places-manifest.json` remains byte-identical at SHA-256 `908ab05c454287cab9de5e8afd0e5f0a980b9871a4e74db5a45ff76a6f5ab6a4`.
- Two consecutive `npm run visual-rights:generate` runs were byte-identical. Derived inventory/source/rights metrics are unchanged; only item counts and `portraitsManifestCoverageOpenItem: "OI-11" → null` changed. Markdown renders the null coverage pointer as an em dash, not `None`.
- Python discovery: **43 tests passed = 33 visual-rights regression tests + 10 Tauri-driver helper tests**. Validator: **40/40 PASS, 0 failures**. Mutation controls cover wrong revision/baseline/commit, legacy-anchor overwrite, mandated 16/7 IDs, OI-10 closure/OI-11 reopening, empty/missing/extra/wrong/duplicate refs, missing manifest coverage, reciprocal process refs, stale notices and null rendering.
- `THIRD-PARTY-NOTICES.md` is **48,381 bytes**, SHA-256 `e9a25f83c5cb7d641b33dcea1597d009b51f809d8f29d271840bcfb7fc473602`; its bundled status now matches revision 6, mixed per-item commits, 16/7 counts and OI-11 process-only closure. Licence/attribution statements and external residuals are preserved.

Logs: `/tmp/cc1-r6-all-python-tests.log`, `/tmp/cc1-r6-validator-after-review-fixes.log`, `/tmp/cc1-r6-generate-first.log`, `/tmp/cc1-r6-generate-second.log`.

## 3. Governing candidate gate and build

Process `process-2ce53bb555be-22afa473e04d0a437ecd0797` ran `VITE_TELEMETRY=0 TELEMETRY_LOG=/tmp/guerra-r6-candidate-check.jsonl npm run check`; **exit 0**, log `/tmp/cc1-r6-candidate-check.log`:

- **68 suites / 687 Vitest tests**, typecheck and ESLint clean;
- production build succeeded;
- a11y **0 failures / 11 checks**;
- **43 Python tests + 40/40 visual-rights checks**;
- telemetry log absent and no QA listener remained.

The resulting dist has **74 files**, manifest SHA-256 `48dd3565dc70a422475ff64dea845019c5a03ab5614c62433c8a22d46ddce3f0`. Bundled `third-party-notices.txt` is **48,381 bytes**, SHA-256 `e9a25f83c5cb7d641b33dcea1597d009b51f809d8f29d271840bcfb7fc473602`.

After the handoff/context/README/publishing/platform docs edits, process `process-2ce53bb555be-296e72d6eb56db22f81ff5d6` reran the same governed check; **exit 0**, log `/tmp/cc1-r6-final-candidate-check.log`, with the same **68/687**, a11y **0/11**, **43 Python +40/40** results and absent telemetry. The rebuilt dist remained byte-identical at **74 files / `48dd3565dc70a422475ff64dea845019c5a03ab5614c62433c8a22d46ddce3f0`**, and both platform manifests still match it.

The final product-tree gate after the staged-review wording and report-header cleanup was process `process-2ce53bb555be-c69daf847ae084ad911ea296`, log `/tmp/cc1-r6-commit-check.log`, **exit 0** with the same **68/687**, a11y **0/11**, **43 Python +40/40** results and absent telemetry. It postdates every product-commit file; dist remained **74 files / `48dd3565dc70a422475ff64dea845019c5a03ab5614c62433c8a22d46ddce3f0`**, matching both platform manifests. Product/evidence commit `f8ba618fabc4f0554c03134e01b342f3ab5014d5` contains 213 paths and was created with the CEO identity and required trailer.

Process `process-2ce53bb555be-9e0127e879a3eba269aee0d7` ran the governed `npm run build && cargo tauri build --debug --no-bundle`; **exit 0**, log `/tmp/cc1-r6-tauri-build.log`. Debug binary: **199,023,176 bytes**, SHA-256 `26bee52cc0d5134259930f178e8bfe6fea2f714c7e71fac26a0d94f0e6a47624`. Dist remained at the same 74-file hash; build telemetry was absent. An unrelated user Cargo test in another project was identified by `/proc` cwd and left untouched.

## 4. Full E2E proof and artifact inventory

Process `process-2ce53bb555be-639fa57c93ee5ca6b67ca558` ran the governed `npm run proof`; **exit 0**, log `/tmp/cc1-r6-proof.log`:

- **375 capture events / 82 scenes / 35 turns (0–34) / 1 natural alternative** (`Os colonos levantados`);
- **0 console errors / 0 overflow**; telemetry log absent; no proof/Vite process remained;
- bundled notices HTTP 200, **48,381 bytes / 48,133 UTF-16 code units**;
- `proof/summary.json`: **350,986 bytes / 651 log lines**, SHA-256 `62e4b2ff8fc8e7a12f35a595bd3d0c6486cdaf730cfaa15701b9ba9d5ee47e24`.

Lead parsed every capture line and compared root artifacts with HEAD:

- **375 events / 369 unique PNG names / 0 missing / 0 unparsed capture lines**;
- repeated names exactly `11b-scene-gente-que-vem-de-longe` ×3, `14c-scene-recepcao` ×3 and `86b-scene-constituinte` ×3;
- root `proof/*.png`: **388 = 369 fresh unique + 19 older**;
- fresh files against HEAD: **227 byte-identical + 142 modified + 0 untracked**;
- the same 19 older PNGs remain an explicit cleanup item; no deletion is authorised by this report.

Universal pixel stability is not claimed. Balance/report/performance/objective-audio drivers were not rerun for this notices/register-only delta; older performance artifacts bound to the previous dist are not presented as current R6 dist measurements. Determinism and balance suites did run inside the green 687-test gate.

## 5. Fresh platform evidence on the same dist

### Firefox

Process `process-2ce53bb555be-41570d4f5291c59ba5313d38`, log `/tmp/cc1-r6-firefox.log`: **exit 0**, `ok=true`, **19/19 checks / 11 gates**, 0 console errors, three phase/dist-bound PNGs, compiled telemetry disabled, stable dist and complete cleanup. Artifact `research/qa/2026-12-23-firefox-smoke.json`: **33,553 bytes**, SHA-256 `1c00a436dd769e58c5c3568bc68f749696e4a9a86a2922e9d663dc12cfb60366`.

### Visible Tauri debug

Process `process-2ce53bb555be-b10966fb262a91f8f272296c`, log `/tmp/cc1-r6-tauri.log`: **exit 0**, `ok=true`, **30/30 checks / 14 gates**, seven PNGs, eight AT-SPI trees, six actions and five raw SQLite snapshots. Raw persistence/client evidence, semantic stability, dist identity, telemetry measurement and cleanup gates all pass; owned processes remaining is empty and the run directory was removed. Artifact `research/qa/2026-12-24-tauri-smoke.json`: **166,533 bytes**, SHA-256 `fc0da293b306f118f33779dd90a4afaaf7efcf36185cd8c3d8d0b4d76b391090`. Driver remains SHA-256 `9b9782879ebdb0a419609d829cb93e617f4c75c8abf5658f11721df0e7959729`.

Lead independently verified **58 artifact entries = 3 Firefox + 55 Tauri**, **58 unique existing paths**, zero byte/SHA-256 errors, and `git check-ignore` exit 1 with empty output. Both platform manifests record the same actual **74-file dist at `48dd3565dc70a422475ff64dea845019c5a03ab5614c62433c8a22d46ddce3f0`**. `proof/platform/` remains **58 files**. Focused `tests/desktop.test.ts`: **3/3 PASS** (`/tmp/cc1-r6-desktop-test.log`). Telemetry logs were absent.

Scope remains headless Firefox and visible Linux x86_64 debug/WebKitGTK/Hyprland only, with the documented top-80-logical-pixel notification exclusion. These are not human playtest, manual screen-reader, audible-audio, real-mobile/Android, release/installer or target-hardware acceptance.

## 6. Independent review history

- **Turn 1: SHIP for the five-file technical candidate.** The reviewer verified target IDs, exact refs, legacy anchors, unchanged inventory/rights, generated mirror, notices and mutation controls. Low findings asked for a counting-convention clarification, a narrower stale-OI-11 regex and additional trust-boundary review.
- **Turn 2: SHIP after remediation.** The reviewer reproduced the clarified note, narrowed regex and correct-sentence control, wrong revision/baseline and missing-manifest mutations, fresh-copy reverse-ref test, **43 Python tests**, **40/40 validator checks**, deterministic render/summary and unchanged manifests. No blocking finding remained.
- **Turn 3: SHIP for the complete local candidate.** The reviewer inspected the actual 213-path diff and current docs, independently recomputed the register/notices/proof/platform/dist hashes and inventories, verified the latest gate postdates every candidate file, and found no blocking finding or overclaim. All 58 platform paths are unique, existing, hash-valid and commit-eligible; both platform manifests match the actual 74-file dist. Older current-status wording is confined to explicitly superseded history. Local-commit SHIP is not CEO acceptance, CC-1 closure or push authorisation.
- **Turn 4: SHIP for the actual staged commit.** The reviewer inspected the index rather than the working tree, recomputed all staged evidence hashes and register semantics, verified 213 staged paths (1 added +212 modified), zero unstaged/untracked paths, all 58 platform files and all four raw logs tracked, and confirmed the post-fix gate postdates the final report edit. Two stderr logs changed in the delta; two stdout logs were byte-identical reruns already in HEAD. No blocking finding remained. Resulting local product/evidence commit: `f8ba618fabc4f0554c03134e01b342f3ab5014d5`.

Reviewer: `/root/cc1-r6-review`. No review status constitutes CEO acceptance.

## 7. CC-1 boundary

G1/G2 have fresh candidate evidence. G3/G4 retain deterministic/reproducible suite evidence; no new balance report is claimed. G5 CEO interaction targets/measurement, G6 OI-10 and external visual/source/rights evidence, G7 human listening/taste/target compliance, G8 final docs/language/explicit exclusions and G9 CEO playtest plus manual/target-platform checks or explicit CEO-accepted exclusions remain **open**. OI-11 is a process/gate closure candidate only, not external clearance. D18/D17 remain paused.

## 8. Next

1. Current handoff/context/README/publishing/platform docs and this report are updated. The post-docs gate recorded above passed and reconfirmed dist `48dd3565dc70a422475ff64dea845019c5a03ab5614c62433c8a22d46ddce3f0` plus both platform bindings; after any further edit, rerun the affected gate and reconfirm those bindings before commit.
2. Independent complete review turn 3 and staged-commit review turn 4 are SHIP. Product/evidence commit `f8ba618fabc4f0554c03134e01b342f3ab5014d5` is local after the final gate recorded above. This docs follow-up records that hash and requires its own green gate/review before a local docs checkpoint. **No push.**
3. OI-10 still needs its written Lead-scope/CEO delete-preserve decision. Next technical order after R6: reconcile the 19 older root PNGs by reference/hash, add run-scoped proof artifact guards, then add isolated full-proof CI. Do not append the current mutating/fixed-port proof blindly to CI.
4. Formal CC-1 still requires one pinned commit and the human/external gates above. No D18/D17 start or push without formal closure and separate explicit CEO authorisation.
