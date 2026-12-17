# Part IV — Independent core-closure re-audit of `830646b`

Date: 2026-12-17
Audited commit: **`830646b`** ("Quinto Império core closure …"), pinned via `git archive 830646b` into `/tmp/opencode/gc-gt-part4` with symlinked `node_modules`; built there (`dist/assets/index-rYwfVuhM.js`, 1,623.91 kB / 469.49 kB gzip; CSS 65.25 kB) and served with `vite preview` on **`http://127.0.0.1:4186/`** (not 4173/4174). The main working tree was not used for any measurement. Role: independent Game Tester. No product, test or existing doc/script edits; only this report and new `scripts/qa/gc-part4-*` QA scripts.

Not tested: Tauri desktop shell (no visible window), real screen readers (NVDA/Orca/VoiceOver), audio listening, non-Chromium browsers, physical mobile hardware, or a fresh `npm run proof` (Lead-reported; committed proof artifacts are inspected in §1).

## Baseline checks (snapshot)

| Check | Result |
|---|---|
| `npm test` (Vitest) | **PASS — 22 suites / 169 tests** |
| `npm run typecheck` / `npm run lint` | **PASS**, ESLint 0 warnings |
| `npm run build` | **PASS** (chunk-size warning only) |
| Browser preview `http://127.0.0.1:4186/` | HTTP 200; all independent UI scripts below: **0 console errors / 0 page errors** |
| Headless QA (`scripts/qa/playthrough.ts 300`, `trajectory.ts`, `strategy-grid.ts`, `prec-analysis.ts`, `reach-endings.ts`, `coverage.ts`) | all ran; 0 invariant failures; 300 random loops reproduced by own independent `gc-part4-engine.ts` (0 probe failures) |
| `scripts/a11y-audit.mjs` | not re-run (hard-codes preview port 4173, left untouched per instruction); independent focus/modal/200%/mobile checks below |

## Verdict summary

| # | Area | Verdict | Remaining severity |
|---|---|---|---|
| 1 | Brand D19 (Quinto Império) | **PASS in product UI/README/Tauri/package/index**, PT + EN; no old brand in start/credits/help/documents | **Low residual** (old brand in bundled `THIRD-PARTY-NOTICES` header, `divider.svg`, stale committed `proof/` screenshots, one stale README screenshot note) |
| 2 | G2 balance / PREC numbers | **PASS targets** — all 7 endings 5.0–23.7% (≥5%, ≤35%), turn-34 override 36.2% (<40%), `democracia1976` 15/300 = 5.0% and 15/15 positive-gate, invariant 0, request options 217/217, negatives 42/300 runs / 489 turns | **Low** (alt-event natural triggers: `alt_causa_do_rei` 0/300; `prec_restauracao` 2/300; democracy share below earlier 8–10% PREC aspiration) |
| 3 | G2 PREC coherence / guided / inheritance | **PASS on rules and probes**, guided 35-turn run clean, inheritance + positive gate genuine, `autogestao`+25 Nov → `guerra-civil` | **Medium M1** — final-period report narrative/decisions contradict the non-democratic ending on 77/300 random runs (all 44 `republica-popular`, 22/29 `guerra-civil`, 11/70 `ordem-conservadora`); `lei_marcial` + positive settlement final report carries a contradictory “estado de excepção em vigor” warning |
| 4 | UI / playthrough / mobile / a11y | **PASS** — natural 35-turn PT UI run, guided flow first turns, all 7 endings PT, EN spot checks, Archive 82 + credits/licence links, 200% text scale no clipped options, modal focus restore, mobile 390×844@132% 0 document overflow, 0 console errors | **Low** (Help U7 only partial; EN tail still PT in places; visually duplicated option cost chip; mobile topbar action strip scrolls horizontally) |
| 5 | Proof/evidence artifacts | **Lead-reported proof not independently re-run**; committed `proof/` screenshots are mostly stale from earlier commits (old brand) although `proof/summary.json` records the final 310-shot run | **Low** (evidence hygiene) |

**Core closure verdict:** the Lisbon seat (1961–1976) is **functionally and content-wise playable/closed for the GitHub release candidate** — no crash, progression, balance-target, guided-mode, pricing, saving, keyboard/modal or mobile overflow blocker was found. One **Medium narrative-coherence defect (M1)** remains in PREC final reports; I would fix it (localized in `reports.ts` / locked-path final-period handling) before describing PREC/core as “closed” at release grade, but it is not a hard blocker for the GitHub web demo. No **High** severity defects found in this audit.

---

## 1. Brand D19 — Quinto Império

### Verified in the running app (PT + EN)

- **PT start screen** (`p4-01-start-pt.png`): `<h1>` **«Quinto Império»**, subtitle **«História de Semi-Ficção Portuguesa»**, kicker **«Livros I–VI · 1961–1976»**; buttons **Novo Governo**, **A História Original** (sub «Modo guiado · sem escolhas nem desvios»), **Arquivo histórico**, **Definições**, **Ajuda**, **Créditos**. `document.title` = `Quinto Império — Ecrã de título: Quinto Império — História de Semi-Ficção Portuguesa.`; `html lang=pt-PT`; no old-brand text in visible body; 0 overflow, no element overlaps.
- **EN start screen** (`p4-04-start-en.png`): **Quinto Império** / **A Semi-Fictional History of Portugal** / **Books I–VI · 1961–1976**; buttons New Government, The Original History, Historical archive, Settings, Help, Credits; `document.title` includes both Quinto Império and the EN subtitle; `lang=en`; no old brand.
- **Credits modal** (`p4-03-credits-pt.png`, `p4-05-credits-en.png`): PT `workTitle` = **«Quinto Império — História de Semi-Ficção Portuguesa»**; EN `workTitle` = **«Quinto Império — A Semi-Fictional History of Portugal»**; 18 portrait rows, 5 place rows, 45 external `http(s)` links each; version «2026-12-17»; no old brand inside modal.
- **README / media**: hero (`docs/media/hero.png` read visually) carries «HISTÓRIA DE SEMI-FICÇÃO PORTUGUESA / QUINTO IMPÉRIO / LIVROS I–VI · 1961–1976»; demo MP4 (1280×800, 23.44 s, 2.39 MB) opened via ffmpeg frames at 0.2 s/6 s shows Quinto Império start/guided prologue; demo GIF present (5.8 MB); all README local links exist (0 missing); screenshots carry new brand.
- **Static product checks**: old brand regex absent from `src/**` except allowed `briefings.ts` TURN_INFO chapters (`O Ano Horrível · I/II/III`), `package.json`, `index.html`, `src-tauri/tauri.conf.json` (`productName: Quinto Imperio`, id `pt.quintoimperio.jogo`, title/desc Quinto Império), `src-tauri/Cargo.toml`, `README.md`, `src/content/credits.ts`. No old brand in `src-tauri/` product files.

### Residual Low findings (brand / artifacts)

1. **Bundled notices title still old brand (product-reachable).** `THIRD-PARTY-NOTICES.md:1` = `# Third-party notices / Avisos de terceiros — 1961 · O Ano Horrível`; the Vite plugin emits it to `/third-party-notices.txt` and the Credits modal links to it. Fetched in browser: HTTP 200, 40,044 bytes, same old-brand first line. Player-reachable via Credits → notices link (not the modal copy itself).
2. **Other committed old-brand strings outside app UI:** `docs/media/divider.svg:1-2` (`aria-label`/`<title>` «Separador ornamentado — 1961 · O Ano Horrível»); `AGENTS.md:1` title. (`CHANGELOG.md` historical note is fine.)
3. **Stale committed `proof/` screenshots vs summary.** `proof/summary.json` records 310 shots / 83 scenes / 35 turns / 2 alt events, and its log includes the new Quinto Império assertions, but commit `830646b` touched only 7 proof files (6 new PNGs + `summary.json`). The other 312 PNGs remain from earlier commits: e.g. `proof/01-start.png` (last changed `d70f78d`) still shows «1961 / O Ano Horrível», and `proof/01c-start-guided.png` is from `92c1e7e`. Proof dir has 318 PNGs vs summary 310. Evidence/README links to `proof/` are therefore stale relative to the final proof claim (not a UI defect; independently re-verified product behavior above).
4. **README screenshot 01 stale note.** `docs/media/screenshots/01-start-guided.webp` still shows bottom note ending «… Fatia vertical de demonstração.» while current start note (verified in browser) no longer contains that phrase (`st.note` = «Prólogo + trinta e cinco turnos … Livros I–VI.»). All other screenshot content matches new brand.

---

## 2. G2 balance / PREC — independent measurements

All numbers from snapshot `830646b`, own independent 300-run instrumented harness (`scripts/qa/gc-part4-engine.ts`), cross-checked with `playthrough.ts 300`, `prec-analysis.ts`, `trajectory.ts`, `strategy-grid.ts`, `coverage.ts`.

### 2.1 Ending distribution and targets (300 random runs)

| Ending family | Count | Share | Target check |
|---|---:|---:|---|
| `democracia1976` | 15 | 5.0% | ≥5% ✓ (15/15 positive-gate, no fallback) |
| `ordem-conservadora` | 70 | 23.3% | ✓ |
| `presidencialismo-spinolista` | 71 | 23.7% | ✓ max ≤35% |
| `punho` | 47 | 15.7% | ✓ |
| `republica-popular` | 44 | 14.7% | ✓ |
| `guerra-civil` | 29 | 9.7% | ✓ |
| `junta` | 24 | 8.0% | ✓ |

- All 7 families present, min 5.0% ≥5%, max 23.7% ≤35%.
- Arrivals: `democracia` 78, `abril` 87, `acordo` 64, `punho` 47, `junta` 24. PREC runs 229; `democracia1976` = 15/229 = **6.6% of PREC runs** (still below the 8–10% PREC aspiration in Part III/CHANGELOG; the acceptance floor of ≥5% of all runs is met; CONTEXT notes ~5.6% theoretical ceiling under the positive gate).
- **`democracia1976` states**: all 15 satisfy `isPositiveDemocracySettlement(flags)` (`withoutPositiveSettlement: 0`), `precLegitimidade` 68–82 (≥55), no war-loss/crisis flags. No passive/fallback democracy.
- **Turn-34 last-period override:** **83/229 = 36.2%** (<40% target). Flips: `republica-popular→presidencialismo` 31, `republica-popular→ordem` 17, `republica-popular→democracia1976` 11, `ordem→presidencialismo` 9, `ordem→democracia1976` 4, `ordem→guerra-civil` 4, `presidencialismo→guerra-civil` 2, `presidencialismo→ordem` 2, `guerra-civil→ordem` 2, `republica-popular→guerra-civil` 1.
- **Turn-34 triggers (229 PREC runs):** democracia positive 15; guerra-civil autogestão 16 + spiral 13; ordem conservadora 69 + fallback 1; presidencialismo 71; republica-popular 44.
- **Invariants:** 0 failing runs (meters/sentiments/theatres finite and bounded, valid states, all runs reach epilogue).
- **Negative reserves:** **42/300 runs, 489 turns** (down from 300/300, 8,829); every legacy negative-reserve turn carried the explicit warning (0 missing). **Crisis (`criseTesouro`)**: 7/300 runs, 7 entries (1 each; warning on each transition, 0 missing); crisis endings junta 2, guerra-civil 4, ordem 1; 0 random runs reach the bankruptcy threshold (`< −4000`), 0 recovered before epilogue in random play. Targeted max-exhaust probe reaches reserves **−9,387**, crisis flag true, `precLegadoDivida 100`, `precCriseFinanceira`, legitimacy 42 → not democracy (presidencialismo-spinolista). Strategy-grid `max-exhaust` rows hit −9,387 to −10,522 (26–31 negative turns); mild historical-like run ends −625 with 25 negative turns but no crisis and `democracia1976` (debt drains meters without automatically destroying the settlement unless crisis/loss thresholds trigger).
- **Alt-event natural firing (300 random runs):** `alt_igreja_na_rua` 229, `alt_liga_da_nacao` 148, `alt_colonos_levantados` 140, `prec_republica_popular` 131, `prec_ordem_conservadora` 105, `prec_guerra_civil` 39, `alt_frente_democratica` 31, `alt_greve_do_tejo` 14, **`prec_restauracao` 2**, **`alt_causa_do_rei` 0**.
- **Coverage:** request options **217/217**; scenes **90/91** (missing `alt_causa_do_rei`); choices **269/274** (missing `alt_causa_do_rei:tolerar/consultar/reprimir`, `prec_restauracao:restauracao/republica_legal`).

### 2.2 Trajectory A–F and strategy grid (passive vs engaged vs max-exhaust)

| Profile | Arrival | Ending | Final reserves | Final Angola c/g/a | Risk |
|---|---|---|---:|---|---:|
| A do-nothing (refuse all, 0 troops, no ops) | abril | `ordem-conservadora` | 18,008 | 8/100/4 | 54 |
| B cheap-sensible (cheapest, 0 troops, no ops, occupation) | abril | `republica-popular` | 18,008 | 8/100/4 | 50 |
| C historical-like (first answers, 15k t0 + 5k t1–4, ops) | abril | `democracia1976` | −625 (25 neg turns) | 93/42/60 | 37 |
| D all-grant + max contingent (15/turn → 64k) + ops | abril | `presidencialismo-spinolista` | −9,562 (31 neg turns) | 98/4/80 | 32 |
| E all-grant + 0 contingent + affordable ops | abril | `republica-popular` | 10,621 | 8/100/33 | 39 |
| F cheapest + 15k/turn + ops | abril | `republica-popular` | −4,247 (26 neg turns) | 98/4/40 | 42 |

**Strategy grid (64 runs; summary `{abril 28, democracia 4, junta 30, punho 2}`):**
- Reform + grant-first: **passive → abril/presidencialismo** (12,628; Angola 8/100/44); **modest → democracia/democracia1976** (7,160); **modest+ops → democracia/democracia1976** (3,820); **max-exhaust → abril/presidencialismo** (−9,387, 31 neg turns, Angola 98/4/88). `grant-max` behaves identically on these rows; `refuse-last` and `cheapest` reform rows all arrive `abril` → presidencialismo (war/Treasury neglect now visible: Angola 8/100/4–12).
- Click-first + grant-first: passive → abril/republica-popular; modest → abril/democracia1976; modest+ops → abril/democracia1976; max-exhaust → abril/republica-popular (−9,322). Hardline: `junta` except grant-first modest+ops → `punho`; click-last mostly `junta`.
- Request totals: legacy max 5,315 / first 5,315 / cheapest 0 vs base income 18,000 (19,680 with IT).
- So passive, engaged and max-exhaust now diverge on endings/arrival/Treasury/Angola; remaining overlap is mostly `abril→presidencialismo` when refusing all requests (reform mandate gate) and when over-spending into crisis.

### 2.3 PREC / guided / inheritance / gate / prices

- **Guided mode (engine, full 35 turns):** 35 turns, 81 scenes, **0 alt scenes**, valid orders every turn, ending **`democracia1976`**, reserves **2,759**, legitimacy 88, `precGuerraPerdida`/`precCriseFinanceira` absent, `isPositiveDemocracySettlement true`, valid state; 12 guided-launched theatre ops all `historico` (all launched ops graded historico). UI guided flow from start (prologue → briefing 0 → guided scene → guided council → report 0 → briefing 1 → report 1) verified separately: no choice buttons rendered, guided note/CTA/pill, 7 read-only historical decisions at council, focus never on `body` (choices button/interlude H2 focus), 0 overflow/errors (`p4-12/13/14/15` screenshots).
- **`prec_guerra_civil` autogestão + 25 Nov:** real engine flow (alt event queued at t33; choose `autogestao` + `p33_25_novembro=nove_vitoria`, t34 moderate compromise/elections) → **`guerra-civil` / «O País Dividido»**, flags `{precAutogestao:true, precNoveVitoria:true}`. Synthetic precedence also returns `guerra-civil`. Reports/endings narrative contradiction noted in M1 below.
- **`lei_marcial` semantics:** alone → `guerra-civil`; + positive settlement → `democracia1976`; + conservative constitution/1976 elections → `ordem-conservadora`; + revolutionary constitution/elections → `republica-popular`; + tutela → `presidencialismo-spinolista` (engine precedence tests confirmed by probe). However on a real t33→t34 flow with `lei_marcial` + moderate settlement, the **final t34 report still prints warning “O estado de excepção está em vigor: a ordem foi restaurada pela força e as liberdades estão suspensas.” next to the free-elections/compromise narrative and a `democracia1976` ending** (M1).
- **Locked-path normalisation:** synthetic locked `ordem-conservadora` keeps conservative flags/ending (`constCons+presidenteForte`; t34 compromise/elections deleted); locked path + positive settlement (`noveVitoria`, legitimacy 80, compromise, elections) stays `democracia1976` — implementation works as designed, though it produces M1 report contradictions on `guerra-civil`/`popular` locked paths.
- **PREC inheritance:** healthy legacy (arrived `democracia`, 4,765 reserves, Angola 56.6 control) → `precLegadoGuerra 0`, `precLegadoDivida 0`, legitimacy 84, `precTesouroSaudavel`, currents 25.5/62/87.6/52/44.3/47.4, moderate PREC → **`democracia1976`**. Passive collapse (arrived `abril`, reserves 17,943, Angola 8/100/4) → `precGuerraPerdida true`, `precLegadoGuerra 40`, legitimacy 26, currents shift to monarchists 54.6/catholics 68.5/conservatives 52.3/communists 65.4, moderate PREC → **`presidencialismo-spinolista`** (not democracy). Max-exhaust (arrived `abril`, reserves −9,387, crisis) → `precLegadoDivida 100`, `precCriseFinanceira true`, legitimacy 42, currents 44.9/60/65.7/64.9/66.5/56.9, moderate PREC → **`presidencialismo-spinolista`** (not democracy). Inheritance genuinely couples war collapse/debt/health into PREC currents, legitimacy, flags and gating.
- **Positive democracy gate:** synthetic matrix — positive (`noveVitoria+compromisso+eleicoes1976`, legitimacy 80) and negotiated variant → `democracia1976`; removing `noveVitoria`/`eleicoes1976`, adding `guerraPerdida`, `criseFinanceira`, legitimacy 54, `tutela`, `presidenteForte`, or `coroaAceita` → not democracy; `constRev` → `republica-popular`; `constCons` → `ordem-conservadora`; empty flags fallback by currents → presidencialismo/ordem/popular (never democracy). Note `compromisso=false` alone with no rev/cons flag still counts as positive by design (`compromisso || (!constRev && !constCons)`); in real t34 play a constitution flag is always set.
- **PT/EN request costs:** 75 requests / 217 options (112 zero-cost); legacy max total 5,315; every PT label/summary amount equals the option/max cost, every EN label/summary uses `N thousand` matching cost (no `thousands`), 0 mismatches; PT vs EN amount multisets equal per request; all “N milhares/thousand” amounts in request letters/consequence letters belong to that request’s option costs (0 stray old amounts). Browser EN WarRoom shows **“Grant the 225 thousand contos”** and **“Grant in part — 115 thousand”**, no `150 thousand/milhares`; PT equivalent 225/115 milhares; no stale old amounts found in UI or content. `prec` requests all cost 0.
- **`prec_restauracao` & natural triggers:** `prec_restauracao` fires 2/300 naturally (choices `restauracao`/`republica_legal` never picked by random harness); trigger conditions (monarquicos≥36, conservadores≥46, autoridade<48 or spinola forte) are functional via synthetic state/tests.

### 2.4 Remaining findings in G2

#### [Medium — M1] PREC final report narrative/decisions contradict the final ending (and `lei_marcial` report warning contradicts positive settlement)

`src/content/era1974/reports.ts:135` makes paragraph 2 of the turn-34 report default to *«As eleições legislativas de 25 de Abril de 1976 e a eleição presidencial de Junho realizaram-se em liberdade; o País prepara-se para o primeiro Governo constitucional.»* whenever `precEleicoes1976`, `precTutelaMilitar` and `precPresidenteForte` are absent. `normalizePrecFinalFlags` (`src/content/era1974/endings.ts:213-239`) deletes turn-34 settlement flags on locked `guerra-civil` paths and sets only `precConstituicaoRevolucionaria` on locked `republica-popular` paths; `computePrecEndingId` still returns `guerra-civil`/`republica-popular` (and `ordem-conservadora` when `precConstituicaoConservadora` or church-protection precedence wins over 1976 elections). The report narrative is computed from those post-normalisation flags, so:

- **All 44/44 random `republica-popular` runs** print free elections/first constitutional government in the final report while the epilogue «A República Popular» says elections are subordinated to people's power or postponed. Repro sample **seed 5**: decisions = «Constituição de transição para o socialismo» + «Eleições livres e Governo constitucional»; final report text: «A Constituição consagrou a transição para o socialismo e o poder popular… As eleições legislativas de 25 de Abril de 1976 e a eleição presidencial de Junho realizaram-se em liberdade; o País prepara-se para o primeiro Governo constitucional.», ending «A República Popular».
- **22/29 `guerra-civil` runs** print free elections in the final report; **24/29** print a compromise/difficult constitution; **21/29** have no settlement flags left in the final state. Repro **seed 6** (locked path `autogestao`): decisions = «Revisão conservadora: travar nacionalizações e reforma agrária» + «Reforçar a Presidência e o poder militar»; final report says «A Assembleia Constituinte aprovou a Constituição da República… texto é um compromisso difícil… As eleições legislativas … realizaram-se em liberdade; o País prepara-se para o primeiro Governo constitucional.», ending **«O País Dividido»** (civil war, democracy postponed). Same for seed 18 (`lei_marcial`) and seed 38. Also observed on the deterministic **autogestão + 25 Nov** probe: t33 report says «O Governo defendeu a legalidade democrática» + «O 25 de Novembro fechou o PREC radical» and t34 report says free elections/compromise constitution, while the ending is «O País Dividido».
- **11/70 `ordem-conservadora` runs** print free elections («PS venceu… ciclo fechou-se com eleições verdadeiras») while the ending «A Ordem Restaurada» says democracy does not arrive in 1976 or arrives half with postponed/limited elections. Repro **seed 4** (`constCons` + `eleicoes1976` open path); report paragraph 2 = «A 25 de Abril de 1976, o País votou nas primeiras legislativas livres em cinquenta anos; o PS venceu…», ending «A Ordem Restaurada».
- **`lei_marcial` + positive t34 settlement**: final report narrative announces compromise constitution + free elections + «A República dos Cravos», but `precReportWarnings` (same final report) still emits «O estado de excepção está em vigor: a ordem foi restaurada pela força e as liberdades estão suspensas.» because `precLeiMarcial` remains true. Repro: synthetic t33 state with `prec_guerra_civil → lei_marcial`, `p33_25_novembro → nove_vitoria`, moderate t34 picks/answers.

Player impact: on 77/300 random runs (25.7%) the final report (narrative and/or decision labels) contradicts the ending epilogue; every `republica-popular` ending is affected. This is text coherence, not a crash/progression/balance failure; tests cover ending precedence but not report-vs-ending agreement on these locked paths. Suggested direction: derive the t34 narrative (and/or preserve a display-only choice record) from `precCaminho`/ending family and explicit locked-path decisions instead of defaulting to free elections; suppress the state-of-exception warning once a positive settlement/locked path supersedes it (or surface it as historical, not current). Evidence: `gc-part4-prec-audit.ts`, `gc-part4-prec-natural.ts`, `logs/prec-audit.log`, `logs/prec-natural.log`.

#### [Low — L2] Alternative-event natural firing gaps

- `alt_causa_do_rei` fired **0/300** random runs; `scripts/qa/coverage.ts:316-347` also finds no natural seed in 1,200 searched seeds and falls back to a **synthetic** state for coverage (printed as `seed=0 turn=15`). Trigger is `monarquicos ≥ 52 && autoridade < 50`; in 300 runs `monarquicos` never approaches 52 while average final `autoridade` is 79.3. Logic is functional (synthetic trigger and all 3 choices valid), but the event is effectively unreachable by random/typical play after the H1 recalibration. Flagged as coverage/tuning gap (D14 reachability), not a crash.
- `prec_restauracao` fires only 2/300; two of its choices (`restauracao`, `republica_legal`) never occur in random play. `automated coverage` scenes 90/91, choices 269/274.
- Acknowledged as watch/tune in CONTEXT/balance notes; still unresolved.

---

## 3. UI / playthrough regression (independent browser runs)

| Check | Result / evidence |
|---|---|
| Full natural 35-turn PT UI run from start (`gc-part4-ui-natural.mjs`, 1440×900, reduced motion) | **PASS**: 35 turns, 84 scenes visited (81 scripted + 3 alt events `alt_colonos_levantados`, `prec_restauracao`, `prec_ordem_conservadora`), 630 clicks, 52.7 s; ending renders **«O Presidente-Soldado»** (Fim · Livro VI · 1976, 3 paragraphs, 6 seeds, private epilogue, successor Marcelo Caetano, 84 history entries, 1 h1, footer 1961–1976); 0 console errors, 0 overflow, 0 clipped buttons, 0 broken images; turn labels "Fechar o Livro V e abrir o Livro VI →" at 29 and "Fechar o Livro VI →" at 34; PREC briefing/council/report rendered (`p4` natural report JSON). |
| Guided flow first turns in UI | **PASS** (see §2.3): prologue → guided scene → briefing 0 (guided note + «Seguir a História →») → guided council (7 read-only decisions, no buttons/options) → report → briefing 1 → report; 0 console errors, 0 overflow; focus stays on meaningful controls/H2, never body; guided pill «Modo guiado». |
| All 7 ending families render PT | **PASS**: `punho` «O Punho Fechado» (Fim · 1974, 4 seeds), `junta` «A Junta Militar» (5 seeds), `democracia1976` «A República dos Cravos» (3 paragraphs, 7 seeds), `republica-popular` «A República Popular» (5), `ordem-conservadora` «A Ordem Restaurada» (5), `guerra-civil` «O País Dividido» (5), `presidencialismo-spinolista` «O Presidente-Soldado» (5); each 1 h1, successor card, 0 overflow, branded title. |
| Mobile 390×844 @132% | **PASS 0 document overflow** across: start, credits modal, PREC briefing 31, WarRoom t0, guided council, PREC council 31, PREC epilogue (`p4-m-01..07` screenshots). Measured `innerWidth=390`, `documentElement.scrollWidth=390`, `body.scrollWidth=390` on every screen; compact topbar height 224–231 px, office block right 377. Topbar action strip intentionally scrolls horizontally (`overflow-x:auto`), so a button can sit off the right edge at rest (Definições/Ajuda; visible partial «DEFINIÇÕ…» in screenshots) but all controls remain reachable by swipe/Tab and no page overflow occurs. |
| Text scale 200% | **PASS**: settings ladder 90/100/115/132/150/175/200%, A+ disabled at 200%, A− disabled at 90%, 100% reset works; WarRoom at 200% (1440×900) has 20 options, 0 clipped options, 0 offscreen buttons, scrollWidth 1440, topbar static, option heights 137 px; `p4-10-warroom-200pct.png`. |
| Modal focus restore | **PASS**: Help, Settings, Archive (keyboard Enter + Escape), Credits — single `[role="dialog"]`, focus starts inside, 80–120 Tab presses never escape dialog, Escape closes and focus returns to trigger. |
| EN spot checks | **PASS with residual EN tail**: EN start clean; EN credits workTitle/45 links; **EN prologue outcome now English** (no `en-note`, interlude + outcome translated, docTitle EN); EN WarRoom request labels/prices English (225 thousand / 115 thousand, no stale 150 amounts), budget rows and Angola labels English; EN report t30/t31 labels English (What happened, National indicators, Economy…Internal order, Echoes in the press; no PT war/Treasury labels), narrative PT with visible EN notice. Residual PT in EN: WarRoom contingente block («Contingente a enviar este trimestre… Tropas em Angola: 5 mil → 5 mil. Cada mil homens custa 25 milhares de contos…»), PREC council eyebrow mixes «Council of the Revolution · Livro VI · O 11 de Março» (`PrecCouncil.tsx:59` uses `info.chapter` raw). Known G4 tail; no missing fallback on reports/briefings because EN notice shown. |
| Archive 82 + credits/licence links | **PASS**: tabs 31 People + 26 Institutions & terms + 25 Timeline & places = **82 unique entries**; Salazar photo loaded (`naturalWidth 579`) with Wikimedia source link; place «O Estado Novo» figure loaded (`naturalWidth 960`) with credit «Lisboa — Praça do Comércio e Baixa · Fotografia: Deensel · CC BY 2.0 · vista actual», source + licence (`creativecommons.org/licenses/by/2.0/`) links + change note «redimensionada»; Credits 18 portraits / 5 places / 45 external links; notices fetch 200. |
| Theatre spot check | **PASS**: Mar Verde hidden P1 renders «Mar Verde — a noite de Conacri», no outcome block on P1 (`hasOutcomeOnP1:false`, T9 fixed), skip moves focus to verification H2, 0 overflow, branded doc title. |
| No console errors | **0** in all UI runs (`ui-core`, `ui-natural`, `ui-regression`). |

### Residual Low UX/a11y observations

- **Help U7 partial:** Help modal is reachable from the start screen (6 KB? 1,933 chars), covers meters, Angola stats, text types, portraits, language, credits, but does **not** explain historical sentiments, private Saúde/Casa/Relações, or Teatro de Operações funding/exposure/secret funds (grep/playtest of modal text: no Sentimentos/Saúde/Casa/Relações). Sentiment blurbs remain hover-only `title` attributes on `.sentiment-row` (`Screens.tsx:325`), not visible/focusable text. Start Help button exists and focus restoration works.
- **Option cost chip duplicated visually:** `WarRoom.tsx:236-253` computes `duplicatedCost` for labels already containing the amount and sets `aria-hidden` on the chip (accessible name fixed), but the chip is still visibly rendered: EN option shows «Grant the 225 thousand contos  225 THOUSAND CONTOS», PT shows label + «225 milhares de contos». Cosmetic only; accessible name has cost once.
- **Mobile topbar:** horizontally scrollable action strip is a deliberate compact-header trade-off; at 390 px «Definições»/«Ajuda» may be partially off-screen until scrolled. No page overflow.

---

## 4. Verdict on core closure / what remains

### Gate/area status

| Gate/area | Status | Evidence / note |
|---|---|---|
| Brand D19 | **Closed with residual Low** | Product UI/README/Tauri/package/index clean PT+EN; bundled notices header, divider.svg, stale proof shots & one README screenshot line remain Low artifacts. |
| G2 balance targets | **Closed** | 7 families 5.0–23.7% (≥5%, ≤35%); turn-34 override 36.2% (<40%); 42/300 negative runs / 489 turns; 0 invariants; request options 217/217; all 15 democracy runs positive-gate. `democracia1976` 5.0% all runs / 6.6% PREC (below old 8–10% PREC aspiration; CONTEXT notes ~5.6% ceiling). |
| G2 PREC coherence / narrative | **Residual Medium (M1)** | Endings/precedence/autogestão+25 Nov/lei_marcial/inheritance/positive gate work, but final report text contradicts ending on 77/300 runs (all 44 popular, 22/29 civil war, 11/70 conservative) and `lei_marcial`+positive settlement carries contradictory state-of-exception warning. |
| Guided mode | **Closed** | Full 35-turn engine run → `democracia1976`, 0 alt, valid orders, reserves 2,759, all launched theatre ops historico; UI guided first turns + council pass. |
| Costs/labels PT/EN | **Closed** | 75/75 requests, 217/217 options, 0 cost/label/letter mismatches; no stale amounts; EN 225 thousand vs PT 225 milhares. |
| UI/a11y/mobile/EN spot checks | **Closed with residual Low** | 0 console errors/overflow across natural, guided, endings, mobile, 200%, modals; residual Help U7 partial, EN tail (contingente/PREC eyebrow), visual duplicate cost chip, mobile topbar scroll strip. |
| Proof/evidence hygiene | **Residual Low** | summary.json claims final 310-shot new-brand run but committed proof PNGs are largely older old-brand screenshots; proof not independently re-run in this audit (own UI checks cover). |

### Remaining High/Medium bugs

- **High:** none found.
- **Medium:** **M1** — PREC final-report narrative/decisions vs ending contradiction on locked `republica-popular` (44/44), `guerra-civil` (22/29), `ordem-conservadora` (11/70) paths (77/300 random runs), plus `lei_marcial` + positive settlement final-report warning contradiction. Exact repro seeds 5, 6, 18, 38, 4 and natural probes in §2.4; source `src/content/era1974/reports.ts:135` + `src/content/era1974/endings.ts:213-239`.

### Can the core Lisbon seat (1961–76) be considered closed for GitHub release?

**Yes functionally, with M1 documented/fixed first if “closed” means release-grade PREC text coherence.** There is no blocking defect in playthrough progression, guided mode, balance targets, save/persistence, focus/keyboard/modals, mobile overflow, 200% text scale, pricing/labels or ending rendering. For the public GitHub web demo (D20 minimal legal hygiene, RC 0.2.0), the game is playable start-to-epilogue and the core closure claim holds in every non-narrative dimension I tested. The one caveat is **M1**, a player-visible Medium text-coherence bug in PREC final reports affecting all `republica-popular` endings and many `guerra-civil`/`ordem-conservadora` endings; I would schedule this small localized fix before presenting PREC as fully closed, but it does not hard-block the GitHub release.

### Explicit remaining non-blocking gaps

- **EN tail (G4):** theatre scene scripts / profile names-notes / cover labels remain PT; WarRoom contingente block and PREC council chapter eyebrow PT; private stats/bond notes/some chrome fallback; `en.ts` unsplit; full EN natural run/LQA not done.
- **Alt-event natural triggers:** `alt_causa_do_rei` 0/300 (0/1,200 searched); `prec_restauracao` 2/300 with 2 choices unseen; tuning needed.
- **Manual accessibility / desktop:** no real screen-reader pass (NVDA/Orca/VoiceOver), no visible-window Tauri smoke, no Windows/macOS runners/signing; audio listening pass not done.
- **D20 deferred legal:** no root LICENSE/EULA, publisher entity/website/contact placeholders, counsel checks for CC BY-SA/PD URLs and `spinola.jpg` RTP-origin question, age ratings/store legal deferred by CEO decision until commercial/Steam release.
- **Seats/eras (D17/D18, post-v1.0):** Governor, Officer, Liberation movement incl. rebel officer; earlier eras 1936–45 / 1910–26+1908 and later PREC-era expansions not started.
- **Other known Low debt carried or observed:** T8 `excepcional` extreme-fit on Tridente/Águia/Nó Górdio, T12/L3 dead flags (not re-scanned here), L5 transient beat/order reveal reset on reload, Help U7 partial, mobile topbar scroll strip, visual duplicate option cost chip, old-brand artifacts (notices header, divider.svg, AGENTS.md, stale proof screenshots, README 01 screenshot note).

---

## 5. Reproduction notes

Snapshot `/tmp/opencode/gc-gt-part4` (`git archive 830646b` + symlinked `node_modules`), preview `http://127.0.0.1:4186/` (private port; 4173/4174 untouched). Logs/shots/saves: `/tmp/opencode/qa-p4/{logs,shots,saves}/`.

New scripts (kept in snapshot and copied to main repo `scripts/qa/gc-part4-*`):
`gc-part4-make-saves.ts`, `gc-part4-make-extra.ts`, `gc-part4-engine.ts` (guided 35-turn, 300-run metrics/crisis, PREC gate/probes, inheritance, locked path, PT/EN costs), `gc-part4-prec-natural.ts` (autogestão+25Nov / lei_marcial real t33→t34 flows), `gc-part4-prec-audit.ts` (300-run final report vs ending audit), `gc-part4-cost-letters.ts` (amounts in letters vs option costs), `gc-part4-ui-core.mjs` (brand, modals/focus, text scale ladder, archive 82, credits/notices, EN start/prologue/warroom/reports, 200% scale), `gc-part4-ui-natural.mjs` (35-turn natural UI run), `gc-part4-ui-regression.mjs` (7 endings, guided UI flow, mobile 390×844@132%, archive keyboard focus, theatre spot check).

Key logs: `logs/ui-core.json`, `logs/ui-regression.json`, `logs/ui-natural-report.json`, `logs/engine-probe.log` (`ENGINE_PROBE_FAILURES 0`), `logs/prec-audit.log`, `logs/prec-natural.log`, `logs/prec-analysis.log`, `logs/playthrough.log`, `logs/trajectory.log`, `logs/strategy-grid.log`, `logs/reach-endings.log`, `logs/coverage.log`, `logs/make-saves.log`.
