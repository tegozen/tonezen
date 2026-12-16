# Expo client user flows

Source contract for the independent Android Expo client. Native startup, local login/catalog and cold SQLite session restoration were verified earlier; the latest Kotlin-aligned presentation changes are source/static-check only. Existing Kotlin-specific behavior remains in client-user-flows.md; Nearby is excluded from Expo.

## Startup and navigation

Read the cached session and bind user-scoped local progress before opening the shell. Cached catalog display never waits for token refresh, catalog fetch or progress pull. Expired offline JWT is preserved; refresh is online-only. Four persistent tabs are Music, Books, Downloads and Profile. Details/settings are routes; filter and expanded player are overlays. System Back closes an overlay first.

Authentication supports login, invitation verification/signup and password recovery. Account editing supports name, square avatar selection and a password change requiring the current password. Profile groups the user card, network/sync/pending state and settings rows for storage/Book Watch/notification permission. Account contains profile/avatar, referral code and password sections. Music progress is local-only.

## Library and playback

Cycles form a two-column portrait-cover grid (0.78 aspect ratio), with play overlaid at bottom-right, resume/percentage at bottom-left and a downloaded marker. The fixed header contains search and an adjacent filter icon; the sheet offers All/Downloaded and Recently listened/Title choices. Cycle detail shows book progress, resume chapter/time and downloaded cover marker. Server book_order slugs determine cycle order. Cycle/book bulk actions live in header overflow menus, not in the page body. Chapter rows show compact download indicators and a listen-progress line; their overflow offers listen marks and download removal.

Continue and cycle play resolve the last meaningful book/head; at 95% chapter completion they target the next chapter when present. Prompt order is local/cloud conflict, earlier cycle book, earlier chapter. Cancel aborts the start. Reset writes first chapter at zero; listened writes the final chapter at duration.

Explicit picks must play their selected target or show an error. Audiobooks never skip an unavailable chapter; automatic advancement downloads the next chapter online or stops with feedback. Playback start queues next-item prefetch. Wave order persists in SQLite-backed cache and does not reshuffle during React render. Wave starts from its displayed track; automatic music traversal may try later available files, while explicit selection cannot silently skip.

Native media controls expose play/pause and seek for audiobooks, with next/previous chapter commands disabled; in-app chapter controls remain available. Music supports system next/previous and looping queues. Mini-player shows a cover, title/subtitle, round play control and bottom progress line. It expands into a scrollable player sheet with large spectrum artwork, seek/remaining time, round ±15/previous/play/next controls and speed chips. In-app previous/next controls are disabled at queue boundaries.

Progress writes locally at start, every 15 seconds, pause, seek and background transition. Native event media IDs identify the head. New starts invalidate older pending commands/events. Music uses its own local namespace. Audiobook push always follows successful pull for the current owner. Pending local edits survive snapshots and late acknowledgments; CAS conflicts update the snapshot and retry once only when still auto-flushable.

## Music presentation

The main Music page follows Kotlin: a large My Wave card with current/upcoming track, download-all summary/progress, then a collapsed All Tracks section. Expanding it reveals compact track rows. No separate search/offline-toggle block is inserted into the Kotlin layout.

## Downloads

The page separates Current (active/queued/paused/error) from Downloaded rows. Current exposes cancel-all and per-item pause/resume/cancel; downloaded rows expose file removal. The page header stays outside the scrolling list.

All download actions use one queue: USER before PLAY before PREFETCH before BULK. A batch places all missing files in the queue. Only active rows display percentages. Completed audio is stored permanently after native transfer completion; player cache is not downloaded content.

Pause, resume, retry and remove operate on persisted/native tasks. Startup reattaches native tasks before starting queued work. Expired-link failures request a fresh signed URL with a bounded retry. Offline explicit download produces feedback. Removing files preserves listening progress; clearing storage stops playback first.

## Book Watch

Cached/draft cycle search settings open immediately. Saving resolves the automatic server watch and updates it; errors retain the form. Snapshot precedes check enqueueing; polling uses bounded backoff. Events default to Active and support Completed/Errors/All filters, source links, refresh and mark-read; refresh/check/mark-all actions live in the header overflow menu. Offline read markers flush on reconnect. Local notifications are permission-gated and deduplicated by event ID. Tapping one opens Profile → New Books once after the matching user is ready.

## Exclusions and acceptance

No backup/export, phone extraction, Nearby, desktop or automatic old-client migration. Progress will be manually restored by the user from screenshots.

Static TypeScript, ESLint, FSD, formatting and SDK dependency checks passed. Not yet exercised for the presentation revision: visual parity, large-library UI, long background playback, headset controls, process restart, full storage, interrupted/expired-link downloads, offline JWT, account switching, late responses, CAS races and notification cold starts. Source implementation does not prove these passed.

## Error feedback

Form validation and attributable server errors are attached to the matching Field.error, never a page-level banner. Login credentials attach to password, invalid invitation to its code, incorrect current password to that input, confirmation mismatch to confirmation. Email/required/password-length and Book Watch title/query bounds are checked before requests. Editing clears the affected field's error; another submit revalidates the form. Connectivity/authorization/service errors without a specific field use toasts.

Explicit user action failures, startup/account-binding failures and playback failures use the shared toast queue adapted from PPFMAA: tone-colored stacked cards, automatic dismissal, horizontal swipe to dismiss one, downward swipe to dismiss the queued stack and a close action. Identical queued errors are deduplicated. Hosts respect safe area and keyboard, with the foreground native Modal owning toast presentation. Playback/background code uses a UI-free toast event entrypoint. A persistent per-download error still belongs to that row's status. Informational confirmation messages may remain in their designated layout; Notice no longer accepts errors.

## Appearance

Profile → Appearance selects System, Light or Dark mode without palette previews or per-mode theme selectors. Two default themes ship, one per mode. System is the initial mode and follows device changes; manual mode overrides system. Preferences persist locally across restarts/accounts, with a fallback for invalid/removed theme IDs. The active theme updates controls, screens, artwork, navigation, status bar, keyboard and toast states. Native automatic appearance/splash settings require a subsequent native rebuild. Switching appearance does not refresh catalog/auth data.

Automatic queries and background catalog/progress/profile sync, reconnect/foreground refresh, Realtime checks and restoration jobs are silent on failure. Cached/pending data remain available; future existing triggers retry. Manual refresh/sync/check actions still report failures through useAction toasts.
