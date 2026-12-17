# Seats expansion — Governor, Officer, Liberation Movement (1961–76 era)

Date: 2026-12-17. Owner: Game Design + History Desk (dossier). Status: **design proposal for CEO/Lead**, no code changed. Companions: `plan/product-bible.md` §6, `plan/decisions.md` D11–D18, `plan/teatro-de-operacoes.md`, `plan/sentiments-and-alternative-events.md`, `plan/verification-plan-2026-12-17.md` (G1–G6), `research/drafts/2026-12-17-seats-research.md` (history detail + sources), `research/history/2026-12-16-*` dossiers.
Editorial rules carry over unchanged: rigour, both sides seriously, play is not endorsement, violence has weight not spectacle, real people in documented roles only, fiction flagged, PT pre-AO90 product text, EN per-item fallback, no new dependencies.

## 0. Recommendations (one screen)

**Core expansion perspectives (D18, recorded 2026-12-17 in `plan/decisions.md`):** four playable perspectives before earlier eras — (1) **Governor of a theatre**, (2) **Officer on the ground**, (3) **Liberation movement leadership**, and (4) the **rebel officer** (*oficial rebelde*: Portuguese officer turned against the regime — MFA captains' movement 1973–74, April 25 plotters, Grupo dos Nove officers, military rebels/defectors), **nested inside the Liberation movement seat** as a selectable origin/perspective or clearly linked mini-campaign. Any further perspectives (PIDE agent, settler, diplomat, missionary, foreign volunteer, etc.) are **expansions only, not core**.

1. **Order after the Lisbon core reaches G5:** (1) **Governor — Guiné, 1963–74**; (2) **Liberation movement — PAIGC, 1963–74** (then FRELIMO, MPLA), with the **rebel officer as a selectable origin inside the Movement seat** (separate content bundle, shared MFA/PREC spine, 1973–76); (3) **Officer on the ground — Moçambique, 1965–74**. The three SeatPacks deliver the four D18 perspectives and are built as **expansion packs on the same core**, before any earlier era (D18 confirmed; refines `plan/roadmap.md` line 43, which still needs the one-line amendment).
2. **First slice (V0):** Governor of Guiné, **Jan 1963 – Apr 1964, 4 quarterly turns** (Tite, OAU/UNSC 180, Cassacá, Tridente, Schulz), 10–12 scenes, 8–10 requests, 2 operations (Tridente profile reused), 3 endings. It is the cheapest seat that reuses the existing theatre model, maps, operations, request cards and briefing/report/epilogue pipeline — and it forces the shared-core work every other seat needs. Realistically **4–6 focused sessions**, not a weekend and not a full game.
3. **Architecture:** additive, not a rewrite. Bump `STATE_VERSION` 4→5; add `seatId`, `scenarioId`, `world` (AI Lisbon + world tick), optional `seat` sub-tree for non-Lisbon seats, a **seat registry** and **pack registry** (`CampaignDef = EraPack × SeatPack × Scenario`), seat-scoped content folders and EN modules, seat-aware `persist`, a phase router in `App.tsx`, and lazy-loaded packs. The Lisbon seat's fields and 98 tests stay untouched behind accessors; `README/CONTEXT` counts stay true.
4. **Seats stay 1961–76 until all three exist.** 1936–45 and 1910–26/1908 come after (D17). Cross-playthrough seeds («Memória das Campanhas») are V2 for each seat: a small typed `SeatSeed`, never a full saved game.
5. **Honest scope:** a V1 seat is a full expansion (24 turns, 32–44 scenes, 40–52 requests/decisions, 6 endings, full EN, proof, History Desk sign-off) — **8–14 sessions each**. Officer is the smallest in content but needs a new UX and a CEO decision on D11 (fictional protagonist). Do not promise all three V1s close together.

## 1. Shared-core architecture

### 1.1 Campaign model
```
CampaignDef = { id, eraId, seatId, scenarioId, packVersion, title, protagonist, calendar }
```
- **EraPack** (`era1961`, later `era1974`, `era1936`, `era1910`): world spine (chronology, office-holders, newspapers, world tick curves), shared portraits/codex/glossary, era-level theatre operation profiles and maps.
- **SeatPack** (`lisbon`, `governor`, `movement`, `officer`): runtime (orders type, resolution, report builder, ending selector, succession), state schema + validator, UI screen map, council component. One SeatPack can serve several scenarios and origins (Governor → Guiné / Angola / Moçambique; Movement → PAIGC / FRELIMO / MPLA **and origin `rebelde`**, sharing the Movement power council with a clandestine-network variant).
- **ScenarioDef**: start date/turn, protagonist, initial state, scenario content bundle (scenes, requests, briefings, operations/missions, endings, successors, currents, alt events, codex deltas, EN module).
- Registry: `src/content/registry.ts` lists packs/scenarios and lazy-loads each pack (`import()`), so the Vite bundle splits per seat instead of growing the current 1.17 MB chunk.

### 1.2 State partition (additive, Lisbon-compatible)
```ts
type SeatId = 'lisbon' | 'governor' | 'movement' | 'officer';
interface GameState {
  version: 5; seatId: SeatId; scenarioId: string;      // new; v4 saves migrate to 'lisbon'/'lisbon-1961'
  // shared kernel fields (every seat): phase, turn, sceneQueue, sceneIndex, chosenChoiceId,
  // playedScenes, flags, rngSeed, history, reports, endingId, theatreQueue, guided
  // Lisbon & world fields (existing, unchanged): meters, reservas, secretFunds, theatres, sentiments,
  // casualties, lastOrders, requests, inbox, operationProgress
  world?: WorldState;      // non-Lisbon campaigns: { lisbon: LisbonAI, clock, otherTheatres, worldFlags }
  seat?: SeatLocalState;   // discriminated by seatId: GovernorState | MovementState | OfficerState
  seedsUsed?: string[];    // ids of SeatSeeds read at campaign start
}
```
- **Lisbon seat = today's fields, wrapped unchanged** (`seat === undefined`). Accessors in `src/sim/state.ts` (`seatOf(state)`, `lisbonView(state)`) keep UI tests honest.
- **Non-Lisbon seats** keep seat-local economy/meters/requests/inbox/operations inside `seat`; they use shared `theatres` (the province's `TheatreState` is live, the other two are ticked), `flags` (namespaced), `turn/sceneQueue/reports/history/endingId/theatreQueue`.
- **Movement origin (D18):** `MovementState.origin: 'paigc' | 'rebelde'`; both origins share `unidade`, `seguranca`, `legitimidade` and the world/events spine, while the rebel origin adds fields in the same `seat` subtree (`rede`, `oficiais`, `prec`, `processo` — §4.8). `scenarioId` stays distinct (`movement-paigc-1963`, `movement-rebelde-1973`) so saves, EN modules and proof runs never mix origins.
- **Namespacing:** all new content ids, flags and face keys are prefixed (`gov_`, `mov_`, `off_`, `paigc_`); a registry test rejects duplicate scene/request/ending/portrait/codex ids across packs. Lisbon ids are never renamed.

### 1.3 Engine kernel and seat runtime
- Move the Lisbon-specific parts of `src/sim/engine.ts` into `src/content/era1961/seats/lisbon.ts` implementing:
```ts
interface SeatRuntime<S, O> {
  initial(scenario, seed): GameState;
  resolveTurn(state, orders): { state; report };     // seat resolution only
  validateOrders(state, orders): string[];
  scenesForTurn(state, turn): SceneDef[];            // incl. alt events
  requestsForTurn(state, turn): RequestDef[];
  endingFor(state): string; successorFor?(state): string;
  briefing(state, turn): BriefingSpec; reportSpec(state, report): ReportSpec;
}
```
- `src/sim/kernel.ts` owns the shared loop: request answers → seat `resolveTurn` → theatre cue queue (`theatre.ts` unchanged) → currents drift (pack config + `sentiments.ts`) → report assembly → ending check. `chooseOption/advanceScene/afterReport/beginTurn/nextTheatreCue` stay kernel functions; they consult the active pack for scene/request/ending lookups instead of importing `era1961` directly.
- `resolveTurn` keeps one entry point, dispatching on `state.seatId` to the runtime; all existing Lisbon ordering/tests stay valid (golden tests: seeded 35-turn replays byte-identical before/after refactor).
- Guard tests: `src/sim` stays DOM-free; only `src/content/registry.ts` imports content packs; no pack imports another pack's content (seed contracts excluded, §1.7).

### 1.4 Shared world simulation and AI Lisbon
For a Governor / Movement / Officer campaign the rest of the war keeps moving deterministically (`src/sim/world.ts`, no dice):
- **World tick** each turn: other theatres (`theatres` snapshots driven by historical curves from the Lisbon balance baselines + small drift from world flags), Lisbon government state (`LisbonAI`: PM by year — Salazar → Caetano/alignment variant, regime posture, war posture `firmeza | evolucionismo | negociacao`, international pressure, budget envelope), and the historical spine (fixed dated world events reused from `TURN_INFO` + world chronicle).
- **Governor ↔ Lisbon:** quarterly `Directiva de Lisboa` (ceilings, priorities, political demands) generated from `LisbonAI`; governor answers with `Pedidos a Lisboa` (credits, contingent, authority) whose outcome depends on Lisbon confidence + alignment. If a Lisbon `SeatSeed` exists (player finished Lisbon with `acordo`/`democracia`/`punho`/`junta`), posture/PM/envelope come from it; otherwise historical default.
- **Movement ↔ world:** OAU/UN/Vatican/Portuguese press facts come from the world tick plus the movement's own diplomatic actions; Portugal's province posture (`LisbonAI.warPosture`) and governor profile (if a Governor `SeatSeed` exists) modify counter-insurgency pressure.
- **No nested full simulation:** the world tick is a compact state machine (~300 LOC + data), not a second Lisbon engine. Its calibration tests compare its historical baseline against the Lisbon 300-run reference distribution (G2 outputs).

### 1.5 Content layout and namespacing
```
src/content/
  registry.ts                      # packs, scenarios, lazy loaders, id-collision guard
  era1961/                         # existing Lisbon + PREC files stay in place
    seats/lisbon/…                 # (optional later move; imports unchanged until then)
    seats/governor-guine/{scenes,requests,briefings,operations,endings,sentiments,altEvents,codex,portraits,en}.ts
    seats/movement-paigc/…
    seats/movement-rebelde/…       # origin bundle inside MovementSeatPack (reb_ ids; shared era1974/PREC spine)
    seats/officer-mocambique/…
  era1936/ era1910/                # later
src/sim/
  kernel.ts  state.ts  world.ts  persist.ts  theatre.ts  sentiments.ts
  seats/{lisbon,governor,movement,officer}.ts   # interfaces + shared local helpers
```
Operations: `theatreProfileFor(opId)` becomes `profilesForScenario(scenarioId)`; Governor Guiné sees `op_guine_patrulhas`, `op_tridente`, `op_grifo`, `op_mar_verde` + new `gov_*` profiles. Movement campaigns are their own profiles (same `OperationProfile` schema, same `TheatreView`) with movement-POV scenes, never a mirrored text hack. Codex entries carry `seat`/`era` tags; the Archive shows «Geral / Lisbon / Guiné / PAIGC» tabs.

### 1.6 Persistence, versioning, migrations
- `STATE_VERSION = 5`. `migrateV4toV5` wraps old saves: `{seatId:'lisbon', scenarioId:'lisbon-1961', ...old}` — no field moves, so migration is lossless and reversible in tests. `scenarioId` also distinguishes `lisbon-1974` (PREC start) if ever needed.
- `isValidGameState` = shared invariants + `validateSeat(scenarioId, state)` (per-pack structural/referential validation: scene queue ids exist in this pack, endings in this pack, theatre cues valid in this pack, local meters 0–100, budgets finite, no unknown seat id).
- Save keys per campaign: `guerra-colonial-save-<scenarioId>-v2` (legacy `-v1` key is read once and migrated); guided save stays Lisbon-only until another seat has a guided mode. Settings and language stay global.
- `packVersion` stored in the save; content patches never renumber existing ids. Unknown extra flags tolerated; dropped scene ids in a queue migrate to the next safe phase (`briefing`) rather than rejecting the save.
- Save-scoped tests: v4→v5 round-trip, tampered non-Lisbon saves rejected (bad seat, bad scene, bad operation progress), separate slots do not clobber Lisbon.

### 1.7 Cross-playthrough seeds («Memória das Campanhas»)
- Export at epilogue: one `SeatSeed` record written to `localStorage` (later exportable JSON):
```ts
interface SeatSeed { v: 1; eraId: '1961'; seatId: SeatId; scenarioId: string; endingId: string;
  posture: Record<string, number>;     // 4–6 named 0–100 scalars (e.g. guine: 'negociacao', 'dureza', 'obras')
  facts: Record<string, string|boolean>; // ≤12 allow-listed flags (e.g. cabralVivo, spínolaSaiu, marVerdeExposto)
  createdAt: string; summary: string }   // one-line PT/EN card text for the UI list
```
- Read only at campaign start (or at a single scripted junction), never mid-file magic: Lisbon reads governor/movement seeds into `world.lisbon` / NPC governor conditions; Governor/Movement read the Lisbon seed; Officer reads province seeds. Seeds are **optional**: absent = history's default. Seed list UI: «Memória das Campanhas» (view, toggle use, delete); `validateSeatSeed` in `persist.ts`; seeds never unlock endings by themselves.

### 1.8 UI reuse map
| Surface | Lisbon (today) | Reuse for new seats |
|---|---|---|
| `SceneView`, `Portrait`, `RichText`, `Modal`, `Archive` | as-is | as-is (codex seat tags; EN module per pack) |
| `BriefingScreen` | hardwired cards/sections | refactor to `BriefingSpec` + card registry (`war`, `sentiments`, `inbox`, `private`, seat cards: «Gabinete do Governador», «Directiva de Lisboa», «Movimento»…) |
| `WarRoom` | Lisbon council (request cards, allocation, doctrine, ops, plans) | **extract** `RequestCard`, `OperationPlanPanel`, `AllocationSlider` into shared components; `GovernorCouncil` composes them with local levers + «Pedidos a Lisboa»; `MovementCouncil` composes requests + fronts + external action; neither forks WarRoom |
| `TheatreView`/`TheatreMap` | ops | as-is for Governor (same ops) and Movement (campaign POV profiles); `Officer` mission brief/debrief reuses phase rail + verification card with a mission schema |
| `ReportView` | war/political report | `ReportSpec` sections (Governor: province war + Lisbon reply; Movement: fronts/liberated zones/diplomacy; Officer: after-action + billet) |
| `EpilogueScreen` | endings + successor + seeds | pack endings/successor cards via registry; export-seed card |
| `TopBar` | «Governo» labels | labels from pack (`Governador`, `Comando`, `Direcção`, `Companhia`); same save/menu/help/archive |
| `PrecCouncil` | PREC precedent for a seat-specific council | validates the pattern; no change |
| `StartScreen` | new / continue / guided / archive / settings | adds **Escolher assento** (seat + scenario cards; origin selector inside Movement: «Movimento de libertação» / «Oficial rebelde»; locked seats/origins hidden until built; loaded seeds badge) |

### 1.9 Content and EN pipeline
- Each pack has its own EN module (`seats/<pack>/en.ts`) following the existing per-item fallback + visible EN notice contract; parity/fallback tests per pack (`tests/i18n-<pack>.test.ts`), not inside the 4,000-line `en.ts` monolith (split `en.ts` first, per G4).
- Orthography test already scans `src`; extend the content-integrity test pattern (`tests/places.test.ts`) per pack: every request has options with consequences, every scene has an interlude, every alt event reachable, endings cover all declared ids, portraits exist per speaker, codex terms resolve.
- Writing Room style sheet + History Desk source-key per claim (quality-bar §7). No new portraits of real people without a free licence + credit (D16); fictional faces get original SVG illustrations flagged fiction.

### 1.10 Testing and proof strategy
- **Per seat V0/V1:** `tests/seat-<seat>.test.ts` (pack integrity, deterministic replay, every ending reachable by constructed state + seeded batch distribution, save round-trip/tamper, EN parity/fallback, seed export/import); `tests/seat-core.test.ts` (registry, v4→v5 migration, collision guard, Lisbon golden replays, no cross-pack imports); Lisbon's existing suites must stay green untouched.
- **Proof:** `scripts/proof-seats.mjs` (one Playwright run per seat scenario: seat select → V0 slice to epilogue → screenshots → 0 console errors / 0 overflow → mobile 390×844 @132% → keyboard-only pass on the new council and briefing cards → reduced motion on theatre/mission). `scripts/a11y-audit.mjs` covers new screens; `scripts/proof.mjs` (Lisbon) keeps running as the regression gate.
- **Gates per slice:** `npm run check` (0 lint warnings, all suites, build, a11y 0 failures) + seat proof + Game Tester independent audit (reads every text, plays all endings) + History Desk fact-check + Writing Room & Localisation cross-review (playbook §3 pairings).
- **Balance evidence:** batch script (`scripts/design/seat-<seat>-sim.ts`) 300 seeded runs; targets: all endings ≥5 %, no family >35 %, passive/max-spend runs differ, no dominant option; recorded in the seat spec.

### 1.11 Risks and counters
| Risk | Counter |
|---|---|
| Scope explosion (3 seats × provinces × movements) | One scenario per seat first; V0 before V1; provinces/factions as later scenarios on the same runtime |
| Rewriting Lisbon / breaking 98 tests | Additive state, kernel delegation, golden replays, single-writer sequencing after G1 |
| State/persist debt across seats | One `STATE_VERSION` bump now, seat validators per pack, no per-seat save shape drift |
| UI fork explosion | Extract shared request/plan/allocation primitives first; each seat adds one council component at most |
| History & reputation (movement seat, atrocities, real people) | History Desk dossiers first; fictional perpetrators; documentary restraint; both-sides review; play-is-not-endorsement framing at seat select and in codex |
| Fictional protagonist vs D11 (Officer) | Explicit CEO decision; real figures stay documented NPCs; fiction flagged in codex/start screen |
| AI Lisbon feels arbitrary or preachy | Deterministic posture model from world tick + seed; every directive cites a named character or document; qualitative feedback before numbers |
| Bundle size and proof runtime | Lazy-load packs, split EN modules; per-seat proof script instead of growing the 15-min Lisbon proof |
| Seed complexity | Only typed posture/facts allow-list; read once at start; absent = history |

## 2. Seat: Governor of a theatre

### 2.1 Recommended first: Guiné, from Jan 1963
- **Why Guiné first:** most compact, best-documented single theatre in the repo (Tite 23 Jan 1963; Cassacá 13–17 Feb 1964; Tridente 14 Jan–24 Mar 1964; UNSC 180/183; Schulz unites governor + C-in-C 20 May 1964; Grifo 28 Apr 1966; Spínola 20 May 1968; Cheche 6 Feb 1969; Jove Nov 1969; Mar Verde 21–22 Nov 1970; Cap Skiring 18 May 1972; Cabral 20 Jan 1973; Madina do Boé 24 Sep 1973; Algiers 26 Aug 1974). It owns 3 of 7 existing theatre profiles (Tridente, Grifo, Mar Verde) and 2 of 5 maps (`guine_como`, `conakry`), and pairs directly with the PAIGC seat next (same calendar, same events, opposite side).
- **Protagonist (D11):** takes office as **Vasco António Martins Rodrigues** (Governor 1962–May 1964), with Brigadeiro **Fernando Louro de Sousa** as separate C-in-C (a real institutional friction until 20 May 1964). At historical handovers the campaign keeps the **seat**: alignment decides whether the historical successor takes over (Schulz 1964, Spínola 1968, Bettencourt Rodrigues 1973) or, on heavy divergence, another real figure (or the player's governor is kept — a paid-for alternate branch). Career: dismissal, promotion (Governor of Angola/Moçambique, Minister of Ultramar, CEMGFA, PM in 1968/74) or coup/1974.

### 2.2 Fantasy and pillars
«Governar uma província de gente que não escolheu a guerra, com um orçamento que nunca chega para as guarnições, e Lisboa a mandar directivas por telegrama.» Pillars: (1) **The province is yours; the war is not** — Lisbon sets ceilings, you decide how to spend and where; (2) **Every request is a person** — administrators, commanders, missionaries, traders, chiefs, assimilated elites, PIDE delegate, settlers; (3) **Two fronts** — the sanctuaries across the border and the battle for the population; (4) **Your record is your career** — Lisbon confidence, military confidence, and the 1968/74 ladder; (5) **History is the baseline; divergence is paid for** (Senghor-style negotiation, early «Por uma Guiné Melhor», or a harder war each need sustained choices).

### 2.3 What the seat controls
Provincial budget (Lisbon envelope + local revenue + extraordinary credits requested); allocation to garrisons/quadrícula, civil works (roads, schools, health posts, wells), militias/auxiliaries, information/psychosocial action, PIDE; local administration (concelhos, chiefs/régulos, justice, labour questions); troop requests and dispositions within the province; infrastructure (picadas, airstrips, river patrols, aldeamentos/self-defence villages); operations (province-scoped, with plans/commanders/intel/funding/cover exactly as today); relations with Lisbon, C-in-C/military hierarchy, PIDE/DGS, Church/missions, settlers/companies, foreign neighbours (through Lisbon or discreetly); career.

### 2.4 Turn structure, meters, currents
- **Calendar:** quarterly 1963–68 (18 turns, aligned with Lisbon turns 6–23) + annual 1969–74 (6 turns) = **24 turns**; V0 slice = turns 1963 I – 1964 I (4).
- **Loop:** Briefing («Diário de Bissau» newspaper, «Directiva de Lisboa», PIDE note, «Correio» inbox) → «Despacho» scenes (prologue «Posse em Bissau», turn scenes, alt events) → **Conselho de Governo** (requests, budget allocation, operations, «Pedidos a Lisboa») → «Governar o trimestre» → report + theatre cues → next briefing. Ceremonies are scenes, not separate screens: posse, Conselho de Guerra, mensagem de Ano Novo, visita de ministro.
- **Live theatre:** `theatres.guine` (controlo, guerrilha, apoio, tropas, equipamento, comando) is the province model; `angola`/`mocambique` tick in `world`.
- **Seat meters (0–100):** `governo` (Lisbon confidence), `comando` (military command relation), `pide`, `colonos` (settlers & companies), `missoes` (Church/missions), `assimilados` (educated elites), plus theatre `apoio`. Local budget: `orcamento` (thousands of contos, provincial), `reserva` (secret/reserved funds).
- **Currents (era-agnostic layer, own config):** Colonos e comércio; Assimilados e elites; Autoridades tradicionais; Missões; Quadros militares (capitães); População rural. Alt events (5): motim de colonos, revolta de assimilados, deserção colectiva, acordo local de paz, cisão no movimento.

### 2.5 Reuse of theatre and operations (Governor's POV)
Reuse `OPERATIONS` filtered to Guiné with the same `OperationPlan`/`TheatreView`: `op_guine_patrulhas` (river patrols, 1963), `op_tridente` (1964 — the governor sponsors/plans it with Louro de Sousa and Cavaleiro; the retreat from Cachil is a governor-level choice), `op_grifo` (1966 — an ambush the governor authorises but does not command), `op_mar_verde` (1970 — secret; Governor Spínola is political sponsor, Lisbon authorisation required, exposure risk hits both Bissau and Lisbon). Add 2–3 governor profiles in V1: riverine/amphibious raids (Trevo/Seta/Lima, 1963), Mabecos Bravios / Madina do Boé withdrawal (1969, Cheche disaster as consequence of a river-crossing choice), «Por uma Guiné Melhor» aldeamentos/schools campaign (1968–73, public works op with `apoio`/`controlo` trade-offs). No invented named commanders: use documented roles (Cavaleiro, Calvão, Schulz, Spínola) or generic commands for abstractions.

### 2.6 Sample request and scene (V0, PT pre-AO90)
- **Request (turn 0, «O ataque a Tite»):** *Administrador de Bafatá* — «Escola e posto médico em Tite»; options: construir escola e posto (cost 28; `apoio` +2, `assimilados` +4, `governo` −1 because Lisbon sees civil spending in wartime); só posto médico (cost 12; `apoio` +1); adiar (0; delayed letter: families leave, militia recruitment stalls). Delayed letter arrives 1–2 turns later with named people, not tables.
- **Request (turn 0):** *Delegado da PIDE em Bissau* — pede fundos reservados para informadores em Conacri (grant: `reserva` −20, future intel bonus in operations, `pide` +5, `missões` −1; refuse: `pide` −5, delayed leak warning).
- **Scene sample «Posse em Bissau» (Jan 1963, prologue):** Palácio do Governo, Bissau; the C-in-C's separate chain of command, a telegram from Lisbon about the attack on the Tite barracks (23 Jan), the harbour and the heat. Choices: «Seguir de imediato para o sul» (`apoio` +2, `comando` −3), «Convocar o Conselho de Guerra em Bissau» (`comando` +3, delayed news from Tite), «Escrever primeiro a Lisboa» (`governo` +3, `apoio` −1). Outcomes restrained, no omniscient narrator.

### 2.7 Endings (6 families, PT pre-AO90)
`gov_exonerado` «Exonerado» (Lisbon confidence collapses: recalled/replaced; epilogue of what the province became); `gov_promovido` «A Escada de Lisboa» (high governo + record: Minister of Ultramar, Governor of Angola/Moçambique, CEMGFA or PM in 1968/74 — exportable seed); `gov_negociado` «A Paz da Guiné» (alternate history: Senghor/Cap Skiring path or direct contacts accepted with Lisbon's backing; ceasefire + autonomy/independence timetable; needs `governo`, `missoes`/`internacional` and low `guerrilha`); `gov_abril` «O 25 de Abril em Bissau» (historical 1974: handover to MFA/PAIGC, variants by record — dignified transition vs province in chaos); `gov_perdida` «A Província Perdida» (before 1974: most territory under PAIGC, unilateral independence recognised, governor under siege); `gov_ultimo` «O Último Governador» (Estado Novo survives via Lisbon seed `punho`/`junta`: endless war, 1970s counter-insurgency).

### 2.8 Historical office-holders and province differences
- **Guiné:** Vasco António Martins Rodrigues (Gov. 1962–20 May 1964) + C-in-C Fernando Louro de Sousa; Arnaldo Schulz (Gov.-Gen. & C-in-C, 20 May 1964–20 May 1968); António de Spínola (20 May 1968–6 Aug 1973); José Manuel Bettencourt Rodrigues (Aug 1973–26 Apr 1974); Carlos Fabião (JSN delegate, 7 May 1974).
- **Angola (V1 scenario):** Álvaro da Silva Tavares (to 23 Jun 1961), Venâncio Deslandes (23 Jun 1961–26 Sep 1962), Silvino Silvério Marques (5 Nov 1962–27 Oct 1966), Rebocho Vaz (27 Oct 1966–1 Nov 1972), Santos e Castro (1 Nov 1972–26 Apr 1974), Costa Gomes commander 1970–72. Heaviest scenario: three movements (MPLA, FNLA, UNITA from Mar 1966), Zaire/Congo sanctuaries, 1961 uprising and forced labour, coffee economy, huge territory; reuse Viriato, Sanzalas, Aldeamentos, Fronteira, Comandos, Africanização (Tete belongs to Moçambique); start 1961 I.
- **Moçambique (V1 scenario):** Sarmento Rodrigues (1961–64), Costa Almeida (1964–68), Baltasar Rebelo de Sousa (1968–70), Arantes e Oliveira (1970–72), Pimentel dos Santos (1972–74); C-in-C Carrasco, António dos Santos, Costa Gomes (1960s), Kaúlza (Mar 1970–Aug 1973), Basto Machado (1973–74). White-settler politics, Cahora Bassa/Zamco/South Africa (ALCORA), Malawi/Rhodesia/Tanzania/Zambia sanctuaries, assimilado elites; reuse Águia, Nó Górdio, Tete, Marosca; start 1964 III (Chai) or 1965.

### 2.9 Interaction with the Lisbon seat
- **Playing Governor:** `LisbonAI` sends directives and answers «Pedidos a Lisboa»; Lisbon's posture shifts with historical events (e.g., 1968 succession, 1972 Senghor refusal, 1974) and with an imported Lisbon seed. Governor dialogue never puts invented words in Salazar/Caetano's mouth beyond documented positions; cabinet ministers appear through letters/documents.
- **Playing Lisbon:** unchanged today. If a Governor seed exists, the province's NPC governor carries 1–2 conditioned letters/requests and a posture modifier (e.g., a negotiator seed opens an earlier Spínola-style contact; a hardliner seed raises settler demands), always flagged as alternate where divergent.

### 2.10 Scope estimate and V0 slice
- **V0 (Guiné 1963 I–1964 I, 4 turns):** shared core (seat registry, world tick skeleton + LisbonAI static-by-year, state v5 + migration, seat select, save slots) + pack: 4 briefings, 10–12 scenes (prologue, Tite, OAU/UNSC 180, Conselho de Guerra, Cassacá from the Portuguese side as intelligence/news, Tridente launch + Cachil retreat, Schulz handover «Fim do Livro I» cards), 8–10 requests, 2 operations (Tridente profile reused + `gov_bissau_patrulhas`), 6 currents + 2 alt events, 3 endings (`gov_exonerado`, `gov_promovido`, `gov_abril` slice variant), 12–15 codex entries, EN chrome + key items. **≈ 4–6 sessions** across Engineering/Writing/History/Art/UX.
- **V1 (Guiné 1963–74, 24 turns):** 32–40 scenes, 40–48 requests, 7–9 operations (3 reused + 2 new profiles), 6 endings, 6 currents + 5 alt events, 25–35 codex entries, full EN, Angola and Moçambique as follow-on scenarios (each 20–24 turns; 8–12 sessions apiece). **≈ 9–12 sessions** for Guiné V1.
- **V2:** seed export/import with Lisbon/PAIGC, cross-seat letters, Governor of Angola/Moçambique scenarios. **≈ 4–6 sessions** + scenarios.

## 3. Seat: Officer on the ground

### 3.1 Fantasy, pillars, and what it refuses
«Comandar uma companhia de 130 homens numa guerra que Lisboa não vê; a próxima decisão decide-se na picada, não no gabinete.» Pillars: (1) **The mission is a story, not a stat** — a plan, 2–3 decision beats, an honest after-action report; (2) **The men are the budget** — strength, morale, trust, fatigue, casualties; (3) **The line is daily** — prisoners, reprisals, aldeamentos, civilians on the road: consequences and testimony, never gore or score multipliers; (4) **Your career is the Army's** — evaluations, promotions, DL 353/73, the MFA: you can end in the coup that ends the regime; (5) **Fictional officer, documented war.**
**Refuses:** real-time combat, tactical shooter, hex map, reflexes, gore, heroic power fantasy, or a moralising narrator. It is narrative-strategy at ~5–8 minutes per mission.

### 3.2 Protagonist, setting, D11 exception
- **Recommendation:** a **fictional composite officer** (company commander, «Capitão» with an authored name and home town, flagged fiction in codex and start screen) — a deliberate, explicit **exception to D11** because real captains of 1961–74 are living or have living families and the seat puts the player in combat decisions; real generals/commanders (Spínola, Kaúlza, Costa Gomes, Cavaleiro, Calvão, Tinoco de Faria) remain documented NPCs in documented roles. **CEO sign-off required** before V0 is written.
- **Setting (recommended): Moçambique, 1965–74** (Cabo Delgado → Tete): reuses Águia, Nó Górdio, Marosca/Tete maps and profiles; clearest MFA grievance arc (Tete/ZOT, DL 353/73, 25 April 1974). Alternative if reuse beats spread: Guiné 1965–74 (Tridente/Grifo/Cheche/Jove/Mar Verde).

### 3.3 Stats and state (`seat` subtree)
`companhia`: efectivos (men), equipamento, munições, `moral` (tropa), `confianca` (men's trust in you), `disciplina` (cohesion/orders); `oficial`: `reputacao` (evaluation/career), `saude` (exhaustion); `guerra`: `populacao` (local relations), `mfa` (contacts/trust in the captains' movement from 1973); `carreira`: comissão number, posto, condecorações? (no glory stats), `processo` (inquiry/record flag for civilian harm). Currents (own 5–6): teus homens, população local, quadros da companhia, comandos superiores, memória da guerra (home front/opinion), MFA.

### 3.4 Mission structure and turn loop
- **Loop (per quarter, 1965–74):** «Ordens do comando» briefing (sector situation, mail from home, newspaper) → 1–2 scenes in the «billet» (new alferes, leave in Bissau/Lourenço Marques, a colonel's dinner, a letter) → **missão**: `MissionDef` = brief + schematic zone map + `planChoices` (approach: coluna / helitransporte / emboscada / patrulha; speed vs stealth; fire support; guides; rules of engagement) + 3–5 beats with 2–3 choices + deterministic resolution (`MissionProfile` scored like `scoreOperation`: prep, intel, men/morale, ground, orders fit; grades `falha | parcial | historico | custosa | limpa` mapped to `OpGrade` bands) → after-action report (casualties as ranges, civilian harm flag, intel, morale) → billet/debrief.
- **Reuse:** `TheatreView`'s phase rail + verification card and `TheatreMap` at zone scale; `SceneView` blocks; new `MissionBrief`/`MissionDebrief` panels only.
- **Content spec:** 2–4 decisions per mission, 4–8 blocks, no random battle rolls (exposure/intel rolls seeded only where honest).

### 3.5 Historical operations as mission arcs (Moçambique; Guiné alternates in brackets)
- 1965–66 **Águia follow-on** (Cabo Delgado patrols/ambushes; plateau population lost) [Guiné: 1965–66 Grifo corridor, 28 Apr 1966].
- 1967–68 **Sector F / Tete** — picadas, convoys, Cahora Bassa perimeter (FRELIMO Tete front opens 8 Mar 1968) [Guiné: 1968 Spínola's arrival].
- 1969–70 **Nó Górdio** (1 Jul–6 Aug 1970; >8,000 men; objectives found abandoned; 4 missions: cordon, assault on empty base, mines, withdrawal) [Guiné: Cheche 6 Feb 1969 river crossing — 47 drowned; Jove Nov 1969 ambush; Mar Verde Nov 1970 only as a DFE composite with fiction flag, or background].
- 1970–71 **Tete/ZOT** — Zambesi corridor, «aldeamentos», intelligence-led ambush [Guiné: 1972–73 Senghor ceasefire feelers, Conakry 22 Nov 1970 aftermath].
- 1972–73 **Marosca/Wiriyamu (16 Dec 1972; exposed 10 Jul 1973): documentary-only** — the player's company is not the perpetrator; missions nearby (a patrol, rumours, a missionary's letter, a debrief where documents are shredded or preserved) and a choice whether to report; no real person shown committing the massacre, no graphic description.
- 1973–74 **O Movimento** — DL 353/73, the captains' meetings, the choice to join the MFA, 25 April 1974, the uneasy aftermath (decolonisation, return home).

### 3.6 Endings (6, PT pre-AO90)
`off_rotacao` «Regresso» (tour ends, rotated home: variants promoted / passed over / changed); `off_ferido` «A Marca» (wounded/evacuated, permanent injury, what home looks like); `off_mfa` «Capitães de Abril» (joined the MFA; 25 April 1974; variants conspirator / reluctant / prisoner of the Estado Novo if the coup fails); `off_desercao` «Ausente» (desertion/refusal of an illegal order; exile or prison; historical desertion & exile context); `off_carreira` «O Exército» (professional career under the regime or in the new Army); `off_conta` «A Conta» (record of civilian harm/inquiry catches up — accountability epilogue, fictional officer, no real-case libel). Death in action may appear as a short epilogue variant of `off_ferido` — restrained, not a collectible.

### 3.7 Content volume, V0 slice
- **V0 (Moçambique 1970, 4 missions + 4 billet scenes, 3 endings, 5 missions-worth of brief/debrief):** one comissão: Cabo Delgado build-up → Nó Górdio (2 missions) → transfer to Tete; 10–12 scenes, ~400 lines/mission; **≈ 2–4 sessions**; needs D11 exception decision first.
- **V1 (1965–74):** ~20 missions + 14 billet/interlude scenes, 6 endings, 6 currents + 4 alt events, ~25 codex entries, full EN: **≈ 8–11 sessions**.
- **V2:** cross-seat seeds (Governor/Movement seeds change sector climate and orders; Officer seed adds a veteran's name to Lisbon/Governor letters), Guiné officer scenario. **≈ 3–5 sessions**.

## 4. Seat: Liberation movement leadership

### 4.1 First movement: PAIGC (Guiné & Cabo Verde, 1963–74)
Per D18 this seat carries **two origins**: the liberation movement itself (PAIGC first; then FRELIMO, MPLA) and the **oficial rebelde** (§4.8), which shares the seat runtime, origin selector and 1973–76 events spine.
- **Why PAIGC first:** best-documented party-state in the liberated zones; clear measurable arc from Tite (23 Jan 1963) to Cassacá (13–17 Feb 1964), Conakry, Madina do Boé (24 Sep 1973), recognition (UNGA 2 Nov 1973) and Algiers (26 Aug 1974); shares the Guiné theatre, calendar and events with the Governor seat (same maps and world tick, opposite POV); real protagonist per D11. **FRELIMO** (Moçambique 1964–75) second; **MPLA** (Angola 1961–75) third; **FNLA/UNITA** later (V2 mini-scenarios or rival factions inside the MPLA campaign — UNITA's war runs past 1976, so scope only the 1966–76 window).

### 4.2 Fantasy, pillars, play is not endorsement
«Dirigir um partido que é também um exército e um Estado em construção: sem capital, sem aviação, sem assento na ONU — só santuários, quadros, camponeses, rádio e as contradições dentro do próprio movimento.» Pillars: (1) **Politics commands the gun** (Cassacá 1964: party cadres lead the armed struggle); (2) **The liberated zone is the state** — schools, courts, health, people's stores, taxes, justice; (3) **Sanctuaries and diplomacy** — Conakry, OAU Liberation Committee, UN, Vatican (1 Jul 1970), Nordic/socialist support; (4) **Unity is earned** — internal rivalries, coups, splits; (5) **Both sides seriously** — Lisbon's state is an opponent with its own logic, never a caricature. Every movement-seat start screen and codex states: **play is not endorsement**; violence is shown through consequences, testimony and documents; no real living person as perpetrator of internal repression.

### 4.3 Protagonist, succession, and the 1973 rupture
- **V0/V1 protagonist:** **Amílcar Cabral** (Secretary-General 1956–1973, agronomist, *Unidade e Luta*), in Conakry/Bissau; player may act differently (D11). **20 Jan 1973 assassination (Conakry, Inocêncio Kani; PIDE complicity suspected, contested):** treated as a *historical branch*, not a fixed cutscene — it triggers when internal cohesion is low / suspicion high / security neglected (a costly choice to invest in unity and security can avoid it, flagged alternate); if it happens, succession by alignment: **Aristides Pereira** (historical), Luís Cabral, Nino Vieira, or another real cadre. Documented words only; Cabral's published writings are the source for his voice.

### 4.4 What the seat controls and turn structure
- **Controls:** political mobilisation (cadres, party sections, literacy/health/courts in liberated zones); armed fronts (south/Cantanhez, centre/Oio, east/Geba; Cabo Verde as political/diplomatic front, no armed front); sanctuaries & external support (Guinea-Conakry, OAU, socialist/Nordic aid); diplomacy (OAU, UN, Vatican, recognition); security/counter-intelligence (PIDE informers, Conakry security, dissent); internal cohesion; finance (liberated-zone taxes, external funds).
- **Calendar:** quarterly 1963–68 (18) + annual 1969–74 (6) = **24 turns**, same as Governor Guiné. **Loop:** briefing (cadre reports, front bulletins, OAU/UN news, Lisbon press) → «Comité Executivo» (decisions/requests, allocation across fronts, services, diplomacy, security) → scenes (congress, assembly, funeral, negotiation) → report (fronts, liberated zones, diplomacy, unity).
- **Meters (0–100):** `unidade` (party cohesion), `mobilizacao` (popular mobilisation), `forcas` (armed effectiveness), `zonas_libertadas`, `apoio_externo` (funds/materiel/sanctuaries), `reconhecimento` (diplomatic recognition), `seguranca` (counter-intelligence). The shared `theatres.guine` is read inverted for territorial control (what Lisbon calls `controlo` is what the movement contests).
- **Currents (own config):** camponeses, assimilados urbanos, autoridades tradicionais e religiosas, quadros armados, aliados externos, dissidentes internos (incl. Cabo Verdean vs Guinean cadre tension). Alt events (5): cisão interna (Kani-type plot), congresso contra a direcção, fome/epidemia numa zona libertada, abertura de negociações com Lisboa, intervenção estrangeira (Conacri raid POV). All speakers fictional except documented figures in documented roles.

### 4.5 Campaigns and operations (movement POV)
Reuse `OperationProfile`/`TheatreView` with movement profiles and maps: `mov_tite` «Tite» (23 Jan 1963 barracks attack); `mov_como` «Como» (defence against Tridente, Jan–Mar 1964); `mov_front_sul`/`mov_front_leste` (front expansion campaigns); `mov_conacri` «Conacri, 22 de Novembro de 1970» (Mar Verde from the receiving end: HQ hit, 26 prisoners freed, Touré survives, Cabral absent; Guinea's «grande purge» as a political consequence; sanctuary security); `mov_madina` «Madina do Boé» (1972–73 liberated-zone assembly and unilateral independence); diplomatic campaigns as decisions (`mov_oua`, `mov_onu`, `mov_vaticano` 1 Jul 1970, `mov_arjel` 26 Aug 1974). FRELIMO seat later reuses Águia, Nó Górdio, Wiriyamu (documentary-only: Wiriyamu is a FRELIMO political/diplomatic shock, never graphic), Lusaka 7 Sep 1974, independence 25 Jun 1975. MPLA seat: 4 Feb 1961 (historically contested authorship), splits (FNLA 1962, Chipenda/Revolta do Leste 1972–73), Alvor (10–15 Jan 1975), civil war Nov 1975.

### 4.6 Endings (PAIGC; PT pre-AO90)
`mov_vitoria` «A Vitória do Povo» (unilateral independence 1973, recognition, Algiers 1974; variants by unity — Cabral alive or successor; epilogue notes the single-party state and 1980 coup as history, without triumphalism); `mov_negociado` «A Paz de Argel» (earlier negotiated settlement with Lisbon — Senghor-style or direct talks — ceasefire, autonomy/independence timetable, better or worse terms by mobilisation/diplomacy); `mov_derrota` «A Noite da Guiné» (Portuguese military victory: leadership killed/co-opted, liberated zones lost, exiles); `mov_cisao` «O Partido Partido» (internal coup/split; Guinea-Bissau independent or not, state captured by a faction; no romance of unity); `mov_nova_patria` «A Nova Pátria» (victory won with a hollow party: dependence on foreign patrons, repression inside the liberated zones, a state that inherits the colonial economy); `mov_traicao` «A Luta Traída» (external patron abandons or turns; e.g., Conakry sanctuary withdrawn). FRELIMO/MPLA get their own five ending families; no happy path.

### 4.7 Sources needed, V0 slice, scope
- **History Desk dossiers first:** PAIGC (structures, congresses, fronts, liberated-zone administration: schools, health, courts, trade; external support and finance; Conakry relations; Cabral's writings; 1973 assassination historiography and contested authorship), then FRELIMO (Mondlane, Machel, Tete, liberated zones, Wiriyamu, Lusaka), then MPLA/FNLA/UNITA (splits, Alvor, 1975), plus OAU/UN recognition and Portuguese counter-insurgency sources. Priority archive checks from operations dossier §9 still apply.
- **V0 (PAIGC 1963 I–1964 I, 4 turns, same calendar as Governor V0):** prologue «Unidade e Luta» (Conakry, Jan 1963), Tite, fronts organisation, OAU (May 1963), UNSC 180/183, Cassacá Congress (Feb 1964), Como defence; 4 briefings, 10–12 scenes, 8–10 decisions, 2 campaigns (`mov_tite`, `mov_como`), 3 endings (`mov_vitoria` slice, `mov_derrota`, `mov_cisao`), 12–15 codex entries; EN chrome + key items. **≈ 3–5 sessions.**
- **V1 (PAIGC 1963–74):** 36–44 scenes, 44–52 decisions, 6–8 campaigns, 6 endings, 6 currents + 5 alt events, 30+ codex, full EN: **≈ 10–14 sessions**; FRELIMO V1 **≈ 9–12 sessions**; MPLA V1 **≈ 10–12 sessions**.
- **V2:** seeds with Governor/Lisbon; FNLA/UNITA mini-scenarios (optional). **≈ 4–6 sessions** + scenarios.

### 4.8 Origin inside the seat: Oficial rebelde (D18)

- **Placement (D18):** not a fourth SeatPack — a **selectable origin inside the Liberation movement seat** («Movimento de libertação» or «Oficial rebelde» at seat select), authored as a compact linked mini-campaign on the same `movement` runtime. The four core perspectives are Governor, Officer on the ground, Movement leadership, and this rebel officer; everything else is expansion only.
- **Historical grounding:** Portuguese officers as political actors. **Movimento dos Capitães / MFA:** DL 353/73 (13 Jul 1973) and DL 409/73 (20 Aug), suspended 12 Oct; first large meeting Alcáçovas 9 Sep 1973 (136 captains/subalterns); Bissau captains' meeting 21 Aug 1973; Óbidos plenary 1 Dec 1973; *Portugal e o Futuro* 22 Feb 1974; Cascais 5 Mar 1974 adopts «O Movimento, as Forças Armadas e a Nação» and the name MFA; Costa Gomes and Spínola dismissed 15 Mar; Caldas da Rainha rising 16 Mar; 25 Apr 1974; MFA Programme (three Ds); Lei 7/74 (27 Jul 1974); 28 Sep 1974; 11 Mar 1975; Documento dos Nove (8 Aug 1975); 25 Nov 1975 (Grupo dos Nove / Ramalho Eanes); Constitution 2 Apr 1976. **Dissent before 1973:** refusal of orders, desertion (~9,000 deserters 1961–74), faltosos/refratários (~220,000, estimates as ranges), emigration (~1.4m, range), and officers passing information/arms or refusing operational orders in the theatres **[verify specific documented cases before writing]**. **Figures vs fiction:** real officers (Spínola, Costa Gomes, Vasco Lourenço, Salgueiro Maia, Melo Antunes, Otelo, Rosa Coutinho, etc.) stay documented NPCs in documented roles, no invented quotes (published books/memoirs only); the player is a **fictional low-level officer cell** (captain/lieutenant composite, flagged fiction — same D11 exception logic as the Officer seat, needs the same CEO sign-off).
- **What the player controls:** clandestine network/cells (recruitment, trust, compartmentalisation); troops and branch loyalty (company/unit, NCOs, younger captains, cautious senior officers); timing and operational role in the coup (signals, unit movements, communications); deniable contacts with opposition and liberation movements (PAIGC/FRELIMO/MPLA, PS and opposition, labour, Church); PIDE/DGS surveillance, infiltration and arrest risk; post-April role in decolonisation and PREC.
- **Mechanics/state:** `MovementState.origin === 'rebelde'`; meters (0–100) `rede` (cells/network), `seguranca` (PIDE exposure; shared, inverted sense), `oficiais` (branch/unit loyalty), `unidade` (moderates vs radicals), `legitimidade` (public/party support after April), `prec` (radicalisation vs pluralist consolidation), plus `processo` flag (arrest/inquiry). Currents (own config): oficiais do quadro permanente; capitães e subalternos; praças e sargentos; PIDE/DGS e altos comandos; partidos e sociedade civil; movimentos de libertação. Loop: quarterly briefing (unit rumours, PIDE note, Lisbon press, movement radio) → clandestine council (network, contacts, unit, cover) → scenes → report (exposure, cohesion, coup readiness, April/PREC state).
- **Example scenes/choices (PT pre-AO90):** «A carta de 353» (sign/collect signatures in the unit — `rede`+, `seguranca`−; stay out — `oficiais`−); «Alcáçovas» (attend/observe; defend a democratisation or decolonisation wording — `unidade`); «A reunião de Bissau» (local captains' meeting, cross-seat echo with Governor/Movement); «16 de Março» (hide arms, deny knowledge, or shelter arrested peers — PIDE risk); «Cascais» (endorse the manifesto; soften or keep the colonial clause); «25 de Abril, 00:20» (act with your unit or hold the barracks); «O 11 de Março» (join/refuse the Spínola-linked coup); «O 25 de Novembro» (stand with the Grupo dos Nove or stay out).
- **Endings (6 families, PT pre-AO90):** `reb_abril` «Capitães de Abril» (coup succeeds; free elections and pluralist Constitution by 1976; variants by role); `reb_prisao` «O Processo» (conspiracy discovered; PIDE arrest, prison/exile, release or not after April); `reb_radical` «A Revolução Continua» (coup tips radical; PREC ends in popular republic or civil conflict — no romance); `reb_exilio` «A Fronteira» (refusal/defection/desertion; exile or clandestinity, contacts with movements); `reb_reacao` «A Ordem Restaurada» (coup reversed or conservative/military reaction; hollow constitutionalism or restoration); `reb_negoc` «A Transição Negociada» (transition negotiated with elites and movements; ceasefires and orderly decolonisation on better or worse terms).
- **Interaction with the Liberation movement seat:** shared origin selector, world tick and dated events — Cabral murder (20 Jan 1973), 25 April 1974, decolonisation (Algiers 26 Aug 1974, Lusaka 7 Sep 1974, Alvor 10–15 Jan 1975, independences), PREC (28 Sep 1974, 11 Mar 1975, 25 Apr 1975, Verão Quente, 25 Nov 1975, Constitution 2 Apr 1976). Rebel-officer flags (`reb_*`: e.g. `reb_abril`, `reb_golpe_falhado`, `reb_prec_desfecho`) condition PAIGC/FRELIMO/MPLA 1974–76 scenes and the Lisbon PREC spine; the Movement origin never requires the rebel origin to be played (and vice versa). Officer on the ground (1965–74) ends where the rebel officer begins: same DL 353/73–25 April spine, different scale (company vs clandestine network).
- **Vertical slice (V-slice, 1973 III–1974 II, 4 quarterly turns):** «A Conspiração» — DL 353/73 → Alcáçovas → Óbidos/Cascais → 25 April; 4 briefings, 9–11 scenes, 8–10 decisions, 3 endings (`reb_abril` slice, `reb_prisao`, `reb_exilio`), 10–12 codex, shared MFA/PREC crisis cards; **≈ 3–4 sessions**. **Full mini-campaign (1973 III–1976 I, 10–12 turns incl. PREC/25 Nov):** 18–24 scenes, 20–28 decisions, 6 endings, 6 currents + 4 alt events, 20–25 codex, full EN: **≈ 5–8 sessions**. Recommended build: **separate mini-slice on the Movement runtime after Movement V0/V1** (it reuses Movement council/briefing/report/lazy-pack plumbing and the `era1974` PREC spine; bundling it inside Movement V1 would stretch PAIGC V1 past its 10–14 sessions).
- **Sources/cautions and [verify]:** dossier v2 §1.10, §5.2, §5.4, §6; PREC dossier [P1–P13]; personalities (Vasco Lourenço, Salgueiro Maia, Spínola, Costa Gomes, Otelo, Melo Antunes). Cautions: fictional low-level protagonist, real officers in documented roles only; no invented quotes; both sides seriously — PIDE/DGS and loyalist officers with their own logic and fear, no glorification of the coup or of revolutionary violence; show the war's end and decolonisation consequences (retornados, Angola's civil war); play is not endorsement. **[verify]:** Bissau 21 Aug 1973 and October 1973 Guinea captains' meetings; documented cases of officers passing arms/intel or refusing orders to aid PAIGC/FRELIMO/MPLA; DL 353/73 and QEO/QP seniority text; MFA Coordinating Committee and regional juntas composition; Grupo dos Nove's exact role and casualty figures on 25 Nov 1975; legal fate of officers arrested at Caldas, 11 Mar and 25 Nov; PREC violence attribution kept attributed.

## 5. Recommended order, slices, gates, dependencies

### 5.1 Order after the Lisbon core release (G5)
1. **Governor — Guiné** (highest reuse; forces the shared-core refactor; research done; pairs with PAIGC).
2. **PAIGC leadership** (same theatre and calendar; reuses Governor decision-room pattern and world tick; delivers the «both sides seriously» signature; no new protagonist-risk decision — Cabral is a real D11 protagonist).
3. **Oficial rebelde — origin inside Movement** (per D18): a compact 1973–76 origin/mini-slice sharing the Movement SeatPack runtime, origin selector and PREC spine; build **as a separate mini-slice after Movement V0/V1** (or fold its 4-turn V-slice into Movement V1 only if budget allows; do not delay PAIGC V1 for the full 1973–76 arc). Requires the same fictional-protagonist sign-off as Officer.
4. **Officer — Moçambique** (smallest content but newest UX and a D11 exception decision; arrives as a zoom once world/seat plumbing exists). Swap with 2 only on CEO preference for the cheapest next slice.
Only then earlier eras (1936–45; 1910–26 with 1908 opening) and the 1974+ expansions. Further perspectives beyond the four D18 ones are expansions only.

### 5.2 Slice plan per seat
| Seat | V0 — scaffold vertical slice | V1 — full arc | V2 — cross-seat seeds |
|---|---|---|---|
| Governor (Guiné) | 1963 I–1964 I, 4 turns; 10–12 scenes; 8–10 requests; 2 ops (Tridente reused); 3 endings; 4–6 sessions | 1963–74, 24 turns; 32–40 scenes; 40–48 requests; 7–9 ops; 6 endings; 6 currents + 5 alt; full EN; 9–12 sessions (+ Angola/Moçambique scenarios later, 8–12 each) | seeds ↔ Lisbon/PAIGC; cross-seat letters; 4–6 sessions |
| Movement (PAIGC; + rebel origin) | PAIGC 1963 I–1964 I, 4 turns; 10–12 scenes; 8–10 decisions; 2 campaigns (Tite, Como); 3 endings; 3–5 sessions. **Rebel origin V-slice:** 1973 III–1974 II, 4 turns to 25 April; 9–11 scenes; 8–10 decisions; 3 endings; 3–4 sessions | PAIGC 1963–74, 24 turns; 36–44 scenes; 44–52 decisions; 6–8 campaigns; 6 endings; 6 currents + 5 alt; full EN; 10–14 sessions (FRELIMO then MPLA reuse runtime). **Rebel mini-campaign (after PAIGC V1):** 1973–76 incl. PREC, 10–12 turns; 18–24 scenes; 6 endings; 5–8 sessions | seeds ↔ Governor/Lisbon/PREC (rebel `reb_*` flags); FNLA/UNITA optional; 4–6 sessions |
| Officer (Moçambique) | 1970 one comissão: 4 missions + 4 billet scenes; 3 endings; 2–4 sessions (+ CEO decision on fictional protagonist) | 1965–74; ~20 missions + 14 scenes; 6 endings; 6 currents + 4 alt; full EN; 8–11 sessions | seeds ↔ Governor/Movement (sector climate, veteran cameos); Guiné scenario; 3–5 sessions |

### 5.3 User-visible features per slice
- **Shared core V0:** «Escolher assento» on title screen (Lisbon / Governador da Guiné; later PAIGC, Oficial); per-campaign save slots (Lisbon save never overwritten); «Memória das Campanhas» list; Archive tabs by seat/era.
- **Governor V0:** play Guiné 1963–64 to 3 endings; «Diário de Bissau» briefing, «Directiva de Lisboa», Conselho de Governo with letters/requests/allocation/ops, Tridente on `TheatreView`, report with Lisbon reply; PT full + EN chrome/key items.
- **Movement V0:** play PAIGC 1963–64; «Comité Executivo» council; fronts/liberated zones/diplomacy gauges; Tite and Como on `TheatreView`; 3 endings. **Origin selector** (PAIGC / Oficial rebelde) appears with the Movement seat; the rebel mini-slice adds «Célula» council, network/exposure/unit gauges, MFA 1973–74 scenes and PREC 1974–76 continuation.
- **Officer V0:** play one Moçambique 1970 comissão; mission brief/debrief, billet scenes, MFA seed; 3 endings.
- **V1 each:** full PT+EN arc, all endings, all alt events, codex, a11y, proof, batch balance.
- **V2 each:** export seed at epilogue; new campaign reads it; visible «Esta campanha recorda a sua anterior» note.

### 5.4 Evidence gates per slice
`npm run check` green with all previous suites + new `seat-*` suites + a11y 0 failures; seat proof script green (0 console errors/overflow, mobile 390×844@132%, keyboard-only council, reduced motion); Game Tester independent audit (all endings/options read); History Desk fact-check sign-off per content batch; Writing Room ↔ History and Writing ↔ Localisation cross-review; batch-simulation table in the seat spec; Lisbon golden replays and 255-shot proof unaffected. No slice is «done» on a green build alone (quality-bar §2).

### 5.5 Dependencies on Lisbon core fixes/balance (G1–G5)
- **G1 (stabilisation, T1–T7):** blocks the core refactor (single writer on `engine.ts`/`persist.ts`/`types.ts`/`App.tsx`); the T1 exposure-aware outcome helper is the pattern all seat theatre/operation content must copy.
- **G2 (balance/PREC coherence):** world-tick curves and AI Lisbon posture read the calibrated constants/distributions; don't fork balance numbers into packs — import from a shared `balance.ts` exported out of G2.
- **G3 (Teatro rollout 14/14):** V0 needs only Tridente (exists); Guiné V1 wants `op_guine_patrulhas`; Angola/Moçambique governor and Officer seats need the full 14 profiles and base maps.
- **G4 (EN complete + split `en.ts`):** each pack ships its own EN module from day one; do not add narrative to the 4k-line `en.ts`; full EN is a V1 exit criterion, chrome + key items for V0.
- **G5 (audio, manual a11y/desktop, release hardening):** phase→cue mapping already generic (`cueForState`); new seat cues only after baseline audio is signed off; new screens must be added to the a11y audit before V0 exits; bundle split (`import()` packs) needed before seat content lands.

### 5.6 What not to build
No tactical/hex/real-time combat; no map-painting; no «any country» engine or procedural scene generation; no full simulation of all three theatres inside a non-Lisbon seat (world tick only); no playable FNLA/UNITA/FRELIMO/MPLA in the first pass; no earlier eras before the three seats (D17 + D18); no further core perspectives beyond D18 (PIDE agent, settler, diplomat, missionary, foreign volunteer are expansions only); no multiplayer/live seeds/telemetry; no private-life layer for every character (protagonist + 2–3 relationships max, D12/D15 light); no new dependencies; no AI-generated likenesses of real people (portrait policy D16 stays); no promises of all three V1 arcs in one release.

## 6. Cross-seat and era composition

- **Ordering (amends roadmap line 43):** `G5 Lisbon core release → seat 1 Governor Guiné V0→V1→V2 → seat 2 Movement (PAIGC V0→V1→V2, then Oficial rebelde origin mini-slice 1973–76) → seat 3 Officer V0→V1→V2 → 1936–45 era pack → 1910–26 + 1908 opening → 1974+ expansions`. Each seat is an **expansion pack** on the same 1961–76 core, not an era; the rebel officer is an origin/mini-campaign inside seat 2 (D18), sharing the `era1974` PREC world spine. Earlier eras keep their D17 sequence; the seat runtimes are not promised to port to 1936/1910 (shared UI primitives and `sentiments.ts`/`theatre.ts` contracts are).
- **What «expansion» means technically:** a pack directory + a `CampaignDef` entry + an EN module + a proof script + a regression suite; the base game ships the core and Lisbon; packs can ship separately (same repo, feature-flagged in the start screen) or later as DLC/updates without touching the Lisbon save. Lazy `import()` per pack keeps initial bundle flat.
- **Composition matrix:** era pack supplies world spine, era theatre profiles/maps, shared codex/portraits; seat pack supplies runtime/UI; scenario supplies content. A future `Governor × 1936` or `Movement × 1974` would reuse the SeatPack runtime only where semantics fit, with a new scenario bundle — allowed, never promised.
- **Seeds:** optional, additive, versioned `SeatSeed` (§1.7); history is always the default; seeds give continuity without requiring any other seat to be finished; reading a seed never locks an ending.

## 7. Concrete next actions (Lead can start the first scaffold after reading)

1. **CEO/Lead:** D18 is **recorded** (2026-12-17, `plan/decisions.md`): three remaining seats + rebel officer nested in the Liberation movement perspective; further perspectives are expansions only. Still open: approve the fictional-protagonist D11 exception for the Officer seat (and the equivalent for the rebel officer), and amend `plan/roadmap.md` line 43 to cite D18. Files: `plan/decisions.md`, `plan/roadmap.md`.
2. **History Desk:** dossier `research/history/2026-12-17-seat-governor-guine.md` — office-holders, budget/OFMEU flows, order of battle, «Por uma Guiné Melhor»/aldeamentos, Tridente–Grifo–Cheche–Jove–Mar Verde, Cap Skiring, 1973–74, source keys + confidence; then `…-seat-paigc.md`. Only `research/history/`.
3. **Game Design:** spec `plan/seat-governor-guine.md` — meters, currents, request/decision tables, 2 ops, endings, V0 slice beats, 300-run balance targets + `scripts/design/seat-governor-sim.ts`.
4. **Engineering (after G1 merges, parallel with 2–3):** shared-core scaffold — `src/sim/{types,state,kernel,persist,world}.ts`, `src/content/registry.ts`, Lisbon runtime adapter (`src/content/era1961/seats/lisbon.ts`), `src/sim/persist.ts` v5 + `migrateV4toV5`, `src/App.tsx` phase router, seat select in `src/ui/Screens.tsx`, tests `tests/seat-core.test.ts` + golden Lisbon replay. No Lisbon content edits.
5. **Writing Room:** draft `research/drafts/2026-12-17-governor-guine-v0.md` — prologue «Posse em Bissau», 4 briefings, 10–12 scenes, 8–10 request letters with delayed consequences, 3 ending texts, fictional local cast + documented real figures, PT pre-AO90; cross-review with History Desk.
6. **Art & Interface:** wireframes + components for seat select, Governor briefing cards («Gabinete do Governador», «Directiva de Lisboa», «Correio»), `GovernorCouncil` composed from extracted `RequestCard`/`OperationPlanPanel`, reuse `TheatreView` for Tridente; a11y/contrast/mobile check.
7. **Engineering:** implement `src/content/era1961/seats/governor-guine/` V0 pack, `tests/seat-governor.test.ts`, `scripts/proof-seats.mjs`; run `npm run check` + seat proof.
8. **Localisation & LQA:** EN chrome + key V0 items in `src/content/era1961/seats/governor-guine/en.ts` + `tests/i18n-governor.test.ts` after PT lock.
9. **Game Tester / UXR / History Desk:** independent V0 audit (all 4 turns, all 3 endings read, mobile@132%, keyboard), fact-check sign-off, a11y review; then Lead integrates, updates `plan/CONTEXT.md`, and commits.
10. **In parallel after V0 lands:** PAIGC History Desk dossier + V0 writing draft; **rebel-officer research note** (MFA/PREC sources, deserções/defections `[verify]` items from §4.8) before the rebel V-slice; Officer design brief with the D11 exception rationale for CEO sign-off.
