# Tonezen — project status

Last updated: 2026-12-09. Current client version: 0.26.1 (release build pending).

Recovery priority: the user reports total loss of the backend/S3 datacenter. The phone retains app
data in 0.26.0 (code 47), but only its APK has been copied; books, catalog and progress have NOT been
backed up. Recovery waits for the original signing key on another computer. Do not clear, uninstall,
upgrade, or point the app at an empty backend. See status 004 for evidence and the recovery handoff.
Agreed next work: recover phone data, restore the service, then migrate to Expo/React Native without
custom native modules; Nearby is excluded from that future client. See the
[recovery and Expo plan](docs/recovery-and-expo-plan.md).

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
- [900 — Development log](docs/status/900-development-log.md)

Authoritative contracts remain in `docs/openapi.yaml` and `docs/client-user-flows.md`. Source is
authoritative for implementation details. Never infer that an unlisted check or platform scenario passed.
