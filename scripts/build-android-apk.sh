#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

MODE="release"
TARGETS_RAW="aarch64 x86_64"

usage() {
  cat <<'EOF'
Usage: scripts/build-android-apk.sh [options]

Build an installable Android APK for Quinto Imperio into dist-android/ and print its
path, size and SHA-256. The APK is signed with the Android debug key unless a real
release keystore is configured in src-tauri/gen/android/keystore.properties.

Options:
  --release             Optimised release APK (default; ~30 MB universal)
  --debug               Debug APK, debug-signed (larger, unoptimised; for development)
  --targets "<list>"    Space-separated Rust Android targets (default: "aarch64 x86_64";
                        use "aarch64" for arm64-only, "all" for aarch64 armv7 i686 x86_64)
  -h, --help            Show this help

Environment overrides:
  ANDROID_HOME / ANDROID_SDK_ROOT   Android SDK (default: ~/Android/Sdk)
  NDK_HOME                           NDK (default: 28.2.13676358, else newest installed)
  JAVA_HOME                          JDK 17+ (default: mise java@temurin-17 when available)
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --release) MODE="release"; shift ;;
    --debug) MODE="debug"; shift ;;
    --targets)
      [ $# -ge 2 ] || { echo "error: --targets needs a value" >&2; exit 2; }
      TARGETS_RAW="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "error: unknown option: $1" >&2; usage >&2; exit 2 ;;
  esac
done

if [ "$TARGETS_RAW" = "all" ]; then
  TARGETS_RAW="aarch64 armv7 i686 x86_64"
fi
read -r -a TARGETS <<< "$TARGETS_RAW"
[ "${#TARGETS[@]}" -gt 0 ] || { echo "error: no targets given" >&2; exit 2; }
for t in "${TARGETS[@]}"; do
  case "$t" in
    aarch64|armv7|i686|x86_64) ;;
    *) echo "error: unsupported target '$t' (expected aarch64, armv7, i686 or x86_64)" >&2; exit 2 ;;
  esac
done

# --- Android SDK / NDK ---
ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
if [ ! -d "$ANDROID_HOME" ]; then
  echo "error: Android SDK not found at $ANDROID_HOME; set ANDROID_HOME" >&2
  exit 1
fi
export ANDROID_HOME
export ANDROID_SDK_ROOT="$ANDROID_HOME"

if [ -z "${NDK_HOME:-}" ] || [ ! -d "${NDK_HOME:-}" ]; then
  if [ -d "$ANDROID_HOME/ndk/28.2.13676358" ]; then
    NDK_HOME="$ANDROID_HOME/ndk/28.2.13676358"
  else
    NDK_HOME="$(find "$ANDROID_HOME/ndk" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | sort -V | tail -n 1 || true)"
  fi
fi
if [ -z "${NDK_HOME:-}" ] || [ ! -d "$NDK_HOME" ]; then
  echo "error: Android NDK not found; install it (e.g. sdkmanager 'ndk;28.2.13676358') or set NDK_HOME" >&2
  exit 1
fi
export NDK_HOME

# --- JDK 17+ (prefer existing JAVA_HOME, else mise temurin-17) ---
java_major() {
  "$1/bin/java" -version 2>&1 | sed -n 's/.*version "\([0-9][0-9]*\).*/\1/p' | head -n 1
}
JAVA_OK=0
if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/java" ]; then
  m="$(java_major "$JAVA_HOME")"
  if [ -n "$m" ] && [ "$m" -ge 17 ]; then JAVA_OK=1; fi
fi
if [ "$JAVA_OK" -ne 1 ] && command -v mise >/dev/null 2>&1; then
  for candidate in java@temurin-17.0.21.1+2 java@temurin-17; do
    p="$(mise where "$candidate" 2>/dev/null || true)"
    if [ -n "$p" ] && [ -x "$p/bin/java" ]; then
      m="$(java_major "$p")"
      if [ -n "$m" ] && [ "$m" -ge 17 ]; then
        JAVA_HOME="$p"
        JAVA_OK=1
        break
      fi
    fi
  done
fi
if [ "$JAVA_OK" -ne 1 ]; then
  echo "error: JDK 17+ not found; set JAVA_HOME (e.g. mise install java@temurin-17)" >&2
  exit 1
fi
export JAVA_HOME

BUILD_TOOLS="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | sort -V | tail -n 1 || true)"
PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"
if [ -n "$BUILD_TOOLS" ]; then PATH="$BUILD_TOOLS:$PATH"; fi
if [ -d "$ANDROID_HOME/cmdline-tools/latest/bin" ]; then
  PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
fi
export PATH

# --- Toolchain checks ---
command -v npm >/dev/null 2>&1 || { echo "error: npm not found" >&2; exit 1; }
command -v cargo >/dev/null 2>&1 || { echo "error: cargo not found" >&2; exit 1; }
if ! cargo tauri --version >/dev/null 2>&1; then
  echo "error: Tauri CLI 2 not found; install with: cargo install tauri-cli --version ^2 --locked" >&2
  exit 1
fi

declare -A TRIPLE=(
  [aarch64]=aarch64-linux-android
  [armv7]=armv7-linux-androideabi
  [i686]=i686-linux-android
  [x86_64]=x86_64-linux-android
)
if command -v rustup >/dev/null 2>&1; then
  INSTALLED="$(rustup target list --installed)"
  for t in "${TARGETS[@]}"; do
    if ! grep -qx "${TRIPLE[$t]}" <<< "$INSTALLED"; then
      echo "==> Installing Rust target ${TRIPLE[$t]}"
      rustup target add "${TRIPLE[$t]}"
    fi
  done
fi

if [ ! -d node_modules ]; then
  echo "==> Installing npm dependencies"
  npm ci
fi

echo "==> Frontend build (npm run build, dev telemetry disabled)"
env -u VITE_TELEMETRY npm run build

if [ ! -d src-tauri/gen/android ]; then
  echo "==> Generating Tauri Android project (src-tauri/gen/android)"
  cargo tauri android init --ci
fi

echo "==> Toolchain"
echo "    tauri:   $(cargo tauri --version)"
echo "    rust:    $(rustc --version)"
echo "    java:    $("$JAVA_HOME/bin/java" -version 2>&1 | head -n 1)"
echo "    sdk:     $ANDROID_HOME"
echo "    ndk:     $NDK_HOME"
echo "    gradle:  $(sed -n 's/^distributionUrl=.*gradle-\(.*\)-bin\.zip$/\1/p' src-tauri/gen/android/gradle/wrapper/gradle-wrapper.properties)"
echo "    mode:    $MODE; targets: ${TARGETS[*]}"

GRADLE_TARGETS=()
for t in "${TARGETS[@]}"; do GRADLE_TARGETS+=("$t"); done
BUILD_ARGS=(android build --apk --ci --target "${GRADLE_TARGETS[@]}")
if [ "$MODE" = "debug" ]; then
  BUILD_ARGS+=(--debug)
fi
echo "==> cargo tauri ${BUILD_ARGS[*]}"
cargo tauri "${BUILD_ARGS[@]}"

APK_DIR="src-tauri/gen/android/app/build/outputs/apk/universal/$MODE"
APK="$APK_DIR/app-universal-$MODE.apk"
UNSIGNED_APK="$APK_DIR/app-universal-$MODE-unsigned.apk"
OUT_DIR="$ROOT/dist-android"
OUT_APK="$OUT_DIR/quinto-imperio-android-$MODE.apk"
mkdir -p "$OUT_DIR"

if [ ! -f "$APK" ] && [ -f "$UNSIGNED_APK" ]; then
  # Fallback for a freshly regenerated gen/android project without release signingConfig:
  # sign the unsigned APK manually so it is installable by sideload.
  KEYSTORE_PROPS="src-tauri/gen/android/keystore.properties"
  if [ -f "$KEYSTORE_PROPS" ]; then
    KS_STORE="$(sed -n 's/^storeFile=//p' "$KEYSTORE_PROPS" | head -n 1 | tr -d '\r')"
    KS_ALIAS="$(sed -n 's/^keyAlias=//p' "$KEYSTORE_PROPS" | head -n 1 | tr -d '\r')"
    KS_STORE_PASS="$(sed -n 's/^storePassword=//p' "$KEYSTORE_PROPS" | head -n 1 | tr -d '\r')"
    KS_KEY_PASS="$(sed -n 's/^keyPassword=//p' "$KEYSTORE_PROPS" | head -n 1 | tr -d '\r')"
    case "$KS_STORE" in
      /*) KS_PATH="$KS_STORE" ;;
      *) KS_PATH="$ROOT/src-tauri/gen/android/$KS_STORE" ;;
    esac
  else
    KS_PATH="$HOME/.android/debug.keystore"
    KS_ALIAS="androiddebugkey"
    KS_STORE_PASS="android"
    KS_KEY_PASS="android"
    if [ ! -f "$KS_PATH" ]; then
      mkdir -p "$(dirname "$KS_PATH")"
      keytool -genkeypair -v -keystore "$KS_PATH" -storepass "$KS_STORE_PASS" \
        -alias "$KS_ALIAS" -keypass "$KS_KEY_PASS" -keyalg RSA -keysize 2048 \
        -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null
    fi
  fi
  echo "==> Signing unsigned $MODE APK ($KS_ALIAS)"
  INPUT="$UNSIGNED_APK"
  ALIGNED="$OUT_DIR/.aligned-$MODE.apk"
  if command -v zipalign >/dev/null 2>&1; then
    zipalign -f -p 4 "$INPUT" "$ALIGNED"
    INPUT="$ALIGNED"
  fi
  apksigner sign --ks "$KS_PATH" --ks-key-alias "$KS_ALIAS" \
    --ks-pass "pass:$KS_STORE_PASS" --key-pass "pass:$KS_KEY_PASS" \
    --out "$OUT_APK" "$INPUT"
  rm -f "$ALIGNED"
elif [ -f "$APK" ]; then
  cp -f "$APK" "$OUT_APK"
else
  echo "error: APK not found under $APK_DIR" >&2
  ls -la "$APK_DIR" >&2 || true
  exit 1
fi

if command -v apksigner >/dev/null 2>&1; then
  apksigner verify --verbose --print-certs "$OUT_APK" >/dev/null 2>&1 || {
    echo "error: APK signature verification failed: $OUT_APK" >&2
    exit 1
  }
  SIGNER_DN="$(apksigner verify --print-certs "$OUT_APK" 2>/dev/null | sed -n 's/^Signer #1 certificate DN: //p' | head -n 1)"
else
  SIGNER_DN="unverified (apksigner not found)"
fi

BYTES="$(stat -c %s "$OUT_APK")"
HUMAN="$(du -h "$OUT_APK" | cut -f1)"
SHA256="$(sha256sum "$OUT_APK" | cut -d' ' -f1)"
BADGING=""
if [ -n "$BUILD_TOOLS" ] && [ -x "$BUILD_TOOLS/aapt2" ]; then
  BADGING="$("$BUILD_TOOLS/aapt2" dump badging "$OUT_APK" 2>/dev/null || true)"
fi
PKG_LINE="$(sed -n '1p' <<< "$BADGING")"
MIN_SDK="$(sed -n "s/^minSdkVersion:'\(.*\)'/\1/p" <<< "$BADGING")"
TARGET_SDK="$(sed -n "s/^targetSdkVersion:'\(.*\)'/\1/p" <<< "$BADGING")"
NATIVE="$(sed -n "s/^native-code: //p" <<< "$BADGING")"
LABEL="$(sed -n "s/^application-label:'\(.*\)'/\1/p" <<< "$BADGING" | head -n 1)"

echo ""
echo "==> APK ready"
echo "    path:     $OUT_APK"
echo "    size:     $HUMAN ($BYTES bytes)"
echo "    sha256:   $SHA256"
if [ -n "$PKG_LINE" ]; then
  echo "    package:  $PKG_LINE"
  echo "    label:    $LABEL"
  echo "    sdk:      minSdk=$MIN_SDK targetSdk=$TARGET_SDK"
  echo "    abis:     $NATIVE"
fi
echo "    signer:   $SIGNER_DN"
