# Expo client user flows

Source contract for the independent Android Expo client. Implementation is not yet runtime-verified. Existing Kotlin-specific behavior remains in client-user-flows.md; Nearby is excluded from Expo.

## Startup and navigation

Read the cached session and bind user-scoped local progress before opening the shell. Cached catalog display never waits for token refresh, catalog fetch or progress pull. Expired offline JWT is preserved; refresh is online-only. Four persistent tabs are Music, Books, Downloads and Profile. Details/settings are routes; filter and expanded player are overlays. System Back closes an overlay first.

Authentication supports login, invitation verification/signup and password recovery. Account editing supports name, square avatar selection and a password change requiring the current password. Profile shows network/sync/pending state, referral code, storage and Book Watch. Music progress is local-only.

## Library and playback

Cycles form a two-column cover grid with percentage/download state, search and filter/sort sheet. Cycle detail shows book progress, resume chapter/time and downloaded cover marker. Server book_order slugs determine cycle order.

Continue and cycle play resolve the last meaningful book/head; at 95% chapter completion they target the next chapter when present. Prompt order is local/cloud conflict, earlier cycle book, earlier chapter. Cancel aborts the start. Reset writes first chapter at zero; listened writes the final chapter at duration.

Explicit picks must play their selected target or show an error. Audiobooks never skip an unavailable chapter; automatic advancement downloads the next chapter online or stops with feedback. Playback start queues next-item prefetch. Wave starts from its displayed track; automatic music traversal may try later available files, while explicit selection cannot silently skip.

Native media controls expose play/pause and seek for audiobooks, with next/previous chapter commands disabled; in-app chapter controls remain available. Music supports system next/previous and looping queues. Mini-player expands into a player overlay with seek, ±15 seconds, chapter/track navigation and playback speed.

Progress writes locally at start, every 15 seconds, pause, seek and background transition. Native event media IDs identify the head. New starts invalidate older pending commands/events. Music uses its own local namespace. Audiobook push always follows successful pull for the current owner. Pending local edits survive snapshots and late acknowledgments; CAS conflicts update the snapshot and retry once only when still auto-flushable.

## Downloads

All download actions use one queue: USER before PLAY before PREFETCH before BULK. A batch places all missing files in the queue. Only active rows display percentages. Completed audio is stored permanently after native transfer completion; player cache is not downloaded content.

Pause, resume, retry and remove operate on persisted/native tasks. Startup reattaches native tasks before starting queued work. Expired-link failures request a fresh signed URL with a bounded retry. Offline explicit download produces feedback. Removing files preserves listening progress; clearing storage stops playback first.

## Book Watch

Cached/draft cycle search settings open immediately. Saving resolves the automatic server watch and updates it; errors retain the form. Snapshot precedes check enqueueing; polling uses bounded backoff. Events support filters, source links, refresh and mark-read. Offline read markers flush on reconnect. Local notifications are permission-gated and deduplicated by event ID. Tapping one opens Profile → New Books once after the matching user is ready.

## Exclusions and acceptance

No backup/export, phone extraction, Nearby, desktop or automatic old-client migration. Progress will be manually restored by the user from screenshots.

Not yet exercised: dependency installation/typecheck, native build, large-library UI, long background playback, headset controls, process restart, full storage, interrupted/expired-link downloads, offline JWT, account switching, late responses, CAS races and notification cold starts. Source implementation does not prove these passed.
