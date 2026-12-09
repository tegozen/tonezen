# 006 — Verification and known gaps

Last status update: 2026-12-09.

- Recovery priority: backend/S3 datacenter loss is user-reported. ADB confirmed the surviving phone
  runs 0.26.0 (code 47); only the installed APK was pulled and hashed. Private audio/catalog/progress
  remain unextracted and unverified. Signing key is expected on another computer, not confirmed
  available; no recovery update was built or installed. See status 004 before resuming recovery.

- Current declared client version is 0.26.1 (Android code 48). Migration 060 records its Russian release
  notes but has not been applied. Release builds, tag creation, and publication were deferred by the user.
- Android cold-start and music-cache changes are source-only. No build, lint, tests, or runtime/device
  verification was requested or performed. Check expired-token cold launch, large downloaded libraries,
  offline/unreachable server, empty-cache four-second fail-open, account changes, and late progress replies.
- Android `assembleRelease` and native Windows `dist:win` passed for 0.25.0 using the restored production
  env. APK signature matches 0.24.0. Both installers and crash symbols were copied to landing downloads;
  tag `v0.25.0` was pushed and verified on origin. Device/UI verification and production upload were not run.
- Android intentionally has no unit-test suite. On 2026-12-09, API tests passed (68), indexer tests
  passed (52), Storage-path tests passed (10), and release-migration tests passed (5). EOL, landing,
  and bump-skill checks passed. Dependencies were installed with `npm ci --ignore-scripts`.
  No client builds, lint, device checks, or live database concurrency checks were performed.
- Android `assembleDebug` passed in the documented WSL Docker build environment after the clean-code
  refactor. Lint, runtime, device, offline, backend and end-to-end verification were not performed.
- Android 0.23.0 `assembleRelease` passed in WSL Docker after restoring the persistent signing key.
  Android SDK `apksigner verify --print-certs` passed for the supplied 0.21.0 APK and rebuilt 0.23.0
  with identical signer SHA-256 fingerprints. Installation over 0.21.0 on the phone remains unverified.
- The book-watch correction still requires an applied environment with migration `052_book_watch.sql`;
  indexer provisioning relies on those tables already existing.
- Book-watch Docker verification passed after migration 057 and API defaults correction: seeds, login,
  snapshot, rename/query persistence, enqueue deduplication, and real worker completion (3 books / 5 links).
  Production application is pending; fresh-bootstrap Storage ordering needs the workaround in status 004.
- Thin modules listed under “Known debt” in `AGENTS.md` are accepted current exceptions. Recheck actual
  line counts before adding or removing debt.
- Desktop was removed on 2026-12-09. Landing checks target Android and reject retired Windows/macOS
  download links; the stale feature-strip height expectation was corrected. Landing and bump checks
  passed. API regression tests cover revision CAS and the concurrent-insert loser response with mocked
  database results; actual PostgreSQL concurrency remains unverified. Stale timestamp-LWW tests were
  replaced with CAS tests; auth/download fixtures and mock isolation now match current validation.
