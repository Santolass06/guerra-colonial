# Core-closure audit — AUDIO / MUSIC / SFX (2026-12-19)

- **Scope:** read-only audit of the current core (HEAD `bc4ab6e`, `master`, tree clean) requested by CEO André Santos. Files inspected: `src/audio/policy.ts`, `src/audio/engine.ts`, `src/audio/index.ts`, `src/App.tsx` (audio wiring; the App lives at `src/App.tsx`, not `src/ui/App.tsx`), `src/ui/WarRoom.tsx`, `src/ui/PrecCouncil.tsx`, `src/ui/Screens.tsx`, `src/i18n.tsx`, `plan/sound-brief.md`, `tests/audio-policy.test.ts`, `tests/audio-arrangement.test.ts`, audio sections of `research/qa/2026-12-18-deep-independent-audit.md` (§5) and `research/qa/2026-12-18-review-reconciliation.md` (§4 audio table, §8, CEO answers). Targeted command run: `npx vitest run tests/audio-policy.test.ts tests/audio-arrangement.test.ts` → **22/22 pass** at HEAD.
- **Evidence discipline:** no human listening session and no post-fix LUFS/true-peak measurement were performed for this audit (CEO decision 2026-12-18: «no human audio listening now», reconciliation §CEO answers). Nothing below claims either. Pre-fix loudness numbers quoted from the deep audit are that audit's measurements of the old build (`f71e0ec`), not of current HEAD. CEO's «audio lacks variety and the music is bad» is treated as **subjective direction**, not measured fact; objective findings and inferences are labelled as such.

---

## 1. Current-state rating and closure status

**Rating: 4 / 10. Closure status: MAJOR** (not a blocker, not closed at release grade).

- **Why not lower:** the engineering skeleton is sound and objectively improved since the deep audit's 3/10: autoplay-correct lazy unlock, mute-safe (muted unlock creates no `AudioContext`, tested), fully playable muted with no audio-only information, PREC-aware tension policy, same-cue anchor restarts, per-SFX rate limiting, reduced-sound mode, finite one-shot report/epilogue arrangements, and 22/22 green tests covering policy, arrangement and analytic gain staging (`tests/audio-*.test.ts`; reconciliation §8 line 204).
- **Why not higher:** the entire audio experience is **procedural synthesis only** — `public/` contains zero audio assets (`ls public/` → `favicon.svg places portraits`); there is no ambience system, no recorded score, no foley sprite; 7 of 10 cues share one four-chord cell; theatre and PREC phases reuse the scene/briefing cues; post-fix loudness is **unmeasured** (analytic test only); the Playwright proof has **no audio assertions**; and most of `plan/sound-brief.md` (ambience beds, 16 P0 SFX, manifest/director modules, 4 sliders, title toggle, visibility suspend, `__gcAudio` hook, loudness script) is unimplemented. Against Quality Bar §8 («intriguing, relaxing, thoughtful; adaptive layers; clean transitions; loudness targets») and the CEO's direction, this is a major gap, not a minor one.

---

## 2. Inventory (observed at HEAD `bc4ab6e`)

### 2.1 Cues — 10 total (`src/audio/policy.ts:4-14`, specs in `src/audio/engine.ts:80-335`)

| Cue | Phase(s) | Form | Bars | Harmony |
|---|---|---|---|---|
| `title` | start | loop, `theme` | ∞ | DmAdd9–G/D–B♭maj7–A7sus4 (`engine.ts:83`) |
| `prologue` | prologue | loop, `office` | ∞ | same 4-chord cell (`:96`) |
| `briefing` | briefing | loop, `news` + pulse | ∞ | same cell (`:118`) |
| `scene` | scene **and theatre** (`policy.ts:188-189`) | loop, `dialogue` | ∞ | same cell extended to 8 chords (`:143`) |
| `warroom` | warroom (incl. PREC council) | loop, `war` + pulse | ∞ | same 4 chords in 8-bar arrangement (`:164`) |
| `report` | report | **one-shot**, coda from bar 10 | 19 (~59 s incl. tail, `:200`, `:342-351`) | same cell reordered (`:189`) |
| `epilogue-abertura` | epilogue (7 of 13 ending IDs) | one-shot, coda bar 17 | 24 (`:232`) | own D-major progression (`:206-231`) |
| `epilogue-guerra` | epilogue (3 ending IDs) | one-shot, coda bar 13 | 19 (`:256`) | same 4-chord cell (`:241`) |
| `epilogue-punho` | epilogue (2 ending IDs) | one-shot, coda bar 12 | 18 (`:284`) | own progression (`:262`) |
| `epilogue-golpe` | epilogue (3 ending IDs) | one-shot, coda bar 14 | 20 (`:313`) | own ♭2 progression (`:290`) |

- Ending map: 13 ending IDs → 4 epilogue cues (`policy.ts:191-207`). PREC (turns 30–34) has **no cue of its own** — it reuses `briefing`/`scene`/`warroom`/`report`; only the tension tier differs.
- **SFX — 9 total** (`policy.ts:16-26`): `click, paper, page, stamp, tick, choose, resolve, modal, boom`, all synthesized (oscillator sweeps + white-noise bursts, `engine.ts:880-985`).
- **Stings — 3** (`warm/tense/heavy`, `policy.ts:222-242`, `engine.ts:843-878`).

### 2.2 Variation mechanisms

- `arrangeCueBar` (`engine.ts:358-452`): deterministic development — 8-bar phrases; 3-cycle behaviour (answer / octave-shift / omit notes); cadence inversion at phrase bar 3; rests at bars 6–7; per-form rules (`office/news/dialogue/war/opening/elegy/closed/fracture`); finite cues thin to a pad-only coda (`:436-450`). Looping cues repeat exactly every 24 bars (lcm of 8-bar phrase × 3-cycle).
- Per-cue differentiation is limited to bpm (52–70), gain trims, filter cutoffs, pulse/drone flags and melody grids (`engine.ts:80-335`).
- **Timbres: exactly 4 synth voices** — `pad` (2 detuned sine/triangle oscillators + lowpass, `:746-773`), `felt` (triangle + quiet 2× sine, `:775-802`), `pluck` (triangle +12 semitones, `:804-821`), `pulse` (triangle 196→147 Hz, `:823-841`) — plus noise-based SFX (`:931-985`). No samples, no recorded instruments anywhere.

### 2.3 Arrangement, transitions, tension, ducking, stings

- **Arrangement:** all cues use **3-beat bars** (`barDurationSeconds = (60/bpm)*3`, `engine.ts:342`; `scheduleBar` loops `b < 3`, `:730`) — every cue is in 3, where the brief specified 4/4 machinery rhythms for briefing/warroom/report/scene (`plan/sound-brief.md` §2.3). Report/epilogues are finite one-shots with composed codas (fixed from the deep-audit defects; `tests/audio-arrangement.test.ts` asserts 60–70 s epilogues, >55 s report).
- **Transitions:** gain crossfade only — old cue `setTargetAtTime(0, τ=0.35)` and disconnect after 2200 ms; new cue `linearRamp` over `cueFadeInSeconds` 0.7–1.8 s (`engine.ts:659-713`, `:330-338`). Same-cue scene→scene / theatre→theatre transitions **restart from bar 0** via `cueAnchorForState` (`policy.ts:131-152`; `engine.ts:683 this.bar = 0`; wired in `src/App.tsx:463-471`).
- **Tension:** tiers 0/1/2. Pre-PREC from `coupRisk` + meters (`policy.ts:122-129`); PREC from legitimacy/meters/sentiments/PREC flags (`:82-120`). Audible effect is **only** an extra quiet pad layer — tier 1 `[chord[0]+7]`, tier 2 `[chord[0]+1, chord[0]+6]` at `padGain*0.16`, cutoff 620 (`engine.ts:726-728`) — restricted to play cues (`policy.ts:78-80`), never in codas, and never raises cue gain (tested). No tempo/instrumentation/arrangement change.
- **Ducking:** single duck state — `duckFactor 0.35` (≈ −9.1 dB) plus music-bus lowpass 1400 Hz (`policy.ts:261`; `engine.ts` `applyMix`). Ducked when any overlay is open, **always in theatre phase**, and in scene while reading before a choice; released on outcome (`policy.ts:216-220`). No separate overlay (−12 dB) vs reading duck levels as the brief specified.
- **Stings:** `outcomeTone` maps net meter effects to warm/tense/heavy (`policy.ts:222-242`); fired once per outcome via `outcomeKeyRef` (`src/App.tsx:473-484`); routed through the music bus with makeup 1.7/2.3/2.5 (`engine.ts:453`, `:849`); stopped on cue change and mute.

### 2.4 SFX rate limiting, mute, reduced mode

- **Rate limiting:** per-id minimum intervals 40–400 ms (`policy.ts:154-164`, enforced `engine.ts:880-886`). No round-robin or pitch/level variation (brief §3.1 asked for 2–3 RR + jitter).
- **Reduced mode:** suppresses `paper/page/stamp/choose` (`policy.ts:170-172`), music bus ×0.4 (`policy.ts:54`), SFX bus ×0.5 and stings ×0.45 (`engine.ts` `applySettings`, `:849`).
- **Mute:** master gain 0 + stop cue/stings; `unlock()` is a no-op while muted; unmute restarts the current cue if the context is running (`engine.ts` `unlock`/`setSettings`); `M` shortcut (`src/App.tsx:549-559`); settings persisted under `guerra-colonial-settings-v1` with normalisation (`src/App.tsx:83-94`; `policy.ts:58-71`).
- **Settings UI** (`src/App.tsx:971-1031`; labels `src/i18n.tsx:105-113`): mute switch, **music** slider, **SFX** slider, reduced switch. **No master-volume slider** (the `master` setting exists, default 0.7, `policy.ts:35-41`, but has no control), **no ambience slider/bus**, **no title-screen sound toggle** (none in `src/ui/Screens.tsx`).

### 2.5 Objective test coverage

- `tests/audio-policy.test.ts` (12 tests): phase→cue map incl. epilogues, tension tiers (legacy + PREC), duck release, tension-does-not-raise-gain, makeup/limiter constants, outcome tones, tension-cue restriction, cue anchors, SFX intervals/suppression, settings normalisation.
- `tests/audio-arrangement.test.ts` (10 tests): report/epilogue durations, looping cues, fade-ins, analytic pre-limiter ceiling, `setCue` safety, muted-unlock creates no context (mocked), deterministic arrangement development, coda thinning, epilogue family distinctness.
- **22/22 pass at HEAD** (run for this audit). **Gaps:** no rendered-audio measurement (no OfflineAudioContext render, no ffmpeg/EBU R128 check — `scripts/audio-check.mjs` from brief §7 does not exist); **no proof/E2E audio assertions** (`scripts/proof.mjs` contains no audio checks; no `window.__gcAudio` hook anywhere in `src/`/`scripts/`); no audio `visibilitychange` suspend/resume (only `src/devTelemetry.ts:110` uses that event); no listening-based evidence (deferred by CEO).

---

## 3. Findings — why perceived variety/quality may be weak

**Observed evidence (facts at HEAD):**

1. **Harmonic monoculture.** 7 of 10 cues are built on the same four-chord D-minor cell `DmAdd9–G/D–B♭maj7–A7sus4` (`engine.ts:83, 96, 118, 164, 189, 241`, plus `scene` as a direct 8-chord extension `:143`); only the three non-`guerra` epilogues have distinct progressions. All melodies draw on the same D-centred pitch set; the brief's *Motivo da Cifra* (`MOTIF`, `engine.ts:69-78`) is used verbatim only by `title` (`:84`).
2. **Timbral monoculture.** Four basic oscillator voices with lowpass filters and no samples (`engine.ts:746-841`) cannot realise the brief's period palette (guitarra portuguesa, felt piano, cello, harmonium, clarinet, office machinery — `plan/sound-brief.md` §1.4). Everything sounds like the same synth patch at different gains.
3. **Rhythmic monoculture.** Every cue is a 3-beat bar (`:342`, `:730`); bpm range is only 52–70.
4. **Cue-to-content ratio.** 6 gameplay cues serve 35 turns, 91 scenes, 14 operations (28 theatre phases) and 2 eras. Theatre phase maps to the `scene` cue (`policy.ts:188-189`) and is **always ducked** (`:216-220`) — war operations sound like quiet dialogue. PREC has no musical identity. 13 endings share 4 epilogue cues.
5. **Anchor restart resets `bar = 0`** on every scene/theatre beat (`engine.ts:683`; `policy.ts:131-152`) — with 91 scenes the player repeatedly hears the *beginning* of each loop; the 24-bar arrangement development (`arrangeCueBar`) is rarely reached.
6. **No ambience layer at all.** The brief's core idea — «music is a bookend, not wallpaper», reading carried by office/press-room ambience (§0, §4, AMB-01…04) — is unimplemented: no ambience bus, no beds, no slider, and zero audio files in `public/`.
7. **SFX sparsity vs brief.** 9 generic synthesized IDs vs the brief's 16 P0 events (§3.2); unwired triggers include `ui_blocked` (invalid stepper), `doctrine_select`, `operation_toggle`, `newspaper_rustle` on briefing mount, memo `stamp_memo`, warning/press ticks. Wiring that exists: `src/App.tsx` (click/modal/paper/page/resolve/choose), `src/ui/WarRoom.tsx:301,431,446,469,509,527,564,582,615,707,732,753,778` (tick/choose/stamp), `src/ui/PrecCouncil.tsx:145` (choose). Inconsistency: `boom` fires only when leaving report at `turn >= 5` (`src/App.tsx:820`) — early reports and the brief's report/epilogue-mount rule are not honoured uniformly.
8. **Loudness unverified post-fix.** Deep audit measured the old build at title ≈ −37 LUFS, scene ducked ≈ −55, warroom ≈ −45, report ≈ −42, epilogues −37…−41 (deep audit §5, line 71). The 0.6.0 fix raised gain staging analytically (`MUSIC_MAKEUP_GAIN = 8`, `policy.ts:43`; cue trims up to 2.37, `policy.ts:244-264`; limiter `policy.ts:44-51`) but **no post-fix render exists** — reconciliation line 97/220 and HANDOFF §6 both record this as open. The only current evidence is an analytic ceiling test (`tests/audio-arrangement.test.ts`), which is not a loudness measurement.
9. **Brief infrastructure absent:** `manifest.ts`, `director.ts`, `SettingsAudio.tsx`, `build-audio-sprite.mjs`, `audio-check.mjs`, `__gcAudio` proof hook, visibility suspend, 4-slider settings, title toggle (`plan/sound-brief.md` §5.1, §5.4–5.6, §7) — none exist. The brief's own 2026-12-17 update note (line 3) flags that its cue list still targets the slice and must be revised for the current 10 ending families / theatre / PREC before any commissioning.

**Inference (labelled, not measured):** points 1–6 plausibly explain the CEO's «lacks variety» (one harmonic cell, one synth patch, one meter, few cues, loops restarted at bar 0, no ambience contrast). «Music is bad» plausibly roots in the thin oscillator timbres (point 2) and in unverified loudness/gain staging (point 8 — if the mix is still too quiet, or the limiter pumps audibly, it will read as «bad»; this is unmeasured either way). Same-cue restarts also overlap the old cue's ~2.2 s tail with the new start (point 5 + `engine.ts:659-713`), which can read as flamming/phaseyness — inference from code, not heard.

**CEO subjective feedback:** «audio lacks variety and the music is bad» — direction to investigate, consistent with the objective monoculture findings above; not itself a measurement.

---

## 4. Root causes

1. **Procedural v0 was never followed by recorded assets.** The brief planned recorded/commissioned cues behind fixed cue IDs (§2.2, §6.1, indicative €4–9k); no commission was approved, no foley/ambience was recorded, and `public/` has no audio. The procedural layer became the final product rather than the temp scratch it was designed to be.
2. **Scope grew, audio did not.** The brief targets the 1961–62 slice (7 cue families); the game grew to Livros I–VI (35 turns, theatre phase, PREC, 13 endings) with no cue-list revision (brief line 3 flags this itself).
3. **Objective-fix mode substituted for experience mode.** The 2026-12-18 remediation (correctly, per CEO instruction) fixed measurable defects — durations, ducking, stings, mute, tension scope, rate limits — but no one owned the experiential layer (timbre, harmony, ambience, cue count), and loudness validation was deferred with listening.
4. **Single-composer-cell composition.** All cues were authored as variations of one motif/one chord cell inside one `CUE_SPECS` table, which structurally caps perceived variety no matter how `arrangeCueBar` develops it.

---

## 5. Improvement proposals — ordered by impact/effort (all D16-consistent: no paid RTP licence, no RTP embeds; PD/CC/original audio with credit only)

**Phase 0 — Objective verification first (no product change; satisfies CEO's «validate objectively»):** build `scripts/audio-check.mjs`: render each cue/SFX/sting in Chromium via `OfflineAudioContext` (Playwright), export WAV, measure integrated loudness/true peak with `ffmpeg -af ebur128=peak=true`, write `plan/audio-loudness.md`. Add the brief's `window.__gcAudio` dev hook and proof assertions (unlock state, cue per phase incl. theatre/PREC/epilogue variants, mute, reduced persistence). *Impact: high (turns «unverified» into fact); effort: low–medium.*

**Phase 1 — Variety inside the procedural engine (free, in-house, zero new deps):**
- Add cue IDs the content already demands: `theatre` (operations, currently `scene` + permanent duck), `prec` (1974–76), and 1–2 alternate sections per looping cue; give briefing/warroom/report real 4/4 machinery meters per brief §2.3; write 2–3 distinct chord progressions per era instead of one shared cell.
- Improve voices within Web Audio: Karplus–Strong plucked-string buffers (precomputed at unlock) for a guitarra-portuguesa-like pluck; filtered-saw + noise «bowed string» pad; detuned-reed harmonium; keep the existing graph and limiter.
- Synthesized ambience beds (original, licence-free): room tone (filtered brown noise), wall clock, shortwave static/heterodyne, rain — plus ambience bus, slider, reduced-mode handling, and the brief's phase bed map (§4.2).
- SFX round-robin (2–3 pitch/level variants per ID), wire the missing brief triggers (`ui_blocked`, doctrine/operation toggles, briefing rustle, memo stamp), and fix the `boom` turn≥5 inconsistency (`src/App.tsx:820`).
- Complete settings: master slider, title-screen sound toggle, separate overlay duck (−12 dB) vs reading duck, `visibilitychange` suspend/resume. *Impact: high; effort: medium.*

**Phase 2 — Free recorded assets (D16 free-first):** self-recorded foley (paper, stamp, typewriter, rotary phone — original, studio-credited) and CC0/public-domain foley/ambience from sources like Freesound (CC0 filter) or Wikimedia Commons, each row logged in `research/sources/` (same manifest pattern as portraits/places) and credited in `Credits.tsx`/`THIRD-PARTY-NOTICES.md`. No RTP audio of any kind (D16). *Impact: medium–high (real timbres for SFX/ambience); effort: low–medium.*

**Phase 3 — Original score (CEO-gated):** first revise the cue list for current content (brief line 3: 10 ending families, theatre, PREC). Then choose: (a) in-house original composition rendered offline with licence-verified free libraries (candidates to verify before use: CC0/PD libraries such as Versilian VSCO2 CE, CC-BY Salamander piano, Musopen PD recordings) baked to `.ogg`/`.m4a` behind a `manifest.ts` with the procedural engine as fallback/adaptive layer — brief §5.1 already specifies this drop-in design; (b) a credited volunteer or commissioned composer (brief §6.1 indicative €4–9k — a budget decision only the CEO can make; D16 restricts RTP spending, not original-music spending); (c) keep procedural-only and accept the ceiling. *Impact: highest for «music is bad»; effort/cost: highest.*

---

## 6. CEO decisions vs lead decisions

**Must be decided by the CEO:**
- Phase 3 path: commission/volunteer original score (budget, taste sign-off on motif and cue names — brief §8 open decisions) vs free-rendered in-house composition vs procedural-only ceiling.
- Priority of the audio pass relative to D18 seats (current recorded priority: D18 before D17; audio sits outside that ordering).
- Human listening availability (deferred 2026-12-18) and default sound-on-first-visit behaviour (brief §8.3, still open).
- Acceptance of CC0/PD recorded music-like material if proposed (D16 already permits credited PD/CC media; taste fit is the CEO's call).

**Can be decided by the lead (within existing brief/D16):** all of Phase 0–2 engineering (loudness script, `__gcAudio` + proof assertions, new procedural cues/voices, synthesized ambience, SFX round-robin and wiring fixes, settings completion, visibility handling), the cue-manifest refactor, tests, and doc updates. Self-recorded/CC0 foley and ambience with logged credits fall under D16 and need no new CEO decision.

---

## 7. Verification needed

1. **Post-fix offline loudness/true-peak render** (Phase 0 script) — currently no measurement exists at HEAD; the analytic ceiling test is not evidence of loudness. Do not quote LUFS for the current build until this runs.
2. **Human listening pass** on laptop speakers / headphones / phone (brief §7) — deferred by CEO; required before any «music is good/bad» claim in either direction.
3. **Proof audio assertions** via `__gcAudio`: pre-gesture no context, post-gesture running, cue matches every phase (incl. theatre, PREC, each epilogue family), mute playthrough, reduced-sound persistence across reload, 0 console errors.
4. **Distribution sanity checks:** `outcomeTone` across all 217 options (no `heavy` on trivial choices) and `tensionTier` across 300 seeded runs (not pinned at 0 or 2) — pure-function, cheap to add to `tests/audio-policy.test.ts`.
5. **If adaptive layers/stems are added:** drift test (sample-locked stems within 1 ms over a 5-minute loop) per brief §7 P1.
6. **Licence register rows** for every new recorded asset (origin, licence, URL, date, checksum) in `research/sources/` before merge; `npm run check` + `npm run proof` gate for any product change.

---

## 8. Bottom line

The audio *engine* is objectively healthier than the deep audit's 3/10 suggested (defects fixed, 22/22 tests green, mute-safe, autoplay-correct), but the audio *experience* is still procedural v0: one harmonic cell, four synth voices, one meter, six gameplay cues for the whole 1961–76 core, no ambience, no recorded assets, unmeasured loudness, and no E2E audio proof. That fully explains — as inference from code, not from listening — why the CEO perceives weak variety and quality. Rating **4/10, MAJOR**: recommend Phase 0 (objective loudness render + proof hooks) immediately, Phase 1–2 (engine variety + free recorded foley/ambience, D16-clean) as the lead's next audio block, and a CEO decision on Phase 3 (original score) before the next release candidate.
