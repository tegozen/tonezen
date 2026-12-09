---
name: build-release
description: Builds the production Android APK for Tonezen. Use when the user asks for a release/prod build, distributable, "собери релиз", "prod сборка", or "/build-release".
---

# Build Release (Tonezen)

Build Android only when explicitly requested. Do not bump versions, commit, tag, or publish as part of a standalone build. For a versioned release, follow [bump](../bump/SKILL.md).

## Pre-flight

- Root `.env` supplies `TONEZEN_BASE_URL`, `ANON_KEY`, and `GLITCHTIP_ANDROID_PUBLIC_KEY`. Check configuration without printing secrets. If missing, ask for production configuration; do not generate or rotate credentials as a build workaround.
- Confirm production configuration in `apps/android/app/build.gradle.kts` and report `versionName` / `versionCode`.
- Use the existing signing key via git-ignored `apps/android/signing.properties`, Gradle properties, or environment variables. See README → Client configuration. Never replace the key for an update.

## Build by host

- Native Windows: from `apps/android`, run `.\gradlew.bat assembleRelease`.
- macOS with JDK/Android SDK: from `apps/android`, run `./gradlew assembleRelease`.
- WSL: detect via `uname -r` containing `microsoft` or `WSL`; use Docker rather than the Linux wrapper on the host. Other Linux hosts without the SDK can use the same container:

```bash
docker run --rm \
  -v tonezen-gradle-cache:/root/.gradle \
  -v "$(pwd):/project" \
  -w /project/apps/android \
  mingc/android-build-box:latest \
  ./gradlew assembleRelease
```

Keep the existing release keystore under the mounted checkout. The named cache does not preserve an implicit debug key. Android has no unit-test suite; do not run test tasks or full CI for a build.

## Verify and copy

Verify the finished APK with Android SDK `apksigner verify --print-certs`; compare its signer with the previous distributed APK before replacing it. On failure, stop and report the failure.

After a successful build and signer verification, copy `apps/android/app/build/outputs/apk/release/app-release.apk` to `docker/landing/public/downloads/tonezen-android.apk` (create the destination directory if needed). Then run `node scripts/collect-release-symbols.mjs` to collect available local Android symbols: `tonezen-android-mapping.txt.gz` and `tonezen-android-proguard-uuid.txt`. No network symbol upload is part of this workflow.

Report version, artifact paths, landing copy paths, file sizes, and signer verification. Artifacts, keystores and `.env` stay out of Git. Production upload requires a separate explicit request.
