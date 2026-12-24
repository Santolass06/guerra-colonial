# Theatre map direct navigation and inspection — 2026-12-24

Scope: CEO defect report that the Theatre of Operations map was confusing, not directly navigable and only zoomable. This D35 report records the navigation implementation, proven root causes and its original green evidence as a dated slice. The follow-up visual-placement fix and combined candidate evidence are in [D36](2026-12-24-theatre-map-placement.md). The combined candidate excludes the pre-existing audio/epilogue WIP; no proof-root publication or evidence deletion is claimed.

## 1. Implementation

- **Geometric nearest-target pointer selection** (`src/ui/TheatreView.tsx`, `src/ui/theatreMapGeometry.ts`): visible points and routes are projected with `projectMapToRoot` and mapped to screen through the root SVG `getScreenCTM()`, so hit positions equal drawn positions under zoom, pan, letterboxing and close markers. `mapTargetAtPosition` chooses within 22 screen px over whole route segments (every vertex pair). The earlier transparent HTML hit overlay and SVG hit-stroke approaches were fully removed after real ±20 px hit testing and independent review rejected them.
- **Point priority near routes (D35)**: best point and best route are computed separately; the point wins when `point.distance <= route.distance + POINT_HIT_PRIORITY_BIAS_PX (4)`. Without this, endpoint points were partially unselectable because a route's distance is always ≤ the distance to its own endpoint.
- **Accessible equivalent** (`src/ui/TheatreMapInspector.tsx`): native point/route buttons with `aria-pressed`, details, callouts and public source refs, PT fallback for missing EN text, persistent sr-only live region, view-scoped selection rings, details-first Escape and focus restoration that rejects triggers inside closed `<details>`. The SVG stays `aria-hidden` and unfocusable.
- **Short-viewport clip fix** (`src/ui/styles.css`): the expanded modal body is `flex: 1 1 auto` with `grid-template-rows: minmax(0, 1fr)` (single column ≤1100 px: `minmax(0, 1fr) auto`); canvas/scroll/figure are flex columns with `min-height: 0`; the modal SVG is `flex: 1 1 auto; min-height: 0; max-height: none` while the canvas keeps the 62vh/50vh cap. The SVG box now always fits its visible container instead of being clipped by `overflow: hidden`.
- **Smaller fixes**: fallback projection derives the viewBox from `svg.viewBox.baseVal` instead of a hardcoded constant; drag scale is recomputed per pointermove (wheel-zoom during drag); `.section-title { overflow-wrap: anywhere }` fixes a real 200% H1 overflow; decorative layers are `pointer-events: none`; coarse pointers keep deterministic `pan-y`.

## 2. Proven root causes of the failed proof runs

| Run | Symptom | Proven cause | Fix |
|---|---|---|---|
| `run-aLrYrK` | mobile 200% document overflow | long unbroken H1 | `.section-title` overflow-wrap |
| `run-SyhKAk` | 844 px wait timeout | proof hardcoded a 50vh cap; actual breakpoint is 62vh | corrected expectation |
| `run-KHqlod`, `run-grRon0` | expanded 844×390 click expected `luanda`, got `caxito` | single-column modal squeezed the canvas row (~120 px) while the SVG was ~242 px; `overflow: hidden` clipped the map and clicks landed on legend buttons | CSS clip fix above; proof now intersects ancestor overflow clips (`visibleRect`) and refuses clicks outside it |
| `run-Y8BSSh` | +20 px click expected route, got point `caxito` | near-exact float tie between point and route segment; browser quantizes `clientX/Y` to float32 while the proof used float64 originals | `Math.fround` quantization before expectation and click; ambiguity detection with explicit error |
| mobile runs | clicks exactly on endpoint points or on the bias boundary | route distance is always ≤ point distance at endpoints; nearest-only comparison is float-sensitive there | D35 point-priority bias in app and proof; proof clicks only positions with decision margin ≥ 0.05 px and always clicks every point centre |
| `run-xX8goo` | `proof dist/source integrity failed` at finalize | source files were edited while the proof was running (`currentProvenanceMatches: false`; all functional checks had passed) | tree freeze during gates; rerun on the exact final tree |

App-versus-proof position equality was verified directly with temporary `window.__mapHitDebug` instrumentation (all point deltas 0, route deltas ≈ 2.7e-6 px); the instrumentation was reverted and is not in the tree.

## 3. Evidence

- Focused browser smokes (dev server, since stopped): `/tmp/gc-map-clip-smoke.json` (1440×600, 844×390, 390×844, 1440×900: SVG inside canvas, zero clipped drawn points, expected target selected, zero console errors); `/tmp/gc-map-stability-smoke.json` (svg/canvas/legend rects unchanged when selection opens); `/tmp/gc-map-twoclick-smoke.json` (centre + unambiguous offset clicks match at both viewports); `/tmp/gc-map-endpoint-smoke.json` (before the bias fix, 2 px toward the route selected the route; after the fix, endpoint clicks select the point and midpoints still select the route).
- Unit tests: `tests/theatre-map-geometry.test.ts` adds endpoint-point priority and short-route midpoint cases; `tests/theatre-map-inspector.test.ts` (5) and `tests/theatre-map-view.test.ts` (13) cover the inspector, live region, fallback and focus guards.
- **Final governed gate on the exact final tree** (after the L1 fallback-bias remediation from independent review): `VITE_TELEMETRY=0 npm run check` exit 0 — 79 suites / 865 tests, ESLint 0 warnings, build, a11y 0/11, visual-rights 0 failures (log `/tmp/gc-map-check-final.log`); `VITE_BASE=/ VITE_TELEMETRY=0 npm run proof` exit 0 — run `run-pxaEQt`, status complete, 379 shots, 82 scenes, 1 alternative, 0 console errors, 0 overflow, source/dist provenance intact (log `/tmp/gc-map-proof-final.log`, `proof/tmp/run-pxaEQt/run-status.json`, manifest SHA-256 `9f159c776e106c4e359fabf350e3d809b25f6b77ce88e68b7c25c984c3bb90dd`, summary SHA-256 `a5a1db8d8cb8bc93432aa5aaf2a77abc6cf765cea113ed499bb46486a8febcf4`). Map captures inspected: `71a-theatre-map-short.png`, `71a-theatre-map-expanded.png` (full map visible, no clipping). Earlier runs `run-Cp2KmK` (no governing telemetry env) and `run-AHe9xA` (governed, pre-L1-fix) also passed and are superseded by `run-pxaEQt` as the evidence of record.
- Independent reviews: `/root/cc1-map-inspection-review`, `/root/cc1-map-inspection-review-2` (NO-SHIP for the overlay, leading to the geometric redesign), `/root/cc1-map-geometric-review` (verified the hit math; found the clip bug and the missing green run). Final re-review: see §6.

## 4. Process incidents recorded in `plan/lessons.md`

- Ad-hoc smokes ran on the Vite dev server with the default telemetry log instead of an isolated `TELEMETRY_LOG`/production preview (D30 breach). The log is preserved unedited; `scripts/telemetry-summary.mjs` classifies these sessions as `AUTOMATED QA — not human playtest evidence` (verified for session `70aae1cd-3196-414b-b52e-fc2e56b5edf6`). No human-playtest claim is made from them.
- An evidence `npm run check` was initially invoked without the governing `VITE_TELEMETRY=0`; the final gate was rerun with the governed environment.
- Informal operational notes were sent without the required scratchpad draft/proofread/Unicode scan; categories logged without reproducing tokens.

## 5. Residual limits (not claimed closed)

- The D35 residual cartouche/callout label occlusion (including Cacheu) was addressed by D36; current placement evidence and limits are in `2026-12-24-theatre-map-placement.md`.
- Real screen-reader, non-Chromium and physical-device checks are unrun; proof clicks use `mouse.click` even in `hasTouch` contexts, so real pointercancel/touch input and multi-pointer pinch are untested.
- The null-CTM fallback path is not exercised by the proof; route hit segments are not clipped to the nested viewport (marginal).
- Point proof coordinates derive from app-emitted `data-map-x/y`; geographic correctness rests on unit tests plus route-endpoint cross-validation, not on an independent geographic source.
- CEO playtest/taste judgement of the new interaction remains open; this is technical evidence, not human acceptance.

## 6. Final independent re-review

Reviewer `/root/cc1-map-nav-final-review` (read-only) returned **SHIP** on turn 1. All five prior findings were verified fixed (modal clip, green proof, fallback viewBox, negative empty-space test, drag scale). The 4 px bias logic was verified correct and unit-tested, and the proof mirror was verified to match the app CTM-path semantics exactly. The evidence chain was accepted as valid with one pre-commit confirmation.

Findings and remediation:

- **L1 (low, code):** the null-CTM fallback applied the 4 px bias in root units instead of screen px. Fixed by adding an optional `pointPriorityBias` parameter to `mapTargetAtPosition` (default `POINT_HIT_PRIORITY_BIAS_PX`) and passing `POINT_HIT_PRIORITY_BIAS_PX / scale` in the fallback call, with a new unit test pinning the parameter (`tests/theatre-map-geometry.test.ts`). The full governed gate was rerun on the fixed tree (`run-pxaEQt`, §3).
- **L2 (low, docs):** the D35 row cited `run-Cp2KmK` as governed evidence. Corrected to `run-pxaEQt` with its manifest hash.
- **I1 (info, review-environment limit):** confirmed from the authoring side — the comments at `TheatreView.tsx:193,235-236` and `Modal.tsx:20-25` are pre-existing (not present as added lines in the diff); no new dependencies. Timeline verified in two intervals: `find src scripts tests -newermt "2026-12-24 13:16:42"` returned no files before the L1 fix (only documentation changed after `run-AHe9xA`), and `find src scripts tests -newermt "2026-12-24 13:34:11"` returned no files after the L1 fix, proving no code/test/script changed after `run-pxaEQt` (the evidence of record, §3). Tree-wide `__mapHitDebug` grep: zero hits; no `console.log`/`debugger` in product files.

**Follow-up confirmation (turn 2): SHIP stands for the final tree, no remaining blockers.** The reviewer verified the L1 fix in all three places (parameter default, unchanged CTM path and proof mirror, scaled fallback call), the pinned unit test, the L2 citation byte-identical to `run-status.json`, and the seven-artifact evidence chain. The only acceptance gate left open is the CEO playtest, outside technical scope. No commit is requested by this report.
