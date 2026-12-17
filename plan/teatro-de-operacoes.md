# Teatro de Operações — cross-era design

Status: **rollout in progress** — implemented (rollout 1): Tridente, Mar Verde, Águia, Nó Górdio; **remaining 10 operations** in rollout 2–3 (drafts in `research/drafts/2026-12-17-theatre-batch2.md` and `-batch3.md`). Code: `src/sim/theatre.ts`, `src/content/era1961/theatre/`, `src/ui/TheatreView.tsx`, `WarRoom.tsx` plan panel, briefing card, save v4 migration and proof. Implementation notes: exposure risk is now a seeded roll (`exposureRoll`, commit `80ad2b7`; historical plan stays exposed); three base schematic maps (`guine_como`, `conakry`, `cabo_delgado`); `secretFunds` starts 180, +35 per resolved legacy turn up to 400; `op_mar_verde` historical baseline drops the old `autoridade +0.4` in line with the dossier (secret operations give no public credit; condemnation −1.2 International).
Decision (CEO, 2026-12-16): operations must not "happen" as numbers. Each one is an authored event where people move and generals and troops speak, animated over a schematic map; long operations unfold in phases with verified progress across turns; secret operations have no public credit, a cover story and exposure risk; funding is a player choice with trade-offs; international pressure follows a public/secret profile; outcomes are computed (never fixed to history) with a historical baseline that is reproduced when the operation is played historically. Era-agnostic, no new dependencies, original schematic SVG maps only (no copied maps or RTP media; any photo needs a verified free licence + credit).

## 1. Player flow

1. **WarRoom (existing entry)** — the op card keeps its requirements/blocked reason. Selecting an op opens an inline «Plano da operação» panel: **fonte de recursos**, **comandante**, **informação** (mínima / normal / reforçada) and, for secret ops, **cobertura**. Forecasts are qualitative bands («Preparação: sólida», «Risco de exposição: elevado»), never exact numbers. `resolveTurn` still runs once on «Resolver o trimestre».
2. **Teatro sequence** (`phase: 'theatre'`, between report and next briefing) — launch scene: beat-by-beat dialogue (same `SceneBlock`/`Portrait`/`RichText` as scenes), schematic map with routes/points lighting up per beat, phase rail, then a verification card (point + verified progress line). A skip button («Saltar»), a reduced-motion static mode and a screen-reader text timeline are always available.
3. **Later turns** — at the start of a turn, pending cues (next phase, leak/exposure, final outcome) play in the same theatre view before the regular council scenes/briefing. The briefing gains a «Teatro de Operações» card (active ops, phase dots, verified progress, exposure risk band); the report echoes each op's grade and effects.
4. **Aftermath** — public outcomes move `opinião`/`internacional` per profile; secret outcomes stay silent until exposure; external events (UNSC/OAU condemnation, letters) arrive as briefing items or inbox letters.

## 2. Content schema (`src/sim/theatre.ts`)

```ts
export type OpGrade = 'falha' | 'parcial' | 'historico' | 'sucesso' | 'excepcional';
export type OpSecrecy = 'publica' | 'discreta' | 'secreta';
export type FundingSource = 'orcamento' | 'reservados' | 'colonos' | 'estrangeiro' | 'requisicao';
export type IntelLevel = 'minima' | 'normal' | 'reforcada';

export interface OperationPlan {
  funding: FundingSource;
  commander: string;      // id from op.commanders
  intel: IntelLevel;
  cover?: string;         // cover-story id (secret ops only)
}

export interface TheatreMapDef {            // original schematic SVG, authored as data
  id: string; title: string; viewBox: string;
  shapes: { d: string; kind: 'costa' | 'rio' | 'fronteira' | 'planalto' }[];
  points: { id: string; x: number; y: number; label: string; kind: 'ponto' | 'objectivo' | 'base' | 'desembarque' }[];
}
export interface OperationSceneDef {
  id: string; opId: string; phaseId: string;
  kind: 'preparacao' | 'lancamento' | 'fase' | 'desfecho' | 'exposicao';
  eyebrow: string; dateLabel: string; title: string; daysLater?: string;
  mapId: string; highlight: { points?: string[]; routes?: string[] };
  blocks: SceneBlock[];                      // speakers, roles, portraits, documents; fictional subordinates
  coverStory?: string;                       // public line shown when the op is secret
  gradeVariants?: Partial<Record<OpGrade, string[]>>; // extra blocks for non-historical grades
}
export interface OperationPhaseDef {
  id: string; title: string;
  turnOffset: number;                        // 0 = launch turn, 1 = next turn...
  points: string[]; routes: string[];
  sceneId: string;
  progress: Partial<Record<OpGrade, string>> & { historico: string }; // verified progress per grade
}
export interface OperationOutcomeDef {
  grade: OpGrade; title: string; outcome: string;
  effects: OperationEffect;                  // Effect + secretFunds, exposure, casualties
  press?: string;                            // public line; omitted for silent ops
}
export interface OperationProfile {
  opId: string; secrecy: OpSecrecy;
  fundingAllowed: FundingSource[];
  commanders: { id: string; name: string; branch: BranchId; fit: number; note: string }[];
  historicalPlan: OperationPlan; baselineTurn: number;
  reference: { controlo: number; guerrilha: number; apoio: number; fit: number; internacional: number };
  phases: OperationPhaseDef[];
  outcome: Record<OpGrade, OperationOutcomeDef>;
  exposure?: { baseRisk: number; drivers: string[]; effects: OperationEffect; sceneId: string };
  routes?: { id: string; from: string; to: string; via?: [number, number][]; phase: number; kind: 'terra' | 'rio' | 'mar' | 'ar' | 'info' }[];
}
```

Historical figures appear only in documented roles (e.g., Tenente-Coronel Fernando Cavaleiro, Alpoim Calvão, General Kaúlza de Arriaga); soldiers, dissidents, missionaries and aides are fictional; no real living person is shown committing an atrocity (Wiriyamu/Marosca stays documentary: reports, cables, front pages — never graphic).

## 3. Grading engine (`src/sim/theatre.ts`, pure and deterministic)

```ts
export interface OpContext {
  turn: number; theatres: Record<TheatreId, TheatreState>; meters: Record<MeterKey, number>;
  flags: Record<string, number | string | boolean>;
  orders: Pick<Orders, 'ramos' | 'doutrina'>;
}
export function scoreOperation(op: OperationProfile, plan: OperationPlan, ctx: OpContext): { score: number; grade: OpGrade; lines: ScoreLine[] };
export function planIsHistorical(op: OperationProfile, plan: OperationPlan, ctx: OpContext): boolean;
```

- **Score = 50 + Σ weighted deviations** around `op.reference` so the historical plan, at `baselineTurn`, against a reference context always lands in `historico` (40–62). Bands: `falha` ≤ 24, `parcial` 25–39, `historico` 40–62, `sucesso` 63–81, `excepcional` ≥ 82.
- **Weighted inputs**: preparation (funding source fit, commander `fit`, intel level), resources (funding source trade-offs), doctrine/branch fit (`mixFit(orders.ramos, orders.doutrina)` vs `reference.fit`), secrecy discipline (cover vs op secrecy), timing (`turn - baselineTurn`, window share in 1969–74 annual turns), external conditions (theatre `controlo`/`guerrilha`/`apoio` and `internacional` deltas vs reference). Per-op hard gates (e.g., Mar Verde cannot reach `excepcional` without `intel: 'reforcada'` or discreet foreign support).
- **Alternate history flag**: `alternateHistory = !(planIsHistorical && grade === 'historico')`. Outcome panel, report and codex show a «História alternativa» badge whenever true; the historical baseline carries no badge.
- **Seeded only for exposure rolls**, never for battle outcomes: `hashSeed(state.rngSeed, turn, opId, plan)` gives the leak check; visible risk band (Baixo / Moderado / Elevado / Crítico) comes from `exposureRisk`.
- Existing hardcoded op branches in `resolveTurn` (`if (marVerde) …`, `if (tridente) …`, `if (noGordio) …`, `if (marosca) …`, etc.) move into `outcome[grade].effects`; the historical baseline reproduces today's numbers so balance tests stay stable (e.g., Tridente +4 controlo / −2,2 guerrilha at launch, retirada −2,4 / +1,5 next turn).

### Mar Verde — historical baseline and alternates (worked example)

| Grade | Outcome (all flagged alternate except `historico`) | Exposure / effects |
|---|---|---|
| `falha` | Raid repelled at Conacri; prisoners not freed; force loses men and vessels | Immediate exposure: UNSC/OAU condemnation, `internacional` −2,5 |
| `parcial` | 26 prisoners freed, but heavier losses and installations intact; Touré survives, Cabral absent | Exposure likely; `internacional` −1,8 |
| `historico` | **26 prisoners freed; Touré survives; Cabral is absent from Conacri; no rising; force withdraws; 4–5 PAIGC vessels destroyed; no public credit** | Cover holds at home; exposure abroad → UNSC Res. 290 (8 Dec 1970), OAU (11 Dec 1970), `internacional` −1,2 (today's value), no `opinião`/`autoridade` public gain |
| `sucesso` | Prisoners freed + PAIGC HQ/boats destroyed; Touré survives, Cabral neutralised | Exposure near-certain; condemnation + wider diplomatic cost |
| `excepcional` | Coup succeeds in Conakry (Touré falls) or Cabral captured/killed — PAIGC decapitated | Alternate history only: Soviet/Cuban reaction, regional war risk, UNSC crisis, same isolation |

Marosca (`secreta`): no public credit ever; immediate local «pacification» with `apoio`/`guerrilha` effects, `exposureRisk` starts high and rises with missionaries, UN scrutiny, press liberalisation and exiles; when it trips, the leak scene (cables, *The Times* front page, inquiries) applies the international/Church/political shock and a scapegoat flag. Delaying the leak does not turn it into success; it only deepens the reckoning.

## 4. Funding, secret operations and international pressure

| Source | Cost | Effect | Strings / risk |
|---|---|---|---|
| `orcamento` Orçamento ordinário | full `op.cost` from `reservas` | neutral | visible Treasury hole; negative reserves warning as today |
| `reservados` Fundos reservados | 65% of cost from `secretFunds` (new pool, start 180, +35/quarter, cap 400; drawn by ops and PIDE requests) | −10 exposure risk | limited pool; exposed op or audit → «escândalo dos fundos reservados» (`autoridade`, `opinião` hit) |
| `colonos` Colonos e empresas | 0 Treasury | +4 `africanistas` sentiment, +1 `opinião` if public | strings attached: hardline request/letter next turns, `colonosAgradecidos` flag, corruption drift; leaks secret ops |
| `estrangeiro` Apoio estrangeiro discreto | 40% cost, rest from Treasury | +10 preparation, counts as one intel tier | exposure → `internacional` −2 extra, allied condemnation flag, isolation; only if `internacional ≥ 35` |
| `requisicao` Requisição local | 0 Treasury, `secretFunds` 0 | prep neutral | theatre `apoio` −3…−5, `guerrilha` +0,3 next turn; hurts local support |

- **Secret operations** (`secreta`): outcome effects omit `opinião`/`autoridade` credit and press lines; the report prints the `coverStory` instead; `internacional` is untouched while hidden. `exposure` has its own effects scene (UN/allied/OAU condemnation, press, internal inquiry). `discreta` ops (golpe de mão, Grifo) get public credit only if successful and no scandal.
- **Public operations** (`publica`): success raises standing (`internacional` +0,5…+1,5, `opinião` +), while civilian deaths/atrocity grades trigger UN/allied condemnation (extra `internacional` −, flags `condenaUNSC`/`condenaOUA`, next-quarter briefing item).
- **Validation** (`validateOrders`): `opPlans[id]` must exist for each chosen op (omitted plan defaults to `historicalPlan` for scripts/tests), funding must be in `fundingAllowed` and affordable, secret ops need a valid `cover`, intel surcharge is paid from `reservas` (or `secretFunds` when funding is `reservados`).

## 5. Operations inventory (14 ops, all get the treatment)

| Op | Teatro | Turns | Perfil | Fases (map beats) | Historical baseline | Delivery |
|---|---|---|---|---|---|---|
| `op_tridente` Tridente | Guiné | 9 (+10) | pública | 3: Caiar (14–20 Jan), Como (Fev), Cachil/retirada (Mar–Abr) | Ilhas tomadas, 9 mortos/47 feridos, PAIGC regressa após retirada | **Pilot** |
| `op_mar_verde` Mar Verde | Conacri | 25 (+26) | secreta | 3: aproximação, assalto, extração | 26 prisioneiros, Touré vivo, Cabral ausente, condenação se exposto | **Pilot** |
| `op_no_gordio` Nó Górdio | Moçambique | 25–26 | pública | 3: cerco (Jul), objectivos A/B/C (Jul–Ago), desvio para Tete (turno 26) | >8 000 homens, bases abandonadas, «êxito momentâneo»; sem números contestados do infobox | Rollout 1 |
| `op_norte` Viriato | Angola | 1–2 | pública | 3: colunas, Nambuangongo, proclamação | Norte reocupado; custo civil elevado | Rollout 2 |
| `op_aguia` Águia | Moçambique | 13 | pública | 4: Branca, Amarela, d'Ouro, Vermelha | Postos mantidos, população do planalto perdida | Rollout 1 |
| `op_aldeamentos` | Angola | 5–8 | pública | 2: aldeamentos, colheitas | Reordenamento; apoio contestado | Rollout 2 |
| `op_fronteira` | Angola | 3–5 | pública | 2: postos, interdição | Infiltração reduzida um trimestre | Rollout 2 |
| `op_sanzalas` | Angola | 1–4 | pública | 2: equipas, escolas | Apoio sobe, guerrilha desacelera | Rollout 2 |
| `op_guine_patrulhas` | Guiné | 6–8 | pública | 2: rios, bolanhas | Controlo das bolanhas | Rollout 2 |
| `op_comandos` | Angola | 2–5 | discreta | 1: desembarque/assalto | Material capturado, baixas civis | Rollout 2 |
| `op_grifo` | Guiné | 15 | discreta | 1: emboscada Guileje | Coluna atingida, sem crédito político | Rollout 2 |
| `op_africanizacao` | Angola | 15–23 | pública | 2: recrutamento, instrução | Exército mais africano | Rollout 2 |
| `op_tete` Sector F | Moçambique | 20–23 | pública | 2: quartel, estrada | Tete guarnecido antes da FRELIMO | Rollout 2 |
| `op_marosca` Marosca | Moçambique | 27 (+28) | secreta | 1: represália + timer de fuga | Massacre negado; exposto em Jul 1973 (turno 28) | Rollout 2 |

Maps are authored at base level (Guiné, Norte de Angola, Cabo Delgado/Maconde, Tete/Zambeze, Conacri inset) and reused with per-op points and routes: about 5 base SVG maps, ~16 operation scenes for the two pilots, then 3–5 scenes per remaining op (12 ops ≈ 45 scenes), each 4–8 blocks.

## 6. Architecture, state, persistence, i18n

- **New files**: `src/sim/theatre.ts` (types, scoring, exposure, validation helpers), `src/content/era1961/theatre/index.ts` (registry + config), `src/content/era1961/theatre/tridente.ts`, `marVerde.ts`, … (profiles, scenes, map data in `maps.ts`), `src/ui/TheatreView.tsx`, `src/ui/TheatreMap.tsx`, `src/ui/TheatrePlanPanel.tsx`; `tests/theatre.test.ts`. **Edited**: `src/sim/types.ts`, `src/sim/engine.ts` (resolveTurn uses outcomes, afterReport/beginTurn handle theatre cues), `src/sim/persist.ts`, `src/ui/WarRoom.tsx`, `src/ui/Screens.tsx` (briefing card), `src/ui/ReportView.tsx`, `src/App.tsx`, `src/i18n.tsx`, `src/content/era1961/en.ts`, `scripts/proof.mjs`, `scripts/a11y-audit.mjs`.
- **State additions** (`STATE_VERSION` 3 → 4, `migrateSave` in `persist.ts` adds defaults `operationProgress: {}`, `secretFunds: 180`, no `opPlans` → historical plan; corrupt-save notice unchanged):

```ts
export interface OperationProgress {
  opId: string; plan: OperationPlan; startedTurn: number; resolvedTurn: number;
  score: number; grade: OpGrade; alternateHistory: boolean;
  phaseIndex: number; status: 'emCurso' | 'concluida' | 'exposicao';
  secrecy: OpSecrecy; coverStory?: string;
  exposed: boolean; exposureRisk: number; leakedAtTurn?: number;
  effectsApplied: number;                    // phases whose effects were applied (idempotence guard)
}
// GameState += operationProgress: Record<string, OperationProgress>; secretFunds: number;
// Phase += 'theatre'; Orders += opPlans?: Record<string, OperationPlan>;
// TheatreCue = { opId: string; sceneId: string }; GameState.theatreQueue: TheatreCue[]
```

- **Engine**: `resolveTurn` validates plans, calls `scoreOperation`, stores progress, applies phase-0 effects and pushes phase-0 launch cues (and final outcome if single-turn); `beginTurn` applies due phase effects for `turnOffset` elapsed and prepends cues (phase scene, leak/exposure, final desfecho) to `theatreQueue`; `afterReport` routes to `phase: 'theatre'` while `theatreQueue` is non-empty, otherwise proceeds as today. Cues are drained in order and are idempotent on reload. `src/content/era1974/` supplies no ops now; a new era/seat plugs its own registry into the same `EraTheatreConfig`-style lookup, exactly like `sentiments.ts`.
- **i18n**: PT source in content; EN mirror entries for operation names, plan panel labels, scenes, grades, map point labels, progress lines and exposure cards. `theatreInLang` falls back to PT with the existing EN notice when a piece is untranslated; parity tested.
- **Accessibility & motion**: theatre view has one `h1`, `#main-content`, focus-to-heading on entry, beat reveal not auto-advancing; the map is `aria-hidden` decorative with a canonical ordered text timeline («Fase 1 · Caiar, 14–20 de Janeiro — tomada · 18 de Janeiro») always rendered in the DOM for screen readers and keyboard users; grades use text+icon, never colour alone; `body.reduce-motion` / `prefers-reduced-motion` shows the full map with static numbered segments and no path animation; «Saltar» jumps to the phase verification card; respects `fontScale` and 390×844 @132% reflow. Optional credited period photos (CC licence verified in a manifest, credit line as in `places.ts`) are allowed; none are required for the pilots.

## 7. Phased delivery

| Phase | Scope | Rough size |
|---|---|---|
| 0 — Foundation | `theatre.ts` types, scoring, plan validation, state/persist v4 + migration, generic `TheatreView`/`TheatreMap`, WarRoom plan panel, briefing/report cards | ~250 LOC sim + ~120 types + ~450 UI + ~250 tests |
| 1 — Pilots | Tridente (public, 3 phases, 4 scenes, 5 grades, 1 map with 7 points/4 routes) and Mar Verde (secret, 3 phases, 5 scenes + exposure scene, 5 grades, 3 funding sources that matter, 1 inset map) | ~350 + ~450 content lines; ~200 test lines; proof additions |
| 2 — Rollout | Remaining 10 ops (Viriato, Grifo, Marosca leak timer, Sanzalas, Comandos, Fronteira, Aldeamentos, Guiné patrols, Africanização, Tete) on 5 base maps; briefings/report/codex entries; EN translations | ~30–45 scenes, ~2–3 base maps, ~2–3 sessions |
| 3 — Future eras/seats | Governor/Officer seats reuse the same profile/phase/map schema with seat-specific scenes and choices; PREC/1933/1936 packs add their own registries | per-era content only |

## 8. Tests and Playwright proof plan

- **Vitest (`tests/theatre.test.ts`)**: every op has a profile, ≥1 phase, scenes, five grades and a historical plan; historical plan + reference context = `historico` and `alternateHistory === false` for all 14; any other plan/grade = alternate; monotonicity (more prep/intel/fit never lowers score); every grade reachable by constructed states; Mar Verde `historico` asserts 26 prisoners, Touré survives, Cabral absent, no public credit, exposure applies UNSC/OAU effects, unexposed applies none; Marosca leak timer and suppression of public credit; funding trade-offs (Treasury vs `secretFunds` vs settlers flag vs foreign exposure vs local `apoio`); `validateOrders` rejects unaffordable/forbidden plans; persist v3→v4 migration, v4 validation rejects tampered `operationProgress`; engine idempotence (no double phase effects after save/reload); existing 30-turn balance unaffected on historical plans; EN parity.
- **Proof (`scripts/proof.mjs`)**: turn 9 WarRoom → select Tridente → choose `colonos` funding + Cavaleiro → screenshot plan panel → confirm → after report, theatre screen: launch beats, map beat, phase verification, screenshot; «Saltar» path; screen-reader timeline text asserted; turn 10 shows retirada cue and briefing «Teatro de Operações» card with phase dots; turn 25 Mar Verde with `reservados` + cover → report shows cover story and no `opinião`/`internacional` gain, screenshot; injected turn-26 save with high exposure risk → exposure scene, condemnation text, screenshot; reduced-motion emulation (`reducedMotion: 'reduce'`) shows static map; keyboard-only pass through one theatre beat; mobile 390×844 @132% theatre screen with 0 overflow; full 30-turn run still 0 console errors. `scripts/a11y-audit.mjs` adds heading/contrast/timeline checks on the theatre screen.

## 9. Risks and open points

- **Annual turns 1969–74**: phase `turnOffset: 1` spans a whole year (Nó Górdio's Tete shift, Mar Verde's exposure) — content must read naturally at year granularity.
- **Scope vs the human-depth pivot**: theatre screens exist to add faces and pressure, not tables; keep plan choices to four clear decisions with qualitative forecasts, and keep per-turn reading short.
- **Spoilers and clarity**: show risk bands and trade-offs, never the exact score or outcome before commitment; historical outcomes are recognisable, alternates never advertised as «better».
- **Runtime of proof**: theatre beats add clicks to an already long 30-turn proof; keep pilot beats concise and drive later ops only where this feature is tested.
- **Historical restraint**: Nó Górdio figures stay contested-free (>8 000 men, abandoned bases); Marosca/Wiriyamu remains documentary; Mar Verde alternates are flagged plausible fiction, not predictions.
