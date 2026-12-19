# Core-closure audit — SYSTEMS (sim/balance, economy, war model, PREC, endings/guided, sourcing, saves, localisation/a11y, release evidence)

- **Date:** 2026-12-19 · **Auditor:** Lead (read-only core-closure audit requested by CEO André Santos) · **HEAD:** `bc4ab6e851dbaadbde855fba3e05d6d1686b0b6b` (`master`, tree clean at audit start).
- **Scope:** the nine non-audio/non-visual CORE-CLOSURE dimensions. Audio is audited separately today in `research/qa/2026-12-19-core-closure-audio.md` (rating 4/10, MAJOR) and is **not duplicated here**; visual/UX detail from the blind evaluation and reconciliation is referenced, not repeated.
- **Method:** read `AGENTS.md`, `HANDOFF.md`, `plan/agent-playbook.md`, `plan/CONTEXT.md`, `plan/decisions.md`, `plan/quality-bar.md`, `research/qa/2026-12-18-review-reconciliation.md`; inspected `src/sim/*`, `src/content/*`, `tests/*`, `scripts/proof.mjs`, `scripts/a11y-audit.mjs`, `proof/summary.json`, `proof/a11y-report.json`, `README.md`, `plan/save-versioning.md`, `plan/release-checklist.md`, CI/Pages workflows. **Live commands run (read-only):** `npx vitest run` → **45 files / 369 tests pass** (6.7 s); a `vite-node` probe of the turn RNG (below). Full proof **not** re-run (per audit instructions); `proof/summary.json` and `proof/a11y-report.json` inspected as committed artifacts.
- **Evidence discipline:** items are labelled **observed** (file:line / artifact / command output), **inference** (reasoned from observed code), or **CEO-subjective** (his feedback/judgement calls, not measured fact).

---

## 1. Current-state rating and closure status

**Overall systems rating: 7.5 / 10 · Closure status: MINOR** — no blocker, no major in the systems dimensions; a bounded set of minors (one real determinism caveat, several evidence-gate and doc-drift defects). The systems core is *functionally* closed; it is **not yet gate-closed** because the evidence gate itself has holes (F2, F8) and several headline doc claims are stale or overstated (F4, F5). Full product core-closure additionally depends on the audio dimension (**MAJOR**, separate report) and on CEO playtest judgement (reading load) — both outside this report's scope.

| Dimension | Rating | Status | Basis (observed) |
|---|---|---|---|
| Deterministic simulation / balance | 7.5 | minor | Seeded RNG, no `Math.random`/`Date` in `src/sim` (except save `savedAt` metadata, `persist.ts:331,499,598`); same-seed replay test `tests/balance.test.ts:88-93`; 300-run robustness test green. **But** key-order-sensitive hash (F1) and stale doc distributions (F4). |
| Requests / economy | 8.0 | strength→minor | 75 requests / 217 options verified by count (`cost:` lines: 187 era1961 + 30 PREC); reserve bridge helpers `engine.ts:500-545`; tiered upkeep `engine.ts:86-95`; deficit/crisis lifecycle `engine.ts:938-960`; treasury-consistency test `tests/balance.test.ts:96-131`; PREC costs all 0 (30× `cost: 0`) — frozen PREC treasury is by design (L1) and disclosed. |
| War model | 8.0 | strength | Three-theatre independence proven (`tests/war-model.test.ts:17-75`); shared contingent cap 15/step 5 in `src/sim/types.ts:196-206` used by both engine `validateOrders` (`engine.ts:436-440`) and UI (`WarRoom.tsx:132,449`); `MAX_TROPAS_ANGOLA=60` enforced (`engine.ts:442-447`); grade/exposure-aware theatre narration (`src/sim/theatre.ts:400-467`, `tests/theatre-coherence.test.ts`); 14/14 profiles (`theatre/index.ts`), 28 phases, 14×5 outcomes, 6 maps. Documented simplification: Guiné/Moçambique troops are scenario/ops-driven, not player-steppable. |
| PREC model | 8.5 | strength | Inheritance `convertToPrec` (`engine.ts:1011-1075`); political-only resolution `resolvePrecTurn` (`engine.ts:1078-1200`); ordered `ruleFamily` + positive-democracy gate `era1974/endings.ts:96-190`; locked-path normalisation `normalizePrecFinalFlags` (`endings.ts:196-230`); conflict manifest `era1974/flags.ts:60-229` wired into `validateOrders` (`engine.ts:300-302,415-417`) and council UI (`precRequestOptionError`); 25 `prec` tests incl. locked-path report coherence regressions (`tests/prec.test.ts:1065-1230`). |
| Endings / guided mode | 8.5 | strength | 5 legacy + 5 PREC ending IDs; 7 final families asserted reachable, each 15–105/300 (`tests/balance.test.ts:95-103`); reform-mandate gate `era1961/endings.ts:120-140`; successor by recorded nomination + alternate-history badges (`endings.ts:330-407`); guided policy complete (81 scene + 75 request choices, `guided.ts`) and full 35-turn guided run asserted to end `democracia1976` with 0 alt events (`tests/guided.test.ts:238-266`). |
| Narrative / historical sourcing | 8.0 | strength→minor | `tests/content-prose.test.ts` (7 tests: forbidden foreign/meta phrases incl. `engine.ts` source scan at `:249-251`, PS/PPD 10 July, neutral Constitution/1976 openings, Salazar-death retrospective, Law 7/74/Sector F/Guinea/floods/Deslandes residuals); `tests/orthography.test.ts` scans all `src` for post-AO90; public source labels `src/ui/sourceRef.ts:17-40`; 10 dossiers in `research/history/` incl. guided audit + PREC verification pass; 93 codex entries with fiction flags. Known partial: per-quote provenance not systematised (reconciliation §3). |
| Saves / persistence | 8.5 | strength→minor | Envelope v1 + statuses + migration chain with loop/version guards (`persist.ts:89-160`); deep structural+referential `isValidGameState` (`persist.ts:196-330`, theatre cues cross-checked against profiles); slot backup/quarantine/recovery/export-import rules (`persist.ts:420-848`); 31 `saves` tests + `persist` tests; war-room/PREC drafts sanitized (`ordersDraft.ts`) with proof lifecycle. **Gap:** only migration 3→4 exists (F6). |
| Localisation / accessibility | 7.5 | minor | EN coverage verified by count: scenes 91/91, requests 75/75, codex 93/93, briefings 35/35, endings 10, successors 4, ops 14 (`en.ts`, `enCodex.ts`); per-surface fallback notices (`i18n.tsx:210,227,297,382,480,503,513`); EN request costs inherit PT (single source, `en.ts:6042-6062`). **Gap:** theatre scene blocks PT-only (F5). a11y: automated audit 0 failures/11 checks, **exit-code enforced** (`a11y-audit.mjs` tail: `process.exit(code ? 1 : 0)`), plus `ux-a11y`/`ux-feedback` tests and proof mobile 132%/200% checks. Manual screen-reader/real-device/Tauri-window gaps remain (environment-limited, documented). |
| Release / technical evidence | 7.0 | minor (F8 closest to major) | CI runs `npm run check` on push/PR (`.github/workflows/ci.yml`); Pages deploys `master` with `VITE_BASE` (`pages.yml`); telemetry gated to dev/`VITE_TELEMETRY=1` (`devTelemetry.ts:14-17`); notices bundled (`vite.config.ts`); `proof/summary.json` = 323 shots / 82 scenes / 1 alt / **0 console errors / 0 overflow**; README badge 369/45 matches live run. **Gaps:** proof overflow not exit-enforced (F2); no performance measurement anywhere vs quality-bar §2 (F8); CI does not run the proof; 17 stale proof PNGs tracked (F3); APK debug-signed, not device-tested (documented). |

---

## 2. Findings (with exact evidence)

### F1 — MINOR · Turn RNG is sensitive to `orders.answers` key insertion order (determinism claim overstated)
- **Observed:** `src/sim/engine.ts:808` hashes `JSON.stringify(orders.answers)` into the turn RNG seed. UI builds `answers` in **click order** (`src/ui/WarRoom.tsx:128`, `src/ui/PrecCouncil.tsx:71`); draft restore rebuilds it in **request order** (`src/ui/ordersDraft.ts:98-101`).
- **Observed (live probe, `vite-node`, this audit):** two semantically identical turn-0 orders differing only in answers key order → `JSON.stringify` differs → casualties differ: `militaresMortos` 65 vs 55, `civisMortos` 985 vs 908, `guerrilhaMortos` 46 vs 51; Angola `controlo/guerrilha/apoio` deltas **identical** (those paths don't consume the rand).
- **Inference:** impact is scoped to the ±15% casualty rolls (r1/r2/r3) and their small meter feedback (`engine.ts:896-897`); economy/control/endings are not directly randomized. But "same decisions → same outcome" fails across click orders and across draft save/reload, contradicting the deterministic-simulation claim (README "Under the hood", AGENTS layout) and weakening bug reproducibility. `tests/balance.test.ts:88-93` cannot catch it (orders built in fixed order).
- **Root cause:** hashing a non-canonical serialisation instead of a canonical (key-sorted) one.

### F2 — MINOR · Proof records overflow but does not fail on it
- **Observed:** `scripts/proof.mjs:2809` only logs `OVERFLOW:`; exit code is set solely for console errors (`:2810`) and caught exceptions (`:2816`). The generic per-screenshot overflow check (`shot()`, `:54-65`) pushes to `overflow[]` without throwing. AGENTS.md rule 6 states proof "must end 0 console errors / 0 overflow".
- **Inference:** a horizontal overflow on a screen not covered by the specific throw-checks (mobile 200%, WarRoom 200%, rail, journal) would still exit 0; enforcement currently depends on a human reading `summary.json`. Current artifact shows 0 overflow, so this is a gate-integrity gap, not a current defect.
- **Root cause:** exit-code logic written before the overflow array existed; never unified.

### F3 — MINOR · Stale proof screenshots tracked alongside current ones
- **Observed:** `proof/summary.json` reports **323 shots**; `git ls-files proof` tracks **334 PNGs**; 17 PNGs predate the final run (e.g. `proof/prec-preview-*.png`, `proof/theatre-preview-*.png`, `proof/73-alt-2-a-marcha-da-maioria-silenciosa*.png` from a 2-alt-event run, `proof/02-prologue.png`, `proof/08-warroom-empty.png`). `proof.mjs` does `mkdirSync(OUT)` but never cleans it (`:24`).
- **Root cause:** proof writes into a shared directory without run scoping; already noted as "obsolete preview proof images (Low)" in `research/qa/2026-12-18-core-closure-verification.md`.

### F4 — MINOR · Balance distributions quoted in docs are stale vs current code
- **Observed:** current `npx vitest run` output at HEAD (300 random runs, printed by `tests/balance.test.ts`): `presidencialismo-spinolista 51, republica-popular 62, punho 47, democracia1976 19, ordem-conservadora 61, guerra-civil 36, junta 24` (max 20.7%, `democracia1976` 6.3%). Docs quote older commits: `plan/CONTEXT.md` G2 block (ordem 23.3%, max 23.7%, dem1976 5.0%, negative-reserve 42/300, override 36.2% — commit `529915c` era); `plan/release-checklist.md` addendum (same numbers, `830646b`); `research/qa/2026-12-18-core-closure-verification.md` (dem 15 / ordem 69 / pres 71 at `a789430`). The test itself only asserts each family ∈ [15,105] (`tests/balance.test.ts:101-102`), so no test re-verifies the documented percentages.
- **Also observed:** `plan/release-checklist.md` go/no-go section still says "82 codex entries" and "archive 82/82" (now 93/93 — `codex.ts` count 93, `EN_CODEX` 93 keys).
- **Root cause:** balance evidence was produced by ad-hoc harness runs and pasted into append-only docs; no dated, reproducible balance artifact is regenerated per commit.

### F5 — MINOR · Doc-vs-code contradictions in content counts and EN coverage claims
- **Observed:**
  - `README.md:48` — "81 scripted scenes (**47 public/PREC** + 24 private-life scenes)": arithmetic error. `SCENES` = 47 era1961 public (incl. prologue) + 10 PREC + 24 private (`src/content/era1961/scenes.ts:2504-2505` composition; counts verified by id grep) = 81, so public/PREC = **57**, not 47 (47+24=71≠81).
  - `HANDOFF.md:47` — "**Full EN localisation** of scenes/requests/endings/ops/briefings/codex": overstated. Theatre phase scene blocks are PT-only — `SceneBlock` has no EN field (`src/sim/types.ts:122-131`); only callouts (`textPt`/`textEn`, `src/sim/theatre.ts:84-90`) and phase situations (28/28 `situationPt`/`situationEn`) are bilingual. The gap is disclosed in-product (`i18n.tsx:480` `th.enNote`) and listed as an open tail in `plan/CONTEXT.md`, but omitted from `HANDOFF.md` §6 open list and from the README EN row (`README.md:60` lists "all 91 scene scripts" — true, but theatre scripts are not among the 91 and are not mentioned).
- **Root cause:** docs written from memory of the 91-scene EN milestone; theatre scenes are a separate content class added later.

### F6 — MINOR · Save migration floor is v3, not "known older versions"
- **Observed:** `SAVE_MIGRATIONS` registers only `3 → 4` (`src/sim/persist.ts:89-96`). Git history shows `STATE_VERSION` 1 (`dd01f47`), 2 (`a598e25`), 3 (`62bde49`), 4 (`1a13f72`). A genuine v1/v2 save hits `missing-migration-1/2` in `runMigrationChain` (`persist.ts:120-135`) → status `corrupt` → quarantined (raw preserved, exportable) rather than migrated. `plan/save-versioning.md:31` says "known older `state.version` runs the sequential migration chain"; D23 (`plan/decisions.md`) says "never reject known older versions".
- **Inference:** no data loss (quarantine + export + backup fallback all tested), but old dev-build saves are labelled corrupt instead of migrated; the doc overstates the guarantee.
- **Root cause:** migrations were added only when the field shape changed incompatibly (v3→v4); v1→v2→v3 steps were never back-filled.

### F7 — MINOR · Hygiene: orphan assets and dead constants
- **Observed:** 10 unreferenced SVGs ship in `public/portraits/` (`illus_caetano, illus_calvao, illus_deslandes, illus_kaulza, illus_moniz, illus_nogueira, illus_otelo, illus_soares, illus_spinola, illus_vassalo`) — `PORTRAITS` references 44 files (18 jpg + 26 svg; `tests/portraits.test.ts` asserts 18 photos and file existence for referenced entries only, not the reverse). Dead exported constants `EXTRA_POOL = 800` (`engine.ts:79`) and `TROOP_UPKEEP = 12` (`engine.ts:82`) are used nowhere (grep across `src/ tests/ scripts/`).
- **Root cause:** photos replaced earlier illustrations without deleting them; constants left from earlier balance iterations.

### F8 — MINOR (closest to major in this dimension) · Technical-layer evidence required by the quality bar is not measured
- **Observed:** `plan/quality-bar.md` §2 requires response <100 ms, 60 fps, cold start <5 s "**measured, not assumed**". Grep for `lighthouse|cold start|performance.mark|first contentful` across `scripts/ tests/ plan/` matches only plan documents — no harness exists. Proof measures console errors/overflow only. `dist/assets/index-*.js` = **1,944,501 bytes raw** at HEAD (gzip not measured in this audit; CONTEXT recorded 541 kB gzip at the visual block); no bundle budget is enforced in `vite.config.ts` or CI. CI (`.github/workflows/ci.yml`) runs `npm run check` but **not** `npm run proof` — the headline E2E evidence is local-only.
- **Root cause:** performance evidence was never scheduled as a gate item; proof was scoped to correctness/overflow.

### F9 — MINOR · Balance test sampler is biased; alt-event rarity unguarded
- **Observed:** `scripts/qa/random-orders.ts:51-68` — 6 of 7 seeds are "budget-conscious" (trim contingent/ops until `estimatedReservesAfter ≥ 100`), so the 300-run distribution in `tests/balance.test.ts` under-represents free-spending/bankruptcy paths; doc claims like "negative-reserve runs 42/300" come from other ad-hoc harnesses and are asserted nowhere. `tests/sentiments.test.ts:387` asserts only `≥ 3` distinct alt events across 80 runs; `alt_causa_do_rei` natural rarity (1/80) is unguarded (documented as accepted in reconciliation §8.1).
- **Root cause:** the committed test was written for robustness/reachability, not for reproducing the balance claims made in docs.

### F10 — INFO · `og:image` will 404 on GitHub Pages
- **Observed:** `index.html:10` uses a relative `docs/media/social-preview.png`; `docs/` is not copied into `dist` (not in `public/`), and crawlers need absolute URLs anyway.

### Verified strengths (claims the tests/artifacts DO prove)
- 45 suites / 369 tests pass at HEAD (live run) — matches AGENTS/HANDOFF/README badge.
- `proof/summary.json`: 323 shots, 82 scenes, 1 natural alt event, 0 console errors, 0 overflow; log covers guided mode, EN switch, 3-slot saves modal (load/delete/switch/export/import), corrupt quarantine, backup recovery, B1 draft lifecycle, credits EN, mobile 132%/200%, rail/journal/theatre-zoom flows.
- `proof/a11y-report.json`: 0 failures; a11y script exits non-zero on failure (enforced in `npm run check`).
- Content counts verified: 35 turns; 81 scripted + 10 alt scenes; 75 requests / 217 options; 14 ops / 28 phases / 70 grade outcomes / 6 maps; 10 ending IDs (7 final families); 4 successors; 93 codex; 44 portraits (18 photo + 26 SVG); 5 place photos.
- Determinism infrastructure: `rng.ts` (hashSeed + mulberry32), `GameState.rngSeed`, seeded `exposureRoll` (`theatre.ts:262-264`), no wall-clock/random in sim logic.
- PREC coherence machinery (conflict manifest, locked-path normalisation, mixed-settlement overrides) is real and heavily tested (25 prec tests + prec-conflicts + prec-narration).
- Guided mode is complete and tested end-to-end to the historical ending.

---

## 3. Root causes (summary)

1. **Non-canonical serialisation in the RNG seed** (F1) — hashing `JSON.stringify` of a click-ordered object.
2. **Evidence gate written incrementally** (F2, F3, F8) — overflow array, stale PNGs and perf measurement were never unified into exit-code-enforced, run-scoped artifacts; CI runs `check` but not `proof`.
3. **Append-only docs quoting point-in-time measurements** (F4, F5) — balance numbers and content counts pasted into CONTEXT/release-checklist/README/HANDOFF without a regenerated artifact or a count-consistency guard.
4. **Migration back-fill never done** (F6) — only the incompatibility-driven 3→4 step exists.
5. **Asset/constant cleanup not part of any gate** (F7, F10).
6. **Test scope vs doc claims mismatch** (F9) — robustness tests were treated as proof of balance claims they don't assert.

---

## 4. Core-closure gate proposal (CC-1) — objective exit criteria

All criteria must hold on **one pinned commit** (recorded in the report that claims closure):

| # | Criterion | Objective exit evidence |
|---|---|---|
| G1 | Static+unit gate green | `npm run check` exit 0 on the pinned commit: typecheck clean, ESLint 0 warnings, Vitest all pass (count recorded), build OK, a11y 0 failures (exit-enforced). |
| G2 | E2E proof green **with enforced overflow** | `npm run proof` exit 0 on a fresh `dist` built from the same commit; `proof/summary.json` shows `consoleErrors: []` **and** `overflow: []`; F2 fixed so overflow sets exit code; expected scene/turn counts asserted in-script. |
| G3 | Determinism canonicalised | F1 fixed (key-sorted hash input) + regression test: same semantic orders with shuffled `answers`/`ramos`/`doutrina` key order produce byte-identical reports; same-seed replay test retained. |
| G4 | Reproducible balance artifact | A committed script (e.g. `scripts/qa/balance-report.ts`) writes a dated artifact (e.g. `research/qa/2026-12-19-balance.md`) asserting on ≥300 runs: all 7 ending families present, each within an agreed band (proposal: 5–35%); 0 invariant failures; negative-reserve share within an agreed band; guided run ends `democracia1976` with 0 alt events. Docs may quote **only** this artifact (F4). |
| G5 | Doc-count consistency guard | Automated test asserting README/HANDOFF/AGENTS headline counts (tests, suites, scenes, requests, options, ops, phases, codex, portraits, proof shots/scenes) match code/artifacts — extends the existing `agent-docs`/`branding` guards; catches F5-class drift. |
| G6 | Save migration floor explicit | Either v1→v2→v3 migrations with fixtures added, **or** `plan/save-versioning.md` + HANDOFF state the supported floor (v3) and the quarantine behaviour for older versions (F6). |
| G7 | Evidence hygiene | Proof run-scoped output (clean or timestamped dir) so tracked PNGs == summary shots (F3); orphan assets removed or referenced (F7); `og:image` absolute (F10). |
| G8 | EN tail decision recorded | Theatre scene-block EN either completed, or explicitly listed as a CEO-accepted limitation in HANDOFF §6 with the in-product notice referenced (F5). |
| G9 | Non-automatable verifications explicit | Screen-reader (NVDA/Orca/VoiceOver), non-Chromium, real mobile device, Android on-device, visible Tauri window, human audio listening/LUFS — each listed as CEO-accepted exclusion with owner and date (not silent gaps). Audio remains governed by `2026-12-19-core-closure-audio.md` (MAJOR). |
| G10 | Human judgement sign-off | CEO playtest verdict on opening/epilogue reading load and overall feel recorded in `research/qa/` (CEO-subjective item; cannot be automated). |

**Closure rule:** systems core is "closed" when G1–G8 are green on one commit and G9–G10 are explicitly accepted by the CEO. Today: G1 green (live run), G2 partially (artifact green, enforcement gap F2), G3–G8 open (F1, F4–F7), G9–G10 pending CEO.

---

## 5. Ordered remediation plan (impact ÷ effort)

| # | Item | Fixes | Impact | Effort |
|---|---|---|---|---|
| 1 | Proof: set `process.exitCode = 1` when `overflow.length > 0`; clean/run-scope `proof/` output | F2, F3 | High (gate integrity) | Trivial (<30 min) |
| 2 | Canonicalise RNG hash input (sort keys of `answers`/`ramos`/`doutrina` before stringify, in `engine.ts:808` and any other hash of orders) + regression test with shuffled key order | F1 | High (determinism claim) | Small (1–2 h) |
| 3 | Committed balance-report script + dated artifact; refresh CONTEXT/release-checklist numbers to reference it | F4, F9 (partially) | High (doc trust) | Medium (half day) |
| 4 | Count-consistency guard test + fix README:48 arithmetic (57 public/PREC) + list EN theatre tail in HANDOFF §6 | F5 | Medium | Small |
| 5 | Save migration floor: add 1→2→3 migrations with fixtures **or** document floor v3 in save-versioning.md/HANDOFF | F6 | Medium | Small–medium |
| 6 | Remove orphan SVGs + dead constants (`EXTRA_POOL`, `TROOP_UPKEEP`); absolute `og:image` | F7, F10 | Low | Trivial |
| 7 | Add a free-spending profile to the balance harness (or a second committed run) so bankruptcy paths are represented; raise or explicitly document the alt-event firing assertion | F9 | Medium | Medium |
| 8 | Perf smoke evidence: Playwright-timed cold start + one action-response measurement added to proof or a small script; record bundle size/gzip in the release checklist | F8 | Medium (quality-bar compliance) | Medium |
| 9 | CI: optionally add `npm run proof` to CI (chromium already installed there) so E2E evidence is continuous, not local-only | F8 | Medium | Small (watch runtime ~minutes) |
| 10 | EN theatre scene blocks translation batch ( Localisation & LQA cell) or CEO-accepted limitation | F5/F8 of localisation | Medium | Large (content) — CEO call |

---

## 6. CEO decisions vs Lead decisions

**Must be decided by the CEO (André Santos):**
1. **Audio listening/LUFS pass** — already deferred by him (2026-12-18); the audio dimension stays MAJOR until then (`2026-12-19-core-closure-audio.md`). No systems fix substitutes for it.
2. **EN theatre tail** — fund a translation batch ( Localisation & LQA) or formally accept PT-only theatre narration with the existing in-product notice (G8).
3. **Reading load / opening-epilogue judgement** — only his playtest can settle it (G10); blind evaluator scored clarity 7.0 and flagged reading load (CEO-subjective input, not measured fact).
4. **Save migration floor** — accept v3 floor with quarantine behaviour, or request back-filled v1/v2 migrations (G6). Lead recommends documenting the floor (cheapest, no data loss either way).
5. **Release go/no-go** — tag/announce the GitHub release only after CC-1 G1–G8 green + G9/G10 accepted; D20 legal items remain deferred per his 2026-12-17 decision.
6. **Post-closure priority** — re-confirm D18 seats (Governor Guiné V0 → Movement incl. rebel officer → Officer Moçambique) before D17 eras, per his 2026-12-18 answer.

**Can be decided/executed by the Lead (routine engineering, no CEO needed):**
- All of remediation items 1–9 above (proof enforcement, canonical hash + test, balance artifact, count guard, doc fixes, migration-floor doc, hygiene, sampler profile, perf smoke, CI proof).
- Gate CC-1 definition and the closure report that records it.
- Scheduling the Localisation/History/QA cells for the EN tail and provenance systematisation once the CEO picks option 2.

---

## 7. Verification needed (what this audit could not establish)

- **Full proof not re-run** (audit constraint): `proof/summary.json`/`a11y-report.json` were inspected as committed artifacts; the live re-run performed was `npx vitest run` (45/369 green) plus the RNG probe. A fresh `npm run check` + `npm run proof` on the pinned commit is required before any closure claim (G1/G2).
- **Balance distributions quoted in docs were not reproduced** (stale, F4); only the current test-printed distribution was observed.
- **Live GitHub Pages, preview :4174 and the Android APK were not re-verified** (no network/device in this audit); APK remains debug-signed and **not device-tested** (documented in `research/ops/2026-12-18-android-apk.md`).
- **Manual screen-reader, non-Chromium browsers, real mobile devices, visible Tauri window** — not possible in this environment (documented gap, G9).
- **Human audio listening / offline LUFS** — deferred by CEO; see the separate audio report.
- **Fun / reading load / "does the core feel closed"** — CEO-subjective; pending his playtest (G10). Nothing in the automated evidence measures it.
- **Per-quote historical provenance** — partially systematised (sourceRef labels exist; per-quote sourcing remains a known partial per reconciliation §3); a History Desk pass is queued, not verified here.

---

## 8. Contradiction register (docs vs code/artifacts, observed)

| # | Doc claim | Code/artifact reality | Severity |
|---|---|---|---|
| C1 | `README.md:48` "81 scripted (47 public/PREC + 24 private)" | 57 public/PREC + 24 private = 81 (`scenes.ts:2504-2505`) | minor (doc) |
| C2 | `HANDOFF.md:47` "Full EN localisation of scenes/…" | theatre scene blocks PT-only (`types.ts:122-131` no `textEn`); disclosed via `i18n.tsx:480` | minor (doc overstatement) |
| C3 | CONTEXT G2 / release-checklist balance % (ordem 23.3%, dem1976 5.0%, negative 42/300…) | current HEAD run: ordem 20.3%, dem1976 6.3%, rep-pop 20.7%…; test asserts only 15–105 band (`balance.test.ts:101-102`) | minor (stale docs) |
| C4 | release-checklist "82 codex entries / archive 82/82" | 93/93 (`codex.ts`, `EN_CODEX`) | minor (stale doc) |
| C5 | `plan/save-versioning.md:31` "known older state.version runs the migration chain" | only 3→4 registered (`persist.ts:89-96`); v1/v2 → corrupt/quarantine | minor (doc overstatement; no data loss) |
| C6 | AGENTS rule 6 "proof must end 0 console errors / 0 overflow" | exit code enforces console errors only (`proof.mjs:2810`); overflow logged (`:2809`) | minor (gate gap) |
| C7 | `proof/summary.json` 323 shots | 334 PNGs tracked, 17 stale from older runs | minor (hygiene) |
| C8 | README/AGENTS "deterministic simulation" | key-order-sensitive hash (`engine.ts:808`); probe: identical answers, different click order → 65 vs 55 military dead | minor (scoped to casualty rolls) |
| C9 | `research/qa/2026-12-18-core-closure-verification.md` "Lisbon core closed for GitHub release" (at `a789430`) | superseded by blind 8.0 fix-first + deep 6.0 audits and the 0.6.0 fix round; current state per this audit: minor-closed pending CC-1 | info (claim was point-in-time) |

---

*Report written read-only to `research/qa/2026-12-19-core-closure-systems.md`. No product code, content, tests, proof artifacts or plan docs were modified; no commits made; full proof not run. Live commands: `npx vitest run` (45/369 pass) and a temporary `vite-node` RNG probe (file removed after use).*
