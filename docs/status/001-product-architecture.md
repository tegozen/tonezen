# 001 — Product and architecture

- Monorepo product: Android (Kotlin/Compose/Media3/Room), Express API, self-hosted Supabase, catalog indexer, and release landing page.
- Offline-first clients keep local catalog, downloads, playback state, and audiobook progress. Network
  recovery must not block startup or turn an expired offline JWT into logout.
- Shared content types are `audiobook` and `music`. Audiobook progress syncs; music progress is local only.
- Client dependency direction is `ui -> domain -> data`. Playback and sync rules belong in Android `domain/`; UI layers orchestrate and render.
- API domains, database repositories, routes, and `docs/openapi.yaml` stay aligned. SQL migrations are
  append-only once committed or applied.
- Russian UI copy is inline at usage sites. `docs/client-user-flows.md` defines Android behavior.
- Tests are optional and currently absent for Android. Agents write tests or run verification
  commands only when explicitly requested.
