# Exhaustive Hypothesis Tester Report — 1961 · O Ano Horrível (Livros I–VI)

Date: 2026-12-17
Audited snapshot: **`2f2e90f`** (`git archive` at `/tmp/opencode/gc-hyp-2f2e90f`, symlinked `node_modules`, built there, preview on **`http://127.0.0.1:4182/`**; ports 4180/4181 left to earlier QA snapshots).
Role: independent Exhaustive Hypothesis Tester (QA Explorer). No product code, existing tests/docs or existing scripts edited; no commits/pushes by this role. New files only: this report and `scripts/qa/hyp-*.ts|mjs`. All numbers below are measured on `2f2e90f` unless explicitly marked as prior QA context.

> **Scope note.** The shared working tree was dirty and ahead of `2f2e90f`; none of its edits were used for numbers. Browser checks used Chromium (`chromium-1248`, headless `--no-sandbox`) at 1440×900, PT. Tauri desktop shell, real screen readers, audio listening and non-Chromium browsers were not tested.

---

## 1. Method, coverage and commands

### 1.1 Snapshot and baseline

- `git archive 2f2e90f | tar -x -C /tmp/opencode/gc-hyp-2f2e90f`; `ln -s /home/andresantos/Work/guerra-colonial/node_modules /tmp/opencode/gc-hyp-2f2e90f/node_modules`.
- `npm test` → **77/77 tests in 15 suites passed** (`/tmp/opencode/hyp-logs/baseline-test.log`).
- `npm run build` → green (`index-aGvNCSeR.js` 1,173.81 kB, CSS 57.39 kB; chunk-size warning only) (`/tmp/opencode/hyp-logs/baseline-build.log`).
- `vite preview --host 127.0.0.1 --port 4182 --strictPort`; HTTP 200 verified before UI runs.
- Logs: `/tmp/opencode/hyp-logs/`; screenshots: `/tmp/opencode/hyp-shots/` (25 PNGs); injected saves: `/tmp/opencode/hyp-saves/`.

### 1.2 New scripts (copied to `scripts/qa/hyp-*`)

| Script | What it does |
|---|---|
| `hyp-lib.ts` | Shared deterministic trace runner, PREC-from-state runner, natural `legacyStartState` (explicitly supplies reform-mandate request answers so arrivals really are `abril`/`acordo`/`democracia`), profile maps. |
| `hyp-static.ts` | Static flag/data scan: writers, readers, dead flags, multi-writer flags, same-turn exact duplicates, PREC same-period lever overlaps, decision inventory. |
| `hyp-prec-pairs.ts` | **Exhaustive 81 turn-34 pairs** (constituição scene×request × eleições/presidência scene×request) in 6 contexts (`abril`/`acordo`/`democracia` arrival + 25 Nov `nove`/`negociar`/`radicais`), flag/ending/report conflict classifiers. |
| `hyp-prec-matrix.ts` | Exhaustive 81 combos for each PREC period t30–t34; exhaustive pairs of periods t30+t31 and t32+t33 (6,561 each, 3^8); 3,000-run PREC Monte Carlo (ending distribution, last-period override, alt events); arrival × randomized PREC distribution (400 each). |
| `hyp-prec-alt.ts` | Searches 12 natural pre-t34 states (each PREC alt-event choice), runs 81 t34 combos in each context, reports ending/report conflicts. |
| `hyp-prec-alt-clean.ts` | Clean targeted natural probes for alt-event causality: `poder_popular`, `unidade_nacional`, `autogestao` (+`precNoveVitoria`), `lei_marcial`, `coroaAceita` + revision/compromise; finds clean pre-t34 contexts by deterministic random search from real s30. |
| `hyp-legacy.ts` | Legacy duplicate scene×request matrices (t8/t14/t17/t27/t28); 16 extreme strategy runs (reform/hardline × passive/modest/max-exhaust/no-troops × refuse/grant); natural reachability of all 7 endings + 3 arrivals; 1,000-run random invariant/coverage sweep. |
| `hyp-theatre.ts` | All 105 theatre plans (Tridente 27, Mar Verde 24, Águia 27, Nó Górdio 27) at reference context + context grid reachability; funding dominance comparisons; real engine probes for Mar Verde hidden/excepcional/historical, Tridente sucesso, Nó Górdio sucesso/histórico. |
| `hyp-probes.ts` | Mar Verde real `falha` report run; `alt_colonos_levantados: ceder`/`autonomiaSuspensa`; successor/arrival probes (Nogueira advice, Deslandes 1968 → democracia 1974); unreachable PREC branch; request/income/secretFunds numbers; epilogue seed probe. |
| `hyp-make-saves.ts` | Generates valid saves for all 7 endings, 5 report-29 transitions, and critical contradiction report/epilogue/scene states. |
| `hyp-ui.mjs` | Playwright verification of all 7 endings, 3 arrivals (+ punho/junta dark transitions), critical report→epilogue contradictions, Mar Verde/Nó Górdio reports, postponed-elections scene 32. |
| `hyp-ui-blocks.mjs` | Injects an epilogue save with a new ending id (`tutela-militar`) to verify how the UI/persistence blocks unregistered new endings. |

### 1.3 Commands run (from snapshot root unless noted)

```bash
npm test
npm run build
npx vite-node scripts/qa/hyp-static.ts
npx vite-node scripts/qa/hyp-prec-pairs.ts
npx vite-node scripts/qa/hyp-prec-matrix.ts
npx vite-node scripts/qa/hyp-prec-alt.ts
npx vite-node scripts/qa/hyp-prec-alt-clean.ts
npx vite-node scripts/qa/hyp-legacy.ts
npx vite-node scripts/qa/hyp-theatre.ts
npx vite-node scripts/qa/hyp-probes.ts
npx vite-node scripts/qa/hyp-make-saves.ts
QA_URL=http://127.0.0.1:4182/ node scripts/qa/hyp-ui.mjs
QA_URL=http://127.0.0.1:4182/ node scripts/qa/hyp-ui-blocks.mjs
npx vite-node scripts/qa/playthrough.ts 300          # cross-check existing harness
npx vite-node scripts/qa/reach-endings.ts            # cross-check existing harness
```

> **Methodology correction made before writing:** an initial ordering bug in `hyp-prec-pairs.ts` accidentally overwrote scene choices with moderate defaults. It was fixed (specific picks now spread last), `hyp-prec-alt.ts` was checked for the same class of bug, and every t34 number in this report is from the corrected reruns (`prec-pairs.log`, `prec-alt.log`). The earlier output is not used.

---

## 2. Verified behaviour on `2f2e90f`

| Area | Result | Evidence |
|---|---|---|
| Baseline suite/build | PASS | 77/77 tests in 15 suites, build green. |
| 7 final endings in UI (PT) | **PASS render** | `ui-ending_*.png`; titles: O Punho Fechado, A Junta Militar, A República dos Cravos, O Presidente-Soldado, A Ordem Restaurada, A República Popular, O País Dividido; 4–5 seeds each, successor card, 0 overflow, 0 console errors, single h1. PREC headings/footer correctly say 1976/Livro VI. |
| 3 arrivals + dark 1974 transitions in UI | **PASS** | `report29_abril/acordo/democracia` → briefing `abril — setembro de 1974`, 6 PREC sentiment rows, 0 legacy war/private cards; `report29_punho/junta` → epilogue directly; CTA labels `Fechar o Livro V e abrir o Livro VI →` / `Fechar o Livro V →`; first click not ignored (`firstIgnored=false`). |
| Engine reachability of all 7 endings/3 arrivals (no state injection) | **PASS** | `hyp-legacy.ts`: all 5 PREC endings + `punho`/`junta` naturally reached; arrivals `abril`/`acordo`/`democracia` all naturally reached; all five 1961–74 outcomes continue/epilogue correctly. |
| 1,000 random full runs | **PASS invariants/coverage** | 0 invariant failures; 217/217 request options, 274/274 scene choices, 91/91 scenes (81 scripted + 10 alt); every run reaches epilogue; **1,000/1,000 runs have negative reserves at least once**, 29,354 negative-reserve turns total. |
| 300-run cross-check | **PASS invariants** | 0 failing runs; endings `ordem-conservadora 110, presidencialismo 62, punho 41, junta 37, república-popular 26, guerra-civil 21, democracia1976 3`; 300/300 negative reserves (8,829 turns); all 10 alt events fire. |
| 10 alt events | **PASS reachability** | 1,000-run firing: `alt_liga_da_nacao 498`, `alt_igreja_na_rua 723`, `prec_republica_popular 605`, `alt_colonos_levantados 462`, `alt_greve_do_tejo 137`, `prec_restauracao 292`, `prec_ordem_conservadora 262`, `prec_guerra_civil 114`, `alt_frente_democratica 11`, `alt_causa_do_rei 22`. |
| 105 theatre plans | **PASS structure** | Counts: Tridente 27, Mar Verde 24, Águia 27, Nó Górdio 27; all validate at reference context; all five grades are reachable across the context grid for each profile. |
| UI critical contradiction saves | **PASS reproduction** | 0 console errors, 0 overflow; screenshots `ui-tutela-democracy-*`, `ui-dup-const-compromisso-revisao-*`, `ui-autogestao-democracy-*`, `ui-unidade-civilwar-*`, `ui-poderpopular-elections-*`, `ui-marverde-hidden-report`, `ui-nogordio-sucesso-report`, `ui-eleicoes-adiadas-scene32`. |
| Persistence reject of unregistered ending | PASS (blocking behavior) | Injecting epilogue save with `endingId:"tutela-militar"` makes save discarded (`A partida guardada estava danificada e foi descartada`), no Continuar button. |

### 2.1 Natural ending-profile reachability (full engine runs)

| Target | Endpoint | Arrival | Reserves | Successor | Risk | Reform/Hard |
|---|---|---|---|---|---|---|
| democracia1976 via arrival abril/acordo/democracia + moderate PREC | `democracia1976` | `abril`/`acordo`/`democracia` | 9,122 | caetano | 43 | 32–33 / 9 |
| presidencialismo-spinolista | `presidencialismo-spinolista` | democracia | 9,122 | caetano | 43 | 32 / 9 |
| ordem-conservadora | `ordem-conservadora` | democracia | 9,122 | caetano | 43 | 32 / 9 |
| republica-popular | `republica-popular` | democracia | 9,122 | caetano | 46 | 32 / 9 |
| guerra-civil | `guerra-civil` | democracia | 9,122 | caetano | 44 | 32 / 9 |
| legacy punho | `punho` (turn 29) | — | 8,656 | nogueira | 54 | 3 / 23 |
| legacy junta (hardline+purga+reprimir) | `junta` (turn 29) | — | 8,656 | deslandes | 69 | 1 / 25 |

---

## 3. Decision-space and ending-cluster analysis

### 3.1 PREC exhaustive and Monte Carlo results

| Matrix | Runs | Ending distribution | Runs with contradiction | Notes |
|---|---:|---|---:|---|
| Exhaustive t30 (81, others moderate) | 81 | `democracia1976:81` | 71/81 | 36/81 contradict PCP scene×request; 54/81 `reter`/`referendo`; 27/81 `apoiar_spinola` then fixed 11 Março scene |
| Exhaustive t31 (81) | 81 | `democracia1976:81` | 51/81 | 27/81 `adiar_eleicoes`; 18/81 nacionalizar+moderar/travar; 18/81 COPCon forte+limitado/dissolvido |
| Exhaustive t32 (81) | 81 | `democracia1976:81` | 63/81 | 54/81 retornados opposite flags; 27/81 government opposite flags |
| Exhaustive t33 (81) | 81 | `democracia1976:54, republica-popular:27` | 57/81 | 45/81 verão opposite flags; 27/81 report-compromisso vs ending popular from `apoiar_radicais` |
| Exhaustive t34 (81) | 81 | `democracia1976:4, presidencialismo-spinolista:20, republica-popular:12, ordem-conservadora:45` | 68/81 | 72/81 duplicate-lever conflicts when combined with moderate t34 context save; see §5 |
| Exhaustive t30+t31 (3^8 = 6,561) | 6,561 | `democracia1976:6,561` | 6,261/6,561 | Earlier-period choices do not change the moderate-PREC ending |
| Exhaustive t32+t33 (3^8 = 6,561) | 6,561 | `democracia1976:4,374, republica-popular:2,187` | 6,129/6,561 | Only `apoiar_radicais` t33 flips ending under moderate remaining periods |
| 3,000 random full PREC sequences | 3,000 | `ordem-conservadora 1,532; presidencialismo-spinolista 775; republica-popular 344; guerra-civil 299; democracia1976 50` | 2,999/3,000 flagged by at least one detector | **2,213/3,000 (73.8%) change ending at t34 vs start-of-t34 state** |

Last-period override (MC, start-of-t34 ending → final): `republica-popular→ordem 616`, `democracia1976→ordem 503`, `presidencialismo→ordem 369`, `republica-popular→presidencialismo 293`, `democracia1976→presidencialismo 219`, `democracia1976→republica-popular 145`, `presidencialismo→guerra-civil 52`, `republica-popular→democracia1976 7`, `guerra-civil→ordem 4`, `ordem→guerra-civil 3`, `democracia1976→guerra-civil 2`.

Arrival is almost pure flavor for PREC (400 random PREC sequences each): `abril` `{ordem 196, pres 112, rep-pop 47, guerra 39, demo 6}`; `acordo` `{ordem 194, pres 120, rep-pop 46, guerra 36, demo 4}`; `democracia` `{ordem 191, pres 113, guerra 43, rep-pop 46, demo 7}`. This confirms arrival only shifts starting currents by small amounts and adds one epilogue seed; it creates no distinct PREC path.

PREC alt-event firing in 3,000 MC: `prec_republica_popular 2,281`, `prec_ordem_conservadora 1,033`, `prec_restauracao 955`, `prec_guerra_civil 318`; all choices occur. Note that on the reform-arrival + moderate-PREC profile used for the deterministic matrices, `prec_ordem_conservadora` fires at t32/33 in all three arrival variants (`prec-pairs.log`), so the “majority silent” event is not rare on the standard moderate path.

### 3.2 Outcome clusters not represented by the 7 final endings / 3 arrivals / 4 successors

| Reachable cluster (verified) | Current result | Gap |
|---|---|---|
| `precTutelaMilitar=true` (either t34 lever, 983/3,000 MC runs had tutela while ending was non-tutelary) | `democracia1976` when clean (`p34` scene tutela + `req` tutela); report says “democracia de fachada”; if combined with conservative revision/strongman/civil-war flags those override | No tutelary-republic ending; option is ending-inert |
| `precCoroaAceita=true` | `presidencialismo-spinolista` unless `ordem-conservadora`/`guerra-civil` wins; Coroa seed appended to every ending when flag set | No distinct monarchist-restoration ending; Coroa seed leaks into Ordem Restaurada/Guerra Civil/Presidencialismo |
| `precUnidadeNacional=true` + `precMobilizacaoEsquerda` + `precOrdemRestaurada`/`precApoioNorte` | `guerra-civil` even though alt outcome says “evita, por pouco, a guerra civil”; with only `precUnidadeNacional` + `precNoveVitoria` → `democracia1976` | No functioning unity-pact outcome; choice is ignored by spiral condition |
| `precAutogestao=true` + `precNoveVitoria=true` | `democracia1976` even though alt event is “O País Dividido” and outcome says “espiral de violência muito próxima da guerra civil” | `autogestao` ending condition is suppressed by `!noke` |
| `precLeiMarcial=true` | Always `guerra-civil` (81/81 combos in natural context), even with later free elections + compromise constitution | No distinct “military order / suspension of democracy” ending; report/ending contradiction |
| `precReterUltramar=true` / `precReferendoUltramar=true` at t30 | No ending branch; generic PREC endings; t32/t34 reports still narrate complete decolonisation | No retention/referendum crisis path; dead-end choice |
| `precEleicoesAdiadas=true` at t31 | t32 fixed scene and request still narrate the 25 Apr 1975 election with 91.7% turnout and PS victory | No “no election / popular assemblies” branch; fixed scene ignores state |
| Arrival `acordo` / `democracia` | Same PREC ending for same PREC decisions; arrival only +3/+6 republicanos and one seed | No distinct negotiated/democratic-transition PREC path |
| Successor `deslandes` (1968 junta) + 1974 `democracia` arrival | Concrete natural path exists (see M2); 1974 ending still `democracia1976` | Deslandes/Nogueira 1968→1974 paths do not constrain or colour arrival/ending; t27 report still names Caetano |
| War/bankruptcy catastrophe (Angola 8/100/4 with 16.9k surplus OR −180k debt; 1000/1000 random runs negative) | Generic endings unchanged by war/debt except indirect risk-based `junta` flip | No military-collapse / insolvency ending or forced-cuts crisis |
| `alt_colonos_levantados: ceder` | `autonomiaAceite=true` and `autonomiaSuspensa=true` simultaneously; reform score and ending identical to `firme`/`negociar` | Choice promises suspending autonomy, has zero mechanical effect (`autonomiaSuspensa` dead) |
| `alt_frente_democratica: legalizar/dialogar` | Only meters/sentiments, flags dead; same for other legacy alt choice flags | No downstream “democratic front” path; 11/1000 random runs ever trigger it |

### 3.3 Extreme strategy / balance matrix (legacy → PREC)

All rows use the same political continuations; only the answers mode and war plan vary. Key results from `hyp-legacy.ts` (`strategyRows`):

| Strategy | Arrival | Ending | Reserves | Angola C/G/A | Max risk |
|---|---|---|---:|---|---:|
| reform / passive 0 troops no ops / refuse | abril | ordem-conservadora | 16,927 | 8/100/4 | 58 |
| reform / passive 0 troops no ops / grant | democracia | democracia1976 | 13,412 | 8/100/4 | 44 |
| reform / modest historical / refuse | abril | ordem-conservadora | 5,947 | 8/100/4 | 56 |
| reform / modest historical / grant | democracia | democracia1976 | 2,432 | 8/100/13 | 43 |
| reform / max 30k + all ops / refuse | abril | ordem-conservadora | −176,770 | 98/4/50 | 49 |
| reform / max 30k + all ops / grant | democracia | democracia1976 | −180,285 | 98/4/88 | 42 |
| reform / no troops + all available ops / refuse | — (junta at t29) | junta | 14,790 | 8/100/4 | 60 |
| reform / no troops + all available ops / grant | democracia | democracia1976 | 11,275 | 8/100/4 | 47 |
| hardline / passive 0 troops no ops / refuse | — | junta | 16,416 | 8/100/4 | 55 |
| hardline / passive 0 troops no ops / grant | — | punho | 12,901 | 8/100/4 | 48 |
| hardline / modest historical / refuse | — | punho | 5,436 | 8/100/4 | 54 |
| hardline / modest historical / grant | — | punho | 1,921 | 8/100/4 | 47 |
| hardline / max 30k + all ops / refuse | — | punho | −177,281 | 98/4/18 | 51 |
| hardline / max 30k + all ops / grant | — | punho | −180,796 | 98/4/57 | 44 |
| hardline / no troops + all ops / refuse | — | junta | 14,279 | 8/100/4 | 58 |
| hardline / no troops + all ops / grant | — | punho | 10,764 | 8/100/4 | 49 |

Findings:

- Reform-mandate request requirement works as intended: reform scenes + refuse every request at t29 → `abril` (not `democracia`); granting first options (including school/student requests) → `democracia`. This is a real improvement on the H1/GTA finding.
- War and Treasury still do not select outcomes: for the same political answers, passive collapse (Angola 8/100/4, 16.9k reserves), modest historical war, and max-exhaust debt (−180k reserves) land on the same ending family. The only war-driven exception observed is `no-troops/all-available-ops/refuse` hitting risk 60 and flipping reform `finalEleicoes` to `junta`; that still uses the existing junta ending, not a new collapse outcome.
- Bankruptcy: max-exhaust reaches −180k reserves from turn 2 and remains playable; 1,000/1,000 random runs go negative at least once (29,354 negative turns); `Economia` average final is ~1.2–1.3 in random 300 cross-check while ending distribution stays broad.
- Economy/request scale: all 75 request maximums total 3,515 thousand contos vs 18,000 base income over 30 legacy turns (19,680 with IT tax for 14 turns) plus 2,600 starting reserves; cheapest/refuse totals are 0 (many requests have a zero-cost option; 8 requests are binary). The `first` option of each request totals 3,515, i.e. even granting every first option is affordable without troops/ops. `secretFunds` starts 180, +35/turn, clamps 400 and reaches 400 after turn 6; Mar Verde (`reservados`, 143 secret funds) is the only sink.
- Theatre balance (§4.2): public-operation paid `orcamento` funding (170/260/280) never changes the grade at reference context versus free `colonos`/`requisicao`; `colonos` strictly dominates `requisicao` (same cost, +2 score, +4 africanistas & `colonosAgradecidos`, no −3 theatre `apoio`). Paying `orcamento` changes the raw grade only on boundary contexts (126–190 of 3,645 comparisons per profile across the grid, 3.5–5.2%).
- PREC: `ordem-conservadora` 45/81 t34 combos and 1,532/3,000 random PREC sequences; `democracia1976` only 4/81 and 50/3,000 (1.7%), and 11/1,000 full random runs (1.1%) — still the rarest family and mostly fallback. Last-period override 73.8%.

---

## 4. Incoherences, contradictions, dead data and balance findings

Legend: **V** = verified in engine/UI on `2f2e90f`; **S** = static/source verified; **H** = hypothesis/design inference.

### 4.1 HIGH — PREC duplicate decisions and contradictory flags/reports

| ID | Sev | Finding / exact state or repro | Evidence / file refs |
|---|---|---|---|
| H1a | High | **PREC asks three levers twice and silently keeps both answers.** t32 `p32_constituinte` × `req_prec_resultados` share `precGovernoPS`, `precRespeitarEleicoes`, `precPartilhaPoder`; `p32_descolonizacao` × `req_prec_retornados` share `precIntegracaoRetornados`/`precAcolhimentoRetornados`, `precCamposRetornados`, `precRetornadosAbandonados`. t33 `p33_verao_quente` × `req_prec_verao` share `precLegalidadeDemocratica`/`precMobilizacaoEsquerda`. t34 `p34_constituicao` × `req_prec_constituicao` share all 3 constitution flags; `p34_eleicoes_1976` × `req_prec_presidencia` share all 3 form-of-government flags. | V: static scan `hyp-static.ts`; exhaustive `hyp-prec-matrix.ts`: t32 63/81, t33 57/81, t34 68/81 runs with contradiction flags; UI `crit_report34_conflict_compromisso_revisao`. Files: `src/content/era1974/scenes.ts` (t32/t33/t34 scenes), `src/content/era1974/requests.ts` (t32/t33/t34 requests), `src/sim/engine.ts` L716-748 (applies both). |
| H1b | High | **Concrete duplicate contradictions:** (1) `p32_descolonizacao=integrar` + `req_prec_retornados=campos` → `precIntegracaoRetornados=true` **and** `precCamposRetornados=true`; report t32 prints integration paragraph; `getPrecEnding` appends both integration and campos seeds. (2) `p34_constituicao=constituicao_compromisso` + `req_prec_constituicao=revisao` → `precConstituicaoCompromisso=true` and `precConstituicaoConservadora=true`; report t34 says “texto de compromisso”; ending **`ordem-conservadora`**. (3) reverse `constituicao_revolucionaria` + `revisao` → report says revolutionary constitution, ending ordem-conservadora. (4) `p34_eleicoes_1976=eleicoes_1976` + `req_prec_presidencia=tutela` → both `precEleicoes1976` and `precTutelaMilitar`; ending `democracia1976`. | V: `hyp-prec-pairs.ts` 9×9 grid §5; UI report/ending screenshots `ui-dup-const-compromisso-revisao-report.png`, `ui-dup-const-compromisso-revisao-epilogue.png`; `getPrecEnding` seeds in `src/content/era1974/endings.ts` L153-163. |
| H1c | High | **Exhaustive t34 base matrix (81 pairs):** 72/81 combinations have at least one contradictory scene-vs-request duplicate lever; 75/81 flagged as report/ending conflicting; only 9/81 have both levers agreeing (2 D, 2 P, 2 R, 3 O). Endings: `ordem-conservadora 45`, `presidencialismo-spinolista 20`, `republica-popular 12`, `democracia1976 4`. Same distribution across `abril`/`acordo`/`democracia` arrivals and 25 Nov `nove_vitoria`/`negociar`; `apoiar_radicais` yields `republica-popular 16, presidencialismo 20, ordem 45`, 0 D, 76/81 conflict. | V: `hyp-prec-pairs.ts`; files `endings.ts` L118-150 (order: spiral → conservative → strongman → people's → default), `reports.ts` L118-136 (report priority compromise → revolutionary → conservative; elections → tutela → strongman). |
| H1d | High | **Legacy (1961–74) has the same duplicate decision defect at five turns:** t8 `t8_resolucao_183` × `req_nogueira_183`; t14 `t14_udi` × `req_nogueira_udi`; t17 `t17_226` × `req_nogueira_226`; t27 `t27_senghor` × `req_senghor_1972`; t28 `t28_cerco` × `req_mendes_1973`. Opposite answers set both flags and both `reformScore`/`hardScore` count one point each (e.g. t27 `negociar` + request `recusar` → `negociacao1972=true` and `recusaSenghor=true`; `canNegotiate` true while `recusaSenghor` hardline point also applies). | V: `hyp-legacy.ts` `dupResults`; 2 contradictory combos per 3×3 turn (t8/t14/t17/t27); t28 2 combos verified both directions. Files: `src/content/era1961/scenes.ts` L1342-1392, 1695-1735, 1836-1885, 2346-2392, 2394-2437; `requests.ts` L1453-1484, 2259-2290, 2407-2423, 2787-2800, 2821-2832; scores in `endings.ts` L34-121. |
| H1e | High | **`precTutelaMilitar` has no ending mapping.** Clean pair scene `tutela_militar` + request `tutela` gives `precTutelaMilitar=true`, report t34 explicitly: “As eleições realizaram-se, mas o Conselho da Revolução mantém poderes de veto e tutela… A democracia nasce de fachada”; ending is **`democracia1976` (A República dos Cravos)**. In 3,000 MC runs, 983 had a tutela flag with a non-tutelary ending. | V: `hyp-prec-pairs.ts` (3/81 clean tutela→D); UI `crit_report34_tutela` → `crit_epilogue_tutela` (report contains tutela/fachada; epilogue A República dos Cravos); file `src/content/era1974/endings.ts` L97-150 never reads `precTutelaMilitar` (only `reports.ts` L131). |
| H1f | High | **PREC alt-event outcomes are overridden or ignored by fixed precedence:** (1) `prec_guerra_civil` + `unidade_nacional` (outcome: “evita, por pouco, a guerra civil”) with `precOrdemRestaurada && precMobilizacaoEsquerda` → **`guerra-civil`**; report t34 says compromise constitution + free 1976 elections; (2) `autogestao` with `precNoveVitoria=true` → **`democracia1976`** despite outcome “espiral de violência muito próxima da guerra civil”; (3) `lei_marcial` → **`guerra-civil` 81/81** in found context, 65/81 report/ending conflicts, even with compromise+elections; (4) `poder_popular` + compromise+elections → **`republica-popular`**, report says 1976 free elections, PS won, Eanes elected; epilogue says elections subordinated/postponed; (5) `precCoroaAceita` + conservative revision → **`ordem-conservadora`** while epilogue seeds include “A Coroa voltou a sentar-se no Palácio…” plus “A democracia de 1976 não nasceu do nada”; `precCoroaAceita` + compromise+elections → `presidencialismo-spinolista` while report says 1976 elections/elected government took office. | V: clean natural probes `hyp-prec-alt-clean.ts` (contexts found from real s30: cleanNoke seed 1499, cleanUnidade seed 70, coroa seed 88; `poder_popular` targeted run); UI `crit_report34_unidade`, `crit_report34_autogestao`, `crit_report34_poder_popular` → epilogues O País Dividido / A República dos Cravos / A República Popular; `hyp-prec-alt.ts` 81-combo context summaries. Files: `src/content/era1974/endings.ts` L105-150, `L153-163`; `altEvents.ts` L256-288; `reports.ts` L128-136. |
| H1g | High | **Unreachable PREC ending branch:** `precRepressaoNorte === true && precProtecaoIgreja === true && catolicos >=58 && !noke` (`endings.ts` L121) cannot occur in natural play because both flags are only written by the single request `req_prec_norte` in mutually exclusive options (`proteger_igreja` vs `reprimir_norte`, requests.ts L441/L475). | S/V: `hyp-probes.ts` PROBE 4; writer scan shows no other setters. |

### 4.2 HIGH — Fixed PREC scenes/reports contradict earlier PREC choices

| ID | Sev | Finding / exact state or repro | Evidence / file refs |
|---|---|---|---|
| H2a | High | **Postponed elections are contradicted by fixed t32/t34 scenes.** Choosing `p31_pacto_eleicoes=adiar_eleicoes` sets `precEleicoesAdiadas=true` (outcome: elections postponed, popular assemblies). At t32 the fixed scene `p32_constituinte` still narrates: “A 25 de Abril de 1975, 91,7% dos eleitores portugueses vão às urnas… O PS é o partido mais votado…” and request `req_prec_resultados` asks how to govern given “O PS venceu a Constituinte com 37,9%”. At t34 fixed scenes assume the 1976 election happened. | V: `crit_scene32_eleicoes_adiadas` UI save: flag true, scene title “A Assembleia Constituinte” displays 91,7%/PS (`ui-eleicoes-adiadas-scene32.png`); `hyp-prec-matrix.ts` 27/81 t31 combos; 1,008/3,000 MC runs flagged. Files: `src/content/era1974/scenes.ts` L250-259 vs L271, L584; `requests.ts` L239-247. |
| H2b | High | **`precReterUltramar`/`precReferendoUltramar` have no ending effect and are contradicted by fixed reports.** t30 `req_prec_descolonizacao=reter` says “as províncias ficam retidas… A guerra continua em três frentes”; t32 report still says “Moçambique, Cabo Verde e São Tomé e Príncipe são independentes; Angola prepara-se para Novembro…” and t34 says “Angola independente… A descolonização terminou”. No PREC ending reads either flag. | V: `hyp-prec-matrix.ts` t30 54/81 combos flagged; 2,002/3,000 MC runs; static scan; files `src/content/era1974/reports.ts` L20-24, L86, L138; `requests.ts` L106-124; `endings.ts` never reads flags. |
| H2c | High | **`apoiar_spinola` at t30 is overridden by fixed t31 narration.** `p30_majoria_silencio=apoiar_spinola` sets `precSpinolaForte` (“Spínola mantém-se em Belém com poderes reforçados”); t31 fixed scene `p31_onze_marco` says “Spínola foge para Espanha num avião”; report t30 says he stayed. Engine ending gives `presidencialismo-spinolista` unless conservative/civil war, so the contradiction is only narrative, but visible in the main scene. | V: `hyp-prec-matrix.ts` 27/81 t30 combos; 1,046/3,000 MC runs flagged; file `src/content/era1974/scenes.ts` L145 vs L102-110; `reports.ts` L27-31. |
| H2d | High | **Same-period scene×request conceptual contradictions at t30/t31/t33:** (a) t30 `p30_junta=governo_amplo` + `req_prec_pcp=excluir` → scene outcome says Government includes PCP; report t30 says “tomou posse sem o PCP” (report reads only `precPcp*`, ignores `prec30governo`, which is dead). 36/81 t30 combos mismatch. (b) t31 `p31_onze_marco=nacionalizar` + `req_prec_economia=travar` (or `moderar`) → report paragraph 1 says bank/savers nationalised + Council of Revolution, paragraph 4 says nationalisations/land reform suspended; `militarizar_11_marco` + `req_prec_seguranca=limitar/dissolver` gives `precCopconForte` and `precCopconLimitado/Dissolvido` together. (c) t33 `p33_verao_quente=defender_legalidade` + `req_prec_verao=mobilizar` sets both `precLegalidadeDemocratica` and `precMobilizacaoEsquerda`; `mobilizar_esquerda` + request `legalidade` also both. | V: `hyp-prec-matrix.ts` t30 71/81, t31 51/81, t33 57/81 contradiction runs; files `scenes.ts` L38-70, L163-193, L414-446; `requests.ts` L31-74, L144-173, L374-417; `reports.ts` L12-17, L34-64, L90-98. |

### 4.3 HIGH — Theatre of Operations narrative contradictions on `2f2e90f`

| ID | Sev | Finding / exact state or repro | Evidence / file refs |
|---|---|---|---|
| H3a | High | **Mar Verde hidden “sucesso” branch contradicts itself at every layer.** Plan `reservados / calvao / reforcada / negacao` at t25: score 74, grade `sucesso`, risk 39, **exposed=false**. Report narrative (actual engine/UI) contains both: “Os 26 prisioneiros são libertados… **A operação é exposta e condenada.** **A cobertura aguentou-se; não há crédito público nem condenação imediata.**” Phase-1 progress and eco scene/phase-2 progress still narrate exposure/Resolução 290/OAU; legacy epilogue seed always says OUA/ONU condemned Portugal; no exposure warning or −1,2 Internacional applied. | V: `hyp-theatre.ts` MAR VERDE ENGINE PROBES; UI `crit_report25_marverde_hidden` narrative has both phrases and warnings contain only unrelated warnings (`ui-marverde-hidden-report.png`); files `src/content/era1961/theatre/marVerde.ts` L72, L87, L104-146 (outcome sucesso hardcodes exposed), L206 (eco blocks); `src/sim/engine.ts` L440-446. |
| H3b | High | **Mar Verde `excepcional` contradicts its own warning and seed.** Plan `estrangeiro / calvao / reforcada / negacao`: grade `excepcional`, risk 52, exposed=true. Outcome/phase-1 says “Touré é deposto… junta guineense pede negociações”; engine warning (L454) says “Mar Verde libertou 26 prisioneiros, mas **Sékou Touré sobreviveu** e Cabral não estava em Conacri…”; legacy epilogue seed says “deixou Touré no poder”; fleet/UNSC/OAU crisis text is partially generic. | V: `hyp-theatre.ts` probe (actual engine report warning); files `src/sim/engine.ts` L453-455; `src/content/era1961/theatre/marVerde.ts` L136-146, L68-89; `src/content/era1961/endings.ts` L256. |
| H3c | High | **Mar Verde `falha` emits two contradictory warnings in the same report.** Engine run with low-fit/terrain context (score −4.8, grade `falha`, risk 99, exposed=true): warnings include both “Mar Verde libertou 26 prisioneiros, mas Sékou Touré sobreviveu…” and “Operação Mar Verde falhou: … **Os 26 prisioneiros não são libertados**…”. | V: `hyp-probes.ts` PROBE 1; files `src/sim/engine.ts` L453-458; `marVerde.ts` L93-102. |
| H3d | High | **Nó Górdio `sucesso`/`excepcional` warnings contradict outcome and phase progress.** Plan `orcamento / kaulza / reforcada`: grade `sucesso`; outcome: “O cerco fechou-se sobre **bases ocupadas** e a FRELIMO sofreu perdas sérias…”; engine warning always appended for any non-`falha`: “Nó Górdio tomou os objectivos, mas as **bases da FRELIMO estavam abandonadas**: a população saiu e a guerrilha desloca-se para Tete.” Excepcional outcome says direction caught/Tete delayed, same warning says bases abandoned/FRELIMO shifts to Tete. | V: `hyp-theatre.ts` Nó Górdio probe; UI `crit_report25_nogordio_sucesso`: narrative has “bases ocupadas”, warning list has “estavam abandonadas” (`ui-nogordio-sucesso-report.png`); files `src/sim/engine.ts` L459-461; `src/content/era1961/theatre/noGordio.ts` L102-124, L56-59, L71-74. |
| H3e | Medium | **Tridente phase-2 warning ignores grade.** Engine always pushes at phase 2: “A retirada da maior parte das forças de Tridente deixou as ilhas de Como outra vez expostas ao regresso do PAIGC.” For `excepcional`, phase-2 progress says “Cachil e uma rede de postos mantiveram o sul sob controlo; **o PAIGC não reocupou as ilhas**”; for `sucesso`, “Cachil segurou as ilhas; o PAIGC voltou apenas a zonas periféricas.” For `sucesso` plan probed, warning and phase-2 progress coexist in report/briefing. | V: `hyp-theatre.ts` Tridente sucesso probe (actual report warning); static for excepcional; files `src/sim/engine.ts` L386-388; `src/content/era1961/theatre/tridente.ts` L68-80. |
| H3f | Medium | **Exposure is deterministic, not probabilistic; public ops show impossible risk.** `isOperationExposed`: public → false; secret historical plan → always true; secret other → only `risk >= 50` or grade `falha`. No plan at reference context is hidden-except-by-failure; Mar Verde 22/24 exposed, 2/24 hidden. Tridente/Águia/Nó Górdio always show “Risco de exposição: Baixo” in plan panel. (Matches prior T5.) | S: `src/sim/theatre.ts` L215-244; `hyp-theatre.ts` 105-plan grid. |

### 4.4 MEDIUM/HIGH — Legacy 1961–74, successors and epilogues

| ID | Sev | Finding / exact state or repro | Evidence / file refs |
|---|---|---|---|
| H4a | High | **`alt_colonos_levantados: ceder` is a paper tiger.** Outcome says “A autonomia fica suspensa… A palavra dada em Lisboa fica em farrapos”; engine probe with choice `ceder` gives `autonomiaAceite=true` **and** `autonomiaSuspensa=true`; reform=40, hard=5, arrival=democracia, ending=democracia1976 — identical to `firme` and `negociar`; `autonomiaSuspensa` is never read (dead flag). | V: `hyp-probes.ts` PROBE 2; files `src/content/era1961/altEvents.ts` L273-282; `src/content/era1961/endings.ts` L40 (still counts `autonomiaAceite` +2). |
| H4b | High | **Final PREC epilogues drop 1961–74 legacy extras and keep contradictory extras.** `getEnding(precEnding)` delegates to `getPrecEnding`, which never reads `marVerdeFeito`, `noGordioFeito`, `maroscaFeita/Exposta`, `planoSenghorAceite`, `sucessor1968`; those extras exist only in the legacy `getEnding` branch (L252-258), which is never shown as a final epilogue for runs entering PREC. Conversely `getPrecEnding` appends `precChegada`, `precPcpNoGoverno`, `precIntegracaoRetornados`, `precCamposRetornados`, `precCoroaAceita` seeds regardless of ending family, producing e.g. Ordem Restaurada with Coroa + “democracia de 1976 não nasceu do nada” + retornados/PCP seeds. | V: `hyp-probes.ts` PROBE 6; UI ending saves `ending_ordem_conservadora` seeds list (ui.log); files `src/content/era1961/endings.ts` L163-259; `src/content/era1974/endings.ts` L153-163. |
| H4c | Medium | **Successor 1968 and 1974 arrival are disconnected; static report text can name the wrong successor.** Concrete natural path with `ARRIVAL_PICKS.democracia` + overrides `t0_cassanje=esmagar`, `t0_marco=esperar`, `t2_goa=resistir` → `sucessor1968=deslandes`, `precChegada=democracia`, ending `democracia1976` (risk 46, reform 33, hard 4). Choosing `t23_cadeira_vazia=nogueira` gives `sucessor1968=nogueira`, arrival `democracia`; yet the t27 report narrative (static line) says “Caetano recusa”, and t24 is the only scene with successor-conditional blocks. | V: `hyp-probes.ts` PROBE 3; UI ending saves show successor but not this contradiction; files `src/sim/engine.ts` L995-1001 (static narratives), `L1051-1069`; `src/content/era1961/scenes.ts` L2214-2220 (only t24 conditional); `endings.ts` L346-365. |
| H4d | Medium | **Dead data / dead flags (95 of 263 written flags have no reader outside writer lines according to static scan).** Meaningful confirmed examples: `autonomiaSuspensa`; `prec30governo` (p30_junta's three choices never read; contradiction with `req_prec_pcp`); `precCostaGomes`, `precPactoEleicoes`, `precReferendoUltramar`, `precReformaModerada`, `precAcordoTrabalhadores`, `precConterRadicais`, `precAprofundarRevolucao`; all 22 legacy/PREC alt-event choice flags (`alt*`, `precCoroaRecusada`, `precLegalidadeNorte`, `precUnidadeNacional` only in ending, `precAutogestao` only in ending, `precAcordoTrabalhadores`, etc.); theatre flags `tridenteFeito`, `tridenteRetirado`, `tridenteExcepcional`, `aguiaFeita`, `aguiaExcepcional`, `noGordioExcepcional`, `marVerdeExposto`, `marVerdeSucesso`, `marVerdeExcepcional`, `marVerdeFalhou`, `apoioEstrangeiroTeatro`, `colonosAgradecidos`; `op_aldeamentos`/`op_africanizacao` flags are now set (`africanizacao` is read for +0,15 Exército/turn; `aldeamentos` not read). | V/S: `hyp-static.ts` (95 dead/263; `tridenteFeito` etc. hand-checked); files `src/sim/theatre.ts` L239-244; `src/sim/engine.ts` L412-416, L509-511, L554; `src/content/era1961/endings.ts` L252-258; `src/content/era1974/endings.ts` L153-163. |
| H4e | Medium | **`op_marosca` exposure wording/seed and `Mar Verde` seed are grade/exposure blind** (e.g. Mar Verde `falha` seed says liberated 26; hidden/excepcional seed says OUA/ONU condemned/Touré in power). | V/S: `hyp-theatre.ts` probes; `src/content/era1961/endings.ts` L253-256; `src/content/era1961/theatre/marVerde.ts`. |

### 4.5 LOW / polish and QA harness note

| ID | Finding |
|---|---|
| L1 | `src/content/era1974/reports.ts` L138 has the old comma-splice run-on in the t34 report (“Angola independente a 11 de Novembro de 1975, Timor-Leste proclamado…, os retornados continuam a chegar. A descolonização terminou…”). (Prior Part II T13.) |
| L2 | **QA harness drift:** existing `scripts/qa/profiles.ts` `arrivalProfile('democracia')` / `arrival:democracia` still uses `answerRule:'cheapest'`; after the `reformRequestScore >= 2` mandate rule in `endings.ts` L77-90/L141, running existing `reach-endings.ts` shows `arrival:democracia` now actually arrives **`abril`** (democracia -> prec-moderado: `arrived=abril`, ending `democracia1976`). This is not a product bug — refusing requests is intended to yield `abril` — but old QA profiles/harness names now lie unless they explicitly choose two reform request flags (`req_estudantes_sim` via the zero-cost `req_estudantes=sim`, plus `req_escola=sim`, etc.). My `hyp-lib.ts` does this explicitly. |
| L3 | `prec_ordem_conservadora` fires on the standard reform-arrival + moderate-PREC path in all three arrival contexts used here (t32/33), because converted currents are high (`catolicos` ~66 at PREC start) and t30–31 moderate choices cross thresholds; not a bug by itself, but it makes the “majority silent” branch near-default on this path. Worth a balance/event-frequency check. |

---

## 5. Exhaustive turn-34 pair matrix (base context) and alt-event interactions

### 5.1 All 81 turn-34 pairs, `base_democracia` (moderate t30–33, no clean alt overrides; `prec_ordem_conservadora:pacto_norte_alt` had fired earlier)

Cell = ending family: **D** `democracia1976`, **P** `presidencialismo-spinolista`, **R** `republica-popular`, **O** `ordem-conservadora`; **G** would be `guerra-civil` (0 base cells). Tags: `*` = exactly one of the two levers is a duplicate contradiction (scene answer ≠ request answer); `‡` = both levers contradictory; no tag = both levers agree. Endings distribution: **D 4, P 20, R 12, O 45**. Duplicate conflict: **72/81**; report/ending conflict detector: **75/81**. Exact same matrix ending/flags for `base_abril`, `base_acordo`, `25nov_nove_vitoria`, `25nov_negociar`; `25nov_radicais` gives R16/P20/O45 (0 D, 76/81 conflict).

| Constituição (cena/pedido) \\ Eleições/Presidência (cena/pedido) | E/eleicoes | E/tutela | E/presidente | T/eleicoes | T/tutela | T/presidente | P/eleicoes | P/tutela | P/presidente |
|---|---|---|---|---|---|---|---|---|---|
| compromisso/compromisso | D | D* | P* | D* | D | P* | P* | P* | P |
| compromisso/revolucionaria | R* | R‡ | P‡ | R‡ | R* | P‡ | P‡ | P‡ | P* |
| compromisso/revisao | O* | O‡ | O‡ | O‡ | O* | O‡ | O‡ | O‡ | O* |
| revolucionaria/compromisso | R* | R‡ | P‡ | R‡ | R* | P‡ | P‡ | P‡ | P* |
| revolucionaria/revolucionaria | R | R* | P* | R* | R | P* | P* | P* | P |
| revolucionaria/revisao | O* | O‡ | O‡ | O‡ | O* | O‡ | O‡ | O‡ | O* |
| revisao/compromisso | O* | O‡ | O‡ | O‡ | O* | O‡ | O‡ | O‡ | O* |
| revisao/revolucionaria | O* | O‡ | O‡ | O‡ | O* | O‡ | O‡ | O‡ | O* |
| revisao/revisao | O | O* | O* | O* | O | O* | O* | O* | O |

Legend: `E` = `eleicoes_1976`; `T` = `tutela_militar`; `P` = `presidente_forte_1976`; request columns use `eleicoes`/`tutela`/`presidente`. Notable clean cells with mismatches: `compromisso/compromisso` + `T/tutela` → D (tutela becomes A República dos Cravos); `revolucionaria/revolucionaria` + `E/eleicoes` → R while report says free 1976 elections; `revolucionaria/revolucionaria` + `T/tutela` → R (no tutelary ending); every `revisao/revisao` + anything → O (conservative revision overrides all).

### 5.2 Alt-event interaction summary (81 t34 combos per natural pre-t34 context; corrected run)

| Context found naturally (seed) | t34 ending distribution | Conflict rows /81 (detector) |
|---|---|---:|
| `prec_guerra_civil: lei_marcial` (seed 40) | `guerra-civil: 81` | 65 (elections/compromise vs civil war) |
| `prec_guerra_civil: unidade_nacional` (seed 13, also earlier alt flags) | P 36, O 45 | 36 (compromisso/revolucionária vs O) |
| `prec_guerra_civil: autogestao` (seed 32, also earlier alt flags) | P 36, O 45 | 36 |
| `prec_ordem_conservadora: ordem_restaurada` (seed 16) | `guerra-civil: 81` | 45 (elections1976→civil war) |
| `prec_ordem_conservadora: legalidade_norte` (seed 4) | P 36, O 45 | 36 |
| `prec_ordem_conservadora: pacto_norte_alt` (seed 9) | P 36, O 45 | 36 |
| `prec_republica_popular: poder_popular` (seed 1) | R 16, P 20, O 45 | 48 (12 popular+elections conflicts, 3 tutela→D, 18+18 comp/rev→O) |
| `prec_republica_popular: conter_radicais` (seed 3) | D 4, P 20, R 12, O 45 | 48 (3 tutela→D, 9 elections→R, 18+18 comp/rev→O) |
| `prec_republica_popular: acordo_trabalhadores` (seed 5) | P 36, O 45 | 36 |
| `prec_restauracao: restauracao` (seed 6) | P 36, O 45 | 72 (27 coroa+compromise/elections→P; 45 coroa+revisão→O; plus comp/rev conflicts) |
| `prec_restauracao: presidencia_forte` (seed 4) | P 36, O 45 | 36 |
| `prec_restauracao: republica_legal` (seed 5) | P 36, O 45 | 36 |

Some of these natural contexts carry earlier alt-event flags (noted seeds also played `prec_restauracao`/`prec_ordem_conservadora`/`prec_republica_popular`), so they prove combined-context failures, not isolated causality. Isolated clean probes (`hyp-prec-alt-clean.ts`):
- `unidade_nacional` (clean pre34 with `precOrdemRestaurada` + `precMobilizacaoEsquerda`; clean seed 70): ending **guerra-civil**, report t34 compromise + 1976 free elections + elected government; UI verified.
- `autogestao` (clean pre34 with `precNoveVitoria`, seed 1499): ending **democracia1976**, report t34 compromise + 1976 free elections; UI verified.
- `lei_marcial` on same cleanNoke context: ending **guerra-civil**, report t34 compromise + 1976 free elections.
- `poder_popular` targeted natural run from s30: ending **republica-popular**, report t34 says PS won 1976 elections/Eanes elected; UI verified.
- `coroaAceita` natural seed 88: + conservative revision → **ordem-conservadora** with Coroa + “democracia de 1976 não nasceu do nada” seeds; + compromise/elections → **presidencialismo-spinolista** with 1976 election report + Coroa seed.

---

## 6. Proposals: new endings, intermediate paths and events (prioritised)

These are design proposals for the lead/Game Design/History Desk/Writing Room; none were implemented by QA. All reuse existing flags/currents where possible.

### P1 (P0) `tutela-militar` — **“A República Tutelada”** (new PREC ending family)

- **Type:** final PREC ending + one-lever fix.
- **Trigger sketch:** `precChegada` any; `precTutelaMilitar === true`; no higher-priority `guerra-civil` spiral and no `precConstituicaoRevolucionaria`/`precPoderPopular`; e.g. `if (f.precTutelaMilitar && !spiral && !f.precPoderPopular && !f.precConstituicaoRevolucionaria) return 'tutela-militar'` placed before `ordem-conservadora`/strongman or after conservative revision depending desired order; make the t34 “forma de governo” one lever (clear sibling flags: `precEleicoes1976`, `precTutelaMilitar`, `precPresidenteForte`).
- **Interaction:** replaces the 3/81 clean `tutela→democracia1976` gap and removes 983/3,000 MC non-tutelary-ending contradictions; `precTutelaMilitar` + 25 Nov `nove_vitoria` + free elections becomes a coherent “elected government under Council of the Revolution veto” epilogue. Conservative revision still wins if chosen (or better, make one constitutional/form-of-government lever so revision+tutela cannot co-exist).
- **Premise:** 1976 Constitution enters into force, PS wins and Eanes is elected, but the Council of the Revolution keeps veto over legislation/ministers; “democracia de fachada” with a weak Parliament, delayed normalisation, 1982 revision horizon, seeds about military guardianship and opposition waiting.
- **Historical plausibility/cautions:** high relative to other branches: the 1976 Constitution really did give the Council of the Revolution constitutional veto powers until 1982; avoid equating it with full dictatorship or with Pinochet; describe as a hybrid/tutelary democracy. No alt-history badge needed if framed as “tutela” continuation, though 1976–82 trajectory is extrapolated.
- **Files/tests:** `src/content/era1974/endings.ts` (`PrecEndingId`, `PREC_ENDING_IDS`, `PREC_ENDINGS`, `computePrecEndingId`, `getPrecEnding` seed gating); `src/content/era1961/en.ts` `EN_ENDINGS`; `src/sim/persist.ts` `ENDINGS`; `src/audio/policy.ts` cue map; tests in `tests/prec.test.ts` (3×3 t34 matrix: every tutela pair yields `tutela-militar`, no simultaneous `precEleicoes1976/precPresidenteForte`, report/ending agreement) and `tests/i18n-prec.test.ts`; proof/UI.

### P2 (P0) `restauracao-monarquica` — **“O Rei Árbitro”** (split from O Presidente-Soldado)

- **Type:** new PREC ending family.
- **Trigger sketch:** `precCoroaAceita === true` (from `prec_restauracao: restauracao`), with `monarquicos >= 36` (already true to fire event) and no spiral `guerra-civil`/`precPoderPopular`; precedence: `guerra-civil` > `restauracao-monarquica` if `precCoroaAceita && monarquicos>=40 && !precConstituicaoRevolucionaria`, or let conservative revision produce a “Crown + ordem” variant via explicit epilogue text rather than leaking the Coroa seed into `ordem-conservadora`. Minimum: make `precCoroaAceita` return a dedicated ending unless `precLeiMarcial`/`precPoderPopular` overrides; move the Coroa seed out of `getPrecEnding` generic extras into this ending only.
- **Interaction:** removes Coroa seed leaking into Ordem Restaurada/Presidencialismo/Guerra Civil; separates constitutional monarchy from personalist soldier-president; `presidencialismo-spinolista` can then focus on the soldier-president/strongman without “ou restauração monárquica”.
- **Premise:** elites, monarchists and conservative Catholics impose a King as arbiter above parties after 1975 deadlock; constitutional monarchy with corporatist/catholic senate, republican opposition, negotiations with movements; seeds about 1910 memory, royal arbitration, legitimacy crisis, future constitutional revision.
- **Historical plausibility/cautions:** low/medium: monarchist organisations and integralists existed, but restoration in 1974–76 was not a mass force and had no serious path; label clearly as alternate history, avoid naming a real pretender in ways that imply support, treat as a “solução de cima” thought experiment (period debates on authority above parties, not an actual restoration movement).
- **Files/tests:** same registries as P1; tests for all 81 t34 combos with `precCoroaAceita` (expected: only restoration or explicit war/civil override, Coroa seed only in restoration); UI epilogue headings via `PREC_ENDING_IDS`; EN/PT proof.

### P3 (P1) `colapso-militar` + late-1974 event `crise_colapso` — **“A Guerra Perdida” / “O Ultimato da Bancarrota”**

- **Type:** new 1961–74 arrival/ending + turn-29 crisis event (before t29 final scene or at start of t29).
- **Trigger sketch:** derived helper `colapsoMilitar(state)` at end of t28/start t29:
  - `angolaColapso = angola.controlo <= 15 || angola.guerrilha >= 85`;
  - `colapsoMilitar = angolaColapso && (guine.controlo < 55 || mocambique.controlo < 55 || coupRisk(state) >= 55)` (captures passive collapse where Angola is 8/100/4 and risk reaches 58, and avoids waiting for Guinea/Mozambique to reach 20, which is practically unreachable in current drift);
  - `colapsoFinanceiro = reservas < -5000` (captures max-exhaust −180k without needing troops to lose).
  - If either true at turn 29, queue alt scene `crise_colapso` (“O Ultimato da Bancarrota”, historical/fictional speakers: Chief of Staff, Finance Minister/Governor) before `t29_abril`, with choices: (a) **Capitular e negociar cessar-fogo** → `abril` arrival with `precChegada='colapso'`/reduced legitimacy (e.g. set PREC current `republicanos -8`, `conservadores +8`, or add `precChegada='colapso'` seed); (b) **Entregar aos capitães** → `abril` with `finalEntrega`; (c) **Junta de salvação nacional** → `junta`; (d) **Resistir até ao fim** → new ending `colapso-militar` (“A Guerra Perdida”: no 25 April, command fractures, provincial garrisons negotiate separate ceasefires, state insolvent, army factions; not the same as `junta` from strength).
- **Interaction:** makes war and Treasury actually constrain 1974 politics; if crisis fires, `computeEndingId` runs after crisis choice; add `endsNow` handling in `ReportView`/`afterReport` for new arrival; if player still gets `abril`/`acordo`/`democracia` after capitulation, pass a `precChegada='colapso'` (or reduced currents) into PREC so it matters.
- **Premise/tone:** grounded in real late-war strain: 1973 oil shock, emigration, inflation, military discontent; alternate-history branch asks what a lost war/bankrupt state would look like; no triumphalism, no graphic exploitation.
- **Historical plausibility/cautions:** total military collapse was not the historical 1974 path (Estado Novo fell via internal coup); Guinea control was ~65–70% and Mozambique not collapsed under historical force levels; the game allows 0-troop or 30k-troop extremes. Label `crise_colapso`/`colapso-militar` as alternate history once thresholds are extreme; avoid claiming the real regime collapsed militarily or that Portugal was bankrupt in 1974.
- **Files/tests:** `src/content/era1961/altEvents.ts` or conditional t29 scene; `src/content/era1961/endings.ts` (`LegacyEndingId`, `getEnding`, `computeEndingId`); `src/sim/engine.ts` (`afterReport`, `PREC_START_TURN` conversion for new arrival); `persist.ts`, `EN_ENDINGS`, `audio/policy.ts`, `ReportView.tsx` `endsNow`, `Screens.tsx` `PREC_ENDING_IDS` only if it is PREC; tests for thresholds, all choices, debt/collapse strategy matrix, UI proof.

### P4 (P1) `transicao-pactuada` — **“A Transição Pactuada”** (negotiated PREC variant/ending)

- **Type:** new PREC ending family (or epilogue variant) tied to `acordo` arrival; reuses existing flags instead of new repetitive levers.
- **Trigger sketch:** `precChegada === 'acordo' && f.precArgelLusaka === true && f.precConstituicaoCompromisso === true && f.precEleicoes1976 === true` and no spiral/conservative/popular/strongman/tutela (`!precLeiMarcial && !precConstituicaoConservadora && !precPoderPopular && !precCoroaAceita && !precPresidenteForte && !precTutelaMilitar`); optionally `precIntegracaoRetornados===true` or `republicanos>=55`; placed after spiral/popular/order/strongman checks but before default D. If arrival is not `acordo`, keep D.
- **Interaction:** gives `acordo` arrival actual mechanical/PREC identity (instead of near-identical distributions); makes t30 `req_prec_descolonizacao=negociar` and `precArgelLusaka` matter; complement P1/P2/P3. Also add an explicit t31/t32 crisis event `crise_ultramar` for `precReterUltramar`/`precReferendoUltramar` so those choices stop falling into a generic ending and fixed reports stop contradicting them: e.g. at start t32 scene `crise_ultramar` with choices re-negotiate (`precArgelLusaka`), consult populations (alt-history, costs/legitimacy), or hold by force (new `retencao` crisis/ending or guerra-civil/ordem).
- **Premise:** ceasefire and decolonisation signed at Argel/Lusaka before/alongside 25 April; a negotiated constituent pact between PS/PPD/CDS and moderate MFA; slower, less revolutionary rupture; retornados and land reform managed by agreement; seeds about “paz assinada”, autonomy/independence staged, and the cost of leaving settlers/army unreconciled.
- **Historical plausibility/cautions:** medium for Guinea/Mozambique (Argel 26 Aug 1974 and Lusaka 7 Sep 1974 did happen); low for a full negotiated settlement with all movements (Angola’s three movements and Timor’s parties complicate it) and for “autonomy/referendum” under colonial rule, which would have excluded the African majority. Flag as alternate history if extending beyond Guinea/Mozambique; avoid presenting a neat negotiated transition as morally costless.
- **Files/tests:** `era1974/endings.ts`/`reports.ts`/scenes/altEvents; `persist.ts`, `EN_ENDINGS`, audio; tests for arrival×PREC matrix (assert at least `acordo` path can reach `transicao-pactuada` and `precReterUltramar` no longer silently falls to generic D/O), report/ending coherence, UI proof.

### P5 (P1) `frente-democratica` / **“O Pacto de Autonomia”** (1961–74 intermediate path/event)

- **Type:** legacy alt-event/path extension, reusing existing flags/currents; no combinatorial bloat.
- **Trigger sketch:** make `alt_frente_democratica: legalizar/dialogar` carry lasting flags (replace dead `altFrenteLegalizada`/`altFrenteDialogo` with e.g. `frenteLegalizada` and, for `legalizar`, `precFrenteAmpla`/`frenteDemocratica1968`); at t27–29, if `frenteLegalizada` + `reformScore >= 14` + `sentiments.republicanos >= 55` + `socialists >= 42` + `!linhaDura1968` + `contactosAfrican1963 || contactosPaigc1963 || contactosGuine1964 || dialogoMocambique1964 || negociacao1972`, queue late event `pacto_autonomia` (“O Pacto de Autonomia”/“A Frente Democrática”, fictional opposition speakers) before t29_abril. Choices: **Negociar estatuto de autonomia e cessar-fogo** → arrival `frente`/`acordo` with `pactoAutonomia`; **Recusar e ir a eleições** → existing `democracia`/`abril` route; **Travar a Frente** → reform stalls, `reformScore` penalty/hardline drift. Also fix `alt_colonos_levantados: ceder`: if chosen, clear `autonomiaAceite`/`federalismo` or set `autonomiaSuspensa` read by `reformScore`/PREC conversion (so the promised suspension actually happens and reformers lose the autonomy point; colonists' win should carry into 1969–74, e.g. higher africanistas/conservadores, lower reform).
- **Interaction:** gives `alt_frente_democratica` (only 11/1000 triggers and dead choice flags) and autonomy/contact flags (`federalismo`, `autonomiaAceite`, `contactosAfrican1963`, `contactosPaigc1963`, `contactosGuine1964`, `dialogoMocambique1964`, `negociacao1972`) a concrete downstream path; can feed P4 `transicao-pactuada` if `pactoAutonomia` + PREC negotiation succeeds, giving a coherent “negotiated autonomy → negotiated transition” arc.
- **Premise:** opposition front + reformist wing + colonial contacts produce a negotiated autonomy/federalist transition before 1974; choices have costs (settlers/PIDE/army reaction, African movements’ skepticism).
- **Historical plausibility/cautions:** partial: Moreira’s autonomy/federalism and UN Resolution 1541 routes were real period debates, and Senghor’s 1972 plan existed; a unified democratic front forcing transition without 25 April is counterfactual. Caution: autonomy/referendum under colonial rule is not equivalent to self-determination (majority excluded); avoid a “clean” elite transition without addressing franchise/independence and violence; clearly alt-history.
- **Files/tests:** `src/content/era1961/altEvents.ts`/`scenes.ts` (late event, `when`/queue), `endings.ts` (reformScore/`autonomiaSuspensa`/arrival), `sentiments.ts` if needed, `engine.ts` `afterReport`/convert for new arrival, UI/persist/EN if new arrival id; tests for each event choice, dead-flag removal, `autonomiaSuspensa` actually reducing reform/reversing autonomy, natural reachability seeds, report/ending agreement.

### P6 (P1) `pacto-unidade` — **“O Pacto de Unidade Nacional”** (proper intermediate path inside PREC alt `prec_guerra_civil`)

- **Type:** intermediate path/decision repair + epilogue variant (reuse `democracia1976` or new ending family if distinct enough; do not add a new ending unless writing enough distinct text).
- **Trigger sketch:** change precedence in `computePrecEndingId`: if `precUnidadeNacional === true` and no `precLeiMarcial`/`precPoderPopular`/`precConstituicaoRevolucionaria`, let it suppress the `mobilizacao && (ordemRestaurada || apoioNorte)` spiral branch (and `radicais && ordemRestaurada` if pact is credible) and route to `pacto-unidade`: if `precEleicoes1976 && precConstituicaoCompromisso` → `democracia1976` with dedicated report t34 paragraph (“pacto de emergência… tréguas locais… eleições”) and seeds/dynamic text; if `precConstituicaoConservadora` → `ordem-conservadora` with explicit pact seed; if elections don’t happen → `democracia1976` fallback should not claim full pluralism. Re-code `autogestao` so it no longer depends on `!noke`: with `precNoveVitoria` it should yield `republica-popular` or `guerra-civil`, never `democracia1976`; make `lei_marcial` route to a military-order/tutelary outcome (combine with P1) or explicit `guerra-civil` only if later elections/compromise are cancelled; add conditional t34 scene blocks so `prec_guerra_civil`/`lei_marcial` states do not narrate peaceful 1976 elections when suppressed.
- **Interaction:** resolves the three highest-visibility alt-event failures in §4.1 H1f and UI-verified `crit_report34_unidade`/`crit_report34_autogestao`; makes `prec_unidade_nacional` choice honest; keeps `democracia1976` from being assigned by accident when the alt outcome says civil war.
- **Premise:** PS/PPD/CDS/PCP + moderate officers impose an emergency national-unity pact, disarm militias, reopen roads/rail, hold the 1976 election under an agreed minimum programme; fragile, armed groups do not all disarm; seeds acknowledge prisoners/vengeance/armed remnants.
- **Historical plausibility/cautions:** medium/alt-history: the Group of Nine/platform of democratic parties and 25 Nov 1975 opened the path to 1976, but a formal all-party emergency pact with militias disarming was not achieved; do not present as stable or costless; keep high-polarisation currents/armed-group warnings and make success conditional on relevant flags/currents (`republicanos>=50`, `comunistas<64` or `conservadores<58`, etc.).
- **Files/tests:** `src/content/era1974/altEvents.ts` `prec_guerra_civil` outcomes/flags; `endings.ts` precedence; `reports.ts` t34 conditional text; `era1974/scenes.ts` conditional blocks; tests: all `prec_guerra_civil` choice × t34 81 matrix (unidade never → guerra-civil when it suppresses spiral; autogestao with noke never → democracia1976; lei_marcial + elections report/ending agree), plus UI report/epilogue proof.

---

## 7. UI/play verification details and UI-path blocking for proposals

### 7.1 UI checks run on snapshot preview (port 4182)

- Start → Continuar with injected valid saves (localStorage `guerra-colonial-save-v1`, settings `guerra-colonial-settings-v1`, PT, reduced motion, 1440×900).
- All 7 epilogues rendered with expected titles, 3+ paragraphs, 4–5 seeds, private epilogue, successor card, single h1, no horizontal overflow, **0 console errors**; screenshots `ui-ending_*.png`.
- All 3 arrivals report29 → click next → PREC briefing `abril — setembro de 1974` with 6 sentiment rows and 0 legacy cards; `punho`/`junta` report29 → epilogue directly; first click never ignored.
- Critical contradictions confirmed visually (screenshots in `/tmp/opencode/hyp-shots/`):
  - `ui-tutela-democracy-report.png` (report shows tutela/fachada) + `ui-tutela-democracy-epilogue.png` (A República dos Cravos).
  - `ui-dup-const-compromisso-revisao-report.png` (“texto de compromisso”) + `ui-dup-const-compromisso-revisao-epilogue.png` (A Ordem Restaurada).
  - `ui-autogestao-democracy-report.png` + epilogue A República dos Cravos.
  - `ui-unidade-civilwar-report.png` + epilogue O País Dividido.
  - `ui-poderpopular-elections-report.png` (PS venceu/eleições verdadeiras) + epilogue A República Popular.
  - `ui-marverde-hidden-report.png` (narrative contains both “exposta e condenada” and “cobertura aguentou-se”).
  - `ui-nogordio-sucesso-report.png` (narrative “bases ocupadas” + warning “estavam abandonadas”).
  - `ui-eleicoes-adiadas-scene32.png` (flag `precEleicoesAdiadas=true`, scene “A Assembleia Constituinte” shows 91,7% and PS).
- Report JSON: `/tmp/opencode/hyp-logs/ui-report.json`; `consoleErrors: []`, `errors: []`.

### 7.2 Does any UI/persistence path block proposed new paths?

- **New endings (P1, P2, P3, P4):** generic epilogue rendering would work once the ending is registered, but several hard gates must be updated together:
  1. `src/sim/persist.ts` `ENDINGS` whitelist — UI test proves an epilogue save with `endingId:"tutela-militar"` is rejected as corrupt, no Continuar button (`hyp-ui-blocks.mjs`: `noticeHasCorrupt:true`, buttons only Novo Governo/Arquivo/Definições). A new ending id must be added there.
  2. `EndingId` union in `src/content/era1961/endings.ts`, `PrecEndingId`/`PREC_ENDING_IDS`/`PREC_ENDINGS` in `era1974/endings.ts`; `computeEndingId`/`computePrecEndingId` must return the new id; `getEnding` must handle it.
  3. `EN_ENDINGS: Record<EndingId, …>` in `src/content/era1961/en.ts` is exhaustively typed — missing EN entry is a TypeScript error (or runtime fallback with visible `en-note` if typed loosely).
  4. `Screens.tsx` uses `PREC_ENDING_IDS.includes(endingRaw.id)` to decide 1976 headings/footer and hide legacy Treasury; a new PREC ending not added to `PREC_ENDING_IDS` gets wrong 1974 headings/Treasury; a new legacy ending added to `PREC_ENDING_IDS` wrongly hides Treasury.
  5. `ReportView.tsx` computes `arrival = computeEndingId(state)` at turn 29 and `endsNow` only treats `punho`/`junta` as early epilogues; `engine.ts afterReport` L1054-1061 also hardcodes `punho`/`junta`. If P3 adds a turn-29 ending/arrival, both must be generalized (e.g. `isLegacyEpilogueEnding(arrival)`), else CTA says “abrir Livro VI” and/or phase jumps wrong.
  6. `audio/policy.ts` `cueForPhase` map has no compile-time exhaustiveness for ending ids (fallback `epilogue-guerra`); add explicit cue mapping for new endings to avoid wrong tone.
  7. `App.tsx` document title/live message uses `getEnding` generically; fine once `getEnding` handles id.
- **New intermediate events/scenes/paths reusing existing endings (P5, P6):** UI scene/alt-event pipeline (`scenesForTurn`, `SceneView`, `INTERLUDES`) is generic; no structural blocker as long as new scenes have `INTERLUDES` entries (or fallback), PT text passes orthography test, and EN fallback/translation policy/tests are added. P5's new arrival id (if introduced) hits the same `persist`/`ReportView`/`afterReport`/`EN` gates above; if it maps into existing `acordo`/`democracia` arrivals, only event/report/scene code + tests are needed.

---

## 8. Recommended next tests (prioritised)

1. **P0 — PREC one-lever matrix test:** for each duplicated lever (t32 governo/retornados, t33 verão, t34 constituição/eleições, plus t30 governo/pcp and t31 onze-março/economia/segurança), enumerate all 3×3 (or 3×3 lever) pairs; assert mutually exclusive flags, no contradictory report paragraph, and `ending family == report family`, `ending seeds` coherent. Expected current failures: dozens (§5 grid).
2. **P0 — PREC ending coherence property tests:** table-driven tests for `precTutelaMilitar`, `precCoroaAceita`, `precUnidadeNacional`, `precAutogestao` with/without `precNoveVitoria`, `precLeiMarcial`, `precPoderPopular`, `precReterUltramar`/`precReferendoUltramar`, `precEleicoesAdiadas`, `precSpinolaForte`; assert report t31–t34 text, fixed scene conditions, ending, and dynamic seeds. Include `precRepressaoNorte && precProtecaoIgreja` branch deletion or guard.
3. **P0 — Legacy duplicate-decision tests:** t8/t14/t17/t27/t28 scene×request 3×3 matrices; assert no both-sides flags and no double `reformScore`/`hardScore`; decide one home per fact (scene framing vs request decision) or last-write-clears-siblings.
4. **P0 — Theatre narrative truth table:** per profile × grade × exposure (including `falha` real low-fit context) assert forbidden/required strings: hidden Mar Verde has no “exposta/condenada/Resolução 290/OAU”; excepcional has no “Touré sobreviveu/deixou Touré no poder”; falha has no “libertou 26 prisioneiros”; Tridente excepcional has no “expostas ao regresso” warning; Nó Górdio sucesso/excepcional has no “bases abandonadas” warning; legacy extra seeds surface in PREC epilogues with grade/exposure-aware text; Coroa seed only in monarchist ending.
5. **P1 — Decision-space/invariant tests for new collapse thresholds:** test `crise_colapso`/`colapso-militar` with passive 0-troop/refuse, max 30k/exhaust, no-troops/all-ops, and mixed strategies; assert debt/negative quarters cannot be ignored, every ending reachable naturally, and no infinite/unbounded debt without political consequence.
6. **P1 — Balance guards:** property test that free `colonos` does not weakly dominate paid `orcamento` in grade/outcome value without a political cost; `requisicao` not strictly dominated; make `secretFunds` sink/scarcity meaningful; track `democracia1976` random share (currently 1.1–1.7%) and last-period override (73.8%) with thresholds.
7. **P1 — UI proof additions:** add proof screenshots/assertions for critical report→epilogue combinations (tutela, unidade, autogestao, poder popular, conflict compromise×revision, Mar Verde hidden, Nó Górdio sucesso, postponed elections scene 32); update existing `scripts/qa/profiles.ts` `arrival:democracia` profile to supply two reform request flags (e.g. `req_estudantes=sim`, `req_escola=sim`) so its name matches arrival after the mandate rule.
8. **P2 — Alt-event/currents telemetry test:** assert legacy `alt_colonos_levantados: ceder` reverses `autonomiaAceite`/reform score and blocks autonomy-related seeds; assert `alt_frente_democratica:legalizar` carries downstream flags/events; instrument PREC alt firing by profile to verify `prec_ordem_conservadora` not near-default on moderate path.

---

## 9. Reproduction file map

- Snapshot: `/tmp/opencode/gc-hyp-2f2e90f` (commit `2f2e90f`).
- Logs: `/tmp/opencode/hyp-logs/{baseline-test,baseline-build,static,prec-pairs,prec-matrix,prec-alt,prec-alt-clean,legacy,theatre,probes,make-saves,ui,ui-blocks,playthrough300,reach-existing}.log`; JSON `prec-pairs.json`, `prec-matrix.json`, `prec-alt.json`, `legacy.json`, `theatre.json`, `ui-report.json`.
- Saves: `/tmp/opencode/hyp-saves/` (7 endings, 5 report29 transitions, critical report/epilogue/scene saves).
- Screenshots: `/tmp/opencode/hyp-shots/` (25 PNGs listed in `hyp-logs/ui.log`).
- New QA scripts: `scripts/qa/hyp-*.ts|mjs` (12 files; no existing file edited).
- Shared repo scripts were only added as new `hyp-*` files in `scripts/qa/`; this report is in `research/qa/`.
