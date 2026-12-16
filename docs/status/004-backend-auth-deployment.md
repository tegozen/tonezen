# 004 — Backend, auth and deployment

## Recovery decision — 2026-12-16

User abandoned extraction of phone data and will restore progress manually from screenshots. Key search and emergency export no longer gate Expo development. The existing Kotlin installation remains outside the Expo task; no cleanup, upgrade or connection change is authorized by the separate-client work. Earlier investigation copied only the installed APK, not database or audio. New source implementation is tracked in status 007; production backend restoration/deployment remains unverified. An isolated local Docker backend is now running for Expo simulator verification; see status 007.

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
