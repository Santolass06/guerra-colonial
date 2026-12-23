# V04 — Mapa estratégico interactivo, barra lateral densa e Diário

Status: V1 and V2 implemented 2026-12-18 (see `CHANGELOG.md`, `plan/CONTEXT.md`; V3 not started — optional CEO-gated spike). Originally an implementation-ready design dossier (2026-12-18) · Game Design + Art & Interface + History Desk cell.
Responds to: `research/qa/2026-12-18-external-playtest-feedback.md` #5, #6, #8, #9 (and #10 as a boundary), CEO direction, `research/ux/2026-12-17-ux-a11y-review.md` (U1–U10).
Baseline: `9a0ed41` (+ parallel working-tree edits): 14 operations all have theatre profiles on 6 base maps (`src/content/era1961/theatre/maps.ts`); topbar + single-column screens (`briefing-grid`, `warroom-grid`, `report-grid`, `theatre-grid`) inside `max-width: 1240px/1280px`; no rail; no journal in HEAD.
**Not yet / never here:** random events (D22: only post-1976 if ever built; deterministic sentiment alt events stay); other seats or eras (D17/D18: no mode teasers — #10 is copy clarification); province-level simulation beyond the separately gated V3; new runtime dependencies (D5); paid or embedded RTP media (D16); fake provincial precision anywhere.

## 1. What the state honestly contains (design constraints)

| Source | Available | Limit the design must respect |
|---|---|---|
| `state.theatres.{angola,guine,mocambique}` | scalars `controlo` 0–100, `guerrilha` 0–100, `apoio` 0–100, `tropas` (thousands), `equipamento`, `comando`; `active` | Theatre-wide only; no provinces, zones, coordinates, roads or school counts. Initial: controlo 80/86/88, guerrilha 10/6/4, apoio 52/55/58. |
| `state.operationProgress` + `THEATRE_PROFILES` | all 14 ops: theatre, phases, `status` (`emCurso`/`concluida`), `phaseIndex`, `grade`, `exposed`, `alternateHistory`, `plan.funding`, `leakedAtTurn` | No per-op map markers beyond authored `points`/`routes` in the 6 `THEATRE_MAPS`. |
| `state.flags` | curated flags set by requests, scenes, ops (e.g. `req_escola_sim`, `req_missoes`, `req_helicopteros`, `req_milicias_sim`, `req_pide_sim`, `aldeamentos`, `africanizacao`, `sectorF`, `impostoTransaccoes`, `viriatoFeita`) | Only flags in an explicit registry; unknown flags ignored. Where a promised marker category has no state flag, add the flag to that decision's `Effect` — never infer from prose. |
| `state.history`, `state.requests`, `state.reports`, `state.inbox` | scene choice labels; all request answers; per-quarter reports with `before/after` snapshots (meters, reservas, **Angola only**), `war` deltas (Angola only), warnings, press; delayed letters | Guiné/Moçambique have **no per-turn historical snapshot**. V1 map/journal show their current values only; no invented replay. |
| `settings` (`localStorage`) | `fontScale`, `reduceMotion`, `audio`, `lang` | UI prefs (rail tab, map layer, journal open) go here, **not** in `GameState` — no save version bump for V1. |

## 2. Design principles

1. **Honest schematic:** a theatre card is filled by band texture + number + label; markers sit in a per-theatre dock/list, never at an invented coordinate inside a province.
2. **One derived model, several surfaces:** pure `src/sim/strategicMap.ts` and `src/sim/journal.ts` feed rail tab, expanded map and quick-win Journal; no duplicated derivations, no new sim state in V1.
3. **Layers, not mud:** the map shows one thematic layer at a time (Estado · Guerrilha · Apoio · Decisões) plus persistent decision markers; never all fills overlaid.
4. **Never colour alone:** every band has a pattern, a PT/EN text label and the raw number; every marker has a distinct glyph and a textual listing; grayscale check is part of proof.
5. **Dense ≠ noisy:** every rail pixel is state-derived; extra width buys extra columns of real content, not wider prose lines (keep body measure ≈ 60–72 ch).
6. **Journal derives, never stores:** rebuilt from existing state; panel, rail and drawer are three variants of one component.

## 3. Interactive strategic map (V1)

### 3.1 Placement and surfaces

- **Persistent right rail** (`ViewRail`, new) on desktop for `briefing`, `warroom`, `report`; hidden on `prologue`, `scene`, `theatre` (reading/performance focus), still reachable there through the TopBar «Diário» button. Three tabs: **Diário · Mapa · Situação**.
- **Rail tab «Mapa»:** layer switch (4 toggle buttons, `aria-pressed`) + compact schematic of Portugal (metropolitan decisions) and three theatre cards (**Angola**, **Guiné**, **Moçambique**) with a simplified original silhouette, the active band (pattern + label + number) and the marker strip. Before a front opens (Guiné turn 6, Moçambique turn 11) the card shows presence/support only and the note «Frente ainda sem operações» (consistent with the briefing, which only adds those cards from turns 6/11).
- **Expanded map:** «Ampliar mapa» opens one accessible modal (reuse `Modal`, single dialog — coordinate with UX U4/U9) with a 2×2 panel grid (Lisboa + 3 theatres), layer switch, legend, per-theatre marker lists and a **«Ler em texto»** section (ordered headings/lists, visible not sr-only). Focus moves to its `h2`; Escape closes and restores focus to the trigger.
- **No historical scrubber in V1/rail:** current state only. V2 may add `theatreSnapshots` to `TurnReport` (additive, defaulted) if a replay is wanted; not promised.

### 3.2 Data contract (`src/sim/strategicMap.ts`, pure, no React, no RNG)

```ts
export type MapLayer = 'estado' | 'guerrilha' | 'apoio' | 'decisoes';
export type Band = 'alto' | 'medio' | 'baixo';
export type MarkerCategory = 'operacao' | 'escola' | 'estradas' | 'saude' | 'aldeamento' | 'guarnicao' | 'mobilizacao' | 'coacao';
export interface MapMarker { id: string; theatre: TheatreId | 'lisboa'; category: MarkerCategory; tone: 'neutro' | 'tenso';
  source: 'flag' | 'operacao' | 'estado'; labelPt: string; labelEn: string; detailPt?: string; detailEn?: string; }
export interface TheatreMapView { id: TheatreId; presence: { band: Band; value: number }; insurgent: { band: Band; value: number };
  support: { band: Band; value: number }; coerced: boolean; frontOpen: boolean; markers: MapMarker[]; operations: OpSummary[]; }
export interface StrategicMapModel { theatres: Record<TheatreId, TheatreMapView>; lisboa: { markers: MapMarker[] };
  textAlternative: { id: string; headingPt: string; headingEn: string; lines: string[] }[]; }
export function deriveStrategicMap(state: GameState): StrategicMapModel; // deterministic, inputs only: turn, theatres, flags, operationProgress
```

Registry: `src/content/era1961/mapMarkers.ts` — ordered allow-list `{ flag, theatre, category, tone, labelPt, labelEn }`; marker appears only when `state.flags[flag]` is truthy. Operation markers come from `operationProgress` (name, `Fase n/m`, status, grade, exposed/alternate badges, link to theatre detail when applicable); garrison marker from state: `tropas` per theatre (`X mil homens`). `coerced = presence.band === 'alto' && support.band !== 'alto' && markers.some(active && category ∈ {aldeamento, coacao})`.

### 3.3 Layers, accessible palette and patterns

All text colours below were contrast-checked on both paper tokens `#f8f2e4` / `#ede3cf` (AA normal text): blue `#1e4b66` 8.35/7.32 · green `#2c5f45` 6.65/5.83 · oxblood `#7c2d23` (existing token) 8.34/7.31 · amber `#72530f` 6.36/5.57. Ink `#1f1b16` on washes `#c5d8e4`/`#c6dccb`/`#e3c4b8`/`#ecd9ae` is ≥ 10.4:1. Patterns are inline SVG `<pattern>`/CSS repeating-linear-gradient overlays on the silhouette, applied in addition to label + number.

| Layer | Colour | Bands (cuts in one exported `MAP_BANDS` table, calibrated by test) | Pattern per band |
|---|---|---|---|
| **Estado** (controlo) | blue `#1e4b66`, wash `#c5d8e4` | Sólida ≥ 75 · Disputada 50–74 · Ténue < 50 | solid wash / 45° hatch + dashed rim / sparse dots + dashed rim |
| **Guerrilha** (guerrilha) | oxblood `#7c2d23`, wash `#e3c4b8` | Latente < 15 · Activa 15–34 · Intensa ≥ 35 | outlined marker only (no fill) / single 45° hatch / cross-hatch |
| **Apoio** (apoio) | green `#2c5f45`, wash `#c6dccb` | Cooperante ≥ 65 · Condicionado 45–64 · Hostil ou ausente < 45 | solid wash / stipple dots / open diagonal stripes |
| **Coacção** (derived badge, on any layer when `coerced`) | amber `#72530f`, wash `#ecd9ae` | «Pacificado sob coacção · apoio frágil» / "Pacified under coercion · fragile support" | horizontal bars badge + text |
| **Decisões** | ink glyphs; ops oxblood; coacção amber | active markers only; concluded ops greyed with text «concluída» | glyph shape per category (below) |

Marker glyphs (original 24×24 inline SVG, `MapGlyph.tsx`): operação = arrow in roundel; escola = open book; estradas = twin line with cross-tie; saúde = cross in square; aldeamento = hut; guarnição = crenellated square; mobilização = chevron flag; coacção = barred square. Glyphs are never colour-only and each appears with its PT/EN label in the marker list. **Legend** is deterministic: fixed order Estado → Guerrilha → Apoio → Decisões → Coacção, rendered from `MAP_BANDS` and category constants, identical in rail, expanded modal and Help.

### 3.4 Accessibility, keyboard, mobile, language

- Layer switch: `role="group"` + `aria-pressed` buttons or roving-tabindex tabs (same pattern as Archive tabs), label includes layer name; selection updates the text alternative and a polite live status («Camada: Apoio — Angola: Condicionado, 52»).
- **Textual/timeline alternative always in the DOM** next to the visual schematic: `section` with `h3` per theatre, ordered list of bands, operation phases and markers; SVG and silhouette are `aria-hidden="true"` (no interactive SVG elements). On the expanded modal it is a visible `<details open>` «Ler em texto»; in the rail it is `.sr-only` on desktop and a visible «Ler em texto» toggle on mobile.
- Mobile ≤ 1060px: rail becomes an off-canvas drawer opened from new TopBar chips «Diário» / «Mapa»; focus trap, Escape close, focus restore, body scroll lock (reuse `Modal` behaviour); zero overflow at 390×844 @ 132%, no horizontal scroll, 44px touch targets. The compact rail map is hidden on mobile — the drawer shows the text/marker list first and silhouettes only when «Mapa» opens.
- `prefers-reduced-motion` / `body.reduce-motion`: no hatch shimmer, no pulsing markers, instant layer swaps.
- PT source in content; all model labels bilingual (registry carries both, tests enforce parity) and chrome keys in `src/i18n.tsx`; untranslated journal content keeps the existing EN fallback notice.

### 3.5 V3 (optional) province-level exploration — not in V1/V2

Only if CEO explicitly asks after V2: **V3a spike (1–2 sessions, no balance change):** 9–12 zones (e.g. Angola Norte/Dembos, Leste, Centro-Sul; Guiné Norte, Bissau-Bolama, Sul; Moçambique Cabo Delgado, Niassa-Tete, Zambézia-Sofala) + Lisboa, each `{ controlo, guerrilha, apoio, guarnicao, escola, estrada, saude }`, kept as a **shadow model** derived from scalars and ops; map reads zones, scalar model stays authoritative. Invariant tests (weighted means reproduce theatre scalars ±ε, clamps, sums). **V3b (separate dossier, 6–10+ sessions)** only on a second CEO go: zones become authoritative → recalibrate 14 ops and drift, 300-run balance distribution gate, `STATE_VERSION` bump + migration, new risk of false precision. Default recommendation: stay at theatre level.

## 4. Dense layout: shell grid, breakpoints, wireframes

**Shell:** `.app-shell { max-width: 1560px; margin-inline: auto; padding-inline: 1.25rem; display: grid; grid-template-columns: minmax(0, 1fr) clamp(300px, 23vw, 340px); gap: 1.25rem; align-items: start; }` with the existing TopBar above (sticky, unchanged geometry/`--topbar-height` sync). Rail: `position: sticky; top: calc(var(--topbar-height) + .75rem); max-height: calc(100vh - var(--topbar-height) - 1.5rem); overflow: auto;` and static when `html.topbar-unpinned` or text scale is large. Main column keeps its own `max-width` removal so it fills `minmax(0,1fr)` (≈ 1050–1100px at 1440–1536 with rail). Content gets richer, prose lines stay capped (`p { max-width: 68ch }` inside panels; extra width goes to extra columns/cards).

| Viewport | Rail | Main internal grids | Notes |
|---|---|---|---|
| ≥ 1440 | 320–340px, sticky | existing two-column grids fit inside ≈ 1060px | 1536/1440 targets of the tester |
| 1180–1439 | 300px | same | verify no cramped `request-option`/plan buttons |
| 1061–1179 | hidden → drawer | single column or existing breakpoints | avoid 2-col main squeezed beside rail |
| ≤ 1060 | drawer (TopBar chips) | single column (existing `@media` rules) | topbar already static/unpinned at ≤1060 |
| ≤ 760 / 390 @132% | bottom-sheet/full-screen drawer | single column | 44px targets, drawer content scrolls internally |
| text scale ≥ 1.25 (body/data attr) | auto-collapsed to drawer | unchanged | 132%/200% never squeeze main |

`body[data-text-scale="large"]` set from `settings.fontScale` (not persisted in save). TopBar adds one ghost button **«Diário»** (`aria-expanded`, `aria-controls`) that toggles the drawer/panel at every gameplay phase; on ≤ 760 the TopBar's 5 secondary actions collapse into a compact «Menu» row (shared with UX U6) so the header stops eating 39–40% of the viewport.

**Briefing (≥ 1280)** — memo moves into the main grid beside the newspaper; rail carries living context instead of duplicating it:

```
heading (período · título · sub · chefe do governo)
┌ main ─────────────────────────────────────────────────┐ ┌ rail [Diário][Mapa][Situação] ┐
│ ┌ newspaper (lead + items, ~62ch) ┐ ┌ memo ─────────┐ │ │ Mapa: 4 painéis + legenda      │
│ └─────────────────────────────────┘ └───────────────┘ │ │  ou Diário do trimestre        │
│ ┌ agenda ┐ ┌ situação Angola ┐ ┌ Guiné/Moçambique ──┐ │ │  (anterior expansível)         │
│ └────────┘ └─────────────────┘ └───────────────────┘ │ │ ── Agora ──                    │
│ ┌ Teatro de Operações ─────────┐ ┌ Sentimentos ────┐ │ │ Angola · Guiné · Moçambique    │
│ └──────────────────────────────┘ └─────────────────┘ │ │ (controlo/guerrilha/apoio)     │
│ ┌ Cartas recebidas ┐ ┌ Casa de São Bento ┐ ┌ Relações┐ │ │ Operações em curso             │
│ [ CTA avançar trimestre → ]                           │ │                                │
└───────────────────────────────────────────────────────┘ └────────────────────────────────┘
```

**WarRoom (≥ 1280)** — budget summary stays visible (UX U3), resolve/validation moves into a sticky action strip inside the right column, situation of all three theatres replaces the Angola-only panel header:

```
heading
┌ left 1.05fr ─────────────────────────────┐ ┌ right 0.95fr ──────────────────────────┐
│ [sticky budget strip: Tesouro · após     │ │ Situação: Angola · Guiné · Moçambique │
│  decisões (live) · respostas 4/7]         │ │  (3 mini-linhas com valores e bandas)  │
│ pedidos (cartões existentes, 1 coluna,    │ │ Contingente · Doutrina (presets) ·     │
│  medida ~65ch, custo no botão)            │ │ Forças · Operações (cartões compactos, │
│ …                                         │ │ plano inline como hoje)                │
│                                           │ │ ┌ sticky action strip: 4/7 · avisos ─┐ │
│                                           │ │ │ [ Resolver o trimestre → ]           │ │
└───────────────────────────────────────────┘ └─└──────────────────────────────────────┘─┘
rail: [Diário] [Mapa] [Situação]  (sticky; unpins when topbar unpinned)
```

**Report (≥ 1280)** — narrative + human cost left; indicators, press, operation results and «Mapa: o que mudou» right:

```
┌ main 1.22fr ───────────────────┐ ┌ side 0.88fr ───────────────────┐
│ O que se passou (narrativa)    │ │ Indicadores (6 + Tesouro)      │
│ Avisos                         │ │ Teatro: resultados das ops     │
│ Angola no fim do trimestre     │ │ Imprensa                       │
│ Custo humano                   │ │ Mapa: o que mudou (mini, 3     │
│ [ CTA avançar → ]              │ │  teatros, só Angola tem delta) │
└────────────────────────────────┘ └────────────────────────────────┘
rail: Diário (trimestre actual aberto) · Mapa · Situação
```

**Avoid:** a fourth column or more than one scroll container in the main column; stretching text lines past ~72ch; fake charts/meters; duplicating TopBar chips inside the rail; hover-only explanations (`title`) for any band/blurb; auto-opening the drawer on mobile; moving or restyling TopBar geometry beyond the compact mobile row; sticky elements stacked more than 2 deep; tiny (< 0.8rem/12px) captions in map or rail.

## 5. Toggleable Journal → rail integration

**Model (`src/sim/journal.ts`, pure):** `buildJournal(state, lang)` → `{ quarters: JournalQuarter[], standings }`; `JournalQuarter = { turn, label, entries, deltas }`, entries: `decisao` (from `history`: scene title + choice label), `pedido` (from `requests` joined with `requestsForTurn(turn)` + `requestInLang`: title, option label, cost; PREC turns included, cost 0 → «sem custo»), `operacao` (from `operationProgress`: name, phase, grade, exposed/alternate), `aviso` (report warnings); deltas from `reports[i].before/after` (meters, reservas; Angola war deltas labelled «Angola» only). `standings`: current meters, reservas, three theatre summaries, active ops. Guided mode works identically (history/requests filled). Newest quarter first, current expanded, past collapsed.

**Variant evolution:** V0 quick-win panel (Engineering, now) should already be `src/ui/Journal.tsx` + this `buildJournal` contract (rendered as a docked panel/modal) so V2 is a move, not a rewrite: `variant="panel" | "rail" | "drawer"`. Rail tab «Diário» shows current quarter expanded + previous quarter summaries; «Ver diário completo» opens the drawer/modal.

**Toggle, pin, shortcut, focus:**
- Open/close: TopBar «Diário» button (`aria-expanded`, `aria-controls`) on all phases; rail tab on ≥ 1180px; keyboard **`D`** (no modifiers, ignored while typing in input/textarea or with meta/ctrl/alt; `M` stays mute; exposed via `aria-keyshortcuts="d"` and Help legend). `D` closes an open drawer; on desktop rail it switches to/expands «Diário». UI prefs stored in `Settings.rail = { tab, layer, drawerOpen? }` (never in save).
- Drawer/modal: focus moves to the panel `h2` (`tabIndex=-1`), trap while open, Escape closes and restores focus to trigger; closing never steals focus otherwise. In the pinned rail, tab changes use roving-tabindex `role="tablist"` (same as Archive tabs, ←/→/Home/End); tab panels labelled by their tab. No `aria-live` over full journal content: only a compact `role="status"` («Diário actualizado · 1963 II») when the quarter changes.
- Accessibility specifics: entry kinds carry text labels/icons (not colour); `<ol>`/`<dl>` semantics; warning entries keep the «⚠» plus text; EN fallback note shown if any entry is untranslated; collapsed quarters rendered conditionally (not hidden-but-focusable).
- **Performance:** derived once in `App` with `useMemo` on `state` (≈ 35 turns, ≤ 90 history entries, 75 requests; < 1 ms, no virtualization, no timers, no scroll listeners); WarRoom draft state never triggers rebuilds; only the active rail tab is mounted; journal adds no saved state and no writes.

## 6. Theatre of Operations: map art direction + phase detail (V2)

**Art direction — «carta de estado-maior de 1961»:** period staff-map linework on cream paper, original derivative SVGs, no copied maps. Six base maps already exist (`guine_como`, `guine`, `conakry`, `cabo_delgado`, `angola_norte`, `tete_zambeze`); keep the «esquema» disclaimer (no fake scale bar or invented tactical precision), replace freehand blobs with credible geography, unify framing (`1000×640` viewBox for theatre maps, inset double-rule frame + cartouche for Conacri).

- **Geometry source:** Natural Earth 1:10m public-domain layers (coastline, admin-0 boundaries, rivers/lakes) vendored as small GeoJSON extracts in `research/assets/geo/` with source URL, date and PD note (+ credit line in `Credits.tsx`; D16 compliant). Script `scripts/build-theatre-maps.mjs` (Node, no runtime dependency; simple Douglas–Peucker in-script) projects lon/lat with one local equirectangular formula (cos-lat corrected) to path strings in committed `src/content/era1961/theatre/geo.generated.ts`, budget ≤ 60 KB gzip added to the bundle. `maps.ts` composes generated base shapes with authored points/routes; every point gets lat/lon checked against the source by History Desk (and `bounds` per map). Conacri city inset may stay hand-authored (schematic street/coast blocks in the same visual language) with points verified; label «ampliação».
- **Visual system:** land `#f2e8d4`, sea `#cfdbe0` with 3 fine shoreline hatching strokes; rivers blue-slate `#4f7186`; frontier dash-dot `#6b5f50`; relief (planaltos, bolanhas/mangais) as sparse hachure/stipple fields; settlements as squares (base), diamonds (objective), triangles (desembarque), circles (point); operations/routes in oxblood with arrowheads and kind-coded dash (terra solid, rio dash, mar long dash, ar dotted); date stamp per scene in oxblood rotated cartouche; labels set in existing serif/sans with paper-coloured halo (`paint-order: stroke`), `labelPriority` 1–3, explicit `labelDx/Dy/anchor` for crowded Dembos/Tete clusters; larger type in viewBox units so desktop labels stay ≥ 12px rendered.
- **390px legibility:** at ≤ 760px hide priority-2/3 labels and render numbered pins (matching the existing ordered text timeline, which becomes the visible legend below the map); active labels only in a caption strip under the map; SVG stays `aria-hidden` with full text equivalent. Route draw animation stays CSS-only, arrowheads appear with the active state; `prefers-reduced-motion`/`body.reduce-motion` renders the final static frame (existing rule extended to all new elements). No new motion except the existing dash reveal.
- **Phase narrative detail (no invented facts):** additive optional fields in `src/sim/theatre.ts` (PT source in content, EN mirror in `en.ts` with parity tests; missing EN falls back with the existing notice):
  - `OperationPhaseDef.situationPt?: string` — one «O que se passa neste mapa» line (distinct from `progress` which is the verified end-state).
  - `OperationSceneDef.callouts?: { pointId?: string; routeId?: string; kind: 'terreno' | 'efectivo' | 'baixas' | 'data' | 'fonte'; textPt: string; sourceRef: string }[]` — 1–2 callouts per scene (terrain such as bolanhas/mangais or planalto; documented dates; verified figures already in the operations dossier, e.g. Tridente 9 dead/47 wounded, Mar Verde 26 prisoners freed, Nó Górdio > 8 000 men and abandoned bases; Nó Górdio contested casualty figures stay out; Marosca/Wiriyamu remains documentary, no graphic detail, no invented victim counts). Callouts render as small stamped annotations connected by leader lines to active points and are appended to the text timeline (including `sourceRef` as a codex link where one exists).
  - Extra beats/phases only where History Desk confirms a distinct documented beat not yet staged; default is enrich existing phases rather than lengthen scenes. Writing Room drafts; History Desk signs off each `sourceRef`; content test requires non-empty `sourceRef`/`situationPt` on every added field and forbids `kind: 'baixas'` on Marosca/Wiriyamu.
- **Engineering/asset plan:** extract + projection script (~1 session) → `geo.generated.ts`; `TheatreMap.tsx` rewrite with symbol key/legend, label priorities, date stamp, numbered mobile pins, callouts (~1 session); content pass across 14 ops (~45–60 callout/situation lines in PT + EN, Writing Room 1–2 sessions, History Desk review 0.5–1); tests `tests/theatre-maps.test.ts` (6 maps present, ids/routes resolve, points inside viewBox with label margin, projection determinism, callout refs valid, EN parity, sourceRef non-empty, Marosca/Wiriyamu rule); proof screenshot of all 6 maps, 390×844 @132%, reduced motion, 0 overflow.

## 7. Delivery slices, gates, estimates

| Slice | Deliverables | Files / owners | Estimate |
|---|---|---|---|
| **V0 — quick wins (underway, not this dossier)** | Photo lightbox; doctrine/force presets; toggleable «Diário de decisões»; ~12 glossary entries. Request to Engineering: ship journal via `src/sim/journal.ts` + `src/ui/Journal.tsx` contract (§5) so V1/V2 reuse it. | Engineering; Writing Room/History Desk (glossary); Art & Interface (lightbox) | in flight |
| **V1 — rail + interactive thematic map** | `strategicMap.ts`, `journal.ts`, marker registry, `ViewRail.tsx`, `StrategicMap.tsx`, `Journal.tsx`, `MapGlyph.tsx`; shell grid + density refactor of Briefing/WarRoom/Report (UX U3 sticky budget/action strip, U8 memo placement, U6 compact mobile topbar row); expanded map modal; TopBar «Diário» + `D`; mobile drawer; PT/EN keys; telemetry `rail_tab`/`map_layer` (dev-only) | **Game Design:** bands, registry rules, tests spec · **Art & Interface:** shell, rail, CSS, map visuals, wireframes → build · **Engineering:** model modules, App wiring, modal/drawer, `--topbar-height` handling, a11y hooks · **History Desk/Writing Room:** marker labels (short, factual), band/coercion copy · **LQA:** EN keys/parity · **UX & Accessibility:** review retest |
| **V2 — theatre maps + phase detail + journal evolution** | 6 redrawn maps from PD geometry; `geo.generated.ts` + script; callouts/situation lines + EN; numbered mobile pins + visible text legend; rail «Diário» full view, «Ver no mapa» jump from operation entries, `theatreSnapshots` only if replay is still requested; optional expanded-map polish from V1 feedback | **Research/Assets + Engineering:** geo script/credit · **Art & Interface:** map rendering/labels/motion · **Writing Room + History Desk:** callouts/lines with source refs · **Engineering:** schema fields, journal jump, tests · **LQA:** EN parity |
| **V3 — optional province-level exploration** | V3a shadow spike only on CEO request: zone data derived from scalars, invariants/property tests; no balance change. V3b separate dossier. | Game Design + Engineering (spike); History Desk (zone definitions) | 1–2 sessions spike; V3b 6–10+ |

Rough sizing: **V1 ≈ 1 000–1 500 LOC product + ~350 lines tests/proof, 3–5 agent sessions; V2 ≈ 1–2 sessions assets/maps + 1–2 sessions art/engineering + 1–2 sessions content + review.** Dates are not promised; each slice closes on evidence, not on "implemented".

**Evidence gates (each slice):** `npm run check` green (typecheck, ESLint 0 warnings, Vitest, build, a11y audit 0 failures) + `npm run proof` 0 console errors / 0 overflow with new checks + screenshots: V1 — rail tabs via keyboard only, layer switch and text alternative, `D` toggle + Escape focus restore + ignored while typing, journal excludes WarRoom draft noise (entry count stable before resolve), mobile 390×844 @132% drawer + 320px reflow, EN labels + fallback, reduced motion, greyscale/patterns check, bundle delta logged; V2 — all 6 maps, callout/timeline parity, mobile pins, sourceRef content test, bundle ≤ 60 KB gzip; both — independent UX & Accessibility retest and Game Tester 30-turn run still completing without new overlay traps; History Desk sign-off on V2 text. **Tests:** `tests/strategic-map.test.ts` (determinism, band cuts, `coerced`, registry only fires on real flags, every marker has PT+EN + valid theatre, ops markers follow phases/exposure/alternate, text alternative non-empty), `tests/journal.test.ts` (ordering, answers/costs incl. PREC, deltas/warnings match a scripted run, guided mode, missing option safe, EN fallback, no state mutation). No `STATE_VERSION` change in V1/V2 unless `theatreSnapshots` is added (then v5 migration + persist tests).

**Cycle-5 map evidence limit (2026-12-23):** the default phase-focus camera frames active-phase geometry and can clip decorative root-space annotations. The SVG is aria-hidden and the canonical ordered text timeline/legend remains the equivalent access path; drag, wheel, keyboard pan and reset remain available. Proof now measures actual clip containment and logs `keyboardPan` with initial/final cameras instead of claiming default visibility. Normal, beat and verification captures use the rest camera; only `-annotation-visible` variants are post-pan, after which the proof restores the exact initial viewBox and 100% readout. If a future default camera is already clear, reset can be disabled and the restore step fails loudly rather than skipping silently. Greyscale evidence currently covers the expanded strategic and Viriato maps with filter restoration; other-map coverage and an in-proof negative control remain open. Full evidence and residuals: `research/qa/2026-12-23-core-closure-cycle-5.md` §5.

## 8. Risks, trade-offs and open points

| Risk | Mitigation / trade-off |
|---|---|
| Rail squeezes main at 1061–1439 or at 132–200% text, breaking U6/U3 fixes | hide rail < 1180px, auto-collapse at text scale ≥ 1.25, sticky budget/action strip disabled when `html.topbar-unpinned`, proof at 1440/1280/390@132% + injected 200% |
| Density becomes clutter / reading load rises (UX review: briefing already 480 words) | rail is state-derived only; no new meters; no duplicated TopBar chips; cap 3 tabs; no auto-open drawer; collapsed history not rendered |
| Map implies false precision ("we control 62% of Angola") | theatre-wide bands + numbers sourced from scalars; markers in a dock, never planted in provinces; «esquema» caption; V3 only via explicit shadow-model gate |
| Colour-blindness / low contrast on paper | verified AA tokens above, pattern + text label + number per band, greyscale proof screenshot, legend generated from constants |
| Journal and rail duplicate or drift from quick-win V0 | single `journal.ts` + `Journal.tsx` contract mandated in V0; variants only; no saved state |
| V2 map work balloons (geo data, 14 ops × content) | fixed 6 base maps, PD 1:10m simplification, budget ≤ 60 KB gzip, callouts limited to 1–2 per scene with `sourceRef`, no new phases unless documented; History Desk can cut any callout |
| Fact drift in callouts (contested figures, atrocity detail) | `sourceRef` + History Desk sign-off + content test; Nó Górdio casualty figures excluded; Marosca/Wiriyamu documentary only, no graphic content |
| Proof already long (~30 turns); more UI = more clicks | reuse the existing 30-turn run and injected saves; new proof steps are direct interactions, not new playthroughs |
| Shortcut/modal conflicts (`D` vs `M`, nested dialogs U4, focus restore) | single-dialog rule for expanded map, no modifiers/typing guard for `D`, Help legend, proof asserts `document.activeElement` after close |

**Non-blocking CEO choices (recommended default in bold):** default rail tab → **Diário** (remembers last); rail hidden on `theatre`/`scene` → **yes, TopBar «Diário» still available**; V2 scope → **annotations + situation lines, extra beats only with documented sources**; V3 → **V3a shadow spike only if playtest still asks for province-level precision**.

**Traceability to feedback:** #5 → §6 (V2) + phase detail; #6 → §5 (V0 now, rail/drawer V1–V2); #8 → §4 (V1); #9 → §3 (V1) + §3.5 optional V3; #10 → boundary restated, no hidden-mode UI; D22 → no random events in any slice.
