# Core-closure cycle 2 — theatre pacing and truthful exposure

**Date:** 2026-12-22
**Branch:** `core-closure-prototype`
**Baseline:** cycle-1 commit `ec95b0c9c083807a69637a7ea9b03cec6b801595`; audit commit `5ad3806`
**Status:** playable prototype verified locally. CEO playtest and core-closure sign-off remain pending. **No push was made.**

## 1. Scope

This cycle implements the theatre portion of D24/D25; it does not close the core or the CC-1 gate. It covers:

- truthful operation-exposure forecasts, including Mar Verde, Marosca and risk boundaries;
- forecast scoring after request answers and earlier operations;
- current-phase theatre consumption, repeat-operation summaries and global skip;
- browser evidence for overlay stability, same-operation repetition and skip destination.

Audio, period visual fidelity, rights/provenance, the EN theatre tail, reproducible balance/performance evidence and human/platform checks remain separate work. D18 seats and D17 eras remain paused.

## 2. Implemented

### 2.1 One exposure model for forecast and resolution

`src/sim/theatre.ts` now exposes `exposureForecastFor` with four states:

| State | Meaning |
|---|---|
| `random` | Exposure depends on the seeded roll and numeric risk. |
| `forced` | Exposure is certain; the reason is `falha`, `historico`, `leak` or `risco`. |
| `deferred` | A leak-profile outcome is not exposed at launch but has a scheduled leak turn. |
| `never` | The current profile/plan/grade cannot expose under the resolution model. |

`initialExposureFor` consumes the same forecast, and `isOperationExposed` routes through it rather than keeping a second rule set. Risk 100 is therefore not presented as merely uncertain, and risk 0 is not presented as a random chance. Public and discreet operations remain non-exposing.

Mar Verde's historical plan still has risk **57 / Elevado**, but the War Room now also says **«Exposição garantida: plano histórico»**. Marosca distinguishes:

- historical/parcial outcomes below critical risk: **«Fuga de informação prevista para o turno 28»**;
- historical/parcial outcomes at critical risk: immediate guaranteed leak;
- failure: immediate guaranteed exposure;
- clean success/exceptional outcomes: no exposure under the leak model.

### 2.2 Forecast context matches resolution context

`src/sim/engine.ts` extracts `applyLegacyRequestAnswers` and adds `forecastOperationContext`. The forecast dry-run applies the same request answers, pending theatre phases and earlier operations before scoring the selected operation. `WarRoom.tsx` uses this shared context instead of scoring against the untouched pre-request state.

The resolution/order/save shapes were not changed. `STATE_VERSION` remains 4.

### 2.3 Theatre consumption prototype

- The first cue of an operation in a turn keeps the full map, narrative beats and verification.
- Later cues of that operation in the same turn default to a compact summary with progress, grade, outcome/exposure state, **«Ver mapa da fase»**, Continue and, when more than one cue remains, **«Saltar todos os teatros»**.
- `skipTheatreCues` drains through the existing `nextTheatreCue`/`afterReport` path; it does not re-resolve operations or alter `GameState`.
- The default timeline renders only the current phase. Future situations and callouts are not rendered. Phase navigation and current-callout sources use native accessible `<details>` elements.
- Guided cues start fully revealed and verified; the reveal ratio is clamped to 1.
- The summary decision is stored per cue identity and updated in `useLayoutEffect`. Opening Archive, Settings, Help or another overlay no longer re-reads an effect-mutated ref and collapses a full cue mid-scene.
- Opening the optional full map from a guided summary moves focus to the phase H1; verification focus remains tied to the `verified` transition rather than to `showFull`.

Cross-turn repeat detection still uses the deliberate cycle key `turn:opId:startedTurn`; cross-turn re-authorisation is not claimed as fixed.

## 3. Verification evidence

### Automated gate

- `npm run check`: **49 suites / 399 tests passed**, typecheck clean, ESLint 0 warnings, production build OK, **a11y 0 failures / 11 checks**.
- New/expanded focused coverage: `tests/theatre-pacing.test.ts` **5 tests** and `tests/theatre-exposure-forecast.test.ts` **8 tests**.
- Exposure tables cover every authored allowed plan and grade at a valid upper roll boundary (`0.999999`), risk 0/100, Mar Verde, Marosca and public-operation controls.
- Forecast parity compares score, grade and risk with real `resolveTurn` progress for one operation and for the second of two operations in the same orders.
- Skip-all is deep-compared with manual `nextTheatreCue` draining, including destination state, empty queues and non-theatre preservation.

### Browser proof

Final `npm run proof` exited 0 with:

- **330 screenshots**;
- **82 scenes / 35 turns**;
- **1 natural alternative event:** `Os colonos levantados`;
- **0 console errors / 0 overflow**.

`proof/summary.json` now includes `theatrePacing`:

| Probe | Observed result |
|---|---|
| Overlay stability | Viriato's first full cue remained full after Archive open/close. |
| Global skip, copied `storageState` | Turn 7 theatre queue **2** → turn 8 briefing queue **0**, using **1 click** for **2 screens**. |
| Same-operation Marosca, copied draft/save | Turn 27 first cue **full** → second cue **summary**, with `Operação exposta` preserved and optional full map working. |
| Guided optional-map focus, copied Marosca save | First cue full → repeat summary → optional map; focus lands on the phase **H1** (`Marosca — o que se soube em Londres`), recorded as `theatrePacing.guidedMapFocus`. |
| Main scripted path `summaries` | **0**; the natural scripted path did not repeat one operation in a turn, so the separate Marosca probe supplies the end-to-end repeat coverage. |

These are screen/click and destination-state measurements, not a timed task-success A/B. Manual draining and skip-all are state-equivalent in the unit test; no unsupported time-saving percentage is claimed.

An earlier cycle-2 proof stopped because «Noqui» was asserted only against the old all-phase timeline. The assertion now checks the visible current screen, and callout details are opened before text/source checks. The final run also rejects an expected theatre call that drains zero cues.

## 4. Independent review and disposition

Read-only review agents inspected the working tree but could not execute shell/tests because their sandboxes denied those tools. The Lead verified the relevant claims against source, with focused browser reproductions and with the gates above. The final review reported **no blocking findings**.

Fixed after review:

- effect-mutated ref causing mid-cue summary flips on unrelated App renders;
- Marosca deferred/never exposure being presented as a simple risk band;
- War Room forecast context differing from resolution context;
- risk-100 boundary and lack of browser skip/repeat coverage;
- guided optional-map opening moving focus to the verification H2 instead of the phase H1. The old H2 behaviour was reproduced in Chromium before the fix; the effect was split by transition and the new guided browser probe now requires H1.

Explicitly not changed in this cycle:

- Re-authorising an `emCurso` operation and possible stale cue/progress pairing need a dedicated engine reproduction and design decision. Existing resolution was preserved rather than silently changing operation eligibility.
- Cross-turn repeat summarisation remains a product/prototype decision after CEO playtest.
- Future phase titles remain available inside collapsed phase navigation; future situations/callouts are removed from the default timeline.
- No save migration was added because this cycle did not change the persisted shape; existing save tests remain green.
- Low-risk follow-ups remain for the legacy `isOperationExposed` compatibility contract on leak profiles, an `emCurso` forecast-parity fixture, render-time forecast memoisation, and minor test/debounce cleanups. None is claimed as closed.

## 5. Artifacts

- `proof/summary.json` and `proof/a11y-report.json`.
- `proof/theatre-skip-all-before-71q-scene-guine-bolanhas.png` and `proof/theatre-skip-all-after-71q-scene-guine-bolanhas.png`.
- `proof/theatre-same-op-01-first-full.png`, `proof/theatre-same-op-02-repeat-summary.png`, `proof/theatre-same-op-03-optional-full-map.png`.
- `proof/08f-plan-mar-verde.png`, `proof/08h-plan-marosca.png`, `proof/08h2-plan-marosca-risco.png`.

The new screens were inspected at 1440×900. The summary removes the map and beat controls while preserving outcome/exposure context and one-click access to the full map. No horizontal overflow was recorded.

## 6. Still open / next iteration

- CEO judgement of summary length, phase-navigation spoilers, task time, misclick rate and whether the theatre now feels manageable.
- Dedicated reproduction/design for cross-turn and `emCurso` re-authorisation before changing eligibility or cue ownership.
- Objective audio foundations, rendered loudness and demo listening; period visual register, map legibility and rights/provenance; EN theatre tail.
- Reproducible balance/performance artifacts, proof-directory hygiene and explicit manual screen-reader/non-Chromium/real-device/Tauri/Android exclusions.

**Recommended next cycle:** objective audio foundations and the visual historical register, with the re-authorisation engine review kept as a separate, test-first work item. Do not resume D18/D17 until CC-1 and CEO sign-off are complete.
