# Objective audio foundation — 2026-12-23

## Cycle-9 current refresh (2026-12-23T23:57Z)

- **Current baseline:** `2e24da7f3b1834cb56028d4c0b79af7148a47021`, working tree uncommitted; no push. The governing full gate exited 0 with **68 suites / 687 tests**, a11y **0/11**, visual rights **15 tests + 37 checks**, and proof **375 capture events / 82 scenes / 0 console errors / 0 overflow**.
- **Fresh command:** `AUDIO_QA_WAV_DIR=/tmp/guerra-cycle9-audio-objective-1798070226454 npm run audio:objective` exited 0: **12 cues / 9 SFX / 3 stings**, `allDeterministic=true`, `finiteMeasurements=true`, `variationCycleOk=true`, **0 console errors**. Current JSON: **11,297 bytes**, SHA-256 **`4c3da6c53d10ceabb23d2cabec908c81ee2a81cb0ba26d7975fb942e2b1b2a4c`**. Rounded LUFS/true-peak values are unchanged from cycle 5; only timestamps, paths, provenance and documented float-ULP render deltas changed.
- **Fresh independent FFmpeg check:** all six new WAV exports were re-measured with `ffmpeg -af ebur128=peak=true`. Agreement remains within **≤ 0.05 LU / ≤ 0.05 dBTP**: title −18.3/−5.4, warroom −17.6/−5.7, tick −62.4/−39.1, paper −48.8/−34.1, boom −34.4/−21.4, heavy sting −20.6/−10.1 (FFmpeg LUFS/dBTP, rounded by the meter).
- **Current live evidence:** visibility suspend/resume is now implemented and covered by 17 visibility tests plus simulated-document proof (same cue/anchor, no new cue start). Phase-mount SFX, real SFX diagnostics, all four live epilogue cue families and master/mute settings are covered by the green full proof. These additions do not establish musical taste or loudness-target compliance.
- **Telemetry:** `/tmp/guerra-cycle9-audio-objective-1798070226454/telemetry.jsonl` contains **1 HeadlessChrome session_start row**, classified `automated-qa` with `humanPlaytestEvidence:false`; SHA-256 **`7dbc028cd794682058ae63f23c4f805b6a506ad81787c4f2c45890123c2c81bc`**. It is isolated from the CEO log.
- **Non-claims unchanged:** no human listening, no taste/sign-off, no §2.5 target-compliance claim, no recorded-score/ambience approval and no target-hardware approval. SFX-versus-music balance still requires human judgement.

The remainder is the **cycle-5 historical method and evidence**. Its baseline, timestamps, artifact hashes, run ordering and residual item 3 (visibility then unimplemented) are historical and are superseded only by this addendum; the JSON above is the current measurement artifact.

## Cycle-5 historical report

- **Branch:** `core-closure-prototype` · baseline HEAD `4a6e4d942863b9f44609fcfe3c189d1be9ff101d` (cycle-4 docs) · product checkpoint `f547a8f` untouched · **no commit/push**
- **Role:** Sound & Atmosphere + Engineering. **Scope:** the three open objective items from `research/qa/2026-12-22-core-closure-cycle-3.md` (gate 2): scheduler catch-up, deterministic variation, reproducible offline loudness/true-peak evidence.
- **Explicit non-claims:** no human listening was performed; nothing here is a taste/quality approval or a listening sign-off; no LUFS/true-peak **target compliance** is claimed (the `plan/sound-brief.md` §2.5 targets apply to future recorded assets, not to this procedural v0); no musical taste, instrumentation, cue composition or score direction was changed; mute/reduced behaviour and all existing arrangements are preserved (regression-tested).

---

## 1. Reproduction before fixing (failing-first)

A new regression file `tests/audio-objective.test.ts` was written **first** and run against the unfixed HEAD:

```
npx vitest run tests/audio-objective.test.ts   →  14 failed / 1 passed
```

(The single pass is the mute/reduced-behaviour guard, which must keep passing.) Concrete pre-fix evidence:

| Defect | Pre-fix observation | Root cause |
|---|---|---|
| **Scheduler catch-up burst** | After a simulated 30 s timer stall (hidden tab / blocked main thread), the real `AudioDirector` scheduled **111 oscillator starts with timestamps in the past** on the looping `title` cue; the finite `report` one-shot stalled past its end scheduled **214 past-dated starts** (`expected 111 to be +0` / `expected 214 to be +0`). Web Audio fires past-due sources immediately, so all missed bars stack into one simultaneous burst at "now". | `startCue`'s `tick` ran `while (nextBarTime < currentTime + 0.7) scheduleBar(…)` with no lateness handling: a throttled `setInterval` lets `nextBarTime` fall arbitrarily far behind `currentTime`, and every missed bar is then scheduled in the past. |
| **Non-deterministic noise** | Two `AudioDirector` instances produced different noise buffers — FNV hashes **3661462353 vs 4099912350**. | `ensure()` filled the 1 s noise buffer with `Math.random()`, so every context (and every render) differed. |
| **No deterministic variation** | Four consecutive `tick` SFX produced oscillator detunes **[0, 0, 0, 0]** — repeated SFX are sample-identical (machine-gun), and there was no variation mechanism at all. | No round-robin/jitter existed (brief §3.1 asked for 2–3 RR + pitch/level variation); the only "variation" in the engine was the non-deterministic noise above. |
| **No objective measurement** | `planCueBars`, `deterministicNoise`, `sfxVariation`, `src/audio/measure`, `renderCueOffline` all missing (`not a function` / `Cannot find module`). | The offline render + DSP path did not exist; the only loudness evidence was an analytic ceiling test. |

The retained evidence is the failing-first result above; the initial 15-test file was expanded to 17 tests during independent review.

## 2. Root-cause fixes

### `src/audio/engine.ts`
- **Scheduler:** new pure **`planCueBars(bar, nextBarTime, now, { barDurationSeconds, onceBars, lookaheadSeconds })`** with one invariant: *a bar is never scheduled with a start time in the past*. When the timer is throttled and `nextBarTime < now`, the missed bars are **dropped** (the bar index advances past them) instead of being scheduled late; finite cues report `finished` and stop the timer cleanly when a stall skips past their last bar. `startCue`'s `tick` now delegates to it (`SCHEDULE_LOOKAHEAD_SECONDS = 0.7`, `SCHEDULER_INTERVAL_MS = 220` exported). Normal operation is unchanged: with the 0.7 s lookahead and 220 ms interval, `nextBarTime` always stays ≥ ~0.48 s ahead of `currentTime`, so no bar is ever dropped unless a tick was delayed by more than that.
- **Deterministic noise:** `createNoiseBuffer(ctx)` fills the buffer from **`deterministicNoise`** (seeded mulberry32, `NOISE_SEED` in policy) instead of `Math.random()`.
- **Deterministic SFX variation:** `sfx()` keeps a per-id trigger counter and passes **`sfxVariation(id, triggerIndex)`** (3-step round-robin: detune 0/+30/−20 cents, gain ×1/×0.9/×1.06; `resolve`/`boom` stay neutral) into `scheduleSfxVoices`. Same sequence every run → reproducible.
- **One synthesis path, realtime + offline:** the voice/schedule/graph code was extracted to module scope (`padVoice`, `feltVoice`, `pluckVoice`, `pulseVoice`, `blipVoice`, `noiseBurstVoice`, `noiseSweepVoice`, `scheduleCueBar`, `scheduleSfxVoices`, `scheduleStingVoices`, `buildAudioGraph`, `applyBusSettings`) and the `AudioDirector` class now delegates to it — public API (`unlock`, `setSettings`, `setCue`, `sting`, `sfx`, `isRunning`, `currentCue`) and all arrangements unchanged. New **`renderCueOffline` / `renderSfxOffline` / `renderStingOffline`** render through that same code into an `OfflineAudioContext` (2 ch, 48 kHz) with the same graph and `DEFAULT_AUDIO_SETTINGS`, so measurements describe the real engine, not a copy.

### `src/audio/policy.ts` (pure, no DOM)
- `NOISE_SEED`, `deterministicNoise(length, seed)` (mulberry32 white noise in [−1, 1)).
- `sfxVariation(id, triggerIndex)` + `SfxVariation` — deterministic round-robin described above.

### `src/audio/measure.ts` (new, pure DSP, no DOM/Node APIs)
- `kWeightingCoefficients(sampleRate)` — **published ITU-R BS.1770-4 48 kHz coefficients** at 48 kHz (RBJ-derived approximation at other rates).
- `integratedLoudness(channels, sampleRate)` — K-weighting + 400 ms blocks / 75 % overlap + absolute (−70 LUFS) and relative (−10 LU) gating, per BS.1770-4.
- `samplePeakDb`, `truePeakDb` — true peak via **4× polyphase Blackman-windowed-sinc interpolation (65 taps)**, with the interpolation tail flushed so end-loaded peaks are not truncated; `oversampleFourTimes` exported.

### Tests and script
- `tests/audio-objective.test.ts` (new, 17 tests): behavioural scheduler regressions driving the real `AudioDirector` against a fake `AudioContext` (past-dated-start count, bounded catch-up, recovery, one-shot finish), pure `planCueBars` timeline simulation, noise-buffer bit-identity across contexts, `deterministicNoise`/`sfxVariation` purity, consecutive-SFX detune pattern, rate-limited-trigger and mute/reduced guards, DSP against the published coefficients and ffmpeg-anchored reference values, an end-loaded true-peak regression, and a clean-failure guard for `renderCueOffline` without `OfflineAudioContext`.
- `scripts/audio-objective.mjs` (new, exposed as `npm run audio:objective`): starts Vite middleware on an OS-assigned port 0, drives Chromium via Playwright, imports the real `src/audio/*` modules in the page, renders every cue/SFX/sting offline, measures in-page with `measure.ts`, compares duplicate renders, exports WAVs, and writes `research/qa/2026-12-23-audio-objective.json`. Every render is awaited as a promise (`OfflineAudioContext.startRendering`); there are no fixed waits. The script exits nonzero on non-determinism, non-finite measurements, a broken variation cycle or any console error. JSON provenance distinguishes the baseline commit from the measured working tree. Dev telemetry is redirected to `${WAV_DIR}/telemetry.jsonl`, never the CEO telemetry log.

Independent review found an end-of-buffer blind spot in the first true-peak implementation. The new regression measured an impulse at the last input sample as **−72.0475 dBTP** before the fix versus **−0.00056 dBTP** for the same impulse at the first sample; flushing the 65-tap convolution tail makes both agree and the focused test now passes. Review also led to explicit rate-limit/catch-up assertions, strict script exit conditions, ephemeral-port serving and working-tree provenance.

## 3. Measurement method (what the numbers actually are)

- **Render:** Chromium `OfflineAudioContext` (2 ch, 48 000 Hz) via Playwright against Vite middleware on an OS-assigned port 0; the real engine graph — `master → DynamicsCompressor (thr −6 dB, ratio 20, attack 1 ms, release 250 ms) → outputTrim 0.72 → destination`, `musicBus → lowpass → master`, `sfxBus → master` — with `DEFAULT_AUDIO_SETTINGS` (master 0.7, music 0.42 × `MUSIC_MAKEUP_GAIN` 8, sfx 0.65), the cue fade-in replicated, looping cues rendered for **24 bars** (the full 3-cycle arrangement period), one-shot cues for their full composed arrangement (+2.2 s tail).
- **Loudness:** `integratedLoudness` as above. For looping cues a **steady-window** value is also reported (render minus 1.5 s head and 2.2 s tail) so the fade-in/tail do not dominate.
- **True peak:** 4× oversampled max |sample| in dBTP with the 65-tap interpolator. This is **not** a certified BS.1770 Annex 2 reference filter; deltas against ffmpeg are reported below.
- **Determinism criterion (honest):** Chromium renders independent source nodes on separate threads and sums them at gain nodes in varying order, so polyphonic offline renders are **not bit-identical** run-to-run (diagnosed with isolated graphs: a single oscillator with or without the compressor is bit-identical; 64 oscillators summing into one gain differ by ≤ 4.2e-7). The script therefore renders each base cue/SFX **twice in separate contexts** and requires max |Δsample| ≤ 1e-5 (≈ −100 dBFS; observed ≤ 2.4e-7) and |ΔLUFS| ≤ 0.01. The seeded **noise buffer itself is bit-identical** (vitest). Most SFX renders were bit-identical; the final run's only nonzero SFX pair was `boom` (5.6e-9), within the same documented tolerance. Values were also identical across two separate full script runs before the review hardening.
- **Validation of the meter itself:** published 48 kHz coefficients are unit-tested; reference signals cross-checked with `ffmpeg -af ebur128=peak=true`: stereo 1 kHz sine at 0.1 amplitude → **−19.99 LUFS (mine) vs −20.0 (ffmpeg)**; gated two-level signal → **−20.33 vs −20.3**; full-scale 1 kHz true peak → **−0.001 vs −0.0 dBTP**; 12 kHz phase-π/4 inter-sample-overs signal → sample peak −3.01 dBFS, true peak **+0.11 dBTP (mine) vs +0.6 (ffmpeg)**, theory 0.0.
- **Run-to-run reproducibility:** two full script runs (03:19Z and 03:28Z) produced **identical rounded LUFS/true-peak values for every item** before independent-review hardening; only the ULP-level max|Δ| jitter varied (≤ 2.4e-7). The final artifact is regenerated after the tail fix and records `generatedAt`, baseline HEAD, working-tree dirty state and the fact that measurements use the current working tree.

## 4. Measured values (procedural v0, default settings, unducked unless noted)

Generated artifact: **`research/qa/2026-12-23-audio-objective.json`** (working-tree provenance, method, defaults, all values, determinism data). WAV exports for independent re-measurement: `/tmp/guerra-audio-objective/*.wav` (env `AUDIO_QA_WAV_DIR`).

### Cues (looping = 24-bar window; one-shots = full arrangement)

| Cue | Form | Integrated LUFS | Steady LUFS | True peak dBTP | Sample peak dBFS | max\|Δ\| (2 renders) |
|---|---|---|---|---|---|---|
| title | loop | −18.19 | −18.13 | −5.38 | −5.39 | 1.8e-7 |
| prologue | loop | −22.03 | −21.97 | −8.00 | −8.00 | 1.2e-7 |
| briefing | loop | −18.90 | −18.86 | −5.28 | −5.28 | 1.8e-7 |
| scene | loop | −18.01 | −17.95 | −5.20 | −5.20 | 2.4e-7 |
| warroom | loop | −17.58 | −17.58 | −5.34 | −5.34 | 2.1e-7 |
| theatre | loop | −18.94 | −18.88 | −5.33 | −5.34 | 1.8e-7 |
| prec | loop | −20.18 | −20.11 | −7.28 | −7.29 | 1.5e-7 |
| report | one-shot | −19.98 | — | −6.93 | −6.93 | 1.5e-7 |
| epilogue-abertura | one-shot | −18.53 | — | −5.36 | −5.36 | 2.1e-7 |
| epilogue-guerra | one-shot | −18.68 | — | −5.80 | −5.80 | 1.5e-7 |
| epilogue-punho | one-shot | −18.47 | — | −7.99 | −7.99 | 1.2e-7 |
| epilogue-golpe | one-shot | −18.76 | — | −5.31 | −5.31 | 1.8e-7 |

All 12 cues `deterministic=true`. **These are measurements of the current procedural mix at default settings — not a claim of compliance with any §2.5 target.**

### Variants (single render each)

| Variant | Integrated LUFS | True peak dBTP |
|---|---|---|
| scene ducked (reading duck ×0.35 + 1400 Hz LPF) | −26.92 | −12.92 |
| warroom ducked | −26.57 | −14.03 |
| scene tension 2 | −17.92 | −5.18 |
| warroom tension 2 | −17.53 | −5.36 |

Ducking lowers the cue by ~8.9 LU (≈ the 0.35 duck factor, −9.1 dB) and tension adds a quiet pad layer without raising cue gain (policy invariant, re-confirmed by measurement: warroom −17.58 → −17.53 LUFS).

### SFX (3.2 s render, variation index 0; integrated LUFS over the whole window is reported for completeness — short sounds are primarily peak-judged)

| SFX | Integrated LUFS | True peak dBTP | Sample peak dBFS | max\|Δ\| (2 renders) |
|---|---|---|---|---|
| click | −54.58 | −34.49 | −34.49 | 0 |
| paper | −48.80 | −34.07 | −34.16 | 0 |
| page | −49.16 | −30.14 | −30.28 | 0 |
| stamp | −41.71 | −25.27 | −25.28 | 0 |
| tick | −62.45 | −39.08 | −39.19 | 0 |
| choose | −52.50 | −32.44 | −32.45 | 0 |
| resolve | −37.32 | −24.32 | −24.33 | 0 |
| modal | −54.22 | −37.12 | −37.12 | 0 |
| boom | −34.40 | −21.39 | −21.40 | 5.6e-9 |

All SFX `deterministic=true` within the documented tolerance; most renders were bit-identical, with only ULP-level exceptions.

### Deterministic variation evidence (`tick`, variations 0–3)

| Check | Result |
|---|---|
| max\|Δ\| variation 0 vs 1 | 0.0070 (clearly different) |
| max\|Δ\| variation 1 vs 2 | 0.0112 (clearly different) |
| max\|Δ\| variation 3 vs 0 | **0** (bit-identical repeat of the 3-step cycle) |

### Stings

| Sting | Integrated LUFS | True peak dBTP |
|---|---|---|
| warm | −19.89 | −10.33 |
| tense | −20.33 | −6.36 |
| heavy | −20.59 | −10.06 |

### Independent ffmpeg cross-check (same WAV exports, `ffmpeg -af ebur128=peak=true`)

| Export | Mine (LUFS / dBTP) | ffmpeg (LUFS / dBTP) | Δ |
|---|---|---|---|
| title-8bars | −18.30 / −5.42 | −18.3 / −5.4 | ≤ 0.02 |
| warroom-8bars | −17.58 / −5.67 | −17.6 / −5.7 | ≤ 0.03 |
| sfx-tick | −62.45 / −39.08 | −62.4 / −39.1 | ≤ 0.05 |
| sfx-paper | −48.80 / −34.07 | −48.8 / −34.1 | ≤ 0.03 |
| sfx-boom | −34.40 / −21.39 | −34.4 / −21.4 | ≤ 0.01 |
| sting-heavy | −20.59 / −10.06 | −20.6 / −10.1 | ≤ 0.04 |

## 5. Focused command results

| Command | Result |
|---|---|
| `npx vitest run tests/audio-objective.test.ts` (pre-fix) | **14 failed / 1 passed** — reproduction evidence (§1) |
| `npx vitest run tests/audio-policy.test.ts tests/audio-arrangement.test.ts tests/audio-objective.test.ts` (post-review) | **41/41 passed** (3 files) |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint src/audio tests/audio-objective.test.ts tests/audio-policy.test.ts tests/audio-arrangement.test.ts --max-warnings 0` | exit 0, 0 warnings |
| `npm run audio:objective` | exit 0 — `allDeterministic=true`, finite measurements, valid variation cycle, 12 cues + 4 variants + 9 SFX + 3 stings measured, 0 console errors, JSON artifact written |
| Telemetry isolation | Final 04:03:35Z run left the CEO log unchanged at that time (mtime 03:52:24Z, 3,213 bytes); QA telemetry went to `/tmp/guerra-audio-objective/telemetry.jsonl`. Earlier pre-isolation objective runs appended seven headless `session_start` events between 03:19 and 03:52. Later ad-hoc map QA repeated the contamination: the preserved CEO file now has 1,881 rows / 642 starts / 334 sessions, all HeadlessChrome, and is not human playtest evidence. Final cycle-5 gates left it unchanged at 07:13:35Z. Full counts and prevention rule: `research/qa/2026-12-23-telemetry-qa-contamination.md`. |
| `ffmpeg -af ebur128=peak=true` on the 6 exported WAVs | agreement within ≤ 0.05 LU / ≤ 0.05 dBTP (§4) |

At the audio-cell checkpoint, the full `npm run check` / `npm run proof` had **not** run and no commit or push had been made. The Lead subsequently ran the combined gate green on the integrated cycle-5 candidate; governing counts and ordering are in `research/qa/2026-12-23-core-closure-cycle-5.md` §1.

## 6. Residual limits (explicit)

1. **No listening, no taste claim.** These numbers describe level/peak/reproducibility only. «Music is good/bad» remains unmeasured and CEO-gated; the procedural-v0 monoculture findings of `2026-12-19-core-closure-audio.md` §3 are unchanged by this block.
2. **No target compliance claimed.** §2.5 loudness targets in `plan/sound-brief.md` apply to future recorded masters; nothing above asserts them for this build.
3. **Visibility suspend/resume is still not implemented** (it lives in `src/App.tsx`, outside the allowed edit set). The catch-up fix bounds the hidden-tab damage (missed bars are dropped instead of stacking into a burst) but audio is not suspended while hidden.
4. **True-peak filter is an approximation** (65-tap Blackman-sinc 4× interpolator), not the BS.1770 Annex 2 reference; on a synthetic inter-sample-overs signal it read +0.11 dBTP where ffmpeg's meter read +0.6 dBTP (theory 0.0). Treat absolute dBTP values as ±~0.5 dB. The convolution tail is flushed and an end-loaded impulse regression prevents truncation.
5. **Offline render ≠ every realtime nuance:** it replicates graph, gains, duck filter and cue fade-in, but not every `setTargetAtTime` transition of realtime `applyMix`; transition moments in live play can differ slightly.
6. **Looping-cue LUFS is a 24-bar window measurement** (plus a steady-window variant), not a certified infinite-loop measurement; one-shot values include fade-in and tail.
7. **Chromium ULP-level render non-determinism** (thread summation order) is documented and bounded (≤ 2.4e-7 observed); bit-identity is claimed only for the seeded noise buffer and specifically observed bit-identical renders, not for every polyphonic render.
8. WAV exports default to `/tmp/guerra-audio-objective/` and are not committed; the JSON measurements are committed and `npm run audio:objective` regenerates both.
9. SFX variation is deliberately subtle (±30/−20 cents, −10 %/+6 % gain; `resolve`/`boom` exempt) — a deterministic mechanism, not a new sound-design direction.
10. Scheduler catch-up **drops** missed bars (up to one extra bar per stall) rather than time-stretching them; a stall longer than ~0.5 s therefore produces a short gap, by design, instead of a burst.

## 7. Files changed

| File | Change |
|---|---|
| `src/audio/engine.ts` | `planCueBars` catch-up policy + tick delegation; seeded `createNoiseBuffer`; per-id SFX trigger counter + `sfxVariation` wiring; voices/graph/schedulers extracted to module scope; `renderCueOffline`/`renderSfxOffline`/`renderStingOffline` added; class API and arrangements unchanged |
| `src/audio/policy.ts` | `NOISE_SEED`, `deterministicNoise`, `sfxVariation`/`SfxVariation` (pure) |
| `src/audio/measure.ts` | **new** — BS.1770-4 loudness + true-peak DSP helpers with flushed interpolation tail |
| `tests/audio-objective.test.ts` | **new** — 17 regression tests, including failing-first scheduler/noise/variation and end-loaded true-peak coverage |
| `scripts/audio-objective.mjs` | **new** — reproducible offline render + measurement + strict exit gates + JSON/WAV artifacts |
| `package.json` | **lead integration** — exposes `npm run audio:objective` |
| `research/qa/2026-12-23-audio-objective.json` | **new (generated)** — full measurement artifact with working-tree provenance |
| `research/qa/2026-12-23-audio-objective.md` | **new** — this report |

The audio cell stayed within its disjoint scope; lead integration added the package command and independent-review hardening. Other cycle-5 cells own their disjoint files. `plan/sound-brief.md` was not edited: the objective method is documented here instead.
