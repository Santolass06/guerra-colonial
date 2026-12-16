# Historical sentiments and alternative events — cross-era design

Status: implemented for the 1961–74 Lisbon seat and for Livro VI — PREC (1974–76), now playable; reusable schema for every future era and seat.
Decision (CEO, 2026-12-16): "não só esses acontecimentos, como seguindo a mesma linha, pegar nos sentimentos históricos (até monárquicos) e dar espaço aos eventos alternativos" and "fazer isto para todas as épocas que incluirmos, para o jogo ser dinâmico".

## 1. Model

History stays anchored on documented events. On top of that, each era has **two layers**:

1. **Historical sentiments (`sentiments`)** — named currents of the era, each 0–100, with a starting value, a PT/EN name and blurb, and a quarterly drift computed from the state's institutions, decisions and flags (never a dice roll). They are shown on the briefing card «Sentimentos históricos» with a qualitative band (Adormecido / Latente / Vivo / Mobilizado / Em ruptura), and each quarter's report names the three largest moves.
2. **Alternative events (`ALT_SCENES`)** — authored one-time scenes (`AltSceneDef`, same shape as any scene: beat-by-beat blocks, speakers, term links, choices, interlude, outcome, effects, flags) with a **trigger** over sentiments, meters and flags plus an optional turn window. When the trigger holds at the start of a council, the event is queued **before** that turn's regular scenes and never fires again (`playedScenes`).

`Effect.sentiments` lets any scene or request option shift a current directly (clamped 0–100). The engine is era-agnostic: eras supply a config (`EraSentimentConfig`), a drift function and their alternative scenes. When a new era opens (e.g., Livro VI after 25 April 1974), the campaign swaps config and scenes; no engine rewrite is needed. Tests cover a synthetic second era to keep the boundary honest.

Key files: `src/sim/sentiments.ts` (generic helpers + `AltSceneDef`), `src/content/era1961/sentiments.ts` (config + drift), `src/content/era1961/altEvents.ts` (six events), `src/content/era1974/sentiments.ts` (PREC config + blueprints). State field `sentiments` is validated by `src/sim/persist.ts` (STATE_VERSION 3). All alternative-event speakers are fictional; collective actors only, no real living person as perpetrator.

## 2. 1961–74 Lisbon seat — currents

| Current | Start | Main drift drivers (per quarter) | Opens |
|---|---:|---|---|
| Nacionalistas e base do regime | 58 | authority ≥ 55 (+0.4), hardline flags (+0.45), militia/PIDE granted (+0.15), reforms (−0.06 per reform point), army ≥ 60 (+0.2) | `alt_liga_da_nacao` |
| Católicos | 52 | dialogue with Church (+0.5), surveillance of Church (+0.35), opinion < 45 (+0.3), student repression (+0.15) | `alt_igreja_na_rua` |
| Colonos e africanistas | 48 | autonomy accepted (+0.45), negotiations 1972 (+0.5), negotiated end (+0.8), hardline/militias (+0.25/+0.3), army ≥ 58 (+0.15) | `alt_colonos_levantados` |
| Republicanos e democratas | 30 | reforms (up to +1.4), opinion < 48 (+0.35), economy < 45 (+0.3), repression (+0.2), late hardline (−0.25) | `alt_frente_democratica` |
| Socialistas e comunistas | 24 | student repression (+0.3), deserters' rigour (+0.2), economy < 48 (+0.35), opinion < 45 (+0.3), international < 35 (+0.15), Angola guerrilla ≥ 35 (+0.25) | `alt_greve_do_tejo` |
| Monárquicos e Causa do Rei | 26 | authority < 50 (+0.8), authority < 35 (+0.4), opinion < 45 (+0.3), succession turns 20+ (+0.3/+0.25), opening under weak authority (+0.25) | `alt_causa_do_rei` |

## 3. 1961–74 Lisbon seat — alternative events

| Id | Title | Window | Trigger | Choices (short) | Flags |
|---|---|---|---|---|---|
| `alt_causa_do_rei` | A causa do Rei | 8–27 | monárquicos ≥ 52 and authority < 50 | tolerate public Cause / promise a national consultation / PIDE shuts it down | `altMonarquiaTolerada` / `altMonarquiaConsulta` / `altMonarquiaReprimida` |
| `alt_greve_do_tejo` | A greve que parou o Tejo | 9–28 | socialistas ≥ 54 and (opinion < 48 or economy < 48) | army occupies docks / negotiate raises and right to strike / wait it out | `altGreveReprimida` / `altGreveNegociada` / `altGrevePassada` |
| `alt_igreja_na_rua` | A Igreja na rua | 12–28 | católicos ≥ 58 and Church/students/floods/deserters repression flag | receive commission, ease Catholic press censorship / ban procession / let it pass in silence | `altIgrejaDialogo` / `altIgrejaProibida` / `altIgrejaTolerada` |
| `alt_colonos_levantados` | Os colonos levantados | 9–28 | africanistas ≥ 58 and autonomy/negotiation/opening flag | arrest ringleaders / negotiate with representation and property guarantees / suspend autonomy | `altColonosFirme` / `altColonosNegociar` / `altColonosCeder` (+ `autonomiaSuspensa`) |
| `alt_frente_democratica` | A Frente Democrática | 10–28 | republicanos ≥ 54, socialistas ≥ 42, opinion < 52, not late hardline | tolerate and negotiate / receive delegation and study programme / arrest leaders | `altFrenteLegalizada` / `altFrenteDialogo` / `altFrenteReprimida` |
| `alt_liga_da_nacao` | A Liga da Nação | 11–27 | nacionalistas ≥ 62, reform score ≥ 5, opening/reform flag | dissolve and arrest / tolerate march / channel into União Nacional and promise firmness overseas | `altLigaProibida` / `altLigaTolerada` / `altLigaCanalizada` |

Design rules:
- Opening a path never guarantees victory: each event's choices shift currents, meters, treasury or flags and carry a written consequence; no new ending flags are consumed by the current 1961–74 endings (the five ending families stay stable), while flags are ready for the PREC chapter.
- Nobody is presented as a heroic saviour or a cartoon villain; each event gives both sides' fear (settlers, Catholics, workers, monarchists, nationalists) and shows the cost of order or openness.
- Natural reachability: across 80 seeded random playthroughs (tests/sentiments.test.ts), all six events fire at least once: Frente Democrática 61, Igreja na rua 73, Liga da Nação 39, Greve do Tejo 35, Colonos 34, Causa do Rei 2 (monarchists are deliberately the rarest path: they need sustained illegitimacy, so the Cause stays an exceptional alternative rather than a constant option). Every event is also proven reachable by a constructed state test.

## 4. PREC 1974–76 (Livro VI) — the same machinery on new currents

Dossier: `research/history/2026-12-16-dossier-prec-1974-1976.md`. Implementation: `src/content/era1974/` (`sentiments.ts` with six currents + drift, `briefings.ts`, `requests.ts` 10 decisions, `scenes.ts` 10 scenes, `altEvents.ts` 4 alternative events, `endings.ts` five endings + `computePrecEndingId`, `reports.ts`). Entry: at the end of turn 29, `abril`/`acordo`/`democracia` continue into turn 30 and convert the 1961–74 currents into the PREC ones, while `punho`/`junta` keep their 1974 dark epilogues. Periods: 30 (Abr–Set 1974), 31 (Out 1974–Mar 1975), 32 (Abr–Jul 1975), 33 (Jul–Nov 1975), 34 (Dez 1975–Abr 1976). Decision room at `src/ui/PrecCouncil.tsx`; briefing shows the PREC sentiments card; report is political (no war model).

| Current | Start | Opens (blueprint) | Post-PREC ending family |
|---|---:|---|---|
| Monárquicos e direita tradicional | 18 | `prec_restauracao` — «A Coroa como saída» (with conservadores) | `presidencialismo-spinolista` |
| Católicos | 55 | `prec_ordem_conservadora` (with conservadores, retornados) / `prec_democracia_1976` (moderate) | `ordem-conservadora` / `democracia1976` |
| Republicanos e moderados | 46 | `prec_democracia_1976` — «A República dos Cravos» | `democracia1976` |
| Comunistas e esquerda revolucionária | 44 | `prec_republica_popular` / `prec_guerra_civil` | `republica-popular` / `guerra-civil` |
| Conservadores e spinolistas | 38 | `prec_ordem_conservadora` / `prec_restauracao` / `prec_guerra_civil` | `ordem-conservadora` / `presidencialismo-spinolista` / `guerra-civil` |
| Retornados e colonos | 42 | `prec_guerra_civil` / `prec_ordem_conservadora` | `guerra-civil` / `ordem-conservadora` |

How Books I–V feed Livro VI:
- Arrival at 25 April 1974 stays graded by the five current ending families (`abril`, `acordo`, `democracia`, `punho`, `junta`); `punho`/`junta` still carry their own dark epilogues, while `abril`/`acordo`/`democracia` become the entry door into Livro VI (interim outcomes, like the 1968 succession).
- The record crosses the hinge as starting state for the PREC currents: repression, literacy/autonomy, negotiated contacts, the 1968 successor, war exhaustion and the monarchist/Catholic/socialist/republican currents all colour the first PREC turn. Pluralism is not guaranteed by arriving at April.
- PREC turns (5, per dossier): April–September 1974 («A Junta e a maioria silenciosa»), October 1974–March 1975 («O 11 de Março»), April–July 1975 («O 25 de Abril de 1975»), July–November 1975 («O Verão Quente»), December 1975–April 1976 («A Constituição»).
- Implemented PREC alternative events (one-time scenes, `PREC_ALT_SCENES`): `prec_restauracao` «A Coroa como saída» (monarchists + conservatives in a legitimacy crisis: restoration, strong presidency or republican rebuttal), `prec_ordem_conservadora` «A Marcha da Maioria Silenciosa» (Catholic North + conservatives + retornados), `prec_republica_popular` «Todo o Poder aos Trabalhadores» (communists + a radical institutional flag), `prec_guerra_civil` «O País Dividido» (both poles mobilised + order under 52 / emergency flags). `prec_democracia_1976` is the default pluralist road when no rupture flag dominates. The historical hinge events — 28 September 1974, 11 March 1975, 25 April 1975 (Constituent Assembly, 91.7% turnout), the Hot Summer attacks (attributed to ELP/MDLP/Maria da Fonte networks; counts presented as estimates, authorship contested), 25 November 1975, the 1976 Constitution and the 25 April 1976 elections — are authored fixed scenes. The monarchy enters as a genuine current through `prec_restauracao` (Crown as an authority «above the parties» in a deadlock), never as a scripted certainty.
- Content rules from the dossier still apply: no graphic depiction; "atribuídos a…", "grupos clandestinos", no single real living person as terrorist; both fears — anti-communist violence, far-left coercion and citizens' exhaustion.

## 5. Every era and seat

The same two-layer contract applies to each era/seat we include; each gets its own config + drift + alt scenes:

| Era / seat | Example currents | Example alternative events |
|---|---|---|
| Estado Novo 1933 (Lisbon) | monárquicos, integralistas, republicanos, católicos, operários/sindicalistas, latifundiários | restauração monárquica, greve geral revolucionária, pronúncia militar, concordata vs laicidade |
| 1936 / WWII (Lisbon, other seats) | germanófilos, anglófilos, nacionalistas, católicos, republicanos/exilados, monárquicos | adesão ao Eixo, invasão alemã via Espanha, restauração monárquica, acordo com os Aliados, autonomia insular |
| Colonial War 1961–74 (Lisbon — built) | nacionalistas, católicos, africanistas, republicanos, socialistas, monárquicos | six events above |
| Colonial War 1961–74 (Governor / Officer / movement seats) | colonos, assimilados, autoridades tradicionais, guerrilha, missões, exército colonial | motim de colonos, revolta de assimilados, deserção colectiva, acordo local de paz, cisão no movimento |
| PREC 1974–76 (Lisbon — config ready) | monárquicos, católicos, republicanos, comunistas, conservadores, retornados | five blueprints above |
| Democracy 1976+ (Lisbon) | monárquicos, católicos, socialistas, sociais-democratas, comunistas, retornados | presidencialismo, frente popular, revisão constitucional, restauração monárquica nas urnas |

Checklist to add an era (or a seat):
1. Define its `EraSentimentConfig` (ids, PT/EN names and blurbs, starts) in `src/content/<era>/sentiments.ts`.
2. Write its drift function from its own meters/flags; keep every current reachable and bounded 0–100.
3. Author its `AltSceneDef[]` with explicit triggers/windows; give each choice `Effect.sentiments` and a flag; add codex entries for each current.
4. Add the era's tests (config integrity, each event reachable, natural firing across seeded runs, save validation) and include it in the briefings' card.
5. For stage transitions (1968, 1974), decide which flags/currents carry over and which reset; document in the dossier.

## 6. Verification

- `tests/sentiments.test.ts`: era configs valid (1961 and PREC), generic helpers, clamping, bands, drift, report line, six events complete, window/trigger/one-time behaviour, queue prepending, save validation, reachability of every event, synthetic-era test, natural firing across 80 seeded runs.
- `npm run check`: typecheck, ESLint 0 warnings, 54 tests in 10 suites (expected), build, a11y audit.
- `npm run proof`: briefing shows the six-current card; injected-save check drives «A causa do Rei» on screen; full 30-turn run still passes with 0 console errors / 0 overflow (alternative events that fire during the scripted path are logged).
