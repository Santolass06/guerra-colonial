# Core-closure cycle 7 — reproducible balance and local performance smoke

**Date:** 2026-12-23

**Branch:** `core-closure-prototype`

**Baseline:** `40521a6413feb420d7b4ea9fa34472615a878265` (cycle-6 generated-copy hygiene checkpoint).

**Checkpoint:** `4311805c19d970c1c92f48500286ba60aedccd1d`. Final clean-head evidence is in §6 and supersedes the timing/provenance values in §§1–3; code and balance payload are unchanged.

**State:** QA runners, tests, generated evidence and documentation only. `git diff --name-only HEAD -- src public index.html vite.config.ts scripts/proof.mjs scripts/proof-capture.mjs` is empty. **No push. No fiscal-tuning, target-hardware, external-rights or CC-1/core-closure sign-off is claimed.**

## 1. Pre-checkpoint evidence gate

The pre-checkpoint remediated candidate ran:

```bash
npm run check && npm run balance:check && npm run performance:smoke
```

Exit **0** at `2026-12-23T17:12:54.024Z` (performance artifact timestamp).

| Item | Evidence |
|---|---|
| Static/tests | Typecheck passed, including the changed QA TypeScript files named in `tsconfig.json`; ESLint **0 warnings**, including `.mjs` tests; **59 suites / 568 tests** |
| Build | Production build passed; existing large-chunk advisory only |
| Accessibility | **0 failures / 11 checks** |
| Visual rights | **32 PASS / 0 FAIL**; revision 5 and its open rights items unchanged |
| Balance | Fresh **300 runs + guided** matched committed JSON and Markdown exactly |
| Performance | **3 cold starts + 6 action responses**, all below budget; **0 console/page errors** |
| Served-file binding | Independent Node validation recomputed **83/83 file sizes and SHA-256 values**, the complete manifest and `index.html` coverage |
| Product/proof scope | No product, content, UI or proof-script diff; the cycle-6 full proof was not rerun and no proof PNG changed |
| Cleanup | No listener on 4173/4174/4194; isolated performance telemetry log absent because production emitted no rows |
| CEO telemetry | Unchanged at **1,881 rows / 819,263 bytes**, mtime `2026-12-23T07:13:35.395Z` |

`npm run proof` was not required for this QA-only delta under the repository evidence rule. The latest full E2E artifact remains cycle 6: **360 capture events / 82 scenes / 35 turns / 1 natural alternative / 0 errors / 0 overflow**. This cycle does not claim a fresh E2E run.

## 2. Reproducible balance artifact

### Shared runners

- `scripts/qa/random-playthrough.ts` is the side-effect-free home of `runRandom`, `RunResult` and `ordersForSeed`. It records orders, minimum reserves, negative-reserve turns, treasury-crisis turns and `isBankrupt` turns after theatre-queue drainage. The unused `arrivedPrec` field was removed.
- `scripts/qa/playthrough.ts` remains the stdout coverage CLI and imports that shared runner. `prec-analysis.ts` and `gc-part3-prec.ts` import the side-effect-free module directly, removing accidental CLI execution on import.
- `random-orders.ts` exports `isBudgetConsciousSeed`, used by both order generation and report cohorts. The sampler remains unchanged: seeds divisible by 7 are free-spending; the others are budget-conscious.
- `engine-runner.ts` accepts `Profile.guided`, using `GUIDED_SCENE_CHOICES` and `guidedOrdersFor` in the existing profile driver. Both runners label financial samples with the resolved turn `t`. A direct probe and the artifact complete **35 turns / 81 scenes / 0 alternative events / `democracia1976`**.
- `tests/balance.test.ts` uses the same runner and seed helper as the artifact, derived report-length constants and a scene-loop guard instead of maintaining duplicate logic.

### Generator and guard

`scripts/qa/balance-report.ts` provides:

- `npm run balance:report`: runs seeds 1–300 plus guided mode and atomically writes `research/qa/2026-12-23-balance.json` and `.md`.
- `npm run balance:check`: recalculates the same payload and requires exact equality with both committed renderings; gate failures or drift exit nonzero.
- Pure payload/build/gate/render/drift functions. `tsconfig.json` explicitly includes the report, stdout CLI, two direct importers and profiles module, closing the review's automated-coverage finding.

The gate now rejects unknown ending keys, invalid counts, ending totals different from the run count, missing/out-of-band families, invariant failures, absent overall or free-spending negative paths, empty cohorts, too few runs and every guided mismatch. Every known alt ID is present in the payload, including zero-count IDs.

The normal Vitest balance test recalculates all 300 runs and compares both artifacts. Mutations cover too few runs, missing and unknown families, wrong ending total, nonzero out-of-band share, invariant failure, wrong guided ending/turn count/validity/alt events, overall and free-spending-only negative-path loss, empty cohort, and JSON/Markdown drift.

### Current payload

| Family | Runs | Share |
|---|---:|---:|
| `punho` | 50 | 16.7% |
| `junta` | 18 | 6.0% |
| `democracia1976` | 21 | 7.0% |
| `republica-popular` | 63 | 21.0% |
| `ordem-conservadora` | 59 | 19.7% |
| `guerra-civil` | 37 | 12.3% |
| `presidencialismo-spinolista` | 52 | 17.3% |

All seven families are present and inside the existing 5–35% engineering band. **Invariant-failing runs: 0; recorded invariant errors: 0.** Ending counts sum to 300 and contain no unknown keys.

| Cohort | Runs | Negative-reserve runs | Negative turns | Treasury-crisis runs | Bankrupt runs | Minimum reserves |
|---|---:|---:|---:|---:|---:|---:|
| All | 300 | 22 (7.3%) | 270 | 5 | 5 | -3,986.7 |
| Budget-conscious | 258 | 3 (1.2%) | 42 | 0 | 0 | -953.5 |
| Free-spending | 42 | 19 (45.2%) | 228 | 5 | 5 | -3,986.7 |

Negative reserves mean `reservas < 0` when sampled after `afterReport` and theatre-queue drainage; paths are labelled with the resolved turn, and any next-turn begin effects in that state are included. Treasury crisis means `flags.criseTesouro === true`. Bankrupt uses `isBankrupt` (`reservas < -4000` or treasury crisis), so those counts can overlap. The automated gate requires negative-reserve paths overall and in the free-spending cohort. **No upper share tolerance, fiscal tuning or CEO balance approval is inferred.**

Guided result: **`democracia1976`**, 35 turns, 81 scenes, zero alternative events, valid state, reserves 3,406.7.

Natural alternative-event coverage is **9/10**. `alt_causa_do_rei` is explicitly **0/300** in JSON and Markdown; the other nine IDs have nonzero counts. Synthetic reachability and natural-frequency tuning remain open.

Artifact SHA-256 at the governing run:

```text
ed9e49f87f69168ec14314f822920731a11688090f50180ab16429174875ecce  research/qa/2026-12-23-balance.json
0217a8b960b7227d4f6263955dd0a68e101aee3b9be4bae4433424087a1f5128  research/qa/2026-12-23-balance.md
```

## 3. Pre-checkpoint local production performance smoke

`scripts/performance-smoke.mjs` uses the existing `dist/`, Vite `preview()` on `127.0.0.1` port **0**, fresh browser contexts, isolated telemetry and condition-based waits. Browser and server close in `finally`. Chromium resolution uses the Playwright registry with environment/system fallbacks. The manifest covers **every served file**, not only JS/CSS.

Final governing measurements:

| Measurement | Samples (ms) | Budget | Result |
|---|---|---:|---|
| Cold start, navigation to visible start H1 | 247.91 / 221.05 / 216.69 | each < 5,000 | PASS |
| Settings open | 56.43 / 7.38 / 6.89 / 7.13 / 6.11 | each < 100 | PASS |
| Start → prologue | 12.08 | < 100 | PASS |
| Console/page errors | 0 | 0 | PASS |

Cold start excludes browser/context/preview startup. Action timing starts at real mouse-event dispatch and ends when Playwright reports the target visible; pre-dispatch actionability waits are excluded and disclosed. The first settings sample includes the one-time audio unlock. Entrance animation/font settling is event-driven and untimed; there are no fixed sleeps.

Final dist evidence:

- JS `index-CITU-qDB.js`: **1,982,376 raw / 576,770 gzip bytes**, SHA-256 `c40a703e8a73fe853352209497b5cd1bf5a5857962b5851d6ca85d97f3b42ea8`.
- CSS `index-BNj6Ys5i.css`: **135,342 raw / 23,981 gzip bytes**, SHA-256 `c4c6e01407314ef68b9ca1a7981c5bf941e8b43aca3d0279142e5d952a132120`.
- JS/CSS totals: **2,117,718 raw / 600,751 gzip bytes**. All 83 served files total **7,252,712 raw / 4,819,906 gzip bytes**.
- Full served-file manifest SHA-256: `7aa3fb16584fe49b6f20713c834ea7698e0f117ad341d53df13c212700b9d395`.
- Artifact SHA-256: `9bae0b1402e1ac4fcff3157e714db0f356d7324977ad4e4d057edf2d6e29df46`.

`tests/performance-smoke.test.mjs` adds **14 tests** for summaries, strict budget boundaries, non-finite values, sample minimums, console failures, custom budgets, import/fixed-sleep guards and a temporary recursive-dist fixture. The fixture independently checks every hash/size, `index.html`, binary files, full-manifest hashing and separate served versus JS/CSS totals.

**Limit:** this is local headless Chromium smoke evidence only. It is not target-hardware 60 fps evidence, a real-device/Tauri/WebView run, a low-end profile or universal performance approval. The first settings sample has varied across runs and remains the closest measurement to the 100 ms budget.

## 4. Failed attempts and review remediation retained

1. The first `vite-node` main guard used the Node `process.argv[1]` convention. Under plain `vite-node`, the script path is absent from argv, so the CLI exited 0 without output. The final design separates the side-effect-free runner from the CLI; `vite-node --script` is used for the report generator/checker, whose direct-execution guard was probe-verified.
2. Including the report in TypeScript exposed a real narrowing error: `isValidGameState(s)` is a type predicate and narrowed an already-`GameState` value to `never` in the failure branch. The check now stores `Boolean(isValidGameState(s))`; typecheck passes without weakening validation.
3. Early performance runs exited 1 at roughly 962 ms, 750 ms and 105.6 ms. Probes found no corresponding long task: Playwright actionability waited for the 0.8 s entrance animation/font shift before dispatch. The final harness measures from actual mouse dispatch after an untimed event-driven settle. Budgets were not relaxed; strict-boundary and failure tests remain green.
4. The first performance artifact identified bundles only by name/size, then only JS/CSS hashes. The final artifact hashes every served file and has an independent 83-file verification plus a recursive fixture test.
5. The first independent static review returned **SHIP with 1 major and 9 minor findings**, but could not execute commands because its read-only tool policy denied every execution path. Remediation before the final gate: expanded `tsconfig.json` and explicit `.mjs` ESLint coverage; removed dead imports/`flagsOf`/dead probe code; added ending-total/unknown-key checks and drift/mutation coverage; unified resolved-turn labels and the seed helper; added a scene guard; expanded the dist manifest to all served files; switched to Playwright Chromium resolution; corrected docs wording. Historical ad hoc sampler replicas were not substituted for the current artifact.

## 5. Review and remaining gates

The initial static review and its limitations are recorded above. A second, independent **dynamic delta review returned SHIP**, with no blocker or major regression. That reviewer executed `git diff --check`, `npm run typecheck`, `npm run lint`, `npm run balance:check`, `node --check` on the harness/test and **17 focused tests** (balance 3 + performance 14). It independently recomputed all **83/83 served-file paths, raw/gzip sizes and SHA-256 values**, the full manifest, ending/cohort arithmetic, strict performance budgets, artifact hashes and telemetry/port cleanup. Its `balance:check` exactly matched both committed renderings.

The dynamic reviewer did **not** run the full 59-suite suite, build, a11y, rights validation, `performance:smoke` or full proof; §1 records the pre-checkpoint author-run evidence; the final clean-head governing evidence is §6. Its two residuals are addressed or scoped here: this section records the verdict, and the historical PREC ad hoc sampler replicas in `prec-analysis.ts` / `gc-part3-prec.ts` are **not** reproduction evidence for the governing artifact, which uses only the shared runner.

Still open: CEO playtest/taste and fiscal tuning; an accepted upper negative-reserve tolerance if required; natural alt-event tuning; human audio listening/original-score direction; external rights/OI-11; EN theatre tail; Resolution 183 source and exact Conacry basis; target-hardware 60 fps, manual screen-reader/non-Chromium/real-device/visible-Tauri/Android checks; 19 older PNG cleanup, broader greyscale/negative controls and full-proof CI; explicit CC-1 acceptance. The earlier crash remains unreproduced. D18/D17 remain paused.

**Next after this checkpoint:** continue the remaining technical CC-1 blocks or CEO evaluation. No push is authorised.

## 6. Clean-checkpoint regeneration

At clean code checkpoint `4311805c19d970c1c92f48500286ba60aedccd1d`, the final command was:

```bash
npm run check && npm run balance:report && npm run balance:check && npm run performance:smoke
```

Exit **0**. The full gate again passed **59 suites / 568 tests**, ESLint 0, build, a11y **0/11**, visual-rights **32/32**, exact balance reproduction and performance budgets.

- **Balance provenance:** generated at `2026-12-23T17:24:53.735Z` with `baselineGitHead=4311805c19d970c1c92f48500286ba60aedccd1d` and `workingTreeDirty=false`. Direct `git show HEAD:...` comparison proved the payload and Markdown byte-identical to the reviewed checkpoint; only JSON provenance/timestamp changed.
- **Performance provenance:** generated at `2026-12-23T17:25:01.970Z` from the same code commit. `workingTreeDirty=true` because the balance JSON had just been regenerated before this command; no source file was edited. This is disclosed rather than misreported as a clean tree.
- **Final clean-checkpoint timings:** cold starts **267.15 / 253.89 / 239.27 ms**; settings **77.14 / 8.38 / 7.78 / 9.16 / 6.16 ms**; start → prologue **20.51 ms**; **0 console/page errors**, all strict budgets green.
- **Final artifact SHA-256:** balance JSON `e7d560f3299566784298f7161fa11cb916a779dc8f1cbdb9ae4a843c554eaa18`; balance Markdown `0217a8b960b7227d4f6263955dd0a68e101aee3b9be4bae4433424087a1f5128` (unchanged); performance JSON `25fb4d9d8681bf8b1d3934f0823b32712e1065b357ea94523c193daf3cc04b6f`.
- **Build binding:** the dist manifest remains `7aa3fb16584fe49b6f20713c834ea7698e0f117ad341d53df13c212700b9d395`. Independent validation recomputed all **83 served-file paths, raw/gzip sizes and SHA-256 values**, including `index.html`; JS/CSS hashes and totals are unchanged.
- **Cleanup:** CEO telemetry remains **1,881 rows / 819,263 bytes**, mtime `2026-12-23T07:13:35.395Z`; the isolated performance log is absent and no listener remains on 4173/4174/4194.

The dynamic SHIP review in §5 evaluated the same code before this regeneration. The generated-evidence follow-up initially returned **NO-SHIP only for two stale §1 references**; both were corrected to identify §6 as the final clean-head gate. Independent re-review then returned **SHIP with no remaining blocker**, verifying those references, `git diff --check`, the empty source/proof diff and the same eight-file scope. The follow-up reviewer also ran typecheck, ESLint, `balance:check`, **20 focused tests**, link/Unicode scans and artifact/hash audits; it did not rerun the complete clean-head gate, `performance:smoke` or full proof.
