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
- **History Desk phase 2 delivered**: `research/history/2026-12-16-dossier-v2-1963-1974.md` (chronology 1963–75, office-holders, numbers, 13 operations, 1968 succession verified, Senghor Plan 1972 seed, etc.) and `research/history/2026-12-16-personalities-both-sides.md` (35 dossiers, private-lives documented/undocumented matrix, 1968 alignment matrix). Key corrections for Book II: Cheche disaster is 6 Feb 1969 in Guiné (not 1966/Mozambique); Salazar exit 3 Aug/16 Sep/26 Sep 1968, Caetano in office 27 Sep 1968; UNSC 183 is 11 Dec 1963; Nó Górdio figures contested.
- **CEO first playtest feedback — implemented in this round (v0.2 work in progress)**:
  - Pre-1990 orthography across product text + orthography test; Suzerain/HOI4 references removed from title; prologue phrase «cada escudo que gastar» removed.
  - Beat-by-beat dialogue scenes with portraits (`Portrait`, `RichText`), «days later» interlude with fictional aides (`interludes.ts`, characters `aide`/`secretary`) before consequence; new scene «Um brinde no Palácio Foz» (turn 4).
  - Portraits: 8 free-licence photos downloaded (`public/portraits/`, manifest `research/sources/portraits-manifest.json`, script `scripts/fetch_portraits.py`); credit rule enforced in `Portrait.tsx`; others illustrated.
  - Archive: fixed height, cross-linked entries (`[[id]]`), clickable terminology in scenes (`aliases`), 33 entries; new entries Cotonang, UPA/FNLA/GRAE, MPLA, PAIGC, OIT, colunas e picadas, sanzalas, Fuzileiros, fictional aides.
  - War room redesign: transparent allocation effects (live per-area line + report echo), percent doctrine (Mobilidade/Ocupação/Acção psicológica) × percent branches (Exército/Força Aérea/Fuzileiros) with affinity coherence, 4 operations with requirements/max 2 per turn/delayed effects.
  - Golpe number hidden from top bar; qualitative «clima nos quartéis» in briefing; «Ajuda» legend modal; Guardar (toast), Menu (title + Continuar), confirmation before discarding; settings scroll lock; briefing newspaper stretches; archive/help accessible modals; music softer/longer cycles/octave variation.
- **CEO verdict after playing (2026-12-16, latest feedback)**: still far below the quality bar. Only 3-4 characters to talk to; feels like reading/ingesting data to take giant decisions; budget/soldiers have no felt impact; only his love of the subject keeps him playing; a normal player would stop. Budget does NOT need immediate effect but must be palpable over time; money should follow concrete requests from governors/ministers, not abstract envelopes. **PLAN: pause feature expansion and pivot to human depth** — recurring cast bible, request-driven budget ("pedidos" from named governors/ministers with letters/dossiers), delayed consequences shown in scenes with named people, consequence theatre after choices. First deliver a deep rework of turn 0-1 (1961 I) for CEO playtest before scaling to all turns.
- **Human-depth pivot — FIRST QUARTER BUILT (this round)**:
  - Requests system (`src/content/era1961/requests.ts`): abstract 5-envelope allocation removed everywhere. Each quarter presents written requests from named characters; answer = grant / partial / refuse; costs committed from Treasury; delayed consequences (letters in `state.inbox`, effects) arrive 1–2 quarters later via `beginTurn`, shown as «Cartas que chegaram» in the briefing; new scene `t1_gente` («Gente que vem de longe», May 1961) with conditional blocks reacting to the answers (Padre Torres, D. Aida, Capitão Mendes).
  - Turn 0: 7 rich requests (Governador Silva Tavares — picada Uíge–Sanza Pombo; General Libório — helicópteros; Padre Manuel Torres — missões; Dr. Joaquim Mbala — escola; Anacleto Bento — milícias; Dr. Armando Lobo — rede PIDE; D. Aida Ramalho — adiamento de universitários); turns 1–5 have 2 requests each (lighter, some immediate-only).
  - Recurring cast added (portraits + codex + fiction flags): tavares, deslandes, Capitão Álvaro Mendes, Dr. Joaquim Mbala, Padre Manuel Torres, Anacleto Bento, D. Aida Ramalho, Dr. Armando Lobo (+ existing fictional aides). 41 codex entries.
  - Ending scoring includes request flags (escola/estudantes reform; milícias/PIDE hard).
  - Verified: 22 tests in 5 suites, typecheck, ESLint 0 warnings, build; proof 52 shots / 16 scenes / 0 console errors / 0 overflow; includes term link Cotonang→Archive, 7 requests answered turn 0, 5 delayed letters in Turn 1 inbox, «Gente que vem de longe» scene, mobile@132% reaching war room.
  - Pending from CEO feedback: places photographs; RTP licensing investigation; more scenes with human consequence; private-life layer; fuller request writing for turns 1–5; Book II per History Desk v2.
- **Next frontier**: CEO playtest of the reworked first quarter; deepen turns 1–5 request letters and consequence scenes; places photographs; RTP licensing; private-life layer; Book II.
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
