# Tonezen Expo implementation plan

Updated: 2026-12-16.

## Agreed scope

User abandoned extraction of old phone data. They will save progress screenshots and restore positions manually using ordinary player controls. Backup/export is excluded. Development proceeds independently under apps/expo using existing OpenAPI and backend source; server restoration does not gate implementation. Existing Kotlin app and backend remain unchanged.

Android first; Expo development build; TypeScript; ready-made native packages with autolinking/config plugins. No handwritten native modules, native forks, Nearby, desktop or automatic Room migration. Current design and user flows are the reference. RNTP V5 is accepted for personal use.

## Implementation coverage

The independent source now contains routing/tabs, library/cycles/chapters/music, player/background checkpoints, permanent downloads and queue recovery, Auth/profile/avatar/password flows, offline cache, CAS/Realtime progress synchronization and Book Watch. Full current details and verification gaps are in status/007-expo-client.md; behavior is in expo-user-flows.md.

## Acceptance and release

Dependency installation/lockfile and static TypeScript, ESLint, FSD, formatting and SDK compatibility checks are complete. The iOS simulator build, local login/catalog loading and cold SQLite session restoration were verified. Android Expo builds and full device acceptance remain unverified. Repository policy still requires explicit requests to run those commands. Acceptance must cover foreground/background playback, queue transitions, native controls, persistent positions, reconnect/offline JWT, account switches, late pull/ack responses, download interruption/link expiry/full storage, large catalogs and notification navigation.

Do not replace, uninstall or reconfigure the Kotlin app as part of this implementation. Separate APK configuration uses com.tonezen.expo. Native compatibility and visual parity require actual verification before declaring a release ready.
