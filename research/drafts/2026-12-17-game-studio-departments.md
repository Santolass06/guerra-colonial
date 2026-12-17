# Game studio departments and refined cell map for this micro-studio (research draft)

Date: 2026-12-17. Author: Studio Operations / Research subagent. Status: **draft for the Lead — not applied; no other file was edited.**
Repo inputs read: `AGENTS.md`, `plan/agent-playbook.md`, `plan/studio-charter.md`, `plan/roadmap.md`, `plan/a11y-audit.md`, `plan/desktop-packaging.md`, `research/sources/2026-12-16-rtp-licensing.md`, `tests/agent-docs.test.ts`.
Method: desk research on industry sources (all URLs in §6, accessed 2026-12-17). Sentences carrying **[S#]** report what those sources say; anything labelled **Recommendation** is this desk's proposal for Guerra Colonial, not an industry fact.

## 1. What a typical game studio has (from research)

| Department / discipline | What it owns | Typical roles / specialisms | Sources |
|---|---|---|---|
| Production / Project Management | "Making sure the game gets made": prioritisation, progress measurement, driving decisions, communication, unblocking — without making the content or creative decisions itself; titles vary (producer, PM, programme manager, product manager, scrum master, operations manager) | Producer, associate/senior/executive producer; producer/PM merge in smaller teams; in multi-project studios, producers coordinate across department leads; final-bug-push "triumvirate" of producer, lead engineer, lead test with producer as tie-breaker | [S6] [S7] [S4] [S32] [S33] |
| Game Design (systems, level, narrative) | Rules, systems, levels, progression, balance, choices and consequences, how narrative is delivered through play | Systems/economy designer, level designer, narrative designer, UX designer; separate from writing in larger studios | [S12] [S13] [S29] [S1] |
| Art (concept, 2D/3D, animation, VFX, UI/UX) | Visual identity and all player-facing visuals: concepts, characters, environments, UI, motion, effects | Concept artist, 2D/3D artist, technical artist, animator/rigger, VFX artist, UI artist; in tiny teams artists often also make marketing/web visuals | [S29] [S28] [S27] |
| Engineering / Programming (gameplay, tools, engine, build/release/DevOps) | Turns design and art into a working, maintainable build: gameplay, engine, tools, UI implementation, build health, platforms | Gameplay, engine, tools, UI/UX, backend/AI programmers; build engineering/DevOps; indie generalist handles gameplay, UI, tools, installer | [S29] [S28] [S30] |
| Audio (sound design, music, voice) | Music, SFX, ambience, voice, audio implementation and mixing | Composer/music director, sound designer, audio programmer, voice designer/director, foley, audio QA; audio staffing can be milestone-based/external | [S29] [S31] |
| QA (functional, compatibility, localisation QA, playtest/research) | Finding defects before players do: functional, regression, compatibility, compliance/certification, performance, usability, accessibility and localisation testing; playtests with real players | One generalist QA at small studios (e.g. Failbetter: all planning + testing alone) vs 30–43 person departments and specialised teams (certification, compatibility, localisation, UX, automation) at larger ones; QA should be impartial and involved from the outset | [S8] [S9] [S36] |
| Narrative / Writing | Characters, dialogue, arcs, theme, tone, lore, in-world text, branching script; shares the story deliverable with design | Writer, narrative designer (bridge between design and narrative, implements story in engine), narrative lead/director, world builder/lore master; writers' rooms adopted from TV | [S12] [S13] [S14] [S15] |
| UX Research / Accessibility | Understanding whether real players understand and can use the game; removing unnecessary barriers for vision, hearing, motor, cognitive (and speech) needs | Games user researcher (playtests, usability tests, interviews, observation, telemetry); accessibility specialists; IGDA GASIG: think accessibility early, use good-practice guidelines, involve people with disabilities — lived-experience testing has no substitute | [S16] [S17] [S18] [S19] [S39] |
| Marketing / PR / Community | Reaching and growing the audience: store page, wishlists, trailer, announcements, press/creator outreach, community channels and moderation | Marketing manager, PR, community manager (can span social, PR, moderation, customer service, events in small teams); indie founders often do it all-hands-on-deck; PR agencies are a budget line many indies cannot afford | [S26] [S34] [S27] [S28] |
| Publishing / Business Development | Funding, business model, distribution deals, platform/store relationships, portfolio and governance | Business development manager, release manager, studio manager; self-publishing is common (27% of IGDA DSS 2023 respondents were primarily self-publishing independents) | [S29] [S1] [S21] |
| Finance / Legal / Licensing | Contracts, IP licences (music, likeness/names, engines, adaptation), publishing agreements, EULA, credits, age ratings; in small studios handled by founders with external advisers | Licences specify scope, territory, term, royalties, sub-licensing; IGDA crediting rules (30-day threshold, contractors qualify, credits in game and not locked/hidden); IARC questionnaire for digital-only ratings, certificates for physical; ratings needed before platform certification | [S21] [S3] [S20] |
| Data / Analytics | Turning play/telemetry data into decisions: funnels, retention, balance, A/B tests, playtest metrics | Analyst; listed under production competences and QA ("analytics testing") in role taxonomies; user researchers use telemetry to check whether the experienced game matches the designed one | [S29] [S17] [S31] |
| Localisation | Making the product fit a locale: translation plus implementation, testing, editing, fixing; glossary/style guide, linguistic QA (LQA), voice-over production, master-up sign-off | Translators, LQA testers (mix of strong linguists and players), voice talent/director; translation is a common freelance specialism (17% of freelancers in IGDA DSS 2023) | [S2] [S1] |
| HR / Recruiting / Operations | Hiring, contracts, onboarding, people admin, resource planning; IGDA DSS 2023 groups admin/support/monetisation (incl. marketing, community management) at 6% of respondents; HR appears in studio resource-sync meetings | HR manager; studio manager/governance; in small studios the founder/producer does it | [S1] [S4] [S29] |
| IT | Internal technical support: networks, hardware, security, tooling infrastructure | Technical support/IT is a small separate support role in larger organisations (IGDA DSS 2015–16) | [S40] |
| Customer Support | Player-facing help: tickets, refunds, account issues, bug reports, FAQ | Often folded into community management or LiveOps in small teams | [S32] [S34] |
| LiveOps | Post-release operation of a live game: content/event calendar, offers, A/B tests, analytics/community/support feedback loop | LiveOps manager, designer, analyst; a games-as-a-service function, not a given for premium single-player titles | [S32] |

### How structure scales

| Scale | Shape reported in sources | Sources |
|---|---|---|
| Micro / indie (1–10 people) | Few titles, many hats: one person covers several functions; artist may do marketing art/web; sound started early; project manager + QA + release/infra can be combined, but combining roles from different departments (artist/dev, QA/dev, designer/dev, manager/creative) is warned against; outsourcing art/music/localisation common | [S11] [S27] [S28] [S1] |
| AA / mid-size (roughly 11–50+) | Dedicated discipline leads appear and a producer layer coordinates dependencies; adjacent roles still merge; work moves to multi-disciplinary teams around features | [S4] [S5] [S27] |
| AAA (100s) | Deep specialisation and layered production; separate QA specialisms, marketing/PR, legal, HR, IT and support functions; more hierarchy and bureaucracy, slower but deeper specialisation | [S8] [S27] [S1] |
| Multi-project studio | Structure evolves: team-based → departmental → matrix; matrix is powerful but conflict-prone and needs strong leadership, shared goals and clear communication | [S4] [S10] |

### Core principles that recur in the sources

1. **One accountable owner per function.** Everyone should know who has final control over each discipline from the start, even when one person wears several hats [S27][S11]; producers protect independence by not belonging to a craft department [S11].
2. **Production is the scheduling/risk glue.** Production makes sure work and decisions happen on time but does not make the content itself; scope, schedule, dependencies, communication and unblocking are its job [S6][S7][S33].
3. **QA is independent and starts early.** Quality is the whole team's responsibility; QA should be structurally impartial (at BioWare, QA reports into its department, not the project) and involved from concept/pre-production onward; non-programmers test [S9][S36][S28][S8].
4. **Writing and design share the story but not the authority.** Writing owns characters/theme/tone; design owns choices/consequences/branching/mechanics [S12][S13].
5. **Accessibility and localisation are designed in early.** "Think about accessibility early" and involve disabled people; localisation needs a glossary/style guide, localisation-ready code and LQA before master-up [S18][S19][S2].
6. **Marketing starts early.** Steam requires a Coming Soon page live at least two weeks before release; store review typically takes 3–5 business days (submit ≥7 days ahead); at least one trailer must show real gameplay; wishlists grow from an early store page [S22][S23][S24][S25][S26].
7. **Legal/licensing/credits/ratings are settled before shipping.** Get licences (music, likeness, names, engine) before use; credit people in-game, unobstructed; acquire age ratings before certification [S21][S3][S20].
8. **Post-launch is a pipeline, not an end.** Patches, updates, localisation updates and (for live games) events need an owner; live-service functions are optional for premium single-player games [S2][S32].

## 2. Current studio map — standard functions vs the cells we already have

Current cells per `plan/agent-playbook.md` §3 and `plan/studio-charter.md`: Verification & Planning Agent, Exhaustive Hypothesis Tester, Game Tester (QA & Playtest), History Desk, Writing Room, Game Design, Art & Interface, Engineering, Localisation, Sound & Atmosphere, Research/Assets (RTP/media). Roles: CEO (André Santos) and Lead (Studio Director role internally).

| Standard function | Current owner / cell | Coverage | Gap or overlap |
|---|---|---|---|
| Production / Project Management | Lead ad hoc; Verification & Planning writes milestone plans; `plan/roadmap.md` owned by Studio Director | Partial | **No owner for schedule, risks/dependencies, gate calendar, release/packaging/signing, storefront readiness.** Planning cell is explicitly forbidden from touching product/docs; Lead carries it informally |
| Game Design | Game Design | Covered | Simulations vs QA scripts (`scripts/qa/`) boundary fuzzy |
| Art | Art & Interface | Covered | Row allows `src/audio/` when assigned → overlaps Sound & Atmosphere; no owner for store capsule/trailer art later |
| Engineering / Tools / DevOps | Engineering (`src/`, `tests/`, `scripts/`) | Covered | **No CI** (no `.github/`), no named owner for build reproducibility, version stamping, cross-platform release builds/signing |
| Audio | Sound & Atmosphere (`plan/sound-brief.md`, `src/audio/`); Art & Interface may touch `src/audio/` | Covered with overlap | **Overlap** on `src/audio/`; **no recording supervision, cue-sheet/credits or session-rights duty** for when recorded score/radio replaces procedural audio |
| QA (functional, regression, compatibility, localisation QA, playtest) | Game Tester, Exhaustive Hypothesis Tester, Verification & Planning | Strong | Three QA-ish cells are distinct lenses, but Game Tester also carries UI/UX/a11y; **no owner of a playtest metrics baseline** from `scripts/qa/` |
| Narrative / Writing | Writing Room | Covered | Draft locations (`research/drafts/`) vs assigned PT content files; no explicit style-sheet ownership |
| UX Research / Accessibility | Implicit in Game Tester + automated `scripts/a11y-audit.mjs` | Partial | **No manual a11y checklist, onboarding/clarity/legibility review, or a11y features list.** `plan/a11y-audit.md` itself lists remaining limits (real screen reader, chart alternatives, captions) |
| Marketing / PR / Community | None | **Missing (later)** | No store page, trailer, devlog, community or wishlist owner |
| Publishing / Business Development | CEO decides; Lead writes briefs | Covered for self-publishing | No publisher; Business Development is not needed as a cell |
| Finance / Legal / Licensing | CEO signs/pays; Research/Assets writes licence notes; RTP memo exists | Partial | **No standing rights/credits register, IGDA-style credits list, privacy/no-telemetry statement, age-rating questionnaire or EULA/store-legal owner** |
| Data / Analytics | Game Tester reports, `scripts/qa/` harnesses, `proof/summary.json` | Partial | No standing metrics baseline or owner (and no telemetry by design in `plan/desktop-packaging.md`) |
| Localisation | Localisation (`en.ts`, parity/fallback tests) | Covered, under-named | **Rename/refine to Localisation & LQA**: include EN in-context playback/overflow/typography sign-off and PREC/EN modules; scope today only says `src/content/era1961/en.ts` |
| HR / Recruiting / Operations | None; Lead briefs subagents, CEO owns budget | Not applicable | Not a gap; do not create |
| IT | None; Lead + Engineering | Not applicable | Not a gap |
| Customer Support | None | Missing (later) | Only relevant after a public demo/release |
| LiveOps | None | Not applicable | Premium single-player, fully local, no telemetry; revisit only if the model changes |

**Top gaps found (all in the "who owns delivery and release" layer, not in craft):** (1) Production & Release Management; (2) Legal, Publishing & Licensing (rights, credits, ratings, privacy); (3) UX & Accessibility beyond automated audit; (4) Localisation QA with an explicit sign-off; (5) playtest metrics and Tools/DevOps folded into existing cells; (6) Marketing/Community/PR and Customer Support named as later, trigger-based.

**Overlaps to remove:** Art & Interface vs Sound & Atmosphere on `src/audio/`; Game Tester vs a future UX/a11y reviewer on accessibility; "code only when assigned" ambiguity in Game Design/Art rows; Localisation's file scope now narrower than the actual EN work (PREC, i18n).

## 3. Refined department map recommendation for this micro-studio

Rules applied (**Recommendation**): there are only two people in the studio — CEO (vision, taste, budget, signatory, accounts) and AI Lead (Studio Director / Head of Studio). Cells are briefed subagents, not staff. No new cell without (a) a concrete near-term job listed below, (b) a report folder, (c) a default "may touch / never touch" boundary. Author never approves its own work; review-only cells never edit product code, tests or product docs. Keep what already works; add 3 standing cells, fold 4 duties, defer 2 cells, declare 4 functions not applicable.

### 3.1 Standing cells NOW

| Cell (status) | Mandate + concrete near-term job | When to spawn | Deliverable | May touch → must NEVER touch |
|---|---|---|---|---|
| **Lead — Studio Director / Head of Studio** (existing, made explicit) | CEO interface (PT pre-AO90 briefings, batched asks), onboarding of every session/subagent, vision→plan, gate decisions, integration, final verification, commits; producer of record only when no Production brief is open. Near term: brief Production & Release and Legal cells; keep `CONTEXT`/`lessons`/`decisions`/`README` current | Always | Briefings, integrated commits, docs updates | Everything for integration → must never commit as "Studio Director", never replace independent verification with self-review |
| **Production & Release Management** (NEW) | Schedule, gate calendar, risk/dependency log, build/release/packaging/signing tracking, versioning, release notes, technical storefront-readiness checklist. Near term: `plan/release-checklist.md` for v0.2 + desktop/web distribution gap list (signing, Windows/macOS builds, CI), gate calendar agreed with Verification & Planning | Standing; every milestone, packaging or release task | Schedule/risk log, gate evidence checklist, release notes draft | `plan/release-*.md`, `plan/production-*.md`, `research/ops/` → never product code/tests, never git, never licence sign-off or creative calls |
| **Legal, Publishing & Licensing** (NEW) | Rights/credits/licence register; audit third-party terms (portraits, places, fonts, RTP outbound links, dependencies); IGDA-style credits list; privacy/no-telemetry statement and EULA position; IARC/PEGI pre-questionnaire; legal check of store copy. Near term: rights/credits register + credits draft + v0.2/Steam gap list | Standing; on every new asset, licence question, store/release prep | Register, gap list, drafts in `research/sources/` | `research/sources/`, `plan/publishing-*.md` → never sign, never email partners/RTP, never edit product copy/code; flag legal questions for CEO/real counsel instead of asserting |
| **Verification & Planning Agent** (existing) | Independent audit of done vs verified; plan with milestones, gates, owners, evidence, exit criteria. Near term: audit Teatro rollout and v0.2 gate against evidence | Standing at checkpoints and before new blocks | `plan/verification-plan-YYYY-MM-DD.md` | Only its plan/report file → never product code/tests/docs |
| **Exhaustive Hypothesis Tester (QA Explorer)** (existing) | Systematic all-choices/combinations/edge/incoherence testing on a pinned commit. Near term: PREC duplicate-decision contradictions and invalid theatre-plan states from Game Tester Part II; new theatre ops | Standing, in parallel, pinned snapshot | Evidence-backed report + proposals in `research/qa/` | `research/qa/`, `scripts/qa/` → never product code/tests/docs |
| **Game Tester (QA & Playtest + metrics baseline)** (existing, refined) | Independent player runs, regression, coverage matrix, balance findings, language-switch/EN playthrough, **metrics baseline** (ending distribution, choices/ops/scenes coverage, run length/reading-load proxies from harness). Near term: re-test Part II fixes; record metrics baseline from `scripts/qa/` and proof; EN natural run with Localisation & LQA | Standing; every milestone and gameplay/content/UI change | `research/qa/YYYY-MM-DD-game-tester-report.md` + metrics snapshot | `research/qa/`, own QA scripts → never product code/tests/docs |
| **UX & Accessibility** (NEW, review-only) | Manual a11y checklist + heuristic review: onboarding and first 15 minutes, clarity of consequences, legibility, cognitive load, keyboard/screen-reader semantics, colour not sole carrier, reduced motion, 132%/200% text; store a11y features list. Near term: close `plan/a11y-audit.md` remaining limits (manual checklist, screen-reader walkthrough script for CEO, chart alternatives, captions policy) | Standing at UI/content changes and milestones | `research/ux/YYYY-MM-DD-ux-a11y-review.md` with severity + retest | `research/ux/`, `research/qa/` → never product code/tests/docs; must state that heuristic/AI review does not replace testing with disabled people [S19] |
| **History Desk** (existing) | Chronology, institutions, numbers, sources, fact-check, both-sides care. Near term: PREC dossier §7 open verification items; fact-check theatre batch 2 | New era/chapter/operation/event, fact-check, sourcing | Sourced dossier with confidence markers in `research/history/` | `research/history/` → never product code |
| **Writing Room** (existing) | Events, dialogue, characters, newspapers, letters, endings, alt events, in-world text; owns voice/style sheet. Near term: theatre batch 2 (Viriato, Grifo, Marosca), remaining PT scenes/alt events/private/bond text | Batch authoring, dramaturgy pass, style questions | Drafts or assigned PT content | `research/drafts/` by default; PT content files only when explicitly assigned → never EN files, tests or sim code unless assigned |
| **Game Design** (existing) | Rules, economy, war/theatre model, balance, endings, spec with simulation evidence. Near term: deeper H1 balance pass spec, theatre rollout rules for the remaining 10 operations, troop-cap/economy decisions | New mechanic, balance tuning, endings, economy | Design doc in `plan/`, simulation evidence | `plan/*.md` design docs, `scripts/design/` or read-only QA harness → never product code unless assigned, never `src/content` PT |
| **Art & Interface** (existing, tightened) | Visual direction, UI components/CSS, maps, portraits/illustration policy, typography, motion. Near term: visual benchmark sheet, portrait/illustration direction, motion polish, overflow/visual fixes | New screen/animation/map/visual issue, a11y/visual polish | Implemented UI + screenshots/a11y pass | `src/ui/` (incl. `styles.css`), assigned visual assets, docs → never `src/audio/` (removed), never `src/sim/` or PT content |
| **Engineering** (existing, + Tools/DevOps duty) | Engine, UI wiring, bug fixes, tests, build/tools/CI, reproducible builds, version stamping. Near term: Part II fixes, CI workflow running `npm run check` + build, release build/version-stamp script, test maintenance | Engine/UI implementation, bug fix, refactor, tooling | Code + tests + build; runs `npm run check` | `src/` (incl. `src/audio/` when assigned), `tests/`, `scripts/`, `.github/` → never commit/push, never change design/balance or PT copy unilaterally |
| **Localisation & LQA** (existing, renamed/refined) | EN translation, glossary/terminology, per-item fallback integrity, overflow/typography checks, EN in-context sign-off. Near term: remaining scripted scenes, alt events, theatre scenes, archive, private scenes/notes, bond notes; EN LQA checklist; EN proof run with Game Tester | EN batch or content/UI string change; release | Translations + LQA report/sign-off | `src/content/era1961/en.ts`, the PREC EN module, `src/i18n.tsx` only when assigned, assigned `tests/i18n*.test.ts` → never PT content files, never `src/sim/` |
| **Sound & Atmosphere** (existing, + recording supervision when recorded audio begins) | Score/SFX brief, procedural audio, cue sheet, listening pass; supervise recording sessions when recorded cues/radio/VO start (script, session plan, file format, credit list). Near term: listening pass vs generators; recorded-audio cue list + rights/credit notes with Legal cell | Score/SFX brief or implementation; first paid recording session | Brief/spec or audio code + tests; session plan | `plan/sound-brief.md`, `src/audio/`, assigned `tests/audio-policy.test.ts` → never `src/ui/`, never sign/commission or copy unlicensed audio |
| **Research/Assets (RTP/media)** (existing) | Sourced asset shortlists, free-licence photos/audio candidates, credits/manifests, provenance. Near term: RTP clip shortlist/quote follow-up (only with written licence), remaining free-licence place photos, portrait/place manifests | Asset need with rights implications | Shortlist/manifests/drafts with URLs + licence notes | `research/sources/`, `research/history/` (read), `scripts/fetch_*.py` → never product code; never copy RTP media into repo/public without written licence |

### 3.2 Later, folded, or not applicable

| Function | Decision | Trigger / owner now | Notes |
|---|---|---|---|
| Marketing / Community / PR / storefront | **LATER cell ("Marketing & Community")** | Lead tracks checklist; spawn when the CEO decides to publish a Coming Soon page, demo or announcement | Start with Steam facts: Coming Soon live ≥2 weeks before release; page review 3–5 business days, submit ≥7 days ahead; one gameplay trailer; early store page builds wishlists [S22][S23][S24][S25][S26]. Files: `plan/marketing-*.md`, `marketing/`; never posts publicly, never unlicensed media, never internal dev jargon in product copy |
| Customer Support | **LATER / folded** | First public demo or release; folded into Marketing & Community or Lead triage; CEO owns accounts/email | Revisit as its own cell only with a public build and inbound volume [S31][S32][S34] |
| Sound recording supervision | **FOLDED** into Sound & Atmosphere | First paid recording session | Legal cell checks rights/credits; CEO signs and pays |
| Tools / DevOps | **FOLDED** into Engineering | Now (CI, version stamp, reproducible builds) | Split only if signed multi-platform builds outgrow one brief |
| Localisation QA | **FOLDED** into Localisation & LQA + Game Tester EN run | Now (EN checklist, EN proof run) | Separate LQA vendor/cell only when external translators are hired [S2] |
| Data / Analytics / playtest metrics | **FOLDED** into Game Tester + Verification & Planning | Now (metrics baseline) | No telemetry by design (`plan/desktop-packaging.md`); no analyst cell |
| Publishing / Business Development, Finance | **NOT A CELL** | CEO | Lead writes briefs/budgets on request; Legal cell prepares licence/credit drafts |
| HR / Recruiting / Operations | **NOT APPLICABLE** as a subagent cell | Lead onboards subagents via brief template; CEO handles contracts/budget | Do not create; no HR bureaucracy for AI cells |
| IT | **NOT APPLICABLE** | Lead + Engineering own the toolchain | — |
| LiveOps | **NOT APPLICABLE** | — | Premium single-player, fully local, no telemetry; revisit only if the business model changes [S32] |
| UX research with real players | **Outside the AI studio** | CEO playtests + external playtesters when budget allows | UX & Accessibility cell prepares the playtest kit/questions; lived-experience testers must be paid and credited [S19][S18] |

**Lead as Studio Director / Head of Studio (onboarding and CEO interface) — Recommendation:** the playbook should say explicitly that the Lead (1) is the single CEO interface: PT pre-AO90 briefings in the fixed five-part format, batched decisions with a recommendation; (2) onboards every session and subagent: reading list, working dir, pinned commit, scope, files allowed/forbidden, verification commands, output path; (3) acts as producer of record when no Production brief is open and delegates schedule/release tracking to Production & Release at every milestone; (4) owns integration, `npm run check`/proof evidence and docs updates; (5) never appears as git author/signer.

## 4. Recommended org chart, decision rights, cross-review and RACI

```text
CEO — André Santos (vision, taste, budget, final decisions, signatory, accounts; git identity holder)
│  ▲ PT pre-AO90 product briefings · batched blocking asks with recommendation
└─ LEAD — Studio Director / Head of Studio (opencode): CEO interface, onboarding, plans, gates, integration, verification
   ├─ Delivery & assurance (review/coordination)
   │  ├─ Production & Release Management (NEW)   schedule · gates · packaging/signing · storefront readiness
   │  ├─ Verification & Planning                  independent done-vs-verified audit + plan
   │  ├─ Game Tester (QA & Playtest)              player runs · regression · coverage · metrics baseline
   │  ├─ Exhaustive Hypothesis Tester             combinations, edge cases, incoherences
   │  ├─ UX & Accessibility (NEW, review-only)    manual a11y checklist · onboarding/clarity/legibility
   │  └─ Legal, Publishing & Licensing (NEW)      rights/credits register · credits · ratings · privacy/EULA
   ├─ Product craft
   │  ├─ Game Design            rules, economy, balance, endings
   │  ├─ History Desk           sources, fact-check, both sides
   │  ├─ Writing Room           PT narrative, voice/style sheet
   │  ├─ Art & Interface        UI, visual direction, maps, motion
   │  ├─ Sound & Atmosphere     brief, procedural/recorded audio (+ recording supervision later)
   │  ├─ Localisation & LQA     EN translation + linguistic QA sign-off
   │  └─ Engineering            sim, UI wiring, tests, tools/CI, builds
   ├─ Research/Assets (RTP/media)   provenance & manifests → feeds History, Art, Legal
   └─ Later (trigger-based): Marketing & Community · Customer Support (folded)   |   N/A: HR/Ops, IT, LiveOps
```

**Authority / decision rights (Recommendation):**
- **CEO:** product vision, taste, budget, licences/contracts/signatures, public statements and accounts, final release go/no-go, and manual validations only he can do (screen reader, visible desktop window, emails, signing RTP).
- **Lead:** scope, priorities, briefs, integration, gate checks, technical/quality calls inside the approved vision, commits under the CEO identity; cannot override CEO taste/budget/licence calls; cannot treat self-review as sufficient evidence.
- **Cells:** own their assigned artefact and recommendations; never decide cross-discipline changes, never approve their own work, never commit/push. Review-only cells (Verification & Planning, Exhaustive Hypothesis Tester, Game Tester, UX & Accessibility, Legal, Publishing & Licensing) never edit product code/tests/docs.
- **Escalation:** cell → Lead → CEO only for blocking product/taste/budget/licence decisions, batched with a recommendation.

**Cross-review pairings (Recommendation):**

| Author cell | Independent check by | What is checked |
|---|---|---|
| History Desk ↔ Writing Room | each other | Facts, both-sides wording, flags for fiction/alternate history, documented words only for real people |
| Writing Room ↔ Localisation & LQA | each other | Source-text stability, glossary/tone, string keys, flags, translatability |
| Game Design ↔ Game Tester + Exhaustive Hypothesis Tester | QA cells | Balance, ending reachability, dead flags, unintended dominant choices |
| Game Design ↔ History Desk | History Desk | Model plausibility against the period record (numbers, operations, institutions) |
| Game Design ↔ Writing Room | each other | Choices/consequences fit the narrative and character voice [S12] |
| Art & Interface ↔ Engineering | Engineering | Component/state correctness, overflow, console errors, performance |
| Art & Interface ↔ UX & Accessibility | UX & Accessibility | Contrast, focus, keyboard, text scaling, clarity/legibility |
| Sound & Atmosphere ↔ UX & Accessibility | UX & Accessibility | No audio-only information; captions/transcript policy; volume controls |
| Engineering ↔ Game Tester + Verification & Planning | QA cells | Tests, proof, regressions, exit criteria evidence |
| Research/Assets ↔ Legal, Publishing & Licensing | Legal cell | Licence and credit verified before any asset enters `public/` or product |
| Production & Release ↔ Verification & Planning | Verification & Planning | Gate/release exit criteria met before the Lead recommends go/no-go |

**Lightweight RACI** (R = does the work; A = accountable/final decision; C = consulted or independent check; I = informed):

| Activity | CEO | Lead (Head of Studio) | Responsible cell(s) | Consulted / independent check |
|---|---|---|---|---|
| Research (history, sources) | I (sets product questions) | A (scopes, briefs, integrates) | History Desk; Research/Assets for media | Writing Room, Game Design C; Verification & Planning C (citations) |
| Writing (PT narrative) | A on taste/voice (via briefings), I | A on fit within approved vision; integrates | Writing Room | History Desk C (facts); Game Design C (flags/state); Localisation C |
| Design / balance | A on product feel/taste, I | A on tuning inside quality bar | Game Design | Game Tester + Exhaustive Hypothesis Tester C; History Desk C; Writing Room C |
| Implementation | I | A (gate, final verification) | Engineering; Art & Interface for UI | Game Design C; Game Tester C; UX & Accessibility C |
| Translation (EN) | A on product-taste names; otherwise I | A (scope, verify, resolves blockers) | Localisation & LQA | Writing Room C (glossary/tone); History Desk C (fixed terms); Game Tester C (EN run) |
| QA | I | A (fixes and final verification; responsibility never leaves the Lead) | Game Tester, Exhaustive Hypothesis Tester, UX & Accessibility, Verification & Planning | Production & Release C (gate evidence); Engineering/Art R fixes |
| Release | A (go/no-go, price, public comms, accounts) | R (recommendation, execution, evidence) | Production & Release Management; Engineering | Legal, Publishing & Licensing C; Verification & Planning + Game Tester C |
| Licensing & credits | A/R (signs, pays, emails partners) | C (briefs; in-game credits/links implementation) | Legal, Publishing & Licensing; Research/Assets (provenance) | History Desk C (attribution wording); Engineering C (credits UI/outbound links) |

## 5. Exact changes to propose (suggested text/diff outline — NOT applied)

### 5.1 `plan/agent-playbook.md`
1. **§1 Lead bullet:** append: "Also Head of Studio: sole CEO interface and onboarding owner (reading list, brief template, compaction survival); producer of record when no Production & Release brief is open; delegates schedule/release tracking to Production & Release Management at every milestone."
2. **§3 Explicit roles, Lead bullet:** add "onboards sessions/subagents; owns CEO interface; acts as Head of Studio". Add after it: "**Author ≠ approver:** no cell reviews/approves its own artefact; review-only cells (Verification & Planning, Exhaustive Hypothesis Tester, Game Tester, UX & Accessibility, Legal, Publishing & Licensing) never edit product code, tests or product docs."
3. **§3 Standing cells table — add 3 rows** at the top of the table (columns unchanged: `Cell / role | When to spawn | Expected deliverable | Files it may touch`; the never-touch boundary goes inside the last cell as "**never** …"):
   - `| **Production & Release Management** | Standing: every milestone, packaging or release task | Schedule/risk log, gate calendar, release checklist, release notes draft; e.g. `plan/release-checklist.md` | `plan/release-*.md`, `plan/production-*.md`, `research/ops/`; **never** product code/tests, git, licence sign-off or creative calls |`
   - `| **Legal, Publishing & Licensing** | Standing: new assets, licences, store/release prep | Rights/credits register, credits draft, privacy/EULA position, age-rating pre-questionnaire, store-legal check in `research/sources/` / `plan/publishing-*.md`; **never** sign, email partners/RTP, edit product copy/code |`
   - `| **UX & Accessibility** | Standing: UI/content changes and milestones | Manual a11y checklist + onboarding/clarity/legibility review with severity and retest in `research/ux/YYYY-MM-DD-ux-a11y-review.md`; **never** product code/tests/docs; state that it does not replace testing with disabled people |`
4. **§3 table — edit existing rows:**
   - `Localisation` → `**Localisation & LQA**`; deliverable add "EN LQA checklist and in-context sign-off; parity/fallback/overflow/typography tests"; files `src/content/era1961/en.ts`, the PREC EN module, assigned `src/i18n.tsx` + `tests/i18n*.test.ts`; never PT content files or `src/sim/`.
   - `Art & Interface`: files become "`src/ui/` (incl. `styles.css`), assigned visual assets, docs" — delete "`src/audio/` when assigned".
   - `Engineering`: add deliverables "code + tests + build + CI/reproducible-build/version-stamp; runs `npm run check`"; files add `.github/` and `src/audio/` when assigned.
   - `Game Tester`: add "playtest metrics baseline (ending distribution, coverage, run-length proxies) in `research/qa/`".
   - `Sound & Atmosphere`: add "recording supervision/cue sheet/credit notes when recorded audio begins".
   - `Writing Room`: files "`research/drafts/` by default; PT content files only when explicitly assigned; never EN".
   - `Game Design`: files "`plan/*.md` design docs; `scripts/design/` or read-only QA harness; code only when assigned".
   - `Research/Assets`: note "feeds Legal cell; no asset enters `public/` without a licence note".
5. **§3 new subsection "Later cells and functions not staffed as cells":** Marketing & Community (later; trigger = public store page/announcement; prepare Steam Coming Soon ≥2 weeks before release, submit page review ≥7 business days ahead; no public posting by cells); Customer Support (later, folded); folded duties: Tools/DevOps → Engineering, Localisation QA → Localisation & LQA + Game Tester, metrics → Game Tester, recording supervision → Sound & Atmosphere; not applicable: HR/Recruiting/Operations, IT, LiveOps, separate Publishing/BD/Finance/Data cells (CEO + Lead/Legal cell handle).
6. **§3 new subsection "Cross-review pairings and default file ownership":** paste the pairings table from §4 above; state default directory ownership and "exceptions only when named in the brief; a cell never edits another cell's owned directory."
7. **§4 workflow step 2/4:** add "Production & Release checks the gate calendar/release checklist before the Lead recommends go/no-go; Legal cell confirms rights/credits/ratings before any public build or store submission."

### 5.2 `plan/studio-charter.md`
- Line 7 (Studio Director): append "Acts as **Head of Studio**: owns the CEO interface and onboarding of sessions/cells; producer of record when no Production brief is open; delegates schedule/release coordination to Production & Release Management at milestones."
- §Departments (lines 33–40): replace the 7-bullet list with: "Standing cells (mandates, files, never-touch boundaries in `plan/agent-playbook.md` §3): **Delivery & assurance** — Production & Release Management, Verification & Planning, Game Tester, Exhaustive Hypothesis Tester, UX & Accessibility, Legal, Publishing & Licensing; **Product craft** — History Desk, Writing Room, Game Design, Art & Interface, Sound & Atmosphere, Localisation & LQA, Engineering; **Research/Assets (RTP/media)**. Later, trigger-based: Marketing & Community; Customer Support (folded). Not staffed as cells: HR/Recruiting/Operations, IT, LiveOps."
- Add one governance line: "One owner per artefact directory; author ≠ approver; review-only cells never edit product code, tests or product docs."

### 5.3 `AGENTS.md`
- Rule 1: replace the standing-cell list with "…Production & Release Management, Verification & Planning, Exhaustive Hypothesis Tester, Game Tester, UX & Accessibility, Legal, Publishing & Licensing, History Desk, Writing Room, Game Design, Art & Interface, Engineering, Localisation & LQA, Sound & Atmosphere, Research/Assets. Later (trigger-based): Marketing & Community; Customer Support. The **Lead** (Studio Director / Head of Studio) owns the CEO interface, onboarding, coordination, integration and verification; does not do everything alone."
- Rule 7 ("One home per fact"): append "schedules/release → `plan/release-*.md`; licences/credits → `research/sources/` + `plan/publishing-*.md`; UX/a11y reviews → `research/ux/`."
- Layout (`plan/` line): mention `release-*.md`/`publishing-*.md`; (`research/` line): add `drafts/`, `ux/`, `ops/`. Keep file ≤ ~60 lines (currently 35; guard allows ≤80).

### 5.4 `tests/agent-docs.test.ts` (guard)
- In the `AGENTS.md` needle list add: `'Production & Release Management'`, `'Legal, Publishing & Licensing'`, `'UX & Accessibility'`, `'Localisation & LQA'`, `'Head of Studio'`, `'Marketing & Community'`.
- In the `playbook` needle list add the same five cell/role strings plus `'**never**'`, `'Files it may touch'`, `'Cross-review'`, `'Later cells'`, `'Not applicable'`, `'Marketing & Community'`, `'Customer Support'`, `'HR/Recruiting/Operations'`, `'LiveOps'`.
- Add one new `it('maps every standard studio function to a cell, a later trigger or an explicit not-applicable decision', …)`: read playbook and assert (a) the standing table contains a row for each required cell (`Production & Release Management`, `Legal, Publishing & Licensing`, `UX & Accessibility`, `Localisation & LQA`, `Game Tester`, `Exhaustive Hypothesis Tester`, `Verification & Planning`, `History Desk`, `Writing Room`, `Game Design`, `Art & Interface`, `Engineering`, `Sound & Atmosphere`, `Research/Assets`); (b) the Art & Interface row does **not** contain `src/audio/`; (c) the Localisation row contains `LQA`; (d) the later/folded/N-A subsection names Marketing & Community, Customer Support, HR/Recruiting/Operations, IT and LiveOps; (e) `plan/studio-charter.md` contains `Head of Studio`, `Production & Release Management`, `Legal, Publishing & Licensing`, `UX & Accessibility` and `Localisation & LQA`.
- Keep existing checks intact (`CLAUDE.md === '@AGENTS.md'`, `AGENTS.md` ≤ 80 lines, identity/lessons needles).

## 6. Sources (all accessed 2026-12-17)

- **[S1]** IGDA, *Developer Satisfaction Survey 2023 — Summary Report* (2024). https://igda-website.s3.us-east-2.amazonaws.com/wp-content/uploads/2024/05/01161842/2023-04-14_IGSA-DSS-2023_SummaryReport.pdf — accessed 2026-12-17.
- **[S2]** IGDA Localization SIG, *Best Practices for Game Localization* (v2.2, 2012). https://igda-website.s3.us-east-2.amazonaws.com/wp-content/uploads/2021/04/09142137/Best-Practices-for-Game-Localization-v22.pdf — accessed 2026-12-17.
- **[S3]** IGDA Game Credits SIG, *IGDA Game Crediting Guidelines 10.1* (March 2023). https://igda.org/wp-content/uploads/2021/11/IGDA-Game-Crediting-Guidelines-10.1-March-2023.pdf — accessed 2026-12-17.
- **[S4]** Greg Zeschuk & Ray Muzyka (BioWare), *Managing the Hydra: Successfully Running Multiple Projects in a Videogame Studio*, GDC 2004. https://media.gdcvault.com/gdc04/slides/managing_the_hydra.pdf — accessed 2026-12-17.
- **[S5]** Alex Parizeau (Ubisoft Toronto), *Monster Teams*, GDC 2011. https://media.gdcvault.com/gdc2011/slides/Alex_Parizeau_Production_MonsterTeamsHow.pdf — accessed 2026-12-17.
- **[S6]** Ruth Tomandl, *Production 101* (Producer Bootcamp), GDC 2013. https://media.gdcvault.com/gdc2013/slides/824056Tomandl_Ruth_Production101.pdf — accessed 2026-12-17.
- **[S7]** Ruth Tomandl, *What the Heck is Process?* (Producer Boot Camp), GDC 2019. https://media.gdcvault.com/gdc2019/presentations/Tomandl_Ruth_What%20the%20Heck.pdf — accessed 2026-12-17.
- **[S8]** Jack Yarwood, *A look at how different-sized studios approach the challenges of QA*, Game Developer (13 Mar 2020). https://www.gamedeveloper.com/production/a-look-at-how-different-sized-studios-approach-the-challenges-of-qa — accessed 2026-12-17.
- **[S9]** *Part 3: BioWare QA — A Culture of Integrity, Problem Solving — and Fun!*, Game Developer (22 Apr 2013). https://www.gamedeveloper.com/production/part-3-bioware-qa---a-culture-of-integrity-problem-solving---and-fun- — accessed 2026-12-17.
- **[S10]** Max Meltzer, *Team & Corporate Structure: Is The Standard Way, The Best Way?*, Game Developer (3 Mar 2006). https://www.gamedeveloper.com/business/team-corporate-structure-is-the-standard-way-the-best-way- — accessed 2026-12-17.
- **[S11]** Pavel Shylenok, *Combining Game Development Project Roles: Do's & Don'ts*, Game Developer (20 Mar 2019). https://www.gamedeveloper.com/business/combining-game-development-project-roles-do-s-don-ts — accessed 2026-12-17.
- **[S12]** Katherine Cross, *Building a partnership between writers and narrative designers*, Game Developer (19 Mar 2018). https://www.gamedeveloper.com/design/building-a-partnership-between-writers-and-narrative-designers — accessed 2026-12-17.
- **[S13]** Eric Stirpe & Molly Maloney (Telltale Games), *Writing and Narrative Design*, GDC 2018 slides. https://media.gdcvault.com/gdc2018/presentations/Stirpe_Eric_Writing%20and%20Narrative.pdf — accessed 2026-12-17.
- **[S14]** Writers' Guild of Great Britain, *Writing for Videogames* (industry guidelines, 2024). https://writersguild.org.uk/wp-content/uploads/2024/07/videogames-industry-guidelines.pdf — accessed 2026-12-17.
- **[S15]** *How (and why) games can adopt the TV writers' room approach to craft their stories*, GamesIndustry.biz (24 Mar 2022). https://www.gamesindustry.biz/how-and-why-games-can-adopt-the-tv-writers-room-approach-to-craft-their-stories-gdc-2022 — accessed 2026-12-17.
- **[S16]** Lennart E. Nacke, *How to do User Experience Research in Games*, CHI PLAY '22 Extended Abstracts (ACM). https://dl.acm.org/doi/fullHtml/10.1145/3505270.3558354 — accessed 2026-12-17.
- **[S17]** *An introduction to games user research*, GamesIndustry.biz (11 Aug 2021). https://www.gamesindustry.biz/an-introduction-to-games-user-research — accessed 2026-12-17.
- **[S18]** IGDA Game Accessibility SIG, *How*. https://igda-gasig.org/how/ — accessed 2026-12-17.
- **[S19]** IGDA Game Accessibility SIG, *GDC 2026 Accessibility Roundtable* (1 Apr 2026). https://igda-gasig.org/2026/04/01/gdc-2026-accessibility-roundtable — accessed 2026-12-17.
- **[S20]** Microsoft Learn, *Age ratings — Game Publishing Guide*. https://learn.microsoft.com/en-us/gaming/game-publishing/concepts/age-ratings — accessed 2026-12-17.
- **[S21]** Clifford Chance, *Level Up: A guide to the video games industry — Level 5: IP licensing* (12 May 2022). https://www.cliffordchance.com/insights/resources/blogs/talking-tech/en/articles/2022/05/level-up-a-guide-to-the-video-games-industry-level-five-ip-lice.html — accessed 2026-12-17.
- **[S22]** Steamworks Documentation, *Release Process*. https://partner.steamgames.com/doc/store/releasing — accessed 2026-12-17.
- **[S23]** Steamworks Documentation, *Review Process*. https://partner.steamgames.com/doc/store/review_process — accessed 2026-12-17.
- **[S24]** Steamworks Documentation, *Coming Soon*. https://partner.steamgames.com/doc/store/coming_soon — accessed 2026-12-17.
- **[S25]** Steamworks Documentation, *Wishlists*. https://partner.steamgames.com/doc/marketing/wishlist — accessed 2026-12-17.
- **[S26]** Steamworks Documentation, *Features And Tools, Marketing*. https://partner.steamgames.com/doc/marketing/tools — accessed 2026-12-17.
- **[S27]** CG Spectrum, *Working at a AAA or Indie Video Game Studio | Key Differences* (11 Aug 2022). https://www.cgspectrum.com/blog/difference-between-aaa-vs-indie-game-studio — accessed 2026-12-17.
- **[S28]** *Building A Strong Indie Game Development Team*, Game Developer (7 Jan 2010). https://www.gamedeveloper.com/programming/building-a-strong-indie-game-development-team — accessed 2026-12-17.
- **[S29]** *Understanding Game Development Roles and Related Skill Competences*, Proceedings of the 21st International Conference on the Foundations of Digital Games (ACM FDG 2026). https://dl.acm.org/doi/10.1145/3815598.3815721 — accessed 2026-12-17.
- **[S30]** Game Habitat, *The many roles*. https://gamehabitat.se/become-a-game-dev/the-many-roles — accessed 2026-12-17.
- **[S31]** Microsoft Game Dev, *Industry Careers*. https://developer.microsoft.com/en-us/games/resources/industry-careers — accessed 2026-12-17.
- **[S32]** Bethany Frank (MunkyFun), *LiveOps: A Process in the Making*, GDC 2015 slides. https://media.gdcvault.com/gdc2015/presentations/Frank_Bethany_LiveOpsProcessMaking.pdf — accessed 2026-12-17.
- **[S33]** Producers Guild, *Producing Credits for Video Games* (code of credits). https://producersguild.org/code-of-credits-video-games — accessed 2026-12-17.
- **[S34]** *How to get your indie game noticed*, GamesIndustry.biz (4 Jul 2022). https://www.gamesindustry.biz/how-to-get-your-indie-game-noticed — accessed 2026-12-17.
- **[S35]** *Taming the Project with Process: Bending The Mythical Man-Month*, Game Developer (23 Apr 2004). http://www.gamedeveloper.com/business/taming-the-project-with-process-bending-the-mythical-man-month — accessed 2026-12-17.
- **[S36]** *Part 1: The End of the Dark Ages for QA in game development*, Game Developer (9 Apr 2013). https://www.gamedeveloper.com/production/part-1-the-end-of-the-dark-ages-for-qa-in-game-development — accessed 2026-12-17.
- **[S37]** *UX Research in game development: an essential explainer*, Game Developer (3 Nov 2023). https://www.gamedeveloper.com/design/ux-research-in-game-development-an-essential-explainer — accessed 2026-12-17.
- **[S38]** *Producers Of The Roundtable: Structuring Your Team*, Game Developer (4 Jul 2008). https://www.gamedeveloper.com/business/producers-of-the-roundtable-structuring-your-team — accessed 2026-12-17.
- **[S39]** IGDA, *Inclusive Game Design and Development* (PDF). https://igda-website.s3.us-east-2.amazonaws.com/wp-content/uploads/2021/12/08124833/Inclusive-Game-Design-and-Development.pdf — accessed 2026-12-17.
- **[S40]** IGDA, *Developer Satisfaction Survey 2015–2016 — Employment Report* (2018). https://s3-us-east-2.amazonaws.com/igda-website/wp-content/uploads/2020/09/09141806/DSS-2015-and-2016-Employment-Report_Feb-2018.pdf — accessed 2026-12-17.
