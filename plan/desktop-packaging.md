# Desktop packaging (Tauri v2) — 2026-12-16

Owner: Studio Director. Status: **compiles and bundles on Linux**; guards in `tests/desktop.test.ts`.

## What was added

- `src-tauri/Cargo.toml` — Rust crate `guerra-colonial` (lib `guerra_colonial_lib` + binary), `tauri = "2"`, `tauri-build = "2"`, serde/serde_json. `src-tauri/Cargo.lock` is committed for reproducible builds.
- `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`, `src-tauri/build.rs` — minimal Tauri v2 entrypoint (`tauri::generate_context!`).
- `src-tauri/tauri.conf.json` — product name `1961 O Ano Horrivel` (ASCII-safe package name), version `0.1.0`, identifier `pt.estudio.anon-horrivel`; window `main` (1366×860, min 960×640, title «1961 · O Ano Horrível»); `beforeDevCommand: npm run dev`, `devUrl: http://127.0.0.1:5173`, `beforeBuildCommand: npm run build`, `frontendDist: ../dist`; bundle active (deb + appimage), category `Game`, short/long descriptions in PT-PT; strict production CSP (`default-src 'self'; script-src 'self'` without `unsafe-eval`; `style-src 'self' 'unsafe-inline'` for React inline widths; `img-src 'self' data:`; `font-src 'self' data:`; `connect-src 'self' ipc: http://ipc.localhost`).
- `src-tauri/capabilities/default.json` — default capability for window `main`, only `core:default` (no filesystem/shell/HTTP plugins: the game is fully local and needs no extra permissions).
- `src-tauri/icons/` — generated from `public/favicon.svg` with `cargo tauri icon` (32×32, 128×128, 128×128@2x, icon.icns, icon.ico, Windows Store logos; Android/iOS sets removed — desktop target).
- npm scripts: `desktop:dev` (`cargo tauri dev`), `desktop:build` (`cargo tauri build`), `desktop:check` (`cargo check --manifest-path src-tauri/Cargo.toml`).
- `.gitignore`: `src-tauri/target`, `src-tauri/gen/schemas`.

## Verification performed in this environment (Linux x86_64, WebKitGTK 2.54.3, Rust 1.100)

1. `cargo build --manifest-path src-tauri/Cargo.toml` — compiled `src-tauri/target/debug/guerra-colonial` in 51.49 s.
2. `cargo tauri build --debug --bundles deb` — ran `npm run build`, compiled Tauri and produced `src-tauri/target/debug/bundle/deb/1961 O Ano Horrivel_0.1.0_amd64.deb` (48.93 MiB).
3. `tests/desktop.test.ts` validates config, CSP, icon files, Rust entrypoints, capability, scripts and HTML metadata on every `npm test` / `npm run check`.

## Known limits / next steps for distribution

- The app was **not launched in a visible window** here: the build agent has no X11/Wayland display or Xvfb. First manual smoke test on a desktop session (`npm run desktop:dev`, then the `.deb`) is still needed.
- Release builds (`cargo tauri build` without `--debug`) produce optimised AppImage/deb; cross-platform installers (Windows MSI/NSIS, macOS DMG) need their native runners/CI and code-signing certificates.
- Code signing, auto-updater and crash reporting are not configured (no signing keys / server available; also no telemetry by design).
- CSP was configured for the bundled app; verify recorded audio or any future external link still complies (currently no network requests at runtime).
