# Lessons log

| Date | What happened | Root cause | Change made |
|---|---|---|---|
| 2026-12-16 | Treated "é por diversão" as a warning that the Colonial War must not be trivialised and lectured the CEO about it. | Read a caveat instead of asking what the CEO actually enjoys. | Charter corrected: the CEO deeply studies the Colonial War — both sides, operations (Mar Verde, Nó Górdio), personalities; standard is rigour and distinct play on both sides; no moralising framing. |
| 2026-12-16 | Told the CEO "maximum quality needs a written standard" as if the CEO should supply it. | Pushed a director's job up to the CEO. | Researched industry/academic practice (research/quality/2026-12-16-game-quality-research.md) and drafted plan/quality-bar.md; quality bar owned by the director. |
| 2026-12-16 | Planned to end every update with a request for feedback. | Unlike a human studio, the CEO is at the computer but asked not to be pinged for everything. | Feedback protocol: research first; batch asks; ask only when a product/taste decision blocks work or a playable slice is ready. |

| 2026-12-16 | Narrator and outcomes slid into informal "tu" while the game frame addresses the player formally; dialogue used "o senhor" to the President of the Council. | No written voice rule while drafting fast. | Narration is formal third person (never "tu"); ministers address the President of the Council as "Vossa Excelência"; style sheet lives in research/writing/2026-12-16-dramaturgy-review.md. |
| 2026-12-16 | Endings asserted outcomes (schools, Code, students) that contradicted flags from other paths. | Paragraphs written once, not composed from state. | Endings compose their key paragraph from flags; any sentence naming a choice-outcome must check the flag. |

| 2026-12-16 | Save loader trusted JSON shape: a corrupt save crashed the whole app to a blank page; modals lacked focus traps; new game wiped saves without confirmation. | Persistence and overlays built for the happy path only. | Shape validator + ErrorBoundary + corrupt notice; shared Modal with focus trap; confirm dialog; new game persisted immediately; QA checklist in research/qa. |

| 2026-12-16 | First playable was too dry: no dialogue, no faces, automatic consequences, opaque budget effects, visible coup number, AO90/post-AO mixture, modal scroll chaining. | Playable slice validated systems and history but not the experience layer; no CEO playtest before. | CEO feedback adopted: beat-by-beat dialogue + portraits + days-later interludes; transparent allocation; % doctrine/branches; hidden coup score; pre-AO test; help legend; save/menu buttons; archive fixed and cross-linked. |
| 2026-12-16 | Replied to CEO feedback by silently starting a large refactor instead of discussing it first. | Treated conversation as backlog. | Rule: read back the feedback, state agreements/disagreements/priorities, then execute; give small briefings with evidence. |

## Open watch-items
- Never present remembered facts (history, tools, studios) as verified; go to sources.
- Keep docs in English per the interview rule; talk to the CEO in Portuguese.
