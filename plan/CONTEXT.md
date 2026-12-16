# Studio context — Guerra Colonial game (working title: 1961 · O Ano Horrível)

Updated: 2026-12-16 (after first autonomous build session). Read this first after any context loss.

## What we are building
A standalone 2D PC game fusing **HOI4** (strategy: resourcing, planning, employing forces, plausible deep alt-history, multi-era structure) with **Suzerain** (well-written unfolding story, hard choices, no happy path, budget, corruption, private life, diplomacy, consequences). First era: **Portuguese Colonial War, 1961–74**.

## Final product (vision vault)
- Four playable seats: Head of Government (Lisbon), Governor (Angola/Guiné/Moçambique), Officer on the ground, Liberation movement leader (PAIGC etc.).
- Cross-playthrough seeds, career rise (Governor → PM), coups as PM.
- Four eras: Estado Novo (~1933), 1936/WWII, Colonial War (1961–74), 1974 democracy. "History runs its course until the moment we choose to control it."
- Real historical protagonists (Salazar 1961), succession by historical alignment, private lives/relationships (Suzerain+ intimacy with a touch of adult prose).
- Wide divergence grounded in period debates (UN Res. 1541 routes; Moreira's autonomy; Cabo Verde/Adjacent Islands statute; federalism; literacy/services; democratisation without 25 April). Historical branches are the heart and best-researched layer.

## Decisions settled (see plan/decisions.md)
D1 era order (Colonial War first) · D2 first seat PM Lisbon 1961–74, slice 1961–62 · D3 final product has everything, first build cheapest seat only · D4 from scratch · D5 web-first TS+React+Vite, headless sim core, Tauri later · D6–D10 CEO/Director roles, product-level updates, editorial stance, questions welcome · D11 real protagonist + succession by alignment · D12 interpersonal relationships · D13 wide divergence · D14 alternate branches grounded in period debates, not rare by design · D15 intimacy Suzerain+.

## Where we are (built in this session)
- **Vertical slice implemented and playable**: `README.md` has run instructions.
  - `src/sim/` headless deterministic core: 14 scenes flow, effects, budget, 3-doctrine statistical Angola war model, report generation, 4 endings. 10 Vitest tests pass.
  - `src/content/era1961/`: 14 scenes (prologue + 6 turns), 6 briefings (newspaper + memo + agenda), operations (Norte, Fronteira), doctrines, endings, 25 codex entries.
  - `src/ui/`: React app — start, prologue letter, briefing newspaper, scene/outcome, war room, report, epilogue, archive modal, settings (font scale, reduce motion), autosave, responsive mobile.
  - `scripts/proof.mjs`: Playwright E2E proof — 36 screenshots in `proof/`, 14 scenes, 6 turns, archive, settings, autosave reload, mobile views; 0 console errors after favicon fix (re-run pending).
- **History Desk v1 delivered and applied**: `research/history/2026-12-16-dossier-v1-1961-1962.md` (34 fact-check corrections applied to scenes, briefings, codex, endings; Goa numbers tweaked).
- **Sound & Atmosphere brief delivered**: `plan/sound-brief.md` (Motivo da Cifra, 11 music cues, SFX list, Web Audio spec). Implemented P0-style **procedural audio v0** in `src/audio/` (policy + engine + tests): generative motif-driven cues per phase, tension layer, ducking, 9 SFX, settings (mute/M, music/sfx volume, reduced sound). Listening pass still needed; recorded cues later replace generators behind the same cue IDs.
- **Writing Room dramaturgy review delivered and applied** (`research/writing/2026-12-16-dramaturgy-review.md`): narrator switched to formal third person (no "tu"), «Vossa Excelência» in dialogue, exact 13 April 1961 quote, Cassange/Moreira lines, Aprilada mechanics (Cova da Moura removed to avoid unverified detail), Goa title now «Trinta e seis horas» + Franco Nogueira speech + differentiated outcomes, colonist voice in Código scene, both-sides wording for UPA/FNLA/GRAE/MPLA, flag-aware endings (abertura/punho paragraphs composed from flags), codex fixes (Américo Tomás, Diretório, rebatizado), briefing T0 dated 25 Jan 1961 with «O SANTA MARIA CONTINUA DESAPARECIDO», T1 sub varies on aberturaAbril1961, months lowercase, «» quotes in fixed lines.
- **QA & Playtest audit delivered and P0/P1 fixes applied** (`research/qa/2026-12-16-slice-audit.md`): save validator (`src/sim/persist.ts`) + corrupt-save recovery notice + ErrorBoundary; accessible Modal (focus trap, Escape, scroll lock, focus restore) for Archive, Settings and Confirm; settings reachable from start screen; switches named; live region + document.title + focus-to-heading on transitions; oxblood focus ring (cream on dark); new-game confirmation + new game persisted; double-click guard on next-turn; mobile/132% war-room overflow fixed; topbar static ≤1060px; content contradictions fixed (perdoa outcome, t4 scene order swapped, Código/culturas wording, Estudos Gerais wording, students police wording); epilogue tropasLocais no longer invents numbers; doctrine texts + civil-casualty warning match model; units corrected; latin font subsets (dist ~950 KB); 20 tests in 4 suites; proof now 38 shots incl. corrupt-save recovery, focus trap, mobile@132% war-room.
- **Playtest kit ready**: `research/qa/playtest-kit-slice.md` (how to run, 10-step checklist, PXI scorecard, open questions) for the CEO's first hands-on.
- **Subagent still running (background)**: History Desk phase 2 (1963–74 dossier + personalities both sides).
- Tests: 17/17 (sim 10, balance 3, audio policy 4). Proof: 36 shots, 0 console errors, 0 overflow.
- New artifacts: `plan/real-people-and-relationships.md`, `research/history/2026-12-16-period-debates-alternate-paths.md`, `research/quality/2026-12-16-game-quality-research.md`, `plan/quality-bar.md`, `plan/knowledge.md`, `plan/lessons.md`, `plan/product-bible.md`, `plan/core-loop.md`.

## Open product decisions for the CEO
- Q16 — game name (shortlist later; working title "1961 · O Ano Horrível").
- Nothing blocking the next step yet.

## Next frontier (in order)
1. Apply History Desk fact-check corrections + Writing Room edits; re-run tests and proof.
2. Deepen slice quality: music/sound brief (Sound & Atmosphere), portraits/illustration direction (Art), private-life layer prototype, keyboard/accessibility audit, additional operations/characters.
3. Extend Lisbon seat from 1962 to 1974 (turn content packs; 1963 Guiné entry, 1964 Moçambique, 1968 succession, 1970 Mar Verde/Nó Górdio, 1973–74).
4. Then sideways: Governor seat as zoom on the same theatre model. Upwards: 1936 era pack.

## Ground rules
- User = CEO; opencode = Studio Director. Updates in Portuguese, product-level, short; docs in English.
- Research, never memory; cite sources; record lessons and decisions; batch CEO asks; use subagents for parallel deep work.
