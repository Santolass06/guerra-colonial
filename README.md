# 1961 · O Ano Horrível — Livro I (1961–1962)

A narrative strategy game about the Portuguese Colonial War (1961–1974), built as **Suzerain meets Hearts of Iron**: you sit as Head of Government in Lisbon and live the war through scenes, budget, appointments, doctrine, operations and consequences. This repository holds the **first playable vertical slice**: Prologue + six quarterly turns, January 1961 – December 1962.

The final product vision (all seats, seeds, 1933/1936/1961/1974 eras) lives in `plan/product-bible.md`. This slice is the cheapest complete seat: **Head of Government in Lisbon**.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # typecheck + production build (dist/)
npm run preview    # serve dist/ on http://127.0.0.1:4173
npm test           # simulation core tests (Vitest)
npm run proof      # end-to-end Playwright proof -> proof/*.png + proof/summary.json
npm run check      # typecheck + lint (0 warnings) + tests + build
```

The proof script expects a Chromium binary: set `CHROME_PATH` or let it pick the cached Playwright Chromium.

## What is in the slice

- **Seat:** António de Oliveira Salazar, President of the Council (also Minister of Defence from April 1961), January 1961 – December 1962. History is the base; the player may diverge.
- **Structure:** prologue (Santa Maria hijacking) + 6 quarterly turns (4 months each): 1961 I–III ("O Ano Horrível") and 1962 I–III ("O Ano da Prova").
- **14 authored scenes:** Santa Maria, Baixa do Cassange, the March 1961 UPA attacks, the Abrilada, the first troops, UNSC Resolution 163, Goa, the year-end balance, the 1962 academic crisis and Marcelo Caetano, the Labour Code and the settlers, Estudos Gerais/literacy, the war's force mix, the Overseas Council (autonomy/federalism/unitarism), Moreira's dismissal.
- **War room:** allocate an 800-thousand-contos extraordinary envelope across five areas; set the contingent for Angola; choose one of three doctrines; authorise historically grounded operations. A statistical three-theatre model (Angola active in this slice) resolves each quarter.
- **National meters:** Treasury reserves, Economy, Authority, Army, Opinion, International standing, Internal order, and a derived coup-risk gauge.
- **Consequences:** quarterly report, human cost, press echoes, warnings, 4 epilogue families (A Semente / A Guerra Instalada / O Punho Fechado / A Cadeira Treme), decision history.
- **Archive:** 23 sourced entries on people, institutions, terms and events; fiction flagged where relevant.
- **UX/accessibility:** PT-PT, autosave in localStorage, keyboard-operable buttons, adjustable text scale, reduce-motion setting, colour-independent meters, responsive down to mobile.
- **Audio (v0, procedural):** original generative score and UI sound synthesised live with Web Audio (no audio files, no dependencies): main motif («A Cifra do Governo»), per-phase cues (title, prologue, briefing, scene, war room, report, four epilogue variants), tension layer driven by coup risk, ducking under scenes/overlays, and paper/stamp/tick/boom effects. Settings: mute (M), music and effects volumes, reduced sound. Production brief for recorded cues: `plan/sound-brief.md`.

Working title: **1961 · O Ano Horrível** (the game's final name is an open CEO decision, Q16).

## Architecture

```
src/
  sim/        headless deterministic simulation core
    types.ts  state, orders, effects, report types
    rng.ts    seeded RNG + hashing
    engine.ts scenes flow, effects, war model, budget, reports, endings flow
  content/era1961/   content pack ("era x seat")
    scenes.ts, briefings.ts, operations.ts, endings.ts, codex.ts
  ui/         React components + stylesheet
tests/sim.test.ts   10 tests: determinism, balance sanity, endings, save/load, validation
scripts/proof.mjs   Playwright end-to-end proof, screenshots into proof/
scripts/calibrate.ts war-model calibration harness (vite-node)
plan/         product bible, core loop, quality bar, decisions, lessons, context
research/     quality research, history dossiers, writing review
```

**Invariants:** `src/sim` never imports React/DOM; state is plain JSON (save/load = JSON round trip); turn resolution is deterministic for a given seed + orders; content is data + authored text, so new seats and eras plug into the same core.

## Status (v0.1 vertical slice)

- Simulation core: done for the slice, 17/17 tests passing across 3 suites; calibrated so that historical-like play ends 1962 with a persistent insurgency (control ~76, guerrilla ~47), strong militarist play still pays heavily, neglect collapses control, and reform/hardline records reach distinct endings.
- UI: complete flow from start to epilogue, archive, settings, autosave; Playwright proof covers all 14 scenes and 6 turns.
- Not yet included: recorded music (procedural score v0 is in), portraits/illustrations, English localisation, other seats/eras, deep private-life/relationships layer (specified in `plan/real-people-and-relationships.md`), animated maps, full accessibility audit. See `plan/CONTEXT.md` for the next frontier.
