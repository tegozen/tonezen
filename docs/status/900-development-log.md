# 900 — Development log

## 2026-12-16 — Independent Expo client implementation

Replaced local prototype with Router tabs/details, catalog/music UI, native download queue and player, Auth/profile/avatar, user-scoped CAS/Realtime progress and Book Watch. Removed backup/export by user correction. Kotlin/backend/release wiring unchanged. Dependency declarations aligned with SDK 58 docs; no installs, checks, builds, app runs or releases performed. See status 007 for the acceptance boundary.

## 2026-12-16 — Expo local playback and progress backup

Replaced external audio URIs with permanent copies and transactional import; added media-ID-based RNTP checkpoints, local chapter confirmation, separated UI/styles, and versioned progress-only backup. Updated dependency declarations from SDK documentation. No installation, build, typecheck or device verification; complete audio/catalog backup and server integration remain pending.

## 2026-12-16 — Independent Expo scaffold

Added an isolated, unverified Expo prototype and adapted PPF Agent contribution practices. User abandoned data extraction in favor of screenshots/manual progress recovery. Kotlin client unchanged; no commands, installs, builds or checks performed. See status 007 for gaps.

- 2026-12-09: Recorded the agreed recovery roadmap: find the original signing key and export phone
  data, restore backend/storage with independently verified backups, then migrate to Expo/React Native.
  Target client uses ready-made native packages with TypeScript app code; Nearby will not be ported.
  RNTP V5 remains a candidate for personal use; exact compatibility and distribution terms require
  review against selected versions/scope. Planning only: no builds, installations, or deployments.

- 2026-12-09: Recorded user-reported backend/S3 datacenter loss and phone recovery handoff. ADB confirmed
  Android 16 / Tonezen 0.26.0 (47); private data extraction is blocked by release sandbox access. Saved
  installed APK plus SHA-256 outside Git; no audio/database/progress extracted. Original signing key
  is expected on another computer; recovery build/install remains unapproved and unperformed.

- 2026-12-09: With test edits/runs authorized, replaced stale API LWW expectations with CAS coverage,
  added mocked concurrent-insert/409 route regression, and fixed password/UUID fixtures and mock resets.
  Passed API 68, indexer 52, Storage paths 10, release migrations 5, plus EOL/landing/bump checks.
  Dependencies installed with lifecycle scripts disabled. No client builds, lint, or live DB checks.

- 2026-12-09: Finished Android-only landing checks: removed retired Desktop screenshot/chrome assertions,
  reject Windows/macOS download links, and aligned the feature-strip height expectation. Read the bump
  check and confirmed it has no Desktop requirements. No commands, builds, or checks were executed.

- 2026-12-09: Removed Desktop source, landing downloads, build/configuration wiring and provisioning;
  updated Android-only release guidance and CAS documentation. Fixed concurrent first progress inserts
  to return 409 with the winner snapshot. No commands, builds, tests, or runtime verification performed.

- 2026-10-15: Committed the Android cold-start fix as 82320fa, then bumped both clients from 0.26.0 to
  0.26.1 (Android code 48) and generated release migration 060 with Russian notes. The user requested
  version changes only; release builds, applying the migration, tagging, and publication remain pending.

- 2026-10-15: Made Android cached startup local-first, keyed bootstrap by loaded session owner, and bounded
  empty-cache splash waiting independently of HTTP. Unified catalog refresh, exposed cached music before
  background file reconciliation, and preserved pending progress across late replies and account changes.
  Builds, lint, tests, and device/runtime verification were not run, as requested.

- 2026-09-06: Added pull-to-refresh on the Android “Новые книги” page for explicit event synchronization.

- 2026-09-06: Added authenticated book-watch job status and Android bounded-backoff polling so a check
  started at launch refreshes events and notifications without requiring a second app launch.

Newest first. This is a concise milestone history reconstructed from repository commits; it records every
major development stage, not every fix or release-only version bump. Prune superseded details when current
state changes, while retaining the architectural reason a stage mattered.

- 2026-09-05: Restored production env from its verified backup and released 0.25.0 (Android code 46),
  migration 058, commit daee813, and tag v0.25.0 on origin. Android and Windows builds passed; APK signer
  matches 0.24.0. Installers and crash symbols copied to landing downloads; production deployment pending.
- 2026-09-05: Reproduced book-watch HTTP 500 in Docker (missing tonezen_api grants); added migration 057
  and corrected default-query seeding to preserve edits. Verified seeds twice, authenticated rename/read,
  validation/auth rejection, enqueue deduplication, and real worker completion with 3 books / 5 links.
  Scoped API Docker context; preserved production env and used local file Storage. Android save-path
  hardening was not rebuilt. Production deployment and fresh-bootstrap ordering repair remain pending.
- 2026-09-05: Released client 0.24.0 (Android code 45), migration 056, and tag v0.24.0 on origin.
  Android release and native Windows builds passed; APK signing matches distributed 0.23.0. Installers
  and crash symbols copied to landing downloads. Device checks and production upload remain pending.
- 2026-09-05: Added thin top/bottom separators without side borders or clipping to Android cycle book rows, with 12 dp
  spacing between cards. Builds and device checks were not run.
- 2026-09-05: Removed both Continue elements from Android cycle book rows and combined percentage,
  chapter, and time into one line with chapter truncation. Builds and device checks were not run.
- 2026-09-05: Restyled Android new-book events with the shared profile header, wrapping teal filters,
  contextual empty states, event cards, and mini-player clearance. Builds and device checks were not run.
- 2026-09-05: Fixed Android book-watch settings silently failing to open when the local watch was absent:
  open the editable form immediately using cached settings or cycle-title defaults, with no network
  prerequisite. Resolve the server record only on save; preserve input on save failure.
  Builds and tests were not run; device verification remains pending.
- 2026-09-05: Restored Android update compatibility using the original Windows signing key, removed
  release debug-key fallback, and documented persistent local signing configuration. Rebuilt 0.23.0
  successfully in WSL Docker; `apksigner` verified both old/new APKs with identical certificates.
  Copied the APK to local landing downloads and Windows Downloads; phone installation remains unverified.
- 2026-09-05: Refactored Android progress synchronization, book-detail playback, cycle progress/playback
  preparation, and nearby session lifecycle into focused components; removed Room entities from Book Watch
  UI and playback download queues without changing client contracts; verified the result with an Android
  debug build in the WSL Docker environment.
- 2026-09-04: Added Navigation Compose typed routing and state-preserving navigation, improved active
  download progress and cycle listened indicators, released 0.22.0, centralized shared agent rules/hooks,
  corrected automatic indexer-owned book-watch provisioning, and introduced this progressive handoff.
- 2026-08-31–09-02: Added Android book watch with backend worker, provider parsing, offline event history
  and notifications; hardened query validation/token delegation, added mojibake repair, refined Media3
  controller commands, and released 0.21.0.
- 2026-07-27: Added Android Nearby peer-to-peer audiobook progress synchronization, stabilized revision
  handling and Media3 binding, integrated GlitchTip crash reporting/symbol upload, and released 0.17.0
  through 0.20.0.
- 2026-07-26: Reworked audiobook progress hydration, conflict detection, persistence, and reconnect sync;
  added catalog deletion reconciliation and local media range serving; moved indexer HTTP concerns into
  the Express API; completed broad Android and desktop modularization; enforced desktop FSD; removed both
  client test suites by project policy; and advanced releases from 0.6.0 through 0.16.0.
- 2026-06-25: Wrote the authoritative cross-client user-flow specification; aligned splash bootstrap,
  Russian inline UI copy, audiobook/cycle resume, earlier-book confirmation, next-track prefetch, offline
  advance, music wave playback, and bulk download behavior; released 0.4.0 through 0.5.4.
- 2026-06-21–24: Added branded installers, release artifact publishing, safe/transliterated storage paths,
  incremental audiobook order preservation, macOS tray/config fixes, track downloads and book-detail UX,
  catalog pagination/rate limiting, and releases 0.1.11 through 0.3.0.
- 2026-06-16–20: Built persistent cross-platform download queues with retry/resume and Downloads UI;
  hardened signed URLs, offline catalogs, JWT/Realtime recovery, storage bootstrap and migrations; added
  music shuffle/My Wave, waveform/spectrum visuals, incremental media probing, progress conflicts, landing,
  Windows portable builds, and releases 0.1.4 through 0.1.10.
- 2026-06-13–15: Added cycle navigation/playback, avatar crop/upload, desktop parity, per-domain Android
  remote APIs, backend security/performance hardening, audiobook resume fixes, and the Beget S3-backed
  storage deployment.
- 2026-06-12: Created the original TPlayer monorepo, then renamed it Tonezen; established Android,
  Electron, Supabase, Auth, Storage, Realtime, signed downloads, cross-device audiobook progress, Media3
  and desktop media sessions, flat music/audiobook indexing, the Russian brandbook UI, layered Android
  architecture, modular API repositories, and initial production Docker setup.
