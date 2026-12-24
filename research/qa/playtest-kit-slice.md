# Playtest kit — Lisbon core, Books I–VI (1961–1976)

Updated: 2026-12-23. Owner: QA & Playtest. Purpose: collect the human evidence required by CC-1 G5/G8/G9 and `plan/quality-bar.md`. Automated Vitest/Playwright/audio runs are separate evidence and must not be entered as human observations.

## Build and telemetry

Record the exact commit and working-tree state before starting. Do not play an unlabelled or changing build.

```bash
cd /home/andresantos/Work/guerra-colonal
git rev-parse HEAD
git status --short
TELEMETRY_LOG="/tmp/guerra-ceo-playtest-$(date +%s%N).jsonl" VITE_TELEMETRY=1 \
  npm run dev -- --host 127.0.0.1 --port 4194 --strictPort
```

Open `http://127.0.0.1:4194`. Save the printed telemetry path with the results. Use a fresh log for every session; never reuse a QA/automation log. Export any save you want to keep before changing browser profile or site data. Production, Pages and Android builds are not sources of dev telemetry unless explicitly built with telemetry enabled.

## Session A — directed interaction pass

Play turns 0–2, then stop; a full campaign is not required for this pass. The facilitator should not explain the interface unless the player asks. Record asks, hesitations, misclicks and recovery separately.

| ID | Task | Proposed target — CEO confirmation required | Observed result / time / misclicks |
|---|---|---|---|
| A1 | Start «Novo Governo», read the prologue and reach the first briefing. | Reach it unaided; record any unclear label. | |
| A2 | After 15 minutes, explain the current decision, what you control and two possible consequences. | All three explained in your own words (`plan/quality-bar.md` §2). | |
| A3 | In the War Room, open a request letter, answer it and use the reserve bridge to explain the cost. | Correct cost and timing explained without facilitator help. | |
| A4 | Find «Política fiscal», compare Aliviar/Manter/Aumentar for Empresas and Populações, and explain when the revenue arrives. | Next-quarter timing and Economy dependence explained correctly. | |
| A5 | Choose a forces preset, inspect fine-tuning, set a contingent and plan an available operation. | No invalid plan submitted; forecast and requirements understood. | |
| A6 | In the Theatre of Operations, identify the current phase, one callout, the legend and the outcome; pan/zoom with drag, wheel, arrows, +/−/0 and the enlarged map. | Every requested element found; no keyboard trap or unreadable control. | |
| A7 | Open the report, Journal and strategic map; find one earlier choice and its consequence, then switch all four map layers and read the text alternative. | Choice, consequence and layer meaning found unaided. | |
| A8 | Reload and use «Continuar»; repeat with an unfinished War Room draft. | Same slot, turn, phase and draft restored; no silent loss. | |
| A9 | In Settings, try text size, reduced motion, mute (M), music/effects sliders and reduced sound; then restore your preferred settings. | Every control operable and its effect perceived; record audio comments separately. | |
| A10 | Repeat one critical path keyboard-only and, if available, at 390 px with 132% text. | Complete path, visible focus, no horizontal page scroll or lost control. | |

The numeric/behavioural targets above are proposals, not agreed CC-1 thresholds. The CEO must accept or change them before the final G9 sign-off; blank observed cells are intentional.

## Session B — full campaign and ending

Play from a new campaign to one ending, across turns 0–34: 24 quarterly turns (1961–68), six annual turns (1969–74), then either a 1974 ending or the five PREC periods (1974–76). Also try «A História Original» separately if guided-mode comprehension is being evaluated; it uses a separate save.

Record:

- ending and arrival path, successor, final reserves and the choices that most shaped the result;
- any repeated operation, unclear cost, unexpected delay, contradictory letter/report, dead control or soft-lock;
- theatre-map readability and navigation at each operation, especially dense callout clusters;
- fiscal choices and whether Economy/revenue/indicator effects felt understandable and consequential;
- PREC decisions: whether the absence of war orders and frozen Treasury is understood;
- active playing time, pauses, facilitator interventions, browser/OS, viewport, text scale and input method;
- console errors and screenshots of defects, with reproduction steps.

## Short PXI scorecard

Rate each statement from 1 (strongly disagree) to 7 (strongly agree), after Session B. This covers the ten constructs in `plan/quality-bar.md` §5; it is an adapted short form, not a claim of a validated full PXI administration.

| Construct | Statements — record one rating for each of a/b/c |
|---|---|
| Ease of control | a) I could find the government levers. b) Controls responded as expected. c) I could recover from mistakes. |
| Goals and rules | a) I knew what the Head of Government could do. b) I understood each decision's stakes. c) Reports explained the rules' effects. |
| Challenge | a) Decisions involved real trade-offs. b) Difficulty came from consequences, not confusion. c) Failure taught me something useful. |
| Progress feedback | a) Reports showed consequences. b) Letters connected later events to earlier choices. c) Maps/indicators helped me understand the situation. |
| Audiovisual appeal | a) The visual presentation held together. b) Motion supported reading. c) Music and effects suited the game. |
| Meaning | a) Choices felt connected to real people. b) Costs felt significant. c) Both sides of the conflict were treated seriously. |
| Curiosity | a) I wanted to see the next consequence. b) Characters made me want to continue. c) I wanted to try another path. |
| Immersion | a) The period world held together. b) Language and documents felt coherent. c) Interface or audio never broke the world for me. |
| Mastery | a) I learned how the systems interacted. b) My later decisions used that learning. c) I would play differently next time. |
| Autonomy | a) Several approaches felt viable. b) I could express a political/doctrinal preference. c) The game respected my chosen path. |

Open questions:

1. Which decision was hardest, and was the difficulty fair?
2. Which consequence arrived late, surprised you, or failed to arrive?
3. Where did you misclick or not know what to do next?
4. What pulled you out of the world: language, history, numbers, UI or sound?
5. What did you try to do that the game did not allow?
6. Which map or screen was hardest to interpret, and why?
7. One scene/line to cut and one to expand.

## Audio listening sheet

Use the actual output device you would normally play on. Record device, volume range and any hearing/accessibility constraints you choose to disclose. For title, briefing, scene, War Room, theatre, report, PREC and ending: note cue audibility, transitions, repetition/fatigue, speech-independent information, SFX clarity, mute/reduced-sound behaviour and overall taste. Objective LUFS/true-peak/scheduler results do not answer these questions.

## Evidence package

Attach: exact commit/dirty-state list; session start/end and active time; environment; A1–A10 observations; ending/path; 30 PXI ratings; audio sheet; defect screenshots/reproduction steps; optional exported save; telemetry JSONL path and SHA-256. Classify the log as human, automation or mixed before using it. Never edit a log to make it look human; preserve contaminated/mixed logs and exclude them from human-evidence totals.

## Current limits to evaluate, not pre-judge

- Audio is procedural Web Audio, not a recorded final score; human listening and musical-taste approval remain open.
- Maps are deliberately schematic and theatre-wide, not province-level tactical simulations.
- English has per-item Portuguese fallback with notices; the personal epilogue remains PT-only with an explicit notice.
- External rights/source clearance, manual screen-reader testing, visible Tauri/device checks and non-Chromium/real-mobile validation remain separate open gates.
- The earlier crash was not reproduced and its root cause is undetermined; report any recurrence with the exact build and steps.
- Other seats and eras are outside this core playtest. This kit does not mark CC-1 closed.
