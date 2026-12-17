# Teatro de Operações — lote 3 (Angola: Sanzalas, Fuzileiros, Fronteira, Aldeamentos)

**Date:** 2026-12-17. **Owner:** Writing Room + History Desk. **Status:** draft, ready to convert (no product code edited). **Scope:** four Angola operations: `op_sanzalas`, `op_comandos`, `op_fronteira`, `op_aldeamentos`. **Companions:** `plan/teatro-de-operacoes.md`, `research/history/2026-12-16-operations-dossier.md` §2.3–2.4, §3, §4.2–4.5, §6–8; batch2 draft (Viriato/Grifo/Marosca) owns `op_norte` and must not be duplicated.

**How to read this file.** Each operation has a profile snapshot, baseline → theatre-effects approximation, a ready-to-paste `OperationProfile` (PT pre-1990; all speech speakers are fictional and labelled «personagem ficcional»; document/report blocks are illustrative administrative or military texts; no invented quotes for real people), and history/source cautions. `baselineTurn` is placed mid-window so the historical plan stays `historico` across the card's window (`timing` penalty −4/turn; endpoints land at 42–46, never below 40). `op_sanzalas`, `op_comandos`, `op_fronteira` and `op_aldeamentos` are umbrella/abstraction cards (dossier §0.3): scenes depict representative documented beats, not one named dated operation, and say so in the narrator text.

**Schema note (working tree 2026-12-17).** `src/sim/theatre.ts` currently adds `OperationSceneDef.hiddenBlocks`, `OperationPhaseDef.progressHidden`, `OperationOutcomeDef.outcomeHidden` (used only when `secrecy === 'secreta'`), plus seeded exposure rolls. None of these four ops is `secreta` (three `publica`, one `discreta`), so **no new field is needed** for this batch. `OperationSceneDef` has no `daysLater` field in the current type — do not include it. `TheatreMapRoute.via` is `{ x: number; y: number }[]`. `OperationProfile` has no separate `outcomes` vs `outcome` ambiguity: use `outcomes` (current type).

---

## 0. Shared decisions

| Op | Card name in `operations.ts` | Window (turns) | Secrecy | Map | baselineTurn | historicalPlan | fundingAllowed |
|---|---|---|---|---|---|---|---|
| `op_sanzalas` | Campanha de acção psicológica nas sanzalas | 1–4 (1961–62) | `publica` | `angola_norte` | 2 (1961–62) | `orcamento` + `comando_psicologica` + `normal` | `orcamento`, `colonos`, `requisicao` |
| `op_comandos` | Golpe de mão dos Fuzileiros contra bases da UPA | 2–5 (1961–62) | `discreta` | `angola_norte` | 3 (1962) | `orcamento` + `dfe1` + `normal` | `orcamento`, `reservados`, `requisicao` |
| `op_fronteira` | Operação de interdição da fronteira | 3–5 (1962) | `publica` | `angola_norte` | 3 (1962) | `orcamento` + `comando_fronteira` + `normal` | `orcamento`, `colonos`, `requisicao` |
| `op_aldeamentos` | Aldeamentos e campos de cultivo no Norte | 5–8 (1962–63) | `publica` | `angola_norte` | 6 (1962–63) | `orcamento` + `regiao_militar` + `normal` | `orcamento`, `colonos`, `requisicao` |

- **No cover options / no `exposure` / no `coverStory`:** only `secreta` profiles use `exposure` + cover options (`validateOperationPlan` requires a cover only for `secreta`). `op_comandos` is `discreta`: no cover field; public credit is suppressed on `falha`/`parcial`/`historico` by omitting `press` and by not giving `opiniao`/`autoridade` gains (only `exercito` internal credit + small `exercito`/`opiniao` on `sucesso`/`excepcional`). If product later wants hidden text for `discreta`, that needs engine changes (`secrecy === 'secreta'` checks in `progressLineFor`/`outcomeTextFor`/`sceneBlocksFor`); not required here.
- **Flags to preserve:**
  - `opFronteiraFeita: true` on **all five** outcomes of `op_fronteira` — `operationBlockedReason` still checks `flags.opFronteiraFeita === true` for the once-only gate, and `resolveTurn` no longer auto-sets `op.flag` for profiled ops (`src/sim/engine.ts` line 528).
  - `aldeamentos: true` on **all five** outcomes of `op_aldeamentos` — preserves the old `op.flag` behaviour for any content/ending that reads it.
  - `op_sanzalas`: old temporary flags `psicoSanzalas`/`psicoAtivaAte` are superseded by phase-1 `effects`; do not set stale flags.
- **Baseline → effects approximation (historical grade; total = outcome at launch + phase 1 next turn):**

| Op | Current card / engine baseline (dossier §2.4) | Historical outcome + phase 1 total in this draft | Notes |
|---|---|---|---|
| `op_sanzalas` | cost 110; effortBonus 1.5; extras 10/80/40; next turn `psicoSanzalas`: guerrilha growth −0.8, apoio +0.8 | outcome: `angola.controlo +0.2`; phase 1: `angola.apoio +0.8`, `angola.guerrilha −0.8`; flag `sanzalasFeita` | Support +0.8 / guerrilla −0.8 reproduces the next-turn flag as a one-off delta; small launch controlo +0.2 stands in for effortBonus 1.5. Remove old `psicoSanzalas` branch in `resolveAngolaWar` (lines 875–883) and flag cleanup (line 515). |
| `op_comandos` | cost 170; effortBonus 4.5; extras 30/60/260; requires fuzileiros ≥30, minTroops 18 | outcome: `angola.controlo +0.6`, `guerrilha −1.6`, `apoio −0.2`, `exercito +0.3`; phase 1: `angola.controlo +0.3`, `guerrilha −0.8` → total `controlo +0.9`, `guerrilha −2.4`, `apoio −0.2` | Strong guerrilla attrition (extraGuerDead 260 / effortBonus 4.5) scaled below Tridente's −2.2 single-turn; `apoio −0.2` surfaces the 60 civilian deaths without inventing a public scandal; no press on historical grade. |
| `op_fronteira` | cost 220; effortBonus 3; extras 40/250/90; minTroops 20; once only; next turn `fronteiraInterditada` cuts external support factor by 0.5 | outcome: `angola.controlo +0.3`, `guerrilha −0.3`, `apoio −0.3`, `opiniao −0.2`, flag `opFronteiraFeita`; phase 1: `angola.controlo +0.3`, `guerrilha −0.6` → total `controlo +0.6`, `guerrilha −0.9`, `apoio −0.3` | Phase 1 approximates the next-turn external-support reduction as a guerrilla/control delta; `apoio −0.3` reflects the 250 civilian-death load and crop/village destruction. Remove old `op_fronteira` flag-setting block (lines 554–558), cleanup (line 514) and `interditada` calculation (lines 870–874). |
| `op_aldeamentos` | cost 150; effortBonus 1.8; extras 15/110/35; requires ocupacao ≥40, minTroops 18; flag `aldeamentos` | outcome: `angola.controlo +0.6`, `apoio −0.7`, `guerrilha −0.3`, `opiniao −0.2`, flag `aldeamentos`; phase 1: `angola.controlo +0.4`, `apoio −0.4`, `guerrilha −0.2` → total `controlo +1.0`, `apoio −1.1`, `guerrilha −0.5`, `opiniao −0.2` | New explicit `apoio` cost is a [DESIGN] requirement grounded in dossier §4.5 (coercion, flight, hunger, abandonment); control/guerrilla approximate effortBonus 1.8 + extras. No old engine branch to remove beyond auto-flag (already skipped for profiled ops). |

- **Orthography / content guardrails:** PT pre-1990 throughout (`acção`, `objectivo`, `sector`, `colectivo`, `efectivo`, `directo`, `exacto`, `projecto`, `reacção`, `selecção`, `perspectiva`, `aspecto`, `excepção`, `adopção`, `contacto`, `actual`); avoid the `tests/orthography.test.ts` regex traps (post-AO90 spellings) and awkward trap words. No real-person speech blocks; no invented real commanders (all commanders are collective/generic commands or documented units). No graphic violence; civilian cost is stated in report/narrator text, never shown.

---

## 1. Shared map base `angola_norte` (new, original schematic SVG, 640×400)

Coordinates below are the dossier §8.2 schematic layout scaled ×0.64 from its 1000×640 grid to match the existing 640×400 maps (`guine_como`, `cabo_delgado`, `conakry`) and fixed point radii (`r` 7/10). They are **not** geographic data; tune label collisions in code. **Merge note (batch2 landed concurrently):** `research/drafts/2026-12-17-theatre-batch2.md` §1.3 already authors `angola_norte` at the dossier's `viewBox 0 0 1000 640`. Prefer batch2's base map and merge only the extra batch3 points/routes below converted ×1.5625 to 1000×640 (converted values listed after the 640×400 block), instead of duplicating `angola_norte`. If batch3's 640×400 base is chosen instead, rescale all batch2 `angola_norte` points/routes ×0.64 and keep one viewBox across the codebase.

```ts
// src/content/era1961/theatre/maps.ts — add entry (or merge with batch2 op_norte base)
angola_norte: {
  id: 'angola_norte',
  title: 'Angola · Norte, Dembos, Uíge e fronteira do Congo (esquema)',
  viewBox: '0 0 640 400',
  shapes: [
    { d: 'M 110 0 C 120 55 85 110 95 175 C 105 225 80 265 120 315 C 140 345 125 375 135 400', kind: 'costa' },
    { d: 'M 110 50 C 180 44 230 58 280 48 C 340 36 390 55 440 48', kind: 'rio' },
    { d: 'M 105 235 C 150 250 170 260 205 250 C 240 240 260 260 290 255', kind: 'rio' },
    { d: 'M 100 175 C 160 165 210 140 270 150 C 310 155 350 130 400 140', kind: 'rio' },
    { d: 'M 141 51 C 190 38 240 55 275 51 C 300 62 305 92 291 99 C 340 105 390 110 422 100 C 460 92 500 130 540 150', kind: 'fronteira' },
    { d: 'M 175 160 C 230 130 300 135 335 165 C 355 190 335 220 290 225 C 240 232 200 215 180 190 Z', kind: 'planalto' },
  ],
  points: [
    { id: 'luanda', x: 128, y: 291, label: 'Luanda', kind: 'base' },
    { id: 'caxito', x: 163, y: 259, label: 'Caxito', kind: 'base' },
    { id: 'ambriz', x: 109, y: 192, label: 'Ambriz', kind: 'base' },
    { id: 'tomboco', x: 195, y: 83, label: 'Tomboco', kind: 'base' },
    { id: 'noqui', x: 141, y: 51, label: 'Noqui', kind: 'base' },
    { id: 'maquela', x: 275, y: 51, label: 'Maquela do Zombo', kind: 'base' },
    { id: 'sacandica', x: 224, y: 44, label: 'Sacandica', kind: 'base' },
    { id: 'cuimba', x: 301, y: 80, label: 'Cuimba', kind: 'base' },
    { id: 'mbonzokongo', x: 291, y: 99, label: 'São Salvador do Congo', kind: 'base' },
    { id: 'sanza_pombo', x: 422, y: 115, label: 'Sanza Pombo', kind: 'ponto' },
    { id: 'carmona', x: 333, y: 141, label: 'Carmona (Uíge)', kind: 'base' },
    { id: 'negage', x: 358, y: 157, label: 'Negage', kind: 'base' },
    { id: 'zala', x: 154, y: 154, label: 'Zala', kind: 'ponto' },
    { id: 'onzo', x: 214, y: 150, label: 'Onzo', kind: 'ponto' },
    { id: 'ucua', x: 224, y: 204, label: 'Úcua', kind: 'base' },
    { id: 'quibaxe', x: 240, y: 186, label: 'Quibaxe', kind: 'ponto' },
    { id: 'quitexe', x: 269, y: 179, label: 'Quitexe', kind: 'ponto' },
    { id: 'nambuangongo', x: 243, y: 122, label: 'Nambuangongo', kind: 'objectivo' },
    { id: 'sanzala_dembos', x: 190, y: 175, label: 'Sanzalas dos Dembos', kind: 'ponto' },
    { id: 'sanzala_uige', x: 300, y: 170, label: 'Sanzalas do Uíge', kind: 'ponto' },
    { id: 'sanzala_congo', x: 248, y: 66, label: 'Sanzalas da fronteira', kind: 'ponto' },
    { id: 'acampamento', x: 185, y: 208, label: 'Acampamento UPA (esquema)', kind: 'objectivo' },
  ],
  routes: [
    { id: 'r_sanzalas_equipas', from: 'luanda', to: 'carmona', kind: 'terra', phase: 0, via: [{ x: 163, y: 259 }, { x: 190, y: 175 }, { x: 300, y: 170 }] },
    { id: 'r_sanzalas_escolas', from: 'sanzala_dembos', to: 'sanzala_congo', kind: 'terra', phase: 1, via: [{ x: 195, y: 83 }] },
    { id: 'r_comandos_mar', from: 'luanda', to: 'ambriz', kind: 'mar', phase: 0, via: [{ x: 72, y: 245 }] },
    { id: 'r_comandos_assalto', from: 'ambriz', to: 'acampamento', kind: 'rio', phase: 0, via: [{ x: 135, y: 200 }] },
    { id: 'r_comandos_batida', from: 'acampamento', to: 'zala', kind: 'terra', phase: 1, via: [{ x: 165, y: 180 }] },
    { id: 'r_comandos_emboscada', from: 'acampamento', to: 'onzo', kind: 'terra', phase: 1, via: [{ x: 195, y: 170 }] },
    { id: 'r_fronteira_posts', from: 'noqui', to: 'sanza_pombo', kind: 'terra', phase: 0, via: [{ x: 275, y: 51 }, { x: 301, y: 80 }, { x: 291, y: 99 }] },
    { id: 'r_fronteira_patrulhas', from: 'maquela', to: 'tomboco', kind: 'terra', phase: 0, via: [{ x: 232, y: 64 }] },
    { id: 'r_fronteira_interdicao', from: 'carmona', to: 'maquela', kind: 'terra', phase: 1, via: [{ x: 291, y: 99 }, { x: 301, y: 80 }] },
    { id: 'r_aldeamentos_concentracao', from: 'carmona', to: 'sanzala_dembos', kind: 'terra', phase: 0, via: [{ x: 300, y: 170 }] },
    { id: 'r_aldeamentos_colheitas', from: 'sanzala_dembos', to: 'sanzala_uige', kind: 'terra', phase: 1, via: [{ x: 230, y: 180 }] },
  ],
},
```

**If merging into batch2's 1000×640 `angola_norte`** (extra points/routes only; endpoints are existing ids, `via` converted ×1.5625 from the block above):

```ts
// Extra points to append to batch2's angola_norte.points (1000×640)
{ id: 'sanzala_dembos', x: 297, y: 273, label: 'Sanzalas dos Dembos', kind: 'ponto' },
{ id: 'sanzala_uige', x: 469, y: 266, label: 'Sanzalas do Uíge', kind: 'ponto' },
{ id: 'sanzala_congo', x: 388, y: 103, label: 'Sanzalas da fronteira', kind: 'ponto' },
{ id: 'acampamento', x: 289, y: 325, label: 'Acampamento UPA (esquema)', kind: 'objectivo' },

// Extra routes to append to batch2's angola_norte.routes (1000×640)
{ id: 'r_sanzalas_equipas', from: 'luanda', to: 'carmona', kind: 'terra', phase: 0, via: [{ x: 255, y: 405 }, { x: 297, y: 273 }, { x: 469, y: 266 }] },
{ id: 'r_sanzalas_escolas', from: 'sanzala_dembos', to: 'sanzala_congo', kind: 'terra', phase: 1, via: [{ x: 305, y: 130 }] },
{ id: 'r_comandos_mar', from: 'luanda', to: 'ambriz', kind: 'mar', phase: 0, via: [{ x: 113, y: 383 }] },
{ id: 'r_comandos_assalto', from: 'ambriz', to: 'acampamento', kind: 'rio', phase: 0, via: [{ x: 211, y: 313 }] },
{ id: 'r_comandos_batida', from: 'acampamento', to: 'zala', kind: 'terra', phase: 1, via: [{ x: 258, y: 281 }] },
{ id: 'r_comandos_emboscada', from: 'acampamento', to: 'onzo', kind: 'terra', phase: 1, via: [{ x: 305, y: 266 }] },
{ id: 'r_fronteira_posts', from: 'noqui', to: 'sanza_pombo', kind: 'terra', phase: 0, via: [{ x: 430, y: 80 }, { x: 470, y: 125 }, { x: 455, y: 155 }] },
{ id: 'r_fronteira_patrulhas', from: 'maquela', to: 'tomboco', kind: 'terra', phase: 0, via: [{ x: 363, y: 100 }] },
{ id: 'r_fronteira_interdicao', from: 'carmona', to: 'maquela', kind: 'terra', phase: 1, via: [{ x: 455, y: 155 }, { x: 470, y: 125 }] },
{ id: 'r_aldeamentos_concentracao', from: 'carmona', to: 'sanzala_dembos', kind: 'terra', phase: 0, via: [{ x: 469, y: 266 }] },
{ id: 'r_aldeamentos_colheitas', from: 'sanzala_dembos', to: 'sanzala_uige', kind: 'terra', phase: 1, via: [{ x: 359, y: 281 }] },
```

---

## 2. `op_sanzalas` — Campanha de acção psicológica nas sanzalas (Angola, 1961–62)

### Profile snapshot

| Field | Value |
|---|---|
| `opId` / `name` | `op_sanzalas` / `Campanha de acção psicológica nas sanzalas` |
| `theatre` / `secrecy` / `mapId` | `angola` / `publica` / `angola_norte` |
| `fundingAllowed` | `orcamento`, `colonos`, `requisicao` |
| `historicalPlan` | `{ funding: 'orcamento', commander: 'comando_psicologica', intel: 'normal' }` |
| `baselineTurn` | `2` (window 1–4; timing gives 46/50/46/42 across turns 1–4) |
| `reference` (approx) | `{ controlo: 87, guerrilha: 15, apoio: 57, internacional: 40, fit: 1.0 }` |
| Commanders (generic only — no invented real officer) | `comando_psicologica` (Exército, fit 0.86) · `administracao_norte` (Exército, fit 0.74) · `forca_aerea` (Força Aérea, fit 0.62) |
| Phases | 0 `sanzalas_equipas` «Equipas e fases iniciais» (turnOffset 0, 1961) · 1 `sanzalas_escolas` «Escolas e cartão-abstracção» (turnOffset 1, 1961–62) |
| Cover options | none (public) |

**Historical baseline:** public campaign, generic command, `orcamento`, `intel: normal`. Total historical effect: outcome `angola.controlo +0.2` + phase 1 `angola.apoio +0.8`, `angola.guerrilha −0.8`, flag `sanzalasFeita`. This reproduces the old next-turn `psicoSanzalas` effect (+0.8 apoio / −0.8 guerrilla growth) as a one-off next-turn delta and a small launch control gain for effortBonus 1.5. `extraCivDead 80` / `extraGovDead 10` / `extraGuerDead 40` are represented narratively (reprisals, night fear, coercion) and by `apoio`/`opiniao` losses in falha/parcial; no direct casualty fields exist in `Effect`.

```ts
// src/content/era1961/theatre/sanzalas.ts
import type { OperationProfile } from '../../../sim/theatre';

/**
 * Campanha de acção psicológica nas sanzalas (Angola, 1961–62) — public umbrella card.
 * Anchors: History Desk operations dossier §4.2 (no single named campaign; civic-military teams,
 * propaganda, schools, health posts; doctrine codified in «O Exército na Guerra Subversiva», Feb 1963;
 * «cartão-abstracção» is a game abstraction for population registration/control, not a documented term).
 * Representative beats, not one dated operation; all speakers and civic-military team members are fictional.
 */
export const SANZALAS_PROFILE: OperationProfile = {
  opId: 'op_sanzalas',
  name: 'Campanha de acção psicológica nas sanzalas',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'comando_psicologica',
      name: 'Comando da Acção Psicológica',
      role: 'Equipas cívico-militares · Acção psicossocial',
      branch: 'exercito',
      fit: 0.86,
      note: 'Comando genérico; a doutrina de «conquista e adesão das populações» será codificada em Fevereiro de 1963, em «O Exército na Guerra Subversiva».',
    },
    {
      id: 'administracao_norte',
      name: 'Administração Civil do Norte',
      role: 'Escolas, postos de saúde e autoridades locais',
      branch: 'exercito',
      fit: 0.74,
      note: 'Os serviços civis dão rosto à presença portuguesa, mas dependem da protecção das guarnições e dos régulos.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'Cobertura aérea e ligação às sanzalas',
      branch: 'forcaAerea',
      fit: 0.62,
      note: 'A aviação garante ligações e cobertura, mas não substitui as equipas no terreno.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'comando_psicologica', intel: 'normal' },
  baselineTurn: 2,
  reference: { controlo: 87, guerrilha: 15, apoio: 57, internacional: 40, fit: 1.0 },
  phases: [
    {
      id: 'sanzalas_equipas',
      title: 'Equipas e fases iniciais',
      turnOffset: 0,
      points: ['luanda', 'caxito', 'sanzala_dembos', 'sanzala_uige', 'carmona'],
      routes: ['r_sanzalas_equipas'],
      sceneId: 'sanzalas_equipas',
      progress: {
        falha: 'As equipas não chegam às sanzalas: estradas cortadas, guias que não aparecem e panfletos queimados antes de alguém os ler. A propaganda cai no vazio entre as guarnições.',
        parcial: 'Algumas equipas instalam-se junto às guarnições, mas as sanzalas mais afastadas continuam fechadas e desconfiadas; o contacto fica por metade.',
        historico: 'Equipas cívico-militares percorrem as sanzalas dos Dembos, do Uíge e da fronteira com panfletos, rádio e «acção de presença»; o contacto começa, mas o medo da UPA e a desconfiança limitam tudo.',
        sucesso: 'As equipas são recebidas em várias sanzalas e os primeiros postos de contacto abrem sem incidentes; a população começa a distinguir a tropa da guerrilha.',
        excepcional: 'História alternativa: equipas cívico-militares entram nas sanzalas em segurança e são recebidas por régulos e famílias; a presença portuguesa ganha raiz antes de qualquer coerção.',
      },
    },
    {
      id: 'sanzalas_escolas',
      title: 'Escolas e cartão-abstracção',
      turnOffset: 1,
      points: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      routes: ['r_sanzalas_escolas'],
      sceneId: 'sanzalas_escolas',
      progress: {
        falha: 'As escolas fecham e o cartão-abstracção é recusado em quase todas as sanzalas; a hostilidade cresce e a guerrilha recruta entre os descontentes.',
        parcial: 'Abrem algumas escolas e postos de saúde, mas o cartão-abstracção é visto como vigilância e a adesão das sanzalas fica pela metade.',
        historico: 'Escolas, postos de saúde e o cartão-abstracção ligam parte das sanzalas à administração; o apoio sobe em algumas povoações e a guerrilha cresce mais devagar no trimestre seguinte, mas a coerção e o medo limitam o resultado.',
        sucesso: 'As escolas e os postos funcionam e o cartão-abstracção é aceite em várias sanzalas; o apoio cresce e a guerrilha perde recrutamento e informação no Norte.',
        excepcional: 'História alternativa: escolas, saúde e cartão-abstracção consolidam uma rede de sanzalas leais sem coerção; a guerrilha perde base popular e o Norte ganha uma administração com rosto humano.',
      },
      effects: { angola: { apoio: 0.8, guerrilha: -0.8 } },
      effectsByGrade: {
        falha: { angola: { apoio: -0.6, guerrilha: 0.3 } },
        parcial: { angola: { apoio: 0.3, guerrilha: -0.3 } },
        sucesso: { angola: { apoio: 1.2, guerrilha: -1.1 } },
        excepcional: { angola: { apoio: 1.8, guerrilha: -1.6 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Palavras sem eco',
      outcome:
        'As equipas não conseguem entrar nas sanzalas e os panfletos são queimados ou entregues à guerrilha. A desconfiança cresce, as escolas não abrem e o Norte olha para a tropa como mais uma ameaça.',
      effects: { angola: { apoio: -0.6, guerrilha: 0.4 }, meters: { opiniao: -0.4, exercito: -0.3 } },
      press: '«NORTE: TROPAS REGRESSAM SEM ABRIR ESCOLAS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Meia campanha nas sanzalas',
      outcome:
        'Algumas equipas abrem escolas e postos de saúde, mas o cartão-abstracção é visto como delação e metade das sanzalas continua fora do contacto. O apoio sobe pouco e a guerrilha mantém a rede de informadores.',
      effects: { angola: { controlo: 0.1, apoio: 0.3, guerrilha: -0.2 }, meters: { opiniao: -0.2 } },
      press: '«ESCOLAS ABREM NO NORTE; ADESÃO FICA PELA METADE» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Sanzalas: conquistar e adesão',
      outcome:
        'Equipas cívico-militares, escolas, postos de saúde e o cartão-abstracção aproximam parte das sanzalas da administração. O apoio sobe em algumas povoações e a guerrilha cresce mais devagar no trimestre seguinte — mas a coerção e o medo da noite continuam a pesar no Norte.',
      effects: { angola: { controlo: 0.2 }, flags: { sanzalasFeita: true } },
      press: '«ACÇÃO PSICOLÓGICA NO NORTE: ESCOLAS E POSTOS JUNTO DAS SANZALAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Sanzalas ao lado da administração',
      outcome:
        'Escolas e postos de saúde funcionam, o cartão-abstracção é aceite em várias sanzalas e a população começa a informar a tropa. O apoio cresce e a guerrilha perde recrutamento no Norte; o Governo apresenta a campanha como prova de que a guerra se ganha com presença.',
      effects: {
        angola: { controlo: 0.4, apoio: 0.5, guerrilha: -0.4 },
        meters: { opiniao: 0.4, internacional: 0.3 },
        flags: { sanzalasFeita: true },
      },
      press: '«NORTE: SANZALAS ADEREM ÀS ESCOLAS E POSTOS DE SAÚDE» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Sanzalas: o Norte conquistado sem coerção',
      outcome:
        'História alternativa: escolas, postos de saúde e o cartão-abstracção consolidam uma rede de sanzalas leais sem deportações nem represálias. A guerrilha perde base popular no Norte e a administração ganha uma legitimidade que as armas nunca lhe deram.',
      effects: {
        angola: { controlo: 0.6, apoio: 0.8, guerrilha: -0.6 },
        meters: { opiniao: 0.8, internacional: 0.6, autoridade: 0.3 },
        flags: { sanzalasFeita: true, sanzalasExcepcional: true },
      },
      press: '«VITÓRIA NO NORTE: ESCOLAS ABREM EM TODAS AS SANZALAS» — A Hora Nova',
    },
  },
  scenes: {
    sanzalas_equipas: {
      id: 'sanzalas_equipas',
      opId: 'op_sanzalas',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Norte (Dembos, Uíge e fronteira)',
      dateLabel: '1961',
      title: 'Sanzalas — as equipas chegam ao Norte',
      mapId: 'angola_norte',
      highlightPoints: ['luanda', 'caxito', 'sanzala_dembos', 'sanzala_uige', 'carmona'],
      highlightRoutes: ['r_sanzalas_equipas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1961. No Norte de Angola, depois dos combates do Verão, as sanzalas continuam espalhadas pela mata, longe das guarnições. O Exército começa uma campanha de acção psicológica: equipas cívico-militares, panfletos, emissões de rádio e «acção de presença» junto das povoações. É uma campanha representativa de 1961–62, não uma operação única com data marcada.',
        },
        {
          kind: 'document',
          text: 'PANFLETO LANÇADO SOBRE AS SANZALAS (texto ilustrativo) — «A tropa portuguesa traz escola, médico e protecção. Quem ajuda os bandos atrai a guerra para a sanzala.»',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Mateus',
          role: 'Equipa cívico-militar · personagem ficcional',
          text: 'Meu comandante, entramos numa sanzala e ninguém fala. Os homens foram para a mata, as mulheres dizem que não sabem de nada e o professor fechou a escola. Se não trouxermos médico e comida, o panfleto é só papel.',
        },
        {
          kind: 'narrator',
          text: 'A campanha reúne equipas cívico-militares, autoridades administrativas, professores e pessoal de saúde, com cobertura da Força Aérea. A doutrina só será codificada em Fevereiro de 1963, em «O Exército na Guerra Subversiva», com a «conquista e adesão das populações» no centro; no terreno, a presença portuguesa convive com o medo da UPA e com a memória das represálias.',
        },
        {
          kind: 'speech',
          speaker: 'D. Esperança',
          role: 'Professora de posto rural · personagem ficcional',
          text: 'Senhor alferes, as famílias mandam os filhos à escola se houver comida e se a noite for segura. Se a tropa prometer e não voltar, quem paga são elas.',
        },
      ],
    },
    sanzalas_escolas: {
      id: 'sanzalas_escolas',
      opId: 'op_sanzalas',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Dembos, Uíge e fronteira do Congo',
      dateLabel: '1961–1962',
      title: 'Sanzalas — escolas e cartão-abstracção',
      mapId: 'angola_norte',
      highlightPoints: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      highlightRoutes: ['r_sanzalas_escolas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1961–1962. Junto das guarnições abrem escolas e postos de saúde; a administração distribui o «cartão-abstracção», que liga cada família à sanzala e ao posto militar. A guerra continua: as sanzalas que aceitam a escola podem ser acusadas de colaborar; as que recusam ficam suspeitas de apoiar a guerrilha.',
        },
        {
          kind: 'speech',
          speaker: 'Enfermeiro Kiala',
          role: 'Posto de saúde · personagem ficcional',
          text: 'Hoje atendi vinte e três pessoas e vacinei nove crianças. À noite, dois homens vieram dizer-me que a sanzala não quer o cartão: dizem que é para vigiar. Se a tropa souber escutar, ainda ganhamos isto.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO DE SITUAÇÃO — SANZALAS DOS DEMBOS (texto ilustrativo). Escolas abertas: 3. Postos de saúde: 2. Cartões-abstracção emitidos: 147. Observações: duas famílias partiram para a mata depois da última patrulha; a guerrilha continua a passar à noite e a cobrar mantimentos.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Mateus',
          role: 'Equipa cívico-militar · personagem ficcional',
          text: 'O comandante quer números: escolas, cartões, doentes tratados. Mas o que decide se a sanzala fica connosco é a noite. Se a guerrilha aparecer e nós não estivermos lá, nenhum cartão vale nada.',
        },
        {
          kind: 'narrator',
          text: 'A campanha não é neutra: a acção psicológica anda de mãos dadas com o reordenamento e a vigilância. Em Nova Iorque e em Genebra, a repressão em Angola já é tema de resoluções e queixas; em Lisboa, o Governo fala de presença e de progresso. O apoio sobe em algumas sanzalas — e a desconfiança cresce nas outras.',
        },
      ],
    },
  },
};
```

**History / sources / cautions.** No named campaign «Campanha de acção psicológica nas sanzalas» found (Low for title, High for doctrine/practice) — dossier §4.2. Do not present «hearts and minds» as benign development: it coexisted with forced resettlement, surveillance and reprisals. Generic command only; no invented real commander. «Cartão-abstracção» is not documented in the dossier — keep it as a game/administrative abstraction (population registration/control card) without attributing a legal statute; if History Desk locates a documented term, revise the scene/report wording. `colonos` and `requisicao` are [DESIGN] trade-offs (strings/coercion; `requisicao` −18 score and −3 apoio via engine). Sources: [O4] A25A, [O5] IUM Angola, [O6] IUM Cadernos 9; UNGA 1807/1819 (Dec 1962) and ILO 1962 report context (dossier §4.2, §7). Engine cleanup: remove old `psicoSanzalas` flag handling (`engine.ts` lines 515, 559–562, 875–883) once this profile lands; historical baseline then comes from outcome + phase 1.

---

## 3. `op_comandos` — Golpe de mão dos Fuzileiros contra bases da UPA (Angola, 1961–62)

### Profile snapshot

| Field | Value |
|---|---|
| `opId` / `name` | `op_comandos` / `Golpe de mão dos Fuzileiros contra bases da UPA` |
| `theatre` / `secrecy` / `mapId` | `angola` / `discreta` / `angola_norte` |
| `fundingAllowed` | `orcamento`, `reservados`, `requisicao` |
| `historicalPlan` | `{ funding: 'orcamento', commander: 'dfe1', intel: 'normal' }` |
| `baselineTurn` | `3` (window 2–5; timing gives 46/50/46/42 across turns 2–5; historical anchor DFE 1 arrival 10 Nov 1961 is in scene text) |
| `reference` (approx) | `{ controlo: 88, guerrilha: 17, apoio: 58, internacional: 39, fit: 1.05 }` |
| Commanders (collective/unnamed only — no invented real officer) | `dfe1` «Destacamento de Fuzileiros Especiais n.º 1» (Fuzileiros, fit 0.86) · `comando_especial` «Comando das Forças Especiais» (Exército, fit 0.72) · `forca_aerea` «Comando da Força Aérea» (Força Aérea, fit 0.64) |
| Phases | 0 `comandos_assalto` «Desembarque e assalto ao acampamento» (turnOffset 0, 1961–62) · 1 `comandos_batida` «Batida e emboscadas nas vias de fuga» (turnOffset 1, 1962) |
| Cover options | none (`discreta`; no `exposure`/`coverStory`; credit withheld except `sucesso`/`excepcional`) |

**Command treatment.** No named commander is documented for a matching 1961–62 fuzileiro raid (dossier §4.3). The profile uses the documented unit **DFE 1** (created 13 Oct 1961, arrived Luanda 10 Nov 1961) as the historical command, plus generic collective commands. The card's «Fuzileiros e Comandos» is retrospective: in 1961–62 there were no units yet named «Comandos» (designation appears in 1963 with CI 25, Quibala) — stated in a commander note and in scene 0 narrator. The scene is a representative DFE raid near Ambriz, **not** *Três Mosqueteiros* (18 Oct 1962, Caluca, paratroopers, not fuzileiros); no map point or dialogue implies otherwise. Historical baseline total = outcome `controlo +0.6`, `guerrilha −1.6`, `apoio −0.2`, `exercito +0.3` + phase 1 `controlo +0.3`, `guerrilha −0.8` → `controlo +0.9`, `guerrilha −2.4`, `apoio −0.2`, `exercito +0.3`. No `press` on `falha`/`parcial`/`historico`; only `sucesso`/`excepcional` carry modest public credit.

```ts
// src/content/era1961/theatre/comandos.ts
import type { OperationProfile } from '../../../sim/theatre';

/**
 * Golpe de mão dos Fuzileiros contra bases da UPA (Angola, 1961–62) — discreet umbrella card.
 * Anchors: History Desk operations dossier §4.3 (DFE 1 created 13 Oct 1961, arrived Luanda 10 Nov 1961;
 * «Comandos» designation only from 1963 with CI 25 Quibala; Três Mosqueteiros 18 Oct 1962 was paratroopers,
 * not fuzileiros; small raids routine, no single matching fuzileiro raid documented).
 * Representative DFE raid; all speakers and soldiers are fictional.
 */
export const COMANDOS_PROFILE: OperationProfile = {
  opId: 'op_comandos',
  name: 'Golpe de mão dos Fuzileiros contra bases da UPA',
  theatre: 'angola',
  secrecy: 'discreta',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'reservados', 'requisicao'],
  commanders: [
    {
      id: 'dfe1',
      name: 'Destacamento de Fuzileiros Especiais n.º 1',
      role: 'Fuzileiros · DFE 1, chegado a Luanda em 10 de Novembro de 1961',
      branch: 'fuzileiros',
      fit: 0.86,
      note: 'Criado em Outubro de 1961 e chegado a Luanda a 10 de Novembro; especializado em assaltos anfíbios e fluviais.',
    },
    {
      id: 'comando_especial',
      name: 'Comando das Forças Especiais',
      role: 'Pára-quedistas e forças especiais · comando colectivo',
      branch: 'exercito',
      fit: 0.72,
      note: 'Em 1961–62 ainda não havia unidades com a designação «Comandos»; essa designação só aparece em 1963, com o CI 25, na Quibala.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'PV-2, T-6 e Alouette II/III',
      branch: 'forcaAerea',
      fit: 0.64,
      note: 'A aviação dá apoio de fogo e transporte heliportado, mas não segura o objectivo no chão.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'dfe1', intel: 'normal' },
  baselineTurn: 3,
  reference: { controlo: 88, guerrilha: 17, apoio: 58, internacional: 39, fit: 1.05 },
  phases: [
    {
      id: 'comandos_assalto',
      title: 'Desembarque e assalto ao acampamento',
      turnOffset: 0,
      points: ['luanda', 'ambriz', 'acampamento'],
      routes: ['r_comandos_mar', 'r_comandos_assalto'],
      sceneId: 'comandos_assalto',
      progress: {
        falha: 'O desembarque é detectado e o acampamento está vazio; os fuzileiros retiram-se sob fogo sem material nem prisioneiros.',
        parcial: 'O acampamento é atingido, mas a UPA reage a tempo e parte dos homens escapa pela mata com armas e documentos.',
        historico: 'Fuzileiros do DFE 1 desembarcam de noite perto de Ambriz e assaltam um acampamento da UPA no interior; capturam armas e documentação, mas a maior parte dos guerrilheiros dispersa-se na mata e há civis apanhados no fogo.',
        sucesso: 'O assalto é rápido e limpo: o acampamento é tomado, capturam-se armas e documentos e não se registam baixas civis.',
        excepcional: 'História alternativa: o golpe de mão desmonta a rede da UPA no sector, captura chefes e documentação sem baixas civis e a retirada faz-se sem uma única baixa portuguesa.',
      },
    },
    {
      id: 'comandos_batida',
      title: 'Batida e emboscadas nas vias de fuga',
      turnOffset: 1,
      points: ['acampamento', 'zala', 'onzo'],
      routes: ['r_comandos_batida', 'r_comandos_emboscada'],
      sceneId: 'comandos_batida',
      progress: {
        falha: 'Sem guias nem reforços, a batida perde-se na mata; a UPA reocupa o acampamento dias depois e a operação não deixa rasto.',
        parcial: 'A batida encontra pegadas e algum material abandonado, mas os guerrilheiros já atravessaram a fronteira ou refugiaram-se nas sanzalas.',
        historico: 'Nos dias seguintes, patrulhas e emboscadas nas vias de fuga apanham alguns grupos isolados e recuperam material; a UPA dispersa-se e volta a instalar-se noutro acampamento. A operação é discreta e não há comunicado público.',
        sucesso: 'As emboscadas nas vias de fuga fecham a retirada: a UPA perde homens e material e demora semanas a reorganizar-se no sector.',
        excepcional: 'História alternativa: a batida e as emboscadas apanham os grupos em fuga e desarticulam a rede local da UPA; a operação termina em silêncio, sem baixas civis e sem eco na imprensa.',
      },
      effects: { angola: { controlo: 0.3, guerrilha: -0.8 } },
      effectsByGrade: {
        falha: { angola: { guerrilha: 0.2 } },
        parcial: { angola: { guerrilha: -0.3 } },
        sucesso: { angola: { controlo: 0.4, guerrilha: -1.2 } },
        excepcional: { angola: { controlo: 0.5, guerrilha: -1.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Golpe de mão falhado',
      outcome:
        'O desembarque é detectado e o acampamento está vazio; os fuzileiros retiram-se sob fogo sem material nem prisioneiros. A operação fica em silêncio, mas o custo em homens e munições pesa no comando.',
      effects: { angola: { guerrilha: 0.4, apoio: -0.3 }, meters: { exercito: -0.5, opiniao: -0.2 } },
    },
    parcial: {
      grade: 'parcial',
      title: 'Acampamento tomado, UPA dispersa',
      outcome:
        'Os fuzileiros tomam o acampamento e capturam algum material, mas a UPA reage a tempo e dispersa-se pela mata. A operação discreta não traz crédito público e o comando pergunta se valeu o risco.',
      effects: { angola: { controlo: 0.2, guerrilha: -0.5, apoio: -0.2 }, meters: { exercito: 0.1 } },
    },
    historico: {
      grade: 'historico',
      title: 'Fuzileiros: golpe de mão no Norte',
      outcome:
        'Fuzileiros do DFE 1 desembarcam de noite perto de Ambriz e assaltam um acampamento da UPA no interior. Capturam armas e documentação, dispersam os guerrilheiros e retiram-se antes do amanhecer; há baixas civis na área e nenhum comunicado público. A operação é discreta: não há crédito político nem eco na imprensa.',
      effects: {
        angola: { controlo: 0.6, guerrilha: -1.6, apoio: -0.2 },
        meters: { exercito: 0.3 },
        flags: { comandosFeito: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Fuzileiros: assalto limpo',
      outcome:
        'O assalto é rápido e limpo: o acampamento é tomado com armas, documentos e prisioneiros, sem baixas civis e com retirada segura. A operação continua discreta, mas nos círculos militares e entre os colonos do Norte corre a notícia de que os fuzileiros sabem onde bater.',
      effects: {
        angola: { controlo: 0.9, guerrilha: -2.2, apoio: -0.1 },
        meters: { exercito: 0.6, opiniao: 0.2 },
        flags: { comandosFeito: true },
      },
      press: '«FUZILEIROS DESMANTELAM BASE DA UPA NO NORTE» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Fuzileiros: a rede da UPA desarticulada',
      outcome:
        'História alternativa: o golpe de mão captura os chefes e a documentação da rede da UPA no sector, sem baixas civis e sem uma única baixa portuguesa. A operação termina em silêncio; durante semanas, a UPA não consegue reorganizar-se no Norte.',
      effects: {
        angola: { controlo: 1.2, guerrilha: -2.8, apoio: 0.2 },
        meters: { exercito: 0.8, opiniao: 0.6, autoridade: 0.2 },
        flags: { comandosFeito: true, comandosExcepcional: true },
      },
      press: '«GOLPE DE MÃO NO NORTE: REDE DA UPA DESARTICULADA» — A Hora Nova',
    },
  },
  scenes: {
    comandos_assalto: {
      id: 'comandos_assalto',
      opId: 'op_comandos',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Norte, perto de Ambriz (esquema representativo)',
      dateLabel: '1961–1962',
      title: 'Fuzileiros — o golpe de mão',
      mapId: 'angola_norte',
      highlightPoints: ['luanda', 'ambriz', 'acampamento'],
      highlightRoutes: ['r_comandos_mar', 'r_comandos_assalto'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Novembro de 1961. O Destacamento de Fuzileiros Especiais n.º 1 chegou a Luanda a 10 de Novembro, depois de criado em Outubro. Nos meses seguintes, lanchas e botes levam pequenos destacamentos ao longo da costa, de noite, para assaltar acampamentos da UPA no interior. Esta acção é representativa dos golpes de mão de fuzileiros em 1961–62; não corresponde a uma única operação documentada. Em 1961–62 ainda não existiam unidades com o nome «Comandos»: essa designação só aparece em 1963, com o CI 25, na Quibala.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Nunes',
          role: 'Destacamento de Fuzileiros · personagem ficcional',
          text: 'Desembarcamos em silêncio e voltamos antes do sol. O acampamento fica a duas horas de mata; quem fizer fogo antes da hora avisa a UPA e o resto é emboscada.',
        },
        {
          kind: 'narrator',
          text: 'O golpe de mão é a arma dos pequenos números: surpresa, velocidade e uma retirada limpa. Os fuzileiros levam armas ligeiras, granadas e rádio; a Força Aérea fica de sobreaviso, com PV-2 e T-6 prontos a intervir, e os helicópteros Alouette podem retirar feridos se o terreno deixar.',
        },
        {
          kind: 'speech',
          speaker: 'Guia Samba',
          role: 'Guia local · personagem ficcional',
          text: 'O acampamento está na clareira, mas há sanzalas a duzentos passos. Se atirarem para as cabanas, acertam em gente que não tem culpa da guerra.',
        },
        {
          kind: 'narrator',
          text: 'Ao amanhecer, os fuzileiros entram no acampamento. Capturam armas e documentação; a UPA dispersa-se na mata. As bases da UPA ficam muitas vezes junto de povoações, e os relatórios portugueses falam de baixas civis que a operação não conseguiu evitar.',
        },
      ],
    },
    comandos_batida: {
      id: 'comandos_batida',
      opId: 'op_comandos',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Dembos e estradas do Norte',
      dateLabel: '1962',
      title: 'Fuzileiros — a batida',
      mapId: 'angola_norte',
      highlightPoints: ['acampamento', 'zala', 'onzo'],
      highlightRoutes: ['r_comandos_batida', 'r_comandos_emboscada'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Nos dias seguintes à acção, os fuzileiros e as guarnições vizinhas batem as picadas e as vias de fuga. Não há comunicado público: em Lisboa, estas operações fazem-se em silêncio, longe dos jornais e dos discursos.',
        },
        {
          kind: 'speech',
          speaker: 'Cabo Tavares',
          role: 'Destacamento de Fuzileiros · personagem ficcional',
          text: 'Encontrámos rastos a sair da clareira em direcção ao rio. Se não os seguirmos hoje, amanhã já estão noutra sanzala e nós voltamos a atacar um acampamento vazio.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO RESERVADO — GOLPE DE MÃO (texto ilustrativo). Acampamento atingido; armas e documentação capturadas; prisioneiros: 2. Baixas civis confirmadas na área: 3. Comunicado público: nenhum. Observações: a UPA dispersou-se; recomenda-se batida nas vias de fuga e vigilância das sanzalas vizinhas.',
        },
        {
          kind: 'narrator',
          text: 'As emboscadas nas vias de fuga apanham grupos isolados e recuperam armas e mantimentos; a maior parte dos guerrilheiros dispersa-se e volta a instalar-se mais longe. Em 1962, o Exército cria o Centro de Instrução de Zemba, embrião das futuras forças especiais. O golpe de mão não decide a guerra: ganha tempo, material e alguns mapas — e paga-se em baixas civis que ninguém conta nos comunicados.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Nunes',
          role: 'Destacamento de Fuzileiros · personagem ficcional',
          text: 'Trouxemos documentos, armas e dois prisioneiros. Não trouxemos o acampamento: quando voltarmos, já lá não está ninguém. Esta guerra é assim — quem chega tarde encontra cinza.',
        },
      ],
    },
  },
};
```

**History / sources / cautions.** Dossier §4.3: DFE 1 created 13 Oct 1961, arrived Luanda 10 Nov 1961; DFE 2–4 later; 1962 Centro de Instrução de Zemba; «Comandos» from 1963 (CI 25, Quibala); *Três Mosqueteiros* (18 Oct 1962, Caluca) was 16 paratroopers + PV-2 + Alouette II, **not** fuzileiros — do not attribute it to DFE. Card is an umbrella/abstraction (Low for exact card, High for practices). No named 1961–62 fuzileiro raid commander documented → collective `dfe1`/generic commands only. Civilian deaths (card `extraCivDead 60`) are surfaced in progress/outcome/report text, not shown. `reservados` funding is [DESIGN] (discreet discretionary money; no documented reserved funding for a specific raid; ordinary extraordinary budget in dossier §6). `op_comandos` has no `theatre` field in `operations.ts` and defaults to Angola. No old engine branch to remove; auto-flag skipped for profiled ops, outcome sets `comandosFeito` on historico+.

---

## 4. `op_fronteira` — Operação de interdição da fronteira (Angola, 1962)

### Profile snapshot

| Field | Value |
|---|---|
| `opId` / `name` | `op_fronteira` / `Operação de interdição da fronteira` |
| `theatre` / `secrecy` / `mapId` | `angola` / `publica` / `angola_norte` |
| `fundingAllowed` | `orcamento`, `colonos`, `requisicao` |
| `historicalPlan` | `{ funding: 'orcamento', commander: 'comando_fronteira', intel: 'normal' }` |
| `baselineTurn` | `3` (window 3–5; timing gives 50/46/42 across turns 3–5) |
| `reference` (approx) | `{ controlo: 88, guerrilha: 17, apoio: 58, internacional: 39, fit: 1.05 }` |
| Commanders (generic/documented units only) | `comando_fronteira` «Comando da Fronteira Norte» (Exército, fit 0.84) · `batalhoes_fronteira` «Batalhões da Fronteira» (Exército, fit 0.76) · `forca_aerea` «Comando da Força Aérea» (Força Aérea, fit 0.62) |
| Phases | 0 `fronteira_postos` «Postos e patrulhas» (turnOffset 0, 1962) · 1 `fronteira_interdicao` «Interdição e contra-infiltração» (turnOffset 1, 1962) |
| Cover options | none (public) |

**Historical abstraction preserved.** The «Barragem da fronteira Norte» was studied and **never implemented** (terrain, vegetation, cost; CECA 1990 via IUM Angola) — narrator, report and progress lines say so explicitly. Do not conflate with the 1970 Mozambique «Operação Fronteira» (Rovuma, follow-up to Nó Górdio); scene 0 flags the distinction. UTCI (1963, paratroopers/trackers) is mentioned as the later response, not as part of this 1962 card. Historical baseline total = outcome `controlo +0.3`, `guerrilha −0.3`, `apoio −0.3`, `opiniao −0.2`, flag `opFronteiraFeita` + phase 1 `controlo +0.3`, `guerrilha −0.6` → `controlo +0.6`, `guerrilha −0.9`, `apoio −0.3`, `opiniao −0.2`. Phase 1 approximates the old next-turn external-support reduction (exter −0.5) as a one-off control/guerrilla delta; `opFronteiraFeita: true` on all five outcomes preserves the once-only gate.

```ts
// src/content/era1961/theatre/fronteira.ts
import type { OperationProfile } from '../../../sim/theatre';

/**
 * Operação de interdição da fronteira (Angola, 1962) — public umbrella card.
 * Anchors: History Desk operations dossier §4.4 (border garrisons and patrols after 1961 reoccupation;
 * «Barragem da fronteira Norte» studied but never implemented; UTCI created 1963; «Operação Fronteira»
 * is a different 1970 Mozambique operation; border sweeps burned crops/villages and displaced civilians).
 * No named commander documented; collective commands. All speakers are fictional.
 */
export const FRONTEIRA_PROFILE: OperationProfile = {
  opId: 'op_fronteira',
  name: 'Operação de interdição da fronteira',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'comando_fronteira',
      name: 'Comando da Fronteira Norte',
      role: 'Guarnições e patrulhas da fronteira com o Congo',
      branch: 'exercito',
      fit: 0.84,
      note: 'Comando genérico; a fronteira norte é longa, coberta de mata e impossível de fechar com um cordão contínuo.',
    },
    {
      id: 'batalhoes_fronteira',
      name: 'Batalhões da Fronteira',
      role: 'BCaç 92 e companhias de caçadores',
      branch: 'exercito',
      fit: 0.76,
      note: 'As guarnições dos postos reocupados em 1961 seguram as povoações, mas faltam homens para patrulhar toda a linha.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'Reconhecimento e apoio às guarnições',
      branch: 'forcaAerea',
      fit: 0.62,
      note: 'A aviação reconhece picadas e apoia postos isolados, mas não substitui a presença no terreno.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'comando_fronteira', intel: 'normal' },
  baselineTurn: 3,
  reference: { controlo: 88, guerrilha: 17, apoio: 58, internacional: 39, fit: 1.05 },
  phases: [
    {
      id: 'fronteira_postos',
      title: 'Postos e patrulhas',
      turnOffset: 0,
      points: ['noqui', 'maquela', 'cuimba', 'mbonzokongo', 'sacandica', 'tomboco'],
      routes: ['r_fronteira_posts', 'r_fronteira_patrulhas'],
      sceneId: 'fronteira_postos',
      progress: {
        falha: 'Os postos ficam isolados e as patrulhas não saem das guarnições; a infiltração passa entre eles sem ser notada.',
        parcial: 'Alguns postos são reforçados e uma ou outra coluna é interceptada, mas a fronteira continua aberta em quase toda a linha.',
        historico: 'Postos reforçados e algumas colunas interceptadas ao longo da fronteira do Congo; a «barragem» contínua nunca é montada — o terreno, a mata e a falta de homens tornam-na impossível. A infiltração continua, mas mais lenta e mais cara para a UPA/FNLA.',
        sucesso: 'Os postos coordenam-se com patrulhas e guias locais; várias colunas são interceptadas e o atravessamento da fronteira torna-se mais arriscado para a UPA/FNLA.',
        excepcional: 'História alternativa: postos, patrulhas, informação e apoio às populações fecham os principais corredores da fronteira; a UPA/FNLA perde abastecimento e a infiltração quase pára no trimestre.',
      },
    },
    {
      id: 'fronteira_interdicao',
      title: 'Interdição e contra-infiltração',
      turnOffset: 1,
      points: ['carmona', 'negage', 'maquela', 'cuimba', 'mbonzokongo', 'noqui'],
      routes: ['r_fronteira_interdicao'],
      sceneId: 'fronteira_interdicao',
      progress: {
        falha: 'A interdição não se traduz em resultados: as colunas da UPA/FNLA contornam os postos e reabastecem as bases no interior.',
        parcial: 'A pressão sobre os corredores reduz algumas infiltrações, mas o contrabando de armas e os refugiados continuam a cruzar a fronteira.',
        historico: 'A fronteira continua porosa: algumas colunas e carregamentos são interceptados, mas a UPA/FNLA reabre rotas e a infiltração prossegue. A operação reduz o apoio externo durante um trimestre; a barragem contínua nunca existiu e as buscas a sanzalas e colheitas deixam refugiados pelo caminho.',
        sucesso: 'Os corredores principais ficam sob vigilância e a UPA/FNLA infiltra-se menos e mais devagar; as buscas e a destruição de colheitas continuam a alimentar o êxodo para o Congo.',
        excepcional: 'História alternativa: a rede de postos, patrulhas e informação corta o reabastecimento da UPA/FNLA durante meses; o custo humano é contido e a fronteira deixa de ser uma auto-estrada para as armas.',
      },
      effects: { angola: { controlo: 0.3, guerrilha: -0.6 } },
      effectsByGrade: {
        falha: { angola: { guerrilha: 0.2, apoio: -0.3 } },
        parcial: { angola: { guerrilha: -0.2 } },
        sucesso: { angola: { controlo: 0.5, guerrilha: -0.9 } },
        excepcional: { angola: { controlo: 0.7, guerrilha: -1.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Fronteira aberta',
      outcome:
        'Os postos ficam isolados e as patrulhas não conseguem sair das guarnições; as colunas da UPA/FNLA atravessam a fronteira sem dificuldade. A operação é apresentada como um passo atrás e deixa claro que a fronteira do Congo não se fecha com um cordão de arame.',
      effects: {
        angola: { controlo: -0.2, guerrilha: 0.3, apoio: -0.3 },
        meters: { opiniao: -0.4, exercito: -0.3 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA DO CONGO: POSTOS ISOLADOS E PATRULHAS PARADAS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Fronteira vigiada a meio',
      outcome:
        'Alguns postos são reforçados e uma ou outra coluna é interceptada, mas a fronteira continua aberta em quase toda a linha. A UPA/FNLA muda de rota e a operação reduz pouco o apoio externo; nas sanzalas, as buscas e a destruição de colheitas deixam mais desconfiança do que segurança.',
      effects: {
        angola: { controlo: 0.2, guerrilha: -0.2, apoio: -0.3 },
        meters: { opiniao: -0.2 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA: ALGUMAS COLUNAS INTERCEPTADAS» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Fronteira: postos e patrulhas',
      outcome:
        'Os postos da fronteira norte são reforçados e algumas colunas são interceptadas, mas a «barragem da fronteira Norte» — estudada pelo comando — nunca é montada: o terreno, a mata e a falta de homens tornam-na impossível. A infiltração continua e a operação reduz o apoio externo da UPA/FNLA apenas durante um trimestre; as buscas e a destruição de colheitas deixam refugiados e ressentimento.',
      effects: {
        angola: { controlo: 0.3, guerrilha: -0.3, apoio: -0.3 },
        meters: { opiniao: -0.2 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA NORTE: POSTOS REFORÇADOS CONTRA A INFILTRAÇÃO» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Fronteira: corredores sob vigilância',
      outcome:
        'Os postos coordenam-se com patrulhas e guias locais e várias colunas são interceptadas; atravessar a fronteira torna-se mais arriscado para a UPA/FNLA. O apoio externo cai durante o trimestre e o Governo apresenta a operação como prova de que o Norte está a ser fechado — sem admitir que a barragem contínua nunca existiu.',
      effects: {
        angola: { controlo: 0.5, guerrilha: -0.6, apoio: -0.2 },
        meters: { opiniao: 0.3, exercito: 0.3 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA NORTE SOB CONTROLO: COLUNAS DA UPA INTERCEPTADAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Fronteira: o Congo já não passa',
      outcome:
        'História alternativa: postos, patrulhas, informação e apoio às populações fecham os principais corredores da fronteira norte; a UPA/FNLA perde abastecimento e infiltra-se muito menos. O custo humano é contido e o Norte ganha algum tempo — mas a fronteira continua a ser uma linha longa e difícil de defender.',
      effects: {
        angola: { controlo: 0.8, guerrilha: -1.0, apoio: -0.1 },
        meters: { opiniao: 0.6, exercito: 0.5, internacional: 0.3 },
        flags: { opFronteiraFeita: true, fronteiraExcepcional: true },
      },
      press: '«VITÓRIA NA FRONTEIRA: INFILTRAÇÃO QUASE PARADA» — A Hora Nova',
    },
  },
  scenes: {
    fronteira_postos: {
      id: 'fronteira_postos',
      opId: 'op_fronteira',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Fronteira norte (Noqui, Maquela, Cuimba, São Salvador)',
      dateLabel: '1962',
      title: 'Fronteira — os postos',
      mapId: 'angola_norte',
      highlightPoints: ['noqui', 'maquela', 'cuimba', 'mbonzokongo', 'sacandica', 'tomboco'],
      highlightRoutes: ['r_fronteira_posts', 'r_fronteira_patrulhas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1962. A fronteira norte de Angola com o Congo é uma linha longa, cortada por rios, picadas e mata fechada. Depois da reocupação de 1961, os postos de Noqui, Maquela do Zombo, Cuimba e São Salvador do Congo voltam a ter bandeira portuguesa. O comando estuda uma «barragem da fronteira Norte» — um cordão contínuo de postos e patrulhas — mas o terreno, a vegetação e o custo tornam o projecto impossível. A operação no terreno é uma abstracção representativa da interdição de 1962; não é a «Operação Fronteira» de 1970, em Moçambique.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Freitas',
          role: 'Guarnição da fronteira · personagem ficcional',
          text: 'Meu comandante, daqui até ao próximo posto são horas de picada e dois rios. Com os homens que tenho, patrulho a estrada e mais nada: quem quiser atravessar a mata passa por ali sem nos ver.',
        },
        {
          kind: 'narrator',
          text: 'As guarnições da fronteira — batalhões e companhias de caçadores, como o BCaç 92 — vivem de reabastecimentos irregulares e de guias locais. A Força Aérea reconhece picadas e apoia postos isolados; em Junho de 1961, um PV-2 perdeu-se perto de Sanza Pombo. As colunas da UPA e, depois de Março de 1962, da FNLA atravessam a fronteira de noite, com armas e mantimentos, em direcção às sanzalas do interior.',
        },
        {
          kind: 'document',
          text: 'ORDEM DE SERVIÇO (texto ilustrativo) — «Reforçar os postos da fronteira; patrulhar picadas e vaus; impedir a passagem de gente e material para as sanzalas. Não há efectivos para um cordão contínuo: onde não houver homens, marcar presença com patrulhas e reconhecimento aéreo.»',
        },
        {
          kind: 'speech',
          speaker: 'Guia Bento',
          role: 'Guia local · personagem ficcional',
          text: 'Os homens que passam não vêm pelos postos. Vêm pelo mato, à noite, e dormem nas sanzalas antes de seguir para sul. Se queimarem as colheitas dessas sanzalas, Deus que ajude os que lá ficam — vão acabar por dar razão aos que fogem.',
        },
      ],
    },
    fronteira_interdicao: {
      id: 'fronteira_interdicao',
      opId: 'op_fronteira',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Corredores da fronteira e estradas do café',
      dateLabel: '1962',
      title: 'Fronteira — a interdição',
      mapId: 'angola_norte',
      highlightPoints: ['carmona', 'negage', 'maquela', 'cuimba', 'mbonzokongo', 'noqui'],
      highlightRoutes: ['r_fronteira_interdicao'],
      blocks: [
        {
          kind: 'narrator',
          text: '1962. A interdição faz-se como se pode: patrulhas a pé, emboscadas nas picadas, controlo de vaus e guias locais. Não há arame nem linha contínua — a «barragem da fronteira Norte» ficou no papel. As colunas que atravessam são por vezes interceptadas; as que passam deixam armas, panfletos e recrutas às sanzalas do interior.',
        },
        {
          kind: 'speech',
          speaker: 'Cabo Mendes',
          role: 'Companhia de caçadores · personagem ficcional',
          text: 'Apanhámos três homens com caixas de munições e papel da UPA. Os outros dois que vinham atrás fugiram para o mato. Se não os seguirmos, amanhã já estão numa sanzala a dizer que a tropa não chega a todo o lado.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO DO COMANDO DA FRONTEIRA NORTE (texto ilustrativo). Postos guarnecidos: Noqui, Maquela, Cuimba, São Salvador, Sacandica, Tomboco. Colunas interceptadas no trimestre: 4. Barragem contínua: não montada — terreno e falta de efectivos. Observações: buscas a sanzalas e destruição de colheitas provocaram fuga de famílias para o Congo; a infiltração prossegue por picadas secundárias.',
        },
        {
          kind: 'narrator',
          text: 'A operação tem um custo escondido: as patrulhas queimam colheitas e cabanas para negar comida à guerrilha, e milhares de pessoas fogem para o Congo ou para o mato. Em Dezembro de 1962, a Assembleia-Geral da ONU aprova resoluções que condenam Portugal. Só em 1963 o Exército criará a UTCI, unidade de pára-quedistas e rastreadores para caçar colunas em infiltração.',
        },
        {
          kind: 'speech',
          speaker: 'D. Teresa',
          role: 'Camponesa do Zombo · personagem ficcional',
          text: 'Primeiro vieram os homens da UPA buscar milho. Depois veio a tropa queimar o que ficou. Agora dizem que a fronteira está fechada. Fechada para quem? Para nós, que não temos para onde ir.',
        },
      ],
    },
  },
};
```

**History / sources / cautions.** Dossier §4.4: «Barragem da fronteira Norte» studied, never implemented (terrain/vegetation/cost, CECA 1990 via IUM Angola, p. 28); Plan Centauro Grande (1962) prioritised Noqui–Luvaca strip + Dembos; border towns reoccupied 1961; UTCI created 1963; «Operação Fronteira» is Aug–Sep 1970 Rovuma follow-up to Nó Górdio — avoid name collision. UPA merged into FNLA in March 1962 (hence «UPA/FNLA» in 1962 text). Civilian cost: card `extraCivDead 250` reflected via `apoio −0.3` and report/narrator (crops/villages burned, refugees); UNGA 1807/1819 (Dec 1962) context. No named 1962 border commander documented → generic command only. Engine cleanup: remove old `op_fronteira` flag-setting block (`engine.ts` lines 554–558), `fronteiraInterditada` cleanup (line 514) and `interditada` external-support branch (lines 870–874); keep `opFronteiraFeita` flag from outcomes.

---

## 5. `op_aldeamentos` — Aldeamentos e campos de cultivo no Norte (Angola, 1962–63)

### Profile snapshot

| Field | Value |
|---|---|
| `opId` / `name` | `op_aldeamentos` / `Aldeamentos e campos de cultivo no Norte` |
| `theatre` / `secrecy` / `mapId` | `angola` / `publica` / `angola_norte` |
| `fundingAllowed` | `orcamento`, `colonos`, `requisicao` |
| `historicalPlan` | `{ funding: 'orcamento', commander: 'regiao_militar', intel: 'normal' }` |
| `baselineTurn` | `6` (window 5–8; timing gives 46/50/46/42 across turns 5–8; 1962–63) |
| `reference` (approx) | `{ controlo: 88, guerrilha: 22, apoio: 59, internacional: 38, fit: 1.05 }` |
| Commanders (generic only — no invented real commander) | `regiao_militar` «Comando da Região Militar» (Exército, fit 0.84) · `administracao_civil` «Administração Civil e Obras Públicas» (Exército, fit 0.75) · `milicias_locais` «Milícias e régulos» (Exército, fit 0.66) |
| Phases | 0 `aldeamentos_construcao` «Aldeamentos» (turnOffset 0, 1962) · 1 `aldeamentos_colheitas` «Colheitas» (turnOffset 1, 1963) |
| Cover options | none (public) |

**Historical baseline and popular-support cost.** Public programme, generic command, `orcamento`, `intel: normal`. Total historical effect: outcome `angola.controlo +0.6`, `apoio −0.7`, `guerrilha −0.3`, `opiniao −0.2`, flag `aldeamentos` + phase 1 `angola.controlo +0.4`, `apoio −0.4`, `guerrilha −0.2` → total `controlo +1.0`, `apoio −1.1`, `guerrilha −0.5`, `opiniao −0.2`, flag `aldeamentos`. Control/guerrilla approximate effortBonus 1.8 + extras (15/110/35); the explicit `apoio` loss is the required popular-support cost of coercive resettlement (dossier §4.5: flight, abandonment, hunger, information passing to guerrillas). `requisicao` funding stacks its own −18 score gate, −3 apoio and downgrade of excepcional, fitting the coercion lever; `colonos` is [DESIGN] strings/corruption pressure.

```ts
// src/content/era1961/theatre/aldeamentos.ts
import type { OperationProfile } from '../../../sim/theatre';

/**
 * Aldeamentos e campos de cultivo no Norte (Angola, 1962–63) — public umbrella card.
 * Anchors: History Desk operations dossier §4.5 (Plano Centauro Grande 1962; Plano Marfim Negro Jun 1963;
 * 130 aldeamentos in northern Angola 1961–64, planned up to 2,000 people each; coerced concentration,
 * wire/fences, single guarded entrance, militias, fields, wells, schools/health posts; flight, abandonment,
 * hunger, information passing to guerrillas; UNGA 2707 later condemns evictions).
 * Representative cluster, not one named operation (except «Robusta» — place/date unlocated, not used);
 * all speakers and families are fictional.
 */
export const ALDEAMENTOS_PROFILE: OperationProfile = {
  opId: 'op_aldeamentos',
  name: 'Aldeamentos e campos de cultivo no Norte',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'regiao_militar',
      name: 'Comando da Região Militar',
      role: 'Quadrícula e protecção dos aldeamentos',
      branch: 'exercito',
      fit: 0.84,
      note: 'A quadrícula e as companhias de caçadores protegem os aldeamentos, mas não substituem a administração civil.',
    },
    {
      id: 'administracao_civil',
      name: 'Administração Civil e Obras Públicas',
      role: 'Sítios, estradas, poços e campos de cultivo',
      branch: 'exercito',
      fit: 0.75,
      note: 'A administração escolhe os sítios e abre estradas; sem meios, os aldeamentos ficam em terra seca e longe das colheitas.',
    },
    {
      id: 'milicias_locais',
      name: 'Milícias e régulos',
      role: 'Vigilância e auto-defesa dos aldeamentos',
      branch: 'exercito',
      fit: 0.66,
      note: 'Os régulos e as milícias locais vigiam a entrada única; a lealdade depende da protecção e da comida.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'regiao_militar', intel: 'normal' },
  baselineTurn: 6,
  reference: { controlo: 88, guerrilha: 22, apoio: 59, internacional: 38, fit: 1.05 },
  phases: [
    {
      id: 'aldeamentos_construcao',
      title: 'Aldeamentos',
      turnOffset: 0,
      points: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      routes: ['r_aldeamentos_concentracao'],
      sceneId: 'aldeamentos_construcao',
      progress: {
        falha: 'Os aldeamentos não chegam a abrir: as famílias fogem para a mata, os sítios não têm água e as obras param.',
        parcial: 'Alguns aldeamentos abrem junto às guarnições, mas metade das famílias recusa-se a mudar ou deserta nas primeiras semanas.',
        historico: 'Famílias são concentradas em aldeamentos junto das guarnições e das estradas, com campos de cultivo e uma entrada vigiada; algumas aceitam por medo ou por comida, outras fogem para a mata. O controlo sobe, mas o apoio das populações cai com a coerção.',
        sucesso: 'Os aldeamentos abrem com poços, campos e escola, e várias famílias instalam-se sem resistência aberta; a protecção das guarnições reduz as incursões da UPA/FNLA.',
        excepcional: 'História alternativa: aldeamentos com água, campos e escolas recebem famílias por vontade própria; a protecção das guarnições separa a população da guerrilha sem o custo da coerção.',
      },
    },
    {
      id: 'aldeamentos_colheitas',
      title: 'Colheitas',
      turnOffset: 1,
      points: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo'],
      routes: ['r_aldeamentos_colheitas'],
      sceneId: 'aldeamentos_colheitas',
      progress: {
        falha: 'As primeiras colheitas perdem-se para a seca, a fome e os ataques da UPA/FNLA; os aldeamentos esvaziam-se e a guerrilha recruta entre os descontentes.',
        parcial: 'As colheitas chegam para alimentar alguns aldeamentos, mas a fome e o abandono minam a confiança; a UPA/FNLA ataca os mais isolados.',
        historico: 'As primeiras colheitas crescem nos campos novos, mas a fome, o abandono e os ataques aos aldeamentos isolados continuam; parte dos aldeados passa informação à guerrilha. O controlo sobe no mapa e o apoio popular continua a cair — o programa estende-se para Leste nos anos seguintes.',
        sucesso: 'As colheitas e os campos seguram a população nos aldeamentos; as milícias locais ajudam a proteger as povoações e a UPA/FNLA perde base de apoio no sector.',
        excepcional: 'História alternativa: colheitas abundantes, poços e escolas consolidam aldeamentos leais e protegidos; a guerra no Norte perde uma das suas fontes e a população encontra segurança sem perder a terra.',
      },
      effects: { angola: { controlo: 0.4, apoio: -0.4, guerrilha: -0.2 } },
      effectsByGrade: {
        falha: { angola: { controlo: -0.2, apoio: -0.8, guerrilha: 0.3 } },
        parcial: { angola: { controlo: 0.2, apoio: -0.5, guerrilha: -0.1 } },
        sucesso: { angola: { controlo: 0.5, apoio: 0.3, guerrilha: -0.5 } },
        excepcional: { angola: { controlo: 0.6, apoio: 0.8, guerrilha: -0.8 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Aldeamentos vazios',
      outcome:
        'Os aldeamentos não chegam a abrir e as famílias fogem para a mata; as obras param e a UPA/FNLA recruta entre os descontentes. O programa é apresentado como um recuo e deixa claro que concentrar populações à força não conquista ninguém.',
      effects: {
        angola: { controlo: -0.2, apoio: -0.8, guerrilha: 0.3 },
        meters: { opiniao: -0.5, exercito: -0.3 },
        flags: { aldeamentos: true },
      },
      press: '«ALDEAMENTOS NO NORTE: OBRAS PARAM E FAMÍLIAS FOGEM» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Aldeamentos a meio',
      outcome:
        'Alguns aldeamentos abrem junto às guarnições, mas metade das famílias recusa-se a mudar ou deserta nas primeiras semanas. O controlo sobe um pouco e o apoio das populações cai; o programa continua, mais por teimosia do que por resultado.',
      effects: {
        angola: { controlo: 0.3, apoio: -0.7, guerrilha: -0.1 },
        meters: { opiniao: -0.3 },
        flags: { aldeamentos: true },
      },
      press: '«NORTE: ALDEAMENTOS ABREM COM DIFICULDADES» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Aldeamentos e campos de cultivo',
      outcome:
        'Famílias são concentradas em aldeamentos junto das guarnições, com campos de cultivo, poços e uma entrada vigiada. O controlo português sobe no mapa, mas o preço é a coerção: fome, abandono e ataques da UPA/FNLA aos aldeamentos isolados; parte dos aldeados passa informação à guerrilha e o apoio popular cai.',
      effects: {
        angola: { controlo: 0.6, apoio: -0.7, guerrilha: -0.3 },
        meters: { opiniao: -0.2 },
        flags: { aldeamentos: true },
      },
      press: '«ALDEAMENTOS NO NORTE: POPULAÇÃO CONCENTRADA JUNTO ÀS GUARNIÇÕES» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Aldeamentos: colheitas e protecção',
      outcome:
        'Os aldeamentos abrem com poços, campos e escola, e as primeiras colheitas seguram a população. As milícias e as guarnições protegem os aldeamentos mais expostos e a UPA/FNLA perde base de apoio no sector; o custo em deslocados e terras perdidas continua a pesar.',
      effects: {
        angola: { controlo: 0.9, apoio: -0.2, guerrilha: -0.5 },
        meters: { opiniao: 0.3, exercito: 0.3 },
        flags: { aldeamentos: true },
      },
      press: '«ALDEAMENTOS DO NORTE: PRIMEIRAS COLHEITAS E ESCOLAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Aldeamentos: o Norte reordenado com consentimento',
      outcome:
        'História alternativa: aldeamentos com água, campos, escolas e protecção recebem famílias por vontade própria; a população separa-se da guerrilha sem o custo da coerção. O controlo sobe e o apoio popular também — a excepção que a história do programa raramente permitiu.',
      effects: {
        angola: { controlo: 1.3, apoio: 0.5, guerrilha: -0.8 },
        meters: { opiniao: 0.8, internacional: 0.5, exercito: 0.4 },
        flags: { aldeamentos: true, aldeamentosExcepcional: true },
      },
      press: '«ALDEAMENTOS DO NORTE: POPULAÇÃO ADERE AOS NOVOS POVOADOS» — A Hora Nova',
    },
  },
  scenes: {
    aldeamentos_construcao: {
      id: 'aldeamentos_construcao',
      opId: 'op_aldeamentos',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Dembos, Uíge e fronteira do Congo',
      dateLabel: '1962',
      title: 'Aldeamentos — concentrar para proteger',
      mapId: 'angola_norte',
      highlightPoints: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      highlightRoutes: ['r_aldeamentos_concentracao'],
      blocks: [
        {
          kind: 'narrator',
          text: '1962. O Governo e o Exército lançam no Norte um programa de aldeamentos e campos de cultivo: famílias dispersas nas sanzalas passam a ser concentradas junto das guarnições e das estradas, em povoados com casas, poços e uma entrada vigiada. É uma campanha representativa do reordenamento rural de 1962–63 — o Plano Centauro Grande é de 1962 e o Plano Marfim Negro de Junho de 1963 —, não uma única operação com data marcada.',
        },
        {
          kind: 'speech',
          speaker: 'Capitão Vaz',
          role: 'Companhia de quadrícula · personagem ficcional',
          text: 'Meu comandante, o sítio tem água e madeira, mas está longe das lavras. Se trouxermos as famílias à força, ficam connosco de dia e fogem à noite. Se lhes dermos poço e campo, talvez fiquem.',
        },
        {
          kind: 'narrator',
          text: 'Entre 1961 e 1964 serão criados cerca de cento e trinta aldeamentos no Norte de Angola, pensados para até dois mil habitantes cada, com campos de cultivo, assistência de saúde e auto-defesa. As famílias são muitas vezes avisadas ou obrigadas a mudar-se; os aldeamentos têm arame, um único portão vigiado e milícias locais. Depois de 1961, todos os habitantes são legalmente cidadãos portugueses e não há estado de emergência: a remoção forçada não tem base legal.',
        },
        {
          kind: 'speech',
          speaker: 'Régulo Kudi',
          role: 'Autoridade tradicional · personagem ficcional',
          text: 'Senhor capitão, a minha gente vai para onde o senhor mandar. Mas a terra é dos antepassados e o milho não cresce no sítio novo. Se derem escola e médico, os novos ficam; se derem só arame, os velhos voltam para a sanzala.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO DE INSTALAÇÃO (texto ilustrativo) — Aldeamento n.º 12: 64 famílias instaladas, 210 pessoas. Poço aberto; escola por abrir; campo de milho por limpar. Entrada única com portão e guarda de milícia. Observações: 9 famílias regressaram à sanzala de origem na primeira semana.',
        },
      ],
    },
    aldeamentos_colheitas: {
      id: 'aldeamentos_colheitas',
      opId: 'op_aldeamentos',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Aldeamentos do Norte',
      dateLabel: '1963',
      title: 'Aldeamentos — as colheitas',
      mapId: 'angola_norte',
      highlightPoints: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo'],
      highlightRoutes: ['r_aldeamentos_colheitas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1963. Nos campos novos, o milho começa a crescer. As famílias que ficaram nos aldeamentos vivem entre a protecção da guarnição e a vigilância do portão: quem sai para a sanzala precisa de autorização, quem recebe visita é vigiado. A UPA/FNLA ataca os aldeamentos mais isolados e tenta impedir as colheitas.',
        },
        {
          kind: 'speech',
          speaker: 'D. Marta',
          role: 'Aldeada · personagem ficcional',
          text: 'Temos poço e escola para os meninos, isso é verdade. Mas a comida não chega até à próxima colheita e os homens da guerrilha dizem que quem ficar aqui é traidor. Se a tropa não guardar as lavras, não sei quem fica.',
        },
        {
          kind: 'document',
          text: 'CIRCULAR DA ADMINISTRAÇÃO (texto ilustrativo) — «Nos aldeamentos, a saída para as sanzalas fica sujeita a autorização do chefe de posto. As colheitas serão recolhidas em celeiro comum e distribuídas pelas famílias inscritas. Qualquer contacto com elementos suspeitos será comunicado à guarnição.»',
        },
        {
          kind: 'narrator',
          text: 'As primeiras colheitas não resolvem o problema: há fome, abandono e famílias que fogem para a mata ou para o Congo. Em Lisboa, o programa é apresentado como prova de que o Exército protege e desenvolve; em Nova Iorque e em Genebra, as remoções forçadas e o trabalho agrícola vigorarão nas críticas à política portuguesa. O controlo sobe no mapa; o apoio das populações continua a cair.',
        },
        {
          kind: 'speech',
          speaker: 'Capitão Vaz',
          role: 'Companhia de quadrícula · personagem ficcional',
          text: 'O comandante pede-me números de gente instalada e de hectares lavrados. Eu vejo famílias que comem uma vez por dia e homens que nos escondem quem passa à noite. Ganhámos o terreno e perdemos a gente.',
        },
      ],
    },
  },
};
```

**History / sources / cautions.** Dossier §4.5: Plano Centauro Grande (1962), Plano Marfim Negro (Jun 1963), 130 aldeamentos in northern Angola 1961–64 (up to 2,000 people each; IUM Angola citing Cann 2005, Waals 2011, Nunes 2005); coerced concentration, wire/fences, single guarded entrance, militias, wells/schools/health posts; flight, abandonment, hunger, information passing to guerrillas; A25A calls great aldeamento operations «desastrosas» overall; UNGA Res. 2707 (14 Dec 1970) later condemns evictions. «Robusta» (A25A best-known Angolan aldeamento action) has no located place/date — do not name it as the scene's operation. No named commander documented for 1962–63 → generic commands only. `colonos` funding is [DESIGN] strings/land-labour pressure; `requisicao` fits forced labour/carriers and stacks its own −18 score / −3 apoio / excepcional downgrade. Flag `aldeamentos` kept on every outcome to match old card behaviour.

---

## 6. Code wiring / test checklist

1. **New files:** `src/content/era1961/theatre/sanzalas.ts` (`SANZALAS_PROFILE`), `comandos.ts` (`COMANDOS_PROFILE`), `fronteira.ts` (`FRONTEIRA_PROFILE`), `aldeamentos.ts` (`ALDEAMENTOS_PROFILE`) — copy the TS blocks above.
2. **Maps:** `src/content/era1961/theatre/maps.ts` — merge the four extra points and 11 routes into the single `angola_norte` base (use batch2's 1000×640 base + the converted 1000×640 block, or the 640×400 block if batch2's base is rescaled; do not ship two `angola_norte` definitions). Verify all scene `highlightPoints`/`highlightRoutes` exist and labels do not collide at 640/1000 width.
3. **Registry:** `src/content/era1961/theatre/index.ts` — import the four profiles and register in `THEATRE_PROFILES` (`op_sanzalas`, `op_comandos`, `op_fronteira`, `op_aldeamentos`).
4. **Engine cleanup (`src/sim/engine.ts`):**
   - Remove old `op_fronteira` and `op_sanzalas` flag-setting blocks (lines 554–562) and temp-flag cleanup (lines 514–515).
   - Remove `fronteiraInterditada`/`fronteiraAtivaAte` and `psicoSanzalas`/`psicoAtivaAte` branches in `resolveAngolaWar` (lines 870–883) — their historical effects now live in outcomes/phase 1; otherwise historical plans would double-count.
   - Confirm `for (const op of ops) { if (op.flag && !theatreProfileFor(op.id)) flags[op.flag] = true; }` (line 528) stays; outcomes now set `opFronteiraFeita` (all grades) and `aldeamentos` (all grades).
   - Optional warning on launch for `op_fronteira` (barrier never built) and `op_aldeamentos` (coercion/apoio cost) matching existing `op_tridente`/`op_no_gordio` warning style; not required for baseline.
5. **`src/content/era1961/operations.ts`:** ids/names/turns/requirements remain unchanged. Optional copy alignment only (not part of this draft's edit scope): `op_sanzalas.note` says «Apoio +2» while engine baseline is +0.8 apoio / −0.8 guerrilla growth (dossier §2.4) — flag for History Desk/Game Design; `op_comandos.note` already says «1961–62» matching `fromTurn 2`; `op_fronteira.note` already says once only; consider codex note that «Barragem da fronteira Norte» was never built and that «Operação Fronteira» 1970 Mozambique is distinct.
6. **Tests (`tests/theatre.test.ts`, `tests/operations.test.ts`):**
   - Update hard-coded profile list in `tests/theatre.test.ts` line 60 to include the four new ids (or iterate `Object.keys(THEATRE_PROFILES)`).
   - Add the four ids to the completeness loop (lines 61–88): 2 phases, 5 outcomes, scene blocks ≥3, highlights exist on map, progress lines >20 chars, `historicalPlan` validates with `secretFunds: 400, internacional: 60, opCost: 200`, `planIsHistorical` true, reference context scores 50 → `historico`.
   - Add reachability cases: for each new profile, low context + weak plan → `falha`; mid → `parcial`/`historico`; high context + `intel: 'reforcada'` + best commander + allowed funding → `sucesso`/`excepcional` (public gate: `excepcional` blocked by `intel: 'minima'`; `requisicao` downgrades excepcional to sucesso; `colonos` −14; `minima` −12).
   - Engine baseline tests (historical plan): launch `op_sanzalas` at turn 2 → `historico`, `alternateHistory === false`, outcome `angola.controlo +0.2`, phase-1 cue next turn applies `apoio +0.8`, `guerrilha −0.8`, flag `sanzalasFeita`; `op_comandos` at turn 3 → `discreta`, no exposure/cover required, no `press` on historico, phase-1 delta applied next turn; `op_fronteira` at turn 3 → flag `opFronteiraFeita` true and `operationBlockedReason` returns «Já foi lançada» afterwards for all grades (including `falha`); `op_aldeamentos` at turn 6 → flag `aldeamentos` true, `apoio` drops (negative), `historico` total matches table.
   - Timing sanity: historical plan at window endpoints (sanzalas t1/t4, comandos t2/t5, fronteira t3/t5, aldeamentos t5/t8) remains `historico` (scores 46/42), not `parcial`.
   - `op_comandos` `discreta`: assert no `exposure`/`coverStory`; `exposureRiskFor` returns 0; `press` absent on falha/parcial/historico and present only on sucesso/excepcional.
   - Funding trade-offs: `requisicao` applies −3 apoio and downgrades excepcional; `colonos` sets `colonosAgradecidos`; `reservados` on `op_comandos` draws `planSecretCost` from `secretFunds` and reduces Treasury share.
   - Orthography test: run `npx vitest run tests/orthography.test.ts`.
7. **i18n / EN:** existing `th.enNote` fallback covers untranslated theatre text; if Localisation adds EN mirror entries, include op names, map labels, progress lines, outcome titles/text, press and scenes. Parity test only if EN entries added.
8. **Proof (`scripts/proof.mjs`) / a11y (`scripts/a11y-audit.mjs`):** add at least one drive-through per op (or one public + `op_comandos` discreta) — WarRoom plan panel, launch scene, next-turn phase cue, briefing card, report effects; check screen-reader timeline text, «Saltar», reduced-motion static map and 390×844 @132% reflow with 0 overflow on a scene using `angola_norte`.
9. **History/codex:** optional codex/briefing entries: `op_sanzalas` = umbrella/abstraction, «cartão-abstracção» game term; `op_comandos` = DFE 1 and no «Comandos» before 1963, *Três Mosqueteiros* was paratroopers; `op_fronteira` = «Barragem» never implemented, UTCI 1963, distinct from 1970 Mozambique «Operação Fronteira»; `op_aldeamentos` = Centauro Grande/Marfim Negro, 130 aldeamentos 1961–64.

---

## 7. Sources and open cautions

- **Dossier anchors:** `research/history/2026-12-16-operations-dossier.md` §2.3–2.4 (profiles, baselines), §3 (master table), §4.2 (`op_sanzalas`), §4.3 (`op_comandos`), §4.4 (`op_fronteira`), §4.5 (`op_aldeamentos`), §6 (funding mapping), §7 (UN/ILO/OAU timeline), §8.2 (`angola_norte` schematic points/routes), §9 (open archive checks: AHM/CECA records for any named 1961–62 «acção psicológica» campaign; exact 1961–64 aldeamento counts/locations and legal status of forced relocation; «Barragem da fronteira Norte» study details and UTCI 1963 operations; whether any Angolan 1962 operation was named «Fronteira»), §10 source register ([O1]–[O27]; IUM Angola [O5], IUM Cadernos 9 [O6], A25A [O4], UNGA/UNSC [O11], finance [O19]).
- **Confidence flags carried into content:** all four cards are umbrella/abstractions (Low for exact title in `op_sanzalas`/`op_comandos`, High for documented practices); no named commanders invented; `op_sanzalas` «cartão-abstracção» is not sourced in the dossier (game abstraction — keep wording administrative, revisit if archive term found); `op_comandos` *Três Mosqueteiros* = paratroopers, not fuzileiros; `op_fronteira` «Barragem» never implemented; `op_aldeamentos` «Robusta» place/date unlocated (not used).
- **Design hypotheses marked [DESIGN]:** funding options (`reservados` for `op_comandos`; `colonos`/`requisicao` for public ops), outcome/phase numeric effects approximating current card baselines, baselineTurn mid-window choice, map coordinates (schematic, scaled 0.64, tune in code), `success`/`excepcional` outcomes flagged in text as alternate history where applicable (`excepcional` only). No alternate-history outcome text is presented as better in the UI; scene/progress wording for `excepcional` starts with «História alternativa:».
