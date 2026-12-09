# 004 — Backend, auth and deployment

## Recovery after datacenter loss — 2026-12-09

Execution order and exit criteria: [Recovery and Expo plan](../recovery-and-expo-plan.md).
Find signing key and export phone data first; restore the service second; migrate the client third.

- The user reports that the datacenter hosting the backend and S3 was destroyed. The deployment
  description below records the architecture, not a currently verified running production service.
- The user reports that books and progress remain in the phone app. ADB confirmed Android 16 and
  `com.tonezen.app` version 0.26.0, versionCode 47, targetSdk 35. The content inventory and progress
  rows have NOT been extracted or independently verified.
- `run-as com.tonezen.app` failed with `package not debuggable`; no `su` executable was found.
  `/sdcard/Android/data/com.tonezen.app/files` was accessible but empty. Source stores downloaded audio
  under private `files/downloads` and the Room database as `tonezen.db`. Backup rules explicitly exclude
  `tonezen.db` and encrypted session preferences from both cloud backup and device transfer.
- ONLY the installed APK was copied to the current Mac, with a SHA-256 sidecar:
  `/Users/tegozen/Tonezen-Recovery/phone-0.26.0-20261209-141321/installed-base.apk`.
  This is application code/resources, NOT a backup of books, catalog, progress, or session data.
  No database or audio backup exists from this extraction attempt.
- On this Mac, `apps/android/signing.properties` was absent, signing environment variables were unset,
  and the checked local signing locations contained no key. The user expects the original signing key
  on another computer and currently cannot access that computer; its availability is not yet confirmed.
- Recovery is waiting for that original `.keystore`/`.jks`, key alias and credentials. Do not put keys,
  credentials, recovered user data, or audio in Git or chat output. Verify the key certificate against
  the saved installed APK before considering any update; historical release fingerprints alone do not
  prove the signer of this installed 0.26.0 APK.
- Proposed next path, not implemented or executed: prepare an isolated recovery update signed with the
  same key, preserving package identity and existing data, that exports a consistent database snapshot,
  downloaded audio and an inventory. It must export before normal startup/network/catalog sync or Room
  migrations can alter the surviving data. Obtain explicit permission to build/install; the earlier
  no-client-build restriction remains in force. Do not install an ordinary release as a recovery step.
- Until a verified copy exists: do not uninstall, clear data, log out, unlock the bootloader, or connect
  the app to a newly empty backend. Avoid normal upgrades and cleanup; catalog reconciliation can prune
  cached rows. A phone can supply only its surviving local records and downloaded files, not missing
  S3 content, other users’ progress, or the complete former server state.

## Deployment architecture and historical notes

- Self-hosted Supabase provides Auth, PostgreSQL, Realtime, Storage, and Studio behind the deployment
  gateway. Runtime state lives in persistent volumes; storage content may use the configured Beget S3.
- Express API owns authenticated catalog/download/progress/profile/book-watch endpoints. Database IO is
  split by domain; conflict resolution and validation belong to pure helpers.
- Auth startup is offline-safe: locally stored sessions render immediately, token refresh is coalesced and
  attempted only online, and offline expiry does not force logout. Password change validates the current
  password; profile/avatar updates synchronize across clients.
- Realtime tenant/schema bootstrap, storage migrations, health checks, first-run admin seed, and migration
  ownership were hardened during the initial production rollout.
- GlitchTip/Sentry-compatible crash reporting and symbol collection are integrated for production clients;
  release builds collect available Android mapping files locally; uploads are separate.
- Landing exposes recent release metadata and downloadable artifacts. Release skills build the Android
  package, copy artifacts to landing downloads, bump Android, tag, and push only when explicitly
  invoked.
- Android release signing requires an explicit persistent keystore; git-ignored
  `apps/android/signing.properties` supports portable paths relative to the Android project, with
  environment/Gradle overrides. The silent debug-key fallback was removed after Docker-generated
  signing broke upgrades. The Windows key matching installed 0.21.0 was recovered locally; the
  rebuilt 0.23.0 APK passes `apksigner verify` with the same certificate. See README for its fingerprint.
- Current release line progressed from the initial 0.1.x production stack to 0.25.0. Exact environment and
  operating instructions remain in `README.md`, `.env.example`, Docker files, and release skills.
- Local book-watch verification used `/tmp/tonezen-bookwatch-local.yml` as a Compose override: local
  API/auth URLs and file-backed Storage in a Docker volume, avoiding production S3 writes. Root `.env`
  remained unchanged; an identical owner-only backup is under `~/.local/state/tonezen/env-backups/`.
- Fresh local bootstrap exposed a pre-existing ordering gap: migration 017 needs `storage.buckets.public`
  from Storage's own migrations. After migrate stopped at 017, starting `rest storage` with `--no-deps`
  and then rerunning normal startup completed migrations and seeds. This workaround was verified;
  automatic fresh-bootstrap ordering remains a known gap.

- Concurrent first progress writes use insert-on-conflict and return the winning server snapshot as CAS
  conflict (409), rather than failing with a uniqueness error. Desktop source, distribution links, build
  wiring, and new GlitchTip project provisioning were removed; existing server crash history is retained.
