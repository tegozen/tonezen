# Tonezen Expo

Independent Android client under apps/expo, package com.tonezen.expo. Existing Kotlin app, backend and Kotlin release wiring remain unchanged.

## Implementation

- Expo Router: Music, Books, Downloads, Profile, cycle/book details, account/storage settings and Book Watch. Persistent tabs, transient filter/player overlays and notification navigation.
- Offline SQLite catalog and user-scoped audiobook progress. Music progress remains local. Cached startup does not wait for HTTP; token refresh is online-only.
- Supabase Auth with chunked SecureStore persistence, invitation signup, password recovery/change, editable profile/avatar and profile Realtime.
- REST catalog, signed download URLs, CAS progress reconciliation, server snapshots and explicit conflict choices. All progress pushes follow successful pulls; pending local edits survive late responses.
- RNTP background session with media-ID checkpoints, chapter/cycle continuation, native controls, seek/speed controls and next-track prefetch. Persistent native download queue with priorities, pause/resume, recovery and signed-link retry.
- Book Watch cache, bounded job polling, offline read markers, local notifications and editable provider queries.

Backup/export and recovery tooling are excluded by user decision. No Nearby, Room migration, iOS work or handwritten native code.

## Configuration

Copy .env.example to .env and supply the restored server URL and its public Supabase anon key. These are client configuration, never service-role credentials. The app expects the existing /api/v1, /auth/v1, /rest/v1, /storage/v1 and Realtime endpoints. No backend changes are required by this client implementation.

The app has its own package.json, app.json and eas.json, including separate development/internal APK profiles. Native Android output is generated locally by Expo and ignored. Keep dependencies independent of apps/android and adjacent repositories.

## Verification state

Source implementation has not been installed, typechecked, built, launched or verified on a device. No lockfile has been generated. SDK module declarations were aligned with Expo SDK 58 bundledNativeModules; RNTP is pinned to 5.13.0 and background downloader to 5.1.1. Successful dependency resolution and native compatibility remain unconfirmed.

Repository policy requires an explicit request before dependency installation, typecheck, builds or application runs. Do not equate this implementation with a verified release.

See CONTRIBUTING.md and ../../docs/status/007-expo-client.md.
