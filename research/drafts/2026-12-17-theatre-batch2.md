# Teatro de Operações — rollout batch 2 draft (Viriato, Grifo, Marosca)

**Date:** 2026-12-17 · **Owner:** Writing Room + History Desk (subagent draft) · **Status:** implementation-ready content draft + engineering contract. Only this file was created; product code, tests and docs were not touched; nothing committed.

**Scope:** `op_norte` (**Operação Viriato**, Angola, 1961; `publica`), `op_grifo` (**Operação Grifo**, Guiné, 1966; `discreta`), `op_marosca` (**Operação Marosca**, Tete, 1972/1973; `secreta`, leak timer turn 28).

**Read first / sources:** `plan/teatro-de-operacoes.md`; `research/history/2026-12-16-operations-dossier.md` §2.3, §2.4, §4.1, §4.9, §4.14, §5, §7, §8.2, §8.4, §9 (source keys `[O#]` below resolve there); existing profiles `src/content/era1961/theatre/{tridente,marVerde,aguia,noGordio,maps}.ts`; `src/sim/{theatre,types,engine,persist}.ts`; `src/content/era1961/operations.ts`; `tests/theatre.test.ts`; `scripts/qa/coverage.ts`.

**House style (must survive `tests/orthography.test.ts`):**
- PT pre-AO90 in every product string: `acção/acções`, `objectivo`, `efectivo`, `exército`, `sector`, `excepcional`, `pára-quedistas`, `reacção/reacções`, `directo`, `actual`, `colectivo`, `exacto`, `contacto`, `óptica`, `projecto`, `perspectiva`, `adoptar`, `correcto`.
- Months: `dateLabel` and scene prose use the existing mixed scene convention (`10 de julho — 9 de agosto de 1961` in `dateLabel`, matching Tridente; capitalised month names inside narrative blocks as in Nó Górdio / Águia are fine, pre-AO90 accepts both). Keep a single file internally consistent if Localisation normalises later.
- **Regex traps to avoid:** any word containing `ótic` after a non-word character, especially **«caótico»** (use `caos`, `confusão`, `descontrolo`); also avoid `exótico`, `narcótico`, `psicótico`. `expect(hits).toEqual([])` fails on them because `ó` is not a JS word character.
- Real people appear only in documented roles. Fictional soldiers/aides carry `personagem ficcional` in `role`. The one speech by a real figure in this batch (Deslandes, Viriato launch) is an authored dramatic line in the existing game manner, **not** a documented quotation; the only documented quotation used as such is the 7 October 1961 proclamation in a `document` block. Marosca has **no speech blocks** — documentary `narrator`/`document`/`report` only.
- Map points/routes are **original schematic coordinates** (dossier §8, some nudged 10–20 px so labels breathe), not geographic data; the map title carries `(esquema)` and `TheatreView` prints «Mapa esquemático». Tune labels in `TheatreMap` if they collide at 390×844.
- No new dependencies, no RTP/media copied.

---

## 0. Shared engineering contract

### 0.1 New optional fields for the Marosca leak timer

`OperationProfile` (`src/sim/theatre.ts`) gains:

```ts
export interface OperationProfile {
  // ...existing fields unchanged...
  /** Absolute turn on which a secret operation's historical leak fires (Marosca: 28 = 1973). */
  leakTurn?: number;
  /** Grades whose outcome includes the atrocity/cover-up and therefore the delayed leak. Default when leakTurn is set: ['historico', 'parcial']. */
  leakGrades?: OpGrade[];
}
```

`OperationProgress` (`src/sim/types.ts`) gains the field already promised by `plan/teatro-de-operacoes.md` §6 but missing from the type today:

```ts
export interface OperationProgress {
  // ...existing fields...
  leakedAtTurn?: number;
}
```

Persistence (`src/sim/persist.ts`): inside the `operationProgress` loop accept optional `leakedAtTurn` only when `Number.isInteger(p.leakedAtTurn) && p.leakedAtTurn >= 0`; keep `STATE_VERSION` 4 (optional field, no migration bump). No change to `exposureRiskFor`, `scoreOperation`, `validateOperationPlan` or `applyGates`; `isOperationExposed` keeps its current behaviour for profiles **without** `leakTurn` (Mar Verde).

### 0.2 Leak-timer semantics (deterministic, idempotent)

A profile with `leakTurn` must **not** use `isOperationExposed`'s `planIsHistorical` shortcut to apply `exposure.effects` at launch (today that shortcut would fire Marosca's 1973 leak on turn 27). Replace the launch exposure calculation with:

```ts
// resolveTheatreTurn — launch loop
const leakGrades: OpGrade[] = profile.leakGrades ?? ['historico', 'parcial'];
const isLeakProfile = profile.leakTurn !== undefined;
const criticalRisk = isExposureBand(risk) === 'critico'; // >= 75
const earlyLeak = isLeakProfile && (scored.grade === 'falha' || (leakGrades.includes(scored.grade) && criticalRisk));
const immediateExposed = isLeakProfile ? earlyLeak : isOperationExposed(profile, plan, scored.grade, risk);
s = applyEffect(s, outcome.effects);
if (immediateExposed && profile.exposure) s = applyEffect(s, profile.exposure.effects);
// progress for leak profiles:
const noLeakGrade = isLeakProfile && !leakGrades.includes(scored.grade);
const concludedAtLaunch = isLeakProfile ? (immediateExposed || noLeakGrade) : profile.phases.length <= 1;
const earlyCue = isLeakProfile && immediateExposed && profile.exposure?.sceneId;
const prog = {
  // ...existing fields...
  exposed: immediateExposed,
  leakedAtTurn: immediateExposed ? s.turn : undefined,
  phaseIndex: earlyCue ? profile.phases.length : 1,
  status: concludedAtLaunch ? ('concluida' as const) : ('emCurso' as const),
};
// cues: push the launch scene (phaseIndex: 0), then, if earlyCue, push
// { opId, sceneId: profile.exposure!.sceneId, phaseIndex: 1 } right after it.
// cues: launch scene always; if immediateExposed && profile.exposure?.sceneId, also queue
// { opId, sceneId: profile.exposure.sceneId, phaseIndex: 1 } right after the launch cue.
```

```ts
// resolveTheatreTurn — advance loop, before the generic phase advance
if (profile.leakTurn !== undefined) {
  const leakGrades: OpGrade[] = profile.leakGrades ?? ['historico', 'parcial'];
  if (!leakGrades.includes(prog.grade)) {
    progress[opId] = { ...prog, phaseIndex: profile.phases.length, status: 'concluida' };
    continue; // alternate clean outcome: no leak, no exposure flags, no scene
  }
  if (prog.leakedAtTurn !== undefined || prog.exposed) {
    progress[opId] = { ...prog, phaseIndex: profile.phases.length, status: 'concluida' };
    continue; // reload / idempotence: never reapply or requeue
  }
  if (s.turn >= profile.leakTurn) {
    s = applyEffect(s, profile.exposure?.effects);
    if (profile.exposure?.sceneId) cues.push({ opId, sceneId: profile.exposure.sceneId, phaseIndex: 1 });
    progress[opId] = {
      ...prog,
      exposed: true,
      leakedAtTurn: s.turn,
      phaseIndex: profile.phases.length,
      status: 'concluida',
    };
    warnings.push(
      'O que se passou em Tete em Dezembro de 1972 começa a circular em cartas de missionários: a imprensa estrangeira prepara-se para publicar (Internacional −1,2).',
    );
  }
  continue;
}
```

| Grade | Risk band at launch | Launch (turn 27) | Turn 28 (1973) | Cues / state |
|---|---|---|---|---|
| `historico`, `parcial` | `elevado` (histórico = 74) | `outcome.effects`; `exposed: false`; `leakedAtTurn: undefined`; `phaseIndex: 1`, `emCurso` | Leak fires once: `exposure.effects` (`internacional −1.2`, flags), warning above | Launch cue (phase 0); at turn 28 exposure cue `{ opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 1 }`; then `phaseIndex: 2`, `concluida` |
| `historico`, `parcial` | `critico` (≥ 75; e.g. `orcamento` + `sem_comunicado`, or `intel: 'minima'`) | Early leak: `outcome.effects` then `exposure.effects`; `exposed: true`; `leakedAtTurn: 27`; `phaseIndex: 2`, `concluida` | Nothing (already leaked; skip) | Launch cue then exposure cue |
| `falha` | any | Early leak (same as above) | Nothing | Launch cue then exposure cue |
| `sucesso`, `excepcional` (not in `leakGrades`) | any | `outcome.effects` only; **no** `exposure.effects`, no leak flags; `exposed: false`; `phaseIndex: 2`, `concluida` | Nothing | Launch cue only; alternate-history badge already automatic |

Notes:
- `phases[1]` stays in `profile.phases` with `turnOffset: 1` and `sceneId: 'marosca_exposicao'` so the phase rail, `persist.ts` cue validation (`profile.phases[cue.phaseIndex]?.sceneId === cue.sceneId` and `scene.phaseIndex === cue.phaseIndex`) and `TheatreView` timeline keep working unchanged.
- **Single source for the leak shock:** `exposure.effects`. Leave `phases[1].effects` / `effectsByGrade` **unset** for Marosca so nothing can apply `−1.2` twice.
- The `resolveTheatreTurn` report note branch for `secreta` currently hardcodes «a imprensa estrangeira fala de Conacri e a ONU prepara-se para actuar»; **generalise it** (e.g. per-profile `exposedNote` or neutral wording) so Marosca's report never says Conacri. At launch (hidden) the existing «A cobertura aguentou-se; não há crédito público nem condenação imediata.» is acceptable; at leak turn use a Tete/Wiriyamu/imprensa sentence.
- Existing `scripts/qa/coverage.ts` requires the turn-28 report warning to contain `Tete em Dezembro de 1972`; the literal warning above preserves it.

### 0.3 Baselines and anti-double-count rules

| Op | Engine today | What changes | Historical outcome | Baseline rule |
|---|---|---|---|---|
| `op_norte` | `resolveAngolaWar` reads `OPERATIONS.op_norte`: cost 180, `effortBonus 7`, `extraGovDead 95`, `extraCivDead 850`, `extraGuerDead 210`; **no immediate theatre deltas**; no flag | Profile registered; launch/phase-2 cues; new flags | `effects: { flags: { viriatoFeita: true } }` (launch); phase 2 `effects: { flags: { viriatoProclamada: true } }` | Keep `resolveAngolaWar` inputs untouched for this batch. Do **not** add `angola`/`meters` deltas to `historico` and do not duplicate legacy war inputs. Legacy war inputs apply to **every** launch of `op_norte` (any grade); alternate outcomes only add deltas on top. If later moving `extra*Dead`/`effortBonus` into outcomes, do all five grades at once and re-baseline tests. |
| `op_grifo` | Hardcoded in `resolveTurn` Guinea branch: `if (grifo) { gu.controlo += 0.6; gu.guerrilha -= 0.9; }` (cost 70) | **Delete** that legacy `if (grifo)` block; outcome effects apply in `resolveTheatreTurn` before Guinea drift (same order as before) | `effects: { guine: { controlo: 0.6, guerrilha: -0.9 }, flags: { grifoFeito: true } }`; no press; warning carries the human cost | Historical launch + next-turn = exactly today's +0.6/−0.9 at launch and no next-turn effect (`phases[1].effectsByGrade` only for alternates). `discreta` ⇒ no cover, `isOperationExposed` false. |
| `op_marosca` | Hardcoded in `resolveTurn` Mozambique branch (`+0.8 controlo`, `−1.5 apoio`, flags `maroscaFeita`/`maroscaSegredo`) and leak block `if (flags.maroscaSegredo === true && state.turn >= 28) { … internacional −1.2; flags maroscaExposta true / maroscaSegredo false }` (cost 100) | **Delete** both legacy blocks; launch effects in `outcome.historico.effects`; leak effects in `exposure.effects` at `leakTurn: 28`; preserve turn-27 flag timing and turn-28 warning | Launch: `{ mocambique: { controlo: 0.8, apoio: -1.5 }, flags: { maroscaFeita: true, maroscaSegredo: true } }`; leak (turn 28): `{ meters: { internacional: -1.2 }, flags: { maroscaExposta: true, maroscaSegredo: false, escandaloWiriyamu: true, bodeExpiatorio: true } }` | Same `mo` deltas before the Mozambique drift as legacy; no `internacional` hit at turn 27; at turn 28 exactly `−1.2` (plus two flags that no existing engine branch reads). No press lines ever. `endings.ts` line ~253 checks `f.maroscaExposta \|\| f.maroscaFeita`: see §3.8 checklist for the `maroscaLimpa` alternate guard. |

---

## 1. `op_norte` — Operação Viriato (Angola, 1961)

### 1.1 Profile metadata

| Field | Value |
|---|---|
| `opId` / `name` | `op_norte` / `Operação Viriato` |
| `theatre` / `secrecy` | `angola` / `publica` |
| `mapId` | `angola_norte` (new original schematic base map; viewBox `0 0 1000 640`) |
| `fundingAllowed` | `['orcamento', 'colonos', 'requisicao']` (historical `orcamento`; `colonos` = settler/coffee/company-pressure variant; `requisicao` = carriers/guides/local coercion, hurts `apoio`) |
| `historicalPlan` | `{ funding: 'orcamento', commander: 'deslandes', intel: 'normal' }` |
| `baselineTurn` | `1` (1961 II, May–Aug 1961; op card window `fromTurn: 1, toTurn: 2`; phase 2 `turnOffset: 1` lands in turn 2 = Sep–Dec 1961) |
| `reference` | `{ controlo: 80, guerrilha: 18, apoio: 52, internacional: 40, fit: 1.09 }` (historical plan + reference context = score 50 ⇒ `historico`) |
| `exposure` | none (public operation) |
| Historical cost | 180 from `reservas` (`orcamento`, 100%) |
| Historical baseline (engine) | `cost 180; effortBonus 7; extraGovDead 95; extraCivDead 850; extraGuerDead 210`; no immediate theatre deltas; no flag today |

**Launcher / reader contract (Viriato):**
- `resolveTheatreTurn` launch: `scoreOperation` → `historico`; `outcome.historico.effects` sets only `viriatoFeita: true`; legacy `resolveAngolaWar` still gets `op_norte` in `angolaOps` and produces today's exact effort bonus and casualty additions. Net state change vs no-op = today's baseline + `operationProgress.op_norte` + `flags.viriatoFeita` + one theatre cue.
- Phase 1 (`turnOffset: 1`, turn 2 for the historical launch) applies only `flags.viriatoProclamada: true` (no meter/theatre deltas) and queues `viriato_proclamacao`; report note uses the non-secret branch (`Teatro de Operações — Operação Viriato: …`).
- WarRoom plan panel appears automatically via `theatreProfileFor('op_norte')`; historical plan costs 180 Treasury (matches card cost); forecast from score; no cover/risk section (`publica`). Briefing card shows phase 2 progress after turn 2. `press` only for outcomes that define it (engine already gates `press` on `secrecy !== 'secreta'`).
- Alternate grades: `effects` add deltas on top of the unchanged legacy war inputs; every non-historical grade gets the automatic «História alternativa» badge (`alternateHistory = !(planIsHistorical && grade === 'historico')`).
- Warning (recommended, engine): on `op_norte` with `grade !== 'falha'` add a report warning surfacing the hidden cost, e.g. `'Viriato reocupou Nambuangongo, mas a povoação foi encontrada deserta: napalm e operações no Dembos deixaram entre 150 e 300 mil deslocados e as baixas civis nunca foram contadas.'` (do not change any numbers; optional if proof/test churn is a concern, but it keeps `extraCivDead` from being invisible).
- Tests/fixtures that break on the new cue: `tests/sim.test.ts` `playFull` asserts `s.phase === 'briefing'` after `afterReport(res.state)`, and both `historicalOrders` (turn 1) and `reformOrders` (turn 1) launch `op_norte`. Add a `while (s.phase === 'theatre') s = nextTheatreCue(s);` drain after `afterReport` (same as `tests/balance.test.ts`), and a turn-2 drain for the phase-2 cue. `tests/theatre.test.ts` line 60 exact key list must include `op_norte`.

### 1.2 Commanders (ready TS)

```ts
commanders: [
  {
    id: 'deslandes',
    name: 'General Venâncio Deslandes',
    role: 'Governador-Geral e Comandante-Chefe · Angola',
    branch: 'forcaAerea',
    fit: 0.9,
    note: 'Comando histórico da operação; governador-geral desde junho de 1961 e autor da proclamação de 7 de Outubro.',
  },
  {
    id: 'macanita',
    name: 'Tenente-Coronel Armando Maçanita',
    role: 'BCaç 96 · eixo Úcua–Quitexe–Nambuangongo',
    branch: 'exercito',
    fit: 0.86,
    note: 'Comandante histórico do eixo decisivo; entrou em Nambuangongo a 9 de Agosto de 1961.',
  },
  {
    id: 'abrantes',
    name: 'Capitão Rui Abrantes',
    role: 'Esquadrão de Cavalaria 149 · eixo Ambriz–Zala–Onzo',
    branch: 'exercito',
    fit: 0.78,
    note: 'Comandante da coluna de cavalaria que chegou a Nambuangongo em 10 de Agosto, após catorze dias de marcha.',
  },
  {
    id: 'oliveira',
    name: 'Tenente-Coronel Oliveira Rodrigues',
    role: 'BCaç 114 · eixo Caxito–Quissacala',
    branch: 'exercito',
    fit: 0.72,
    note: 'Comandante histórico do eixo oeste; a coluna parou em Quissacala e nunca chegou a Nambuangongo.',
  },
],
```

`branch: 'forcaAerea'` for Deslandes follows the dossier §2.3 («Air Force general/Governor»); if the History Desk archive check assigns him Army, only the display badge changes — `fit`, scoring and historical plan are unaffected. `reference.fit`/`historicalPlan.commander` are unchanged.

### 1.3 Map `angola_norte` — ready addition to `maps.ts` (schematic)

```ts
angola_norte: {
  id: 'angola_norte',
  title: 'Angola · Norte e Dembos (esquema)',
  viewBox: '0 0 1000 640',
  shapes: [
    { d: 'M 150 0 C 165 80 140 170 170 260 C 185 330 175 400 200 460 C 225 520 225 590 245 640', kind: 'costa' },
    { d: 'M 180 410 C 240 400 290 385 350 370 C 420 350 500 340 590 340', kind: 'rio' },
    { d: 'M 250 280 C 340 275 430 260 520 250 C 600 240 660 220 720 200', kind: 'rio' },
    { d: 'M 200 85 C 290 95 370 70 450 90 C 540 110 620 135 730 160', kind: 'fronteira' },
    { d: 'M 260 330 C 320 300 390 305 440 270 C 490 235 500 190 460 170 C 410 150 340 180 305 225 C 285 255 255 295 260 330 Z', kind: 'planalto' },
  ],
  points: [
    { id: 'luanda', x: 200, y: 455, label: 'Luanda', kind: 'base' },
    { id: 'caxito', x: 255, y: 405, label: 'Caxito', kind: 'base' },
    { id: 'quissacala', x: 320, y: 368, label: 'Quissacala', kind: 'ponto' },
    { id: 'pedra_verde', x: 350, y: 352, label: 'Pedra Verde', kind: 'objectivo' },
    { id: 'ucua', x: 350, y: 318, label: 'Úcua', kind: 'base' },
    { id: 'quibaxe', x: 375, y: 290, label: 'Quibaxe', kind: 'ponto' },
    { id: 'quitexe', x: 420, y: 280, label: 'Quitexe', kind: 'ponto' },
    { id: 'mucondo', x: 395, y: 250, label: 'Mucondo', kind: 'ponto' },
    { id: 'nambuangongo', x: 380, y: 190, label: 'Nambuangongo', kind: 'objectivo' },
    { id: 'quipedro', x: 455, y: 170, label: 'Quipedro', kind: 'base' },
    { id: 'ambriz', x: 170, y: 300, label: 'Ambriz', kind: 'base' },
    { id: 'zala', x: 240, y: 240, label: 'Zala', kind: 'ponto' },
    { id: 'onzo', x: 335, y: 235, label: 'Onzo', kind: 'ponto' },
    { id: 'sacandica', x: 350, y: 68, label: 'Sacandica', kind: 'base' },
    { id: 'caiongo', x: 500, y: 175, label: 'Caiongo', kind: 'objectivo' },
  ],
  routes: [
    { id: 'r_v96_ucua_quitexe', from: 'ucua', to: 'quitexe', kind: 'terra', phase: 0, via: [{ x: 375, y: 290 }] },
    { id: 'r_v96_quitexe_nambuangongo', from: 'quitexe', to: 'nambuangongo', kind: 'terra', phase: 0, via: [{ x: 395, y: 250 }, { x: 360, y: 220 }] },
    { id: 'r_v114_caxito_quissacala', from: 'caxito', to: 'quissacala', kind: 'terra', phase: 0, via: [{ x: 270, y: 392 }, { x: 285, y: 383 }] },
    { id: 'r_v149_ambriz_zala', from: 'ambriz', to: 'zala', kind: 'terra', phase: 0 },
    { id: 'r_v149_zala_onzo', from: 'zala', to: 'onzo', kind: 'terra', phase: 0 },
    { id: 'r_v149_onzo_nambuangongo', from: 'onzo', to: 'nambuangongo', kind: 'terra', phase: 0 },
    { id: 'r_v_air_luanda_quipedro', from: 'luanda', to: 'quipedro', kind: 'ar', phase: 1, via: [{ x: 300, y: 320 }, { x: 390, y: 230 }] },
    { id: 'r_v_esmeralda_ucua_pedra_verde', from: 'ucua', to: 'pedra_verde', kind: 'terra', phase: 1 },
    { id: 'r_v_border_nambuangongo_sacandica', from: 'nambuangongo', to: 'sacandica', kind: 'terra', phase: 1, via: [{ x: 360, y: 130 }] },
    { id: 'r_v_caiongo_nambuangongo', from: 'nambuangongo', to: 'caiongo', kind: 'terra', phase: 1 },
  ],
},
```

Notes: `quipedro` nudged from dossier (440,178) to (455,170) and `quibaxe` added for the label timeline; `M'banza-Kongo`, `Maquela`, `Noqui`, `Carmona`, `Negage`, `Sanza Pombo`, `Cuimba`, `Tomboco`, `Caluca` from dossier §8.2 can be added to this base map when authoring the other Angola ops (they are not needed by Viriato). Ponto labels in the Dembos cluster overlap at narrow widths — shorten to single words or tune `x/y` ±10 px in code; never claim survey accuracy.

### 1.4 Profile, phases and outcomes (ready TS, minus `scenes`/`commanders` shown separately)

```ts
export const VIRIATO_PROFILE: OperationProfile = {
  opId: 'op_norte',
  name: 'Operação Viriato',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  // commanders: see §1.2
  historicalPlan: { funding: 'orcamento', commander: 'deslandes', intel: 'normal' },
  baselineTurn: 1,
  reference: { controlo: 80, guerrilha: 18, apoio: 52, internacional: 40, fit: 1.09 },
  phases: [
    {
      id: 'viriato_colunas',
      title: 'As colunas para Nambuangongo',
      turnOffset: 0,
      points: ['luanda', 'caxito', 'quissacala', 'ucua', 'quitexe', 'mucondo', 'ambriz', 'zala', 'onzo', 'nambuangongo'],
      routes: [
        'r_v96_ucua_quitexe',
        'r_v96_quitexe_nambuangongo',
        'r_v114_caxito_quissacala',
        'r_v149_ambriz_zala',
        'r_v149_zala_onzo',
        'r_v149_onzo_nambuangongo',
      ],
      sceneId: 'viriato_colunas',
      progress: {
        falha: 'As três colunas foram retidas entre Quicabo e Quissacala; Nambuangongo fica fora de alcance e as baixas portuguesas sobem nas estradas do Dembos.',
        parcial: 'O BCaç 96 chegou a Nambuangongo, mas os eixos laterais ficaram pelo caminho e o Dembos continua por limpar; a estrada do café não reabriu.',
        historico: 'O BCaç 114 parou em Quissacala; o BCaç 96 entrou em Nambuangongo a 9 de Agosto, encontrada deserta; a Cav 149 chegou a 10 e os pára-quedistas saltaram em Quipedro a 11. 21 mortos e 61 feridos portugueses; napalm e deslocações em massa no Dembos.',
        sucesso: 'As três colunas convergiram no prazo: Quissacala caiu, Nambuangongo foi ocupada antes da retirada da UPA e as estradas do Norte reabriram com menos baixas e menos população deslocada.',
        excepcional: 'Nambuangongo foi ocupada com pouca resistência e sem bombardear sanzalas; a UPA retirou-se para o Congo e as populações começaram a regressar antes das chuvas.',
      },
    },
    {
      id: 'viriato_proclamacao',
      title: 'A proclamação e o balanço',
      turnOffset: 1,
      points: ['nambuangongo', 'quipedro', 'pedra_verde', 'sacandica', 'caiongo', 'luanda'],
      routes: [
        'r_v_air_luanda_quipedro',
        'r_v_esmeralda_ucua_pedra_verde',
        'r_v_border_nambuangongo_sacandica',
        'r_v_caiongo_nambuangongo',
      ],
      sceneId: 'viriato_proclamacao',
      progress: {
        falha: 'Sem Nambuangongo segura, as operações arrastaram-se para além de Outubro; a proclamação não veio e a UPA mantém bases no Dembos.',
        parcial: 'Pedra Verde e Sacandica foram limpas, mas Caiongo resistiu; a proclamação de 7 de Outubro soou a vitória incompleta e a UPA refez-se no Congo.',
        historico: 'Pedra Verde (Setembro), Sacandica (15 de Setembro) e Caiongo (3 de Outubro) fecharam o ciclo; a 7 de Outubro Deslandes proclamou a reconquista do Norte. A UPA refugiou-se no Congo e 150 a 300 mil pessoas ficaram deslocadas; a vitória foi sobretudo psicológica e temporária.',
        sucesso: 'Pedra Verde, Sacandica e Caiongo caíram depressa; a proclamação de 7 de Outubro encontrou estradas seguras e parte das populações a regressar. A UPA perdeu bases, mas conservou quadros no Congo.',
        excepcional: 'O Norte ficou reocupado com administração, escolas e colheitas a funcionar antes do fim do ano; a proclamação de 7 de Outubro teve conteúdo real e não apenas propaganda.',
      },
      effects: { flags: { viriatoProclamada: true } },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Viriato falhado: colunas retidas no Dembos',
      outcome:
        'As colunas ficaram presas entre Quicabo e Quissacala e Nambuangongo nunca foi atingida. A UPA mantém o Dembos e a estrada do café continua cortada; o Exército perdeu homens e material sem reconquistar nada, e as populações continuam a fugir.',
      effects: {
        angola: { controlo: -0.8, guerrilha: 0.6, apoio: -0.4 },
        meters: { opiniao: -1.0, exercito: -0.6 },
        flags: { viriatoFeita: true, viriatoFalhou: true },
      },
      press: '«VIRIATO: COLUNAS RETIDAS NO DEMBOS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Nambuangongo tomada, Norte por segurar',
      outcome:
        'O BCaç 96 entrou em Nambuangongo a 9 de Agosto, mas encontrou a povoação deserta e os eixos laterais ficaram pelo caminho. A UPA não foi destruída e refugia-se no Congo; a estrada do café não reabriu e o Norte continua longe de estar pacificado.',
      effects: {
        angola: { controlo: 0.4, guerrilha: -0.2, apoio: -0.4 },
        meters: { opiniao: -0.3 },
        flags: { viriatoFeita: true },
      },
      press: '«NAMBUANGONGO TOMADA; DEMBOS AINDA EM ARMAS» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Viriato: Nambuangongo e a proclamação',
      outcome:
        'Entre 10 de Julho e 9 de Agosto, as colunas do BCaç 96, do BCaç 114 e da Cav 149 convergiram sobre Nambuangongo. O BCaç 114 parou em Quissacala; o BCaç 96 entrou na povoação a 9 de Agosto e encontrou-a deserta, com a bandeira hasteada na igreja. A 7 de Outubro, Deslandes proclamou a reconquista do Norte. Vinte e um mortos e sessenta e um feridos portugueses; napalm e aviação sobre o Dembos, entre 150 e 300 mil deslocados e um número de mortos civis nunca apurado. A UPA refez-se no Congo: a vitória foi sobretudo psicológica e temporária.',
      effects: { flags: { viriatoFeita: true } },
      press: '«VIRIATO: NAMBUANGONGO RECUPERADA E NORTE PROCLAMADO» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Viriato: o Norte reocupado',
      outcome:
        'As três colunas convergiram no prazo previsto: Quissacala caiu, Nambuangongo foi ocupada antes de a UPA se retirar e a estrada do café reabriu antes das chuvas. Com melhor informação e comando, as baixas portuguesas descem e as populações deslocadas são menos; a UPA perde bases no Dembos, mas conserva quadros no Congo.',
      effects: {
        angola: { controlo: 1.2, guerrilha: -0.6, apoio: 0.3 },
        meters: { opiniao: 0.6, internacional: 0.5 },
        flags: { viriatoFeita: true },
      },
      press: '«VIRIATO: NORTE RECUPERADO ANTES DAS CHUVAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Viriato: o Norte reaberto',
      outcome:
        'História alternativa: a reocupação do Norte foi rápida e poupou as sanzalas. Nambuangongo e o Dembos ficaram sob controlo com administração, escolas e colheitas a funcionar antes do fim do ano; parte das populações deslocadas regressou e a UPA perdeu apoio no interior. A estrada do café voltou a escoar para Luanda — uma vitória política rara, que a História não conheceu.',
      effects: {
        angola: { controlo: 2.0, guerrilha: -1.0, apoio: 0.8 },
        meters: { opiniao: 1.0, internacional: 0.8 },
        flags: { viriatoFeita: true, viriatoExcepcional: true },
      },
      press: '«NORTE DE ANGOLA REABERTO: COLHEITAS E ESCOLAS A FUNCIONAR» — A Hora Nova',
    },
  },
  scenes: {
    viriato_colunas: {
      id: 'viriato_colunas',
      opId: 'op_norte',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Dembos e Nambuangongo',
      dateLabel: '10 de julho — 9 de agosto de 1961',
      title: 'Viriato — as colunas para Nambuangongo',
      mapId: 'angola_norte',
      highlightPoints: ['luanda', 'caxito', 'quissacala', 'ucua', 'quitexe', 'mucondo', 'ambriz', 'zala', 'onzo', 'nambuangongo'],
      highlightRoutes: [
        'r_v96_ucua_quitexe',
        'r_v96_quitexe_nambuangongo',
        'r_v114_caxito_quissacala',
        'r_v149_ambriz_zala',
        'r_v149_zala_onzo',
        'r_v149_onzo_nambuangongo',
      ],
      blocks: [
        {
          kind: 'narrator',
          text: '10 de Julho de 1961. Três colunas partem para o Norte de Angola com um objectivo comum: reocupar Nambuangongo, a povoação que a UPA proclama como capital, e reabrir a estrada do café. O BCaç 114 sobe de Caxito pelo eixo Anapasso–Quicabo–Quissacala; o BCaç 96 avança de Úcua por Quibaxe, Quitexe, Mucondo e Muxaluando; o Esquadrão de Cavalaria 149 sai de Ambriz por Zala e Onzo. São cerca de mil e cem a mil e trezentos homens, com artilharia, engenheiros e aviação — F-84G e PV-2 que desde 1 de Julho bombardeiam e metralham o Dembos, com napalm.',
        },
        {
          kind: 'speech',
          speaker: 'General Venâncio Deslandes',
          role: 'Governador-Geral e Comandante-Chefe · Angola',
          portrait: 'deslandes',
          text: 'As colunas vão convergir sobre Nambuangongo e reabrir a estrada do café. Às populações, prometemos protecção e trabalho; aos que continuarem com armas no Dembos, respondemos com a força que temos.',
        },
        {
          kind: 'narrator',
          text: 'O eixo do BCaç 114 trava em Quicabo: a 15 de Julho, seis mortos e treze feridos portugueses; a coluna de Oliveira Rodrigues não passa de Quissacala e nunca chega a Nambuangongo. No eixo do BCaç 96, os sapadores reconstroem a ponte de Dange sob fogo; em Quitexe e Mucondo as emboscadas sucedem-se. Os pára-quedistas e a aviação abrem caminho, mas as sanzalas vazias mostram que a população já fugiu para o mato.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Vilela',
          role: 'BCaç 96 · personagem ficcional',
          text: 'Meu comandante, a picada está limpa e as cubatas estão vazias. Encontrámos panelas no chão e mandioca por arrancar; a gente que aqui vivia levou o que pôde e meteu-se no mato. Se isto é vitória, é uma vitória sem gente.',
        },
        {
          kind: 'narrator',
          text: 'A 9 de Agosto, o BCaç 96 entra em Nambuangongo e encontra a povoação deserta; a bandeira é hasteada na igreja. A Cav 149 chega no dia seguinte e, a 11, os pára-quedistas saltam em Quipedro para cortar as rotas de fuga. A UPA retira-se para o Congo sem dar batalha decisiva. Do lado português contam-se 21 mortos e 61 feridos; das populações, entre 150 e 300 mil pessoas fugiram de casa, e as baixas civis nunca foram contadas.',
        },
      ],
    },
    viriato_proclamacao: {
      id: 'viriato_proclamacao',
      opId: 'op_norte',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Nambuangongo, Pedra Verde e Luanda',
      dateLabel: '11 de agosto — 7 de outubro de 1961',
      title: 'Viriato — a proclamação e o balanço',
      mapId: 'angola_norte',
      highlightPoints: ['nambuangongo', 'quipedro', 'pedra_verde', 'sacandica', 'caiongo'],
      highlightRoutes: [
        'r_v_air_luanda_quipedro',
        'r_v_esmeralda_ucua_pedra_verde',
        'r_v_border_nambuangongo_sacandica',
        'r_v_caiongo_nambuangongo',
      ],
      blocks: [
        {
          kind: 'narrator',
          text: 'Agosto e Setembro de 1961. Em Nambuangongo ficam guarnições e engenheiros; a estrada do café começa a ser desimpedida. Em meados de Setembro, a Operação Esmeralda limpa o maciço de Pedra Verde; a 15, um pelotão de pára-quedistas ocupa Sacandica e fecha a ligação à fronteira do Congo; a 3 de Outubro cai Caiongo, a última povoação na mão da UPA.',
        },
        {
          kind: 'document',
          text: 'Proclamação do Governador-Geral, 7 de Outubro de 1961: «As operações das Forças Armadas terminaram e deram lugar à actividade de policiamento militar.»',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Vilela',
          role: 'BCaç 96 · personagem ficcional',
          text: 'Meu comandante, Nambuangongo está nossa e o café vai voltar a descer para Luanda. Mas metade das sanzalas está queimada ou vazia, e quem voltar não encontra semente nem telhado. Sem mandioca e sem escola, a estrada do café é só um caminho para os homens passarem.',
        },
        {
          kind: 'narrator',
          text: 'Em Lisboa, o Governo apresenta Viriato como a reconquista do Norte e a imprensa fala de vitória psicológica. O custo ficou nas estradas do Dembos: 21 mortos e 61 feridos portugueses, aldeias queimadas pelo napalm e entre 150 e 300 mil deslocados. A UPA refez-se nas bases do Congo e, em Março de 1962, integra-se na FNLA, com treino argelino.',
        },
        {
          kind: 'narrator',
          text: 'A guerra em Angola não acabou: mudou de ritmo. Nambuangongo foi uma vitória sobretudo psicológica, e temporária — o mesmo padrão de objectivos encontrados vazios que voltará a repetir-se anos mais tarde.',
        },
      ],
    },
  },
};
```

### 1.5 Historical anchors, sources and cautions (Viriato)

- **Anchors (`[O4]` A25A, `[O6]` IUM Angola, `[O26]` A Voz de Ermesinde, `[O1]`/`[O2]` repo dossiers):** main operation 10 Jul–9 Aug 1961 (10 July is the A25A/IUM consensus; secondary variants 18 Jun/18 Jul flagged, not used); axes as in dossier §4.1; 15 Jul Quicabo 6 dead/13 wounded; BCaç 96 enters Nambuangongo **9 Aug, deserted** (flag on church); Cav 149 arrives 10 Aug; para drop at Quipedro 11 Aug; Pedra Verde/Esmeralda Sep (10/13–20 Sep contested → «meados de Setembro» in scene); Sacandica 15 Sep; Caiongo 3 Oct; Deslandes proclamation **7 Oct 1961** (documented sentence); Portuguese casualties **21 dead, 61 wounded** overall (A25A/IUM; variants 18/61 and column 7/21 flagged in dossier, not used in text); UPA disperses to Congo, UPA→FNLA March 1962 with Algerian training; **150,000–300,000** displaced (range, source conflict flagged); civilian dead uncounted; napalm/air strikes (F-84G/PV-2 from 1 Jul 1961) documented by A25A. Force ~1,100–1,300.
- **Do not:** give a single number for civilian dead or refugees; use the regex-trap word avoided in House style (`caos`/`confusão` instead); claim the UPA was destroyed; present Nambuangongo as a battle won against a defending enemy; invent a quote for a real officer beyond the clearly dramatised Deslandes line (flagged in draft; keep the `document` proclamation as the only verbatim quotation). The dossier's suggestion that `excepcional` could mean low civilian cost is kept as **alternate history only**; because legacy `extraCivDead 850` still applies on every launch in this batch, the outcome text avoids a literal «zero/low civilian deaths» claim and speaks of fewer displaced/administrative reoccupation. Revisit only if Engineering moves war inputs per grade.
- **Grade reachability (draft reference `controlo 80, guerrilha 18, apoio 52, internacional 40, fit 1.09`; low ctx = `controlo 20, guerrilha 80, apoio 10, internacional 5, fit 0.5`; high ctx = `controlo 98, guerrilha 4, apoio 100, internacional 100, fit 1.2`):** `historico` = historical plan + reference ctx = 50.0; `falha` = `requisicao` + `oliveira` + `intel: 'minima'` at low ctx = 3.8; `parcial` = `colonos` + `oliveira` + `intel: 'minima'` at reference ctx = 31.5; `sucesso` = `orcamento` + `deslandes` + `intel: 'reforcada'` at reference ctx = 74.0; `excepcional` = `orcamento` + `macanita` + `intel: 'reforcada'` at high ctx = 82.2.
- **Code/engine cautions:** `op_norte` is an Angola op whose legacy war inputs are read from `OPERATIONS` regardless of profile; do not move them without re-baselining. `tests/sim.test.ts` launches it at turn 1 and must drain theatre cues (see §1.1). Proof (`scripts/proof.mjs`) must call `resolveTheatre(...)` after turn 1 and turn 2 (launch + proclamação) before waiting for the next `.briefing-screen`, and can add a screenshot of the `op_norte` plan panel at turn 1 (`data-plan-panel="op_norte"`).

---

## 2. `op_grifo` — Operação Grifo (Guiné, 28 de Abril de 1966)

### 2.1 Profile metadata

| Field | Value |
|---|---|
| `opId` / `name` | `op_grifo` / `Operação Grifo` |
| `theatre` / `secrecy` | `guine` / `discreta` (no cover, `isOperationExposed` always false; public credit only in `sucesso`/`excepcional` with no scandal) |
| `mapId` | `guine` (new original schematic base map for Guiné; viewBox `0 0 1000 640`; existing `guine_como` stays for Tridente) |
| `fundingAllowed` | `['orcamento', 'colonos', 'requisicao']` (historical `orcamento`; `colonos` settler/company strings; `requisicao` hurts `apoio`) |
| `historicalPlan` | `{ funding: 'orcamento', commander: 'tinoco', intel: 'normal' }` |
| `baselineTurn` | `15` (1966 I, Jan–Apr 1966; op window `15–15`) |
| `reference` | `{ controlo: 82, guerrilha: 18, apoio: 54, internacional: 40, fit: 1.09 }` |
| `exposure` | none (`discreta`) |
| Historical cost | 70 from `reservas` (`orcamento`, 100%) |
| Historical baseline (engine today) | Launch `guine: { controlo: +0.6, guerrilha: −0.9 }`; no immediate meters; no next-turn effect |

**Launcher / reader contract (Grifo):**
- Delete the hardcoded `if (grifo) { gu.controlo += 0.6; gu.guerrilha -= 0.9; }` block in `resolveTurn`'s Guinea section. Historical grade applies `outcomes.historico.effects` in `resolveTheatreTurn` (before Guinea drift, same numerical result as legacy ±clamping; verify against baseline no-op test).
- No press line for `historico`/`parcial`/`falha` (discreta, no credit). Only `sucesso`/`excepcional` carry `press` and small `opinião`/`exército` credit.
- **Human cost in warning (required):** add to `resolveTheatreTurn` warnings when `op_grifo` launches with a non-`falha` grade (at least `historico`): `'Operação Grifo: a emboscada no corredor do Guileje foi dura — o capitão Luís Tinoco de Faria morreu e três guerrilheiros foram abatidos; sem crédito político.'` This keeps the net-positive engine numbers (`+0.6/−0.9`) while the progress lines, scene and report say what the ambush cost. Never write «coluna destruída» for the historical grade.
- Phase 2 (`grifo_consequencias`, `turnOffset: 1`, turn 16) applies no effects for `historico`/`parcial`; `effectsByGrade` adds small penalties/bonuses only for `falha`/`sucesso`/`excepcional`.
- Engine note for `discreta`: the non-secret report branch prints `Teatro de Operações — Operação Grifo: …`; `progress.exposed` stays false, `exposureRisk` 0; WarRoom forecast shows only preparation band (no cover/risk section).
- Proof: `scripts/proof.mjs` already clicks `op_grifo` at turn 15 (with `op_africanizacao`); add `resolveTheatre(...)` after turns 15 and 16 (launch + consequências) and `waitForSelector('.briefing-screen')` only after draining, otherwise the next-turn wait breaks on the new theatre cue. Optional screenshot of `data-plan-panel="op_grifo"` (turn 15 has two selected ops, check layout).

### 2.2 Commanders (ready TS)

```ts
commanders: [
  {
    id: 'tinoco',
    name: 'Capitão pára-quedista Luís Tinoco de Faria',
    role: 'Comando da companhia AB2 · Esquadra de Defesa Mista',
    branch: 'forcaAerea',
    fit: 0.9,
    note: 'Comandante histórico da companhia AB2; montou a emboscada no corredor do Guileje, onde foi mortalmente ferido a 28 de Abril de 1966.',
  },
  {
    id: 'ferreira',
    name: 'Alferes Ferreira da Silva',
    role: 'Pelotão de emboscada · AB2',
    branch: 'forcaAerea',
    fit: 0.78,
    note: 'Chefe do pelotão de emboscada segundo a imprensa da época (fonte de confiança média/baixa); sem o comandante da companhia, falta leitura de conjunto.',
  },
  {
    id: 'comando_ab2',
    name: 'Comando da companhia AB2',
    role: 'Comando colectivo · pára-quedistas',
    branch: 'forcaAerea',
    fit: 0.66,
    note: 'Sem o comandante histórico, a emboscada perde profundidade e a evacuação dos feridos fica mais lenta.',
  },
],
```

The unit is **AB2 / Esquadra de Defesa Mista**, not BCP 12 (created by Portaria n.º 22 260 of **20 October 1966**, formed/arrived December 1966 — the scene states this explicitly). Ferreira da Silva is documented only in a press account (Low/Medium) and is marked accordingly; if History Desk prefers stricter caution, drop `ferreira` and keep `tinoco` + `comando_ab2` (all five grades remain reachable with the two remaining options; re-check the sample table in §2.5).

### 2.3 Map `guine` — ready addition to `maps.ts` (schematic)

```ts
guine: {
  id: 'guine',
  title: 'Guiné · sul e corredor do Guileje (esquema)',
  viewBox: '0 0 1000 640',
  shapes: [
    { d: 'M 250 0 C 230 80 260 150 280 220 C 300 290 260 350 290 420 C 320 490 300 560 340 640', kind: 'costa' },
    { d: 'M 0 180 C 120 160 240 150 345 150 C 400 148 440 142 470 140', kind: 'rio' },
    { d: 'M 430 255 C 500 270 560 290 615 295 C 680 300 720 290 760 285', kind: 'rio' },
    { d: 'M 780 370 C 700 360 660 350 615 355 C 560 360 500 340 470 320', kind: 'rio' },
    { d: 'M 505 385 C 480 420 450 440 455 455 C 440 480 440 500 435 515', kind: 'rio' },
    { d: 'M 380 60 C 480 100 620 120 760 150 C 840 180 800 320 790 400', kind: 'fronteira' },
  ],
  points: [
    { id: 'bissau', x: 430, y: 255, label: 'Bissau', kind: 'base' },
    { id: 'catio', x: 425, y: 415, label: 'Catió', kind: 'base' },
    { id: 'cacine', x: 435, y: 545, label: 'Cacine', kind: 'base' },
    { id: 'mejo', x: 465, y: 455, label: 'Mejo', kind: 'base' },
    { id: 'guileje', x: 452, y: 495, label: 'Guileje', kind: 'ponto' },
    { id: 'emboscada', x: 492, y: 480, label: 'Emboscada', kind: 'objectivo' },
    { id: 'tenhege', x: 518, y: 508, label: 'Rio Tenhege', kind: 'ponto' },
  ],
  routes: [
    { id: 'r_grifo_mejo_emboscada', from: 'mejo', to: 'emboscada', kind: 'terra', phase: 0, via: [{ x: 478, y: 470 }] },
    { id: 'r_grifo_emboscada_tenhege', from: 'emboscada', to: 'tenhege', kind: 'terra', phase: 0 },
    { id: 'r_grifo_tenhege_mejo', from: 'tenhege', to: 'mejo', kind: 'terra', phase: 1, via: [{ x: 505, y: 490 }] },
  ],
},
```

Notes: coordinates follow dossier §8.1 (`mejo` 475,470; `guileje` 460,495; emboscada ~485,488; Tenhege ~500,500) nudged a few pixels for label spacing; **schematic**, not survey data. Other points from dossier §8.1 (`buba`, `bedanda`, `cacheu`, `bafata`, `gabu`, `bambadinca`, `xitole`, `tite`, `bolama`, `soga`, `madina`, `jolmete`, `guidage`, etc.) can be added to this base map for later Guiné ops (patrulhas, etc.).

### 2.4 Profile, phases and outcomes (ready TS)

```ts
export const GRIFO_PROFILE: OperationProfile = {
  opId: 'op_grifo',
  name: 'Operação Grifo',
  theatre: 'guine',
  secrecy: 'discreta',
  mapId: 'guine',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  // commanders: see §2.2
  historicalPlan: { funding: 'orcamento', commander: 'tinoco', intel: 'normal' },
  baselineTurn: 15,
  reference: { controlo: 82, guerrilha: 18, apoio: 54, internacional: 40, fit: 1.09 },
  phases: [
    {
      id: 'grifo_emboscada',
      title: 'A emboscada no corredor do Guileje',
      turnOffset: 0,
      points: ['mejo', 'guileje', 'emboscada', 'tenhege'],
      routes: ['r_grifo_mejo_emboscada', 'r_grifo_emboscada_tenhege'],
      sceneId: 'grifo_emboscada',
      progress: {
        falha: 'O grupo do PAIGC detectou a emboscada cedo e abriu fogo primeiro; o pelotão foi cercado e retirou-se com o capitão morto e vários feridos, sem abater mais do que um guerrilheiro.',
        parcial: 'A emboscada foi montada tarde e mal coberta; dois guerrilheiros foram abatidos, mas o PAIGC reagiu e obrigou o pelotão a retirar-se com o capitão gravemente ferido.',
        historico: 'O pelotão da AB2 emboscou o grupo do PAIGC no corredor do Guileje; três guerrilheiros foram abatidos, mas o PAIGC reagiu com metralhadoras pesadas e o capitão Luís Tinoco de Faria morreu antes do meio-dia. Sem crédito político.',
        sucesso: 'Com informação reforçada, a emboscada apanhou o grupo do PAIGC em profundidade: a coluna foi desfeita, houve armas apreendidas e o capitão Tinoco de Faria sobreviveu. Resultado discreto, sem manchetes.',
        excepcional: 'História alternativa: a AB2 desarticulou a coluna do PAIGC no Guileje sem perder o comandante, apreendeu armas e documentação e manteve o corredor patrulhado. Nenhum crédito público: a operação continua discreta.',
      },
    },
    {
      id: 'grifo_consequencias',
      title: 'O que ficou do Guileje',
      turnOffset: 1,
      points: ['bissau', 'mejo', 'guileje', 'tenhege'],
      routes: ['r_grifo_tenhege_mejo'],
      sceneId: 'grifo_consequencias',
      progress: {
        falha: 'A retirada sob fogo deixou o corredor do Guileje exposto: o PAIGC reaparece nas picadas e a pressão sobre Mejo aumenta nas semanas seguintes.',
        parcial: 'O pelotão volta a Mejo com baixas; a emboscada não altera o equilíbrio no corredor e o PAIGC continua a infiltrar-se pelo Rio Tenhege.',
        historico: 'O capitão Tinoco de Faria é sepultado em Bissau; três guerrilheiros abatidos, nenhum ganho de terreno e nenhum crédito político. Em Outubro nasce o BCP 12 e a guerra na Guiné continua com patrulhas e emboscadas.',
        sucesso: 'A coluna abatida na emboscada tarda a refazer-se; o comando da Guiné mantém a discrição e aproveita o golpe para reforçar a vigilância do corredor.',
        excepcional: 'O corredor do Guileje fica mais seguro e as infiltrações do PAIGC pelo Rio Tenhege rareiam; a operação nunca é reivindicada em público, mas o comando da Guiné sabe o que custou.',
      },
      effectsByGrade: {
        falha: { guine: { controlo: -0.3, guerrilha: 0.2 } },
        sucesso: { guine: { controlo: 0.2, guerrilha: -0.2 } },
        excepcional: { guine: { controlo: 0.3, guerrilha: -0.3 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Grifo falhado: emboscada desfeita',
      outcome:
        'O grupo do PAIGC detectou a emboscada antes de entrar na zona de fogo e respondeu com metralhadoras pesadas. O pelotão retirou-se com o capitão morto e vários feridos, sem qualquer ganho de terreno. Sem comunicado e sem crédito, a operação é apenas mais uma conta dura no corredor do Guileje.',
      effects: {
        guine: { controlo: -0.4, guerrilha: 0.2 },
        meters: { exercito: -0.4 },
        flags: { grifoFeito: true, grifoFalhou: true },
      },
    },
    parcial: {
      grade: 'parcial',
      title: 'Grifo: emboscada inconclusiva',
      outcome:
        'A emboscada foi montada tarde e o PAIGC não entrou inteiro na zona de fogo. Dois guerrilheiros foram abatidos, mas o grupo reagiu e o pelotão retirou-se com o capitão gravemente ferido. O corredor do Guileje fica como estava e nada é publicado.',
      effects: {
        guine: { controlo: 0.2, guerrilha: -0.3 },
        flags: { grifoFeito: true },
      },
    },
    historico: {
      grade: 'historico',
      title: 'Grifo: 28 de abril de 1966',
      outcome:
        'A 28 de Abril de 1966, um pelotão da companhia AB2 emboscou no corredor do Guileje um grupo do PAIGC que se infiltrava da Guiné-Conacri. Os guerrilheiros detectaram a emboscada e reagiram com metralhadoras pesadas; três foram abatidos. O capitão Luís Tinoco de Faria, ferido ao mudar de posição, morreu antes do meio-dia, e o pelotão retirou-se sob fogo até Mejo. A operação não teve efeito estratégico nem crédito político, e o BCP 12 só seria criado em Outubro.',
      effects: {
        guine: { controlo: 0.6, guerrilha: -0.9 },
        flags: { grifoFeito: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Grifo: coluna desfeita no Guileje',
      outcome:
        'Com informação reforçada, a emboscada da AB2 apanhou o grupo do PAIGC em profundidade. A coluna foi desfeita, houve armas e documentação apreendidas e o capitão Tinoco de Faria sobreviveu. A operação é discreta, mas o comando da Guiné colhe o crédito interno de um golpe limpo no corredor do Guileje.',
      effects: {
        guine: { controlo: 1.0, guerrilha: -1.4 },
        meters: { exercito: 0.4, opiniao: 0.3 },
        flags: { grifoFeito: true },
      },
      press: '«PÁRA-QUEDISTAS DESMANTELAM COLUNA DO PAIGC NO SUL» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Grifo: o corredor limpo',
      outcome:
        'História alternativa: a AB2 desarticulou a coluna do PAIGC no corredor do Guileje, apreendeu armas e documentação e manteve o comandante vivo. As infiltrações pelo Rio Tenhege rareiam e o corredor fica mais seguro. Sem manchetes internacionais, mas com crédito junto do Exército e da imprensa de Lisboa.',
      effects: {
        guine: { controlo: 1.6, guerrilha: -2.0 },
        meters: { exercito: 0.6, opiniao: 0.5 },
        flags: { grifoFeito: true, grifoExcepcional: true },
      },
      press: '«CORREDOR DO GUILEJE: PAIGC PERDE COLUNA E ARMAS» — A Hora Nova',
    },
  },
  scenes: {
    grifo_emboscada: {
      id: 'grifo_emboscada',
      opId: 'op_grifo',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Guiné · Corredor do Guileje',
      dateLabel: '28 de abril de 1966',
      title: 'Grifo — a emboscada do Guileje',
      mapId: 'guine',
      highlightPoints: ['mejo', 'guileje', 'emboscada', 'tenhege'],
      highlightRoutes: ['r_grifo_mejo_emboscada', 'r_grifo_emboscada_tenhege'],
      blocks: [
        {
          kind: 'narrator',
          text: '28 de Abril de 1966, madrugada. Pelas 00:30, um pelotão da companhia de pára-quedistas AB2, da Esquadra de Defesa Mista, sai da base de Mejo e instala uma emboscada no corredor do Guileje, junto ao Rio Tenhege, no sul da Guiné. A companhia é comandada pelo capitão pára-quedista Luís Tinoco de Faria. O objectivo é emboscar um grupo do PAIGC que se infiltra a partir da Guiné-Conacri. O BCP 12 ainda não existe: só será criado em Outubro de 1966.',
        },
        {
          kind: 'speech',
          speaker: 'Cabo Freitas',
          role: 'Pelotão da AB2 · personagem ficcional',
          text: 'Ninguém dispara antes de os ter a jeito. O capitão quer o grupo inteiro dentro da zona de fogo — e depois recuar em ordem, sem deixar ninguém para trás.',
        },
        {
          kind: 'narrator',
          text: 'Perto das 10:00, um grupo do PAIGC aproxima-se, detecta a emboscada e abre fogo de reconhecimento. Os pára-quedistas respondem e abatem três guerrilheiros. A reacção é rápida e bem dirigida: metralhadoras pesadas varrem o mato em tiro rasante. O capitão Tinoco de Faria é atingido quando muda de posição e fica gravemente ferido. O pelotão combate em retirada, a transportar os feridos, e é emboscado outra vez junto ao Rio Tenhege. O capitão morre perto do meio-dia.',
        },
        {
          kind: 'report',
          text: 'Parte de ocorrência (síntese): um oficial português morto; três guerrilheiros abatidos; retirada sob fogo para Mejo; missão sem efeito estratégico; sem comunicado público.',
        },
        {
          kind: 'narrator',
          text: 'Grifo não é apresentada em Lisboa nem celebrada nos quartéis: a emboscada não correu como planeado e custou a vida a um capitão. A companhia AB2 regressa a Mejo com os feridos e os mortos; do lado do PAIGC ficam três guerrilheiros abatidos. Os veteranos guardam a lição: disciplina de fogo, reconhecimento rápido e capacidade de contra-atacar.',
        },
      ],
    },
    grifo_consequencias: {
      id: 'grifo_consequencias',
      opId: 'op_grifo',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Guiné · Mejo, Guileje e Bissau',
      dateLabel: 'abril — dezembro de 1966',
      title: 'Grifo — o que ficou do Guileje',
      mapId: 'guine',
      highlightPoints: ['bissau', 'mejo', 'guileje', 'tenhege'],
      highlightRoutes: ['r_grifo_tenhege_mejo'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Abril de 1966. O pelotão regressa a Mejo com o corpo do capitão Tinoco de Faria e os feridos da emboscada. Em Bissau, o comando da Guiné faz o balanço: três guerrilheiros abatidos, um oficial morto, nenhum ganho de terreno e nenhum crédito político. A operação fica nos arquivos, sem comunicado público.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Cordeiro',
          role: 'Companhia AB2 · personagem ficcional',
          text: 'O capitão morreu porque a emboscada não tinha profundidade: quando o PAIGC percebeu que estávamos ali, veio-nos buscar com metralhadoras pesadas. Da próxima vez, ou temos mais homens e helicópteros para evacuar, ou não montamos emboscada a três horas da base.',
        },
        {
          kind: 'narrator',
          text: 'A 20 de Outubro de 1966, já depois de Grifo, é criado o Batalhão de Caçadores Pára-quedistas n.º 12, que chega à Guiné em Dezembro. A guerra no sul continua com patrulhas, quadrícula e emboscadas; o PAIGC mantém a pressão sobre Guileje, Cacine e a fronteira.',
        },
        {
          kind: 'narrator',
          text: 'Grifo entra na memória da companhia como uma das operações mais duras do corredor: o PAIGC não fugiu ao primeiro tiro e obrigou os pára-quedistas a combater em retirada. Sem crédito político, sem manchete, sem terreno ganho — só a lição.',
        },
      ],
    },
  },
};
```

### 2.5 Historical anchors, sources and cautions (Grifo)

- **Anchors (`[O23]` PáraQuedistas blog — veteran/tertiary, Low/Medium; `[O3]` engine/card):** **28 April 1966**, Guileje corridor near Rio Tenhege, paratroop base **Mejo**; platoon leaves Mejo at 00:30 and sets ambush before dawn; force = **Companhia de Pára-quedistas do AB2 / Esquadra de Defesa Mista (EDM)** under **Capitão pára-quedista Luís Tinoco de Faria**; ambush platoon led by **alferes Ferreira da Silva** per press (Low/Medium); **not BCP 12** (Portaria n.º 22 260 of 20 October 1966; formed/arrived Dec 1966); around 10:00 a PAIGC group approaches, detects the ambush, opens reconnaissance fire; paras kill **3 guerrillas**; guerrillas react fast with heavy machine guns («tiro rasante»); captain hit moving position, dies around midday; platoon fights delaying withdrawal carrying wounded, ambushed again at Rio Tenhege; **1 Portuguese dead (captain), 3 guerrillas killed**; no strategic effect, no public credit, no international press reaction located. Current engine baseline: cost 70; launch `guine controlo +0.6, guerrilha −0.9`; keep numbers, carry the cost in text/warning.
- **Do not:** show death graphically; put invented last words in Tinoco de Faria's mouth; call the unit BCP 12; write «coluna destruída» or «vitória limpa» for `historico`; give public credit in `historico`. Fictional voices: Cabo Freitas, Alferes Cordeiro (`personagem ficcional`).
- **Grade reachability (reference: `controlo 82, guerrilha 18, apoio 54, internacional 40, fit 1.09`; low ctx = `controlo 20, guerrilha 80, apoio 10, internacional 5, fit 0.5`; high ctx = `controlo 98, guerrilha 4, apoio 100, internacional 100, fit 1.2`):** `historico` = historical plan + reference ctx (50); `falha` = `requisicao` + `comando_ab2` + `intel: 'minima'` at low ctx = 2.0; `parcial` = `colonos` + `comando_ab2` + `intel: 'minima'` at reference ctx = 30.0; `sucesso` = `orcamento` + `tinoco` + `intel: 'reforcada'` at reference ctx = 74.0; `excepcional` = same plan at high ctx = 83.0. If `ferreira` is dropped, `comando_ab2` remains the low-fit alternate and the same cases work.
- **Cautions:** `discreta` credit only in `sucesso`/`excepcional` (and no scandal); keep `op_grifo` card text in `operations.ts` as already corrected (`AB2`, captain dies, no political credit). Map is schematic; `guine` base map may later be reused for `op_guine_patrulhas` etc.

---

## 3. `op_marosca` — Operação Marosca (Tete, 16 de Dezembro de 1972; exposta a 10 de Julho de 1973)

### 3.1 Profile metadata

| Field | Value |
|---|---|
| `opId` / `name` | `op_marosca` / `Operação Marosca` |
| `theatre` / `secrecy` | `mocambique` / `secreta` (no public credit ever; cover mandatory; leak timer) |
| `mapId` | `tete_zambeze` (new original schematic base map; viewBox `0 0 1000 640`) |
| `fundingAllowed` | `['reservados', 'orcamento']` — historical `reservados` (Treasury 35 + secret funds 65 of cost 100; exact budget line undocumented → abstraction, flagged); `orcamento` = risky alternate (audit trail; raises historical-plan risk to `critico` ⇒ early leak at launch) |
| `historicalPlan` | `{ funding: 'reservados', commander: 'videira', intel: 'normal', cover: 'sem_comunicado' }` |
| `baselineTurn` | `27` (1972; op window `27–27`; leak fires at absolute turn `28` = 1973) |
| `reference` | `{ controlo: 82, guerrilha: 18, apoio: 54, internacional: 38, fit: 1.09 }` |
| `leakTurn` / `leakGrades` | `28` / `['historico', 'parcial']` (default when omitted) |
| `exposure.baseRisk` | `82` → historical plan risk = 82 + 0 (cover) + 0 (intel normal) − 8 (`reservados`) = **74, banda `elevado`** (just below `critico` 75, so historical leak waits for turn 28) |
| Historical baseline today | Launch: `mocambique controlo +0.8, apoio −1.5`; flags `maroscaFeita: true`, `maroscaSegredo: true`. Turn 28: `maroscaSegredo: false`, `maroscaExposta: true`, `internacional −1.2`; warning at turn 28 containing `Tete em Dezembro de 1972` and `(Internacional −1,2)` |

**Launcher / reader contract (Marosca):**
- See §0.2 state machine. At turn 27 historical launch: `exposed: false`, `leakedAtTurn: undefined`, `phaseIndex: 1`, `status: 'emCurso'`; **no** `internacional` hit; no `maroscaExposta`; cue `{ opId: 'op_marosca', sceneId: 'marosca_represalia', phaseIndex: 0 }`.
- At turn 28 resolution: leak fires once; `applyEffect(exposure.effects)` → `internacional −1.2` + flags; warning emitted; cue `{ opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 1 }` queued; progress `exposed: true, leakedAtTurn: 28, phaseIndex: 2, status: 'concluida'`; `afterReport` routes to theatre exposure scene; then next-turn briefing (turn 29) shows Marosca completed/exposed.
- Report at turn 27: because `secrecy: 'secreta'`, engine prints `Comunicado oficial — Operação Marosca: <coverStory>` and the hidden-outcome line; outcome.effects apply; `outcome.press` omitted for all five grades (and engine ignores press for `secreta`). At turn 28 report must **not** print the hardcoded Conacri sentence; use a Tete/Wiriyamu line and the preserved warning.
- WarRoom plan panel: `secreta` warning + cover options (`sem_comunicado`, `rotina`, `negacao`); historical plan shows «Preparação incerta/sólida» per score (historical score 50 ⇒ `th.forecast.uncertain` = «Preparação incerta») and «Risco de exposição: Elevado» (74). Selecting `intel: 'minima'` or `orcamento` pushes risk into `Crítico` (visible band, qualitative only; no exact numbers in UI). `rotina` cover (+10) also pushes to `crítico` (82+10−8=84). `negacao` (−8) gives 66 (`elevado`).
- Outcomes `sucesso`/`excepcional` are **alternate clean operations (no massacre)**: `leakGrades` excludes them, so no leak, no exposure flags, no `internacional` hit, no public credit, alternate-history badge automatic. Do **not** let a massacre grade above `historico`; the historical grade is the massacre + cover-up + 1973 leak.
- Alternate-ending coherence: `src/content/era1961/endings.ts` line ~253 currently `if (f.maroscaExposta || f.maroscaFeita) extra.push('Wiriyamu fica na memória…')`; since `sucesso`/`excepcional` set `maroscaFeita: true` and `maroscaLimpa: true` (no `maroscaExposta`), guard that line as `if (f.maroscaExposta || (f.maroscaFeita && !f.maroscaLimpa))` (or omit `maroscaFeita` on clean alternates — prefer the guard plus `maroscaLimpa`). `coupRisk` already keys only on `maroscaExposta`.

### 3.2 Commanders (ready TS)

```ts
commanders: [
  {
    id: 'videira',
    name: 'Coronel Armindo Videira',
    role: 'Comando da Zona Operacional de Tete · ZOT',
    branch: 'exercito',
    fit: 0.86,
    note: 'Comandante histórico da ZOT em Dezembro de 1972; não ordenou nem executou a acção. Foi afastado em Agosto de 1973 por «negligência investigadora». O encobrimento e a fuga de informação pesam sobre o comando.',
  },
  {
    id: 'comando_zot',
    name: 'Comando do Sector F / ZOT',
    role: 'Cadeia de comando · Tete',
    branch: 'exercito',
    fit: 0.7,
    note: 'Comando colectivo sem rosto: menos protecção política e maior risco de fuga de informação.',
  },
],
```

`videira.fit = 0.86` is required so the secret-op hard gate (`excepcional` needs `intel: 'reforcada'`, top commander `fit >= 0.85`, strong funding) is satisfiable; historical plan fit cancels out in scoring (score 50 at reference). No acting alferes, no PIDE/DGS agent/inspector, and no company members appear as commanders, speakers or named perpetrators. The 6th Commands Company appears only as a unit in narrator text; no real person is shown committing the atrocity.

### 3.3 Covers, cover story and exposure (ready TS)

```ts
coverStory:
  'Sem comunicado público: uma acção de limpeza em Tete teria abatido 20 guerrilheiros da FRELIMO; o Governo não comenta e não há registo de baixas civis.',
exposure: {
  baseRisk: 82,
  coverOptions: [
    {
      id: 'sem_comunicado',
      label: 'Sem comunicado público: 20 guerrilheiros mortos',
      note: 'A versão histórica: um relatório interno fala de 20 guerrilheiros abatidos, sem armas nem prisioneiros; nada é publicado.',
      riskDelta: 0,
      scoreDelta: 0,
    },
    {
      id: 'rotina',
      label: 'Acção de rotina: patrulha e bombardeamento às machambas',
      note: 'Uma história de rotina não explica helicópteros, três povoações e missionários no local; o risco de fuga sobe.',
      riskDelta: 10,
      scoreDelta: -2,
    },
    {
      id: 'negacao',
      label: 'Negação total: Lisboa e Tete recusam comentar',
      note: 'O silêncio compra tempo e baixa o risco imediato, mas transforma o encobrimento na notícia quando o caso rebentar.',
      riskDelta: -8,
      scoreDelta: -4,
    },
  ],
  effects: {
    meters: { internacional: -1.2 },
    flags: {
      maroscaExposta: true,
      maroscaSegredo: false,
      escandaloWiriyamu: true,
      bodeExpiatorio: true,
    },
  },
},
```

`coverStory` is the in-world public line (never presented as truth of the operation; `TheatreView` labels it «Comunicado oficial»). `exposure.effects` is the single leak shock: exactly today's `internacional −1.2` plus the two baseline flags (`maroscaExposta`, `maroscaSegredo: false`) and two new inert flags for future briefing/codex hooks (`escandaloWiriyamu`, `bodeExpiatorio`). Optional [DESIGN] future enrichment — do not add in this batch without balance re-run: Church/`catolicos` and `opinião`/`autoridade` hits on leak.

### 3.4 Map `tete_zambeze` — ready addition to `maps.ts` (schematic)

```ts
tete_zambeze: {
  id: 'tete_zambeze',
  title: 'Moçambique · Tete e Zambeze (esquema)',
  viewBox: '0 0 1000 640',
  shapes: [
    { d: 'M 100 220 C 180 210 250 225 330 250 C 400 270 480 280 560 285 C 650 290 760 380 860 520', kind: 'rio' },
    { d: 'M 350 140 C 340 170 335 210 330 250', kind: 'rio' },
    { d: 'M 520 380 C 540 350 550 320 560 285', kind: 'rio' },
    { d: 'M 110 205 C 180 190 280 215 380 245 C 340 270 250 265 160 245 Z', kind: 'planalto' },
    { d: 'M 60 60 C 160 80 280 105 380 130', kind: 'fronteira' },
    { d: 'M 700 40 C 720 150 760 230 760 300', kind: 'fronteira' },
    { d: 'M 400 430 C 500 480 620 540 700 600', kind: 'fronteira' },
  ],
  points: [
    { id: 'songo', x: 330, y: 250, label: 'Songo · Cahora Bassa', kind: 'base' },
    { id: 'tete', x: 560, y: 285, label: 'Tete', kind: 'base' },
    { id: 'joawo', x: 438, y: 318, label: 'Joawo', kind: 'objectivo' },
    { id: 'wiriyamu', x: 492, y: 332, label: 'Wiriyamu', kind: 'objectivo' },
    { id: 'chawola', x: 468, y: 358, label: 'Chawola', kind: 'objectivo' },
    { id: 'changara', x: 565, y: 390, label: 'Changara', kind: 'ponto' },
    { id: 'furancungo', x: 680, y: 165, label: 'Furancungo', kind: 'base' },
    { id: 'zambia_arrow', x: 150, y: 70, label: 'Da Zâmbia', kind: 'desembarque' },
    { id: 'malawi_arrow', x: 790, y: 90, label: 'Do Malawi', kind: 'desembarque' },
    { id: 'beira_arrow', x: 860, y: 560, label: 'Para Beira / Chimoio', kind: 'desembarque' },
    { id: 'rhodesia_arrow', x: 420, y: 560, label: 'Da Rodésia', kind: 'desembarque' },
  ],
  routes: [
    { id: 'r_marosca_tete_wiriyamu', from: 'tete', to: 'wiriyamu', kind: 'ar', phase: 0, via: [{ x: 540, y: 300 }] },
    { id: 'r_marosca_tete_chawola', from: 'tete', to: 'chawola', kind: 'ar', phase: 0, via: [{ x: 530, y: 320 }] },
    { id: 'r_marosca_tete_joawo', from: 'tete', to: 'joawo', kind: 'ar', phase: 0, via: [{ x: 510, y: 295 }] },
  ],
},
```

Notes: village positions are **approximate schematic** placements (dossier §8.4 / §9 open item 15); the three labels are fanned out (dossier: Wiriyamu 485,335; Chawola 465,350; Joawo 455,325) to stay legible. Map caption/title marks `(esquema)`; do not present coordinates as geographic data. Other dossier §8.4 points (`moatize`, `zobue`, `fingoe`, `bene`, `chofombo`, `mucumbura`) and routes (`tete_sectorF`, `tete_frelimo`, `abanadela`) can be added when authoring `op_tete` / Tete ops.

### 3.5 Profile, phases and outcomes (ready TS)

```ts
export const MAROSCA_PROFILE: OperationProfile = {
  opId: 'op_marosca',
  name: 'Operação Marosca',
  theatre: 'mocambique',
  secrecy: 'secreta',
  mapId: 'tete_zambeze',
  fundingAllowed: ['reservados', 'orcamento'],
  // commanders: see §3.2
  historicalPlan: { funding: 'reservados', commander: 'videira', intel: 'normal', cover: 'sem_comunicado' },
  baselineTurn: 27,
  leakTurn: 28,
  leakGrades: ['historico', 'parcial'],
  reference: { controlo: 82, guerrilha: 18, apoio: 54, internacional: 38, fit: 1.09 },
  // coverStory + exposure: see §3.3
  phases: [
    {
      id: 'marosca_represalia',
      title: 'A madrugada de 16 de Dezembro',
      turnOffset: 0,
      points: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      routes: ['r_marosca_tete_wiriyamu', 'r_marosca_tete_chawola', 'r_marosca_tete_joawo'],
      sceneId: 'marosca_represalia',
      progress: {
        falha: 'A acção falhou antes de atingir as povoações: Raimundo não estava lá e não houve massacre, mas a operação foi imediatamente exposta e o encobrimento não se aguentou.',
        parcial: 'A acção atingiu apenas uma das povoações e não encontrou Raimundo; o número de vítimas é menor (63 mortos segundo o futuro inquérito), mas o encobrimento começa a rachar antes do tempo.',
        historico: 'A 16 de Dezembro de 1972, a 6.ª Companhia de Comandos atacou Wiriyamu, Chawola e Joawo; não havia guerrilheiros nem armas. O primeiro relatório fala de 20 guerrilheiros mortos; as estimativas de vítimas civis variam entre 63 e cerca de 400. A cobertura oficial mantém-se em Lisboa.',
        sucesso: 'História alternativa: a informação era boa e a acção foi cirúrgica — Raimundo foi capturado num acampamento da FRELIMO, sem baixas civis nas povoações vizinhas. A operação fica secreta e não chega à imprensa.',
        excepcional: 'História alternativa: Raimundo é capturado vivo, com mapas e documentação da FRELIMO em Tete, sem um único civil morto. A rede da FRELIMO no distrito fica desarticulada e nada transparece para a imprensa.',
      },
    },
    {
      id: 'marosca_exposicao',
      title: 'A exposição e o inquérito',
      turnOffset: 1,
      points: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      routes: [],
      sceneId: 'marosca_exposicao',
      progress: {
        falha: 'A exposição é imediata: a acção falhada entra nos relatórios e na imprensa estrangeira; não há crédito público nem cobertura possível.',
        parcial: 'O inquérito interno abre mais cedo e fala de 63 mortos; a 10 de Julho de 1973, The Times publica as denúncias dos missionários. A cobertura oficial cai lá fora e o Internacional recua 1,2.',
        historico: 'A 10 de Julho de 1973, The Times publica «Portuguese massacre reported by priests» (cerca de 400 mortos), dias antes da visita de Caetano a Londres. O escândalo de Wiriyamu domina a imprensa internacional; a ONU cria uma comissão de inquérito em Dezembro; nenhum responsável é julgado. Internacional −1,2.',
        sucesso: 'A acção não chega à imprensa: não há massacre, não há The Times, não há comissão da ONU. A cobertura mantém-se e o crédito político é nulo.',
        excepcional: 'Sem rasto público: a captura de Raimundo nunca é reivindicada nem investigada; a cobertura mantém-se até ao fim e o regime não paga qualquer preço internacional.',
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Marosca falhada: acção exposta',
      outcome:
        'História alternativa: a acção é detectada antes de atingir as povoações ou reduz-se a um incidente sem alvo. Raimundo não é encontrado e não há massacre, mas a operação é imediatamente exposta; o comando de Tete e o Exército pagam o escândalo e a cobertura oficial não se aguenta.',
      effects: {
        mocambique: { controlo: -0.5, apoio: -0.8 },
        meters: { exercito: -0.8, autoridade: -0.5 },
        flags: { maroscaFeita: true, maroscaFalhou: true },
      },
    },
    parcial: {
      grade: 'parcial',
      title: 'Marosca parcial: uma povoação, 63 mortos',
      outcome:
        'História alternativa: a acção atinge apenas uma das povoações e não encontra Raimundo. O número de vítimas é menor — 63 mortos, segundo o inquérito português — mas o encobrimento racha mais cedo e o caso chega à imprensa estrangeira em Julho de 1973. O ganho local é mínimo e o preço internacional mantém-se.',
      effects: {
        mocambique: { controlo: 0.2, apoio: -1.0 },
        meters: { exercito: -0.4, autoridade: -0.3 },
        flags: { maroscaFeita: true, maroscaSegredo: true },
      },
    },
    historico: {
      grade: 'historico',
      title: 'Marosca: Wiriyamu e o encobrimento',
      outcome:
        'A 16 de Dezembro de 1972, a 6.ª Companhia de Comandos ataca Wiriyamu, Chawola e Joawo à procura de Raimundo. Não encontra guerrilheiros nem armas: os habitantes das três povoações são mortos e o primeiro relatório fala de 20 guerrilheiros abatidos. As estimativas de vítimas variam entre 63 (inquérito português) e cerca de 400 (missionários); Dhada identifica 385 vítimas nomeadas. O encobrimento dura até 10 de Julho de 1973, quando The Times publica as denúncias dos missionários, dias antes da visita de Caetano a Londres. Em Dezembro, a ONU cria uma comissão de inquérito; ninguém é julgado. A operação é secreta: não há crédito público e o escândalo internacional chega em 1973 (Internacional −1,2).',
      effects: {
        mocambique: { controlo: 0.8, apoio: -1.5 },
        flags: { maroscaFeita: true, maroscaSegredo: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Marosca: Raimundo capturado sem massacre',
      outcome:
        'História alternativa: a informação da PIDE/DGS estava certa e a acção foi cirúrgica. Raimundo é capturado num acampamento da FRELIMO, sem baixas civis em Wiriyamu, Chawola ou Joawo. A operação nunca vem a público: sem comunicado, sem escândalo, sem crédito político. A FRELIMO perde um comandante no distrito, mas a guerra em Tete continua.',
      effects: {
        mocambique: { controlo: 0.5, guerrilha: -0.5 },
        meters: { exercito: 0.3 },
        flags: { maroscaFeita: true, maroscaLimpa: true },
      },
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Marosca: a rede de Tete desarticulada',
      outcome:
        'História alternativa: Raimundo é capturado vivo, com mapas, contactos e documentação da FRELIMO em Tete, e nenhum civil é morto. A rede da FRELIMO no distrito fica desarticulada e a cobertura mantém-se intacta: nada chega à imprensa, nada é reivindicado, nenhum crédito público é pedido. Uma vitória secreta que a História não conheceu.',
      effects: {
        mocambique: { controlo: 0.9, guerrilha: -0.9, apoio: 0.1 },
        meters: { exercito: 0.5 },
        flags: { maroscaFeita: true, maroscaLimpa: true, maroscaExcepcional: true },
      },
    },
  },
  scenes: {
    marosca_represalia: {
      id: 'marosca_represalia',
      opId: 'op_marosca',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Moçambique · Tete',
      dateLabel: '16 de dezembro de 1972',
      title: 'Marosca — a madrugada de Tete',
      mapId: 'tete_zambeze',
      highlightPoints: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      highlightRoutes: ['r_marosca_tete_wiriyamu', 'r_marosca_tete_chawola', 'r_marosca_tete_joawo'],
      coverStory: 'Sem comunicado público: uma acção de limpeza em Tete teria abatido 20 guerrilheiros da FRELIMO; o Governo não comenta.',
      blocks: [
        {
          kind: 'narrator',
          text: '16 de Dezembro de 1972, madrugada. A Zona Operacional de Tete lança uma acção de helicóptero contra três povoações a sul da cidade — Wiriyamu, Chawola e Joawo — depois de informações da PIDE/DGS de que o comandante da FRELIMO Raimundo passaria ali a noite. A missão é confiada à 6.ª Companhia de Comandos, cem a cento e vinte homens sob um alferes miliciano interino. O objectivo escrito é capturar ou eliminar Raimundo e cerca de trezentos guerrilheiros.',
        },
        {
          kind: 'report',
          text: 'Relatório inicial da operação (16 de Dezembro de 1972) — síntese: «20 guerrilheiros mortos»; sem armas apreendidas, sem prisioneiros e sem referência a baixas civis.',
        },
        {
          kind: 'narrator',
          text: 'Não há guerrilheiros nem armas nas povoações. Os habitantes de Wiriyamu, Chawola e Joawo — homens, mulheres e crianças desarmados — são mortos. O número exacto nunca será estabelecido: o inquérito português falará de 63 mortos; a Cruz Vermelha de cerca de 150; missionários e jornalistas estrangeiros de cerca de 400; o historiador Mustafah Dhada identifica 385 vítimas nomeadas, de 216 famílias.',
        },
        {
          kind: 'document',
          text: 'Memorando da delegação da PIDE/DGS em Tete (2 de Janeiro de 1973, síntese): «cerca de 100 civis mortos»; assunto reservado, sem comunicação ao exterior.',
        },
        {
          kind: 'narrator',
          text: 'Os missionários de Burgos recolhem em Tete o testemunho dos sobreviventes — um deles tratado no seu hospital — e fazem-no chegar ao bispo de Tete. Nos meses seguintes, os inquéritos sucedem-se: uma investigação guiada pela PIDE/DGS não encontra corpos; o inquérito do comandante-chefe Kaúlza de Arriaga, concluído em Maio de 1973, fala de 63 mortos e de um «incidente infeliz e corrente na guerra», sem culpados. Em Lisboa nada é publicado: a versão oficial continua a ser a de uma acção de limpeza contra guerrilheiros.',
        },
      ],
    },
    marosca_exposicao: {
      id: 'marosca_exposicao',
      opId: 'op_marosca',
      phaseIndex: 1,
      kind: 'exposicao',
      eyebrow: 'Londres · Tete · Nova Iorque',
      dateLabel: '10 de julho de 1973 — 22 de novembro de 1974',
      title: 'Marosca — o que se soube em Londres',
      mapId: 'tete_zambeze',
      highlightPoints: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      highlightRoutes: [],
      coverStory: 'Sem comunicado público: uma acção de limpeza em Tete teria abatido 20 guerrilheiros da FRELIMO; o Governo não comenta.',
      blocks: [
        {
          kind: 'document',
          text: 'The Times (Londres), 10 de Julho de 1973, primeira página: «Portuguese massacre reported by priests». Adrian Hastings, com base nos relatos dos missionários de Burgos, noticia cerca de 400 mortos em Wiriyamu, Chawola e Joawo. As estimativas variam entre 63 (inquérito português) e cerca de 400; Dhada identifica 385 vítimas nomeadas, de 216 famílias. No mesmo dia, a Câmara dos Comuns debate o caso de urgência.',
        },
        {
          kind: 'narrator',
          text: 'Faltam dias para a visita oficial de Marcelo Caetano a Londres, de 16 a 19 de Julho. A imprensa britânica, americana e europeia dá o caso em primeira página; em Londres há manifestações em frente à embaixada portuguesa. Lisboa nega e fala de campanha de descrédito; as autoridades chegam a encenar uma visita a um local alternativo, «Williamo», para jornalistas.',
        },
        {
          kind: 'document',
          text: 'Telegrama da embaixada de Portugal em Londres (síntese): «A imprensa britânica dá grande destaque às acusações de massacre em Tete. A visita do Presidente do Conselho fica marcada por protestos e por perguntas sobre Wiriyamu.»',
        },
        {
          kind: 'narrator',
          text: 'Em Agosto de 1973, o Ministério da Defesa admite «actos reprováveis» de alguns soldados; um novo inquérito é ordenado e fica inconclusivo. O coronel Armindo Videira, comandante da ZOT, é afastado por «negligência investigadora», e Kaúlza de Arriaga é exonerado. A 12 de Dezembro, a Assembleia-Geral da ONU aprova a Resolução 3114 (XXVIII) e cria uma comissão de inquérito de cinco países; o relatório, de 22 de Novembro de 1974, conclui que houve atrocidades em Chawola, Joawo e Wiriyamu, por forças de cujo comportamento o Governo colonial era responsável. Portugal não coopera e ninguém é julgado.',
        },
        {
          kind: 'narrator',
          text: 'A cobertura oficial aguentou em Lisboa, mas caiu lá fora. Wiriyamu torna-se, em poucos meses, o nome que o Estado português nunca conseguirá apagar; nenhum responsável chega a ser julgado.',
        },
      ],
    },
  },
};
```

### 3.6 Historical anchors, sources and cautions (Marosca)

- **Anchors (`[O4]` A25A, `[O16]` Mozambique History Net, `[O17]` Hansard, `[O18]` Museu do Aljube / NYT / H-Net review, `[O27]` Lisboeta tertiary synthesis, `[O12]` RFI 2025, `[O3]` engine):** operation **16 December 1972** (dawn), planned at Sector F/ZOT Tete after PIDE/DGS info on FRELIMO commander **Raimundo**; **6th Commands Company** (~100–120 men under an acting alferes miliciano — never named); heli-assault on **Wiriyamu, Chawola, Joawo**; no guerrillas/arms found; villagers killed; first report **20 guerrillas**; DGS Tete memo 2 Jan 1973 reportedly ~100 civilians (paraphrased as «síntese»); **toll ranges:** 63 (Arriaga inquiry, 29 May 1973, «incidente infeliz e corrente na guerra»), Red Cross ~150, missionaries/Burgos Fathers ~400, **Dhada 385 named victims from 216 families** (Medium/Low via tertiary synthesis until monograph checked — always present as estimates, never single truth); **The Times 10 July 1973**, Adrian Hastings, «Portuguese massacre reported by priests» (front page), days before Caetano's London visit **16–19 July 1973**; protests and hostile press; Portuguese denial and staged alternative site **«Williamo»**; August 1973 Ministry of Defence admission of «reprehensible acts», new inquiry inconclusive; **Col. Armindo Videira** (ZOT commander) dismissed for «negligência investigadora»; **Kaúlza de Arriaga** relieved August 1973; **UNGA Res. 3114 (XXVIII) of 12 December 1973** creates five-member Commission of Inquiry (Nepal chair; GDR, Honduras, Madagascar, Norway); report **22 November 1974** finds atrocities at Chawola, Joawo, Wiriyamu by forces for whose acts the colonial Government was responsible; Portugal does not cooperate; **no one tried**. Prior **Mucumbura** (late 1971) context noted in dossier but not needed on screen. Mucumbura/other massacres remain out of these scenes.
- **Documentary restraint (hard rules):** NEVER graphic; no real living person shown committing an atrocity; no named perpetrator (no acting alferes, no Chico Kachavi, no inspector Sabino, no company soldiers with names); Marosca scenes use only `narrator`, `document` and `report` blocks — reports, cables, front pages, inquiry findings. The only named real figures are in command/cover-up/finding roles (Videira in commander list/note; Kaúlza in narrator as C-in-C whose inquiry reported 63 and who was relieved; Hastings only as author of the published article; Dhada only as historian). **Do not call the missionaries «Padres Brancos»** (White Fathers, a different order): use **«missionários de Burgos»** (Burgos Fathers / Padres de Burgos). Do not reproduce the copyrighted *Times* article — headline only, as a one-line document block with paraphrase. Avoid the regex-trap word in House style (`caos`/`confusão` instead) and any graphic verb beyond «são mortos».
- **Secrecy / cover / leak:** no public credit ever; `coverStory` is the in-world official line only; the leak is the historical exposure (10 Jul 1973 → turn 28). A massacre can never grade above `historico`/`parcial`: `sucesso`/`excepcional` are explicitly alternate-history clean raids (Raimundo captured, no civilian deaths, no leak, no credit, alternate badge automatic). Delaying/suppressing the leak does not turn the atrocity into success; `negacao` only lowers immediate risk (66) and costs score (−4); `rotina` (+10 risk) or `orcamento` or `intel: 'minima'` push risk to `crítico` (≥75) and trigger an early leak at launch.
- **Grade reachability (draft reference `controlo 82, guerrilha 18, apoio 54, internacional 38, fit 1.09`):** `historico` = historical plan at reference ctx = 50, risk 74, leak turn 28; `falha` = `reservados` + `comando_zot` + `intel: 'minima'` + `cover: 'rotina'` at low ctx ≈ 6.1 (early leak); `parcial` = same plan at reference ctx ≈ 32.0; `sucesso` = `reservados` + `videira` + `intel: 'reforcada'` + `cover: 'sem_comunicado'` at reference ctx = 74.0 (risk 56, no leak because not in `leakGrades`); `excepcional` = same plan at high ctx (`controlo 98, guerrilha 4, apoio 100, internacional 100, fit 1.2`) ≈ 83.1 and passes the secret-op hard gate (`intel: 'reforcada'`, `videira.fit 0.86 >= 0.85`, funding `reservados`). Verify these in `tests/theatre.test.ts`.
- **Cautions / open verification:** Dhada monograph per-village toll/names not yet read directly (dossier §9 item 13); exact chain Sector F vs ZOT (ZOT from 1971), acting alferes name, PIDE/DGS inspector/agent details not for display; Caetano London visit dates 16–19 July; «reprehensible acts» exact date; UNGA Res. 3114 (XXVIII) 12 Dec 1973 and report A/9619 of 22 Nov 1974. Existing codex entry says toll «entre cerca de 150 e 400 segundo os missionários» — this draft uses the fuller 63–~400 range and Dhada 385; a later codex harmonisation pass can align wording (not part of this draft file's scope).

---

## 4. Consolidated wiring & test checklist (Engineering)

**Files to create / edit**
1. `src/content/era1961/theatre/viriato.ts` (`VIRIATO_PROFILE`), `grifo.ts` (`GRIFO_PROFILE`), `marosca.ts` (`MAROSCA_PROFILE`) — paste from §1, §2, §3; register all three in `THEATRE_PROFILES` in `src/content/era1961/theatre/index.ts`.
2. `src/content/era1961/theatre/maps.ts` — add `angola_norte`, `guine`, `tete_zambeze` (TS in §1.3, §2.3, §3.4).
3. `src/sim/theatre.ts` — add optional `leakTurn?: number; leakGrades?: OpGrade[]` to `OperationProfile`; add helper(s) for the leak state machine (e.g. `isLeakProfile`, `initialExposureFor`) so `engine.ts` stays readable; keep scoring/validation unchanged.
4. `src/sim/types.ts` — add `leakedAtTurn?: number` to `OperationProgress`.
5. `src/sim/persist.ts` — validate optional `leakedAtTurn` (integer ≥ 0); existing cue validation already checks `sceneId`/`phaseIndex` against profile; confirm malformed Marosca cue (`phaseIndex`/`sceneId` mismatch) is rejected. Keep `STATE_VERSION` 4 and v3→v4 migration unchanged.
6. `src/sim/engine.ts`:
   - `resolveTheatreTurn`: leak-profile launch/advance branches per §0.2; set `leakedAtTurn`; apply `exposure.effects` once; preserve/report the turn-28 Marosca warning containing `Tete em Dezembro de 1972` and `(Internacional −1,2)`; generalise the hardcoded Conacri sentence in the `secreta` note branch; add Grifo human-cost warning; optional Viriato hidden-civilian-cost warning.
   - Delete legacy `if (grifo) { … }` branch in the Guinea section and both legacy Marosca blocks (`if (marosca) { … }` in Mozambique section and `if (flags.maroscaSegredo === true && state.turn >= 28) { … }`).
   - Leave `resolveAngolaWar` and `OPERATIONS.op_norte` inputs untouched (Viriato historical baseline preserved).
7. `src/content/era1961/endings.ts` — guard line ~253 `if (f.maroscaExposta || (f.maroscaFeita && !f.maroscaLimpa))` so alternate clean Marosca endings do not print the Wiriyamu memory line; `coupRisk` already uses `f.maroscaExposta` only.
8. Optional Art/Interface: add monogram portrait(s) in `src/content/era1961/portraits.ts` for `tinoco` (and optionally new Viriato field commanders) plus `SPEAKER_PORTRAITS` mappings if desired; scenes render speech blocks without a portrait when `portrait` is absent. Deslandes already exists (`deslandes` / `'General Venâncio Deslandes': 'deslandes'`). No new photos/licences needed; Marosca has no speech/portraits.
9. i18n: PT strings live in content; `th.*` keys already cover `secreta`/cover/risk/exposed/grade labels used by these profiles. No new UI keys strictly required unless Engineering adds an `exposedNote` per profile (string can live in profile or i18n PT/EN pair; if added, mirror EN). EN theatre scene translation remains the existing fallback-with-notice behaviour (`th.enNote`).
10. UI: no structural change needed. Verify `TheatrePlanPanel` (inside `WarRoom.tsx`) shows `op_norte` (public: funding/commander/intel only, forecast), `op_grifo` (discreta: no secrecy block/cover — confirm it does not show «Operação secreta»), `op_marosca` (secreta: warning, 3 cover options, risk band; historical selection shows `Elevado`, `rotina`/`minima`/`orcamento` show `Crítico` without numbers). `TheatreView` phase rail/timeline works with `phases[1].routes = []` and cue `phaseIndex: 1` for exposure. `Screens.tsx` briefing card reads `phases[phaseIndex - 1]` so Marosca alternate-clean (phaseIndex 2, no leak) displays the «sem rasto» phase-1 progress line — keep those lines coherent (already drafted).

**Tests (`tests/theatre.test.ts` + affected suites)**
- Update the exact registry key list at `tests/theatre.test.ts` line 60 to include `op_norte`, `op_grifo`, `op_marosca`; extend the structure test to all 7 profiles (2 phases, 5 outcomes with grade/title/outcome, scenes map/ID/highlight points/routes exist, every grade progress line >20 chars, scene blocks ≥3, `validateOperationPlan` passes for historical plan, historical plan + reference ctx = score 50 & `historico`).
- Viriato: turn 1 launch with historical plan → `grade: 'historico'`, `alternateHistory: false`, `flags.viriatoFeita === true`, `flags.viriatoProclamada` absent at launch; report narrative contains `Teatro de Operações — Operação Viriato`; compare `resolveTurn` with/without `op_norte` at turn 1: legacy war outputs preserved (same `effortBonus`/casualties/cost 180 from reserves; no extra `angola` deltas beyond legacy; newly present `operationProgress`/cue/flag only); cue `{ opId: 'op_norte', sceneId: 'viriato_colunas', phaseIndex: 0 }`; turn 2 resolves phase 2 (`viriato_proclamacao`, `viriatoProclamada: true`, `status: 'concluida'`, no meter/theatre deltas) and drains to briefing 3; all five grades reachable (sample cases §1.2/§2.5 table analog: use the score script results — falha `requisicao`+`oliveira`+`minima` low ctx; parcial `colonos`+`oliveira`+`minima` ref ctx; sucesso `orcamento`+`deslandes`+`reforcada` ref ctx; excepcional `orcamento`+`macanita`+`reforcada` high ctx).
- Grifo: turn 15 launch with historical plan → `grade: 'historico'`, effect delta +0.6/−0.9 (no double-count from deleted legacy branch: compare with baseline no-op turn at same seed/orders and assert Guiné controlo/guerrilha difference matches legacy delta before drift, and `grifoFeito` true); no press line; report warning contains «Tinoco de Faria» and «sem crédito político»; turn 16 phase 2 cue `grifo_consequencias`, status concluída, no historical next-turn effect; all five grades reachable (cases §2.5); `excepcional` with `intel: 'minima'` or `requisicao` gated to `sucesso` (existing `applyGates` non-secreta path).
- Marosca: turn 27 historical launch → `grade: 'historico'`, `alternateHistory: false`, `exposed: false`, `leakedAtTurn: undefined`, `exposureRisk === 74`, `flags.maroscaFeita === true`, `flags.maroscaSegredo === true`, `flags.maroscaExposta` absent, Mozambique controlo/apoio deltas = +0.8/−1.5, `internacional` not hit by the op at turn 27 (relative baseline), report contains `Comunicado oficial — Operação Marosca` and coverStory, **no** press line containing «Marosca»/Wiriyamu, cue `marosca_represalia` became `marosca_exposicao` at turn 28.
  Turn 28 resolution → `internacional` −1.2 vs no-op baseline, `flags.maroscaExposta === true`, `flags.maroscaSegredo === false`, `flags.escandaloWiriyamu === true`, `flags.bodeExpiatorio === true`, `progress.exposed === true`, `progress.leakedAtTurn === 28`, `status: 'concluida'`, cue `{ opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 1 }`, report warning includes `Tete em Dezembro de 1972` and `(Internacional −1,2)` and report narrative does **not** contain `Conacri`; reload/idempotence: resolving again or re-entering cue does not reapply −1.2 or duplicate flags/cues.
  Early leak: `falha` plan (e.g. `reservados`+`comando_zot`+`minima`+`rotina` at low ctx) → immediate `exposed: true`, `leakedAtTurn: 27`, exposure effects applied once at launch, cues launch + exposure, no double leak at turn 28; `historico`-grade alternate plan with `orcamento` (risk 82) or `intel: 'minima'` (risk 89) or `rotina` (risk 84) also leaks at launch; `negacao` keeps risk 66 and waits for turn 28.
  Alternate clean grades: `sucesso` / `excepcional` (cases in §3.6) → `alternateHistory: true`, `exposed: false`, no `maroscaExposta`/`escandaloso` flags, no `internacional` hit at turn 27 or turn 28, no exposure cue at turn 28, `status: 'concluida'` at launch, no public credit; `excepcional` gate: same plan with `intel: 'normal'` or `comando_zot` is downgraded to `sucesso`.
  Portability: a 2-phase non-leak secret op (Mar Verde) still behaves as before (immediate historical exposure; exposure cue echo); `isOperationExposed` tests unchanged.
- `tests/sim.test.ts`: add `nextTheatreCue` drain in `playFull` (see §1.1) and ensure reform/ending assertions unaffected (Viriato historical outcome only adds flags; Marosca/Grifo are not launched in those scripts unless random). `tests/balance.test.ts` already drains theatre; rerun and inspect ending distribution drift (Viriato now consumes a theatre step at turns 1–2; randomOrders gets profiles for op_norte/op_grifo/op_marosca with omitted plans ⇒ historicalPlan; alternate grades may fire when context deviates).
- `scripts/qa/coverage.ts`: t27/t28 Marosca flags and t28 warning assertions must still pass unchanged; `op_grifo` checks may need no change if it only inspects controlo/guerrilha deltas — verify (legacy branch deleted, effect applied in theatre turn). `scripts/qa/lang-coverage.ts` manual flags still valid.
- `scripts/proof.mjs`: add `resolveTheatre(...)` calls after turn 1 (Viriato launch), turn 2 (Viriato proclamação), turn 15 (Grifo launch), turn 16 (Grifo consequências), turn 27 (Marosca launch), turn 28 (Marosca exposição) before awaiting the next `.briefing-screen`; screenshot plan panels/forecasts for `op_norte` (turn 1), `op_grifo` (turn 15), `op_marosca` cover/risk toggle (turn 27, e.g. `sem_comunicado` ↔ `negacao`/`rotina` then restore historical); assert Marosca launch screen shows «Cobertura mantida» / `Elevado` and exposure screen shows «Operação exposta»; assert briefing card on turn 29 includes `Operação Marosca` + «Exposta» + progress; keep existing Tridente/Mar Verde/Águia/Nó Górdio proof steps intact.
- `npm run check` (typecheck + ESLint 0 warnings + Vitest + build + a11y audit) and `npm run proof` before commit; `tests/orthography.test.ts` is part of Vitest and must pass with zero hits.

---

## 5. Source and caution summary

| Op | Key dossier anchors | Confidence / flags | Hard do-nots |
|---|---|---|---|
| `op_norte` Viriato | dossier §2.3, §2.4, §4.1, §6.1, §7, §8.2 `[O4][O6][O26][O1][O2][O19]` | Start 10 Jul 1961 High (variants 18 Jun/18 Jul flagged); 9 Aug Nambuangongo deserted High; 21 dead/61 wounded Medium (variant 18/61, column 7/21); displaced 150k–300k range with source conflict; civilian dead uncounted; Deslandes force/role Medium on Silva Freire; Deslandes branch Air Force per dossier §2.3 | No single civilian toll; no regex-trap spelling (`caos`/`confusão`); no claim UPA destroyed; only documented quote = 7 Oct proclamation; Deslandes speech is dramatised (flagged) |
| `op_grifo` Grifo | dossier §2.3, §2.4, §4.9, §8.1 `[O23]` (veteran/tertiary Low/Medium), `[O3]` | 28 Apr 1966 High/Medium; AB2/EDM not BCP 12 (Portaria 22 260, 20 Oct 1966); Tinoco de Faria killed, 3 guerrillas killed (Low/Medium); Ferreira da Silva press-only (Low/Medium) | No graphic death; no invented last words; no «coluna destruída»/«vitória limpa» in histórico; no public credit in histórico; keep human cost in warning |
| `op_marosca` Marosca | dossier §2.3, §2.4, §4.14, §5 (context), §7, §8.4, §9 item 13 `[O4][O16][O17][O18][O27][O12][O3]` | Event/date High; toll Low/Medium: 63 (PT inquiry) – ~400 (missionaries), Red Cross ~150, Dhada 385 named/216 families via tertiary synthesis; 10 Jul 1973 *Times* High; UNGA 3114 12 Dec 1973 / report 22 Nov 1974 High/Medium | Documentary `narrator`/`document`/`report` only; no named perpetrators; no real living person shown committing atrocity; never graphic; no single uncontested toll; missionaries = «missionários de Burgos» (not Padres Brancos); no public credit; massacre never grades above histórico/parcial; alternate clean grades flagged alternate and no leak; `exposure.effects` single source for −1.2 |

*End of draft. Only `research/drafts/2026-12-17-theatre-batch2.md` was created; no product code, tests, docs or commits were touched.*
