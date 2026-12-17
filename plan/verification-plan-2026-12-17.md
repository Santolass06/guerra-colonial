# Independent verification & delivery plan — 2026-12-17

Auditor: Verification & Planning Agent (independent). Audit baseline: **`2f2e90f`** (isolated snapshot `/tmp/opencode/verify-2f2e90f`, `git archive` + symlinked `node_modules`). The shared working tree has uncommitted parallel edits (`src/content/era1961/en.ts`, new `tests/i18n-scenes.test.ts`, `plan/CONTEXT.md`, QA report Part II) — noted, not modified. No product/test/doc files were changed by this audit; this is its only output.

## 1. Evidence re-run on `2f2e90f`

- `npm test` (snapshot): **77/77 tests, 15 suites, green**; random 300-run distribution matches README (`ordem 98, junta 52, presidencialismo 52, punho 37, república-popular 29, guerra-civil 28, democracia1976 4`).
- `npm run check` (snapshot): typecheck, ESLint 0 warnings, 77 tests, Vite build (1,173 kB JS / 341 kB gzip chunk warning), a11y audit **0 failures / 11 checks** — green.
- Fresh engine scripts (`vite-node`): `inventory.ts`, `lang-coverage.ts`, `flags-scan.ts`, custom counts script. `npm run proof` was **not re-run** (15+ min); `proof/summary.json` at `2f2e90f` reports 255 shots, 82 scenes, 35 turns, 0 console errors, 0 overflow; `proof/` holds 265 files. Treated as an existing artifact, corroborated by tests/scripts, not re-executed.
- Read in full: `AGENTS.md`, `plan/agent-playbook.md`, `plan/CONTEXT.md`, `plan/lessons.md`, `plan/decisions.md`, `plan/quality-bar.md`, `README.md`, `plan/teatro-de-operacoes.md`, Game Tester report Part I + Part II (working tree), operations dossier, RTP memo, `plan/a11y-audit.md`, `plan/desktop-packaging.md`, `package.json`, tests/scripts listings, key code (`endings.ts`, `theatre`, `WarRoom`, `SceneView`, `App`, `persist`, `en.ts` helpers).

## 2. Traceability matrix (claim → evidence → status)

| Feature / claim | Code / test / proof evidence | Status |
|---|---|---|
| Books I–VI, 35 turns (1961–76) | `TURN_INFO` 35 + `PREC_TURN_INFO` 5; proofs log 35 turns; `tests/sim`, `prec` | **Verified** |
| 81 scripted scenes (71 × 1961–74 + 10 PREC) | `inventory.ts`: `SCENES 81, PREC_SCENES 10`; proof 82 scenes (81 + 1 natural alt); `tests/sim`/`prec` | **Verified** |
| 75 requests / 217 options / 151 delayed letters (65 + 10 PREC) | `inventory.ts`; coverage harness (Part I §2, Part II §II.2: 217/217, 151/151) | **Verified** |
| 14 operations | `inventory.ts`; `tests/operations`; coverage harness all 14 resolvable | **Verified** (engine); theatre profiles only 4/14 |
| Teatro de Operações (Tridente, Mar Verde, Águia, Nó Górdio) | `THEATRE_PROFILES` 4; 3 maps (`guine_como`, `conakry`, `cabo_delgado`); 8 theatre scenes; `tests/theatre`; proof plan panels/phases/cards; save v4 + v3 migration | **Partial** — Mar Verde hidden-branch contradictions (T1); plan panel invalid options/raw forecast (T4/T5); deterministic exposure wording; Tridente free funding dominance; 10 ops missing |
| 10 alt events (6 × 1961–74 + 4 PREC) | `ALT_SCENES 6`, `PREC_ALT_SCENES 4`; `tests/sentiments`; coverage harness all 3 choices each, once-only; natural firing thin (`frente_democratica` 1/300, `causa_do_rei` 2/80) | **Verified** (reachability thin) |
| 7 final endings (5 arrival/1961–74 + 5 PREC; 10 ending defs, 2 legacy dark epilogues) | `tests/prec`/`sim`; UI render PT+EN (Part I/II); reach-endings harness; distribution above | **Verified** reachability; **Partial** coherence/balance (H2, T2, T11, democracy1976 4/300) |
| 4 successors | `computeSuccessor`, advice flags wired; `tests/sim`; EN 4/4; proof successor Caetano | **Verified** |
| 82 codex entries | `inventory`/codex count 82; `tests/places` etc. | **Verified** |
| Sentiments (6 currents × 2 eras, drift, clamps, report) | `src/sim/sentiments.ts`, `tests/sentiments` (10 tests), persist validation | **Verified** |

| PREC (Book VI, 5 periods, 10 scenes/decisions, 6 currents, 4 alt events, 5 endings) | `src/content/era1974/*`, `PrecCouncil.tsx`, `tests/prec`/`i18n-prec`; proof turns 30–34 | **Partial** — duplicate scene+request decisions / contradictory flags (T2), `precTutelaMilitar` unmapped, last period flips 62.6% of runs, `ordem-conservadora` 51% via one flag; hidden reserve costs removed + legacy Treasury hidden in PREC (2f2e90f, verified by grep) |
| EN: 35/35 briefings, 75/75 requests, 10/10 endings, 4/4 successors, 14/14 ops | `lang-coverage.ts` on `2f2e90f` | **Verified** |
| EN narrative: 11/81 scripted scenes (prologue + 10 PREC), 0/10 alt events, 0/8 theatre scenes, 0/24 private, 0/82 codex, 0 bond notes | `lang-coverage.ts`; `EN_SCENES` 11 keys; working tree adds 9 scenes (turns 0–2) + `tests/i18n-scenes.test.ts` (in progress) | **Partial** — remaining chrome gaps (M3) + prologue outcome PT even when translated (T10) + plan-panel notes PT |
| Accessibility automated audit (11 checks, 0 failures) | `scripts/a11y-audit.mjs`, `npm run a11y` in `npm run check`; a11y report; proof modal/skip/mobile | **Verified (automated)**; manual screen-reader/Tauri/audio **Unverified** |
| Tauri v2 packaging | `src-tauri/*` (CSP, `core:default`, icons), `tests/desktop` (3 tests); docs claim debug `.deb` 48.93 MiB built in env | **Partial** — no visible-window smoke test, no CI artifact, release/Windows/macOS/signing missing |
| Proof evidence | `proof/summary.json` (255/82/35, 0/0) + 255 PNGs; script asserts counts/overflow/console; gaps: PREC 390×132, hidden-Exception Mar Verde text, reload cue, `falha` grade in UI | **Verified (artifact)**; proof coverage **Partial** |
| Audio (procedural v0, policy, tests) | `src/audio/*`, `tests/audio-policy`; settings mute/volume/reduced | **Verified (code)**; listening pass and recorded score **Missing** |
| Relationships (4 qualitative bonds) | `relations.ts`, briefing block, tests, proof | **Verified**; deeper D12/D15 threads **Missing** |
| RTP compliance | credited outbound links only, codex entries, test+proof; memo | **Verified** (no media); clip shortlist/quote **in progress** (Research); licence **CEO open** |
| Tests / docs freshness | 77 tests / 15 suites matches README; but stale claims in README, AGENTS, CONTEXT, theatre design (§3) | **Partial** |

## 3. Discrepancies found (docs vs code/reports)

1. `README.md` "Run it": `npm run check` described as "typecheck + lint + tests + build" — omits a11y (actual script includes it).
2. `README.md` private-life bullet says "Six private-life scenes (one per quarter)" — actually **24** (1961–68, one per turn; `privateScenes: 24`), contradicting README's own Book structure line.
3. `README.md` "Consequences" still says "4 epilogue families (A Semente / A Guerra Instalada / O Punho Fechado / A Cadeira Treme)" — stale slice-era text; live system has 5 arrivals/1961–74 endings + 5 PREC endings.
4. `README.md` Book V random 300-run distribution (acordo 79 …) is the 30-turn legacy run; line 28 gives the current 35-turn distribution (`democracia1976 4`). Both are presented without distinguishing scope.
5. `AGENTS.md` says Vitest "12 suites"; actual 15 suites at `2f2e90f` (16 with in-progress `i18n-scenes.test.ts`). `package.json`/Tauri version `0.1.0` vs CONTEXT "v1.0".
6. `plan/CONTEXT.md`: leftover stale line "Tests: 17/17 (sim 10, balance 3, audio policy 4). Proof: 36 shots" (line 85); "Next frontier (in order)" §1–3 still describes the 1962 slice; "Pending" still lists L1/M3 items already partly fixed in `2f2e90f`; the log is append-only with obsolete counts (e.g. "53/65 requests", "1/71 scenes") lacking "superseded" markers.
7. `plan/teatro-de-operacoes.md` status line says both "remaining 10 operations pending" and "rollout to the remaining 12 operations pending"; §5 lists Águia as "Rollout 2" though shipped in rollout 1; §7 still says "remaining 9 ops" and pilot scene estimates do not match shipped 8 theatre scenes.
8. Game Tester report Part I/II baselines (`d70f78d`, `6e4e5cc`) are behind HEAD; statuses marked "after efe6c38" by diff only; `2f2e90f` claims (PREC hidden costs removed, Treasury hidden in PREC, dynamic EN extras preserved, confirm modal EN, op/Senghor flags) are confirmed in code by inspection, but T1/T2/T4–T8/T11/T13 remain un-reaudited on HEAD.

## 4. Improvement priorities (with evidence and ownership)

**P0 — coherence/correctness (close before any expansion)**
1. **T1 Mar Verde contradictions (HIGH)** — hidden `sucesso` run prints “operação exposta”, UNSC 290/OAU and ending seed; `excepcional` warning says “Touré sobreviveu”. *In progress: Engineering subagent.*
2. **T2 PREC duplicate decisions / contradictory flags (HIGH)** — t32 5 overlapping pairs, t33 2, t34 6/6; scene `revolucionária` + request `revisao` → `ordem-conservadora` with revolutionary report; `tutela_militar` unmapped → `democracia1976`. *In progress: Engineering subagent.*
3. **H1 residual balance** — reform mandate via requests (`reformRequestScore ≥ 2`) and collapse/deficit coup penalties are in `2f2e90f`, but arrival/ending is still war/Treasury-agnostic in practice: Angola 8/100/3.7 yet arrives `democracia`; passive play reaches PREC with 16,677 unspent; max-exhaust debt (~−180k) same ending; no troop cap/forced cuts; `democracia1976` 4/300 random. *Deep Game Design, after G1.*
4. **T7 malformed theatre save** accepted → blank screen (no `<main>`, no h1); **T4/T5 plan panel** lets invalid funding be selected, shows raw pre-gate forecast, public ops show meaningless “Risco: Baixo”, risk is a deterministic threshold presented as probability; **T6 shared 450 ms `lastAdvanceRef`** drops Next→Skip→Continue. *In progress: Engineering subagent.*
5. **Tridente funding dominance** — free `colonos`/`requisicao` tie paid `orcamento` across all 9 commander×intel combos (score −2/−4 only); `colonosAgradecidos` dead. *In progress: Engineering subagent.*

**P1 — quality & truth**
6. **H2 / PREC ending balance** — 134/214 runs (62.6%) flip in the last period; `ordem-conservadora` 110/214 (108 via single final flag); currents saturate but rarely gate; extra PREC seeds contradict non-democratic endings (T11). Owner: Game Design + Engineering.
7. **EN gaps + T10 bug** — prologue outcome renders PT even when scene is translated (no `en-note`); plan-panel notes/commander notes/cover labels PT; remaining chrome (save toast, some aria-labels); dynamic ending extras now preserved with `translated:false` (correct but verify UX/notice). Owner: Engineering + Localisation.
8. **Remaining dead flags/data (L3/T12)** — 86–89 written-never-read flags; theatre flags `tridenteExcepcional`, `marVerde*`, `apoioEstrangeiroTeatro`, `colonosAgradecidos`; `OPERATIONS.flag` for `op_aguia` dead metadata; `tridenteFeito`/`tridenteRetirado` unused in epilogue. L5: reload in scene/war-room/PREC council resets local progress (decide persist or tell player).
9. **Polish cluster** — T9 phase-2 verification repeats phase-1 outcome; T13 plan cost units (“Custo no Tesouro: 170” vs request “milhares de contos”), duplicate “Fundos reservados” label, t34 report comma splice; T8 Tridente `excepcional`/`falha` unreachable at default fit (1.37 / ≤0.92).
10. **Proof coverage** — add PREC briefing 31/council/epilogue at 390×844@132%, hidden & excepcional Mar Verde text assertions, malformed-save recovery, Tauri/browser note.

**P2 — UX/architecture/performance**
11. Feedback & reading load: silent meter jumps, report rounds small deltas to 0, PREC offers no qualitative forecast, 2,228-char private epilogue as one paragraph; option outcome hints.
12. Bundle/architecture: JS chunk 1,173 kB (341 kB gzip, >500 kB warning); `en.ts` >3,400 lines, `scenes.ts` >2,300 lines; split by corpus/route; consider `manualChunks`/lazy EN; keep `src/sim` DOM-free invariant.
13. Audio: listening pass on procedural score; later recorded cues (11 per `sound-brief.md`) behind same cue IDs; note brief still targets slice-era ending IDs.
14. Manual verification: real screen reader (NVDA/VoiceOver/orca), keyboard-only full run, Tauri visible window on Linux, Windows/macOS runners, non-Chromium browsers, low-end hardware response/cold-start budget from `quality-bar.md` (not measured).
15. Process: no CI config observed — evidence gate is manual; add CI running `npm run check` on push (proof optionally nightly/self-hosted Chromium) and a count-consistency guard for README/AGENTS/CONTEXT numbers.

## 5. Remaining work inventory

- **Part II fixes:** T1, T2, T4, T5, T6, T7, Tridente funding (in progress, Engineering); T3 done in `2f2e90f` (verify no residual PREC reserve wording); T10 partial; T8, T9, T11, T12, T13 open; H1/H2 deeper open. Re-audit HEAD after merge (Game Tester Part III).
- **Balance/PREC:** war↔Treasury↔politics coupling; troop cap or progressive upkeep/forced cuts; PREC one-decision-per-lever; `tutela` mapping; positive condition for `democracia1976`; last-period dominance; secret-funds scarcity (cap reached by turn 7; only Mar Verde sink); Tridente grade windows; requests/operations political weight.
- **Teatro rollout — remaining 10 ops:** `op_norte` Viriato (Angola, turns 1–2, 3 phases), `op_sanzalas` (1–4, 2 phases), `op_comandos` (2–5, discreta, 1 phase), `op_fronteira` (3–5, 2 phases), `op_aldeamentos` (5–8, 2 phases), `op_guine_patrulhas` (6–8, 2 phases), `op_grifo` (15, discreta, 1 phase, cost/ambiguity in text), `op_africanizacao` (15–23, 2 phases), `op_tete` (20–23, 2 phases), `op_marosca` (27 + 28 leak timer, secreta, documentary restraint); 2 new base maps (Norte de Angola, Tete/Zambeze); profiles/scenes/grades/funding/EN; umbrella ops labelled as representative processes per dossier. Dossier §9 archive checks (CECA/EME, Marinho, Dhada, Matos, JSAS ALCORA, SA loan) before locking text.
- **EN remaining:** 61 scripted scenes (after in-progress turns 0–2 batch = 9), 10 alt events, 8 existing + new theatre scenes, 24 private scenes + notes, 82 archive entries, bond notes, plan-panel chrome; split `en.ts` first.
- **RTP:** shortlist + quote request draft (in progress, Research → `research/sources/2026-12-17-rtp-clip-shortlist.md`); CEO decision on commercial Internet/Webcasting licence (400 €/min TV, 40 €/min radio, 3 years, worldwide + archive fees) vs citation-right excerpts vs no RTP media.
- **Recorded score:** commission/produce 11 cues + SFX per `sound-brief.md`, OGG/M4A, −16.5…−22 LUFS, ≤−1 dBTP, CSP-safe, mute-safe, update brief cue IDs to current 10 endings.
- **Manual tests:** screen-reader, keyboard-only, Tauri `.deb`/dev visible window, signing, installers.
- **Other seats/eras:** Governor, Officer, movement seats; 1933, 1936, 1974+ packs; cross-playthrough seeds; era-pack registry reuse for theatre/sentiments; formal QA gate per `quality-bar.md` (state chart, property tests, TLA+/Lean where warranted).
- **Relationships D12/D15:** deeper threads, private scenes for later arcs, NPC relationships, fiction-flag discipline.
- **History Desk §7 (PREC dossier):** 1975–76 civilian death names/figures (CECA, Hemeroteca, Comissão 50 Anos); Cuban Embassy bombing date/toll; 25 Apr 1976 election results + 27 Jun 1976 presidential %; 1976 Constitution dates vs Diário da República; Church in the North (Cónego Melo, Bispo de Braga) without generalising; foreign actors (Spain, France, Aginter, Italy, US, UK).
- **Release:** version bump, Q16 game name, store copy/trailers, CI, signing, release builds, changelog, PXI scorecard with CEO/external testers.

## 6. Milestones and gates

### G1 — Part II fixes verified (stabilisation)
- **Purpose:** close all High/Medium coherence and UX-truth defects before new content copies the patterns.
- **Entry:** in-progress Engineering fixes committed (T1/T2/T4–T7, Tridente funding); Localisation turns 0–2 batch green; `npm run check` green.
- **Deliverables:** code+tests for each T-item; proof additions (hidden/excepcional Mar Verde text, PREC 390×132, malformed cue recovery, debounce, plan-panel validation); docs truth pass (§3); Game Tester Part III on the fixed commit.
- **Owners:** Engineering (fixes), Localisation (`en.ts` scenes, coordinate with Engineering on `en.ts`), lead (integration/docs), Game Tester (independent re-audit).
- **Evidence:** `npm run check`; `npm run proof`; `tests/theatre`, `prec`, `i18n*`, new regression tests; Game Tester report all T-items closed or accepted.
- **Exit:** zero open High/Medium T-items; no new dead flags from fixes; proof 0 errors/overflow; README/CONTEXT/AGENTS consistent; commit pushed.
- **Risks/deps:** parallel edits to `engine.ts`/`en.ts`/`WarRoom.tsx`/`CONTEXT.md` (serialise `en.ts` edits or split file; only lead edits docs); proof runtime ~15 min; save version bump if schema touched.
- **CEO decisions:** confirm deterministic exposure (truthful wording) vs seeded exposure roll; confirm PREC one-decision-per-lever shape (recommended: request is the sole ending-flag setter, scene frames).
- **Scope:** 1–2 sessions. **Quick wins inside G1:** T9, T11, T13 text/label fixes, prologue outcome EN, docs cleanup.

### G2 — Balance & PREC coherence
- **Purpose:** make war, Treasury, requests and PREC choices causally drive endings.
- **Entry:** G1 exit met; Game Design spec with 300-run baseline numbers.
- **Deliverables:** troop cap/progressive upkeep; debt crisis/forced cuts; collapse/debt in arrival + PREC starting currents; PREC endings from full record, positive democracy condition, `tutela` mapped, one decision per lever; balance + table tests (report family == ending family for every combination); updated distributions; docs.
- **Owners:** Game Design (spec, simulations), Engineering (code/tests), Game Tester (independent 300-run + UI profiles), History Desk (plausibility check).
- **Evidence:** `tests/balance`, `prec`, new ending-table tests; `scripts/qa/playthrough.ts`, `strategy-grid.ts`, `prec-analysis.ts`; proof natural run still reaches a valid ending; all 7 families reachable.
- **Exit:** targets met or CEO-accepted: all 7 endings ≥5% in 300 random runs (guide: no family >35%, `democracia1976` ≥8–10%), last-period flips <40%, passive/max-exhaust runs produce different outcomes from engaged play, 0 negative-reserve invariant surprises, 0 report/ending contradictions, proof green.
- **Risks/deps:** scripted proof/QA profiles break → update them together; save incompatibility → bump `STATE_VERSION` + migration test; junta/ordem dominance regressions (documented from 2f2e90f calibration).
- **CEO decisions:** target distribution / what total collapse should yield (crisis→junta/occupation vs negotiated exit) and acceptable difficulty.
- **Scope:** 2–3 sessions.

### G3 — Teatro rollout (batch 2: Viriato, Grifo, Marosca; batch 3: remaining 7)
- **Purpose:** 14/14 operations as authored multi-phase events.
- **Entry:** G1 exit; History Desk sign-off on dossier §2.3/§3 for batch 2 and §9 checks; Writing Room batch-2 draft reviewed; T1 pattern codified (outcome/progress/eco/seed exposure-aware helper).
- **Deliverables:** profiles, phases, 5 grades, scenes (≈2–3 per op; ~20–30 new theatre scenes total), 2 base maps, leak timer for `op_marosca`, funding trade-offs non-dominant, tests (all 14 historical plan = `historico`, alternate flag, gates, monotonicity, idempotence, save reload), EN for theatre (Localisation), proof (drive batch-2 op; injected saves for rest), a11y/reduce-motion/mobile.
- **Owners:** Writing Room (PT scenes), History Desk (sourcing/restraint), Art & Interface (maps/visuals), Engineering (profiles/engine/tests/proof), Localisation, Game Tester (op matrix).
- **Evidence:** `tests/theatre` extended to 14 profiles; `scripts/qa/theatre-coverage.ts` 14/14; proof green; Game Tester all-grade/plan coverage.
- **Exit:** 14/14 profile tests green, no dead op flags, no funding option dominant in plan grid, Marosca documentary-only, proof updated, docs/design status updated, Game Tester signs.
- **Risks/deps:** content volume and proof runtime; annual-turn phase reading (1970–71); scope creep — stage in two commits with check each; abstract umbrella cards must not invent named commanders.
- **CEO decisions:** approve umbrella-op framing and Marosca/Wiriyamu documentary restraint (already design intent — confirm).
- **Scope:** 3–4 sessions.

### G4 — EN localisation complete (phase 2b finish)
- **Purpose:** no PT fallback for narrative in EN play.
- **Entry:** G1 English plumbing fixed (prologue outcome, plan notes, chrome); PT text locked per corpus (translate after G3 for theatre; 1961–68 scenes can start during G2 in parallel); `en.ts` split into corpus modules.
- **Deliverables:** remaining 61 scripted scenes, 10 alt events, all 8+ theatre scenes, 24 private scenes + notes, 82 archive entries, bond notes, chrome; parity/fallback tests per corpus; proof EN natural-play check; a11y on EN.
- **Owners:** Localisation (translations/tests), Engineering (plumbing/split), Writing Room (PT fixes only), Game Tester (EN run).
- **Evidence:** `tests/i18n*` + `i18n-scenes`; `lang-coverage.ts` 0 missing; EN proof screenshots; orthography test green.
- **Exit:** 0 untranslated narrative/chrome items in EN full run; fallback notice only for synthetic test item; proof green.
- **Risks/deps:** ~80k+ words; key drift (parity tests catch); context/time budget; do not edit PT content here.
- **CEO decisions:** EN register (British English, PT terms kept in italics/glossary) and whether archive entries are full EN or summary+PT.
- **Scope:** 4–6 sessions, parallelisable batches.

### G5 — Audio + manual a11y/desktop + release hardening
- **Purpose:** DD4 release-readiness.
- **Entry:** G1–G4 closed (content lock); Sound brief updated for 10 endings; CEO budget decisions (RTP, recorded score, platforms).
- **Deliverables:** recorded score/SFX (or signed-off procedural v0 with listening report), RTP decision implemented (credited links or licensed clips with end-slate), manual screen-reader + keyboard-only pass, Tauri visible-window smoke on Linux, Windows/macOS bundles via native runners, code signing, CI, version bump/name, PXI scorecard, final Game Tester release audit, release notes.
- **Owners:** Sound & Atmosphere, Engineering, Art & Interface, Game Tester, lead; CEO for budget/taste.
- **Evidence:** audio files + policy/loudness tests + listening notes; signed a11y checklist; smoke screenshots; CI green; proof green; final QA report; PXI scores.
- **Exit:** `plan/quality-bar.md` release criteria met (functional, technical, experience, content, presentation layers; PXI scorecard recorded), no open High/Medium defects, manual a11y passed, signed installers available.
- **Risks/deps:** RTP licence lead time/cost, no macOS/Windows runners or keys, CSP with recorded audio, proof runtime.
- **CEO decisions:** Q16 name; RTP licence budget; recorded-score commission vs procedural; storefronts/pricing; release date.
- **Scope:** 3–5 sessions + external lead times.

### G6 — Future seats/eras
- **Purpose:** expand per product bible without breaking core.
- **Entry:** G5 shipped; architecture review confirms `src/sim` purity and pluggable era/seat registries (sentiments + theatre); History Desk dossiers first.
- **Deliverables:** formal era-pack interface; Governor seat MVP (reuse theatre model), then Officer/movement; 1936 (or CEO-chosen) era pack; cross-playthrough seeds; deeper relationship D12/D15 threads; per-pack tests/proof/Game Tester audit; save compatibility.
- **Owners:** History Desk, Writing Room, Game Design, Engineering, Art & Interface, Localisation, Sound, Game Tester.
- **Evidence:** guard tests against 1961-only imports; per-era tests + proof; Game Tester seat audit.
- **Exit:** new seat/era at DD3+ with own proof and no regression on Lisbon seat (all existing tests/proof).
- **Risks:** scope explosion (era benchmark ~450k words), architecture debt; only one seat/era at a time.
- **CEO decisions:** next seat/era choice, scope/budget, whether to reuse 1961–74 timeline.
- **Scope:** multi-session programme.

## 7. Sequencing, quick wins and rules

- **Parallel now (non-overlapping):** Engineering (G1 fixes: `src/sim`, `src/content/era1961/theatre/marVerde.ts`, `src/content/era1974/*`, `src/ui/WarRoom.tsx`, `App.tsx`, `persist.ts`); Localisation (EN scenes turns 0–2 in `en.ts` + `tests/i18n-scenes.test.ts` — coordinate: Engineering must avoid `en.ts` until Localisation commits, or split `en.ts` first); Research (RTP shortlist/quote in `research/sources/`); Writing Room (batch-2 theatre draft in `research/drafts/`). Lead alone integrates docs and commits.
- **Quick wins (≤1 session):** docs truth pass (§3), T9 phase-2 text, T11 extra-seed guard, T13 labels/units/run-on sentence, prologue outcome EN bug, proof additions listed in P1 #10, `flags-scan` cleanup of theatre/op dead flags, split `en.ts`.
- **Deep work (multi-session):** H1/H2 balance & PREC redesign (G2), remaining 10 theatre ops (G3), EN 50+ scenes/archive (G4), recorded score/manual/desktop (G5), seats/eras (G6).
- **Quality metrics (track each gate):** tests green + count; ESLint 0 warnings; a11y 0 failures; proof shots/scenes/turns, 0 console errors/overflow; EN coverage % by corpus; theatre profiles 4→14; ending distribution max share / min share / last-period flip rate; negative-reserve runs; dead-flag count (`flags-scan`); bundle kB; proof runtime; Game Tester defect count + escaped defects; revert rate.
- **Verification rules:** audit from `git archive <commit>` snapshot, never the moving tree; gate closes only with `npm run check` (0 warnings, 0 a11y failures) + `npm run proof` (0 errors, 0 overflow, expected counts) + independent Game Tester re-audit on the same commit; tests added or updated with fixes (tests must fail without the fix); schema changes bump `STATE_VERSION` with migration test; never rewrite tests to hide failures; each gate is one or more revertible commits; update `proof/summary.json` as evidence.
- **Do NOT do yet:** do not start G3/G4 mass content before G1 closes (would copy Mar Verde contradiction / PREC duplicate-decision patterns); do not commission recorded score or RTP licence before G2/G5 budget decision; do not add new operation profiles without dossier §9 checks; do not translate moving theatre/ending text ahead of PT lock; do not start other seats/eras/1936 before Lisbon seat release-level; do not add dependencies/servers/telemetry; do not expand D12/D15 intimacy before G5; do not touch signing/storefronts before G5.
