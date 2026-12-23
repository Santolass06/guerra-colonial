# Core-closure cycle 4 — interactive theatre map and cue-advance trust (2026-12-22)

**Branch:** `core-closure-prototype` · **Baseline:** cycle-3 product `e8ccb9e` / docs `03b1527`
**Status:** local product checkpoint `f547a8f84731197894292837745b3fa16282703d`; independent review **SHIP**; CEO playtest/taste and core-closure sign-off remain pending. **No push.**

## 1. Scope

This cycle makes the Theatre of Operations map navigable rather than merely enlarging it, and fixes the cue-transition failure exposed by the first full proof attempt. Historical map/profile data and preparation mechanics were not changed.

## 2. Map interaction and legibility

- `src/ui/theatreMapGeometry.ts` adds pure visibility, root projection, camera, label/callout layout and onscreen-containment helpers. `TheatreMap.tsx` keeps geography/routes in a nested SVG camera while annotations, point symbols, labels, mobile pins, callouts and insets are projected into root space at constant size.
- `visibleMapSet` uses authoritative phase/request lists, route endpoints and callout targets; it does not read advisory `route.phase` metadata. Full-current-phase framing remains stable across reveal beats.
- Inline and expanded maps share pointer drag, wheel and keyboard input. Wheel `preventDefault` occurs only when zoom changes; Ctrl+wheel remains with the browser. Coarse pointers retain `pan-y` at rest and use `none` only while engaged.
- Offscreen points/pins are omitted through one selector shared by the SVG and mobile legend, preserving full-map numbering. Expanded drag uses `getScreenCTM()` with a drawn-rect fallback. Map and legend scroll independently; the legend is keyboard-focusable and the modal switches to one column at 1100 px.
- The southern/Conacri inset was found still inside the nested camera during visual inspection. It now uses the same root projection as other annotations, with exact SSR coordinates and browser root/nested/constant-size assertions.
- Legend descriptions are wrapped in `.theatre-legend-text`, preventing independent flex text/type items from splitting words. Proof walks text ranges and rejects any word split across lines.
- The expanded header wraps and its title can shrink (`min-width: 0`). This fixes the visually reproduced mobile 200% clipping of «Fechar mapa». Mobile proof now checks dialog/header overflow, close-button bounds and centre hit-test, target height, root/nested inset structure and word fragmentation at 132% and 200%.

## 3. Cue-advance root cause and fix

The first proof attempt failed at `scripts/proof.mjs` after the turn-26 Nó Górdio verification. A focused save reproduced the exact queue `nogordio_tete → marverde_eco`: two legitimate Continue clicks 348 ms apart, with the second dropped by the shared 450 ms theatre timestamp guard. The Mar Verde verification therefore remained visible until the proof timeout.

An intermediate `event.detail` guard was independently rejected because guided mode can present legitimate rapid clicks with `detail=2`. The final implementation uses no wall-clock or click-count heuristic:

- `theatreCueIdentity` in `src/sim/engine.ts` is shared by summary state and advance guarding. It includes turn, queue length, operation ID, operation `startedTurn`, scene ID and phase index, so consecutive and duplicate legacy queue heads remain distinct.
- `lastTheatreAdvanceRef` is checked/set in the App event handler outside the React updater, avoiding StrictMode updater double-invocation problems. The updater verifies the captured identity and no-ops only if that cue is no longer head. The ref resets when leaving the theatre phase.
- Both summary and verification Continue buttons use the same handler. Repeated activation of one identity is idempotent; every distinct new cue identity is accepted immediately.
- A double-click whose second click lands on a **different** cue can therefore advance twice. Suppressing that case requires the same OS time/position/detail heuristics that drop legitimate rapid input; cross-cue double-click suppression is explicitly **not claimed**.

`exerciseTheatreAdvanceGuard` runs in guided mode with verification immediately visible, mocks `performance.now` from 100000 to 100348 and dispatches the second Continue with `detail=2`, then requires the turn-27 briefing with an empty queue. The same probe was run against an archived `HEAD` copy and failed there as expected; it passes on the final tree. `tests/theatre-pacing.test.ts` also covers stable/distinct identities, turn changes and duplicate heads.

## 4. Verification evidence

- `npm run check`: **exit 0** — typecheck clean, ESLint **0 warnings**, **56 suites / 505 tests**, production build OK, a11y **0 failures / 11 checks**.
- `npm run proof`: **exit 0** — **346 screenshots / 82 scenes / 35 turns / 1 natural alternative event (`Os colonos levantados`) / 0 console errors / 0 overflow**.
- The 346 shots include three new artifacts: `71a-theatre-map-mobile-132.png`, `71a-theatre-map-mobile-200.png` and `71a-theatre-map-short.png`.
- `proof/summary.json` records the deterministic 348 ms/detail-2 advance case and both mobile map metric sets: close hit-test true, no document/dialog/header overflow, no broken words, root inset present and nested inset absent.
- Final desktop expanded/zoom/short/mobile 132%/200% and turn-26 captures were visually inspected. The turn-26 log shows the advance guard, Nó Górdio Tete and Mar Verde echo all completing before Marosca.
- Focused latest targeted run before the full gate: **79/79 tests** across theatre pacing, map view, map geometry and orthography; typecheck, ESLint and `node --check` clean.
- Independent reviewer `/root/theatre-map-review`: **SHIP** on the final stable product/proof snapshot, including the identity invariant, deterministic failing-first proof, inset projection, pin/legend parity, wheel/drag behaviour and save compatibility.

## 5. Remaining limits

- CEO playtest and taste approval are still required; this is not core-closure sign-off. Audio, period visual fidelity/rights, fiscal tuning, EN theatre tail and the other CC-1 items remain open.
- The App-level guard is proven in Chromium rather than by a dedicated component unit test. The deterministic clock probe covers `performance.now` guards; no `Date.now` theatre guard exists today.
- Reviewer non-blocking notes remain: some dead-path geometry tests, annotation browser counts concentrated on Viriato, tiny edge-symbol slivers, the expanded legend intentionally listing all revealed points, theoretical float-boundary projection differences and stale advisory `route.phase` metadata.
- Pre-existing fixed settle waits elsewhere in `scripts/proof.mjs` are unchanged; the new advance exercise adds none. Manual screen-reader, non-Chromium, real-device and visible-Tauri checks remain unrun.
