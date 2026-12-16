# Tonezen — project status

Last updated: 2026-12-16. Current client version: 0.26.1 (release build pending).

Current priority: build an independent Expo replacement under apps/expo. User abandoned phone data extraction and will manually restore progress from screenshots. Keep the existing Kotlin client unchanged. The independent Expo client now has source for navigation, catalog/music, downloads, playback, Auth/profile, CAS/Realtime and Book Watch. Its auth flow also retains previously confirmed local sessions when the backend is offline, without forcing a sign-in screen; live offline cold-start behavior is not yet verified. Expo integration now coalesces progress checkpoints, handles missing server CAS records after test DB resets, avoids public Internet dependencies for LAN API calls, and distinguishes local API health from Internet status; authenticated end-to-end verification is still pending. Backup is excluded. Dependencies are locked; TypeScript, ESLint, FSD, formatting and SDK compatibility checks passed. An isolated Docker backend is running on loopback port 18000; the rebuilt iOS app launches without manual signing, and UI login/catalog loading plus SQLite session restoration after cold relaunch passed in Device Hub. The Keychain warning is resolved through local-only notification imports. Shared UI components include floating-label fields adapted from PPFMAA; screens have been aligned to Kotlin source while retaining this UI kit. Form errors now bind to inputs and unplaced errors use a shared toast queue adapted from PPFMAA. A shared design system now provides two default light/dark themes, persisted system/manual modes and Profile → Appearance. Visual/interaction parity for these revisions is unverified; further computer use is prohibited by the user. See status 007.

Tonezen is an offline-first audiobook and music player with an Android client, a self-hosted
Supabase stack, an Express API, and a catalog indexer. Audiobook progress synchronizes between devices;
music progress remains local. The current worktree makes Android cached startup independent of network
work, unblocks cached music during catalog refresh, and protects progress from late background replies.
Desktop has been removed from the repository and release/deployment wiring. Concurrent first progress
writes now return a CAS conflict instead of a uniqueness error. Android version code is 48. Release migration 060 is prepared; builds, release tag, publication, and
device verification remain pending at the user's request.

This is the session barrel. Read it completely, then open only the topic relevant to the task:

- [001 — Product and architecture](docs/status/001-product-architecture.md)
- [002 — Clients, playback and progress](docs/status/002-clients-playback-progress.md)
- [003 — Catalog, downloads and indexer](docs/status/003-catalog-downloads-indexer.md)
- [004 — Backend, auth and deployment](docs/status/004-backend-auth-deployment.md)
- [005 — Book watch](docs/status/005-book-watch.md)
- [006 — Verification and known gaps](docs/status/006-verification-known-gaps.md)
- [007 — Expo client](docs/status/007-expo-client.md)
- [900 — Development log](docs/status/900-development-log.md)

Authoritative contracts remain in `docs/openapi.yaml` and `docs/client-user-flows.md`. Source is
authoritative for implementation details. Never infer that an unlisted check or platform scenario passed.
