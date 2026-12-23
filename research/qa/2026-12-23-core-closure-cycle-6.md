# Core-closure cycle 6 — verified proof capture and artifact trust

**Date:** 2026-12-23

**Branch:** `core-closure-prototype`

**Baseline:** `ddd1d86937b7e9df64dd61c9f25ca828fa7b06d9` (cycle-5 register/docs checkpoint); product baseline remains `8fad925b8e69eec1c53e4073f623544910e3a308`.

**State:** proof-script, test, documentation and proof-artifact delta only. No product-source or visual-rights register change. **No push. No core-closure, external-rights or CC-1 sign-off is claimed.** Checkpoint identity is read from `git log -1` after the local commit.

## 1. Governing final evidence gate

Process `process-2ce53bb555be-fa0cdd63086251042dbb3b74` ran `npm run check && npm run proof` on the unchanged final candidate with `TELEMETRY_LOG=/tmp/guerra-cycle6-final-1798036767676.jsonl` and exited **0**.

| Item | Evidence |
|---|---|
| Static/tests | Typecheck passed; ESLint **0 warnings**; **58 suites / 554 tests** |
| Build | Production build passed; existing large-chunk advisory only |
| Accessibility | **0 failures / 11 checks** |
| Visual rights | **32 PASS / 0 FAIL**; revision 5 remains **17 open / 6 resolved**, zero rights-cleared |
| Browser proof | **360 capture events / 82 scenes / 35 turns (0–34) / 1 natural alternative (`Os colonos levantados`) / 0 console errors / 0 overflow** |
| Summary | SHA-256 `2eb6e0635d30fa8a8635102aa8362a417b1092d7b0fc2782904c700a03ca45ba`; **83,805 bytes / 617 log lines** |
| Capture logs | **360 = 359 visible-viewport image checks + 1 explicit fullPage limitation** |
| Notices | HTTP **200**, **48,035 UTF-8 bytes**, **47,791 UTF-16 code units**, MIT present |
| Mobile | All 15 captures use the shared path; aggregate `checkMobile` overflow is `[]` after the final checkpoint |
| Cleanup | No listener or proof process remained on 4173/4174/4194 |
| Telemetry | Unique final log was absent because production emitted no rows; CEO log unchanged at **1,881 rows / 819,263 bytes**, mtime `2026-12-23T07:13:35.395Z` |

The final combined process began at `2026-12-23T14:39:27.676Z`; `proof/summary.json` was written at `14:49:39.657Z`. A separate diagnostic proof on the same code also exited 0, allowing a repeatability comparison rather than a single-run claim.

## 2. Implemented proof hardening

### Shared capture helpers

New `scripts/proof-capture.mjs` centralises:

- `measureText`: separate UTF-16 code units and UTF-8 bytes.
- `scrollStable(timeout)`: a self-contained `page.evaluate` function that polls nested `requestAnimationFrame` pairs until two consecutive window coordinates match. The shared 10,000 ms timeout is only a rejection guard; there is no settling sleep or mutable global state.
- `verifyCapture`: compares preCapture gate, metrics, immediate post-screenshot and postCapture gate coordinates. Any mismatch throws `CaptureCoordinateMismatchError` before `shots.push` or overflow recording.
- `captureWithScrollRestore`: samples stable pre-target A, captures verified B, waits for preRestore stability, restores A with `behavior: 'instant'`, and requires stable postRestore coordinates to equal A.
- `visibleImagesReady`: intersects images with the viewport and clipping ancestors' client/padding rectangles; fully clipped images are ignored, partially visible loading images return false, and a visible broken image throws immediately with its source.

`scripts/proof.mjs` now initializes `waitForFollowedOn` before `shotOn`, uses instant targeted scrolling at the eight approved call sites, routes all 15 former direct mobile screenshots through the same verified path, and keeps exactly one screenshot and one `shots.push` site. Overflow uses verified capture-B metrics. The aggregate mobile overflow log/push moved after the last `checkMobile` and before `mobile.close()`, closing the late-event loss.

The notices check fetches the real absolute Credits link in Node and logs actual bytes and UTF-16 units separately; the old `len}b` mislabel is gone. `15b-epilogue-full` explicitly logs that fullPage capture skips image waiting and does not await below-fold images. Ordinary captures claim only visible-viewport readiness, not every document image.

`vite.config.ts` discovers both `tests/**/*.test.ts` and `tests/**/*.test.mjs`. New `tests/proof-capture.test.mjs` contains **25 tests** for text units, clipping/broken images, real RAF stability and timeout behavior, A→B→A orchestration, postCapture/postRestore mismatch, diagnostics, mobile ordering, notices and source invariants. Focused result: **25/25**. Full suite: **58 files / 554 tests**.

## 3. Failed attempts retained as evidence

No timeout or assertion was weakened to obtain the final green run.

1. The first implementation review returned **NO SHIP**: restore reapplied capture B instead of pre-target A, mobile overflow was aggregated before the last checkpoint, and image readiness ignored clipping ancestors. These were corrected with behavioral tests and re-reviewed **SHIP**.
2. The first green proof exposed a roughly 350 px blank band in `08-warroom-fiscal.png`. `html` uses `scroll-behavior: smooth`; `behavior: 'auto'` and numeric `scrollTo` could capture mid-animation. Instant scrolling alone then failed at `71f-scene-viriato` because app navigation could still move the page during restore.
3. RAF stability was added, but review correctly found that the screenshot itself remained outside the stability gates. Verified pre/post-capture comparisons were added with fail-loud behavior and no retries or duplicate events.
4. An async `waitForFunction` design then failed with a null coordinate. Direct Chromium probes proved that the async null-then-object predicate returned `json=null/count=2`, while the equivalent synchronous predicate polled to `count=3`. The async API path was removed and is forbidden by a source guard.
5. The final `page.evaluate(scrollStable, timeout)` design passed direct Chromium probes: stable `(0,0)`, five moving frames then stop returned `(0,500)` with actual `(0,500)`, and continuous movement rejected with `Timeout 100ms exceeded`.

These attempts are not hidden by the final exit 0. They are the reason the final helper uses runtime-verified coordinates rather than prose or a single immediate equality check.

## 4. Independent reviews

| Scope | Verdict |
|---|---|
| Initial implementation | **NO SHIP**, with scroll restore, mobile aggregation and clipping majors; remediated |
| Scroll/image remediation | **SHIP** after pre-target restore, late mobile aggregation, clipping and initialization-order fixes |
| Instant-scroll delta | **SHIP**, followed by artifact evidence that exposed the remaining smooth-scroll race |
| RAF-quiescence delta | **NO SHIP** for the ungated screenshot window; verified capture comparisons added |
| Fresh final implementation review | **SHIP** by `/root/proof-capture-final-review`, after the direct API and RAF runtime probes; no blocker/major |
| Final artifacts and disclosure | **SHIP** by the same independent reviewer; summary hash, fresh/older enumeration, named reuses, targeted images and repeatability limits recomputed |

Author and approver remained separate. An earlier review that accepted async `waitForFunction` semantics was superseded by direct runtime evidence and a fresh independent review; it is not used as approval evidence.

## 5. Artifact enumeration and repeatability

### Current final run

The fresh window starts with the combined process at `14:39:27.676Z`. The earliest fresh PNG is `00-corrupt-save-recovered.png` at `14:40:40.756Z`; the latest is `19g-mobile-archive-200.png` at `14:49:39.500Z`.

- `proof/` contains **373 PNGs = 354 fresh + 19 older**.
- The 360 capture logs contain **354 unique names**. The fresh-mtime set and capture-name set match exactly: **0 missing / 0 extra**.
- The six extra events are now **explicitly named, not inferred**: `11b-scene-gente-que-vem-de-longe` ×3, `14c-scene-recepcao` ×3 and `86b-scene-constituinte` ×3. Each name has two events beyond its first, totaling six.
- Against HEAD, **223 PNGs have content changes** and **131 fresh PNGs are byte-identical**. The checkpoint stages the 223 changed PNGs plus `summary.json` atomically; the resulting tree contains the complete verified fresh set. The 19 older files remain explicit hygiene debt and were not silently deleted.

The retained older files are:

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

### Diagnostic versus final run on identical code

- All **257 non-capture log lines are identical**, as are the top-level functional counts.
- Exactly **two capture-coordinate logs differ**: `09-warroom-filled-t30` (`688 → 762`) and `19h-mobile-warroom-fiscal-200` (`3858 → 3856`). Capture and restored coordinates remain equal within each of those records.
- **291/373 PNGs are byte-identical; 82 changed.** Summary SHA-256 changed from `bc4d01672f2800a73551b27cdb58e43271dc0c3a3edc46a5d7cf2a3944a7f487` to the governing `2eb6e063…` value.
- The eight inspected target files are byte-identical across the two runs: both fiscal captures, Viriato plan, both Marosca plans, Kaulza beat, Viriato scene and sentiments. Fiscal framing no longer has the blank band and the Kaulza portrait is loaded.

This supports **scoped functional repeatability for these two runs**, not universal pixel stability or byte-identical artifacts. The 82 changed PNGs and two coordinate-log differences remain disclosed. Window-only scroll verification does not claim to snapshot internal scrollers; no approved target currently requires one.

## 6. App-tree binding

The baseline manifest contains 168 files. Only `scripts/proof.mjs` and `vite.config.ts` differ intentionally; new `scripts/proof-capture.mjs` and `tests/proof-capture.test.mjs` are additional. The other **166 files are byte-identical**, with product/other manifest SHA-256 `f0a72af7ecd3e948193d9dc88895681f523b92e098da6ea678607e161b197f31`.

The final 168-file manifest, including the two intended modifications, has SHA-256 `d8e78cef9202d37885dea102d084e478f3abf5971755abaa0ca7d5fdddb1e1fd`; the cycle-5 baseline manifest was `02987e2124c06e16916c2330fc13f12d9798b5fce65bc659f4647af323954f6c`. Thus artifact variance is not caused by product-source edits during the proof.

## 7. What remains open

- **CEO/product:** playtest and taste, information-density judgement, human music listening/original-score direction and target compliance, fiscal tuning and explicit CC-1 acceptance. D18 seats and D17 eras remain paused.
- **Rights/history/localisation:** revision 5 remains **17 open / 6 resolved**, including OI-11 and all external source/rights items; zero assets are rights-cleared. Resolution 183 verbatim source, EN theatre tail and exact Conacry distance basis remain open.
- **Evidence/platform:** reproducible balance/performance review, real screen readers, visible Tauri window, non-Chromium browsers, real mobile devices and Android on-device/emulator checks. The earlier crash remains unreproduced with root cause undetermined.
- **Proof hygiene/CI:** retain or deliberately clean the 19 older PNGs, broaden greyscale/negative controls, add full-proof CI protection and consider a runtime capture-count assertion. The new Vitest guards run in `npm run check`; the full browser proof still does not run in CI. Universal pixel stability and internal-scroller capture restoration are not claimed.

The cycle-5 `shotOn` scroll/lazy-image and notices-unit follow-ups are complete for this proof-script scope. Their completion does not close the core, clear external rights or replace CEO evaluation.
