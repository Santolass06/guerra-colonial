# H1 balance calibration proposal — war / Treasury / politics reconnection

Date: 2026-12-17
Role: Game Design subagent (proposal only; no product/test/doc edits besides this file)
Pinned baseline: **`2f2e90f`** in an isolated snapshot at `/tmp/opencode/gc-balance-2f2e90f` (git archive + symlinked `node_modules`). The dirty working tree was **not** used for measurements except that `src/content/era1974/flags.ts` (the in-progress Part II PREC flag-conflict fix) was copied into the snapshot for the final prototype measurements, and `precTutelaMilitar -> presidencialismo-spinolista` was mirrored from the dirty `endings.ts` so the prototype reflects the Part II direction.
All "measured" numbers below come from the snapshot harnesses; "proposed" items are not measured unless marked as prototype-measured. The prototype patch lives only inside `/tmp/opencode/gc-balance-2f2e90f` and is not committed.

---

## 1. Baseline measurements on `2f2e90f`

### 1.1 Commands and logs

Run from `/tmp/opencode/gc-balance-2f2e90f`:

| Harness | Log |
|---|---|
| `npx vite-node scripts/qa/trajectory.ts` | `/tmp/opencode/gc-balance-2f2e90f-trajectory.log` |
| `npx vite-node scripts/qa/strategy-grid.ts` | `/tmp/opencode/gc-balance-2f2e90f-grid.log` |
| `npx vite-node scripts/qa/playthrough.ts 300` | `/tmp/opencode/gc-balance-2f2e90f-playthrough.log` |
| `npx vite-node scripts/qa/prec-analysis.ts` | `/tmp/opencode/gc-balance-2f2e90f-prec.log` |
| `npx vite-node scripts/qa/probe-extra.ts` | stdout |
| `npx vite-node scripts/qa/balance-probe.ts` (new throwaway probe) | `/tmp/opencode/gc-balance-2f2e90f-baseline-probe.log` |
| `npx vite-node scripts/qa/reach-endings.ts` | stdout |

Harness limitations found on baseline:
- `scripts/qa/trajectory.ts` does not drain `state.phase === 'theatre'`. Profiles C, D, E and F therefore finish with `ending=null, phase=theatre, turn=34` even though their legacy outcomes are complete. Treat the `engine-runner.ts` outputs (`playthrough.ts`, `strategy-grid.ts`) as the reliable end-state numbers for operation-using profiles.
- On `2f2e90f`, `scripts/qa/profiles.ts` `arrivalProfile(...)` uses `answerRule: 'cheapest'` for legacy requests, so `reformRequestScore === 0`; `arrivalProfile('democracia', ...)` now **arrives `abril`**, not `democracia` (the 2f2e90f reform-mandate gate works, but the QA profile was not updated). `reach-endings.ts` still shows `democracia -> prec-moderado = democracia1976` only because the PREC moderate choices are enough from an `abril` arrival. Fix the QA profile to fund the education requests.

### 1.2 Random 300-run distribution (`playthrough.ts 300`, baseline `2f2e90f`)

- Invariant failing runs: **0**.
- Endings: `ordem-conservadora 110, presidencialismo-spinolista 62, punho 41, junta 37, republica-popular 26, guerra-civil 21, democracia1976 3`.
- Arrivals: `abril 104, democracia 60, acordo 58, punho 41, junta 37`.
- Alternative events: `alt_igreja_na_rua 207, alt_liga_da_nacao 153, alt_colonos_levantados 136, alt_greve_do_tejo 45, alt_causa_do_rei 8, alt_frente_democratica 1`; PREC: `prec_republica_popular 193, prec_restauracao 89, prec_ordem_conservadora 75, prec_guerra_civil 29`.
- Negative reserves: **300/300 runs**, **8,829 negative-reserve turns** (~29 per run).
- Avg per-run max coup risk: **53.3** (max 67).
- Avg final meters: `economia 1.2, autoridade 34.2, exercito 58.7, opiniao 77.9, internacional 15.0, ordem 74.2`.
- Final Angola samples (seeds 1–5): all `98.0/4.0/55–61`; Guiné `61.7–74.2 / 54.2–65.9`; Moçambique `70.7–79.5 / 48.2–54.8`.
- Request option coverage 217/217, scene coverage 91/91, choice coverage 272/274.

### 1.3 Treasury, requests, contingents, secret funds (baseline)

Requests (`src/content/era1961/requests.ts`):
- Legacy turns 0–29: **75 requests total** (65 legacy + 10 PREC; PREC options cost 0).
- Most expensive option each request: **3,515** contos total; cheapest option each: **0** in every single request; first option each: **3,515** (first option is always full grant).
- Income over 30 legacy turns: **18,000** base (`600/q`) + **1,680** with the 1966 IT tax (`+120/q` for turns 16–29) = **19,680**; starting reserves 2,600 → total resources **20,600 / 22,280**.
- Per-turn max request cost: t0 **505 (84% of 600)**; t1–t29 **0–190 (0–32% of quarterly income)**. Only turn 0 is a noticeable share of a quarter’s income.
- Requests therefore consume at most **15.8–17.1%** of total resources; refusing everything is free and the cheapest option is always 0.

Contingent / upkeep (`engine.ts` baseline):
- Contingent step 5, range **0–30 per turn**, no cumulative cap; recruitment 25/k, upkeep flat **12/k per quarter on Angola troops only** (Guiné/Moçambique troops are fixed 2/3 and have no upkeep or contingent effect).
- Campaign cost of holding N thousand men for 30 quarters: 25k ≈ 9,500; 40k ≈ 15,275; 45k ≈ 17,200; 60k ≈ 22,975 (plus requests and ops).
- **30k chosen every turn** → 909k troops by 1974, reserves **−180,285**, negative from turn 2, 27 negative turns, yet Angola `98/4/88` and the run still arrives `democracia` and ends `democracia1976`. Because `resolveAngolaWar` uses `tropas^0.85`, a 909k army trivially maxes the war model.

Secret funds (`engine.ts` constants):
- Start **180**, `+35` per turn, cap **400**. With no spending: 215 (t0), 250, 285, 320, 355, 390, **400 from end of turn 6 (1962 III)**. Only sink is Mar Verde `reservados` (143), launched in 1970 (t25), so the pool sits at cap for ~18 quarters.

### 1.4 War / theatre trajectories (baseline)

From `strategy-grid.ts` (64 runs: 4 scene sets × 4 answer rules × 4 war plans) and `balance-probe.ts` (reform picks, grant-first answers):

| Plan | Reserves t29 | Neg turns | Angola c/g/a | Guiné c/g | Moz c/g | Risk | Arrival / final (grid) |
|---|---:|---:|---|---|---|---:|---|
| passive (0 contingent, no ops) | 13,412 | 0 | 8/100/4 | 77/58 | 73/52 | 44 | `democracia` / `republica-popular` in grid; `democracia1976` with moderate PREC |
| modest (15k t0 + 5k t1, no ops) | 5,772 | 0 | 8/100/12 | 77/58 | 73/52 | 42 | `democracia` / `republica-popular`; `democracia1976` with moderate PREC |
| modest + historical ops | 2,432 | 0 | 8/100/13 | 88/50 | 80/49 | 42 | `democracia` / `republica-popular` |
| 15k every turn (no ops) | −81,538 | 25 | 98/4/86 | 77/58 | 73/52 | 37 | `democracia` / PREC |
| 5k every turn (no ops) | −18,238 | 17 | 98/4/59 | 77/58 | 73/52 | 35 | `democracia` / PREC |
| max-exhaust (30k every turn + all ops) | **−180,285** | 27–33 | 98/4/88 | 89/50 | 83/48 | 42 | `democracia` / `republica-popular`; `democracia1976` with moderate PREC |

- `trajectory.ts` profile A (refuse all, 0 contingent, no ops): reserves **16,992**, Angola falls to 8/100/21 by 1964 I and stays 8/100/4; Guiné 59/66, Moz 68/53; coup risk **58** at t28–29; ends `democracia1976` with moderate PREC picks on baseline.
- `probe-extra.ts` on `2f2e90f`: reform picks + refuse every request + 0 contingent + no ops + moderate PREC picks/answers → `ending=democracia1976, arrived=abril, reserves=16,927, risk=48, Angola=8/100`.
- Grid summary (64 runs, key = arrival or legacy ending): `{abril 24, democracia 8, junta 22, punho 10}`. Every reform/grant-first run arrives `democracia` and ends `republica-popular` (grid default first PREC picks) regardless of war plan, including max-exhaust at −180,285. Every hardline run with refuse/cheapest answers is `junta`; with grant-first/max it is `punho` even at −180,796 — debt flips `junta -> punho` rather than adding a penalty.
- Same army, different plan: refusing every request with 25k troops collapses Angola to 8/100/4; funding every request with 25k still collapses Angola to 8/100/12 on baseline (the war model cannot hold Angola at 25k with default doctrine in baseline).
- Operations: theatre profiles exist only for Tridente, Águia, Mar Verde, Nó Górdio. Non-theatre operation flags: `maroscaFeita/Exposta` (coup risk +3, epilogue seed), `noGordioFeito` / `marVerdeFeito` (epilogue seeds only); `aldeamentos`, `africanizacao` (+0.15 Exército/q), `sectorF` have no arrival/PREC effect; `op_norte`, `op_comandos`, `op_guine_patrulhas`, `op_grifo` leave no durable flag at all. Operations never change arrivals or PREC currents except indirectly through meters that are too small to matter.

### 1.5 PREC inheritance baseline

`convertToPrec` maps only the six legacy sentiment currents (with fixed baselines and +6/+3 for `democracia`/`acordo` arrivals). It ignores theatres, control, debt, treasury, casualties and war outcome. `resolvePrecTurn` has no income/upkeep and PREC requests cost 0; `reservas` and `theatres` are frozen and hidden in PREC UI. `computePrecEndingId` reads only PREC flags and currents.

Measured PREC starting state with the same reform picks and moderate PREC choices:

| Legacy plan | Reserves | Economy | PREC currents (mon/cat/rep/com/con/ret) | PREC ending |
|---|---:|---:|---|---|
| passive (Angola 8/100/4, 134k civilian deaths) | 13,412 | 71.5 | 49/62/75/53/45/53 | **democracia1976** |
| modest (25k, Angola 8/100/12) | 5,772 | 71.5 | 36/62/73/53/45/53 | **democracia1976** |
| max-exhaust (909k, −180,285) | −180,285 | 0.0 | 53/62/80/54/45/53 | **democracia1976** |

All three, and all 4 war plans in the grid, reach the same PREC ending family for the same PREC choices.

### 1.6 PREC analysis baseline (`prec-analysis.ts`)

- 222/300 random runs reach PREC: `ordem-conservadora 110, presidencialismo-spinolista 62, republica-popular 26, guerra-civil 21, democracia1976 3`.
- `democracia1976`: all 3 came from `democracia:default` (no positive condition).
- `ordem-conservadora`: 109/110 from the single `precConstituicaoConservadora` flag, 1 from `precOrdemRestaurada`.
- `presidencialismo-spinolista`: mainly `precPresidenteForte` (32) + `precCoroaAceita` (8) + `precSpinolaForte` (4); stale classifier labels for 13+ more.
- Turn-34 final-period override: **154/222 (69.4%)** of random PREC runs changed ending in the last period alone (`republica-popular -> ordem 47`, `democracia -> ordem 33`, `presidencialismo -> ordem 29`, `republica-popular -> presidencialismo 17`, `democracia -> presidencialismo 15`, `democracia -> popular 6`, `presidencialismo -> guerra 5`, `guerra -> presidencialismo 2`).
- Currents saturate: comunistas ≥80 in 116/222 runs, republicanos ≥80 in 123/222, católicos ≥65 in 162/222.
- `2f2e90f` fixes already in place: strongman after 25 Nov victory → `presidencialismo-spinolista`; conservative revision after 25 Nov + elections → `ordem-conservadora`.

---

## 2. Diagnosis of H1 on `2f2e90f`

1. **Troops are unbounded and dominate the war model, while the Treasury has no veto.** 30k/turn reaches 909k troops and −180,285 reserves with Angola 98/4; the same political ending as a solvent 25k/0-troop run. `validateOrders` accepts any contingent 0–30 with no reserve constraint or cumulative ceiling.
2. **Debt is a meter tap, not a crisis.** Negative reserves only subtract up to 8 Economia / 2.4 Autoridade per quarter (clamped at 0). There is no forced cut, no war-effort penalty, no political consequence in arrivals, and no debt memory entering PREC. Max-exhaust ends with risk 42 (lower than passive’s 44) because bigger armies reduce casualties/Exército decay while collapse penalties are small.
3. **Requests are cheap and the cheapest option is always free.** Max total 3,515 vs 18,000 income (15.8–17.1% of total resources). Granting every request raises reform score 32→40 and hard 2→5, but the 2f2e90f reform-mandate gate only checks 9 education `sim` flags; all three arrival profiles still worked via PREC before the gate, and the gate can be satisfied for ~£0–300 while refusing everything else. Request *funding* does affect Angola control/equipment/apoio when aggregated (first options sum +20.5 Angola control and strong equipment boosts), but baseline war difficulty swamps it at 25k and the political layer never reads it.
4. **The political layer never reads the war or the ledger.** `computeEndingId` reads only flags + `coupRisk` (which uses meters plus `+6` Angola / `+2` Guiné / `+2` Moz collapse at ≤15–20 control or ≥85 guerrilla). No theatre control in `computeEndingId`, no reserves/debt, no casualties. Passive collapse (`Angola 8/100/4`, 134k civilian deaths) still arrives `democracia` with 16,927 unspent reserves on baseline.
5. **Non-theatre operations are largely decorative.** 10 of 14 operations have no theatre profile; only Marosca (coup risk +3 + seed) and Nó Górdio / Mar Verde seeds are read. `aldeamentos`, `sectorF` have no reader; `op_norte`, `op_comandos`, `op_guine_patrulhas`, `op_grifo` leave no flag; `op_africanizacao` gives a small permanent Exército drift. Refusing every op is dominant because most ops cost 70–280 and their effects are small or short-lived.
6. **PREC inherits currents, not the war or the ledger.** Same PREC choices produce the same PREC ending regardless of legacy collapse, debt or war; `democracia1976` is the default fallback (no positive democratic condition), so a passive defeat + moderate PREC clicks still produces “A República dos Cravos”.
7. **Consequences are binary or free, with no useful middle.** Baseline Angola at 25k default collapses to 8/100 even with historical-like ops; 44k+historical falls to 20–33/100 and debt; only an unpaid 50k+ or 909k army holds 98/4. There is no sustainable “modest army + funded counter-insurgency” path that survives and can also afford its bills.
8. **Hardline vs reformist is decided by scene picks + final click, not war/finance.** Hardline passive and hardline max-exhaust both get an epilogue (`junta` / `punho`), with debt arbitrarily switching one to the other; reformist max-exhaust still gets the best family.

---

## 3. Recommended tuning package (exact formulas / values)

The package is deliberately concentrated in: new shared `src/sim/legacy.ts`, `src/sim/engine.ts`, `src/content/era1961/endings.ts`, `src/content/era1974/endings.ts`, `src/content/era1961/operations.ts`, and cost data in `src/content/era1961/requests.ts`. It changes no scene/letter text (except request cost labels needing numeric sync).

### (a) Contingent ceiling, upkeep curve, and war-model recalibration

**Limits (engine.ts):**
- `MAX_CONTINGENTE_PER_TURN = 15` (was 30). Validation: multiple of 5, 0–15.
- `MAX_TROPAS_ANGOLA = 60` (cumulative ceiling on paid contingent). Validation rejects `orders.contingente > 0 && state.theatres.angola.tropas + orders.contingente > 60` with `O contingente em Angola não pode exceder 60 mil homens (actual: X mil).` A 0-contingent order remains legal when free scene events push the total above 60 (e.g. `t4_guerra: angolanos` adds +4 troops => 64 max observed); beyond-60 troops pay the top tier below.

**Progressive upkeep (`troopUpkeepCost`, replacing flat 12/k):**
```
first 25k  x 8  (= 200/q at 25k)
25–40k     x 10 (= 350/q at 40k)
40–60k     x 12 (= 590/q at 60k)
>60k       x 20 (`beyond` tier)
```
| Troops | Upkeep/q | vs 600 base | vs 720 with IT |
|---:|---:|---:|---:|
| 25k | 200 | 33% | 28% |
| 30k | 250 | 42% | 35% |
| 35k | 300 | 50% | 42% |
| 40k | 350 | 58% | 49% |
| 45k | 410 | 68% | 57% |
| 50k | 470 | 78% | 65% |
| 55k | 530 | 88% | 74% |
| 60k | 590 | 98% | 82% |

Rationale: 25–35k armies leave room for funded requests + historical ops; 45k is tight; 60k + all grants + all ops runs a real deficit (measured −5,965) while 60k alone can be sustained with IT tax and austerity. Progressive tiers make the last 20k the most expensive marginal troops.

**Angola war model recalibration (`resolveAngolaWar`, measured):**
- Growth: `(1.8 + (100 - controlo) * 0.024 + (100 - apoio) * 0.018 + (guerrilha < 55 ? 0.9 : 0)) * (1 + exter * 0.40) - (psicoActiva ? 0.8 : 0)` (was 2.3 / 0.05 / 0.035 / 1.0 / exter × 0.5).
- Attrition stays `effort * 0.2`.
- Control delta: `effort * 0.14 * control * (0.5 + 0.5 * (100 - controlo)/100) - guerrilha * 0.055 - (100 - apoio) * 0.023 + 0.06 + (ops.length > 0 ? 0.3 : 0)`, clamp ±7 (was 0.21 / 0.075 / 0.028 / 0.1).
- Support drag: `apoioDoc + (psico >= 30 ? 0.3 : 0) + (psicoActiva ? 0.8 : 0) - guerrilha * 0.022 - ...` (was 0.035).
- **Sustained-deficit arrears:** pass start-of-turn `flags.deficitQuarters` into `resolveAngolaWar` as `arrears = min(4, deficitQuarters)`; `effort = (effortBase + opsBonus) * (1 - 0.06 * arrears)` (max −24%). First negative quarter does not hurt the war; continued unpaid deficits do.
- **Guiné/Mozambique garrison linkage:** `guarnicao = clamp((ang.tropas - 10) / 35, 0, 1)` (0 at ≤10k, 1 at ≥45k). Guiné: guerrilla growth `- guarnicao * 0.5`, control drift `+ guarnicao * 0.25`; Moçambique: same `-0.5` guerrilla / `+0.25` control. Before this, contingent size had zero effect on Guiné/Moz. Measured: passive Guiné `77/58`, Moz `73/52`; all-grants 25k `81/51`, `76/47`; max 60k `96/36`, `89/38`. (Modest effect on purpose; optional harder knob is `-0.8/+0.4` if Guiné/Moz should depend more on army size.)
- Why recalibrate at all: with baseline constants, 25k default never survives regardless of funding; with these constants, funding requests (equipment/apoio) + 25k default yields Angola 66/59/68; 30k default + all grants → 93/31; 40k occupation + ops → 98/4, while cheap/refusing with 25k stays 8/100/14. Measured final Angola by plan (reform picks, moderate PREC):

| Profile (prototype) | Troops | Reserves | Angola c/g/a | Arrival | PREC/end |
|---|---:|---:|---|---|---|
| passive, all grants, no ops | 9 | 12,628 | 8/100/44 | abril | ordem-conservadora |
| 25k, advances-only mandate funding, no ops | 29 | 12,015 | 8/100/24 | abril | ordem-conservadora |
| 25k, all grants, no ops | 29 | 7,160 | 66/59/68 | democracia | democracia1976 |
| 35k default, mandate-funded requests, historical ops | 39 | 5,675 | 45/66/37 | democracia | democracia1976 |
| 40k occ, mandate-funded requests, historical ops | 39 | 5,435 | 87/35/53 | democracia | democracia1976 |
| 35k default, all grants, historical ops | 39 | 820 | 98/4/86 | democracia | democracia1976 |
| 40k occ, all grants, historical ops | 39 | 580 | 98/4/94 | democracia | democracia1976 |
| max-exhaust 60k, all grants, all ops (default/occ) | 59 | **−5,965 / −6,205** | 98/4/88–96 | abril | ordem-conservadora |

(Note: 25k with only education requests funded collapses in Angola — funding *is* the counter-insurgency budget; reform mandate alone is not a war plan.)

### (b) Negative-reserves consequences (no death spiral)

State fields (flags): `deficitQuarters` (number, consecutive negative-reserve quarters at end of turn), `criseTesouro` (active crisis), `criseFinanceiraHist` (crisis happened; never cleared).

In `resolveTurn` after computing `reservasAfter`:
```
deficitRun = reservasAfter < 0 ? prevDeficitRun + 1 : 0
flags.deficitQuarters = deficitRun
crisis set if (deficitRun >= 3 && reservasAfter < -1500) || reservasAfter < -4000
   -> flags.criseTesouro = true; flags.criseFinanceiraHist = true
crisis cleared if reservasAfter >= -1000 && deficitRun < 3 -> delete flags.criseTesouro
if reservasAfter < 0:
   over = min(8, 3.5 + |reservasAfter| / 3500 + min(1, deficitRun * 0.2))
   meters.economia  -= over
   meters.autoridade -= over * 0.3
   warning text includes "N.º trimestre consecutivo"
if crisis became active this turn: add one-time crisis warning (salários em atraso, credores, quartéis)
```
No direct `meters.exercito` subtraction in the deficit block (prototype tested it and it caused a death spiral to risk 100; removed).
- `coupRisk` terms: `+ warCollapseScore * 20`; `+ min(6, 1.5 * deficitQuarters)` if > 0; `+ 2` if `criseTesouro` or `criseFinanceiraHist`.
- `legacy.ts`: `isBankrupt(state) = reservas < -4000 || criseTesouro === true`. `debtSeverity = clamp(-reservas / 8000 + (criseTesouro ? 0.35 : criseFinanceiraHist ? 0.15 : 0), 0, 1)`.
- Recovery is always possible for sustainable armies because max upkeep (590 at 60k) < max income (720 with IT), and the player can refuse/partial requests and pause ops; getting reserves ≥ −1000 with a non-negative quarter resets the streak and clears the crisis (history remains for PREC legacy only). Sustained mild debt costs meters/risk but is not “bankrupt”; deep debt (< −4000) or repeated deep deficit is.

Measured effects:
- Modest/smart profiles: 0 negative turns; 35–40k + historical ops + all grants can have 1–5 isolated negative turns and still arrive `democracia` (not consecutive / not deep, no crisis).
- All-grants 60k + all ops: 22 negative quarters, 23 consecutive, crisis, reserves −5,965, bankruptcy blocks `democracia`/`acordo`/`punho`; legacy arrives `abril`.
- Random 300: negative reserves in 228/300 runs (was 300/300), 3,472 negative turns (was 8,829), avg per-run max risk 53.2 (was 53.3).

### (c) Request cost/weight adjustment

- **Scale every non-zero legacy request option cost by ×1.5, rounded to nearest 5** (105 cost fields changed). Total first/max cost 3,515 → **5,315**; cheapest stays 0 per request (refusal remains a legitimate, but politically costly, choice).
  - t0 max: 505 → **760** (127% of a 600 quarter; payable from 2,600 start reserves).
  - Other turns: max 135–285 (≈27–48% of quarterly income); total 5,315 = **30% of base income / 27% of income with IT tax** (was 19.5% / 17.9%).
  - Note: the prototype only patched `cost:` numbers. **Implementation must also update labels/summaries** mentioning amounts (e.g. “Conceder os 150 milhares” → 225; “35 milhares” → 55) and any text/tests with totals. A ×2 scale was tested and rejected as default: random-play junta rose from 57/300 to 89/300 and `democracia1976` fell to 4/300; ×1.5 keeps all seven endings evenly spread.
- Weight linkage:
  - Keep `reformRequestScore` as the 9 funded education flags (`*_sim` flags are only set by full-grant `sim` options; partial does not count) and keep the `reformRequestScore >= 2` gate for `democracia`. With ×1.5, funding the 9 education requests costs ~585 (full set) or ~120–190 for 2–3 cheapest education requests — a real but affordable commitment; refusing everything still saves 5,315 and loses the mandate.
  - Request *effects* on Angola equipment/apoio/control now matter in the recalibrated war model (all grants vs cheapest with 25k default: Angola 66/59/68 vs 8/100/14); no extra frozen request-to-coup-risk term is needed.
  - Optional (not prototyped): a `requestFulfilment` ratio in PREC currents (+republicanos when many requests were fully/partially funded and affordability honoured) — skip for v1 to avoid double counting.

### (d) Linking operation flags/outcomes to arrivals/endings and PREC

New durable flags (engine sets `op.flag` for non-theatre ops; profile ops keep their own outcome flags):
- `operations.ts`: `op_norte` → `norteReocupado`; `op_comandos` → `comandosFeitos`; `op_guine_patrulhas` → `guinePatrulhas`; `op_grifo` → `grifoFeito`.
- `engine.ts`: when `op_sanzalas` launches set `flags.opSanzalasFeita = true` (existing `psicoSanzalas` is deleted on expiry, so it is not durable). Existing durable flags already set: `aldeamentos`, `africanizacao`, `sectorF`, `opFronteiraFeita`, `maroscaFeita`, `maroscaExposta`.

New helpers in `src/sim/legacy.ts`:
```
counterInsurgencyCredit = min(4, aldeamentos + africanizacao + guinePatrulhas + sectorF + opSanzalasFeita)
coercionRecord          = min(3, (maroscaFeita || maroscaExposta) + comandosFeitos + marVerdeExposto)
theatreLoss(t)          = 0.6 * clamp((25 - t.controlo)/25, 0, 1) + 0.4 * clamp((t.guerrilha - 70)/30, 0, 1)
warCollapseScore        = 0.5*theatreLoss(angola) + 0.25*theatreLoss(guine) + 0.25*theatreLoss(mocambique)
isTheatreLost(t)        = t.controlo <= 15
frontsLost              = count of lost theatres
isMilitaryCollapsed     = isTheatreLost(angola) || frontsLost >= 2 || warCollapseScore >= 0.5
```
- `reformScore` gains `+ counterInsurgencyCredit(state)` (max +4) — hearts-and-minds ops (aldeamentos, africanização, naval patrols, Sector F, psychological campaign) build the reform record; they also add legitimacy/currents in PREC (below).
- `coercionRecord` does not enter `hardScore` directly; it penalises PREC currents/legitimacy (below) and exposes secret repressions.
- `computeEndingId` (1961–74 arrival):
```
collapse = isMilitaryCollapsed(state); bankrupt = isBankrupt(state)
hasReformMandate = reform >= 16 && reformRequestScore >= 2
finalResistir: junta if risk >= 55 || hard < 6 || collapse || bankrupt; else punho
finalEleicoes: junta if risk >= 60;
               democracia if hasReformMandate && !collapse && !bankrupt; else abril
finalAcordo:   acordo if canNegotiate && !collapse && !bankrupt; else abril
finalEntrega:  abril
default:       risk >= 60 -> junta; collapse || bankrupt -> abril;
               hasReformMandate -> democracia; else abril
```
Measured prototype outcomes:
- Passive collapse + all grants + reform picks: arrival **abril** (not democracia) → PREC moderate → **ordem-conservadora**.
- 25k + all grants (or 35–40k + funded requests + historical ops): arrival **democracia** → moderate PREC → **democracia1976**.
- Max-exhaust 60k + all grants + all ops, reform picks: arrival **abril**, PREC moderate → **ordem-conservadora** (blocked from democracy by crisis + legitimacy).
- Hardline viable (35k occupation, HARDLINE picks + first answers): arrival epilogue **punho** (Angola 76/53, reserves 3,761, risk 34, hard 23).
- Hardline underfunded/25k occupation + cheapest: Angola 8/100, risk 56, **junta**.
- Hardline 9k passive + grants: **junta** (collapsed); hardline 40k occupation mandate-only: Angola 8/100 (no war funding) → **junta**.
- Reward for ops: `ci` 0–4 raises reform/legitimacy; coercion (Marosca, comandos, exposed Mar Verde) lowers republicanos, raises conservadores/comunistas and lowers católicos (−2).

### (e) PREC inheritance: war, debt, treasury, control

At `convertToPrec` (turn 29→30), compute:
```
w = warCollapseScore(state)                      // 0..1
d = debtSeverity(state)                          // 0..1
collapsed = isMilitaryCollapsed(state); bankrupt = isBankrupt(state)
healthy = reservas >= 1500 && !bankrupt
ci = counterInsurgencyCredit(state); coercion = coercionRecord(state)
reformReq = reformRequestScore(state)
legitimidade = clamp(round(
   50 + min(18, 3*reformReq) + min(12, 4*ci)
   - 30*w - (collapsed ? 20 : 0) - 28*d - (bankrupt ? 10 : 0)
   + (healthy ? 8 : 0)
), 0, 100)
```
Converted currents (starting from existing mapping base + arrival bonus):
```
monarquicos   = base + 6*w + 4*d
catolicos     = base + (ci >= 2 ? 2 : 0) - 2*coercion
republicanos  = base + 2*min(4, reformReq) + 2*ci - 26*w - 16*d
                + (healthy ? 4 : 0) - (collapsed ? 8 : 0) - 2*coercion
comunistas    = base + 10*w + 8*d + (collapsed ? 4 : 0) + 2*coercion
conservadores = base + 14*w + 12*d + (collapsed ? 6 : 0) + 3*coercion + (bankrupt ? 4 : 0)
retornados    = base + 6*w + 4*d
```
Stored flags (used by PREC ending and report): `precLegadoGuerra = round(100*w)`, `precLegadoDivida = round(100*d)`, `precLegitimidade`, `precGuerraPerdida` (if collapsed), `precCriseFinanceira` (if bankrupt or `criseTesouro`), `precTesouroSaudavel` (if healthy). Theatres stay frozen/inactive and Treasury stays hidden in PREC as in `2f2e90f`; no PREC income/upkeep is added. Debt/treasury act through currents, legitimacy and the PREC crisis/perdida flags.

Measured inheritance examples (same reform scenes; PREC moderate choices):

| Legacy plan | Legitimacy | War lost | Financial crisis | PREC start currents (mon/cat/rep/com/con/ret) | PREC ending (moderate) |
|---|---:|---|---|---|---|
| passive collapse, all grants | 48 | true | no | 41/62/63/61/56/56 | ordem-conservadora (was democracia1976) |
| 25k, mandate-only requests collapses | 44 | true | no | 43/62/61/61/53/50 | ordem-conservadora (was democracia1976) |
| 25k + all grants | 80 | no | no | 26/62/87/51/46/53 | democracia1976 |
| 40k occ + hist ops + mandate-funded | 88 | no | no | 26/64/94/48/41/47 | democracia1976 |
| max-exhaust 60k all grants/ops | 42 | no | **true** | 41/60/65/64/67/57 | ordem-conservadora (was democracia1976) |

All five PREC scenario profiles from a healthy legacy (40k historical ops + funded mandate) still produce the five different PREC endings (`democracia1976`, `presidencialismo-spinolista`, `ordem-conservadora`, `republica-popular`, `guerra-civil`) for each of the three arrivals `abril`, `acordo`, `democracia` (measured with Part II flag-conflict resolution + updated QA scenario answers).

### (f) PREC ending logic: positive democracy, no passive fallback, all 7 endings

Build on top of Part II in-progress fixes (`applyFlagsResolvingPrecConflicts`, `precTutelaMilitar -> presidencialismo-spinolista`). Keep steps 1–4 (civil war, conservative order, strongman/coronation/tutela, people's republic) precedence with `precNoveVitoria`/`precNoveNegociado`/`precConstituicaoCompromisso` booleans captured before early returns (avoid TS narrowing `!== true` errors).

Step 5 — positive democratic path:
```
legitimidade = typeof flags.precLegitimidade === 'number' ? flags.precLegitimidade : 100  // default 100 for synthetic/legacy saves
positiveDemocracy =
  (precNoveVitoria || precNoveNegociado) &&
  precEleicoes1976 === true &&
  (precConstituicaoCompromisso === true || (!precConstituicaoRevolucionaria && !precConstituicaoConservadora)) &&
  precGuerraPerdida !== true &&
  precCriseFinanceira !== true &&
  legitimidade >= 55
if (positiveDemocracy) return 'democracia1976'
```
Step 6 — fallback when no family matched (never automatic democracy):
```
if (conservadores >= 50 || (catolicos >= 65 && conservadores >= 45)) return 'ordem-conservadora'
if (comunistas >= 50) return 'republica-popular'
return 'presidencialismo-spinolista'
```
This keeps `{ precNoveVitoria, precEleicoesAdiadas, precEleicoes1976, precConstituicaoCompromisso }` → `democracia1976` (passes positive gate; election-postponement popular rule requires `!noke && !eleicoes1976 && !compromisso`), but `precState(34)` with no flags no longer defaults to democracy (returns fallback by currents; existing test expectation must change).

**Measured prototype distribution (300 random runs, with Part II flag-conflict resolution copied into snapshot and QA random contingent capped 0–15):**
- Endings: `presidencialismo-spinolista 67, ordem-conservadora 60, junta 57, guerra-civil 42, punho 35, republica-popular 32, democracia1976 7`. All 7 reachable; largest single family 22.3%; `junta+punho` 30.7% (was 26.0%).
- Arrivals: `abril 128, junta 57, democracia 47, punho 35, acordo 33` (was 104/37/60/41/58).
- PREC runs 208; endings `presidencialismo 67, ordem 60, guerra-civil 42, popular 32, democracia1976 7`.
- Turn-34 override still 133/208 (63.9%) — H2 last-period dominance is not solved by this H1 package.
- Scripted profiles: `legacy:punho` punho (35k occ, funded); `legacy:junta-via-hard<6` junta (hard 4, risk 38); `legacy:junta-via-risk>=55` junta (risk 68); arrival × PREC 5×3 matrix all reachable; `arrival:democracia` → `democracia1976` via funded mandate + 40k + hist ops (reserves 4,042, 0 neg turns, risk 30).
- Prototype `tsc --noEmit` clean. `vitest` 70/77 pass; 7 expected failures from old constants/fixtures (4 distinct causes: `balance.test.ts` random orders use contingent 0–30; `prec.test.ts` expects legacy currents 46/44/etc. and `computePrecEndingId(base) === 'democracia1976'`; `sim.test.ts` reform orders give contingent >15 and deficit test uses 30; those fixtures need updating).

**Before/after random 300 summary:**

| Metric | Baseline `2f2e90f` | Prototype package (+ Part II conflict resolution) |
|---|---|---|
| ordem-conservadora | 110 | 60 |
| presidencialismo-spinolista | 62 | 67 |
| punho | 41 | 35 |
| junta | 37 | 57 |
| republica-popular | 26 | 32 |
| guerra-civil | 21 | 42 |
| democracia1976 | 3 (all fallback) | 7 (all positive-gate) |
| arrivals abril / acordo / democracia / punho / junta | 104 / 58 / 60 / 41 / 37 | 128 / 33 / 47 / 35 / 57 |
| negative-reserve runs / turns | 300 / 8,829 | 228 / 3,472 |
| avg per-run max risk | 53.3 | 53.2 |
| Angola at 25k + grants | 8/100/12 | 66/59/68 |
| Angola at passive | 8/100/4 | 8/100/44 |
| max-exhaust reserves | −180,285 (909k troops) | −5,965 (59k troops, crisis, no democracy) |
| 25k + grants arrival/end | democracia / democracia1976 | democracia / democracia1976 |
| passive + grants arrival/end | abril / democracia1976 (arrived abril after 2f2e90f mandate gate; PREC moderate still gave democracy) | abril / ordem-conservadora |

---

## 4. Risks, interactions with Part II, and tests to add

### 4.1 Interactions with Part II fixes in progress (dirty tree)

1. **PREC flag conflict resolution (`src/content/era1974/flags.ts`).** The prototype copied this file (`applyFlagsResolvingPrecConflicts` — last flag write wins per conflict group) because without it random PREC duplicate decisions produce contradictory flags and no random run reaches `democracia1976`. With it:
   - Final-period duplicate decisions make the request answer win over the scene choice (requests apply in `resolveTurn` after scene `chooseOption`). QA scenario `prec-ordem-conservadora` must set **both** `p34_constituicao: 'constituicao_revisao'` and `req_prec_constituicao: 'revisao'`; otherwise the moderate request answer `compromisso` clears the revision flag and the probe returns `democracia1976`. In the prototype this was fixed in `profiles.ts` only.
   - The existing `prec-analysis.ts` "probe conservative revision after 25 Nov" now prints `democracia1976` because of this override, not because ending logic ignores revision. If Part II removes duplicated request decisions instead of last-wins, re-run the all-five-endings matrix and the probe expectations.
   - `prec-analysis.ts` trigger classifier is stale relative to new precedence and positiveDemocracy/fallback; update it when Part II lands.
2. **`precTutelaMilitar` mapping.** Included in the prototype (from dirty tree). Without it, tutela falls through to fallback (now `presidencialismo-spinolista`/ordem/popular rather than `democracia1976`, which at least removes the old contradiction).
3. **Exposure roll (T5) and Tridente funding scoring (T8 in progress).** `coercionRecord` reads `marVerdeExposto`, so with a seeded exposure roll (risk 39 hidden plan can now be exposed sometimes) coercion legacy becomes seed-dependent (deterministic per run). That is intended. Funding score changes (`colonos -14`, `requisicao -18`) do not conflict with this package; they make free Tridente funding less dominant, complementing (not replacing) the request/army budget. `marVerde` text/flags fixes (T1) change what `marVerdeFeito/Exposto/Excepcional/Falhou` strings say but the flags stay; `maroscaFeita`/`maroscaExposta` unchanged.
4. **Other Part II items (T4 plan panel validation, T6 debounce, T7 save validation, T9–T13)** are orthogonal; no formula conflicts. Item T3 (PREC hidden costs) is already resolved in `2f2e90f`; this package keeps PREC costs at 0 and Treasury hidden, and makes PREC inherit the legacy ledger instead.
5. **H2 last-period dominance remains.** 63.9% of prototype random PREC runs still flip in the final period; do not treat this H1 package as an H2 fix. If Part II changes which flag wins, PREC ending distribution will shift again.

### 4.2 Design risks / uncertainty

- **Random play is not reasonable play.** Random `playthrough.ts` arrives `junta` in 57/300 and `abril` in 128/300 because random orders over-spend (60k army + random ops) and random final clicks rarely align all three PREC democratic levers (measured `demFlags` only 15/208). Scripted profiles show all paths reachable; still consider raising the fallback/legitimacy threshold review if QA wants more mid-distribution `acordo`/`democracia` arrivals.
- **Hardline viability depends on doctrine + funding.** With default 50/30/20 doctrine, hardline scene picks at 35k + all grants end `junta` because Angola collapses (12/100) in the prototype; `punho` is reached with occupation/exército doctrine + 35k + funded requests (ANG 76/53, risk 34). This is a legible design lesson (hardliners must also fund the war and pick a coherent doctrine), but the Writing/QA scripted profile `legacy:punho` must use that plan. If `punho` should be reachable without occupation doctrine, raise `C` from 0.14 to ~0.155 or lower `Dg` slightly and re-run the grid.
- **Prototype cost labels not updated.** UI would currently show “Conceder os 150 milhares” while charging 225. Must sync all `summary`/option labels (and EN translations if amounts are in translated strings) or introduce a shared cost-label helper; add a test that every option label’s stated amount equals `cost` where a number is present (or at least spot-check funded requests).
- **`alt_causa_do_rei` dropped to 0/300 random fires** in the prototype (baseline 8/300): the recalibrated debt hits leave random `autoridade` higher (avg 69 vs 34 baseline, because fewer negative-run hits) and monarchist trigger needs `monarquicos >= 52 && autoridade < 50`. Coverage dropped to 90/91 scenes and 270/274 choices (missing `alt_causa_do_rei` ×3 and `prec_restauracao:restauracao`) and `prec_restauracao` fires fell 89→4 (monarchists/conservatives less inflated). Either accept and cover via targeted scripted runs (`coverage.ts` already injects states) or revisit the trigger/drift (`monarquicos` drift from `autoridade < 50`) after H1 lands. Do not let the random coverage assertion fail silently.
- **Free scene troops exceed the 60k cap** (`t4_guerra: angolanos` +4, `metropole` +7? measured 64). Validation permits 0-contingent orders above cap and charges the >60 tier (20/k); UI max selector must clamp to `max(0, 60 - tropas)` in 5k steps. Alternative cleaner rule: clamp event troop gains into the 60k cap (`Math.min(60, ...)`) if you want a hard 60k ceiling; then tests assert max 60.
- **Crisis recovery semantics.** Prototype clears `criseTesouro` at reserves ≥ −1000 with <3 deficit quarters. If you prefer crises to persist until reserves ≥ 0, random `junta` share rises further; keep the “history” flag for PREC legacy only.
- **Guiné/Mozambique remain mostly drift-driven** (control 60–90, guerrilla 35–66) — garrison coefficients are deliberately light. If the design wants contingent size to visibly matter there, raise coefficients and retest; the three front cards should show their own trajectories.
- **Baseline `balance.test.ts` random orders** use 0–30 contingent; update product tests and QA harness or they throw validation errors.

### 4.3 Tests to add / update

Unit tests (Vitest):
1. `legacy.test.ts` (new): `theatreLoss` boundaries (25/0, 70/100), `warCollapseScore` weights, `isMilitaryCollapsed` (Angola ≤15, two fronts, W≥0.5), `debtSeverity` depth/crisis/history, `isBankrupt` thresholds and recovery, `legacyLegitimacy` for healthy/passive/bankrupt examples, `counterInsurgencyCredit`/`coercionRecord` flag counting and caps.
2. `sim.test.ts` additions/updates:
   - `troopUpkeepCost`: 0, 25→200, 40→350, 60→590, 64→670? (590+4×20=670); monotonic and non-decreasing marginal rate.
   - `validateOrders`: rejects contingent >15, non-multiple of 5, and `tropas + contingent > 60` when contingent >0; allows 0 when state tropas >60; cap reached via 15×4 steps from 5.
   - consecutive deficit: negative for 1 quarter → no crisis, `deficitQuarters=1`, risk penalty; 3 consecutive quarters below −1500 → `criseTesouro` + warning; clearing at ≥−1000 resets flag; ≥−4000 always crisis; `isBankrupt` true/false lifecycle; arrears war effort multiplier max −24% (test via `resolveAngolaWar` with `arrears` 0 vs 4).
   - `resolveTurn`/`computeEndingId` matrix: passive collapse + (reform picks, funded requests) + `finalEleicoes` → `abril` (not `democracia`); same with healthy 40k → `democracia`; finalAcordo with collapse → `abril`; finalResistir hardline healthy → `punho`, collapsed/bankrupt/risk≥55 → `junta`; `hasReformMandate` still requires `reformRequestScore >= 2`.
   - request cost totals: assert legacy first/priciest total equals 5,315 (after label sync) and PREC costs 0; every funded option label amount matches its cost (new guard).
3. `prec.test.ts` updates/additions:
   - `computePrecEndingId` fallback no longer `democracia1976`; positive gate required: assert each of missing noke/negociado, missing elections, missing compromise, `precGuerraPerdida`, `precCriseFinanceira`, `legitimidade < 55` blocks democracy; assert `legitimidade` default 100 when flag absent; synthetic case table update; `tutela` → presidencialismo.
   - `convertToPrec` inheritance: passive collapse state → `precLegadoGuerra`, `precGuerraPerdida`, republicanos lowered/conservadores & comunistas raised, legitimacy < 55; max-exhaust (reserves < −4000, crisis) → `precLegadoDivida`, `precCriseFinanceira`, legitimacy < 55; healthy reform state lacking flags → `precTesouroSaudavel`, legitimacy ≥ 55; update existing "carries the 1961–74 record" fixture expected currents (measured April fixture now 50 republicanos not 46; better assert inequalities and stored flags).
   - full moderate run with healthy legacy → `democracia1976`; same moderate run with passive collapsed legacy → not `democracia1976` (ordem-conservadora/presidencialismo); all 7 endings reachable (existing reach-endings QA plus a unit assertion over scripted profiles or table).
4. `operations.test.ts`: new flags set (`norteReocupado`, `comandosFeitos`, `guinePatrulhas`, `grifoFeito`, `opSanzalasFeita`), CI/coercion effects on reform/legitimacy, `marVerdeExposto` coercion; `op_africanizacao`/`aldeamentos` still behave.
5. Update `tests/balance.test.ts` randomOrders to contingent `min(random 0..3 × 5, floor((60 - tropas)/5)*5)`; assert all runs reach epilogue and at least 4 distinct endings (with Part II conflict resolution expect all 7 in 300, but keep check robust until QA confirms); update `sim.test.ts` `ordersByTurn` / deficit test contingent values (≤15/cap) and reform-ending test to include funded education request flags if needed.
6. i18n: new engine warning strings are PT narrative (like existing warnings) — check `tests/i18n.test.ts` parity only counts dictionary keys; if new i18n keys are added for WarRoom cap hint/validation, add PT/EN parity. Request label cost updates apply to EN translations too if amounts are hardcoded in `en.ts`.

QA harness updates (`scripts/qa/`):
- `playthrough.ts` + `prec-analysis.ts`: random contingent 0–15 in 5k steps capped by 60 (done in prototype); keep invariant checks; add assertions/reporting for crisis counts and positive-gate democracy counts.
- `trajectory.ts`: drain `while (s.phase === 'theatre') s = nextTheatreCue(s)` after `afterReport` (so profiles C–F show real endings) and add a “modest 25k + all grants” and “max-exhaust legal 60k” profile.
- `strategy-grid.ts`: replace `max-exhaust` with legal cap-aware contingent (15/turn until 60); optionally add `steady-35` plan; keep before/after notes that baseline max-exhaust was 30/turn.
- `profiles.ts`: `arrivalProfile` must fund at least 2 education requests (`REFORM_MANDATE_ANSWERS`) and use a viable war plan (measured: 15k t0 + 5k t1–t4, historical ops; 0 neg turns, reserves 4,042, democracia1976); `legacy:punho` needs funded requests + 35k occupation doctrine (prototype values); `prec-ordem-conservadora` scenario must align `req_prec_constituicao: 'revisao'` with the scene pick under Part II last-wins.
- `prec-analysis.ts`: update trigger classifier to new precedence/fallback; report legitimacy/currents inheritance and last-period flips separately.
- `coverage.ts`: verify new operation flags and ensure `alt_causa_do_rei` is still naturally covered (targeted state) if random seeds stop hitting it.
- Engine-only checks (no full Playwright proof in this task): consider a small `tests/balance-h1.test.ts` scripted profile test (or node QA probe) asserting the before/after profile table (passive collapse ≠ democracia1976; modest+grants = democracia1976; max-exhaust = abril/ordem-conservadora; hardline viable = punho; hardline/funding collapse = junta).

---

## 5. Implementation checklist (ordered)

1. **`src/sim/legacy.ts` (new)** — pure helpers (no imports from content modules to avoid cycles with `era1961/endings.ts` ↔ `era1974/endings.ts`):
   - constants `WAR_LOSS_CONTROL_FLOOR=25`, `WAR_LOSS_GUERRILLA_CEIL=70`, `THEATRE_LOST_CONTROL=15`, `BANKRUPT_RESERVES=-4000`;
   - `reformRequestScore` (move list from `era1961/endings.ts`, re-export there for compatibility), `counterInsurgencyCredit`, `coercionRecord`, `theatreLoss`, `isTheatreLost`, `warCollapseScore`, `frontsLost`, `isMilitaryCollapsed`, `deficitQuarters`, `isBankrupt`, `debtSeverity`, `legacyLegitimacy`.
2. **`src/content/era1961/operations.ts`** — add durable `flag` fields to `op_norte`, `op_comandos`, `op_guine_patrulhas`, `op_grifo`; keep existing flags on `op_sanzalas`, `op_fronteira`, `op_aldeamentos`, `op_africanizacao`, `op_tete`, `op_marosca` (theatre ops remain profile-driven).
3. **`src/sim/engine.ts`**:
   - constants `MAX_CONTINGENTE_PER_TURN=15`, `MAX_TROPAS_ANGOLA=60`; tiered `troopUpkeepCost` (8/10/12/20 thresholds 25/40/60); update `validateOrders` message/bounds and cap check (allow 0 contingent when event troops exceed 60); remove or keep `TROOP_UPKEEP` export unused.
   - `resolveTurn`: set `flags.opSanzalasFeita` on op_sanzalas; pass `arrears: startDeficit` into `resolveAngolaWar`; update `resolveAngolaWar` growth/control/support constants and arrears effort scale; add garrison terms to Guiné/Moz; deficit block with `deficitQuarters`/`criseTesouro`/`criseFinanceiraHist` lifecycle, crisis warning, no Exército subtraction; keep existing warning formatting consistent.
   - `convertToPrec`: apply collapse/debt/healthy/CI/coercion/reform currents and store `precLegadoGuerra`, `precLegadoDivida`, `precLegitimidade`, `precGuerraPerdida`, `precCriseFinanceira`, `precTesouroSaudavel`.
   - `applyEffect`: ensure PREC flag-conflict resolution from Part II is present (it is in dirty tree; coordinate merge before/with this change) so PREC flags are consistent.
4. **`src/content/era1961/endings.ts`** — import helpers from `../../sim/legacy` (and re-export `reformRequestScore`); `coupRisk` new war/deficit terms; `reformScore` += CI credit; `computeEndingId` collapse/bankruptcy gates as in 3(d).
5. **`src/content/era1974/endings.ts`** — capture `negociado`, `constRev`, `constCons` booleans before early returns; map `precTutelaMilitar` → presidencialismo (align with Part II); add positiveDemocracy gate with `precLegitimidade >= 55`, `precGuerraPerdida`, `precCriseFinanceira`; replace default fallback with currents-based fallback (ordem → popular → presidencialismo). Do not alter step 1–4 ordering except the dirty-tree fixes already planned.
6. **`src/content/era1961/requests.ts` (+ EN labels if applicable)** — scale all non-zero option `cost` by ×1.5 rounded to nearest 5 (105 values; total 5,315) and update every `summary`/label/summary text amount to match (e.g. 150→225, 75→115, 120→180, 60→90, 70→105, 35→55, 45→65, 55→85, 90→135, 100→150, 110→165, 80→120, 40→60, 25→40, 30→45, 95→145, 50→75, 160? etc. — prefer a one-off script that reads old values and rewrites both cost and number tokens, then review diff; add a consistency test). PREC requests stay 0.
7. **UI (`src/ui/WarRoom.tsx`)** — replace hardcoded `MAX_CONTINGENTE = 30` with imported `MAX_CONTINGENTE_PER_TURN`; compute dynamic ceiling `min(MAX_CONTINGENTE_PER_TURN, max(0, MAX_TROPAS_ANGOLA - state.theatres.angola.tropas))` for slider/buttons; disabled states and validation message; forecast already uses `troopUpkeepCost`/`estimateReservesAfter`, verify budget lines show tiered upkeep and warning when reserves projected negative; localise any new strings PT/EN.
8. **Tests** — update `tests/sim.test.ts` (orders/fixtures/src costs, finalEleicoes/deficit flows), `tests/prec.test.ts` (inheritance currents/flags, fallback expectation, positive gate, full moderate run with healthy legacy), `tests/balance.test.ts` (random contingent cap), add new `tests/legacy.test.ts` / `operations` / request-label guard as in 4.3; run `npx vitest run` until green.
9. **QA harness (`scripts/qa/`)** — update `playthrough.ts`, `prec-analysis.ts`, `trajectory.ts`, `strategy-grid.ts`, `profiles.ts`, `prec-analysis` trigger classifier; update expected baseline numbers in `probe-metrics.ts`/`coverage.ts` if they assert old cost totals; re-run all engine harnesses and record the new numbers (replace the "prototype" table with verified baseline numbers in docs/QA report).
10. **Docs & proof (after product tests pass)** — update `plan/CONTEXT.md` / `README.md` if they state old balance numbers; update proof scripted run requests/war plan if its natural path relied on cheapest requests + 25k (under the package it will collapse to `abril`/ordem instead of `democracia1976`; either intentionally accept or update proof's request answers/army to a funded, viable plan, keeping 0 console errors/overflow). No full Playwright proof was run for this proposal (per brief).

### Suggested order of landing
`legacy.ts` → `operations.ts` flags → `engine.ts` (caps/upkeep/war/deficit/convertToPrec) → `endings.ts` (1961 + 1974) → `requests.ts` costs+labels → `WarRoom.tsx` cap UI → tests → QA scripts → docs/proof.

Uncertainty summary: distribution shifts are measured in a prototype that already includes Part II PREC flag-conflict resolution and a particular QA random-orders fix; expect modest shifts if Part II resolves duplicate decisions differently (removing request levers rather than last-wins). The war-model constants were calibrated against the scripted harness profiles and a standalone equilibrium scan; further playtest tuning of `C` (control coefficient 0.14), `Dg`/`Da` drags, and the garrison coefficients is the most likely follow-up if `punho`/hardline or Guiné/Moz trajectories feel too brittle.
