# Platform negative controls — cycle 9

**Date:** 2026-12-24
**Scope:** actual fail-closed controls run by the Lead with temporary output/dist overrides. Expected result is exit 1; none is a passing product test. Independent platform turn-3 review corroborated the Tauri artifacts and returned SHIP (`research/qa/2026-12-24-platform-evidence-review.md`).

## Headless Firefox

`scripts/qa/firefox-smoke.mjs` was exercised against temporary copies/output only:

1. **Compiled telemetry enabled:** exit **1**, `telemetry.buildDisabled=false`, `telemetryBuildDisabled=false`, `noFatal=false`. The real Firefox JSON remained SHA-256 `19664b8326bab9a2f66f7209d9cf53ee94c41d0df4e2c790f4f56007f5bf1c09`.
2. **Nonempty start capture with wrong phase semantics:** exit **1**, `start.screenshotCaptured=false`, `screenshotsBoundToDistAndPhase=false`, despite 351,981 nonempty bytes. Real JSON/PNGs were unchanged.
3. **Post-run temporary manifest mutation:** exit **1** after 18/19 checks, `dist.unchangedAfterRun=false`, `distIdentityStable=false`. Real JSON/PNGs were unchanged.

The accepted run remains 19/19 checks and 11/11 gates. These controls prove that compiled telemetry, semantic phase binding and complete dist identity are not vacuous.

## Visible Tauri

`scripts/qa/tauri_smoke.py` was exercised with `TAURI_SMOKE_OUT_JSON`, `TAURI_SMOKE_SHOT_DIR` and `TAURI_SMOKE_DIST_DIR` pointed to temporary directories:

1. **Compiled telemetry enabled:** one temporary bundle changed from `VITE_TELEMETRY:"0"` to `"1"`; exit **1**, `ok=false`, `telemetryBuildDisabled=false`, fatal `check failed: telemetry.buildDisabled`, **0 app launches**, owned processes `[]`, run directory removed.
2. **Temporary dist mutation after the initial real capture:** exit **1**, `ok=false`, `distIdentityStable=false`, `dist.unchangedAfterRun=false`, **29/30 checks**, seven captures, eight AT-SPI trees, five SQL snapshots, owned processes `[]`, run directory removed. Manifest changed from `c7bbc975a966921d8a8a403874ebe43ef78078c08f6ba4738425a318615f545d` to `139248afa126fc8487b6628afd90149bfd12cf46e534f88da6604ed922c01479` only in the temporary copy.

The before/after comparison covered the real final JSON plus 16 top-level Tauri PNG/AX files and found them byte-identical. A separate full audit subsequently verified all **55 current Tauri artifact entries** against their recorded sizes/hashes; the independent reviewer recomputed 43/43 text-artifact hashes and all 10 platform PNG byte sizes. No claim is made that the negative-control wrapper itself compared the 40 raw files before/after; their isolation follows from the temporary `TAURI_SMOKE_SHOT_DIR`, and their current integrity was verified separately.

The real final artifact remained SHA-256 `3f80975d083cb8a7e044f3392eb4a011dfe25af522932c981212616f4dbb8b89`. Temporary negative-control directories were removed after independent inspection. The 10 helper tests in `scripts/qa/test_tauri_smoke.py` additionally cover stale signatures, missing/duplicate/failed checks, pixel stability, SQLite decoding and compiled telemetry enabled/DEV=true rejection under both `/usr/bin/python3` and PATH `python3`.

## Boundary

These controls validate QA evidence gates only. They are not product mutation-testing coverage, human platform acceptance, CEO playtest, external rights clearance or CC-1 closure.
