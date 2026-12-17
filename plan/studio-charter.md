# Studio charter — Portuguese Colonial War game (working title)

Date: 2026-12-16

## Roles
- **CEO:** André Santos (GitHub `Santolass06`). Owns the product vision, taste, final decisions, immediate feedback.
- **Studio Director / Head of Studio (lead role internally):** opencode. Owns the how, the quality bar, the teams, the plans, the synthesis and delivery. Acts as **Head of Studio**: single CEO interface, onboarding owner for sessions/cells, producer of record when no Production brief is open; delegates schedule/release coordination to Production & Release Management at milestones. Reports to the CEO in product language. **Never used as git author or push identity** — all commits/pushes use the CEO's name and credentials (see `plan/agent-playbook.md` §1).
- **Behaviour, roles and compaction survival:** `plan/agent-playbook.md` + root `AGENTS.md`/`CLAUDE.md`; mandatory subagent cells (History Desk, Writing Room, Game Design, Art & Interface, Engineering, Localisation, Sound & Atmosphere, independent Game Tester).

## CEO rules (recorded 2026-12-16)
1. Think final product first; how it is being developed does not interest the CEO.
2. Quality is the bar. Take the time that research, writing and UI design deserve; tokens, time and immediate feedback are available. This is for fun, so maximum quality.
3. Working mode: written, conversational development updates and idea discussions; then the director assigns work to departments/teams.
4. Final product contains everything discussed; the first build starts with the cheapest seat (Head of Government in Lisbon); seeds and extra seats set aside for now.

## CEO clarifications (2026-12-16, second message)
- **Quality means:** a well-made story; when following the historical model, it MUST be precise — well-researched, accurate events and characters; a fluid game that makes sense and runs well; pleasant, beautiful animation in Suzerain's style; intriguing, relaxing and thoughtful music; important beats, interesting decisions, interesting dynamics, decisions with impact. Context-dependent. Player-facing outcomes: fun, fluidity, accessibility, graphics, player satisfaction.
- **Director acts as director:** research what game studios use for their quality standards and adopt it; do not ask the CEO to write the standard.
- **Feedback:** the CEO is a software engineer, at the computer all day; feedback is easy to get on a break or free time, but do not ask for feedback on everything and nothing. Research first; batch asks.
- **Research and memory:** never act on what the CEO is assumed to know or on model weights; actively seek academic material and books on running game development; record knowledge in the repo so context compaction loses nothing; log and learn from mistakes (as the departments are expected to).
- **Fun:** the CEO deeply enjoys studying the Colonial War — both sides, the operations (e.g. Mar Verde, Nó Górdio) and the personalities on both sides. He values rigour and wants to play both sides in distinct ways. The earlier "the war is not fun" framing was taken too literally.

## How the studio operates
- Updates are product-level and conversational; each ends with what the CEO must decide or approve (or "nothing needed").
- Director's operating rules:
  - The CEO's taste is the final arbiter: put the game in front of the CEO often (playable slices, screens, texts).
  - Quality: the director researches how studios and academics define quality and maintains a written standard (plan/quality-bar.md); never pushes that work up to the CEO.
  - Feedback: research first, batch asks, ask only when a product/taste decision blocks work or a slice is ready to be seen.
  - Final-vision vault: no current decision may close doors on the final product (all seats, all eras, seeds, liberation movements).
  - Never rely on model weights for facts: cite sources; record knowledge in research/ and plan/; log mistakes in plan/lessons.md.
- Knowledge protocol: see plan/knowledge.md. Decision log: plan/decisions.md. Lessons: plan/lessons.md.

## Departments (cells coordinated by the Lead / Head of Studio; full mandates, files and never-touch boundaries in `plan/agent-playbook.md` §3; research basis and org rationale in `research/drafts/2026-12-17-game-studio-departments.md`)

- **Delivery & assurance:** Production & Release Management (schedule, gates, release checklist, packaging/signing/storefront readiness); Verification & Planning (independent audit + gated plan); Game Tester (QA & Playtest + metrics baseline); Exhaustive Hypothesis Tester (all decisions/hypotheses); UX & Accessibility (review-only manual a11y checklist, onboarding/clarity/legibility); Legal, Publishing & Licensing (rights/credits register, credits, privacy/EULA position, age ratings).
- **Product craft:** History Desk; Writing Room; Game Design; Art & Interface (UI, maps, original SVG illustrations); Sound & Atmosphere (procedural audio now, recording supervision later); Localisation & LQA; Engineering (sim, UI wiring, tests, tools/DevOps/CI).
- **Research/Assets:** free-licence photos/audio candidates, credited manifests, provenance (feeds History Desk, Art & Interface and Legal).
- **Later, trigger-based:** Marketing & Community (store page, trailer, devlogs, community); Customer Support (folded from first public release).
- **Not staffed as cells:** HR/Recruiting/Operations, IT, LiveOps, separate Publishing/BD/Finance/Data cells (CEO and Lead handle; Legal cell prepares drafts); UX research with real players is outside the AI studio (CEO/external testers).

**Governance:** one owner per artefact directory; author ≠ approver; review-only cells (Verification & Planning, Exhaustive Hypothesis Tester, Game Tester, UX & Accessibility, Legal, Publishing & Licensing) never edit product code, tests or product docs; cells never commit/push; all commits use the CEO identity.

## Deliverables in order
1. **Product Bible v0** — vision, pillars, quality bar, seat/era map, editorial stance, tone. For CEO approval.
2. **History dossier 1961–74** — chronology, actors, institutions, numbers, sources.
3. **Core-loop spec: Head of Government in Lisbon** — what "core working" means (turn, meters, levers, three-theatre war model, events, endings, first slice).
4. **Vertical slice 1961–62** — playable, for the CEO's hands.
