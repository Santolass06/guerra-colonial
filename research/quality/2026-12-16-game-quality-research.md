# Research note — How game studios and researchers define quality (2026-12-16)

Question: the CEO said quality is contextual (well-made story, historical precision, fluidity, Suzerain-style animation, intriguing/relaxing/thoughtful music, interesting decisions with impact, accessibility, graphics, player satisfaction), that there is no objective standard beyond player-facing outcomes, and that the director should research what game studios use and adopt it.

Method: web search of industry production guides, practitioner essays, validated player-experience instruments, accessibility standards, and Torpor Games' own public development broadcasts about Suzerain.

## 1. Quality is plural: layers + thresholds
- Industry guides converge on splitting quality into layers, each with required evidence: **functional** (tests, save-state checks), **technical** (frame-time, memory, loading), **experience** (usability/playtest, pacing), **content** (dialogue, animation, audio, rewards review), **presentation** (art, sound, UI coherence). Quality gates must be defined before deep production; late polish cannot compensate for weak fundamentals.
  - https://bandurart.com/what-is-a-triple-aaa (2026-10-24)
  - https://www.observer.games/2026/11/26/aaa-video-game (vertical slice = representative playable sequence with near-final assets; QA begins with quality targets; defects ranked by player impact)
- Practitioner essay: quality is contextual but not meaningless — name purpose, expectations and constraints; define dimensions and thresholds per situation; a prototype and a release do not share the same quality model.
  - https://pashley.org/posts/thought-what-does-quality-mean (2015-01-24, updated 2026-07-29)

## 2. Definition of done and degree of done
- **Degree of Done (DD)**: a chart, signed off by discipline leads, that defines what "done" means at each stage (first pass / iteration / ship-ready) for each discipline; tickets and milestones carry a target DD.
  - Jenn Sandercock, "When is a task done? Let's Define the Finish!" https://jennsand.com/advice/degree-done (2025-07-28)
- **Quality is owned by the whole team, not only QA**: quality owners align early with the team on "what good looks like", validate work in and out of engine, triage and escalate; multiple definitions of quality coexist.
  - LeadDev, "Outputs vs Outcomes: Driving and defining quality in software development" https://leaddev.com/software-quality/outputs-vs-outcomes-driving-and-defining-quality-software-development (2022-03-24, slides PDF)

## 3. Pre-production defines the quality targets
- Game Producers Guide, "End of Pre-Production Requirements" (PDF): Definition of Production Value (desired final quality shown through reference material / benchmarks), Definition of Game Scope & Quality (how core-feature quality is measured — benchmark titles, quality matrix), Feature & Asset List classified must-have / should-have / nice-to-have, Art/Style Guide with reference benchmarks.
  - https://gameproducersguide.com/TEMPLATE-Pre-Production-Deliverables.pdf (2026-01-09)

## 4. Player-experience instruments (academic, validated)
- **Player Experience Inventory (PXI)** (Abeele et al. 2020; open access, validated with 529 players and 64 GUX experts): 10 constructs × 3 items, two levels.
  - Functional consequences: **Ease of Control, Goals and Rules, Challenge, Progress Feedback, Audiovisual Appeal**.
  - Psychosocial consequences: **Meaning, Curiosity, Immersion, Mastery, Autonomy**.
  - https://playerexperienceinventory.org/instrument
- **Playability model** (Sánchez, Zea, Gutiérrez 2009): playability = properties describing player experience; facets include Intrinsic, Mechanical, Interactive playability; usability alone is insufficient to evaluate games.
  - https://dl.ifip.org/db/conf/interact/interact2009-1/SanchezZG09.pdf
- Survey of 48 PX instruments / 63 components: no consensus on components; pick instruments deliberately and stay consistent over time.
  - https://journals-sol.sbc.org.br/index.php/jis/article/view/765 (Borges et al. 2020)

## 5. Game feel and juice (fluidity, pleasant animation, feedback)
- **Game feel** (Steve Swink, 2008): real-time control + simulated space + polish; polish = effects that enhance interaction without changing the underlying rules. Responsiveness first: a delay around a tenth of a second already feels sluggish.
  - https://eolt.org/articles/game-feel ; https://pathwisehq.com/learn/game-design/06-game-feel-and-juice
- **"Juice it or lose it"** (Jonasson & Purho, Nordic Game 2012): layering feedback without changing rules — tweening/easing with overshoot, squash & stretch, sound (the most cost-effective juice), particles, screen shake; caution: over-juicing buries signal, juice cannot fix input lag, shake/flash need accessibility options.
  - https://www.youtube.com/watch?v=Fy0aCDmgnxg ; https://gdad.wiki/wiki/sources/source-juice-it-or-lose-it
- IEEE survey "Designing Game Feel" (2021): game feel design is minute tuning of expected vs actual outcome of an interactive process; central to the design process.
  - https://researcher.itu.dk/ws/portalfiles/portal/91131028/TG3072241.pdf

## 6. Accessibility standards
- **Game Accessibility Guidelines** (industry + academia since 2012; Basic / Intermediate / Advanced). Relevant to us: let players progress through text at their own pace; interactive tutorials; clear simple language; readable default font size; highlight important words; text contrast options; never colour alone; summaries of progress in long narratives; simple narrative structure; allow narrative to be replayed. Four most-complained issues: control remapping, text size, colourblindness, subtitle presentation.
  - https://gameaccessibilityguidelines.com/full-list ; https://gameaccessibilityguidelines.com/basic
- **WCAG 2.1 AA**: text contrast ≥ 4.5:1 (normal text), ≥ 3:1 (large/bold text); cited by Google Playables design guidance.
  - https://w3.org/TR/WCAG21 ; https://developers.google.com/youtube/gaming/playables/certification/best_practices_design
- **Xbox Accessibility Guidelines** (XAG 109, 114): current objectives visible; progress overviews; revisit narrative (replay or written "story so far"); tutorials interactive; contextual UI explanation; critical UI text at lower-secondary reading level.
  - https://learn.microsoft.com/en-us/gaming/accessibility/guidelines
- Microsoft's litmus questions for any game: playable muted? in black and white? after a month away, does the player know where they are and what to do?
  - https://docs.microsoft.com/en-ie/windows/uwp/gaming/accessibility-for-games
- Cognitive accessibility literature review (2025): adjustable font/contrast, dyslexia-friendly option, slow pacing, pause/rewind/re-read, confirm irreversible actions, simple progression, adjustable difficulty, reminders and summaries.
  - https://link.springer.com/article/10.1007/s10209-025-01231-5 (2025-05-29)

## 7. Suzerain's own operating lessons (Torpor Games broadcasts, interviews)
- **Turn length**: originally 1 month per turn; changed to **4 months per turn** (12 turns = the 4-year term) because months restricted the narrative — "our conversations are essentially moments, internally called 'scenes'". (IndieDB Feb 2020)
  - https://www.indiedb.com/games/suzerain/news/february-monthly-report
- **Scale**: 350+ choices (~400 meaningful choices), 9 main endings + 25+ sub-endings, ~450k words at launch (later marketed at 1M+), team of 7, ~4 years. (articy showcase; Ata Sergey Nowak interviews)
  - https://www.articy.com/en/showcase/suzerain ; https://www.avclub.com/suzerain-interview
- **Narrative review by quarters**: they split Prologue + 12 turns + Epilogue + Summary into manageable quarters and reviewed/polished in passes. (IndieDB Feb 2020)
- **In-world feedback channels**: newspapers got distinct fonts and logos; government reports styled as confidential; codex grew into "an experience of itself"; news UI was re-prioritised after they noticed it mattered to feedback. (Steam news 2020-08)
  - https://store.steampowered.com/news/posts?appids=1207650&enddate=1597973398
- **Balance**: collected community save files on Discord to improve balancing; closed testing; "underpromise and overdeliver"; nothing committed before it passes testing. (Torpor broadcasts 2020, 2023)
  - https://www.torporgames.com/broadcasts-2020 ; https://www.torporgames.com/2023-broadcasts
- **Rizia**: war mechanics integrated with story; resource-increment UI shows turn-based additions/deductions; closed testing for balance and analytics. (Torpor 2023)
- **Ordinary citizen anchor**: the driver Serge became the people's symbol because a president has no everyday contact with normal citizens; macro politics needs a human anchor. (AV Club interview)

## 8. Adopted for this studio
1. Written **quality bar** per discipline with targets and evidence (plan/quality-bar.md), reviewed at gates; DD scale on tickets and milestones.
2. **Player-experience scorecard** adapted from PXI (10 constructs) + playability facets, run after each playable slice (CEO + other playtesters).
3. **Accessibility minimums** from GAG Basic/Intermediate + WCAG 2.1 AA + XAG 109/114 + Microsoft's litmus questions.
4. **Feel/juice standard**: responsiveness budgets, easing/transition timing, sound feedback per action, reduce-motion option; no juice as substitute for clarity.
5. **Historical rigour standard**: source log, fact-check pass, both sides authored with equal seriousness, fictional/divergent items flagged.
6. **Pre-production pack**: production-value references (Suzerain, HOI4), scope classification must/should/nice, art/style guide, cardinality. Vertical slice must represent final quality, not a throwaway prototype.

## Gaps / next research
- Specific Suzerain music/sound direction (composer James Spence; adaptive music) — to research for the music brief.
- Full accessibility audit checklist tailored to a text-heavy turn-based game.
- Game production reading list (Schell, Fullerton, Lemarchand, Swink, Heussner et al., Nicklin) — consult and note.
- Primary/secondary sources on the Colonial War (History Desk) — separate dossier.
