# Android APK build report — 2026-12-18

**Status: PASS** — installable release APK built and signed (Android debug key, debug-signed sideload artifact) for package `pt.quintoimperio.jogo`, from a pinned snapshot of `HEAD` (`9a0ed41`), on 2026-12-17 19:17–19:37 WET. No product/UI files or `tauri.conf.json` were modified.

## Artefact

| Field | Value |
| --- | --- |
| Test APK | `/tmp/opencode/quinto-imperio-android-test.apk` |
| Repo copy (git-ignored) | `dist-android/quinto-imperio-android-release.apk` |
| Build output | `src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk` |
| Size | **29,213,929 bytes** (27.9 MiB / `28M`) |
| SHA-256 | `58c99a67a27449a675de611916168909d0246f49c9d523f8af62d11d0d67a2e3` |
| Package | `pt.quintoimperio.jogo` |
| Version | `versionName 0.1.0`, `versionCode 1000` |
| Launcher label | `Quinto Império` |
| minSdk / targetSdk / compileSdk | `24` (Android 7.0) / `37` / `37` (Android 17) |
| ABIs | `arm64-v8a`, `x86_64` |
| Signature | APK Signature Scheme v2, `C=US, O=Android, CN=Android Debug` (debug certificate, SHA-256 `9da30c93…53a3e05`) |
| zipalign | OK (4-byte aligned, `zipalign -c -v 4`) |
| Permissions | `INTERNET`, `ACCESS_LOCAL_NETWORK` (WebView/AndroidX), `pt.quintoimperio.jogo.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; leanback `required=false` |
| Launch activity | `pt.quintoimperio.jogo.MainActivity` |

Note: this is a **debug-signed release build** (optimised release binary, signed with the auto-generated Android debug keystore so it can be sideloaded). It is fine for tablet testing and internal release assets; Play Store and public production releases need a real upload keystore (see «Remaining for signed release»).

A debug-variant APK was also proven: `app-universal-debug.apk`, 253 MB, same package/label/ABIs, debug-signed — usable but large because `keepDebugSymbols` bundles ~129 MB debug `.so` per ABI; prefer the release APK above.

## Reproduce

```bash
# From the repo root (or a clean snapshot of HEAD):
scripts/build-android-apk.sh --release

# Other modes / targets:
scripts/build-android-apk.sh --debug
scripts/build-android-apk.sh --release --targets "aarch64"   # arm64-only, smaller APK
```

The script:
1. Resolves `ANDROID_HOME`/`ANDROID_SDK_ROOT` (default `~/Android/Sdk`), `NDK_HOME` (prefers `ndk/28.2.13676358`, else newest installed), and `JAVA_HOME` (existing JDK 17+, else `mise where java@temurin-17.0.21.1+2` / `java@temurin-17`); adds JDK, `platform-tools`, `cmdline-tools/latest/bin`, newest `build-tools` to `PATH`.
2. Checks `npm`, `cargo`, `cargo tauri` (CLI 2), installs missing Rust Android targets via `rustup target add`, runs `npm ci` only if `node_modules` is absent.
3. Runs `npm run build` (TypeScript + Vite → `dist/`).
4. Runs `cargo tauri android init --ci` only if `src-tauri/gen/android` is missing (it is committed, so normally skipped).
5. Runs `cargo tauri android build --apk --ci --target <targets> [--debug]`, which builds the Rust `cdylib` per ABI and invokes Gradle.
6. Copies the APK to `dist-android/quinto-imperio-android-<mode>.apk`, verifies its signature with `apksigner`, and prints path, size, SHA-256, package/SDK/ABI summary and signer DN. If a freshly re-initialised project produces an unsigned release APK, the script signs it with `keystore.properties` or the debug keystore via `apksigner`.

Proof run was executed on an isolated snapshot of `HEAD` `9a0ed41` (`git archive HEAD` extracted outside the repo so parallel UI edits were untouched), with the reviewed `src-tauri/gen/android` changes and the script copied in. Earlier cold builds in that snapshot proved `cargo tauri android init --ci`, `cargo tauri android build --apk --debug --target aarch64 x86_64` and `cargo tauri android build --apk --target aarch64 x86_64 --ci`, then the script itself produced the final signed release APK. First cold build needs network (Gradle 9.6.1 distribution, AGP/Kotlin/AndroidX Maven artefacts, Rust crates, SDK platform 37.0); rebuilds are incremental.

### Manual equivalent (if not using the script)

```bash
export ANDROID_HOME="$HOME/Android/Sdk" ANDROID_SDK_ROOT="$HOME/Android/Sdk"
export NDK_HOME="$HOME/Android/Sdk/ndk/28.2.13676358"
export JAVA_HOME="$(mise where java@temurin-17.0.21.1+2)"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/build-tools/36.0.0:$PATH"

npm run build
cargo tauri android build --apk --ci --target aarch64 x86_64   # release (add --debug for debug)
```

## Toolchain versions

| Component | Version / path |
| --- | --- |
| Tauri CLI | `tauri-cli 2.12.5` (`cargo tauri`) |
| Tauri crates | `tauri 2.13.1`, `tauri-build 2.8.1`, `wry 0.58.2`, `tao 0.38.0` (from `src-tauri/Cargo.lock`) |
| Rust | `rustc 1.100.0 (0ef1bc386 2026-11-09)`, `cargo 1.100.0`; targets `aarch64-linux-android`, `x86_64-linux-android` (`armv7-linux-androideabi`, `i686-linux-android` also installed) |
| Node / npm | `v26.14.0` / `11.21.3` |
| JDK | Eclipse Temurin `17.0.21.1+2` via mise (`mise where java@temurin-17.0.21.1+2`) |
| Gradle | `9.6.1` (wrapper, downloaded by `gradlew`; embedded Kotlin 2.3.21) |
| Android Gradle Plugin | `9.3.1` (`com.android.tools.build:gradle`), Kotlin Gradle plugin `2.2.10` |
| Android SDK | `/home/andresantos/Android/Sdk`; Platform `android-37.0` (auto-installed by AGP during first build, license accepted), platform-tools `37.0.3`, build-tools `36.0.0` (used for `aapt2`/`apksigner`/`zipalign`), emulator `37.3.10` |
| Android NDK | `28.2.13676358` (`/home/andresantos/Android/Sdk/ndk/28.2.13676358`, auto-detected by Tauri CLI: `Using installed NDK`) |

Build times in the snapshot: cold debug universal ~6 min with `CARGO_BUILD_JOBS=2` (first target 2m43s, second 2m59s, plus Gradle); cold release universal ~10 min (Rust targets 5m01s + ~4m40s, plus Gradle); incremental script re-run after the signing/label edits ~1–2 min. Gradle caches live in `~/.gradle` (`gradle-9.6.1-bin`, AGP 9.3.1 and dependencies downloaded on first run).

## Emulator / device verification

- `adb devices`: no physical device attached.
- A local AVD was created: `quinto-api34` (Pixel Tablet, Android 14 / API 34, `default/x86_64`, 1600×1000 @ 240 dpi; `avdmanager create avd -n quinto-api34 -k "system-images;android-34;default;x86_64" -d pixel_tablet`; AVD home `~/.config/.android/avd` because `XDG_CONFIG_HOME` is set).
- Hardware-accelerated emulator launch failed on this host: `KVM: entry failed, hardware error 0x0` / `kvm_arch_handle_exit: hardware error happened in KVM` (nested KVM unusable even though `emulator -accel-check` reports KVM present).
- Software TCG fallback (`ANDROID_I_WANT_MY_TCG=yes -accel off`, 4 cores, 2 GB RAM, 1600×1000) started but `adb devices` still showed `emulator-5554 offline` after ~5 minutes; the process did not complete booting (and was terminated by an environment restart). No screenshot or on-device launch was obtained.
- **Result: not installed or launched on any device/emulator.** Static verification was done instead: `apksigner verify --verbose --print-certs` (Verifies, v2 scheme, CN=Android Debug), `zipalign -c -v 4` (OK), `aapt2 dump badging` / `apkanalyzer manifest print` (package, label, SDKs, ABIs, launch activity as listed above). Next step for real-device proof: install the APK on the target Android tablet via the instructions below.

## Files added / changed in the main repo

- `scripts/build-android-apk.sh` — new, executable; reproducible build script described above.
- `src-tauri/gen/android/**` — new, 40 files generated by `cargo tauri android init --ci` (Tauri CLI 2.12.5) and committed so builds do not depend on re-running init. Contains Gradle wrapper (`gradlew`, `gradle-wrapper.jar`, `gradle-9.6.1`), `build.gradle.kts` (AGP 9.3.1), `buildSrc` Rust Gradle plugin (`BuildTask.kt`, `RustPlugin.kt`), `settings.gradle`, `gradle.properties`, `app/build.gradle.kts`, `AndroidManifest.xml`, `MainActivity.kt`, launcher resources (`mipmap-*` icons derived from `src-tauri/icons/icon.png`), `themes.xml`, `strings.xml`.
  - Edits vs stock template (2 files):
    - `app/build.gradle.kts`: added optional `keystore.properties` loader + `signingConfigs { create("release") }`; release build type uses that config when `keystore.properties` exists, otherwise falls back to Gradle's built-in `debug` signing config — so `cargo tauri android build --apk` yields an installable `app-universal-release.apk` instead of `app-universal-release-unsigned.apk`. With `keystore.properties` present (ignored by git) the same command produces a keystore-signed release APK.
    - `app/src/main/res/values/strings.xml`: launcher/activity label set to `Quinto Império` (stock init wrote `Quinto Imperio` without accent from `productName`).
    - `.gitignore`: added `.kotlin`, `*.jks`, `*.keystore` to the stock template ignores (already covered `build`, `.gradle`, `local.properties`, `keystore.properties`, `.tauri`, `tauri.settings.gradle`, generated Kotlin/`jniLibs`/`assets/tauri.conf.json`).
- `.gitignore` (root): added Tauri Android build/local signing ignores (`src-tauri/gen/android/app/build`, `build`, `buildSrc/build`, `.gradle`, `.kotlin`, `buildSrc/.gradle`, `buildSrc/.kotlin`, `local.properties`, `keystore.properties`, `key.properties`, `*.jks`, `*.keystore`) and `dist-android`.
- `research/ops/2026-12-18-android-apk.md` — this report.
- `src-tauri/tauri.conf.json` / `src-tauri/Cargo.toml`: **no change needed** (`identifier pt.quintoimperio.jogo`, `productName`, `version 0.1.0`, `frontendDist ../dist` already work; Android minSdk defaults to 24 from the Tauri template; desktop `bundle.targets` is ignored on Android).
- Not committed: `dist-android/` (ignored, holds the 28 MB APK copy for local/release-asset pickup), `/tmp/opencode/quinto-imperio-android-test.apk`.

Generated at build time and git-ignored (do not commit): `src-tauri/gen/android/tauri.settings.gradle`, `.tauri/`, `.gradle/`, `.kotlin/`, `build/`, `buildSrc/build|.gradle|.kotlin`, `app/build/`, `app/tauri.build.gradle.kts`, `app/tauri.properties`, `app/proguard-tauri.pro`, `app/src/main/assets/tauri.conf.json`, `app/src/main/java/pt/quintoimperio/jogo/generated/**`, `app/src/main/jniLibs/**/*.so` (symlinks to `src-tauri/target/...`), `local.properties`, `keystore.properties`.

## Issues encountered and fixes

1. **Missing Android SDK Platform 37.0.** The stock Tauri 2.12.5 template targets `compileSdk = 37` / `targetSdk = 37`; only `android-36` was pre-installed. AGP 9.3.1 auto-downloaded and installed `platforms/android-37.0` (revision 2) during the first Gradle build using the accepted SDK licenses. On another/offline machine, install it first (`sdkmanager "platforms;android-37.0"`) or let AGP download it with network + accepted licenses. No template change was needed.
2. **Release APK was unsigned.** The stock template has no `signingConfig` for release, so `cargo tauri android build --apk` produced `app-universal-release-unsigned.apk` (exit 0, not installable). Fixed in `app/build.gradle.kts` with optional `keystore.properties` support and debug-keystore fallback for sideload builds; the script also has an `apksigner` fallback if `gen/android` is regenerated from the stock template.
3. **Debug universal APK is 253 MB.** `debug` build type sets `keepDebugSymbols` on all `jniLibs`, keeping ~129 MB `.so` per ABI (arm64-v8a + x86_64). Release strips them: universal release is 29.2 MB. Use `--release` for tablets/Release assets; `--debug --targets "aarch64"` still gives ~130 MB.
4. **`jar`/`apksigner`/`sdkmanager` need `JAVA_HOME/bin` in `PATH`.** `mise` does not set a default global Java in this shell, so bare `java` resolves to a shim error. The script exports `JAVA_HOME` (from `mise where java@temurin-17.0.21.1+2`) and prepends `$JAVA_HOME/bin` to `PATH`.
5. **AGP 9.3.1 / Tauri template deprecation warnings** (`android.newDsl=false`, `android.builtInKotlin=false`, `android.proguard.failOnMissingFiles=false`, legacy variant API, deprecated WebView/Activity Kotlin overrides in Tauri `tauri-android`). Harmless build-time warnings from Tauri v2's template compatibility flags; no action taken.
6. **Emulator KVM failure on this host** (see Emulator section). Physical tablet install remains the real-device test.

## Install on an Android tablet (testing)

Requirements: Android 7.0+ (API 24) tablet with `arm64-v8a` (all modern tablets).

**Option A — adb over USB**
1. On the tablet: Settings → About → tap Build number 7× to enable Developer options; enable USB debugging; connect USB and accept the RSA prompt.
2. On this machine:
   ```bash
   adb install -r /tmp/opencode/quinto-imperio-android-test.apk
   adb shell am start -n pt.quintoimperio.jogo/.MainActivity
   ```
3. If an older build with a different signing key is installed: `adb uninstall pt.quintoimperio.jogo` then install again.

**Option B — copy the file (no cable)**
1. Copy `/tmp/opencode/quinto-imperio-android-test.apk` (or `dist-android/quinto-imperio-android-release.apk`) to the tablet via USB storage, email, cloud drive or `adb push`.
2. Open the APK from Files/Downloads. When prompted, allow **Install unknown apps** for the file manager/browser.
3. Play Protect may warn that the app is from an unknown developer (normal for a debug-signed sideload): choose *More details → Install anyway*.
4. Launch the **Quinto Império** icon; the Tauri WebView opens fullscreen.

## Remaining for a signed release / Play Store

- **Upload keystore**: generate once with `keytool -genkeypair -keystore quinto-imperio-release.jks -alias quinto -keyalg RSA -keysize 2048 -validity 10000` (store offline + CI secret, never commit). Create `src-tauri/gen/android/keystore.properties` (git-ignored):
  ```properties
  storeFile=/absolute/path/to/quinto-imperio-release.jks
  storePassword=…
  keyAlias=quinto
  keyPassword=…
  ```
  Then `scripts/build-android-apk.sh --release` builds and signs with that key (the committed `app/build.gradle.kts` picks it up). Use an absolute `storeFile` path because Gradle resolves relative paths against `app/`.
- **Store artefact**: Play requires an Android App Bundle (`.aab`) for new apps; build with `cargo tauri android build --aab` (or `--apk --aab`) signed by the upload key, with Play App Signing enabled. Bump `versionCode`/`versionName` per release (currently derived from `tauri.conf.json` version `0.1.0` → code `1000`; can set `bundle.android.versionCode` or Tauri Android config).
- **Store listing/compliance**: privacy policy URL, Data safety form (dev telemetry is local-only; confirm no network collection in release), content rating questionnaire (historical war/colonial themes, no ads/IAP), tablet screenshots and large-screen declaration, closed testing requirement for new personal Play Console accounts.
- **Polish (optional)**: adaptive launcher icon (`mipmap-anydpi-v26` foreground/background; current icons are legacy PNG mipmaps generated from `src-tauri/icons/icon.png`), arm64-only or `--split-per-abi` to shrink downloads, APK/AAB size review, Play Console internal testing track for tablet testers, and a real-device smoke test on the target tablet.

## Final APK — visual block commit `32b34a5` (2026-12-18)

Rebuilt from the committed clean tree (`32b34a5`, V1/V2 visual block) with `scripts/build-android-apk.sh --release` (frontend build with `VITE_TELEMETRY` unset; release Rust profile; debug-signed sideload artefact; no product code changes).

| Field | Value |
| --- | --- |
| Repo copy (git-ignored) | `dist-android/quinto-imperio-android-release.apk` |
| Share copy | `/tmp/opencode/quinto-imperio-android-32b34a5.apk` |
| Size | **29,347,337 bytes** (28.0 MiB) |
| SHA-256 | `d6657bedd04d868ab62a2a453ac950d722a2024e1373c32ee3e56af5cd0f8e5b` |
| Package / label | `pt.quintoimperio.jogo` / `Quinto Império` |
| Version | `versionName 0.1.0`, `versionCode 1000` |
| minSdk / targetSdk | 24 (Android 7.0+) / 37 |
| ABIs | `arm64-v8a`, `x86_64` |
| Signature | APK Signature Scheme v2, Android debug certificate (sideload) |
| zipalign | `Verification successful` (4-byte aligned) |
| Telemetry | dev telemetry disabled in the frontend build (`env -u VITE_TELEMETRY npm run build`) |
| Device test | not run on physical tablet/emulator in this environment (no device/KVM); static apksigner/zipalign/aapt2 checks passed; web build proven by `npm run check` + full `npm run proof` on `32b34a5` |

Install on tablet: copy the APK to the tablet, open it in Files, allow «Install unknown apps» for the file manager, then install; or with developer USB debugging run `adb install -r dist-android/quinto-imperio-android-release.apk`. This is a debug-signed sideload build for testing — Play Store/production needs an upload keystore (deferred per D20).

## Final APK — commit `2172b1f` (supersedes `32b34a5`; Pages asset-path fix + start-screen coherence)

Rebuilt from the clean committed tree `2172b1f` with `scripts/build-android-apk.sh --release` after the GitHub Pages `assetUrl` fix and the start-screen menu regrouping (so the tablet APK also shows the coherent boxed menu). Frontend build with `VITE_TELEMETRY` unset; no device test in this environment.

| Field | Value |
| --- | --- |
| Repo copy (git-ignored) | `dist-android/quinto-imperio-android-release.apk` |
| Share copy | `/tmp/opencode/quinto-imperio-android-2172b1f.apk` |
| Size | **29,347,785 bytes** (28.0 MiB) |
| SHA-256 | `f453d25acc3e1245eaab41cec6c9a43f9733f1ec586190a42890bc4d79625a52` |
| Package / label | `pt.quintoimperio.jogo` / `Quinto Império` |
| Version | `versionName 0.1.0`, `versionCode 1000` |
| minSdk / targetSdk | 24 (Android 7.0+) / 37 |
| ABIs | `arm64-v8a`, `x86_64` |
| Signature | APK Signature Scheme v2, Android debug certificate (sideload) |
| zipalign | `Verification successful` (4-byte aligned) |
| Telemetry | dev telemetry disabled (`env -u VITE_TELEMETRY npm run build`) |
| Source checks | `npm run check` 29 suites / 249 tests, ESLint 0, build, a11y 0/11 on `2172b1f`; `npm run proof` 323 shots / 83 scenes / 35 turns / 0 console errors / 0 overflow on `2172b1f` |

## Final APK — commit `1dcdb58` (accurate strategic map outlines + Portugal dateline; supersedes `2172b1f`)

Rebuilt from clean `1dcdb58` with `scripts/build-android-apk.sh --release` (frontend with `VITE_TELEMETRY` unset). Live GitHub Pages deploy of `1dcdb58` verified with Playwright: start menu grouped (3 boxed main actions fresh / 4 utility links), newspaper edition «PORTUGAL · quarta-feira, 25 de janeiro de 1961 · 10 centavos», strategic map modal 4 cards (Portugal, Angola, Guiné, Moçambique) with Natural Earth paths (964/655/3157/983 chars), text alternative contains Portugal, 0 failed requests, 0 console errors; images remain 200 under `/guerra-colonial/...`.

| Field | Value |
| --- | --- |
| Repo copy (git-ignored) | `dist-android/quinto-imperio-android-release.apk` |
| Share copy | `/tmp/opencode/quinto-imperio-android-1dcdb58.apk` |
| Size | **29,350,249 bytes** (28.0 MiB) |
| SHA-256 | `1b5fb7e46440790d2c2635ebc07a202654f6639fd18880700ebc93590f0f605f` |
| Package / label | `pt.quintoimperio.jogo` / `Quinto Império` |
| Version | `versionName 0.1.0`, `versionCode 1000` |
| minSdk / targetSdk | 24 (Android 7.0+) / 37 |
| ABIs | `arm64-v8a`, `x86_64` |
| Signature | APK Signature Scheme v2, Android debug certificate (sideload) |
| zipalign | `Verification successful` (4-byte aligned) |
| Telemetry | dev telemetry disabled |
| Source checks | `check` 31 suites / 254 tests, a11y 0/11; `proof` 323 shots / 83 scenes / 35 turns / 2 alt / 0 errors / 0 overflow on `1dcdb58` |
| Device test | not run in this environment (no physical device/KVM); static apksigner/zipalign/aapt2 + web proof/Pages live checks |

## Final APK — commit `eadbad0` (audit reconciliation fixes; supersedes `1dcdb58`)

Rebuilt from the clean merged `master` commit `eadbad0` (fast-forward merge of `audit-fixes`; full SHA `eadbad071bb0398997c17dd7288a9143075e2507`) with `scripts/build-android-apk.sh --release` on 2026-12-18. Frontend build ran with `VITE_TELEMETRY` unset (dev telemetry disabled); release Rust profile; debug-signed sideload artefact; no product/Tauri source changes. No device/emulator test was possible in this environment (no physical device; KVM unavailable) — static signature/alignment/badging checks + full web proof/Pages live checks only.

| Field | Value |
| --- | --- |
| Repo copy (git-ignored) | `dist-android/quinto-imperio-android-release.apk` |
| Share copy | `/tmp/opencode/quinto-imperio-android-eadbad0.apk` |
| Size | **29,384,745 bytes** (28.0 MiB) |
| SHA-256 | `e693a668cae3ccaed864a3104c999836d9398a2ff16df726021417c0b73773ee` |
| Package / label | `pt.quintoimperio.jogo` / `Quinto Império` |
| Version | `versionName 0.1.0`, `versionCode 1000` |
| minSdk / targetSdk | 24 (Android 7.0+) / 37 |
| ABIs | `arm64-v8a`, `x86_64` |
| Signature | APK Signature Scheme v2 verified (`Verifies`; `C=US, O=Android, CN=Android Debug`, debug-signed sideload) |
| zipalign | `Verification successful` (4-byte aligned) |
| Telemetry | dev telemetry disabled (frontend build with `VITE_TELEMETRY` unset) |
| Source checks | `npm run check`: typecheck clean, ESLint 0, Vitest **45 suites / 369 tests**, build, a11y 0/11; `npm run proof`: **323 screenshots, 82 scenes, 35 turns, 1 natural alternative event (`Os colonos levantados`), 0 console errors, 0 overflow** on `eadbad0` |
| Live Pages | `https://santolass06.github.io/guerra-colonial/` deployed from `eadbad0`; Playwright live check: bundle contains all fix strings, start + credits modal (23 rows, repo/contact URL, no placeholders), images 200 under `/guerra-colonial/...`, turn-0 briefing «PORTUGAL · QUARTA-FEIRA, 25 DE JANEIRO DE 1961 · 10 CENTAVOS» with look-ahead caption + strategic map launcher, 0 console errors, 0 failed requests |

Install on tablet: copy `/tmp/opencode/quinto-imperio-android-eadbad0.apk` (or `dist-android/quinto-imperio-android-release.apk`) to the tablet, open it in Files, allow «Install unknown apps» for the file manager, then install; or `adb install -r /tmp/opencode/quinto-imperio-android-eadbad0.apk`. This is a debug-signed sideload build for testing; Play Store/public production needs a real upload keystore (deferred per D20).
