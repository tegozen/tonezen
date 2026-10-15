# 002 — Clients, playback and progress

- Android uses Navigation Compose with typed routes. Bottom tabs preserve state; full-screen pages are
  destinations and sheets/dialogs/expanded player remain transient overlays.
- Both clients implement library, music, downloads, profile, book detail, cycle playback, persistent
  download state, and system media controls. UI behavior is specified in `docs/client-user-flows.md`.
- Audiobook resume is based on saved chapter/position. Cycle playback can continue across books, prompts
  before moving to an earlier cycle book where required, and stops rather than streaming a missing next
  track while offline.
- Chapter completion, explicit listened state, prefetch, queue advance, and full-cycle progress have been
  repeatedly aligned across Android and desktop. Android displays listened percentage per cycle book.
- Android cycle book rows show percentage, resume chapter, and time on one line, without duplicate
  “Продолжить” text or a separate resume button; the row opens book detail.
  Each row has thin top/bottom separators within the existing vertical padding, without side borders
  or clipping, preserving content width.
- Audiobook progress writes locally first and synchronizes using server revisions/CAS. Android cached
  cold starts show local metadata before network work and card calculations; empty-cache starts wait at
  most four seconds for an independent background refresh/progress task. Session observation waits for
  storage load and keys bootstrap by user ID, so token/profile updates cannot cancel initialization.
- Hydration still gates unsafe pushes. Local edits, pull/Realtime reconciliation, and push acknowledgments
  serialize mutations; pending listening made before a late pull/ack is preserved. Logout unbinds rather
  than asynchronously deleting user-scoped rows, and late startup results are checked against their owner.
  Reconnect/window-show refresh and existing conflict prompts remain in place.
- Android supports nearby peer-to-peer audiobook progress exchange. Merge rules remain in pure domain
  code and must not mix music progress into server or peer synchronization.
- Music provides shuffled looping playback, “My Wave”, lazy queues, offline filtering, per-track and bulk
  downloads, and local-only progress. Download/play identifiers must resolve to canonical catalog book IDs.
- Android music publishes cached tracks before background file reconciliation. Startup and Realtime use
  one catalog refresh entrypoint with completion/loading notifications; remote refresh never hides an
  available local music list. The music feature no longer starts a separate full server catalog sync.
- Cold-start changes have not been built, linted, tested, or checked on a device; large-cache, expired-token,
  unreachable-server, first-login, account-switch, and listening-during-pull scenarios remain unverified.
- Android playback uses Media3 service/session; desktop integrates OS media controls. Queue commands are
  gated by media type, and background service binding must not unnecessarily start foreground playback.
- Android progress sync now keeps hydration persistence, local/remote reconciliation and Realtime lifecycle
  in separate data components behind the existing repository facade. Book-detail playback likewise separates
  Media3 observation, audiobook execution and music execution, while sharing one progress persistence path.
- Cycle progress calculations, resume selection and playback ordering are separate pure-domain modules;
  library cycle loading and nearby session job management are isolated from UI event orchestration.
- Book Watch UI and the playback download queue consume domain models; Room entities remain confined to
  the data layer and are converted by local mappers.
