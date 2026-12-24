# Independent platform evidence review — cycle 9 turn 3

**Reviewer:** `/root/cc1-platform-evidence-review`
**Date:** 2026-12-24
**Verdict:** **SHIP**. All four turn-2 findings are remediated and independently verified. No remaining material finding. Verification was read-only; environment-bound limits are stated below and are not converted into stronger claims.

## Artifacts reviewed

- `research/qa/2026-12-23-firefox-smoke.json` — 33,553 bytes, SHA-256 `19664b8326bab9a2f66f7209d9cf53ee94c41d0df4e2c790f4f56007f5bf1c09`; reviewer recomputed the exact hash.
- `research/qa/2026-12-24-tauri-smoke.json` — 167,473 bytes, SHA-256 `3f80975d083cb8a7e044f3392eb4a011dfe25af522932c981212616f4dbb8b89`; reviewer recomputed the exact hash and confirmed it stayed unchanged during the evidence hold.
- `scripts/qa/tauri_smoke.py` — SHA-256 `9b9782879ebdb0a419609d829cb93e617f4c75c8abf5658f11721df0e7959729`; reviewer recomputed the hash and reviewed all 959 lines.
- `proof/summary.json` — 350,986 bytes, SHA-256 `9a4835e1683bff0ad26883083db8a1b7be6da61362443ad45d3dea9c1751c36e`; reviewer recomputed the exact hash.
- Current Firefox/Tauri PNGs, AT-SPI trees, raw SQLite/ItemTable evidence, process/client/layer JSON, dist manifests, negative controls and cleanup paths.
- Lead control record: `research/qa/2026-12-24-platform-negative-controls.md` (added after the review to preserve the exact exit/gate results and before/after verification scope; it does not change the reviewed driver or accepted artifacts).

## Independent results

- Tauri reports **30/30 exact checks, 14/14 gates, 7 PNGs, 8 AT-SPI trees, 6 actions, 5 SQL snapshots and 55 artifact entries**. Declared and actual check sets match.
- Two real launches have distinct PID+`/proc` start-time identities: PID 1887792 ticks 7797048, stop exit −15 with no proc remaining; PID 1888279 ticks 7798102, using the same isolated XDG directories.
- Preserved ItemTable arrays are deep-equal across before-restart, after-stop, after-relaunch and after-continue. Primary raw value SHA-256 `55a87d0b…` and backup `61b930e6…` are identical across those four snapshots. `after-manual-save` differs only in `envelope.savedAt` from the later automatic Menu-time re-save; the restart chain is correctly anchored at `before-restart`.
- Reviewer recomputed 43/43 text-artifact hashes and sizes with zero mismatches; all 10 platform PNG byte sizes match current records. Lead separately recomputed every artifact hash, including PNG and SQLite binaries, and visually inspected all seven Tauri PNGs.
- Both platform JSON dist file lists are deep-equal. Reviewer recomputed manifest SHA-256 `c7bbc975a966921d8a8a403874ebe43ef78078c08f6ba4738425a318615f545d` from the recorded per-file hashes and found the exact 74-name on-disk set. Lead recomputed every current dist file hash and confirmed complete byte equality after the governed `VITE_TELEMETRY=0` gate.
- Compiled telemetry snippet SHA-256 `cc8bd58595fce3479cdd4e89c7fb8551ef20646fe5c14295a44b45b8b26db6a0` was recomputed and contains `VITE_TELEMETRY:"0"` plus the enable comparison. Both drivers fail closed before launch when the property is unset or enabled.
- Negative controls corroborated: compiled telemetry enabled produced `ok=false`, `telemetryBuildDisabled=false` and exit 1 before launch; temporary dist mutation produced `ok=false`, `distIdentityStable=false`, 29/30 checks and exit 1. Real artifact SHA-256 remained `3f80975d…`.
- Cleanup paths and the final isolated telemetry log are absent. No owned application process remains in the Lead's exact `/proc` check; no listener remains on 4173/4194/5173.

## F1–F4 dispositions

- **F1 raw SQLite/reusable driver — RESOLVED.** The reusable hash-recorded driver declares exact checks. Five consistent SQLite snapshots and five UTF-16LE ItemTable dumps are preserved and hash-chained. Restart identity is verified from the preserved files, not only from summary prose. The save toast is actually observed as `PROGRESSO GUARDADO` through unbound AT-SPI Text methods.
- **F2 AT-SPI/document/geometry/toast — RESOLVED.** No uniform coordinate mapping is claimed. Both coordinate spaces, monitor scale 1.25, physical 940×947 PNG dimensions and raw before/after client/monitor/layer evidence are preserved. Menu-overlay and restart-boot document predicates are distinct and source-corroborated. Semantic settling requires the expected predicate, three identical signatures and a post-capture re-read; transient statuses are separate.
- **F3 compiled telemetry binding — RESOLVED.** Static compiled-bundle evidence is the gate in both drivers; runtime `VITE_*` and native log absence are not build proof. The intermediate unset-property bundle was rejected before launch as designed. The governed rerun restored the exact recorded dist manifest.
- **F4 Firefox PNG/dist binding — RESOLVED.** Firefox records the complete dist manifest before/after and binds every capture to a fresh predicate-validated semantic phase plus the dist hash. It reports 19/19 exact checks and 11/11 gates; bytes-only captures cannot pass.

## Disclosed verification limits

1. The reviewer environment could not recompute PNG SHA-256, the five SQLite binary hashes or the 199 MB Tauri binary hash because binary/image bytes were not exposed. Mitigation: 10/10 PNG byte-size matches, 43/43 text-artifact hash matches, ItemTable content equality and per-row raw-value hashes, manifest recomputation, snippet hash, plus the Lead's full binary-hash recomputation and visual inspection. These are stated limits, not independent reviewer re-hashing claims.
2. Two minified single-line dist bundles exceeded reviewer read caps and were size-matched only; the other 30 text dist files hash-matched and the 74-name set was exact. The Lead independently recomputed the complete current manifest.
3. The reviewer did not independently re-execute `npm run check`, both Python environments, listener checks or the a11y-artifact hash in that environment. The Lead's actual exit-0 logs and hashes are reported separately; the reviewer read and logically checked the helper tests.
4. **Low observation, non-blocking:** the earlier green Tauri artifact `47a2b418…` was overwritten by `prepare_output()` and was not preserved. Current claims do not depend on it. The Lead removed that hash from current evidence narratives and cites only the preserved final artifact; it remains here only as review history. No repeat-run preservation claim is made.

## Scope

SHIP applies to the remediated technical platform evidence and its stated scope. It is not CEO acceptance, human playtest, manual screen-reader approval, audible-audio approval, release/installer/store approval, target-hardware performance evidence, external rights clearance or CC-1 closure. Final independent whole-diff/source/artifact/docs review remains a separate gate. No commit or push was performed by the reviewer.
