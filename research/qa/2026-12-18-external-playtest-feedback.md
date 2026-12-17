# External playtest feedback — friend of the CEO (2026-12-18)

**Tester:** external friend of CEO André Santos (played ~1h30 on the dev preview, Firefox 1536×754, telemetry active). **Verdict given by CEO:** liked the game at its base, found it fun, played 1h30 happily. **Collected via CEO.**

## Feedback (verbatim intent, triaged)

1. **Click photos to enlarge** — portraits should be clickable to see people better. → Accepted; quick win: accessible photo lightbox (name, credit, source/licence, change note, Escape/focus restore) for portraits and place photos.
2. **«Sr. Rebola» sounds goofy** — fictional chauffeur's surname. → Accepted; renamed **Sr. Joaquim Rebelo** across PT/EN, codex, portraits/SVG, credits, proof (commit `9a0ed41`).
3. **Archive should explain things like the Santa Maria liner, weapons, aircraft models** — avoid requiring external research. → Accepted; add ~12 verified glossary entries PT+EN (Santa Maria, G-3, AK-47, Alouette III, Puma, T-6, F-86F, PV-2, B-26, Noratlas, Do 27, MiG-17/21) with aliases for auto-linking; factual, contextual, both-sides, not a weapons catalogue.
4. **Doctrine/forces percentage allocation is hard to handle** — 6 axes at 5% steps friction. → Accepted; add coherent presets (Equilibrado, Golpe rápido, Ocupação e controlo, Acção psicológica) setting forces+doctrine, keeping fine tuning optional and plain-language affinity.
5. **Theatre of Operations needs more detail; maps imprecise/poorly drawn, need visual upgrade.** → Partly accepted: maps are deliberately schematic (no false tactical precision) but visually weak; add more phase detail + redraw 6 maps with better credible geography in the next visual block.
6. **Journal alongside to review past decisions and their impact on the current spectrum.** CEO added: journal must be able to **appear and disappear** (toggle). → Accepted; quick win: toggleable «Diário de decisões» panel (scene choices, request answers + costs, per-turn indicator deltas, warnings, current standings; open/close button, accessible, mobile-safe).
7. **Random events recommended by tester; CEO thinks random events should only exist post-1976.** → Recorded **D22**: no random events in core 1961–76 (sentiment-driven deterministic alternative events stay); random events only in post-1976 expansions if/when built.
8. **Screen should be busier/fuller; unnecessary empty space.** → Accepted with nuance: keep editorial identity but add useful density (side rail with journal/map/context), not clutter; next visual block.
9. **Interactive multi-level map** — colours for control/guerrilla/support/cooperation + markers for schools, infrastructure, army investment tied to decisions. → Strongly accepted as next major feature: first version thematic layers computed from existing theatre values/flags/operations (no fake provincial precision), textual alternative for a11y; later evaluate province-level simulation model.
10. **Question: «other 3 game modes»** — CEO asked why they weren't visible. → Clarified: only the Lisbon seat (1961–76) is playable; Governor, Officer, Liberation movement (+ rebel officer) and earlier eras are **design dossiers**, not implemented. No hidden modes.

## Follow-up work

- Quick wins (in progress): photo lightbox, doctrine/force presets, toggleable Journal, Archive glossary entries; update tests/proof/preview/telemetry build.
- Next visual block: interactive strategic map layers + denser screen rail + Journal side integration + theatre map redraw/detail (`plan/v04-visual-map-journal.md`).
- Later: D18 seats → D17 eras; D22 random events only post-1976.
