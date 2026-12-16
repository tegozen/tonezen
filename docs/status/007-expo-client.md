# 007 — Expo client

## Current scope — 2026-12-16

Independent full-client implementation under apps/expo. Keep apps/android, backend and existing release wiring unchanged. Android first, separate com.tonezen.expo package; current product design/user flows adapted to React Native. RNTP V5 accepted for personal use. No handwritten native modules, native forks, Nearby, iOS work or automatic Room migration.

Phone extraction is abandoned. User will capture screenshots and restore progress through ordinary playback controls. Backup/export was explicitly removed from this task; its prototype source and UI were deleted. A running backend is not required for implementation: existing OpenAPI and server source own the contracts.

## Implemented source

- Router shell and auth gate, persistent Music/Books/Downloads/Profile tabs, cycle/book/account/storage/Book Watch routes, filter sheet, mini-player and full-player overlay. Russian copy, shared theme tokens, Safe Area and recycled catalog/chapter lists. Existing branding copied into the independent client.
- Supabase Auth, chunked SecureStore session storage, online-only refresh, login/invitation verification/signup, recovery/current-password change, name/avatar editing via existing Auth/Storage/user_profiles contracts and profile Realtime.
- SQLite-backed catalog cache with complete snapshot replacement after successful catalog fetch. Cached startup renders without network work. Cycle playback honors server book_order slugs; target resolution, 95% chapter continuation, earlier-book/chapter confirmation and local/cloud conflict decisions are separated from presentation.
- User-scoped progress and local-only music progress. Serialized local/remote mutations, pending edits, snapshots, pull-before-push CAS, one conflict retry, revision ordering and edit-version-aware acknowledgments. Realtime/reconnect/foreground refresh share one runtime entrypoint.
- RNTP session lives outside the React tree. Native progress events, pause/seek/background checkpoints, media-ID attribution, stale-timestamp guards, serialized queue activation and cancellation of pending starts. Audiobook native next/previous commands are hidden/consumed; in-app navigation remains available. Music supports wave/shuffle/repeat and available-file fallback during automatic advancement; explicit picks do not silently skip.
- Native background downloads persist queue metadata and completed paths. USER/PLAY/PREFETCH/BULK ordering, per-active-item progress, native-task recovery, pause/resume/removal, permanent files, renewed signed URL retry and next-item prefetch are wired. Missing audiobook targets produce an error instead of skipping chapters.
- Book Watch snapshots, editable cached/draft queries, snapshot-before-check ordering, bounded polling, offline read markers, local notifications and one-time Profile → New Books navigation.
- Independent environment example and APK build profiles. SDK package declarations aligned to the official SDK 58 bundle; RNTP 5.13.0 and downloader 5.1.1 selected. Source changes are larger than a small PR because this is the explicitly requested independent full-client implementation.

## Verification and release state

Source and official dependency/API documentation were read. No dependency installation, lockfile generation, lint, typecheck, automated tests, native build, app launch, server/device verification, release, commit or deployment was performed. No tests were added. There is no verified runnable APK yet; dependency resolution and native compatibility are unconfirmed.

Remaining acceptance is operational verification, not an instruction to reinstall the existing phone app: install dependencies/generate lockfile, typecheck, build the separate development client, then exercise the user-flow acceptance matrix only when those commands are explicitly requested. Visual parity, background reliability, headless timing, interrupted/expired-link downloads and multi-device CAS behavior must not be reported as passed without those checks.
