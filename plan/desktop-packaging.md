# Desktop packaging (Tauri v2) — updated 2026-12-24

Owner: Production & Release Management + Engineering. Status: **Linux debug build and reusable visible WebKitGTK smoke are green (30/30 checks, 14/14 gates); independent platform turn-3 re-review is SHIP; independent final verification turn-2 re-review is SHIP (`research/qa/2026-12-24-final-verification-review.md`); final governed gate passed; local commit is pending. Release builds, installers and other platforms remain unapproved.**

> **Review history:** independent platform review turn 2 returned NO-SHIP for the first ad-hoc Tauri artifact (F1 raw persistence/driver, F2 transitional AT-SPI evidence, F3 build-unbound telemetry) and for Firefox dist/capture binding (F4). The reusable drivers and raw evidence below are the remediation, not acceptance of the rejected artifact. Do not cite the old 23-check Tauri artifact or the old 16-check Firefox artifact as current evidence.

## Current packaging

- `src-tauri/Cargo.toml` — Rust crate `guerra-colonial` (library `guerra_colonial_lib` + binary), Tauri v2, serde/serde_json; `src-tauri/Cargo.lock` is committed.
- `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`, `src-tauri/build.rs` — minimal Tauri v2 entrypoint (`tauri::generate_context!`).
- `src-tauri/tauri.conf.json` — product name `Quinto Imperio`, identifier `pt.quintoimperio.jogo`, version `0.1.0`; window `main` (1366×860, minimum 960×640) titled «Quinto Império — História de Semi-Ficção Portuguesa»; `frontendDist: ../dist`; strict production CSP; bundle category `Game`.
- `src-tauri/capabilities/default.json` — default capability for window `main`, only `core:default`; no filesystem/shell/HTTP plugins.
- `src-tauri/icons/` — generated from the project favicon; Android/iOS icon sets are not a desktop-target claim.
- npm scripts: `desktop:dev`, `desktop:build`, `desktop:check`, plus reusable QA drivers `platform:tauri` and `platform:firefox`; `tests/desktop.test.ts` guards config, CSP, icons, Rust entrypoints, capability, scripts and HTML metadata.

## Verification performed on 2026-12-24

1. `npm run build && cargo tauri build --debug --no-bundle` exited **0** in process `process-2ce53bb555be-c024455e0ce6eb5401582126`.
2. Binary: `src-tauri/target/debug/guerra-colonial`, **199,023,112 bytes**, SHA-256 `ce2086cdd6aadbcf9e0941936eebf9ddf26b40d88b9906bfe1ffe0d7be4198bd`; WebKitGTK 2.54.3, Rust 1.100.0, Hyprland 0.57.2/Wayland on Linux x86_64.
3. Reusable driver: `scripts/qa/tauri_smoke.py`, SHA-256 `9b9782879ebdb0a419609d829cb93e617f4c75c8abf5658f11721df0e7959729`, with 30 declared exact checks. `scripts/qa/test_tauri_smoke.py` has **10 helper tests**, passing under both `/usr/bin/python3` and PATH `python3`.
4. Current artifact: [`research/qa/2026-12-24-tauri-smoke.json`](../research/qa/2026-12-24-tauri-smoke.json), **ok=true / 30 of 30 checks / 14 of 14 gates**, seven PNGs, eight AT-SPI trees, six actions and five SQLite snapshots; 55 artifact entries have verified sizes/hashes. Artifact SHA-256 `3f80975d083cb8a7e044f3392eb4a011dfe25af522932c981212616f4dbb8b89`.
5. Flow proven with an isolated fresh profile: start without Continue → «Novo Governo» → prologue → «Abrir o gabinete» → «O paquete desaparecido» → «Guardar» → «Menu» / «Continuar» → the same scene. The owned process was then stopped and relaunched with the same isolated XDG directories; raw primary/backup save-value hashes were identical across before-restart, after-stop, after-relaunch and after-continue, and «Continuar» restored the same scene. Launch/stop identity uses PID, Hyprland address/class and `/proc` start time, not address alone.
6. Save evidence: consistent read-only SQLite backup-API snapshots plus immutable ItemTable UTF-16LE JSON dumps are preserved under `proof/platform/tauri-raw/`; all five databases report `integrityCheck=ok`. Primary `guerra-colonial-save-v1` and backup are present; envelope version 1, app version 0.1.0, phase `scene`, turn −1, scene index 0, queue [`p_santa_maria`]. Raw state has no `guided` key; none is invented. The exact transient status text `PROGRESSO GUARDADO` is captured through the unbound AT-SPI Text interface, case-insensitively matched while preserving the observed uppercase string.
7. Capture method: background direct AT-SPI presses only; exact owned Hyprland client identity/geometry and raw before/after JSON are preserved for every capture. Each accepted PNG requires three identical pixel hashes, a new-phase hash and matching semantic documents/headings/buttons afterward; transient status changes are recorded separately. Menu is an `atMenu` overlay while `state.phase` remains `scene`, so its scene document title is expected; an actual restart boots `phase=start` and has the title-screen document.
8. Telemetry: the actual gate is static production-bundle evidence (`VITE_TELEMETRY:"0"`, enable comparison and no compiled DEV=true), bound to the complete dist manifest. Native telemetry-log absence is informational only because the sink belongs to Vite middleware. The log is measured before owned run-directory removal.
9. Actual negative controls using temporary output/dist overrides both exited **1** without changing real artifacts: compiled telemetry enabled failed before any app launch; a temporary dist mutation after the first capture finished with 29/30 checks and `distIdentityStable=false`. Unit controls also cover stale signatures, missing/duplicate/failed checks and pixel stability.
10. Final governed gate: `VITE_TELEMETRY=0 TELEMETRY_LOG=/tmp/guerra-cycle9-check-final-20261224.jsonl npm run check` exited **0** with **68 suites / 687 tests**, a11y **0/11**, **25 Python tests + 37/37 visual-rights checks**. The current 74-file dist manifest is byte-identical to both platform artifacts at SHA-256 `c7bbc975a966921d8a8a403874ebe43ef78078c08f6ba4738425a318615f545d`; the telemetry log is absent and no QA listener or owned app process remains.

A gate invocation without `VITE_TELEMETRY=0` produced a different bundle with the telemetry property absent (`{}`). The fail-closed platform gate rejected that form, the Lead caught the dist mismatch, and the governed gate was rerun until all 74 files matched byte-for-byte. No product source changed during that investigation; always use the governed environment for evidence builds.

## Capture and evidence limits

- PNGs exclude the top **80 logical pixels** because a persistent unrelated external notification overlapped that strip. Filtered `omarchy-notifications` layer JSON is preserved; no full-window/top-bar pixel claim, full-desktop capture, notification interaction or foreground/global input is made. Top-bar controls are verified through AT-SPI. Logical capture 752×758 produces physical 940×947 PNGs at monitor scale 1.25; both are recorded.
- AT-SPI frames are window-relative semantic-only (960×838 in this run), while Hyprland clients are 752×838. No uniform coordinate-scale mapping is asserted; raw frames, client geometry, monitor scale and physical PNG dimensions are preserved.
- This is automated visible-platform QA, not a human playtest, task-time/misclick/comprehension measurement, manual screen-reader assessment, audible audio assessment or performance benchmark.
- All reported functional evidence uses isolated XDG directories. An earlier discovery instance used default XDG directories and was stopped before any New Game/save action; no claim is made that default caches were untouched.

## Known limits / next steps for distribution

- The smoke used the **debug binary**, not an optimised release build or an installed deb/AppImage. Earlier bundle history is not current installer approval.
- Windows MSI/NSIS and macOS DMG need their native runners/CI and code-signing certificates. Code signing, auto-updater and crash reporting are not configured.
- Android emulator/real-device checks remain explicit exclusions: emulator console transport requires fixed even ports rather than port 0, no real device is available, and no existing AVD/ADB server was touched.
- Manual screen-reader testing, target-hardware performance, human listening/taste and CEO platform acceptance remain open. Firefox headless smoke is separate evidence in `research/qa/2026-12-23-firefox-smoke.json` (19/19 checks, 11/11 gates); it is not visible-browser or audible-audio evidence.
- Independent platform turn-3 re-review is SHIP (`research/qa/2026-12-24-platform-evidence-review.md`). Independent final verification turn-2 re-review is SHIP (`research/qa/2026-12-24-final-verification-review.md`). Rerun the governed final gate after the last edit before the local cycle-9 commit. Formal CC-1 closure and push remain separate CEO-gated decisions.
