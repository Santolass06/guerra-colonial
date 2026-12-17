# Teatro de Operações — batch 4 (remaining 3: Guiné patrols, Africanização, Sector F/Tete)

**Date:** 2026-12-17 · **Owner:** Writing Room + History Desk (subagent draft) · **Status:** implementation-ready content draft; only this file was created; no product code/tests/docs edited, nothing committed.
**Scope:** `op_guine_patrulhas` (Guiné, 1963, `publica`), `op_africanizacao` (Angola, 1966–68 window, `publica`), `op_tete` (Moçambique, 1967–68, `publica`). These three complete 14/14 profiles once batch2 (`op_norte`, `op_grifo`, `op_marosca`) and batch3 (Angola 1961–63 four ops) land.
**Read first / sources:** `plan/teatro-de-operacoes.md`; `research/history/2026-12-16-operations-dossier.md` §0, §2.2–2.4, §3, §4.6, §4.10, §4.11, §6–§9; existing profiles `src/content/era1961/theatre/{maps,index,viriato,grifo,marosca,tridente,marVerde,aguia,noGordio}.ts`; `src/sim/{theatre,engine,types,persist}.ts`; `src/content/era1961/operations.ts`; `tests/theatre.test.ts`; `tests/orthography.test.ts`; `scripts/qa/coverage.ts`; drafts `2026-12-17-theatre-batch2.md` and `-batch3.md`.
**Schema note (working tree 2026-12-17).** Current `OperationProfile` uses `scenes: Record<string, OperationSceneDef>` inside the profile, scene blocks use `phaseIndex`, `highlightPoints`, `highlightRoutes`, `blocks`; `OperationPhaseDef.progress` requires all 5 grades; `OperationOutcomeDef` lives in `outcomes`. No new fields, no `daysLater`, no `gradeVariants`, no cover/exposure for these three (`publica`). `OperationSceneDef.kind` values stay `preparacao | lancamento | fase | desfecho | exposicao`.
**House style.** PT pre-AO90 in every product string (`acção/acções`, `objectivo`, `exército`, `sector`, `colectivo`, `efectivo`, `exacto`, `projecto`, `reacção`, `excepcional`, `pára-quedistas`, `actual`, `directo`, `contacto`, `perspectiva`, `adoptar`, `correcto`). Avoid `tests/orthography.test.ts` traps, especially «caótico» and words with `ótic` after a non-word character (`caos`/`confusão` instead). All speech speakers are fictional and carry `personagem ficcional` in `role`; `document`/`report` blocks are illustrative (`texto ilustrativo`); no invented quotes for real people; no named real commanders (none is documented for these three cards). Map coordinates are original schematic points/routes, not geography; labels `(esquema)`; tune collisions at 390×844 in `TheatreMap`.

---

## 0. Shared decisions and baseline contract

| Op | Card name (`operations.ts`) | Window / turns | `theatre` | `mapId` | `baselineTurn` | `historicalPlan` | `fundingAllowed` |
|---|---|---|---|---|---|---|---|
| `op_guine_patrulhas` | Patrulhas navais e fluviais na Guiné | 6–8 (1963) | `guine` | `guine` (existing; add points/routes) | 7 (1966→1963 II; timing 46/50/46 across 6–8) | `orcamento` + `esquadrilha` + `normal` | `orcamento`, `colonos`, `requisicao` |
| `op_africanizacao` | Recrutamento local e tropas africanas | 15–23 (1966–68) | `angola` (card has no `theatre` field) | `angola_norte` (existing; add points/routes) | 16 (1966 II; timing 46 at t15, 50 at t16; see §2 conflict) | `orcamento` + `recrutamento` + `normal` | `orcamento`, `colonos`, `requisicao` |
| `op_tete` | Sector F — Tete e Cahora Bassa | 20–23 (1967–68) | `mocambique` | `tete_zambeze` (existing; add points/routes) | 21 (1968 I; timing 46/50/46/42 across 20–23) | `orcamento` + `sector_f` + `normal` | `orcamento`, `colonos`, `estrangeiro`, `requisicao` |

**Baseline → theatre effects (historical grade):**

| Op | Current engine baseline (dossier §2.4) | This draft | Preservation rule |
|---|---|---|---|
| `op_guine_patrulhas` | cost 140; each active turn (turns 6–8, re-selectable): `guerrilha` growth −1.4, `controlo` +2.2, `apoio` +0.6 (legacy `navio` branch in `resolveTurn` Guinea section) | outcome `historico`: `guine: { controlo: 2.2, guerrilha: -1.4, apoio: 0.6 }`, flag `guinePatrulhasFeita`; phase 1 `guine_bolanhas` has **no** historical numeric effect (alternate-only `effectsByGrade`) | Delete `navio` branch; outcome applies before Guinea drift in `resolveTheatreTurn` = same numbers as one legacy launch. Re-selecting in turns 6–8 repeats the launch outcome (same as legacy active-each-turn); do not add a historical phase-1 delta or it double-counts. |
| `op_africanizacao` | cost 120; `effortBonus 2.2`, extras gov/civ/guer 10/50/35 (read from `OPERATIONS` in `resolveAngolaWar`); flag `africanizacao` set on launch; while `flags.africanizacao === true`, `meters.exercito += 0.15` each turn | outcome `historico`: `{ flags: { africanizacao: true } }` only (no `angola`/meter deltas); phase 1 no historical numeric effect | Keep `resolveAngolaWar`/`OPERATIONS` inputs untouched (Viriato rule). Profiled ops skip auto-flag (`if (op.flag && !theatreProfileFor(op.id))`), so **all five outcomes** must set `africanizacao: true`; keep `meters.exercito += 0.15` branch. `flags` gating/legacy applies on any grade; alternates add deltas on top. |
| `op_tete` | cost 190; launch: `mocambique: { controlo: +0.9, apoio: +0.3, guerrilha: -0.2 }`, flag `sectorF` (legacy `tete` branch in `resolveTurn` Mozambique section) | outcome `historico`: same 3 deltas + `flags: { sectorF: true }`; phase 1 `tete_frente` no historical numeric effect (alternate-only `effectsByGrade`) | Delete legacy `tete` block (keep `aguia` branch). All five outcomes set `sectorF: true` (flag also set by `requests.ts`/`scenes.ts` elsewhere; coverage checks it). |

- **Costs:** `orcamento` = 100% `op.cost` from `reservas` (guine 140, africanizacao 120, tete 190); `colonos` = 0 Treasury (+4 `africanistas`, `colonosAgradecidos`); `requisicao` = 0 Treasury + automatic theatre `apoio −3`, score −18 and excepcional→sucesso gate; `estrangeiro` (only `op_tete`) = `round(190×0.4)=76` from `reservas` + `apoioEstrangeiroTeatro`, only allowed with `internacional ≥ 35`, score +12. Current engine has no intel surcharge; do not add one in this batch. No exposure/cover (all `publica`).
- **Reference contexts:** guine `{ controlo: 83, guerrilha: 15, apoio: 54, internacional: 28, fit: 1.09 }`; africanizacao `{ controlo: 48, guerrilha: 90, apoio: 36, internacional: 9, fit: 1.06 }`; tete `{ controlo: 84, guerrilha: 24, apoio: 53, internacional: 16, fit: 1.06 }`. All three are pinned near the real historical state in the game's guided 1966–68 trajectory; historical plan at reference = 50 (`historico`); historical plan at guided/proof launch turns (t6/t15/t20) = 46/45/45.3 (`historico`, `alternateHistory: false`). Sample reachability (low ctx = `controlo 20, guerrilha 80, apoio 10, internacional 5, fit 0.5`; high ctx = `controlo 98, guerrilha 4, apoio 100, internacional 100, fit 1.2`; all at `baselineTurn` unless stated):
  - guine: falha `requisicao`+`comando_terrestre`+`minima` low = −10.2; parcial `colonos`+`dfe2`+`normal` ref = 34; historico = 50; sucesso `orcamento`+`esquadrilha`+`reforcada` ref = 74; excepcional same plan high = 83.2.
  - africanizacao: falha `requisicao`+`auxiliares`+`minima` low = −1.4; parcial `colonos`+`instrucao`+`normal` ref = 34; historico = 50; sucesso = 74; excepcional same plan high = 92.0.
  - tete: falha `requisicao`+`forca_aerea`+`minima` low = −9.6; parcial `colonos`+`engenheiros`+`normal` ref = 33.5; historico = 50; sucesso = 74; excepcional same plan high = 84.9. (`estrangeiro`+`sector_f`+`normal` at ref = 62 historico; +`reforcada` = 86 excepcional — flag as strong [DESIGN] lever.)

---

## 1. `op_guine_patrulhas` — Patrulhas navais e fluviais na Guiné (Guiné, 1963)

### 1.1 Metadata, costs and warnings

| Field | Value |
|---|---|
| `opId` / `name` | `op_guine_patrulhas` / `Patrulhas navais e fluviais na Guiné` |
| `theatre` / `secrecy` | `guine` / `publica` |
| `mapId` | `guine` (existing batch2 map, viewBox 1000×640; add 6 points / 8 routes below) |
| `fundingAllowed` | `['orcamento', 'colonos', 'requisicao']` (`colonos` = Casa Gouveia/CUF trade pressure for river/port protection, [DESIGN] not documented direct financing; `requisicao` = local pilots, carriers, rice/boats, hurts `apoio`) |
| `historicalPlan` / `baselineTurn` | `{ funding: 'orcamento', commander: 'esquadrilha', intel: 'normal' }` / `7` (window 6–8: 46/50/46) |
| `reference` | `{ controlo: 83, guerrilha: 15, apoio: 54, internacional: 28, fit: 1.09 }` |
| Cost / baseline | cost 140; `orcamento` 140 from `reservas`; launch outcome = legacy per-turn effect (+2.2 controlo, −1.4 guerrilha, +0.6 apoio) |
| Recommended engine warning (`grade !== 'falha'`) | `'Patrulhas da Guiné: as lanchas e os fuzileiros seguram os rios e as bolanhas, mas as marés, a fronteira aberta e as buscas a canoas e arrozais deixam o PAIGC passar e a população desconfiada.'` |

### 1.2 Map additions — merge into existing `guine` in `maps.ts`

```ts
// points to append (existing: bissau, catio, cacine, mejo, guileje, emboscada, tenhege)
{ id: 'bolama', x: 370, y: 305, label: 'Bolama', kind: 'base' },
{ id: 'cacheu', x: 345, y: 150, label: 'Cacheu', kind: 'base' },
{ id: 'farim', x: 470, y: 140, label: 'Farim', kind: 'ponto' },
{ id: 'buba', x: 505, y: 385, label: 'Buba', kind: 'base' },
{ id: 'tite', x: 445, y: 335, label: 'Tite', kind: 'ponto' },
{ id: 'bambadinca', x: 615, y: 295, label: 'Bambadinca', kind: 'ponto' },
// routes to append
{ id: 'r_patrulhas_bissau_tite', from: 'bissau', to: 'tite', kind: 'rio', phase: 0 },
{ id: 'r_patrulhas_tite_bambadinca', from: 'tite', to: 'bambadinca', kind: 'rio', phase: 0, via: [{ x: 530, y: 305 }] },
{ id: 'r_patrulhas_bolama_buba', from: 'bolama', to: 'buba', kind: 'mar', phase: 0, via: [{ x: 430, y: 345 }] },
{ id: 'r_patrulhas_catio_cacine', from: 'catio', to: 'cacine', kind: 'rio', phase: 0, via: [{ x: 430, y: 480 }] },
{ id: 'r_patrulhas_bissau_cacheu', from: 'bissau', to: 'cacheu', kind: 'mar', phase: 1, via: [{ x: 385, y: 205 }] },
{ id: 'r_patrulhas_cacheu_farim', from: 'cacheu', to: 'farim', kind: 'rio', phase: 1 },
{ id: 'r_patrulhas_bissau_bolama', from: 'bissau', to: 'bolama', kind: 'mar', phase: 1 },
{ id: 'r_patrulhas_buba_catio', from: 'buba', to: 'catio', kind: 'mar', phase: 1 },
```

### 1.3 Ready TS — `src/content/era1961/theatre/guinePatrulhas.ts`

```ts
import type { OperationProfile } from '../../../sim/theatre';

export const GUINE_PATRULHAS_PROFILE: OperationProfile = {
  opId: 'op_guine_patrulhas',
  name: 'Patrulhas navais e fluviais na Guiné',
  theatre: 'guine',
  secrecy: 'publica',
  mapId: 'guine',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    { id: 'esquadrilha', name: 'Comando da Defesa Marítima da Guiné', role: 'Esquadrilha de Lanchas da Guiné · LFG/LFP/LDM', branch: 'fuzileiros', fit: 0.86, note: 'Comando genérico da Marinha na Guiné; não há comandante naval nomeado nas fontes. As lanchas e os fuzileiros embarcados são o meio principal de patrulhar rios e bolanhas.' },
    { id: 'dfe2', name: 'Destacamento de Fuzileiros Especiais n.º 2', role: 'Fuzileiros · chegados à Guiné em Junho de 1962', branch: 'fuzileiros', fit: 0.78, note: 'Chegou por via aérea em Junho de 1962; primeiros fuzileiros feridos em fins de Dezembro de 1962. Sem a flotilha, os desembarques e as buscas nas bolanhas ficam limitados.' },
    { id: 'comando_terrestre', name: 'Comando das Forças Terrestres da Guiné', role: 'Guarnições e quadrícula · Exército', branch: 'exercito', fit: 0.68, note: 'As guarnições seguram Bissau, Catió e Cacine; sem lanchas e fuzileiros, os rios e as bolanhas ficam por patrulhar.' },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'esquadrilha', intel: 'normal' },
  baselineTurn: 7,
  reference: { controlo: 83, guerrilha: 15, apoio: 54, internacional: 28, fit: 1.09 },
  phases: [
    {
      id: 'guine_rios', title: 'Rios do Sul', turnOffset: 0,
      points: ['bissau', 'tite', 'bambadinca', 'bolama', 'buba', 'catio', 'cacine'],
      routes: ['r_patrulhas_bissau_tite', 'r_patrulhas_tite_bambadinca', 'r_patrulhas_bolama_buba', 'r_patrulhas_catio_cacine'],
      sceneId: 'guine_rios',
      progress: {
        falha: 'As lanchas ficam nas docas por falta de combustível e de escolta; o PAIGC atravessa os rios do Sul e ataca Tite sem encontrar patrulhas.',
        parcial: 'Algumas lanchas patrulham o Geba e a costa de Catió, mas as bolanhas do Cacine e do Corubal ficam por cobrir e o PAIGC passa de noite.',
        historico: 'Depois do ataque a Tite (23 de Janeiro), lanchas da Esquadrilha da Guiné e fuzileiros do DFE 2 patrulham o Geba, o Corubal e a costa de Catió–Cacine; escoltam comboios e desembarcam em bolanhas, mas não fecham os rios.',
        sucesso: 'As lanchas e os fuzileiros cobrem os principais canais do Sul, escoltam comboios sem perdas e obrigam o PAIGC a atravessar mais longe e de noite.',
        excepcional: 'História alternativa: a flotilha e o DFE 2 dominam os rios do Sul e as bolanhas; o PAIGC perde barcos, arroz e ligações com Conacri, e as guarnições de Catió e Cacine respiram.',
      },
    },
    {
      id: 'guine_bolanhas', title: 'Bolanhas e Cacheu/Geba', turnOffset: 1,
      points: ['bissau', 'cacheu', 'farim', 'bolama', 'buba', 'catio', 'cacine'],
      routes: ['r_patrulhas_bissau_cacheu', 'r_patrulhas_cacheu_farim', 'r_patrulhas_bissau_bolama', 'r_patrulhas_buba_catio'],
      sceneId: 'guine_bolanhas',
      progress: {
        falha: 'As patrulhas das bolanhas dispersam-se e os fuzileiros são emboscados nos canais; o PAIGC volta a usar livremente o Cacheu e o Geba.',
        parcial: 'As lanchas patrulham o Cacheu e o Geba durante o dia, mas à noite as canoas do PAIGC continuam a passar e as bolanhas ficam por vigiar.',
        historico: 'Entre Maio e Dezembro, as lanchas LFG/LFP/LDM e os fuzileiros patrulham o Cacheu, o Geba e as bolanhas; em Novembro, as acções Trevo, Seta e Lima reerguem a bandeira em Darsalame. O controlo das bolanhas melhora, mas as marés e a fronteira aberta limitam tudo.',
        sucesso: 'As patrulhas cobrem o Cacheu, o Geba e as bolanhas de arroz durante a colheita; as acções Trevo, Seta e Lima limpam Darsalame e os comboios passam sem escolta reforçada.',
        excepcional: 'História alternativa: as bolanhas e os rios do Norte e do Centro ficam sob controlo firme; as canoas do PAIGC rareiam e a população das bolanhas volta a colher e a vender arroz nos mercados de Bissau.',
      },
      effectsByGrade: {
        falha: { guine: { controlo: -0.3, guerrilha: 0.2 } },
        parcial: { guine: { controlo: 0.1 } },
        sucesso: { guine: { controlo: 0.4, guerrilha: -0.4 } },
        excepcional: { guine: { controlo: 0.6, guerrilha: -0.6, apoio: 0.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha', title: 'Patrulhas falhadas: rios abertos',
      outcome: 'As lanchas ficam amarradas por falta de combustível, de escolta e de coordenação; o PAIGC atravessa os rios do Sul e ataca Tite sem encontrar patrulhas. As guarnições de Catió e Cacine ficam isoladas e o Exército perde homens e material em desembarques mal preparados.',
      effects: { guine: { controlo: -0.6, guerrilha: 0.4, apoio: -0.2 }, meters: { opiniao: -0.4, exercito: -0.3 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: LANCHAS REGRESSAM ÀS DOCAS SEM PATRULHAR OS RIOS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial', title: 'Patrulhas a meio curso',
      outcome: 'Algumas lanchas patrulham o Geba e a costa de Catió, mas as bolanhas do Cacine e do Corubal ficam por cobrir. O PAIGC passa de noite, queima arrozais e mantém a pressão sobre os postos do Sul; o controlo dos rios melhora pouco e o apoio das populações ressente-se das buscas e das canoas destruídas.',
      effects: { guine: { controlo: 0.9, guerrilha: -0.5, apoio: 0.1 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: PATRULHAS FLUVIAIS COBREM SÓ PARTE DOS RIOS» — A Hora Nova',
    },
    historico: {
      grade: 'historico', title: 'Patrulhas navais e fluviais na Guiné',
      outcome: 'Em 1963, depois do ataque do PAIGC a Tite (23 de Janeiro), as lanchas da Esquadrilha da Guiné (LFG, LFP e LDM) e os fuzileiros do DFE 2 — chegados em Junho de 1962 — patrulham o Cacheu, o Geba, o Corubal e as bolanhas do Sul, escoltam comboios e desembarcam em Catió, Cacine e Bissau. Em Novembro, as acções Trevo, Seta e Lima reerguem a bandeira em Darsalame. As patrulhas protegem a navegação e os postos e fazem recuar o crescimento da guerrilha, mas as marés, a fronteira aberta e as buscas a canoas e arrozais deixam o PAIGC expandir-se no Centro e no Sul; a população das bolanhas paga a coerção das buscas.',
      effects: { guine: { controlo: 2.2, guerrilha: -1.4, apoio: 0.6 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: MARINHA E FUZILEIROS PATRULHAM OS RIOS E AS BOLANHAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso', title: 'Rios e bolanhas sob vigilância',
      outcome: 'As lanchas e os fuzileiros cobrem os principais canais do Sul e do Centro, escoltam comboios sem perdas e obrigam o PAIGC a atravessar mais longe e de noite. As acções Trevo, Seta e Lima limpam Darsalame e as guarnições de Catió e Cacine respiram; o Governo apresenta as patrulhas como prova de que a Guiné pode ser segurada, mas a fronteira continua aberta.',
      effects: { guine: { controlo: 3.2, guerrilha: -2.0, apoio: 0.9 }, meters: { opiniao: 0.4, internacional: 0.3 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: PAIGC PERDE BARCOS E ARROZ NAS BOLANHAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional', title: 'Guiné: os rios fechados ao PAIGC',
      outcome: 'História alternativa: a flotilha e o DFE 2 dominam os rios e as bolanhas, protegem as colheitas de arroz e cortam as ligações do PAIGC com Conacri. O PAIGC perde barcos, mantimentos e homens; as guarnições do Sul consolidam-se e a população das bolanhas volta a colher e a vender arroz nos mercados de Bissau — sem as buscas e as canoas queimadas que marcaram 1963.',
      effects: { guine: { controlo: 4.0, guerrilha: -2.6, apoio: 1.2 }, meters: { opiniao: 0.7, internacional: 0.5, exercito: 0.3 }, flags: { guinePatrulhasFeita: true, guinePatrulhasExcepcional: true } },
      press: '«RIOS DA GUINÉ SOB CONTROLO: PAIGC SEM PASSAGEM PARA CONACRI» — A Hora Nova',
    },
  },
  scenes: {
    guine_rios: {
      id: 'guine_rios', opId: 'op_guine_patrulhas', phaseIndex: 0, kind: 'lancamento',
      eyebrow: 'Guiné · Rios do Sul', dateLabel: '1963', title: 'Patrulhas — os rios do Sul', mapId: 'guine',
      highlightPoints: ['bissau', 'tite', 'bambadinca', 'bolama', 'buba', 'catio', 'cacine'],
      highlightRoutes: ['r_patrulhas_bissau_tite', 'r_patrulhas_tite_bambadinca', 'r_patrulhas_bolama_buba', 'r_patrulhas_catio_cacine'],
      blocks: [
        { kind: 'narrator', text: '1963. A Guiné é um labirinto de rios, canais e bolanhas de arroz: Cacheu, Mansoa, Geba, Corubal, Buba, Tombali, Cacine. A estrada é má e o barco é o meio de transporte e de patrulha. A 23 de Janeiro, o PAIGC ataca Tite, no rio Geba. As lanchas da Esquadrilha da Guiné e os fuzileiros do DFE 2 — chegados por via aérea em Junho de 1962 — passam a patrulhar os rios do Sul e a escoltar comboios entre Bissau, Bolama, Buba, Catió e Cacine. Esta campanha é representativa das patrulhas fluviais de 1963; não é uma operação única com nome próprio.' },
        { kind: 'speech', speaker: 'Alferes Marques', role: 'Comando de lancha · personagem ficcional', text: 'A maré enche às duas e vaza às oito. Se não sairmos antes de vazar, ficamos encalhados na bolanha e as canoas do PAIGC passam à nossa frente. Hoje patrulhamos o Geba até Bambadinca; amanhã, se houver gasóleo, descemos ao Cacine.' },
        { kind: 'narrator', text: 'As lanchas LFG, LFP e LDM são pequenas e poucas para cerca de oito mil quilómetros quadrados de bolanhas e mangais. Os fuzileiros do DFE 2 (75 a 80 homens, sem logística própria) desembarcam em bolanhas e ilhas, queimam canoas e arrozais para negar comida ao PAIGC e recolhem informação. No fim de Dezembro de 1962 houve os primeiros fuzileiros feridos; em 1963, o Exército na Guiné sobe de cerca de 5 070 para 9 650 homens.' },
        { kind: 'document', text: 'ORDEM DE PATRULHA (texto ilustrativo) — «Patrulhar o rio Geba e a costa de Catió–Cacine; escoltar comboios; revistar canoas e embarcações suspeitas; desembarcar nas bolanhas onde houver indícios de arroz ou mantimentos do PAIGC. Não cruzar a fronteira sul.»' },
        { kind: 'speech', speaker: 'Cabo Djaló', role: 'Fuzileiros do DFE 2 · personagem ficcional', text: 'Senhor alferes, nesta bolanha só ficaram mulheres e crianças a lavrar o arroz. Se lhes queimarmos o arrozal, passam fome e vão dar razão ao PAIGC; se não queimarmos, o arroz alimenta quem passa de noite.' },
      ],
    },
    guine_bolanhas: {
      id: 'guine_bolanhas', opId: 'op_guine_patrulhas', phaseIndex: 1, kind: 'fase',
      eyebrow: 'Guiné · Cacheu, Geba e bolanhas', dateLabel: '1963–1964', title: 'Patrulhas — as bolanhas e o Cacheu', mapId: 'guine',
      highlightPoints: ['bissau', 'cacheu', 'farim', 'bolama', 'buba', 'catio', 'cacine'],
      highlightRoutes: ['r_patrulhas_bissau_cacheu', 'r_patrulhas_cacheu_farim', 'r_patrulhas_bissau_bolama', 'r_patrulhas_buba_catio'],
      blocks: [
        { kind: 'narrator', text: 'Maio de 1963. As patrulhas passam do Sul para o Cacheu, o Mansoa e o Geba: lanchas sobem o Cacheu até Farim, escoltam comboios para Bambadinca e vigiam as bolanhas na época da colheita. As canoas do PAIGC continuam a atravessar de noite, pelos canais que as lanchas não podem seguir. Em Setembro e Novembro, os fuzileiros dos DFE 2 e 8 lançam as acções Trevo, Seta e Lima em torno de Darsalame, nas ilhas de Como, e a bandeira portuguesa volta a ser erguida.' },
        { kind: 'speech', speaker: 'Cabo Djaló', role: 'Fuzileiros do DFE 2 · personagem ficcional', text: 'Em Darsalame encontrámos as bases vazias e o arroz por colher. O PAIGC recuou para a mata e para a outra margem; quando as lanchas voltarem a Bissau, já lá está outra vez.' },
        { kind: 'report', text: 'RELATÓRIO DE PATRULHAS DA GUINÉ (texto ilustrativo) — Lanchas: 4. Patrulhas fluviais: 22. Comboios escoltados: 9. Canoas apreendidas: 14. Arrozais destruídos: 6. Baixas portuguesas: 1 ferido. Observações: as marés limitam a navegação; a fronteira sul continua aberta e as canoas do PAIGC passam de noite.' },
        { kind: 'narrator', text: 'Lisboa apresenta as patrulhas como defesa da soberania e das populações; o PAIGC denuncia a destruição de arrozais e canoas. Em Maio de 1963 nasce a OUA em Addis Abeba; em Julho e Dezembro, o Conselho de Segurança da ONU aprova as resoluções 180 e 183 sobre os territórios portugueses. O controlo dos rios e das bolanhas melhora, mas a fronteira aberta e as marés deixam sempre passagem.' },
        { kind: 'speech', speaker: 'D. Nhima', role: 'Lavradora de bolanha · personagem ficcional', text: 'Os senhores vêm de barco e dizem que o rio está seguro. Mas quem passa à noite nas canoas leva-nos o arroz e queima as cubatas se dissermos que os vimos. Seguro para quem?' },
      ],
    },
  },
};
```

**Anchors / cautions (guine).** Umbrella card, no single named operation (dossier §4.6; High for patrol activity, Low for a matching title); represent as representative 1963 beats and say so in the scene. Anchors: Tite attack 23 Jan 1963; Esquadrilha de Lanchas da Guiné (LFG/LFP/LDM) + Comando da Defesa Marítima da Guiné; DFE 2 arrived by air June 1962, first fuzileiros wounded end-Dec 1962 (veteran blog [O24], low/medium — phrase cautiously as in scene); Army effectives Guinea 5,070→9,650 in 1963; patrol rivers Cacheu, Geba, Corubal, Buba, Cacine, Mansoa; Trevo/Seta/Lima around Darsalame, flag raised Nov 1963 [O4][O5][O24][O3]. No named naval commander found → generic `esquadrilha`/`dfe2`/`comando_terrestre`; no invented real officer. International: OAU founded 25 May 1963; UNSC Res. 180 (31 Jul 1963) and 183 (11 Dec 1963). No 1963 casualty total located (Low); do not add one. Coercion (burning boats/rice, forced relocation; Guinea aldeamentos from 1968) is stated in narrator/progress, not shown graphically. Fictional voices: Alferes Marques, Cabo Djaló, D. Nhima. Map is schematic; additions are dossier §8.1 points (Bolama, Cacheu, Farim, Buba, Tite, Bambadinca) added to the existing `guine` base.

---

## 2. `op_africanizacao` — Recrutamento local e tropas africanas (Angola, 1966–68 window)

### 2.1 Metadata, costs and warnings

| Field | Value |
|---|---|
| `opId` / `name` | `op_africanizacao` / `Recrutamento local e tropas africanas` |
| `theatre` / `secrecy` | `angola` / `publica` |
| `mapId` | `angola_norte` (existing 1000×640 base; add 5 points / 6 routes below) |
| `fundingAllowed` | `['orcamento', 'colonos', 'requisicao']` (`orcamento` = ordinary budget + IT tax background, flag `impostoTransaccoes`; `colonos` = Diamang/coffee/settler pressure for cheaper local troops, [DESIGN]; `requisicao` = forced recruitment/carriers, hurts `apoio`) |
| `historicalPlan` / `baselineTurn` | `{ funding: 'orcamento', commander: 'recrutamento', intel: 'normal' }` / `16` (1966 II; guided/proof launch at t15 scores 45) |
| `reference` | `{ controlo: 48, guerrilha: 90, apoio: 36, internacional: 9, fit: 1.06 }` |
| Cost / baseline | cost 120; `orcamento` 120 from `reservas`; legacy `resolveAngolaWar` inputs unchanged (effortBonus 2.2; extras 10/50/35); outcome historico sets only `africanizacao: true` (keeps `meters.exercito += 0.15`/turn) |
| Recommended engine warning (`grade !== 'falha'`) | `'Recrutamento local em Angola: o Exército fica mais africano e alivia a metrópole, mas o soldo desigual, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações.'` |

**Window conflict to flag:** the card window is 9 turns (15–23). With the current `timing` weight (−4/turn, historico 40–62) and reference score 50, the historical plan can stay `historico` only within ±2 turns of `baselineTurn`; at t15–t18 with `baselineTurn: 16` it scores 46/50/46/42, then drifts `parcial` t19–t22 (38/34/30/26) and `falha` at t23 (22). Guided/proof launch at t15 is `historico` (45 with real guided ctx), so the historical story is safe; late 1968 launches are penalised as mistimed. If product wants the historical plan `historico` across all 15–23, either narrow the card window or add a window tolerance in `scoreOperation` (not in this draft; flag for Game Design/Engineering).

### 2.2 Map additions — merge into existing `angola_norte` in `maps.ts`

```ts
// points to append (existing: luanda, caxito, quissacala, pedra_verde, ucua, quibaxe, quitexe, mucondo, nambuangongo, quipedro, ambriz, zala, onzo, sacandica, caiongo)
{ id: 'carmona', x: 545, y: 225, label: 'Carmona (Uíge)', kind: 'base' },
{ id: 'negage', x: 590, y: 255, label: 'Negage', kind: 'base' },
{ id: 'malanje', x: 610, y: 365, label: 'Malanje', kind: 'base' },
{ id: 'nova_lisboa', x: 500, y: 495, label: 'Nova Lisboa (Huambo)', kind: 'base' },
{ id: 'sa_bandeira', x: 370, y: 545, label: 'Sá da Bandeira (Lubango)', kind: 'base' },
// routes to append
{ id: 'r_africanizacao_recrutamento', from: 'luanda', to: 'carmona', kind: 'terra', phase: 0, via: [{ x: 320, y: 368 }, { x: 420, y: 280 }] },
{ id: 'r_africanizacao_instrucao', from: 'carmona', to: 'negage', kind: 'terra', phase: 0 },
{ id: 'r_africanizacao_norte', from: 'carmona', to: 'malanje', kind: 'terra', phase: 0, via: [{ x: 585, y: 300 }] },
{ id: 'r_africanizacao_sul', from: 'luanda', to: 'nova_lisboa', kind: 'terra', phase: 1, via: [{ x: 360, y: 465 }, { x: 450, y: 480 }] },
{ id: 'r_africanizacao_sul2', from: 'nova_lisboa', to: 'sa_bandeira', kind: 'terra', phase: 1 },
{ id: 'r_africanizacao_auxiliares', from: 'negage', to: 'malanje', kind: 'terra', phase: 1, via: [{ x: 610, y: 310 }] },
```

### 2.3 Ready TS — `src/content/era1961/theatre/africanizacao.ts`

```ts
import type { OperationProfile } from '../../../sim/theatre';

export const AFRICANIZACAO_PROFILE: OperationProfile = {
  opId: 'op_africanizacao',
  name: 'Recrutamento local e tropas africanas',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    { id: 'recrutamento', name: 'Comando de Recrutamento · Região Militar', role: 'Recrutamento local · Angola', branch: 'exercito', fit: 0.86, note: 'Comando genérico, sem comandante nomeado nas fontes: coordena o recrutamento de angolanos para caçadores, milícias e companhias locais.' },
    { id: 'instrucao', name: 'Comando da Instrução · Angola', role: 'Instrução básica em português · cabos e sargentos da terra', branch: 'exercito', fit: 0.78, note: 'A instrução forma cabos e sargentos locais, mas o corpo de oficiais continua português e as promoções continuam desiguais.' },
    { id: 'auxiliares', name: 'Comando das Unidades Auxiliares', role: 'GE, TE, Fiéis, Leais e Flechas', branch: 'exercito', fit: 0.68, note: 'As unidades auxiliares dão rastreadores e tropa leve; as Flechas, criadas pela PIDE em 1966, ficam marcadas pela violência e pela desconfiança das populações.' },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'recrutamento', intel: 'normal' },
  baselineTurn: 16,
  reference: { controlo: 48, guerrilha: 90, apoio: 36, internacional: 9, fit: 1.06 },
  phases: [
    {
      id: 'africanizacao_recrutamento', title: 'Recrutamento e instrução', turnOffset: 0,
      points: ['luanda', 'carmona', 'negage', 'malanje'],
      routes: ['r_africanizacao_recrutamento', 'r_africanizacao_instrucao', 'r_africanizacao_norte'],
      sceneId: 'africanizacao_recrutamento',
      progress: {
        falha: 'Os recrutadores voltam com as mãos vazias: as sanzalas escondem os homens válidos, as deserções multiplicam-se e as companhias locais ficam por formar.',
        parcial: 'Alguns distritos entregam recrutas, mas a instrução em português arrasta-se, faltam fardas e soldos e metade dos homens desaparece nas primeiras semanas.',
        historico: 'Em 1966–67, o recrutamento local acelera-se: angolanos ingressam em companhias de caçadores, milícias e batalhões locais e recebem instrução básica em português; as Flechas da PIDE e o Imposto sobre as Transações (Julho de 1966) sustentam o esforço. O Exército fica mais africano, mas o soldo e a promoção continuam desiguais.',
        sucesso: 'As campanhas de recrutamento e instrução correm a bom ritmo: mais angolanos alistam-se como voluntários, as companhias locais ficam operacionais e os primeiros cabos da terra assumem pelotões.',
        excepcional: 'História alternativa: o recrutamento local faz-se com soldo justo, instrução sólida e promoção aberta; as companhias angolanas tornam-se a espinha dorsal do Exército em Angola sem o preço da coerção.',
      },
    },
    {
      id: 'africanizacao_unidades', title: 'Unidades especiais e custos', turnOffset: 1,
      points: ['carmona', 'negage', 'malanje', 'nova_lisboa', 'sa_bandeira'],
      routes: ['r_africanizacao_sul', 'r_africanizacao_sul2', 'r_africanizacao_auxiliares'],
      sceneId: 'africanizacao_unidades',
      progress: {
        falha: 'As unidades auxiliares e as Flechas actuam sem controlo e voltam-se contra as povoações; o medo e a deserção crescem e o recrutamento local perde credibilidade.',
        parcial: 'As unidades locais e auxiliares dão guias e informação, mas a desigualdade de soldo, os abusos das Flechas e a desconfiança das sanzalas limitam o apoio ganho.',
        historico: 'Em 1967, cerca de 13 000 dos quase 50 000 homens em Angola são africanos; as companhias locais, os GE/TE/Fiéis/Leais e as Flechas fazem quadrícula, informação e batidas. O Exército fica mais africano e alivia a metrópole, mas o soldo desigual, a coerção no recrutamento e a violência das Flechas pesam no apoio às populações. O Imposto sobre as Transações cobre 39% em 1967 e 42% em 1968 das despesas extraordinárias (10% em 1966).',
        sucesso: 'As companhias locais e os grupos auxiliares assumem a quadrícula e a informação em vários distritos; as baixas metropolitanas descem e as Flechas são contidas pelos comandos portugueses.',
        excepcional: 'História alternativa: um Exército verdadeiramente integrado — soldo igual, promoção por mérito e disciplina sobre as auxiliares — dá a Portugal mais homens, melhores guias e menos baixas, ainda que a legitimidade colonial continue contestada em Nova Iorque e em Adis Abeba.',
      },
      effectsByGrade: {
        falha: { angola: { apoio: -0.4, guerrilha: 0.2 } },
        parcial: { angola: { apoio: -0.2 } },
        sucesso: { angola: { controlo: 0.4, guerrilha: -0.4 }, meters: { exercito: 0.3 } },
        excepcional: { angola: { controlo: 0.6, guerrilha: -0.6, apoio: 0.3 }, meters: { exercito: 0.4 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha', title: 'Africanização falhada: recrutas sem instrução',
      outcome: 'A campanha de recrutamento local falha: as sanzalas escondem os homens, as deserções multiplicam-se e as companhias locais não chegam a formar-se. As Flechas e os recrutadores deixam desconfiança e medo; o Exército em Angola continua dependente da metrópole e o esforço de guerra não aumenta.',
      effects: { angola: { controlo: -0.4, guerrilha: 0.3, apoio: -0.7 }, meters: { exercito: -0.6, opiniao: -0.4 }, flags: { africanizacao: true, africanizacaoFalhou: true } },
      press: '«ANGOLA: RECRUTAMENTO LOCAL FRACASSA E COMPANHIAS FICAM POR FORMAR» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial', title: 'Africanização a meio',
      outcome: 'Alguns angolanos alistam-se e as primeiras companhias locais entram em quadrícula, mas a instrução arrasta-se, o soldo e a promoção continuam desiguais e as Flechas espalham medo nas sanzalas. O Exército fica um pouco mais africano; o apoio das populações paga a factura.',
      effects: { angola: { controlo: 0.2, guerrilha: -0.1, apoio: -0.4 }, flags: { africanizacao: true } },
      press: '«ANGOLA: COMPANHIAS LOCAIS EM INSTRUÇÃO» — A Hora Nova',
    },
    historico: {
      grade: 'historico', title: 'Africanização: um Exército mais africano',
      outcome: 'Entre 1966 e 1968, o recrutamento local acelera-se: em 1967 cerca de 13 000 dos quase 50 000 homens em Angola são africanos. Companhias locais, GE, TE, Fiéis, Leais e as Flechas — criadas pela PIDE em 1966 — fazem quadrícula, informação e batidas; o Imposto sobre as Transações (Decreto-Lei n.º 47 066, de 1 de Julho de 1966) financia a guerra. Muitos angolanos alistam-se pelo soldo, pelo estatuto ou para proteger a família; outros são pressionados por autoridades e chefes. O soldo desigual, as barreiras de promoção e a violência das Flechas pesam no apoio das populações. O Exército fica mais africano e a metrópole respira — mas a guerra continua.',
      effects: { flags: { africanizacao: true } },
      press: '«ANGOLA: EXÉRCITO RECRUTA MAIS ANGOLANOS PARA AS COMPANHIAS LOCAIS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso', title: 'Africanização: companhias locais consolidadas',
      outcome: 'O recrutamento e a instrução correm bem: mais angolanos alistam-se como voluntários, as companhias locais ficam operacionais e os primeiros cabos da terra assumem pelotões. As baixas metropolitanas descem e a informação sobre a guerrilha melhora; a desigualdade de soldo e a desconfiança face às Flechas continuam por resolver.',
      effects: { angola: { controlo: 0.6, guerrilha: -0.4, apoio: 0.2 }, meters: { exercito: 0.4, opiniao: 0.3 }, flags: { africanizacao: true } },
      press: '«ANGOLA: COMPANHIAS LOCAIS ASSUMEM A QUADRÍCULA» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional', title: 'Africanização: Exército integrado',
      outcome: 'História alternativa: o recrutamento local faz-se com soldo justo, instrução sólida e promoção por mérito; as companhias angolanas tornam-se a espinha dorsal do Exército em Angola e as Flechas ficam sob disciplina rigorosa. Portugal ganha mais homens, melhores guias e menos baixas metropolitanas — mas a ONU e a OUA continuam a rejeitar a legitimidade colonial.',
      effects: { angola: { controlo: 0.9, guerrilha: -0.7, apoio: 0.5 }, meters: { exercito: 0.7, opiniao: 0.6, internacional: 0.3 }, flags: { africanizacao: true, africanizacaoExcepcional: true } },
      press: '«ANGOLA: SOLDADOS DA TERRA PROMOVIDOS A CABOS E SARGENTOS» — A Hora Nova',
    },
  },
  scenes: {
    africanizacao_recrutamento: {
      id: 'africanizacao_recrutamento', opId: 'op_africanizacao', phaseIndex: 0, kind: 'lancamento',
      eyebrow: 'Angola · Luanda, Carmona, Negage e Malanje', dateLabel: '1966', title: 'Africanização — recrutar e instruir', mapId: 'angola_norte',
      highlightPoints: ['luanda', 'carmona', 'negage', 'malanje'],
      highlightRoutes: ['r_africanizacao_recrutamento', 'r_africanizacao_instrucao', 'r_africanizacao_norte'],
      blocks: [
        { kind: 'narrator', text: '1966. O Exército português precisa de mais homens em Angola e a metrópole já não chega. O recrutamento de angolanos, iniciado em 1961, acelera-se a partir de 1966: companhias de caçadores locais, milícias e batalhões incorporam soldados da terra, instruídos em português e colocados às ordens de oficiais portugueses. É um processo representativo de 1966–68, não uma operação única com data marcada.' },
        { kind: 'speech', speaker: 'Capitão Seabra', role: 'Companhia de instrução · personagem ficcional', text: 'Quero duzentos homens em três semanas e todos a entender ordens em português. Se o recrutador prometer soldo e não houver comida nem farda, na semana seguinte estão a desertar para a mata.' },
        { kind: 'narrator', text: 'A 1 de Julho de 1966, o Decreto-Lei n.º 47 066 cria o Imposto sobre as Transações (IT) para financiar a guerra; nesse ano cobre cerca de 10% das despesas extraordinárias do Ultramar, subindo até 87% em 1973 segundo os quadros do estudo de referência (com uma discrepância textual assinalada). No mesmo ano nascem as Flechas, guias e rastreadores da PIDE que passam a actuar como força auxiliar no Norte e no Leste.' },
        { kind: 'speech', speaker: 'Recruta Kiala', role: 'Recruta angolano · personagem ficcional', text: 'Alistei-me pelo soldo e para tirar o meu irmão da cadeia do posto. Dizem que vamos ser cabos e sargentos da terra; mas os cursos de cabos são para poucos e o ordenado é metade do de um soldado europeu.' },
        { kind: 'document', text: 'CIRCULAR DE RECRUTAMENTO (texto ilustrativo) — «Os administradores e chefes de posto devem apresentar no acto da incorporação o número de homens válidos de cada sanzala. Os voluntários recebem prémio de alistamento; os restantes são distribuídos pelas companhias locais.»' },
        { kind: 'report', text: 'RELATÓRIO DE RECRUTAMENTO — CARMONA (texto ilustrativo): recrutas incorporados no trimestre: 420; voluntários: 260; instrução básica em português; 3 deserções na primeira semana; pedidos de isenção dos régulos: 11.' },
      ],
    },
    africanizacao_unidades: {
      id: 'africanizacao_unidades', opId: 'op_africanizacao', phaseIndex: 1, kind: 'fase',
      eyebrow: 'Angola · Carmona, Malanje, Nova Lisboa e Sá da Bandeira', dateLabel: '1966–1968', title: 'Africanização — unidades especiais e custos', mapId: 'angola_norte',
      highlightPoints: ['carmona', 'negage', 'malanje', 'nova_lisboa', 'sa_bandeira'],
      highlightRoutes: ['r_africanizacao_sul', 'r_africanizacao_sul2', 'r_africanizacao_auxiliares'],
      blocks: [
        { kind: 'narrator', text: '1966–1968. O Exército em Angola torna-se mais africano: em 1967, cerca de 13 000 dos quase 50 000 homens em Angola eram africanos; no fim da guerra seriam 27 900 efectivos locais, 42% do Exército em Angola, além de cerca de 10 000 auxiliares — GE, TE, Fiéis, Flechas e Leais. Muitos alistam-se pelo soldo, pelo estatuto ou para proteger a família; outros são pressionados por autoridades e chefes.' },
        { kind: 'speech', speaker: 'Cabo Muanza', role: 'Companhia local · personagem ficcional', text: 'O comandante diz que somos todos portugueses. No rancho somos companheiros, na promoção não: eu fico em cabo dez anos e um branco chega de Lisboa e passa à frente. Ainda assim, quem conhece a mata somos nós.' },
        { kind: 'speech', speaker: 'D. Esperança', role: 'Camponesa do Uíge · personagem ficcional', text: 'Vieram buscar o meu filho mais velho para as Flechas. Ele agora anda com a PIDE pelos acampamentos e já não dorme em casa. Dizem que defende a povoação; nós temos medo dos que vêm de noite e dos que andam de dia.' },
        { kind: 'report', text: 'RELATÓRIO DE INSTRUÇÃO E UNIDADES AUXILIARES (texto ilustrativo) — Companhias locais com instrução concluída: 6. Grupos de Flechas em operações: 4. Desertores recapturados: 17. Observações: queixas de soldo desigual e de castigos; nas povoações, desconfiança em relação aos auxiliares das Flechas.' },
        { kind: 'document', text: 'ORDEM DE OPERAÇÕES DA REGIÃO MILITAR (texto ilustrativo) — «As unidades locais e os grupos auxiliares assumem a quadrícula, a informação e as batidas na área das suas sanzalas. Os oficiais continuam a ser metropolitanos; a promoção de cabos e sargentos da terra fica sujeita a parecer do comando.»' },
        { kind: 'narrator', text: 'Em 1968, Lisboa fala de um Exército «pluricontinental» e de uma guerra mais barata em vidas metropolitanas; a ONU e a OUA rejeitam essa leitura. O recrutamento local dá mais homens, melhores guias e mais informação — mas a desigualdade de soldo e de promoção, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações e deixam feridas que duram depois de 1974.' },
      ],
    },
  },
};
```

**Anchors / cautions (africanizacao).** Umbrella card for a documented process (1961→1974; accelerated 1966–68; no single named operation; High for process, Low for a single title). Anchors [O4][O5][O6]: local recruitment 5,000 of 33,477 end-1961; 11,165 of 44,925 (24.9%) end-1962; 13,000 Africans of ~50,000 troops in Angola 1967 (Waals via IUM); end-1973 Angola 27,819 of 65,592 (42.4%); Mozambique locals outnumbered metropolitans by end-1973 (27,572 of 51,463); auxiliaries: GE 3,000, TE 1,200, Fiéis 2,600, Flechas 2,500, Leais 800 (~10,000); Flechas created by PIDE in 1966 (guides/trackers then assault/anti-guerrilla; brutal methods); IT tax DL 47 066 of 1 July 1966; IT share of OPFMEU 10% (1966), 39% (1967), 42% (1968), 48% (1969), 50% (1970), 61% (1971), 68% (1972), 87% (1973), 73% (1974) — thesis table average 53% vs prose 63% discrepancy flagged, use table and note; forced labour/ILO 1962 legacy; UN/OAU rejected the «pluricontinental» claim. **Do not:** invent a real named commander; claim child soldiers (not sourced); use the unverified 7,447 post-1974 reprisal figure (post-1974 reprisals are a sensitive memory — handle with care; no number); erase African agency (many enlisted for pay/status/protection); present Flechas as heroic. Coercion, unequal pay and post-1974 wounds are stated soberly. Fictional voices: Capitão Seabra, Recruta Kiala, Cabo Muanza, D. Esperança. Map additions are representative recruitment/instruction hubs on existing `angola_norte` (Carmona/Uíge, Negage, Malanje, Nova Lisboa, Sá da Bandeira).

---

## 3. `op_tete` — Sector F — Tete e Cahora Bassa (Moçambique, 1967–68)

### 3.1 Metadata, costs and warnings

| Field | Value |
|---|---|
| `opId` / `name` | `op_tete` / `Sector F — Tete e Cahora Bassa` |
| `theatre` / `secrecy` | `mocambique` / `publica` |
| `mapId` | `tete_zambeze` (existing batch2 base; add 4 points / 9 routes below) |
| `fundingAllowed` | `['orcamento', 'colonos', 'estrangeiro', 'requisicao']` (`colonos` = Zambezi settler scheme/companies, [DESIGN]; `estrangeiro` = Cahora Bassa/Zamco/South African financing, dossier §2.3/§6.4–6.5 [DESIGN], gated `internacional ≥ 35`, Treasury 76 + `apoioEstrangeiroTeatro`; `requisicao` = forced resettlement/labour/carriers, hurts `apoio`) |
| `historicalPlan` / `baselineTurn` | `{ funding: 'orcamento', commander: 'sector_f', intel: 'normal' }` / `21` (window 20–23: 46/50/46/42, all `historico`) |
| `reference` | `{ controlo: 84, guerrilha: 24, apoio: 53, internacional: 16, fit: 1.06 }` |
| Cost / baseline | cost 190; `orcamento` 190 from `reservas`; outcome historico = legacy +0.9 controlo / +0.3 apoio / −0.2 guerrilha + `sectorF: true` |
| Recommended engine warnings (`grade !== 'falha'`) | `'Sector F: Tete e o corredor do Zambeze ficam guarnecidos antes da ofensiva da FRELIMO, mas a frente abre a 8 de Março de 1968 e Cahora Bassa só começa em 1969; o reordenamento das populações do Zambeze vai pesar no apoio.'`; if `plan.funding === 'estrangeiro'`: `'Sector F: o financiamento estrangeiro ligado a Cahora Bassa (Zamco e África do Sul) alivia o Tesouro, mas amarra Portugal ao apartheid e alimenta a campanha internacional contra a barragem.'` |

### 3.2 Map additions — merge into existing `tete_zambeze` in `maps.ts`

```ts
// points to append (existing: songo, tete, joawo, wiriyamu, chawola, changara, furancungo, zambia_arrow, malawi_arrow, beira_arrow, rhodesia_arrow)
{ id: 'fingoe', x: 590, y: 238, label: 'Fingoé', kind: 'base' },
{ id: 'bene', x: 630, y: 275, label: 'Bene', kind: 'base' },
{ id: 'chofombo', x: 350, y: 140, label: 'Chofombo · Capoche', kind: 'objectivo' },
{ id: 'zobue', x: 735, y: 260, label: 'Zóbuè', kind: 'ponto' },
// routes to append
{ id: 'r_tete_sector_f_quartel', from: 'tete', to: 'fingoe', kind: 'terra', phase: 0 },
{ id: 'r_tete_sector_f_bene', from: 'tete', to: 'bene', kind: 'terra', phase: 0 },
{ id: 'r_tete_sector_f_furancungo', from: 'tete', to: 'furancungo', kind: 'terra', phase: 0, via: [{ x: 630, y: 220 }] },
{ id: 'r_tete_sector_f_songo', from: 'tete', to: 'songo', kind: 'terra', phase: 0, via: [{ x: 450, y: 268 }] },
{ id: 'r_tete_frelimo_zambia', from: 'zambia_arrow', to: 'chofombo', kind: 'terra', phase: 1, via: [{ x: 245, y: 105 }] },
{ id: 'r_tete_frelimo_chofombo_furancungo', from: 'chofombo', to: 'furancungo', kind: 'terra', phase: 1, via: [{ x: 520, y: 130 }] },
{ id: 'r_tete_frelimo_malawi_zobue', from: 'malawi_arrow', to: 'zobue', kind: 'terra', phase: 1 },
{ id: 'r_tete_frelimo_zobue_tete', from: 'zobue', to: 'tete', kind: 'terra', phase: 1 },
{ id: 'r_tete_resposta_capoche', from: 'tete', to: 'chofombo', kind: 'terra', phase: 1, via: [{ x: 470, y: 230 }] },
```

### 3.3 Ready TS — `src/content/era1961/theatre/tete.ts`

```ts
import type { OperationProfile } from '../../../sim/theatre';

export const TETE_PROFILE: OperationProfile = {
  opId: 'op_tete',
  name: 'Sector F — Tete e Cahora Bassa',
  theatre: 'mocambique',
  secrecy: 'publica',
  mapId: 'tete_zambeze',
  fundingAllowed: ['orcamento', 'colonos', 'estrangeiro', 'requisicao'],
  commanders: [
    { id: 'sector_f', name: 'Comando do Sector F', role: 'Tete · sub-sectores de Tete, Fingoé, Bene e Furancungo', branch: 'exercito', fit: 0.86, note: 'Comando genérico, sem comandante nomeado nas fontes; criado em Novembro de 1967 para guarnecer Tete antes da ofensiva da FRELIMO.' },
    { id: 'engenheiros', name: 'Comando de Engenharia · Tete', role: 'Estradas, pontes e ligação a Songo', branch: 'exercito', fit: 0.76, note: 'Os engenheiros abrem estradas e picadas e preparam a ligação ao Zambeze; sem infantaria suficiente, as guarnições ficam isoladas.' },
    { id: 'forca_aerea', name: 'Comando da Força Aérea · Tete', role: 'Aeródromo de Tete e apoio às guarnições', branch: 'forcaAerea', fit: 0.64, note: 'O aeródromo de Tete e os helicópteros ligam os sub-sectores, mas não substituem a presença no terreno.' },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'sector_f', intel: 'normal' },
  baselineTurn: 21,
  reference: { controlo: 84, guerrilha: 24, apoio: 53, internacional: 16, fit: 1.06 },
  phases: [
    {
      id: 'tete_quartel', title: 'Instalação do Sector F e quartéis', turnOffset: 0,
      points: ['tete', 'fingoe', 'bene', 'furancungo', 'songo'],
      routes: ['r_tete_sector_f_quartel', 'r_tete_sector_f_bene', 'r_tete_sector_f_furancungo', 'r_tete_sector_f_songo'],
      sceneId: 'tete_quartel',
      progress: {
        falha: 'O Sector F instala-se tarde e mal: faltam homens, estradas e ligação entre Tete, Fingoé, Bene e Furancungo, e as guarnições ficam isoladas antes de Março de 1968.',
        parcial: 'O quartel-general de Tete e alguns postos ficam prontos, mas os sub-sectores de Fingoé, Bene e Furancungo ficam incompletos e as estradas por acabar quando a FRELIMO abre a frente.',
        historico: 'Em Novembro de 1967 (8 de Novembro numa cronologia; «final do ano» noutra), nasce o Sector F com quartel-general em Tete e quatro sub-sectores — Tete, Fingoé, Bene e Furancungo; engenheiros e guarnições abrem estradas e vigiam a Zâmbia, o Malawi e a Rodésia. Em 1968 falava-se de seis batalhões. Cahora Bassa ainda é projecto; a FRELIMO prepara a ofensiva.',
        sucesso: 'O Sector F instala-se a tempo: os quatro sub-sectores têm guarnições e estradas, os engenheiros ligam Tete a Furancungo e a Songo e a aviação assegura o reabastecimento.',
        excepcional: 'História alternativa: o Sector F nasce completo, com estradas, guarnições e informação, e fecha as aproximações da Zâmbia e do Malawi antes de a FRELIMO abrir a frente de Tete.',
      },
    },
    {
      id: 'tete_frente', title: 'A abertura da frente de Tete', turnOffset: 1,
      points: ['chofombo', 'furancungo', 'zobue', 'tete', 'songo', 'zambia_arrow', 'malawi_arrow'],
      routes: ['r_tete_frelimo_zambia', 'r_tete_frelimo_chofombo_furancungo', 'r_tete_frelimo_malawi_zobue', 'r_tete_frelimo_zobue_tete', 'r_tete_resposta_capoche'],
      sceneId: 'tete_frente',
      progress: {
        falha: 'A FRELIMO abre a frente a 8 de Março de 1968 e toma a iniciativa no Capoche e em Furancungo; as colunas portuguesas perdem postos e as estradas ficam cortadas.',
        parcial: 'A FRELIMO abre a frente de Tete em Março de 1968 e instala-se em Chofombo e Furancungo; as guarnições portuguesas aguentam Tete e as estradas principais, mas a infiltração pela Zâmbia e pelo Malawi continua.',
        historico: 'A 8 de Março de 1968, a FRELIMO abre a frente de Tete no Capoche, Chofombo e Furancungo, ligada à Zâmbia e à Tanzânia; o Sector F responde com patrulhas e colunas nas estradas. A frente cresce até ao fim da guerra; Cahora Bassa só começa em 1969 (Zamco, acordo com a África do Sul) e o reordenamento das populações do Zambeze — 25 mil previstas, 42 mil no fim de 1973 — vai pesar no apoio.',
        sucesso: 'A FRELIMO abre a frente em Março de 1968, mas as guarnições e colunas do Sector F seguram Tete, Furancungo e as estradas principais; a infiltração torna-se mais lenta e os postos mantêm-se.',
        excepcional: 'História alternativa: as colunas do Sector F contêm a ofensiva da FRELIMO em Março de 1968 e fecham as rotas da Zâmbia e do Malawi; Tete e o corredor do Zambeze ficam seguros, mas a campanha internacional contra Cahora Bassa continua.',
      },
      effectsByGrade: {
        falha: { mocambique: { controlo: -0.4, guerrilha: 0.3, apoio: -0.2 } },
        parcial: { mocambique: { controlo: -0.1, guerrilha: 0.1 } },
        sucesso: { mocambique: { controlo: 0.3, guerrilha: -0.3, apoio: 0.1 } },
        excepcional: { mocambique: { controlo: 0.5, guerrilha: -0.5, apoio: 0.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha', title: 'Sector F falhado: Tete por guarnecer',
      outcome: 'O Sector F não chega a instalar-se: faltam homens, estradas e comando, e as guarnições ficam isoladas em Tete e Furancungo. A FRELIMO entra pela Zâmbia e pelo Capoche sem encontrar resistência organizada e o corredor do Zambeze fica aberto.',
      effects: { mocambique: { controlo: -0.4, guerrilha: 0.3, apoio: -0.3 }, meters: { opiniao: -0.5, exercito: -0.4 }, flags: { sectorF: true, sectorFFalhou: true } },
      press: '«TETE: GUARNIÇÕES ISOLADAS E FRENTE ABERTA» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial', title: 'Sector F: Tete guarnecido a meio',
      outcome: 'Alguns quartéis e estradas do Sector F ficam prontos, mas os sub-sectores de Fingoé, Bene e Furancungo continuam mal guarnecidos. A FRELIMO abre a frente de Tete a 8 de Março de 1968 e instala-se em Chofombo e Furancungo; o corredor do Zambeze fica sob pressão.',
      effects: { mocambique: { controlo: 0.3, guerrilha: 0.1, apoio: 0.1 }, flags: { sectorF: true } },
      press: '«TETE: SECTOR F INSTALA-SE COM DIFICULDADES» — A Hora Nova',
    },
    historico: {
      grade: 'historico', title: 'Sector F: Tete antes da FRELIMO',
      outcome: 'Em Novembro de 1967 (8 de Novembro numa cronologia; «final do ano» noutra), o Exército cria o Sector F, com quartel-general em Tete e quatro sub-sectores — Tete, Fingoé, Bene e Furancungo —, e instala guarnições, engenheiros e estradas; em 1968 falava-se de seis batalhões. A 8 de Março de 1968, a FRELIMO abre a frente de Tete no Capoche, Chofombo e Furancungo, ligada à Zâmbia e à Tanzânia; o sector responde com patrulhas e colunas, mas a frente cresce até ao fim da guerra. Cahora Bassa ainda é projecto: o contrato da Zamco é de 1968, o acordo com a África do Sul de 1969, a construção começa em 1969 e o reordenamento das populações do Zambeze (25 mil previstas, 42 mil no fim de 1973) vai pesar no apoio.',
      effects: { mocambique: { controlo: 0.9, apoio: 0.3, guerrilha: -0.2 }, flags: { sectorF: true } },
      press: '«SECTOR F: TETE GUARNECIDO E ESTRADAS ABERTAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso', title: 'Sector F: Tete seguro antes da ofensiva',
      outcome: 'O Sector F instala-se a tempo: Tete, Fingoé, Bene e Furancungo recebem guarnições sólidas, estradas e ligação aérea. Quando a FRELIMO abre a frente a 8 de Março de 1968, as colunas portuguesas respondem sem perder os postos principais e a infiltração a partir da Zâmbia e do Malawi torna-se mais lenta; Cahora Bassa continua por construir e a campanha internacional contra o projecto cresce.',
      effects: { mocambique: { controlo: 1.6, guerrilha: -0.5, apoio: 0.4 }, meters: { opiniao: 0.4, exercito: 0.3 }, flags: { sectorF: true } },
      press: '«SECTOR F: FRENTE DE TETE CONTIDA NAS ESTRADAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional', title: 'Sector F: o Zambeze fechado',
      outcome: 'História alternativa: com guarnições fortes, estradas e informação, o Sector F fecha as aproximações da Zâmbia e do Malawi e contém a ofensiva da FRELIMO em Março de 1968; Tete e o corredor do Zambeze ficam seguros. A barragem de Cahora Bassa começa em 1969 com menos contestação armada, mas o financiamento sul-africano e o reordenamento das populações continuam a alimentar a campanha internacional contra Portugal.',
      effects: { mocambique: { controlo: 2.2, guerrilha: -1.0, apoio: 0.5 }, meters: { opiniao: 0.8, exercito: 0.5, internacional: 0.3 }, flags: { sectorF: true, sectorFExcepcional: true } },
      press: '«TETE: FRENTE DA FRELIMO CONTIDA E ZAMBEZE PROTEGIDO» — A Hora Nova',
    },
  },
  scenes: {
    tete_quartel: {
      id: 'tete_quartel', opId: 'op_tete', phaseIndex: 0, kind: 'lancamento',
      eyebrow: 'Moçambique · Tete, Fingoé, Bene e Furancungo', dateLabel: '1967', title: 'Sector F — o quartel de Tete', mapId: 'tete_zambeze',
      highlightPoints: ['tete', 'fingoe', 'bene', 'furancungo', 'songo'],
      highlightRoutes: ['r_tete_sector_f_quartel', 'r_tete_sector_f_bene', 'r_tete_sector_f_furancungo', 'r_tete_sector_f_songo'],
      blocks: [
        { kind: 'narrator', text: 'Novembro de 1967. O comando português cria o Sector F, com quartel-general em Tete e quatro sub-sectores de batalhão — Tete, Fingoé, Bene e Furancungo —, para guarnecer a fronteira com a Zâmbia, o Malawi e a Rodésia e proteger o corredor do Zambeze antes de a FRELIMO abrir a frente. A data exacta varia nas fontes (8 de Novembro numa cronologia; «final do ano» noutra). Em Setembro, a PIDE já tinha detectado guerrilheiros na Macanga; em 1968 falava-se de seis batalhões na região. Cahora Bassa ainda é um projecto: o contrato da Zamco e o acordo com a África do Sul só serão assinados em 1968–69 e a construção começa em 1969.' },
        { kind: 'speech', speaker: 'Major Baptista', role: 'Comando do Sector F · personagem ficcional', text: 'Quero estradas entre Tete, Fingoé, Bene e Furancungo antes das chuvas, e uma guarnição em cada pontão do Zambeze. A FRELIMO ainda não está aqui em força, mas quem chegar primeiro fica com os caminhos.' },
        { kind: 'speech', speaker: 'Alferes Neves', role: 'Companhia de caçadores · personagem ficcional', text: 'Meu major, com quatro sub-sectores e seis batalhões não se fecha uma fronteira de centenas de quilómetros. Patrulhamos as estradas e os postos; a mata e o rio ficam para quem conhece o terreno.' },
        { kind: 'document', text: 'ORDEM DE OPERAÇÕES DO SECTOR F (texto ilustrativo) — «Guarnecer Tete, Fingoé, Bene e Furancungo; vigiar as aproximações da Zâmbia, do Malawi e da Rodésia; abrir e reparar estradas e pontes; proteger os trabalhos de estudo do aproveitamento do Zambeze. Não hostilizar a população; atrair os régulos e as populações para a autoridade portuguesa.»' },
        { kind: 'narrator', text: 'O Sector F nasce numa corrida contra o tempo: a FRELIMO prepara há meses a abertura de uma terceira frente em Tete, ligada à Zâmbia e à Tanzânia. A 8 de Março de 1968, com ataques em Chimuala, Cassuende e no vale do Capoche, a frente abre-se — e o sector criado em Novembro de 1967 vai ter de responder.' },
      ],
    },
    tete_frente: {
      id: 'tete_frente', opId: 'op_tete', phaseIndex: 1, kind: 'fase',
      eyebrow: 'Moçambique · Capoche, Furancungo, Zóbuè e Zambeze', dateLabel: '1968', title: 'Sector F — a frente de Tete abre-se', mapId: 'tete_zambeze',
      highlightPoints: ['chofombo', 'furancungo', 'zobue', 'tete', 'songo', 'zambia_arrow', 'malawi_arrow'],
      highlightRoutes: ['r_tete_frelimo_zambia', 'r_tete_frelimo_chofombo_furancungo', 'r_tete_frelimo_malawi_zobue', 'r_tete_frelimo_zobue_tete', 'r_tete_resposta_capoche'],
      blocks: [
        { kind: 'narrator', text: '8 de Março de 1968. A FRELIMO abre a frente de Tete com ataques em Chimuala e Cassuende, no vale do Capoche, e bases em Chofombo e Furancungo, ligadas à Zâmbia e à Tanzânia. As guarnições do Sector F respondem com patrulhas e colunas nas estradas; em Março, o presidente da FRELIMO, Eduardo Mondlane, declara que a organização não deixará o projecto do vale do Zambeze em paz. A frente de Tete vai crescer até ao fim da guerra.' },
        { kind: 'speech', speaker: 'Alferes Neves', role: 'Companhia de caçadores · personagem ficcional', text: 'Os guerrilheiros entraram pela Zâmbia e pelo Capoche sem darem um tiro na fronteira. Agora batem nas estradas entre Furancungo e Tete e desaparecem na mata. Nós seguramos os postos, mas o rio e o planalto são deles à noite.' },
        { kind: 'report', text: 'RELATÓRIO DO SECTOR F (texto ilustrativo) — Ataques da FRELIMO em Março de 1968 no Capoche, Chimuala e Cassuende. Bases detectadas em Chofombo e Furancungo. Patrulhas e colunas de resposta nas estradas Tete–Furancungo e Tete–Zóbuè. Observações: a infiltração a partir da Zâmbia e do Malawi continua; os trabalhos de Cahora Bassa só começarão em 1969 e já são contestados no estrangeiro.' },
        { kind: 'narrator', text: 'Em Lisboa, o sector é apresentado como prova de que Tete foi guarnecido a tempo. No estrangeiro, a campanha contra o financiamento de Cahora Bassa cresce: o consórcio Zamco é liderado pela Anglo American e a África do Sul compra a maior parte da energia futura; empresas italianas e suecas retiram-se sob pressão; a OUA e a Assembleia-Geral da ONU apoiam a FRELIMO. A barragem e o reordenamento das populações do Zambeze — 25 mil pessoas previstas, 42 mil no fim de 1973 — vão pagar-se em coerção e desconfiança.' },
        { kind: 'speech', speaker: 'Régulo Chidzoca', role: 'Autoridade local do Zambeze · personagem ficcional', text: 'Primeiro disseram que a barragem trazia estradas e trabalho. Depois vieram dizer que temos de sair da terra dos nossos antepassados para dar lugar à água e aos colonos. Onde é que ficam as nossas machambas e os nossos mortos?' },
      ],
    },
  },
};
```

**Anchors / cautions (tete).** Umbrella card for documented Sector F (created Nov 1967 — 8 Nov in one chronology, «final do ano» in A25A; High for Sector F/date, Medium for details) + Cahora Bassa/Zambeze programme. Anchors [O4][O6][O1][O22]: Sector F HQ Tete; 4 battalion subsectors Tete, Fingoé, Bene, Furancungo; six battalions reported early 1968 (Medium); FRELIMO detected in Macanga Sep 1967; FRELIMO opened Tete front **8 March 1968** (Chimuala/Cassuende, Capoche valley; bases Chofombo/Furancungo; links Zambia/Tanzania/Malawi); Mondlane Mar 1968 declares FRELIMO will stop the Zambezi Valley programme; Cahora Bassa contract awarded July 1968 (Zamco, Anglo American-led consortium), Portugal–South Africa agreement/PPA 19 Sep 1969, construction from Nov 1969, dam completed 1974, South Africa buys ~80% of output; anti-dam campaign (Italian/Swedish firms withdrew); 1970 Portuguese estimate ~1,800 guerrillas in Tete; ZOT from 1971; Operação Abanadela 20–30 Jul 1970 (after window); resettlement 25,000 planned → 42,000 by end-1973; forced aldeamentos in Tete from early 1970. **Do not:** state Cahora Bassa as built or under construction during 1967–68 (it is a project/studies; contract 1968, works 1969); invent a Sector F commander (none found; ZOT's Col. Armindo Videira is 1972 and belongs to Marosca only); claim «Sector F» stood for FRELIMO or a letter (not sourced — don't explain the name); treat `apoio +0.3` as proof of popular support (progress/outcome/warning surface coercion and later resettlement); present FRELIMO as absent after March 1968. `estrangeiro` funding is a [DESIGN] lever grounded in Zamco/South African finance; it gets +12 engine funding score and only sets `apoioEstrangeiroTeatro` today — optional warning above covers the strings/trade-off; do not change baseline balance. Fictional voices: Major Baptista, Alferes Neves, Régulo Chidzoca. Map additions are dossier §8.4 points on existing `tete_zambeze`; village points from Marosca remain untouched.

---

## 4. Consolidated wiring, tests, proof and orthography checklist

1. **New files:** `src/content/era1961/theatre/guinePatrulhas.ts` (`GUINE_PATRULHAS_PROFILE`), `africanizacao.ts` (`AFRICANIZACAO_PROFILE`), `tete.ts` (`TETE_PROFILE`); import and register all three in `THEATRE_PROFILES` in `src/content/era1961/theatre/index.ts` (14 entries after batches 2–4).
2. **Maps (`src/content/era1961/theatre/maps.ts`):** merge additions into the existing `guine`, `angola_norte`, `tete_zambeze` entries — do not redefine or duplicate them; keep existing points/routes for Tridente, Grifo, Viriato, Africanização... and Marosca. Verify every scene `highlightPoints`/`highlightRoutes` resolves and labels do not collide at 390×844 @132% (tune `TheatreMap` coordinates/labels if needed).
3. **Engine cleanup (`src/sim/engine.ts`):**
   - Guinea section (~lines 648–657): remove `const navio = guineOps.some((o) => o.id === 'op_guine_patrulhas');` and both `(navio ? … : 0)` / `(navio ? 2.2 : 0)` / `(navio ? 0.6 : 0)` terms. Historical result now comes from `outcomes.historico.effects` in `resolveTheatreTurn` (before drift).
   - Mozambique section (~lines 659–674): remove `const tete = mozOps.some((o) => o.id === 'op_tete');` and the `if (tete) { … flags.sectorF = true; }` block; keep `aguia` branch and drift. `sectorF` now comes from outcomes (all grades).
   - Keep `if (op.flag && !theatreProfileFor(op.id)) flags[op.flag] = true;` (~line 599). Because `op_africanizacao` and `op_tete` are profiled, auto-flag is skipped: **all five outcomes** of both must set `africanizacao: true` / `sectorF: true` (else `scripts/qa/coverage.ts` opTests fail and `flags.africanizacao` engine bonus is lost). Keep `if (flags.africanizacao === true) meters.exercito += 0.15;` (~line 643) and `resolveAngolaWar`/`OPERATIONS` war inputs untouched (`op_africanizacao` effortBonus 2.2 and extras 10/50/35 apply on every launch/grade, same as Viriato rule; historical outcome adds no angola deltas). Leave `operations.ts` unchanged (ids/names/windows/costs/requirements already correct; no `theatre` field on `op_africanizacao` → profile `theatre: 'angola'`).
   - Add launch warnings in `resolveTheatreTurn` for non-`falha` grades (§1.1, §2.1, §3.1), plus optional `estrangeiro` warning on `op_tete`. Existing public-grade handling already prints `press` and the `[História alternativa]` badge automatically; no `secreta`/cover/leak logic involved. No schema, state, persist or UI changes; `STATE_VERSION` stays 4.
4. **Tests (`tests/theatre.test.ts`, plus existing suites):**
   - Update the exact `THEATRE_PROFILES` key list (line ~80) and completeness loop: each of the 3 has 2 phases (phase 0 `turnOffset: 0`, phase 1 `turnOffset: 1`), 5 outcomes, scene blocks ≥3, highlights exist, progress lines >20 chars, `validateOperationPlan(profile, historicalPlan, { secretFunds: 400, internacional: 60, opCost: 200 }) === null`, `planIsHistorical` true, reference ctx = 50/`historico`.
   - Grade reachability cases from §0 (falha/parcial/historico/sucesso/excepcional; exact scores/tolerances); public gates (`intel: 'minima'` blocks excepcional at forced high ctx; `requisicao` downgrades excepcional to sucesso; `colonos` −14; `estrangeiro` on `op_tete` valid with internacional ≥ 35 and rejected below).
   - Engine baseline tests vs no-op at same turn/seed: `op_guine_patrulhas` at t6 → `historico`, `alternateHistory: false`, `guinePatrulhasFeita`, guine controlo +2.2 / guerrilha −1.4 / apoio +0.6 before drift (clamp-edge order aside), launch cue `guine_rios`; t7 resolves phase 1 cue `guine_bolanhas`, `status: 'concluida'`, no historical meter delta; re-launch at t7 repeats outcome like legacy. `op_africanizacao` at t15 → `historico`, `africanizacao` true, reservas −120, war effectives/casualties match legacy war inputs (effortBonus 2.2 and extras add to report vs no-op), phase 1 cue `africanizacao_unidades` at t16 with no historical delta; all 5 outcomes set `africanizacao`. `op_tete` at t20 → `historico`, `sectorF` true, moz controlo +0.9 / apoio +0.3 / guerrilha −0.2 vs no-op, reservas −190, phase 1 cue `tete_frente` at t21 with no historical delta; all 5 outcomes set `sectorF`.
   - Timing checks: guine t6/t7/t8 = 46/50/46 historico; tete t20/t21/t22/t23 = 46/50/46/42 historico; africanizacao t15 = 46 historico and t16 = 50; add explicit test documenting t19+ drift (`parcial`/`falha`) or narrow window if Game Design resolves §2 conflict.
   - `tests/sim.test.ts` patrol test (line ~377) and `scripts/qa/coverage.ts` opTests (`op_test` guine delta, africanizacao flag, tete flag) must pass; guided test already drains theatre cues; add drains only if proof/tests await `.briefing-screen` without `resolveTheatre`.
   - Check no double-count: `grep -n "op_guine_patrulhas\\|op_tete\\|navio\\|sectorF" src/sim/engine.ts` — only outcomes/profile should remain (plus `africanizacao` bonus line and generic flags).
5. **Proof (`scripts/proof.mjs`) / a11y:** guided/full run launches `op_guine_patrulhas` at t6 (phase 1 cue t7), `op_africanizacao` at t15 with `op_grifo` (phases t16; two op cues in same queue — order: queue advance first then launches, so `op_grifo` launch + `op_africanizacao` launch at t15, then at t16 `grifo_consequencias` + `africanizacao_unidades`; drive all theatre screens with `resolveTheatre` between turns), `op_tete` at t20 (phase 1 t21). Add `resolveTheatre(...)` calls after those turns and next turns before awaiting `.briefing-screen`; optional screenshots of `data-plan-panel="op_guine_patrulhas"`, `op_africanizacao`, `op_tete` (public: no secrecy/cover section); assert launch/verification text contains e.g. `Tite`, `Imposto sobre as Transações`, `Sector F`; mobile 390×844 @132% overflow check on the extended maps; reduced-motion/keyboard checks already generic. `a11y-audit.mjs` needs no new structure.
6. **i18n / EN:** PT strings live in content; `th.enNote` fallback covers untranslated theatre strings. If Localisation adds EN mirror entries, include op names, commander names/notes, map labels, phase titles/progress lines, outcome titles/text/press, scene titles/blocks; parity tests only if EN entries are added. No new UI keys required.
7. **Orthography verification:** all product strings above are pre-AO90; check with `npx vitest run tests/orthography.test.ts` after paste. Specifically avoid `caótico` (use `caos`/`confusão`), `atual*`, `ação/ações`, `objetiv*`, `objeto*`, `setor`, `atividade`, `direção`, `projeto`, `seleção`, `efetivo`, `exceção`, `perspectiva`, `aspeto`, `contato`, `exato`, `correto`, `adotar`, `ótimo`, `suscetível`, `reator`/`ator`; months lowercase in `dateLabel` (`1963`, `1966–1968`, `1967`, `1968`), capitalised in prose as in existing profiles.
8. **History/codex notes (optional):** umbrella/abstraction for all three; guine: DFE 2 June 1962, first wounded Dec 1962, Trevo/Seta/Lima Nov 1963, Tite 23 Jan 1963, UNSC 180/183, OAU May 1963; africanizacao: process from 1961, Flechas 1966, IT DL 47 066 1 Jul 1966, no unverified reprisal figure; tete: Sector F Nov 1967, four subsectors, FRELIMO front 8 Mar 1968, Cahora Bassa contract 1968 / works 1969 / resettlement 25k→42k, anti-dam campaign.

## 5. Source and caution summary

| Op | Key dossier anchors | Confidence / flags | Hard do-nots |
|---|---|---|---|
| `op_guine_patrulhas` | §4.6, §2.3–2.4, §7, §8.1 `[O4][O5][O24][O3]`; Tite 23 Jan 1963; DFE 2 Jun 1962; first wounded Dec 1962; Trevo/Seta/Lima Nov 1963; UNSC 180/183; OAU May 1963 | Umbrella card, no single named operation (High activity / Low matching title); DFE dates via veteran blog [O24] Low/Medium; Army effectives 5,070→9,650; no 1963 casualty total (Low) | No invented naval commander; no single casualty total; don't hide burning of boats/rice and coercion; don't promise river closure by 1963; keep launch effect = legacy per-turn effect, no historical phase-1 delta |
| `op_africanizacao` | §4.10, §2.3–2.4, §6.2, §6.6, §7, §8.2 `[O4][O5][O6][O1][O19][O3]`; 13,000 of ~50,000 (1967); Flechas 1966; IT DL 47 066 (1 Jul 1966) 10%/39%/42% (1966–68); GE/TE/Fiéis/Leais; 27,900 local (42%) end-war | Umbrella process (High process / Low title); Waals via IUM; IT table Medium/High with prose-vs-table discrepancy flagged; no named commander | No invented real commander; no child-soldier claim (not sourced); no unverified 7,447 reprisal figure; don't erase African agency; keep `africanizacao` flag on all 5 outcomes; legacy `resolveAngolaWar` inputs untouched; flag 9-turn window timing conflict |
| `op_tete` | §4.11, §2.3–2.4, §6.4–6.5, §7, §8.4 `[O4][O6][O1][O22][O3]`; Sector F Nov 1967 (8 Nov vs «final do ano»); 4 subsectors; six battalions early 1968 (Medium); FRELIMO Tete front 8 Mar 1968; Cahora Bassa contract Jul 1968, agreement Sep 1969, works Nov 1969; resettlement 25k→42k end-1973 | Sector F/date High; details Medium; Cahora Bassa/World Bank/AAM sources High for timeline, financing figures conflict (ranges only); no named Sector F commander found | Don't present Cahora Bassa as built/in works in 1967–68; don't use Videira (1972 ZOT/Marosca); don't explain the «F» as FRELIMO/letter; surface coercion/resettlement in text; `estrangeiro` is [DESIGN] with warning, not historical baseline; keep `sectorF` flag on all 5 outcomes; no historical phase-1 numeric delta |

*Only `research/drafts/2026-12-17-theatre-batch4.md` was created; product code, tests, docs and other drafts were not touched; nothing committed.*
