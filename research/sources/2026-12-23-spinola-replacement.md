# Spínola portrait — D25 replacement record (2026-12-23)

Executive decision **D25** (CEO, 2026-12-19, `plan/decisions.md`): replace `spinola.jpg` with the identified illustration until its RTP provenance/licence is cleared. Executed 2026-12-23 by Art & Interface + Engineering, with Legal constraints. No new art direction.

## What changed

- `src/content/era1961/portraits.ts`: `spinola` now uses `/portraits/illus_spinola.svg` with `illustration: true`; photographer credit, Commons `sourceUrl`, `licenseUrl` (PD-Portugal-URAA) and `changeNote` removed. In-game alt/label become «Ilustração de António de Spínola» / "Illustration of António de Spínola" and «Ilustração» / "Illustration" (real person, not fictional — no «Personagem ficcional» label).
- `public/portraits/spinola.jpg`: **removed from the distributed product** (tracked file deleted in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`). The file's Commons page (`File:General_António_de_Spínola,_Governador-Geral_de_Guiné-Bissau,_cumprimentos_de_Ano_Novo_1969.png`, tagged PD-Portugal-URAA) names **RTP Arquivos** as source; that RTP-origin provenance was never cleared under **D16** (no RTP media).
- `public/portraits/illus_spinola.svg`: unchanged — pre-existing original project artwork, now wired into `portraits.ts`.
- `src/content/credits.ts`: `spinola` row removed from `PORTRAIT_CREDITS`; `António de Spínola` added to `illustrationsHistorical` (PT + EN); `CREDITS_VERSION` bumped to 2026-12-23.
- `research/sources/portraits-manifest.json`: `spinola` entry added recording the illustration and the removed JPEG's unresolved provenance.
- `THIRD-PARTY-NOTICES.md`: §3 heading 18 → 17 distributed portrait photographs, `spinola` row moved out of the distributed table into the not-distributed note, open-provenance item marked resolved; §5 wired illustrations 26 → 27 (alternates 10 → 9); §6 RTP-described-still sentence updated.
- Focused tests updated: `tests/portraits.test.ts`, `tests/credits.test.ts`, `tests/credit-text.test.ts`.

## Resulting counts (derived from the code, not the old scan estimates)

- Distributed portrait photographs: **18 → 17** (`PORTRAIT_CREDITS` rows 18 → 17; credit rows total 24 → 23 with 6 place/document rows unchanged).
- Photo-backed portraits with licence URL: **13 → 12**; with change note: **12 → 11**.
- Illustration-backed PORTRAITS definitions: **26 → 27**, all 27 render-referenced. Total definitions remain **44**, of which **43 are render-referenced**; neto is the sole unwired definition (OI-09).
- EN credit vocabulary check: credits **24 → 23**, change notes **18 → 17**.
- Credits modal external photo links (proof metric): **42 → 40**.

## Residual rights limits

- The removed JPEG's RTP-origin question is **resolved by removal**, not by clearance: no RTP-derived still ships. If a Spínola photograph is ever reintroduced, it needs CEO/counsel clearance under D16 first.
- The illustration is original project artwork (all rights reserved pending the root LICENSE/EULA decision); it depicts a real historical person — likeness/personality-rights and no-endorsement caveats in the credits disclaimer still apply.
- Lead owner docs and `scripts/proof.mjs` were subsequently aligned to 23 credit rows = 17 portrait photos + 6 place/document images, 40 external links and the Archive SVG entry/lightbox guards. The legacy `scripts/qa/gc-part3-ui-mobile-en.mjs` remains a stale historical QA script and is not the current proof. The integrated candidate passed **57 suites / 529 tests** and **360 capture events / 82 scenes / 0 errors / 0 overflow**, with distinct entry/lightbox PNGs and focus restoration; see `research/qa/2026-12-23-core-closure-cycle-5.md`. Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` records the integrated candidate; register revision 5 resolves OI-08 for process/gate scope only. OI-13/OI-21/OI-22 and any future photograph clearance remain open.
