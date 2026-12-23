# Quinto Império — História de Semi-Ficção Portuguesa (Livros I–VI · 1961–1976)

Narrative strategy game about the Portuguese Colonial War (1961–74) and the PREC (1974–76); Lisbon seat (Head of Government), TypeScript/React/Vite + Tauri v2. Public repo: `github.com/Santolass06/guerra-colonial` (local: `/home/andresantos/Work/guerra-colonial`).

## Resume protocol (after any context compaction)

1. Read, in order: `HANDOFF.md` (takeover snapshot, state, open work), `plan/agent-playbook.md`, `plan/CONTEXT.md`, `plan/lessons.md`, `plan/studio-charter.md`, `plan/decisions.md`, the previous audit reconciliation (`research/qa/2026-12-18-review-reconciliation.md`), the active core-closure audit (`research/qa/2026-12-19-core-closure-audit.md`, D24), and the latest implementation evidence (`research/qa/2026-12-23-core-closure-cycle-7.md`).
2. Check `git status` and `git log -5`; never trust memory over repo docs.
3. Continue autonomously; stop only for a blocking CEO decision. Update `plan/CONTEXT.md`, `plan/lessons.md`, `README.md` after each block.

## Layout

- `src/sim/`: headless deterministic engine (turns 0–34, feelings/sentiments, persistence, prec resolution).
- `src/content/era1961/`, `src/content/era1974/`: PT narrative (scenes, requests, briefings, endings, codex, alt events).
- `src/ui/`, `src/i18n.tsx`, `src/audio/`: React UI (incl. `PrecCouncil.tsx`), PT/EN dictionary, procedural audio.
- `tests/`: Vitest (59 suites / 568 tests, incl. `prec`, `prec-conflicts`, `prec-narration`, `war-model`, `theatre-coherence`, `theatre-exposure-forecast`, `theatre-pacing`, `theatre-map-geometry`, `theatre-map-view`, `audio-*`, `i18n-*`, `guided`, `saves`, `strategic-map`, `determinism-orders`, `warroom-prototype`, `agent-docs`, `orthography`, `fiscal`, `character-intro`, `telemetry`, `proof-capture`, `performance-smoke`); `scripts/proof.mjs` + `scripts/proof-capture.mjs`: Playwright proof with exit-enforced overflow, Archive layout, visible-annotation/title-anchored captures, verified scroll restoration and visible-image waits; `scripts/a11y-audit.mjs`; `scripts/audio-objective.mjs`: offline audio measurements; `scripts/performance-smoke.mjs`: local production cold-start/action-response evidence on port 0; `scripts/qa/balance-report.ts` + `random-playthrough.ts`: reproducible 300-run/guided balance artifacts with exact drift checks; `scripts/telemetry-summary.mjs`: dev-phase local telemetry summary with automated-QA classification (D21/D30); `scripts/qa/visual_rights_register.py`: generate/validate visual-rights register; `scripts/qa/orthography-policy.ts` + `migrate-ao90.ts`: sourced PT-PT orthography scan/dry-run (D26).
- `plan/`: context, playbook, lessons, decisions, charter, designs, verification plans, release/publishing docs; `research/`: history, QA, sources, drafts, ux, ops, assets; `proof/`: screenshots + `summary.json`; `HANDOFF.md` root takeover guide.

## Commands

- `npm run dev` / `npm run build` / `npm test`
- `npm run check`: typecheck + ESLint 0 warnings + Vitest + build + a11y audit (0 failures) + visual-rights validation.
- `npm run proof`: Playwright proof (allow up to 1500000 ms); must end 0 console errors / 0 overflow.
- `npm run balance:report` / `npm run balance:check`: regenerate or exactly reverify the dated 300-run + guided artifacts. Run `npm run build` first; `npm run performance:smoke` measures the existing production dist on port 0 with isolated telemetry and never rebuilds it.
- `npm run audio:objective`: deterministic offline audio measurements; `npm run visual-rights:generate` / `npm run visual-rights:check`: rebuild/validate the rights register and generated mirror.
- `npm run desktop:build`: Tauri bundle.

## Non-negotiable rules

1. **Roles and subagents:** delegate by default (`plan/agent-playbook.md` §3). Standing cells — Production & Release Management, Verification & Planning, Exhaustive Hypothesis Tester, Game Tester, UX & Accessibility, Legal, Publishing & Licensing, History Desk, Writing Room, Game Design, Art & Interface, Engineering, Localisation & LQA, Sound & Atmosphere, Research/Assets. Later (trigger-based): Marketing & Community; Customer Support. The **Lead** (Studio Director / Head of Studio) owns the CEO interface, onboarding, coordination, integration and verification; does not do everything alone. Subagents never commit/push or edit product code unless assigned. Parallelise non-overlapping work; never poll.
2. **CEO:** André Santos (GitHub `Santolass06`). Talk to him in European Portuguese pre-AO90; short product briefings with evidence, decisions taken alone, current state and next step. Never sign commits or docs as “Studio Director”.
3. **Push identity:** commits and pushes use `André Santos <152297920+Santolass06@users.noreply.github.com>` via repo-local git config and `gh` auth `Santolass06`; remote `git@github.com:Santolass06/guerra-colonial.git` (public).
4. **Language:** repo docs/code in English; product text uses the AO90 variant recommended for Portugal (D26), with period orthography allowed only in historical documents/direct quotations. Follow `research/sources/orthography-pt-pt.md` and its sourced rule register; do not bulk-convert retained PT forms. `tests/orthography.test.ts` and the dry-run scanner guard visible copy, IDs and EN values. EN is per-item with fallback and visible notice. Never mention Suzerain/HOI4 in product copy.
5. **History & media:** research, never memory; cite sources; both sides seriously; flag fiction/alternate history. Real photos need photographer credit; fictional/illustrated none (original SVG illustrations where no free photo). Media policy D16 free-first: no paid RTP licence/quote, no RTP media embeds; credited outbound links only; freely licensed PD/CC media with credit from other sources are welcome.
6. **Evidence gate before commit:** `npm run check` + `npm run proof` (if gameplay/UI/content changed), update docs (`README.md`, `plan/CONTEXT.md`, `plan/lessons.md`), commit locally with the CEO identity after review and report the hash/results. **Push only with explicit CEO authorisation for that branch.**
7. **One home per fact:** state → `plan/CONTEXT.md`; mistakes → `plan/lessons.md`; decisions → `plan/decisions.md`; behaviour/roles → `plan/agent-playbook.md`; designs → `plan/*.md`; schedules/release → `plan/release-*.md`; licences/credits → `research/sources/` + `plan/publishing-*.md`; UX/a11y reviews → `research/ux/`.
8. **Quality bar:** `plan/quality-bar.md`; ask the CEO only about blocking product/taste/budget/licence decisions — otherwise decide, record and continue.
9. **Current priority (D24, 2026-12-19):** close the existing core before D18 seats or D17 eras. Follow `research/qa/2026-12-19-core-closure-audit.md` and its CC-1 gate; do not treat feature completeness as closure.
10. **Generated-copy hygiene:** proofread every CEO-facing note and scan outgoing copy plus changed files for unintended CJK, other foreign scripts or mixed-language tokens before sending; log incidents in `plan/lessons.md` without reproducing the tokens.
11. **QA telemetry isolation (D30):** every ad-hoc browser/audio/map QA run uses production preview with telemetry disabled or a unique QA-specific `TELEMETRY_LOG`; never write the CEO log. Stop servers and check ports afterwards. `scripts/telemetry-summary.mjs` labels recognised automation and never claims verified human playtest; unclassified is not human verification.
