# Game Tester Report — 1961 · O Ano Horrível (Livros I–VI)

Date: 2026-12-16
Audited baseline: **`d70f78d`** (the commit named in the brief), tested from an isolated `git archive` snapshot at `/tmp/opencode/gc-d70f78d` with its own production build and preview.
Role: independent Game Tester (no product, test or doc edits; only this report and throwaway QA scripts under `scripts/qa/`).
Tauri desktop shell, screen-reader speech, listening pass and non-Chromium browsers were not tested.

> **Concurrent development note.** While I was auditing `d70f78d`, the shared working tree moved ahead (HEAD `798127a` at 23:55; see "Post-baseline delta"). To keep every number reproducible against one code state, all findings below are measured on `d70f78d` unless marked otherwise. Things already fixed or changed after the baseline are listed separately in §8.

---

## 1. Environment and commands run (baseline `d70f78d`)

- `npm run check` (baseline tree): **green** — typecheck, ESLint 0 warnings, **64/64 tests in 12 suites**, Vite build 996 ms (only the >500 kB chunk warning), **a11y audit 0 failures across 11 checks** (log: `/tmp/opencode/qa-baseline-check.log`).
- Baseline production build rebuilt in `/tmp/opencode/gc-d70f78d` (`npm run build`, `index-DZ1qLjS_.js`), served by `vite preview` on `http://127.0.0.1:4180/` (strict port).
- Playwright (Chromium `chromium-1248`, headless, `--no-sandbox`) for all browser runs.
- Engine harnesses run with `npx vite-node` inside the baseline snapshot.
- QA scripts (also copied into the snapshot): `scripts/qa/` — `playthrough.ts` (300 random runs + invariants), `trajectory.ts` (profiles A–F), `reach-endings.ts` + `profiles.ts`, `strategy-grid.ts` (48 strategy combinations), `coverage.ts` (all request options / operations / alt events / PREC probes), `prec-analysis.ts`, `lang-coverage.ts`, `make-qa-saves.ts`, `ui-natural-run.mjs`, `ui-endings.mjs`, `ui-lang-persist.mjs`, `ui-ops.mjs`, `ui-mobile.mjs`.
- Logs and JSON reports: `/tmp/opencode/qa-*.log`, `/tmp/opencode/qa-*-report.json`; screenshots: `/tmp/opencode/qa-shots/`; injected saves: `/tmp/opencode/qa-saves/`.

---

## 2. Coverage matrix

| Area | Result | Evidence |
|---|---|---|
| Complete natural UI run (prologue → turn 34 ending) | **PASS** | 35 turns, 83 scenes, 189 beats, 624 clicks, 54.0 s with reduced motion, 0 console errors, 0 horizontal overflow, 0 broken images, 0 clipped buttons. Ending **A República dos Cravos**; successor Adriano Moreira; alt events `alt_causa_do_rei`, `alt_colonos_levantados` fired. All 75 requests answered (7/7 on turn 0, 2/2 thereafter); legacy war-room + PREC council both driven through the UI. (`qa-ui-natural-report.json`) |
| PREC UI (briefing, council, reports, epilogue) | **PASS with UX issues** | Briefing 30–32 (6 sentiment rows, 0 legacy Angola/private cards), scenes `p31_onze_marco` / `p31_pacto_eleicoes`, PrecCouncil (2 cards, 6 currents, resolve "Fechar o período…"), political report (no war block, 4 press items), epilogue. Issues M2, L1, M3 below. |
| 7 final ending families in UI, PT + EN | **PASS** (render) | Injected valid epilogue saves from engine runs: `punho` → O Punho Fechado / The Closed Fist; `junta` → A Junta Militar / The Military Junta; `democracia1976` → A República dos Cravos; `republica-popular` → A República Popular; `ordem-conservadora` → A Ordem Restaurada; `guerra-civil` → O País Dividido; `presidencialismo-spinolista` → O Presidente-Soldado. Each shows title, kicker, paragraphs, seeds, 2,228-char private epilogue, successor card, 83-entry history, single h1, no console errors. (`qa-ui-endings-report.json`) |
| Final endings — engine reachability (natural scripted runs) | **PASS** | Exact profiles in §2.1; all 7 endings reached without flag injection, 0 negative-reserve turns in each, reserves 8,656–9,287. |
| Arrival endings continue into PREC | **PASS** | Engine: `abril`, `acordo`, `democracia` at turn 29 all open PREC turn 30 briefing with six 1974 currents. UI: turn-29 report saves → click next-turn → briefing "abril — setembro de 1974" → PREC scene "A Junta de Salvação Nacional"; `punho`/`junta` saves → epilogue directly. |
| Requests (75) and every option (217) | **PASS** | Targeted engine runs of all 217 option ids: answer recorded in `requests` + `ans_<id>` flag, valid state, **151/151** delayed-consequence letters delivered on the exact turn with matching title/paragraph count. Random 300 runs cover 217/217 options. |
| Scripted scenes (81 unique) and choices | **PASS** | 300 random runs hit all 81 scripted scenes and 272/274 total choices (including alt events); the 2 missing choices were `alt_frente_democratica:dialogar/reprimir`, covered by the targeted alt-event suite (30/30 alt choices). |
| Alternative events (6 × 1961–74 + 4 × PREC) | **PASS** | All 10 triggered naturally from random seeds (table §2.2), all 3 choices each verified (flags applied, valid end state), once-only behaviour verified (not requeued once in `playedScenes`). |
| Operations (14) | **PASS with content/dead-flag findings** | All 14 selectable & resolvable in engine; cost = `op.cost` exactly; blocked reasons verified (period, troops, each axis/branch requirement, `op_fronteira` second launch); op-specific flags/warnings/effects verified (Tridente withdrawal warning at t10, Mar Verde −1.2 Internacional + warning, Nó Górdio warning, Marosca exposed at t28 + warning). UI test (`qa-ui-ops-report.json`): requirements flip live, disabled op not selectable, max-2 limit, budget arithmetic, report names ops, `psicoSanzalas` flag saved. |
| Persistence / autosave / reload | **PASS with notes** | Prologue reload→Continuar resumes; scene reload restarts beat reveal at 1; interlude resume works; outcome reload repeats interlude; Guardar toast "Progresso guardado"; resume saves at warroom/briefing/report/PREC council/epilogue; PREC autosave after period 31 → reload → briefing 32 "abril — julho de 1975"; corrupt saves (bad JSON, old version, missing PREC current) all discarded with notice and no Continuar. (`qa-ui-lang-persist-report.json`) |
| Language switch EN/PT | **PASS for dictionary, partial for chrome/narrative** | EN: start, prologue, prologue scene, all 35 briefings, 63/75 requests (all 10 PREC decisions), 14/14 op cards, 10/10 endings, 4 successors translated; `html lang`, persisted setting. Gaps in §3 M3; remaining fallback narrative shows visible `en-note`. |
| Invariants / determinism | **PASS** | 0 invariant failures across 300 random runs, 48 strategy-grid runs, 217 option runs: meters/sentiments/theatres stay 0–100 (clamped), troops ≥ 0, reserves finite, every run reaches epilogue, states pass `isValidGameState`. Baseline suite includes determinism + save round-trip tests. |
| Mobile 390×844 @ font scale 132% | **PASS except PREC topbar** | Start, settings, prologue, beats, choices, interlude, outcome, briefing t0, warroom t1 (empty/filled), report t11, PREC briefing 32, PREC scene/council/report (content) fit with 0 clipped buttons; **PREC briefing 31 / PrecCouncil 31 / PREC epilogue overflow by 9–11 px** (M1). |
| a11y basics | **PASS (automated)** | Baseline audit 0/11 failures; modals focus-trapped; single h1 each screen; skip link; focus-visible; 200% reflow in audit. Manual screen-reader pass still outstanding. |

### 2.1 Natural engine profiles reaching each ending (all end-to-end, no state injection)

Shared base: doctrine/branch mix left at UI defaults (50/30/20), contingent +15k at turn 0, +5k at turn 1, +0 after (so 25k troops total), requests = cheapest option unless overridden.

| Outcome | Path (key decisions) | Result |
|---|---|---|
| arrival `abril` | "reform" scene picks (p_santa_maria silencio, t0_cassanje inspeccao, t0_marco forca, t0_abrilada assume, t1_chegada locais, t1_onu dialogo, t2_goa poupar, t2_balanco franqueza, t3_estudantes recuar, t3_reformas apoiar, t4_estudos alfabetizar, t4_guerra angolanos, t5_conselho autonomia, t5_moreira manter, t6_tite reforcar, t7_oua contactos, t7_declaracao consulta, t8_resolucao_183 amnistia, t9_tridente aprovar, t10_comando_bissau quadricula, t11_chai dialogo, t12_delgado inquerito, t12_orgulhosamente abertura, t13_aguia aldeamentos, t14_udi aderir, t15_unita reforcar_leste, t16_recrutas recrutar, t17_226 gesto, t18_emigracao legalizar, t19_igreja dialogo, t20_tete dialogo, t20_cheias brigadas, t22_spinola apoiar, t22_queda delegar, t23 caetano, t24 abertura, t25 negociar, t26 autonomia_real, t27 negociar, t28 reformar_carreira) + **t29_abril = entrega** | arrived `abril`, then PREC; reform 32, hard 3, risk 38 |
| arrival `acordo` | same + **t29_abril = acordo** (contactos exist via t7_oua=contactos) | arrived `acordo`; reform 33 |
| arrival `democracia` | same + **t29_abril = eleicoes** | arrived `democracia`; reform 32 |
| fallback acordo→abril | t29_abril=acordo but t7_oua=contra_ofensiva, t11_chai=esperar, t27_senghor=recusar, t24=fechar, answers `req_nogueira_1968=recusar`, `req_senghor_1972=recusar` | arrived `abril` (no negotiable contact flag) |
| `punho` | "hardline" picks (p_santa_maria dura, t0_cassanje esmagar, t0_marco esperar, **t0_abrilada assume**, t1_chegada defender, t1_onu rejeitar, t2_goa resistir, t2_balanco censura, **t3_estudantes recuar**, …, t23 nogueira, t24 fechar, t25 autorizar, t26 rejeitar, t27 recusar, t28 reprimir, **t29 resistir**) + answers req_milicias=sim, req_pide=sim, req_nogueira_183=recusar, req_nogueira_udi=recusar, req_nogueira_226=rejeitar, req_nogueira_1968=recusar, req_aida_desertores=rigor, req_aida_1971=rigor, req_senghor_1972=recusar, req_mendes_1973=reprimir | epilogue **punho** at turn 29; hard 23, risk 48, reserves 8,656 |
| `junta` | same hardline profile but t0_abrilada=purga, t3_estudantes=reprimir → risk 63 ≥ 55 | epilogue **junta** at turn 29 |
| `junta` (hard<6 branch) | reform picks + t29_abril=resistir | epilogue **junta** (hard 4, risk 47) |
| `democracia1976` | arrival `democracia` + moderate PREC picks (governo_moderado, compromisso_belém, moderar_11_marco, pacto_eleicoes, respeitar_urnas, integrar, defender_legalidade, nove_vitoria, constituicao_compromisso, eleicoes_1976; alt picks republica_legal / pacto_norte_alt / conter_radicais / unidade_nacional) + answers tolerar, negociar, limitar, moderar, governar_ps, acolher, legalidade, pacto_norte, compromisso, eleicoes | **democracia1976** (A República dos Cravos), reserves 9,037 |
| `presidencialismo-spinolista` | moderate + p30_majoria=apoiar_spinola, p33_25_novembro=negociar_25 (alts prec_restauracao=republica_legal, prec_ordem_conservadora=pacto_norte_alt) | **presidencialismo-spinolista** |
| `ordem-conservadora` | moderate + **p34_constituicao=constituicao_revisao** | **ordem-conservadora** |
| `republica-popular` | moderate + **p33_25_novembro=apoiar_radicais** | **republica-popular** |
| `guerra-civil` | moderate with p30_majoria=apoiar_spinola, p32_descolonizacao=aquartelar, p33_verao_quente=mobilizar_esquerda, prec_ordem_conservadora=ordem_restaurada; answers pcp=excluir, descolonizacao=reter, seguranca=dissolver, economia=travar, resultados=governar_ps, retornados=campos, verao=mobilizar, norte=proteger_igreja, constituicao=compromisso, presidencia=eleicoes | **guerra-civil** |

Arrival × PREC-scenario matrix (3 × 5): **every arrival gives the same PREC ending for the same PREC decisions** (`democracia1976`, `presidencialismo-spinolista`, `ordem-conservadora`, `republica-popular`, `guerra-civil` respectively). Arrival only shifts starting currents slightly and adds one epilogue seed.

### 2.2 Alternative events — natural triggers, all choices, once-only

| Event | Natural seed | Turn | Choices verified | Once-only |
|---|---|---|---|---|
| alt_causa_do_rei | 33 | 27 | tolerar / consultar / reprimir | yes |
| alt_greve_do_tejo | 3 | 28 | reprimir / negociar / esperar | yes |
| alt_igreja_na_rua | 1 | 26 | dialogar / proibir / tolerar | yes |
| alt_colonos_levantados | 1 | 18 | firme / negociar / ceder | yes |
| alt_frente_democratica | 107 | 20 | legalizar / dialogar / reprimir | yes |
| alt_liga_da_nacao | 1 | 19 | proibir / tolerar / canalizar | yes |
| prec_restauracao | 1 | 31 | restauracao / presidencia_forte / republica_legal | yes |
| prec_ordem_conservadora | 1 | 32 | ordem_restaurada / legalidade_norte / pacto_norte_alt | yes |
| prec_republica_popular | 1 | 33 | poder_popular / conter_radicais / acordo_trabalhadores | yes |
| prec_guerra_civil | 1 | 34 | unidade_nacional / lei_marcial / autogestao | yes |

300 random runs fire: colonos 135, liga 150, igreja 207, greve 45, causa_do_rei 11, frente_democratica **1**; PREC: restauracao 79, ordem_conservadora 69, republica_popular 186, guerra_civil 24.

### 2.3 Operations (engine coverage, baseline `d70f78d`)

`op_norte` ok; `op_sanzalas` sets `psicoSanzalas`/`psicoAtivaAte=3`; `op_comandos` ok; `op_fronteira` sets flags, second launch at t4 → "Já foi lançada"; `op_aldeamentos` **flag undefined**; `op_guine_patrulhas` Guiné control +2.20, guerrilla −1.40 vs no-op; `op_tridente` sets `tridenteFeito`/`tridenteRetiradaEm=10`, withdrawal warning at t10; `op_aguia` sets `aguiaFeita`, Mozambique control +3.20; `op_grifo` Guiné +0.60 / −0.91; `op_africanizacao` **flag undefined**; `op_tete` sets `sectorF`; `op_mar_verde` sets `marVerdeFeito`, warning, Internacional −1.20; `op_no_gordio` sets `noGordioFeito`, warning, Mozambique control +2.40; `op_marosca` secret at t27, exposed at t28 (`maroscaExposta=true`, `maroscaSegredo=false`) with Tete warning. All blocked reasons checked for before/after period, insufficient troops, missing axis/branch thresholds.

---

## 3. Bugs and problems (ordered by severity)

### HIGH

**H1 — The war model and the Treasury are largely disconnected from outcomes; both "lose everything for free" and "spend 900k troops into −180,000 contos" reach the same political endings.**
- Do-nothing profile (`trajectory.ts` A: refuse all requests, 0 contingent, no operations): reserves rise to **16,992**, Angola collapses to **control 8 / guerrilla 100 / support 4** by 1964 and stays there; coup risk peaks at **52**, no political crisis triggers. Combined probe (`probe-extra.ts`: reform scene picks + refuse every request + 0 contingent + no operations + moderate PREC picks/answers): arrives `democracia`, ends **A República dos Cravos** (`democracia1976`) with **16,677** unspent reserves, risk 42 and Angola **8/100**.
- Max-exhaust profile (D: 30k every turn + all ops, 50/30/20 mix): **909k troops** by 1974, reserves **−180,853** (negative from turn 2), yet Angola is 98/4/79 and the run still reaches PREC and an ending. Bankruptcy only applies Economia −6 / Autoridade −2 per quarter (`engine.ts` baseline ~L487-491); since meters clamp at 0 there is no further consequence, no spending constraint, and reserves are unbounded below.
- In the 48-run strategy grid, **every** reform-scene run arrives `democracia` and **every** hardline-scene run gets `punho` regardless of refusing everything/passive war or granting everything/max-exhaust war (summary: `{democracia: 16, punho: 20, abril: 16, junta: 12}`).
- `computeEndingId` (`src/content/era1961/endings.ts` L114-138) reads only flags and `coupRisk`; no theatre value, no reserves, no casualties. `computePrecEndingId` ignores legacy state entirely except converted currents.
- **Suggestion:** make the 1961–74 arrival and PREC starting currents/legitimacy depend on war outcomes (e.g., collapsed Angola/Guiné/Mozambique, debt ratio, casualties), cap or index troop upkeep, make negative reserves force cuts (block operations/contingent, fire ministers, raise taxes), and give total military collapse its own crisis/ending family.

**H2 — PREC ending logic is dominated by a few final-period flags, ignores some late choices, and can contradict the final report.**
- In 214 random runs reaching PREC, **134 (63%) changed ending during the last period alone** (`prec-analysis.ts`): 49 republica-popular→ordem-conservadora, 34 democracia1976→ordem-conservadora, 24 presidencialismo→ordem-conservadora, 14 republica-popular→presidencialismo, 6 presidencialismo→guerra-civil, 5 democracia1976→presidencialismo, 1 democracia1976→republica-popular, 1 guerra-civil→presidencialismo.
- Trigger distribution (`src/content/era1974/endings.ts` L97-150): **ordem-conservadora 110/214, of which 108 come from the single `precConstituicaoConservadora` flag** (choosing "Rever o texto para travar nacionalizações…" at `p34_constituicao` or the matching final request). **presidencialismo 42: 30 from `precPresidenteForte`**, 8 `precCoroaAceita`, 4 `precSpinolaForte`. **democracia1976 24: all 24 via the default fallback** (no positive condition required). Guerra-civil 18: 9 `precLeiMarcial` (alt), 5 mobilização+ordem, 3 radicais+ordem, 1 currents. Republica-popular 20: 11 `precPoderPopular` (alt), 6 radicais, 3 const. revolucionária.
- **Strongman after 25 November victory is ignored.** Full run (`prec-analysis.ts`): moderate path with `p33_25_novembro=nove_vitoria`, then final scene `presidente_forte_1976` + request `req_prec_presidencia=presidente` → flags `precNoveVitoria=true, precPresidenteForte=true, precEleicoes1976` unset → ending **`democracia1976`** (because the president-forte branches require `!noke`), while the final report says: *"O novo Presidente recebeu poderes excepcionais e governa com um executivo militarizado. A ordem voltou às ruas e a economia estabilizou; a democracia nasceu com um tutor."* The epilogue "A República dos Cravos" then describes PS winning and Eanes as a pluralist president. Same with the `prec_restauracao` alt choice `presidencia_forte` if 25 Nov was won. Random runs that won 25 Nov ended: 23 democracia1976, 30 ordem-conservadora, 6 republica-popular, 1 presidencialismo, 1 guerra-civil.
- **Conservative revision after a radical 25 Nov victory** gives `ordem-conservadora` (probe), and `precLeiMarcial` beats `precNoveVitoria` (`guerra-civil`) because rule order in `computePrecEndingId` trumps later events. `precConstituicaoRevolucionaria`/`precEleicoesAdiadas` are silently ignored (fall back to `democracia1976`) whenever comunistas < 52 or 25 Nov was won.
- **Suggestion:** compute PREC endings from the full PREC record and currents with coherent precedence; do not let `!noke` silently cancel later strongman/revision choices — either honour them (presidencialismo/ordem) or block those options in the UI when inconsistent; add tests asserting report narrative and ending agree; rebalance so `democracia1976` requires positive democratic choices rather than being the fallback.

### MEDIUM

**M1 — Mobile 390×844 @ 132% text: horizontal overflow in PREC screens (briefing, scenes, PrecCouncil, report) and PREC epilogue.**
- Probe (`/tmp/opencode/qa-mobile-overflow-probe.log`, 390 px viewport): `briefing_31` and `warroom_prec_31` → `scrollWidth 399` vs `innerWidth 390`; `ending_prec_democracia1976` → `scrollWidth 401`. Widest elements: `.topbar-office` right edge 399 / 401 (text block 336–337 px wide + seal/padding). In mobile emulation Chrome expands the layout viewport to 399/401 and scales the page down slightly; the topbar period is visibly cut off ("Governo Provisóri…", screenshot `/tmp/opencode/qa-shots/m-prec-briefing-31.png`, also `m-epilogue-prec.png`).
- Non-PREC screens (`briefing_12`, `warroom_t1`) are exactly 390/390, so this is specific to the long PREC labels ("Livro VI · O 11 de Março", "outubro de 1974 — março de 1975", "dezembro de 1975 — abril de 1976").
- Files: `src/ui/TopBar.tsx` L29-43 (`topbar-office`), `src/ui/styles.css` mobile topbar rules.
- **Fix:** allow `min-width:0`, wrapping or truncation with title on `.topbar-chapter/.topbar-period` inside `.topbar-office`, and add a proof check on PREC 31 + PREC epilogue at 390 px / 132%.

**M2 — The 1976 PREC epilogues use 1974 labels and footer.**
- All five PREC endings render: seeds heading **"O que fica para depois de 1974"** / EN "What remains after 1974"; state heading **"Estado do País em 1974"** / "State of the country in 1974"; footer **"Fim da era 1961–1974. Treze anos de governo, três frentes de guerra e uma revolução que mudou Portugal."** (untranslated in EN too). Evidence: `qa-ui-endings-report.json` for all 7 endings; screenshot `epilogue-democracia1976-pt.png`.
- Cause: `src/ui/Screens.tsx` L433 `t('ep.seeds')`, L442 `t('ep.state')`, L493-495 hardcoded footer; `src/i18n.tsx` L166-167.

**M3 — English mode: "Interface: English" is only partly true for chrome; some dynamic ending content is dropped in EN.**
- Verified in EN DOM (`qa-ui-lang-persist-report.json`):
  - TopBar buttons **"Guardar"**, **"Menu"** remain PT (`TopBar.tsx` L74-78; the `tb.save`/`tb.menu` dictionary keys exist but are unused); `document.title` and the live-region message stay PT after switching to EN (`App.tsx` L140-165).
  - WarRoom EN: section sub, panel leads, budget labels ("Pedidos respondidos (0)", "Novo contingente…", "Manutenção das tropas…"), Angola stats ("Controlo", "Guerrilha", "Apoio", "Equipamento"), contingente heading/paragraph, doctrine/branch subheads/names/hints, fit line, and the **validation warning** ("Falta responder ao pedido «Guias e soldados angolanos».") are PT. Blocked operation notes mix languages: `"Unavailable: Requires Acção psicológica ≥ 35%."` (`WarRoom.tsx` L378 only translates the "Requer" prefix).
  - Briefing EN: h1 period, eyebrow ("Quarter opening · O Ano Horrível · I"), situation captions, bond notes, newspaper top/foot PT; next-turn labels mix PT period abbreviations ("Advance to Jan–Abr 1965 →").
  - Report EN: war-stat and casualty labels ("Controlo do Estado", "Militares portugueses mortos"…), cost-total sentence, indicator labels (always `METER_LABELS` PT: "Economia", "Autoridade"…, "Reservas do Tesouro"), eyebrow "…— Relatório do trimestre" PT.
  - PrecCouncil EN: opening warning PT ("Falta responder ao pedido «O COPCON e a ordem nas ruas»."); PREC report/eyebrow period labels PT; next label "Advance to Abr–Jul 1975 →".
  - Epilogue EN: meter labels and casualty labels PT, "Reservas do Tesouro", successor seeds title "O que espera o sucessor", `aria-label="A sucessão de 1968"`, footer PT, while the narrative is translated and no `en-note` is shown.
  - New-game confirmation modal and several `aria-label`s are PT-only (`App.tsx` L531-547).
  - Narrative fallback (expected from README): 12 requests of turns 24–29 un-translated (63/75 EN; shows `· PT`), 90/91 scenes, 10 alt events, archive, private/bond notes; prologue scene is translated. Visible `en-note` appears on scene/report/PREC council where expected.
  - **Dynamic ending extras are dropped in EN:** `endingInLang` (`src/content/era1961/en.ts` L1010-1017) replaces `paragraphs`/`seeds` wholesale with `EN_ENDINGS[id]`, discarding the PT additions from `getEnding`/`getPrecEnding` (e.g. PT 4–5 seeds vs EN 3 for every PREC/dark ending; PT 7 vs EN 3 in `lang-coverage.ts` probe; the "1974. …escolas e professores…" composed clause and flag-specific seeds are missing in EN).

**M4 — The first click on "next-turn" / "Abrir o Conselho" within 400–450 ms of page load is silently dropped.**
- `App.tsx` L87-88 initialises `lastAdvanceRef = useRef(0)` / `lastCouncilRef = useRef(0)`, and L301 / L277 compare `performance.now() - ref < 450 / 400`, so any click early after boot is treated as a double-click.
- Repro/evidence: fresh page boot + Continuar + click next-turn at `performance.now() = 97–141 ms` → click ignored in **5/5** arrival saves (`firstNextIgnored=true`, `qa-ui-endings-report.json`), and PREC briefing CTA similarly ignored once (`precCtaFirstIgnored=true`). All five "arrivals" needed a second click. Fast reload-and-continue players (or the first automated click) lose the click without feedback.
- **Fix:** initialise refs to `-Infinity` or gate on a real previous-click timestamp.

**M5 — WarRoom footer makes a false claim from 1963/1964 onward and is never translated.**
- `WarRoom.tsx` L420-423 always shows: *"Guiné e Moçambique continuam sem luta armada aberta neste período — mas o que aqui se decide pesa lá também. Máximo de 2 operações por trimestre."*
- Probe on the turn-12 (Jan–Abr 1965) war-room: briefing already shows both the Guiné and Moçambique cards (`guine:1, moz:1`) and war-room DOM still prints that sentence (and no Guinea/Mozambique operation or control panel). Output: `/tmp/opencode/warroom-1965-probe.mjs`.

**M6 — Baseline operation requirement labels show wrong years for the 1969–74 annual turns** (fixed after baseline in `b2118ea`; logged for completeness).
- `src/content/era1961/operations.ts` L236-238: `yearOfTurn = 1961 + Math.floor(turn / 3)` → probe: `op_mar_verde` "Guiné · 1969", `op_no_gordio` "Moçambique · 1969", `op_marosca` "Moçambique · 1970" (true years 1970, 1970, 1972).

**M7 — The player's explicit advice in "A Cadeira Vazia" (turn 23) has no effect on the successor.**
- `scenes.ts` L2177-2198: choices `caetano`, `nogueira`, `silencio` set `aconselhouCaetano/Nogueira/Silencio`, none of which is read anywhere (`flags-scan.ts`). The successor is computed from the record only (`computeSuccessor`, `endings.ts` L323-339).
- Concrete mismatch: reform-pick profiles choose `t23_cadeira_vazia: 'caetano'` yet 1969 opens under **Adriano Moreira**; hardline picks choose `nogueira` → Nogueira, but a junta-ending run with reform flags gets successor **Adriano Moreira** (see `qa-ui-endings` saves). Also strategy-grid reform/max-exhaust runs have 1968 successor **General Deslandes** (military tutelage) yet still reach the 1974 `democracia` arrival.

### LOW

**L1 — PREC has hidden reserve costs and frozen reserve accounting.** `req_prec_retornados` option `acolher` secretly deducts **−150** reserves (`requests.ts` L317) and `p32_descolonizacao` option `integrar` deducts **−100** (`scenes.ts` L357), but PREC UI shows only "Decisão política" with no cost, PREC has no income/upkeep (`resolvePrecTurn`: reserves delta 0 on ordinary periods; probe `precDriftReserves=0`), and the TopBar/epilogue still display Tesouro/Reservas (e.g. natural run ends with 9,037 "milhares de contos" in 1976). Either surface the cost or remove the currency in PREC.

**L2 — Text/history slips in PREC content** (not caught by the AO90 test):
- `src/content/era1974/scenes.ts` L82: "reunirem-se **emLisboa**" (missing space).
- `src/content/era1974/scenes.ts` L69: "conspiração entre **capitanes** e generais" (Spanish; should be "capitães").
- `src/content/era1974/altEvents.ts` L94: "respeito **pela Portugal** cristão" (should be "pelo Portugal cristão").
- `src/content/era1974/scenes.ts` L532: "**Senhora Presidente**, esta Constituição…" spoken by "Deputada constituinte" (gender/address inconsistent with the Head of Government; the 1975 Constituent Assembly president was Henrique de Barros).
- `src/content/era1974/scenes.ts` L26-29 & `era1974/requests.ts` req_prec_pcp: Costa Gomes is styled "Presidente da República interino" in May 1974 / "Presidente da República" in the Abr–Set 1974 period; the dossier (`research/history/2026-12-16-dossier-prec-1974-1976.md` L54) has Spínola as President 15 May–30 Sep 1974 and Costa Gomes from 30 Sep.

**L3 — Dead flags / dead data.**
- `planoSenghorAceite` is read in `endings.ts` L231 for an extra seed but never written anywhere (that epilogue seed can never appear).
- `OPERATIONS.flag` (`operations.ts` L84/135/166) is never consumed by the engine; `op_aldeamentos` and `op_africanizacao` leave no flag (`coverage.ts`: `aldeamentos flag=undefined`, `africanizacao flag=undefined`), and `op_aguia`'s declared `flag:'aguia'` is not set (engine sets `aguiaFeita`). `tridenteFeito` and `aguiaFeita` are written but never read by endings/reports/triggers. `op_africanizacao`'s text promises "prepara um Exército mais africano" but has only a same-turn `effortBonus` and no lasting effect.
- 89 flags written but never statically read (`qa-flags-scan.log`), mostly choice-decoration flags (`aconselhou*`, `santaMaria*`, `tridente*`, `prec30governo`, `precPactoEleicoes`, `precCostaGomes`, `precPcpTolerado`, etc.). Only 39 reform flags, 26 hard flags, request-answer flags and a small set of trigger flags drive endings/events.

**L4 — SceneView briefly over-reveals the next scene on mount.** `revealed` state (`SceneView.tsx` L58-68) is reset in an effect after render, so a new scene first renders with the previous scene's revealed count. Probe (`/tmp/opencode/scene-flash-probe.mjs`): on entering "O Norte de Angola" the DOM mutated 3 beats → 1 beat in 10 ms; during automation on `priv_t3` choice buttons were present then gone within ~8 ms and on `p31_pacto_eleicoes` Playwright resolved a choice button that was then detached. A fast double-click could land on a transient choice. Key SceneView by `scene.id`/reset `revealed` during render (or use a keyed child).

**L5 — Persistence of transient progress.** Reload inside a scene restarts beat reveal at 1 (3 beats → 1); after reaching the outcome panel reload shows the interlude again (`resumedAfterOutcomeShowsInterludeAgain=true`); reload in war-room/PrecCouncil resets orders (`answered 0/2` because `orders` is local state). Acceptable for state-only autosave but worth a tooltip/UX note or persisting `orders`.

**L6 — Turn-29 report CTA wording is inconsistent.** For `abril`/`acordo`/`democracia` the button says "Avançar para Abr–Set 1974 →" and jumps into Book VI; for `punho`/`junta` it says "Fechar o Livro V →" (`ReportView.tsx`). Clearer: "Fechar o Livro V e abrir o Livro VI →" or consistent "Concluir 1974".

---

## 4. Balance and player feel

### 4.1 Treasury / economy / requests / operations
- **Requests are cheap, not "meaningful budget pressure".** Across turns 0–29 the most expensive option of every request totals **3,515 thousand contos**; choosing the cheapest/refusal is **0** in every single request (`strategy-grid.ts`). Base income over 30 legacy turns is **18,000** (+1,680 with the 1966 IT tax for 14 turns) plus 2,600 start. Granting literally everything leaves 13,162 (passive), 5,522 (modest army) or 2,182 (modest + all historical ops). Only troop/contingent + operations create deficits.
- **Contingent cost is the only real sink and it is uncapped.** Each 5k contingent costs 125 up front plus 60 every quarter thereafter (upkeep 12/k). Selecting 30k every turn gives 909k troops by 1974, −180,853 reserves, yet is allowed and only warned about. Conversely 25k total (modest plan) cannot hold Angola and collapses to 8/100/4, with 5–9k reserves unspent at the end. There is no useful middle: with 44k troops (profile C, historical-like ops) Angola still fell from 84 control (1963) to 20/100 by 1974 and reserves went to −3,008. Random play always picks avg 12.5k/quarter → 300/300 runs end in debt and average 98.0 control / 4.3 guerrilla in Angola.
- **Bankruptcy is nearly free**: −6 Economia/−2 Autoridade per quarter; Economia still drifts up +0.4/q and random final average is 1.3, yet random endings are distributed normally (including 24 A República dos Cravos, 62 democracia arrivals).
- **Operations**: 14 ops, costs 70–280, effects are mostly small or situational; only Mar Verde/Nó Górdio/Marosca leave explicit warning/seed records; two (`op_aldeamentos`, `op_africanizacao`) leave no flag at all. Ops never change endings except indirectly through meters (mostly too small to matter against drift).
- **Requests vs ending**: with reform scene picks, granting the first option of every request raises the reform score 32→40 and the hard score 2→5 (still far below the hardline 20–22); refusing every request leaves reform at 32 when scene picks are reformist (threshold for `democracia` is 16). Requests are therefore never needed to unlock the "best" arrival — a player can refuse every letter, watch Angola collapse, and still be offered A Democracia Conquistada by clicking the right final scene option.
- **Recommendation**: give requests and operations visible downstream political weight (e.g. governors/army loyalty, coup risk, success or failure of negotiation, PREC starting legitimacy); cap/ration troops or make upkeep progressive; make debt trigger forced cuts or a crisis; show option effects as qualitative hints so choices feel informed rather than guessed.

### 4.2 Meters, coup risk, endings response
- Do-nothing run ends with meters Economia 66, Autoridade 83, Exército 52, Opinião 34, Internacional 5, Ordem 77, risk 47 — losing every theatre yields no coup and no special ending. Opinião stayed 34 despite >200 dead soldiers and >4,300 estimated civilian deaths per quarter because drift (+1.2 − deaths×0.005…) is tiny relative to choice effects.
- `coupRisk` uses only meters + a few flags (`endings.ts` L16-27): it ignores war collapse, debt size (except via meter floors), and the 1968 interim outcome is recalculated separately from 1974 arrival, allowing "Deslandes installed in 1968 → democracia in 1974" and "reformist scenes + Resistir in 1974 → A Junta Militar" (because hard<6).
- Endings are deterministic and all reachable — good — but the mapping from play to outcome is mostly: scene stance (reform/hard) + final t29 choice + a couple of PREC flags. War-room orders moved no arrival in 48 grid runs and changed only the PREC ending in a few click-first/click-last max-exhaust runs.

### 4.3 PREC decisions — trade-offs and "hardness"
- 214/300 random runs reach PREC. Distribution: ordem-conservadora 110 (36.7% of all runs), presidencialismo-spinolista 42 (14.0%), punho 48 (16.0%), junta 38 (12.7%), democracia1976 24 (8.0%), republica-popular 20 (6.7%), guerra-civil 18 (6.0%). Dark epilogues `punho`/`junta` together 28.7%.
- **Not balanced as "five equal paths":** `ordem-conservadora` is almost a one-click outcome (108/110 via the single final `precConstituicaoConservadora` flag); `presidencialismo` is mostly the final `presidente_forte_1976`/`presidente` choice (30/42); `democracia1976` is the default fallback and never requires positive choices; only `guerra-civil` requires a real combination (lei marcial alt, or mobilização + ordem/apoiO, or radicais + ordem, or both poles ≥ thresholds) and is rarest (18/214).
- **The last period overshoots the earlier four (63% of runs flip at turn 34)** — the campaign feels like it is decided by the final constitution/election clicks rather than accumulated choices.
- **Currents saturate and often do not decide anything:** across 214 PREC runs republicanos ended "em ruptura" (≥80) in 124 runs (58%), comunistas in 107 (50%), católicos ≥65 in 153 (71%; 20 ≥80); yet endings are mostly flag-driven. `driftEra1974Sentiments` adds at most ~1–2/period, whereas choices apply ±4–9 directly; the visible bars mostly mirror the last choices.
- **Contradictions:** see H2 (strongman after 25 Nov → A República dos Cravos while report describes a tutelary president; conservative revision after radical victory → Ordem Restaurada; revolutionary constitution ignored unless currents thresholds/conditions).

### 4.4 Pacing, reading load and feedback
- One full turn is readable but heavy: 35 briefings (3 newspaper columns + 4–5 memo paragraphs + agenda), 81 scenes with 189 beats in the natural run, 624 clicks (beat → choice → interlude → outcome per scene). With normal motion, Playwright waited ~0.9 s for each outcome panel to become visible; the natural run took 54 s only under `reduceMotion`.
- Epilogue: 83 history choices (~5,458 chars), 434-word private epilogue delivered as **one single paragraph** (2,228 chars, 40 sentences covering 24 private scenes + 8 years of household events), successor card + seeds + state grid. It is a wall of text at the end and deserves splitting/paragraphing or a collapsible "A casa de São Bento" recap.
- Consequence feedback: scene outcomes are narrated well and interlude beats give consequences a face; requests produce delayed letters (well received in briefings). However exact numeric effects of scene choices are never shown (meters jump silently in the topbar); reports show only rounded integer deltas (small ±0.3–0.8 moves show as 0); PREC offers no forecast of effects on currents; hidden PREC reserve costs are invisible. Players will often not understand why a meter or ending happened.

---

## 5. What works well
- **Stability**: 0 console errors, 0 invalid states, 0 overflow at 1440×900, 0 broken images across the whole natural run, all endings, PREC flow and operations tests; 64/64 tests + a11y audit green.
- **Narrative craft**: scenes read well, period voice consistent, beat-by-beat with portraits and interludes; private-life threads and the cast of aides/ministers show up in letters and outcomes; typos are rare for the volume (~80k+ words).
- **Breadth and reachability**: all 75 requests / 217 options, 81 scripted scenes, 10 alt events, 14 operations, 5 arrivals, 7 final endings, 4 successors all reachable and verified in engine; PREC has 5 periods, 10 scenes/decisions, 6 currents and 4 alternative events, with all four PREC event texts written.
- **UX mechanics**: PREC briefing removes war/private cards cleanly; PrecCouncil keeps the 2-decision rhythm and shows 6 currents; autosave works at every phase incl. PREC; corrupt-save recovery (bad JSON, old version, missing PREC currents) is clean; Guardar toast works; language setting persists; mobile layout is solid at 390 px/132% except the PREC topbar overflow; reduced-motion speeds everything up.
- **Operations UI**: requirement gating is live and legible, max-2 limit and budget arithmetic are correct, selecting ops updates forecast and report echoes.
- **Documentation**: README claims on coverage mostly match the code (64 tests, 11 a11y checks, 63/75 EN requests at baseline, etc.).

---

## 6. Recommended next fixes (prioritized)
1. **(P0) Reconnect war/Treasury to politics**: tie 1961–74 arrivals, coup risk and PREC starting currents to theatre control/guerrilla, debt and casualties; make negative reserves bite (forced cuts/crisis); cap or price contingents progressively; give `op_africanizacao`/`op_aldeamentos` real lasting effects (or remove dead `flag` fields).
2. **(P0) Repair PREC ending computation**: honour 25 Nov victory consistently with later strongman/election choices; remove hidden `!noke` cancellations; require positive conditions for `democracia1976`; stop the single final revision flag from overriding four periods (weight prior flags/currents or limit it to non-opposed paths); make report narrative and ending agree; add table tests for `(noke, presidente_forte, eleicoes/revisao)` etc.
3. **(P1) Mobile topbar overflow in PREC** (M1) + proof checks at 390 px/132% for PREC briefing, council and epilogue; no fixed waits.
4. **(P1) PREC epilogue labels/footer + EN localisation of chrome and dynamic ending extras** (M2, M3): use PREC-specific headings/footer ("depois de 1976", "Estado do país em 1976", era 1961–1976), translate TopBar Guardar/Menu, war-room/report/epilogue labels, validation messages, next-turn labels; merge EN ending paragraphs/seeds with dynamic additions instead of replacing them; translate remaining 12 requests/scenes or state clearly in the UI what remains PT.
5. **(P1) First-click debounce bug** (`useRef(-Infinity)`), **(P1) stale WarRoom 1965 footer** (M5), **(P1) SceneView key to remove over-reveal flash** (L4).
6. **(P1) Make the t23 advice matter or remove the choice** (M7); show how successor aligns with record; avoid "Deslandes 1968 → Democracia 1974" contradictions.
7. **(P2) PREC UX**: show reserve costs or drop the reserve currency from PREC; forecast/telegraph consequences (qualitative hints); balance order-conservadora/spinola/popular/democracy paths; add epilogue paragraphing for the private recap; fix typos and Costa Gomes title/date (L2); change CTA wording at turn 29 (L6).

---

## 7. Reproduction notes
- Baseline snapshot: `/tmp/opencode/gc-d70f78d` (git archive of `d70f78d` + symlinked `node_modules`). Build + preview there; all baseline logs in `/tmp/opencode/qa-*.log|json`.
- Engine: `npx vite-node scripts/qa/playthrough.ts 300`, `trajectory.ts`, `reach-endings.ts -v`, `strategy-grid.ts`, `coverage.ts`, `prec-analysis.ts`, `lang-coverage.ts`, `make-qa-saves.ts`, `flags-scan.ts`.
- UI: `node scripts/qa/ui-natural-run.mjs`, `ui-endings.mjs`, `ui-lang-persist.mjs`, `ui-ops.mjs`, `ui-mobile.mjs` against `QA_URL=http://127.0.0.1:4180/` (serving the baseline build).
- Saves use `localStorage` keys `guerra-colonial-save-v1` (state version 3 at baseline) and `guerra-colonial-settings-v1`; injected epilogue saves are generated from natural engine runs in `make-qa-saves.ts`.
- Not tested: Tauri desktop window, screen-reader speech, real audio listening, real low-end mobile hardware, browsers other than Chromium, and the concurrent post-baseline commits below.

---

## 8. Post-baseline delta (for awareness — not re-audited)
During this audit the shared repo advanced beyond `d70f78d`:
- `b2118ea` (23:17) Operations dossier + **fixes `yearOfTurn`** (M6) and op anchors/notes (`op_comandos` 1961–62, BCav 490, Grifo AB2).
- `9460d03` (23:30) **English requests turns 24–29** (75/75 requests in EN — resolves the 12-request gap noted in M3) + theatre foundation state types/orders plans (save v4 prep).
- `1a13f72` (23:42) **Teatro de Operações core** (Tridente and Mar Verde become multi-phase theatre pilots with grades/exposure/secret funds, save v4 + v3 migration; `op_mar_verde`/`op_tridente` behaviour and costs differ from baseline, so my operation-cost and Tridente/Mar Verde assertions apply to `d70f78d` only).
- `66fe5fa` (23:46) **Teatro de Operações UI** (WarRoom plan panel, TheatreView/map, App routing, i18n keys, proof steps; new phase `theatre`).
- `6e4e5cc` (23:53) Teatro pilot verified: proof 249 shots/82 scenes/35 turns incl. Tridente + Mar Verde plan panels/theatre phases/briefing cards, docs, 75 tests + a11y.
- `798127a` (23:55) Teatro rollout 1: Águia (1965) + Nó Górdio (1970) profiles, scenes, map, portrait, engine baselines, 8 theatre tests (HEAD at the time this report was finalized).

No finding above was re-verified against these later commits; M6 and the 12-request EN gap are already fixed upstream. The remaining layout/UX/balance/logic issues (H1, H2, M1–M5, M7, L1–L6) should be re-checked against the new Teatro UI before planning fixes, especially WarRoom budget/ops text, App routing/phases and TopBar/mobile because those components were touched by the Teatro work.
