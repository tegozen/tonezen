# Tonezen Expo

Independent Android client under apps/expo, package com.tonezen.expo. Existing Kotlin app, backend and Kotlin release wiring remain unchanged.

## Implementation

- Expo Router: Music, Books, Downloads, Profile, cycle/book details, account/storage settings and Book Watch. Persistent tabs, transient filter/player overlays and notification navigation.
- Offline SQLite catalog and user-scoped audiobook progress. Music progress remains local. Cached startup does not wait for HTTP; token refresh is online-only.
- Supabase Auth with SQLite session persistence, invitation signup, password recovery/change, editable profile/avatar and profile Realtime.
- REST catalog, signed download URLs, CAS progress reconciliation, server snapshots and explicit conflict choices. All progress pushes follow successful pulls; pending local edits survive late responses.
- RNTP background session with media-ID checkpoints, chapter/cycle continuation, native controls, seek/speed controls and next-track prefetch. Persistent native download queue with priorities, pause/resume, recovery and signed-link retry.
- Book Watch cache, bounded job polling, offline read markers, local notifications and editable provider queries.

Backup/export and recovery tooling are excluded by user decision. No Nearby, Room migration or handwritten native code. iOS simulator checks use the independent bundle com.tonezen.expo.

## Configuration

Copy .env.example to .env and supply the restored server URL and its public Supabase anon key. These are client configuration, never service-role credentials. The app expects the existing /api/v1, /auth/v1, /rest/v1, /storage/v1 and Realtime endpoints. No backend changes are required by this client implementation.

The app has its own package.json, app.json and eas.json, including separate development/internal APK profiles. Native Android output is generated locally by Expo and ignored. Keep dependencies independent of apps/android and adjacent repositories.

## Structure and verification

Source follows FSD: app startup/routes, page slices, reusable playback, independent library/download/profile/Book Watch entities, and shared infrastructure. Root app/ contains Expo Router wiring. Pure model index.ts exports stay separate from index.runtime.ts native/data adapters; importing a pure model does not initialize playback or open SQLite.

Dependencies are installed and package-lock.json is present. Expo 58.1.3, TypeScript 6.0.3 and the matching SDK packages were checked against Expo CLI. React DOM is explicitly pinned to React 19.3.0 so npm does not select an incompatible optional web peer. RNTP remains 5.13.0; downloader remains 5.1.1.

npm run check runs TypeScript, strict type-aware ESLint (including import cycles), Steiger FSD rules and formatting verification. These checks and Expo dependency compatibility passed on 2026-12-16. Dependencies were installed with lifecycle scripts disabled. CocoaPods installation and Metro iOS bundling have also passed; native simulator runtime verification is in progress. Static success is not a verified release.

Repository policy still requires explicit requests to run verification commands or builds. See CONTRIBUTING.md and ../../docs/status/007-expo-client.md.

## Local backend and iOS simulator

Use the isolated root Compose override with `--project-name tonezen-expo-local --env-file .env.expo-local -f docker-compose.yml -f docker-compose.expo.yml`. It exposes only `127.0.0.1:18000`, uses separate Postgres/file-storage volumes and never writes production S3. Keep the generated local env ignored and mode 600; do not copy production credentials. Studio and GlitchTip are unnecessary for this workflow.

Fresh bootstrap must run application SQL through the migration service, not Postgres image init scripts. Apply 001–016 first, start rest/storage with `--no-deps`, then run normal migration/startup through 060. Storage must create its own schema before migration 017. Do not edit committed migrations or reuse production volumes.

The simulator uses `apps/expo/.env.local` with `EXPO_PUBLIC_TONEZEN_URL=http://127.0.0.1:18000` and that local stack's public anon key. Service-role credentials belong only in the backend env.

Set `TONEZEN_IOS_SIMULATOR=1` for prebuild and native builds. The config plugin disables signing and clears team/profile settings; local HTTP is allowed only under this flag. Generate ios/ with `npx expo prebuild --platform ios --no-install`, then run `pod install` there. Build the generated workspace for `iphonesimulator` with `CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM= CODE_SIGN_IDENTITY=` and an explicit simulator destination. No Apple account, provisioning or developer team is needed. Generated ios/ stays ignored.

The installed Xcode 27.0 SDK cannot compile the SDK 58 Dev Launcher's newer SwiftUI toolbar API. iOS autolinking therefore excludes `expo-dev-client` and `expo-dev-launcher`; the ordinary Debug app loads Metro on localhost:8081. Android keeps its Dev Launcher. Start Metro with `npx expo start --localhost --port 8081`, install the .app using simctl, and view the booted simulator in Device Hub.

Auth sessions use `expo-sqlite/kv-store` on all platforms/builds. Tokens live in the app sandbox without Keychain/Keystore encryption. SecureStore and session chunking are removed; existing SecureStore sessions are not migrated and require signing in again. The unsigned iOS rebuild, UI login/catalog loading and SQLite session restoration after cold relaunch passed in Device Hub. Local-only notification imports avoid unused remote push registration and its Keychain warning.

## Shared UI kit

Use the public `shared/ui` API: Field, Button, Card, Notice and Page. Field owns floating labels, focus/filled/error/disabled states, helper copy and password visibility; pass native TextInput props for keyboard/submit behavior. It follows PPFMAA's TextField/FieldFrame/FloatingHint pattern, adapted to Tonezen tokens. Forms/search should not create standalone TextInputs. Use Field.error for form validation and attributable server errors; generic errors use the shared toast queue. Notice is informational only. Buttons expose loading and disabled states. Spacing/radius/color tokens live in shared/config/theme.ts.

Use shared/notifications for local notification APIs. Importing the package root also starts remote push auto-registration, which is not used by this client and requires Keychain. The adapter intentionally binds to the locked SDK package entrypoints; review it when upgrading Expo.

The screen composition now follows the Kotlin client: fixed library search/header, portrait cycle covers with overlay controls, header overflow for book actions, compact chapter rows, My Wave and collapsed music list, grouped downloads/profile/account and a cover-based player sheet. Existing UI-kit controls remain. The Kotlin sources were compared directly; this presentation revision passed static checks but has no visual/device verification. Computer use is disabled at the user's request.

Shared toast behavior is adapted from PPFMAA (queue, tone cards, animated stack and swipe dismissal). Root/Modal hosts choose one foreground renderer and account for keyboard/safe areas. useAction handles general mutation failures, QueryCache handles query failures, and useFormAction routes FormError to input errors. Use the UI-free shared/toast/index.events entrypoint from native/headless work. Runtime feedback/gesture placement has not been verified for this revision.

## Themes

The shared design system ships one light and one dark default theme, follows the system initially, and supports persisted manual modes and per-mode theme selection in Profile → Appearance. All screens and controls consume reactive semantic tokens; hardcoded hex colors are lint errors outside the registry. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for foundation/control rules and adding themes. Native automatic appearance and dual splash configuration require a future prebuild/rebuild; no device verification for this revision.
