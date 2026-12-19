# Core-closure cycle 1 — trust fixes and War Room prototype (2026-12-19)

**Branch:** `core-closure-prototype` · **Baseline:** `bc4ab6e` · **Audit commit:** `5ad3806`
**Status:** playable prototype verified locally; **CEO playtest and core-closure sign-off pending**. No push was made.

## 1. Scope

This cycle implements the first part of D24/D25, not the whole closure plan:

- P0 trust fixes: canonical order RNG, exit-enforced proof overflow, Archive layout repairs and browser guards.
- P1 interaction prototype: four presets, a two-step War Room, collapsed request letters, compact fine-tune and a sticky decision summary.
- Theatre pacing/exposure, audio quality, period visual fidelity, rights/provenance and the EN theatre tail remain later cycles.

The consolidated audit remains the baseline: `2026-12-19-core-closure-audit.md`. This report records implementation evidence; it does not rewrite that audit's verdict.

## 2. Implemented

### 2.1 Deterministic orders

`src/sim/rng.ts` now has one `canonicalRecord` helper that sorts record keys before serialisation. `resolveTurn` uses it for `answers`, `ramos` and `doutrina`; operation array order is unchanged because its semantics were not established as irrelevant.

`tests/determinism-orders.test.ts` builds valid, semantically identical orders with shuffled key insertion order and requires identical state and byte-identical reports. The regression was run against the old hash behaviour and failed there (different casualty rolls), then passed with the fix. Same-seed replay coverage remains green.

### 2.2 War Room prototype

| Preset | Branches (Exército / Força Aérea / Fuzileiros) | Doctrine (Mobilidade / Ocupação / Psicossocial) | Prototype purpose |
|---|---|---|---|
| Equilibrado | 50 / 30 / 20 | 50 / 30 / 20 | Preserve the previous default |
| Golpe rápido | 25 / 40 / 35 | 60 / 25 / 15 | Mobility and Fuzileiros operation gates |
| Ocupação e controlo | 60 / 25 / 15 | 25 / 55 / 20 | Occupation ≥40 gate |
| Acção psicológica | 45 / 45 / 10 | 20 / 35 / 45 | Psychosocial ≥35 gate |

Each preset writes both existing order records through `applyWarRoomPreset`; the `Orders` and save shapes are unchanged. Manual slider changes produce an explicit custom state. The contradictory 50/30/20 note is shown only when Equilibrado is active.

The War Room now has:

1. **Pedidos** — treasury and requests, with full letters collapsed behind «Ler carta».
2. **Forças e operações** — theatre summary, contingent, presets/mix, operations/plans and resolve.

Accessible tabs support arrows/Home/End; next/back controls and a sticky summary keep reserves-after, answered x/y, coherence and operations count visible. Fine-tune closed shows a compact allocation summary; open preserves the six labelled sliders and resets. Duplicate Angola stats and duplicated option-cost chips were removed. All validation errors are available, with the remainder in a collapsible list.

### 2.3 Archive and proof integrity

- The later global `.archive-item` touch-target rule now also has `flex-shrink: 0`, preserving natural item height and the 44 px minimum while the list scrolls.
- Mobile Archive uses an outer modal scroll, wrapping header/entry layouts and a text/viewport-aware list height. This repairs the separately reproduced 200% clipping of «Fechar» and entry content.
- Proof now exits non-zero on recorded overflow, waits for the Archive backdrop's computed opacity to reach 1 before measuring/capturing, and checks shrunk items, targets under 44 px, items too tall for their scrollport, cross-item text collisions, modal/head/entry horizontal overflow and close-button visibility.
- Archive checks run on term-link openings, all three desktop categories and mobile 390×844 at 132% and 200%. War Room surface measurements are recorded in `proof/summary.json`.

## 3. Verification evidence

### Automated gate

- `npm run check`: **47 suites / 386 tests passed**, typecheck clean, ESLint 0 warnings, production build OK, **a11y 0 failures / 11 checks**.
- `npm run proof`: **325 screenshots, 82 scenes, 35 turns, 1 natural alternative event (`Os colonos levantados`), 0 console errors, 0 overflow**. Exit code 0 on the final run.
- New focused coverage: `tests/determinism-orders.test.ts` (2), `tests/warroom-prototype.test.ts` (9), extended `ux-feedback` and `ui-audit` guards.

A first full proof run exposed a prototype-helper bug at PREC turn 30: the two-step helper was being called on `PrecCouncil`. It now no-ops only for `.prec-room` / `.guided-council` and throws if a real War Room tab is missing. The final full run covers legacy turns, PREC, guided mode, saves, desktop and mobile.

### Density measurements

These are DOM measurements, not word counts or a measure of fun. «Before» is the single-screen audit build; «after» separates the two prototype steps.

| Surface / state | Before | After |
|---|---:|---:|
| Turn-0 War Room, 1440×900, default | 4,260 px / 8,565 chars | Step 1: **2,922 px / 3,917 chars**; step 2: **1,719 px / 3,105 chars** |
| Turn-0 War Room, 1440×900, fine-tune open | 4,251 px / 8,918 chars | Step 2 open: **2,664 px / 4,155 chars** |
| 390×844 resize probe, fine-tune open | 8,882 px | **4,000 px** in the targeted post-prototype probe (Golpe rápido; directional, not an identical-state A/B) |
| 390×844 @132%, final proof | No directly comparable fresh baseline | Step 1: 7,315 px / 3,398 chars; step 2: 4,362 px / 2,591; fine-tune: 5,819 px / 3,622 |
| 390×844 @200%, final proof | No directly comparable fresh baseline | Step 1: 17,578 px / 3,398 chars; no horizontal overflow |

On the comparable desktop default measurement, the larger of the two steps reduces height by about **31%** and visible body characters by about **54%**. This is evidence of reduced simultaneous density, not proof that the interaction is better; CEO task-based playtest is still required. Large-text mobile reading load remains substantial.

### Archive measurements

| View | Result |
|---|---|
| Desktop Pessoas, 31 items | 0 shrunk / 0 under 44 px / 0 oversized / 0 collisions / 0 internal overflow; close visible |
| Desktop Cronologia, 25 items; Institutions, 37 items | Same zero-defect result |
| Mobile 390×844 @132% and @200%, 31 items | Same zero-defect result; outer modal scroll works |
| Browser-only mutation restoring `flex-shrink: 1` | Reproduced **17 shrunk items** and visible-scrollport collisions, confirming the probe can detect the defect |

Final artifacts: `proof/summary.json`, `proof/08-warroom-requests.png`, `proof/09-warroom-filled-t0.png`, `proof/12-archive.png`, `proof/19f-mobile-archive-132.png`, `proof/19g-mobile-archive-200.png`.

## 4. Not closed / next iteration

- **CEO judgement is pending:** preset names/values and coherence, the two-step order, collapsed letters, task time/misclicks and whether the screen now feels manageable.
- Theatre queue/current-phase summaries, global skip and truthful forced-exposure forecast are not implemented in this cycle.
- Audio variety/quality, offline loudness and demo listening are untouched.
- Period visual fidelity, map-label fidelity, the visual historical/rights register and `spinola.jpg` replacement are untouched.
- EN theatre narration, reproducible balance/docs artifacts, save-floor wording, performance measurement and proof-directory hygiene remain open.
- Manual screen-reader, non-Chromium, real-device, visible Tauri/Android and human audio checks were not run.
- Tracked proof PNGs still outnumber the summary's current-shot count; run-scoped artifact cleanup is still required rather than claiming hygiene closure.

**Recommended next cycle:** theatre current-phase consumption + exposure truth, then objective audio foundations and the visual historical register. Do not resume D18/D17 until the CC-1 gate and CEO sign-off are complete.
