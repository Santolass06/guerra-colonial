# Quality bar — v0 (director's proposal)

Date: 2026-12-16. Owner: Studio Director. Research: research/quality/2026-12-16-game-quality-research.md.
Status: draft for the Product Bible; the CEO does not write this document — the director researches, writes and answers for it.

## 1. What "maximum quality" means for this game (CEO brief)
A well-made story; when following the historical model, **precise** — well-researched events and characters; a fluid game that makes sense and runs well; pleasant, beautiful animation in Suzerain's style; intriguing, relaxing, thoughtful music; important beats, interesting decisions, interesting dynamics, decisions with impact. Player-facing outcomes: **fun, fluidity, accessibility, graphics, player satisfaction**. Everything is contextual.

## 2. Quality layers and the evidence we require
| Layer | Question | Evidence we accept |
|---|---|---|
| Functional | Do the rules, saves and endings work? | Automated simulation tests, invariant checks, deterministic replays, save/load round-trip, all endings reachable in test runs |
| Technical | Does it run well? | Response budget: UI action to visual response under 100 ms; 60 fps animations on target hardware; cold start under 5 s desktop; no console errors; measured, not assumed |
| Experience | Is it clear, fair, fluid, fun? | Playtest observations + PXI scorecard after each playable slice; new-player test: after 15 minutes the player can say what they are deciding and why |
| Content | Is the writing, history, art and audio right? | Source log per historical claim; fact-check pass; both-sides editorial review; style sheet; no typos/orphans; art/audio sign-off against the style guide |
| Presentation | Does it feel like one coherent world? | Review builds against style guide and benchmark references (Suzerain, HOI4, period documents); motion and sound review |

## 3. Degree of Done (DD)
Used on every ticket and milestone, signed off per discipline:
- **DD0** concept; **DD1** blockout/prototype; **DD2** first playable pass; **DD3** feature-complete quality; **DD4** release-ready.
A milestone fixes the required DD per discipline. No item reaches DD3 on "it works on my machine" — it needs its layer's evidence.

## 4. Gates
- **G0 Vision** — Product Bible approved (vision, pillars, seats/eras map, tone, editorial stance).
- **G1 Pre-production exit** — production-value references, scope classification (must / should / nice), style guide, content pipeline, core-loop prototype proves the loop.
- **G2 Vertical slice** — 1961–62 Lisbon slice at near-final quality in every layer (this is the CEO's first hands-on).
- **G3 Alpha** — content and systems complete, rough edges allowed.
- **G4 Beta / content lock** — bugs and balance only.
- **G5 Release** — accessibility audit passed, endings verified, performance verified.

## 5. Player-experience scorecard (adapted from PXI, Abeele et al. 2020)
Ten constructs, three items each, 7-point scale; run after every playable slice (CEO first, then external testers when available):
| Construct | What it means in our game |
|---|---|
| Ease of control | Finding and using the levers (budget, ministers, orders, operations) is clear |
| Goals and rules | The player understands what a Head of Government can and cannot do, and what is at stake |
| Challenge | Decisions feel hard because of trade-offs, not because of confusion |
| Progress feedback | Monthly reports, newspapers, theatre boards and indicators show the consequence of choices |
| Audiovisual appeal | Suzerain-grade UI, portraits, motion, music |
| Meaning | Choices resonate: 1961 Portugal, real people, real costs |
| Curiosity | The player wants to see what happens next (scenes, consequences, endings) |
| Immersion | The fiction holds: no anachronism, no broken fourth wall, period voice |
| Mastery | Learning the system changes outcomes; expertise is rewarded |
| Autonomy | Multiple approaches are viable; the player can express a doctrine or a politics |

## 6. Accessibility minimums (from GAG, WCAG 2.1 AA, XAG)
- **Text**: readable default size, adjustable scale, body contrast ≥ 4.5:1 (large ≥ 3:1), never colour alone, sans-serif option, dyslexia-friendly option, important words highlightable, glossary/codex for period terms.
- **Pacing**: turn-based, no timed decisions; text advances at the player's pace; re-read log.
- **Memory**: "story so far" summaries, event log, objectives/status always visible; saved game states where a player returning after a month knows where they are and what to do next.
- **Motion and sound**: option to reduce or disable motion, shake and flashes; fully playable muted (all information also visual/text).
- **Input**: complete play with keyboard only; visible focus; no precision clicking.
- **Colour-blindness**: palette tested; settings preview where feasible.
- **Difficulty**: contextual difficulty settings; irreversible decisions warned and confirmed; failure teaches instead of blocking.

## 7. Narrative and historical rigour standard
- Every historical claim in an event, dialogue or number links to a source id in the History Desk dossier; fictional or divergent content is flagged as such.
- Real people are written from the documented record; only documented words are put in their mouths; fictional characters are registered in the character bible.
- **Both sides**: Portuguese state and Armed Forces, and the liberation movements (PAIGC, MPLA, FRELIMO, others), each authored with equal seriousness and their own logic; operations (Mar Verde, Nó Górdio, etc.) and personalities on both sides are first-class content.
- **No happy path**: every major path carries real costs; endings are consequences, not rewards.
- **Language**: PT-PT; period register without unreadable archaism; style sheet; all strings externalised with ids (English later without rewriting).

## 8. Music and sound standard
- Brief: intriguing, relaxing, thoughtful; adaptive layers by context (map, cabinet, reports, crisis); clean transitions; no clipping; loudness targets set at production.
- Sound is the most cost-effective feedback (Jonasson & Purho): every meaningful action gets a proportional, distinct cue.

## 9. Per-discipline "done" — first cut
- **History Desk**: claim + source + confidence + reviewer sign-off.
- **Writing Room**: scene/event passes style sheet, fact-check, branch/flag validation, no orphan references.
- **Game Design**: rule documented, numbers tuned against batch simulations, decision has visible consequence within N turns.
- **Art & Interface**: matches style guide, motion timing/easing set, responsive at target sizes, accessibility pass.
- **Sound**: cue exists for action, loudness checked, mute-safe.
- **Engineering**: simulation tests green, UI proof run, no console errors, response budget met.
- **QA**: layer table checked, evidence attached, defect severity by player impact.

## 10. Review cadence
- Quality scorecard after each playable slice.
- Retrospective + lessons entry after each gate.
- Fact-check and editorial review per content batch, not at the end.
