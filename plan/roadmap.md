# Roadmap — from vertical slice to the final product

Owner: Studio Director. Updated: 2026-12-16.
Vision and scope: `plan/product-bible.md`. Quality gates: `plan/quality-bar.md`.

## v0.1 — Vertical slice "O Ano Horrível" (1961–62) — BUILT
- Head of Government seat (Salazar, Lisbon), prologue + 6 quarterly turns, 14 authored scenes, briefings/newspapers, war room (budget, contingent, 3 doctrines, 2 operations), statistical Angola theatre model, 4 epilogues, archive (25 entries), autosave, settings, responsive UI.
- Evidence: 10/10 sim tests, typecheck, ESLint 0 warnings, Playwright proof 36 shots with 0 console errors / 0 overflow.

## v0.2 — Quality pass on the slice (next)
1. Apply History Desk dossier v1 corrections and Writing Room dramaturgy review.
2. Apply QA & Playtest audit fixes (P0/P1), accessibility pass (keyboard, semantics, contrast).
3. Sound & Atmosphere: produce original or licensed P0 cues (music states + UI/paper/typewriter cues) per `plan/sound-brief.md`, with mute/volume settings; never audio-only information.
4. Private-life layer v0: first authored relationship/private scenes for the protagonist and one minister (D12/D15: Suzerain+ with a touch of adult prose; fiction flags).
5. Art & Interface pass: emblem/portrait/illustration direction (engraved medallions or period-style portraits, no fake photographs of real people); motion polish; first visual benchmark sheet.
6. CEO playtest of the slice; PXI scorecard (10 constructs) collected and recorded.
7. Package desktop build (Tauri) and a shareable web build.

## v0.3 — Book II–III: 1963–1965 — BUILT (turns 6–14)
- Content: Guiné war opens (PAIGC, Jan 1963; Tite), Moçambique (FRELIMO, Sep 1964; Mueda), OAU and UN pressure (Addis Ababa 1963; UNSC 180), "orgulhosamente sós" (Feb 1965), Delgado murder (Feb 1965), Rhodesia UDI (Nov 1965), economic growth/emigration, Moreira's exit consequences, new operations (Tridente, Grifo, Viriato, Esmeralda) and commanders (Spínola in Guiné 1968, Arriaga in Moçambique 1970 as they arrive), three active theatre boards.
- Systems: second and third theatres active; more operations; minister relations; coup-risk detail; alt-path branch state machine continues from Book I ending (autonomy, democratisation, federalism, negotiation seeds).

## v0.4 — Book IV: 1966–1968 (succession) — BUILT (turns 15–23)
- Content: Cheche disaster (1966), economic/social unrest, student and labour opposition, Salazar's stroke (Sep 1968) → **succession by alignment** (D11) to Caetano or another real figure depending on the record; primavera marcelista opening; "A Cadeira Vazia".

## v0.5 — Book V: 1969–1974 (the end of the regime) — BUILT (turns 24–29, five final endings)
- Content: Primavera Marcelista and its closing; Mar Verde (Nov 1970); Nó Górdio (Jul–Aug 1970); UN/OAU; Wiriyamu (1972–73); oil shock (1973); MFA; 25 April 1974; decolonisation; all ending families (collapses, autonomy, democratisation, hardening/victory, federalism); seed export for later eras.
- Formal check: property tests + state-chart diagram for the era state machine; batch simulation of endings distribution.

## v1.0 — Lisbon seat complete (1961–74)
- Full era, all branches grounded in period debates, relationship/private-life layer, codex, newspapers archive, original score, accessibility audit, PT-PT + EN localisation, Tauri desktop build for Steam/itch.
- Quality gates G2–G4 from `plan/quality-bar.md` passed with PXI scorecards.

## After v1.0 — era order (D17, CEO 2026-12-17)

1. **Close the core first** — 1961–1976 Livros I–VI (Gates G1–G5, `plan/verification-plan-2026-12-17.md`). No new era work before the core is release grade.
2. **Go backwards in time to the regicide (1908)**:
   - **1936–1945 — Estado Novo & WWII** era pack (Salazar in Lisbon; neutrality, Azores, wolfram, Timor, refugees; shared core + Salazar/PIDE/military/Church/colonial dossier base).
   - **1910–1926 — Primeira República** era pack, with the **1908 Regicídio as opening/prologue** (2–3 chapters or short scenario; WWI, sidonismo, financial crisis, 28 May 1926). Earliest playable point is the regicide; earlier periods (1890 Ultimatum etc.) only if ever added as optional scenarios, not promised.
3. **Then go forward to post-25 April as extraordinary content updates**:
   - First expansion: **1976–1986 — «A Democracia Conquistada»** (PM seat; minority governments, IMF crises 1977–78/1983–85, land reform, 1982 revision, EEC accession 1986). 1986 is the natural bookend.
   - Later decades (1986–99, 2000–15, 2015–today) only as discrete, self-contained anthology scenarios if appetite and rigour allow — never one continuous campaign to today.
4. **Sideways seats (optional expansions, not the main line):** Governor seat as zoom on one theatre; Officer seat; Liberation movements (PAIGC, MPLA, FRELIMO, UNITA, FNLA); cross-playthrough seeds. They can be interleaved only as decided later; D17 order has priority.
