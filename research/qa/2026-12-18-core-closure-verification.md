# Core-closure verification — commit `a789430` (independent)

**Date:** 2026-12-18 (verification of the 2026-12-17 core-closure commits). **Auditor:** independent Verification & Game Tester subagent on pinned snapshot `/tmp/opencode/gc-final-verify2` (`git archive a789430`). No product/test/doc edits.

## Scope

Closes the single Medium finding **M1** from Game Tester Part IV (`research/qa/2026-12-17-game-tester-part4.md`) after fixes `8f5ebe6` and `a789430` (final t34 report paragraphs and `Decisões do período` labels derived from the surviving ending; locked guerra-civil path retained; state-of-exception warning dropped after a positive democratic settlement; unreachable duplicate report code removed).

## Evidence

- `tests/prec.test.ts`: 24 passed; `tests/guided.test.ts`: 7 passed; full `npx vitest run`: **175 passed / 22 suites**; `npm run build` green.
- Independent 300-seed `runRandom` scan:
  - Endings: `democracia1976` 15, `ordem-conservadora` 69, `punho` 47, `republica-popular` 44, `guerra-civil` 30, `junta` 24, `presidencialismo-spinolista` 71 (229 PREC runs); all 7 ≥5%, max 23.7%.
  - Invariant failures **0**; negative-reserve runs **42** (489 turns); request option coverage **217/217**.
  - Non-democratic final narratives claiming free elections: **0**; compromise-constitution claims on ordem/guerra-civil/presidencialismo: **0**.
  - Non-democratic `Decisões do período` with «Eleições livres e Governo constitucional»: **0**; with «Constituição de compromisso…»: **0**.
  - `democracia1976` final-report warnings with «estado de excepção»: **0** (two runs have it only in the earlier t33 report, superseded by the t34 settlement — historical, not a defect).
  - Named repro seeds 4, 5, 6, 18, 38, 59: ending, final narrative and decision labels coherent.
- Docs: README (83 scenes, Parts I–IV, 175 tests/22 suites), `proof/summary.json` (310 shots, 83 scenes, 0 console errors, 0 overflow).

## Verdict

- **Game Tester Part IV M1: fully closed.**
- **Lisbon core (Livros I–VI, 1961–1976) for the GitHub release: closed**, with documented non-blocking gaps: EN theatre scripts/private notes/some chrome fallback (notices shown), `alt_causa_do_rei` 0/300 and `prec_restauracao` 2/300 natural triggers, Help U7 partial, obsolete preview proof images (Low), manual screen-reader/Tauri/audio passes not run, D20 legal items deferred to a Steam/commercial decision, D18 seats and D17 eras designed but not implemented.
