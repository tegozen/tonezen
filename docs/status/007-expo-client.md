# 007 — Expo client

## Cycle Play no longer triggers library pull-to-refresh — 2026-12-16

The Books tab accidentally shared one `useAction()` mutation state between cycle Play/Pause and the list's `refreshing` prop. Every Play initiated the FlashList refresh spinner/pull animation, and `useAction` also invalidated all queries after playback commands. Playback now has a non-invalidating action, while an independent refresh action alone drives `FlashList.refreshing` and `onRefresh`; manual refresh already performs its own cache invalidation. The playback state hooks still update the corresponding Play/Pause buttons. This is a targeted source fix; tests, builds and simulator visual verification have not been run.

## Authentication safe-area layout and offline session survival — 2026-12-16

The auth screen uses a full-screen `ScrollView` within a `KeyboardAvoidingView`, with the top/bottom device safe-area insets applied **inside its content padding** (plus an extra scroll-bottom reserve). The safe area does not shrink or clip the scrolling viewport; the entire form and actions can scroll through the safe-area space and remain visible above the home indicator/keyboard. «Забыли пароль?» is now an accessible text-only action **under** the form card, not a secondary filled/bordered button inside the form; login and signup/recovery flows otherwise retain their existing fields and validation.

Fixed the Expo offline-start gap: `startRuntime` previously depended exclusively on Supabase `getSession()`, which can discard an expired session on refresh failure and cause `NavigationGate` to navigate to `/auth` despite cached books/downloads. Successful authentication now saves a separately retained local session in SQLite; on cold start we restore that identity **before** initializing GoTrue and any remote refresh. Older installs migrate their existing Supabase saved session from the SDK's own `sb-<hostname>-auth-token` key. The app binds cached owner/progress/catalog/downloads without relying on network availability or token freshness, and ignores automatic SDK `SIGNED_OUT` when there is still retained offline access. Only explicit user logout clears the offline entitlement; a persistent logout marker prevents the old SDK token being re-imported during the logout race. Login/refresh and logout writes are serialized to prevent a delayed login write from undoing sign-out. After connectivity returns the runtime attempts to restore/refresh the GoTrue token and resumes catalog/progress synchronization; network requests can still fail when the remote server is unavailable, but locally stored files and progress remain accessible. Tokens remain stored in SQLite, as required by the existing no-SecureStore decision. Static verification and simulator offline cold-start behavior have not been run for this change; no backend/data resets or service changes.

## Destructive action confirmation for downloads and progress — 2026-12-16

The Downloads tab now confirms single downloaded-file removal, cancellation of queued/active/paused downloads (including partial-file deletion), and `Остановить все загрузки` before removing all active queue items. Book chapter action menus also confirm removal of a downloaded audio file, resetting chapter progress, or marking a chapter completely listened. Existing confirmations for book/cycle bulk deletion and Storage cleanup remain. A cancelled confirmation performs no mutation. Checks, builds, and simulator interaction have not been run for this change.

## Fade-only Now Playing cloud transitions — 2026-12-16

The cloud-scale opening/closing introduced immediately before this was rejected. Now Playing uses a fade-only presentation: the cloud stays at 100% scale and fixed coordinates, its opacity transitions 0→1 on entry and 1→0 on close, and the scrim fades in/out with it. The route pops only after the fade completes. Explicit downward drag still translates the card under the finger and springs back if cancelled. The shared `useSheetMotion` keeps `presentation: 'slide'` as the unchanged default for filter/watch sheets; only Now Playing requests `presentation: 'fade'`. Android hardware Back continues to call `dismiss()` and follows this fade. TypeScript, ESLint, Steiger, Prettier, whitespace checks and iOS Metro export passed; device visual validation unverified.

## Floating Now Playing cloud with in-place animation and Android Back — 2026-12-16

Now Playing presents as a self-contained, fully rounded floating cloud similar to library filters, offset from the side edges by 8 px and positioned below the top safe area. It no longer paints an opaque full-height background or shows the separate title/header; only the grabber, identical shared `PlayerContent`, and a 24 px bottom inset remain. The space below the cloud displays the themed dark overlay and a tap closes it. A cloud-specific `presentation: 'pop'` option in shared `useSheetMotion` scales the cloud from 94% to 100% on entry and back to 94% on exit, while the overlay fades; the other sheets still retain their bottom-up animations. Downward dragging still translates the cloud with a spring-back for incomplete gestures. Android hardware Back is explicitly consumed on Now Playing and calls the same animated `dismiss()` (then `router.back()` on completion), preventing an abrupt route pop. The mini-player remains available on all tabs; tapping it pushes `/now-playing` without additional coordinates/route-specific animation differences. TypeScript, ESLint, Steiger, Prettier, whitespace checks and iOS Metro export passed; physical Android Back/gesture validation unverified.

## Align modal player coordinates with Music page — 2026-12-16

A screenshot comparison showed the same `PlayerContent` in Now Playing was still shifted approximately 170 px below the Music page, and the artwork was narrower, because the modal sheet was bottom-anchored and inserted a separate grip/title row with its own padding. Now the expanded sheet fills the display from the top safe-area boundary to the bottom, uses the **exact same shared `ScreenHeader`** height and spacing as the Music tab, and places `PlayerContent` after identical 16px top and horizontal padding. The grip is absolutely positioned over the header so it does not push artwork down. `PlayerContent` remains the single implementation with intrinsic artwork height and spacing; empty space is deliberately left below the player inside the taller modal shell. This aligns the artwork and player controls when switching between Music and its expanded overlay without changing the unified entry/exit animation on any tab. TypeScript, ESLint, Steiger, Prettier, whitespace checks and iOS Metro export passed. Device-level pixel comparison/gesture interaction not performed.

## Prevent expanded player stretching while preserving universal sheet transitions — 2026-12-16

The shared `PlayerContent` previously used `flex: 1` / `justifyContent: space-evenly` and a flex-growing gradient card while Now Playing forced a 92%-height modal sheet. That produced drastically different distances and artwork height despite sharing the component. Removed forced modal sheet height and flex expansion from the player, and made both screens use one viewport-based intrinsic artwork height with identical 16px spacing and controls. The modal remains a bottom-anchored sheet containing its own handle/header, so its overall screen coordinates can still differ from the Music page, but individual player components no longer stretch based on the parent. Importantly the existing `useSheetMotion` opening/dismissal animation is unchanged and identical across all navigator-backed sheets; **no special opening transition for Music**. TypeScript, ESLint, FSD, Prettier, whitespace checks and iOS Metro export passed; visual device comparison remains unverified.

## One reusable playback content UI for Music and Now Playing — 2026-12-16

The main Music tab player is now the sole source of truth for the common player content. Extracted `features/playback/ui/PlayerContent` rendering the same gradient artwork/visualizer, title and artist, time and scrubber, and five controls (−15, previous, Play/Pause, next, +15). Both the Music page and `/now-playing` render this **same component without visual variants**: no differing artwork sizes, spacing, button sizes or elapsed/remaining time layout. Only the surrounding route/modal chrome and active data/action callbacks differ: the Music page retains the Wave start/resume fallback when no music is active, while expanded Now Playing controls its actual active queue. Removed the entire playback-speed panel from the modal (and its state and `setSpeed` mutation) as requested. The same seek commands and disabled states apply to controls. TypeScript, ESLint, FSD, Prettier, whitespace checks and iOS Metro export passed; device visual verification pending.

## Music tab ±15 second seek controls — 2026-12-16

The full Music screen now shows the same `SeekButton` controls as expanded Now Playing: −15 seconds before Previous track, +15 seconds after Next track, with the original Play/Pause in the center. Both use `seekBy`, which clamps and checkpoints the new position. The buttons are disabled when no music track is active or a playback action is pending, avoiding seeking into a different audiobook session. The five-button row uses compact spacing to fit standard phone widths. `SeekButton` is exposed through the playback feature public UI entry point and gains an optional accessible disabled state. TypeScript, ESLint, Steiger, Prettier, and git diff --check passed; visual simulator verification pending.

## Shared large music artwork in the expanded player — 2026-12-16

Aligned the **upper artwork area** of `/now-playing` to the existing Music screen after a screenshot showed that Music uses a large gradient card with mint animated equalizer bars and uppercase «СЕЙЧАС ИГРАЕТ», whereas expanded Now Playing still used the older decorative `MediaCover`. Extracted the existing PlaybackVisualizer into `shared/ui`, and introduced one `PlaybackArtwork` composed of the same theme gradient, equalizer and label for both screens. The larger Music screen layout remains unchanged; the modal's cover responds to the viewport and uses a compact visualizer only on narrow-height screens. The modal's metadata, seek, playback controls and speed controls below the artwork remain as they were. The animation reflects Play/Pause but is decorative, not a sampled audio waveform. Expo typecheck, lint, FSD, Prettier, whitespace checks and iOS Metro export passed. Visual parity on device remains unverified.

## Now Playing drag-down dismissal vs scrolling — 2026-12-16

The expanded Now Playing modal previously allowed swipe-to-dismiss only through its small grip; any downward gesture on the main content was routed to ScrollView. It now captures deliberate downward drags at the top scroll position on the sheet itself using a PanResponder, translates the sheet while dragging, and dismisses on distance/velocity thresholds. When the inner content is scrolled down, its regular scrolling takes priority; horizontal slider gestures are not captured. Short drags spring back. The gesture resets its offset on reopening, and existing tap-outside/chevron closing remains. Static checks completed, interactive simulator verification pending.

## Unified animated sheet transitions for Expo modal routes — 2026-12-16

The existing transparent-modal routes (`library-filter`, `watch/[id]`, `now-playing`) still belong to Expo Router, with native fade as a navigation fallback, but their visible sheet movement and scrim now share a reusable `useSheetMotion` interaction in `shared/ui`. The sheet enters from below the viewport with a 330ms cubic ease-out while its backdrop fades in over 200ms; intentional closure slides it off-screen over 260ms with accelerating easing while the backdrop fades over 220ms; only then does the supplied route pop/`dismissTo` run. The same animated offset drives interactive downward drags and backdrop reduction as the panel moves, while short gestures spring back. The expanded player captures vertical drags from its non-scrolling content, and compact/scrollable FloatingSheets retain handle-only gesture capture. Filter Apply/Reset and Watch Settings Save now request animated dismissal after their logical operations, avoiding immediate navigation cuts. ActionMenu also shares the entrance/exit for backdrop or handle dismissal; its direct action-selection behavior remains immediate as before. TypeScript, ESLint, FSD, Prettier, whitespace checks and iOS Metro export passed. Device pointer-gesture / visual timing verification remains pending.

## Now Playing as an Expo Router modal route — 2026-12-16

Replaced the legacy React Native `<Modal>` nested under MiniPlayer with a dedicated root Expo Router `/now-playing` route, registered as `presentation: 'transparentModal'` / fade just like `library-filter`. Tapping the mini-player navigates to this route; downward drag, background tap, chevron and Android navigation Back use the route's `router.back()` to dismiss. The player panel itself is a non-scrolling flex layout with a viewport-adaptive cover size, and still retains its gesture handler for dragging down without competing with a ScrollView. Removed the redundant `visible` state, duplicate modal-layer ToastHost and native Modal. Playback controls and the persistent tab/mini player behind the overlay remain intact. TypeScript, ESLint, FSD, Prettier, whitespace checks and iOS Metro export passed. Physical swipe interaction still unverified in a simulator.

## Dismiss Now Playing with a downward swipe — 2026-12-16

The full-screen Now Playing modal previously had only a decorative drag handle and a large ScrollView, so attempts to swipe down from the content scrolled it rather than closing. The panel now owns a vertical PanResponder with capture enabled when the ScrollView is at its top. A deliberate downward drag moves the sheet; release beyond 90px or with downward velocity closes it, otherwise the sheet springs back. If content is scrolled below the top, scrolling remains available. Horizontal slider movement is not treated as dismissal. TypeScript, ESLint, Steiger, Prettier, whitespace checks and iOS Metro export passed. An iPhone 17 Pro simulator is booted and the app installed, but automated pointer-swipe verification was not available via the remote terminal; real gesture confirmation remains pending.

## Keep mini-player visible on pause after a previous dismiss — 2026-12-16

Fixed stale `dismissed` state in the mini-player: a previously swipe-dismissed session left that boolean set even when a new track began playing. On its next pause, the condition `dismissed && !playing` hid the player without a swipe. Removed the redundant local dismissal state; only the presence of the active RNTP media item now determines whether the mini-player row exists, while `playing` only controls the Play/Pause button and swipe eligibility. An intentional swipe still calls `stop`, checkpoints position, and clears the media queue, which makes the mini-player disappear. TypeScript, ESLint, Steiger, Prettier and whitespace checks passed; simulator playback verification pending.

## Proportional reveal of tab bar top corners during player swipe — 2026-12-16

The bottom tab band now interpolates its upper corner radii from the same horizontal Animated.Value that translates the mini-player row. Swiping the paused mini-player right progressively rounds the tab bar's top-left corner; swiping left rounds its top-right corner, reaching the normal 24px radius after roughly 120px of exposure. Releasing without dismissing springs both back to zero with the player. After a successful stop, absence of the active item gives the stationary tab-only island both full top radii. New media items reset the shared displacement to zero. The same JS-driven animation value is used for translation and corner radius (avoiding unsupported native-driver radius interpolation). No new container/background layer was introduced. Static tests passed; visual simulator validation pending.

## Bottom island background moves with the swipe band — 2026-12-16

The shared wrapper no longer paints an opaque surface, border or clipping layer behind the player. The upper mini-player owns its background, progress and top/side border and slides **as an entire band**; the lower tab band owns its background and bottom/side border. The two bands touch with matching side borders and no gap, visually forming one two-row island at rest. The tabs gain rounded upper corners when no active media item remains. During an upper-band swipe the uncovered area is the screen canvas, not an immobile dark rectangle; the lower band stays fixed. TypeScript, lint, FSD, Prettier, and whitespace checks passed; no visual device test was performed. Supersedes the previous static-background implementation.

## Corrected bottom chrome: one island with two swipe-independent rows — 2026-12-16

The approved structure is **ONE** outer rounded, bordered floating island containing TWO internal bands, not two independent cards. The upper band contains mini-player content and its progress indicator and is the only gesture target. The lower band contains tab navigation and never translates. A horizontal swipe while paused animates the upper band sideways within the clipped outer shell; the existing checkpoint-preserving stop then removes that band from layout, leaving the same outer shell around the tab bar. Restored a single parent border/radius with no gap or separate mini-player border. No manual height-collapse animation. TypeScript, ESLint, FSD, Prettier and whitespace checks passed; visual simulator validation remains pending. Earlier entries below describe superseded implementations.

## Separate bottom mini-player and tab-bar islands — 2026-12-16

Corrected a misunderstanding of the requested floating chrome: the bottom navigation consists of **two independent floating islands**, not one shared panel with collapsible internal sections. The mini-player owns its own theme background, stroke and 24px corner radius; the tab bar has a separate shell with the same treatment and an 8px gap. Swipe on a paused mini-player animates that entire independent island horizontally out, then calls the existing checkpoint-preserving stop command, removing only the mini-player island. Removed the height-collapse animation and associated state. Tab navigation remains completely stationary and unchanged, and the mini-player appears only when there is an active session. TypeScript, ESLint, FSD, Prettier and whitespace checks passed; visual simulator check not performed.

## Collapse the mini-player section after swipe dismissal — 2026-12-16

Follow-up to paused swipe-to-stop: translating the mini player horizontally alone left a blank region inside the floating bottom chrome while the native queue cleared. The mini-player now measures its rendered height, animates that section to zero after the horizontal swipe, and immediately hides it after the checkpointing stop succeeds. The parent floating island and its tabs stay mounted, shrinking to the tab bar rather than retaining an empty mini-player slot. On failure it restores the section, and new playback opens the section again even for the same media ID. No playback progress behavior changed. TypeScript, ESLint, FSD, Prettier, and git diff --check passed; visual simulator gesture validation remains pending.

## Swipe to stop a paused mini player — 2026-12-16

The shared Expo mini-player now supports a horizontal swipe in either direction when the current player is in Ready state but not playing (paused). A deliberate gesture dismisses the mini-player with a short horizontal animation, then invokes the existing playback `stop` command, which checkpoints the current media position before clearing the native queue and stored playback plan. Playing, buffering and error states cannot be swipe-dismissed. Non-qualifying gestures snap back; regular title/cover tap expands Now Playing, and play/pause button behavior is unchanged. The tab bar remains in place. TypeScript, ESLint, FSD, Prettier and whitespace checks passed; gesture behavior on a simulator/device remains unverified.

## Bottom island internal vertical breathing room — 2026-12-16

Increased mini-player row top/bottom padding from 8 to 12 and expanded the tabbar from 56 to 64 high, with 8px vertical padding inside it. The shared floating island outer side and safe-area insets, button sizes and progress divider are unchanged. TypeScript, ESLint, Steiger, Prettier and git diff --check passed; visual simulator validation not performed.

## Shared floating bottom chrome island — 2026-12-16

The bottom tab navigator now renders MiniPlayer, progress line and tab actions in one rounded, outlined floating panel with 8px side gutters on both themes. The mini player no longer has a separate top border and leaves the common island intact when there is no active item. The tab bar's built-in bottom safe-area padding is disabled only within this custom chrome; the outer wrapper owns bottom safe-area spacing so the island remains above the home indicator and avoids an oversized empty strip inside. The layout remains within the tab navigator so nested Books/Profile screens retain the chrome and parent tab highlight. Text and playback interactions are unchanged. TypeScript, ESLint, Steiger, Prettier and whitespace checks passed; device visual/interaction confirmation remains pending.

## Persistent bottom tabs for nested routes — 2026-12-16

Moved ordinary Expo detail routes into tab-owned nested stacks instead of the root stack: Books owns cycle and book details; Profile owns Account, Appearance, Storage, and New Books. Each nested stack retains the shared `StackHeader` with right-side overflow actions. The mini player is mounted once in the persistent tab bar above bottom navigation. React Navigation keeps the parent tab selected while displaying its stack screens, removing manual URL-based highlight workarounds. The root stack now contains authentication, index, and transparent filter/Book Watch settings modals only; modals continue to overlay the tab context. Updated all internal navigation targets and notification handling to the new scoped routes without changing API endpoints. TypeScript, ESLint, Steiger, formatting, git diff --check and iOS Metro export passed; interactive navigation/visual verification remains pending.

## Book Watch settings floating sheet — 2026-12-16

Compared Android `BookWatchSettingsDialog`/`BookWatchSettingsOverlay`: these settings are presented as an AlertDialog in the Kotlin client, not a detail page. The Expo `/watch/[id]` route now uses the same transparent-modal presentation as the library filter and renders its editing form inside the shared `FloatingSheet`, with the title in the sheet, scrollable content, keyboard-aware positioning, and a separated pinned Save footer. Closing the backdrop or dragging the handle dismisses edits; successful Save persists and closes, while validation or server errors keep the sheet open. The root mini player is suppressed behind this modal. This changes presentation only, retaining the existing Expo form fields/global check toggle rather than reworking the provider-specific Kotlin options. Static checks only; keyboard and simulator appearance unverified.

## Full-row switch interaction — 2026-12-16

The shared Expo Switch now treats its entire card, label and description as one accessible switch target. A noninteractive native switch renders the checked state, avoiding nested press handlers/double toggles; the thumb is centered against the full card rather than the label line. Press feedback, disabled styling and controlled Save behavior remain. Static checks only; tactile/visual device verification is pending.

## Shared switch for Book Watch settings — 2026-12-16

Replaced the faux enabled/disabled button in Book Watch cycle settings with a controlled, themed shared/ui Switch backed by React Native native Switch semantics. Draft enabled state and Save persistence are unchanged; the switch is disabled while saving and clears the stale saved hint on change. Checked other Expo screens for binary button toggles; the notifications permission action is a one-shot request rather than a persistent switch. No Kotlin changes. Static quality checks only; visual/device interaction unverified.

## Floating field label spacing — 2026-12-16

Reduced only the local Field typography line heights after a Book Watch cycle-title screenshot showed excessive line spacing: input 24→20 and floating label 24→20 (resting), 18→16 (raised). The field remains 48px high and retains its prior padding/label offsets; global typography and Kotlin remain unchanged. Static checks only; visual verification remains pending.

## Current scope — 2026-12-16

Independent full-client implementation under apps/expo. Keep apps/android, backend and existing release wiring unchanged. Android first, separate com.tonezen.expo package; current product design/user flows adapted to React Native. RNTP V5 accepted for personal use. No handwritten native modules, native forks, Nearby or automatic Room migration. iOS simulator verification is now explicitly authorized; Apple Developer Team/signing remains excluded.

Phone extraction is abandoned. User will capture screenshots and restore progress through ordinary playback controls. Backup/export was explicitly removed from this task; its prototype source and UI were deleted. A running backend is not required for implementation: existing OpenAPI and server source own the contracts.

## Implemented source

- Router shell and auth gate, persistent Music/Books/Downloads/Profile tabs, cycle/book/account/storage/Book Watch routes, filter sheet, mini-player and full-player overlay. Russian copy, shared theme tokens, Safe Area and recycled catalog/chapter lists. Existing branding copied into the independent client.
- Supabase Auth, SQLite session storage, online-only refresh, login/invitation verification/signup, recovery/current-password change, name/avatar editing via existing Auth/Storage/user_profiles contracts and profile Realtime.
- SQLite-backed catalog cache with complete snapshot replacement after successful catalog fetch. Cached startup renders without network work. Cycle playback honors server book_order slugs; target resolution, 95% chapter continuation, earlier-book/chapter confirmation and local/cloud conflict decisions are separated from presentation.
- User-scoped progress and local-only music progress. Serialized local/remote mutations, pending edits, snapshots, pull-before-push CAS, one conflict retry, revision ordering and edit-version-aware acknowledgments. Realtime/reconnect/foreground refresh share one runtime entrypoint.
- RNTP session lives outside the React tree. Native progress events, pause/seek/background checkpoints, media-ID attribution, stale-timestamp guards, serialized queue activation and cancellation of pending starts. Audiobook native next/previous commands are hidden/consumed; in-app navigation remains available. Music supports wave/shuffle/repeat and available-file fallback during automatic advancement; explicit picks do not silently skip.
- Native background downloads persist queue metadata and completed paths. USER/PLAY/PREFETCH/BULK ordering, per-active-item progress, native-task recovery, pause/resume/removal, permanent files, renewed signed URL retry and next-item prefetch are wired. Missing audiobook targets produce an error instead of skipping chapters.
- Book Watch snapshots, editable cached/draft queries, snapshot-before-check ordering, bounded polling, offline read markers, local notifications and one-time Profile → New Books navigation.
- Independent environment example and APK build profiles. SDK dependency compatibility checked with Expo CLI; Expo 58.1.3, TypeScript 6.0.3, RNTP 5.13.0 and downloader 5.1.1 selected. Source changes are larger than a small PR because this is the explicitly requested independent full-client implementation.

## Static quality pass — 2026-12-16

- Initial source is committed as 3b4dce6. Subsequent commits include the quality/refactoring and UI work.
- Dependencies installed with lifecycle scripts disabled; package-lock.json generated. React DOM pinned to React 19.3.0 to resolve optional-peer incompatibility. Expo CLI confirmed the final SDK dependency set.
- Converted technical data/domain/screens folders into FSD app/pages/features/entities/shared. Pure index.ts APIs and explicit index.runtime.ts IO APIs preserve native/headless boundaries without Metro's index.native resolution collision. Root Router exports use page public APIs; startup/session/refresh are wired without upward page → app imports. Steiger rules remain enabled.
- Fixed all initial TypeScript errors: optional RNTP media IDs and notification data, navigation icon colors, typed Supabase profile schema, and an exact type-only bridge for RNTP's legacy CodegenTypes path. No any shim or native patch.
- Fixed lint findings: download callback promise handling/OS completion, synchronous FileSystem deletion, filter draft reset via mount lifetime, and music shuffle moved from render into persisted query-backed library data. Native transfer callbacks and recovery are split from queue scheduling.
- SQLite initialization is lazy; moving files also corrected the Router require.context path. UI/styles are formatted consistently.

## Verification and release state

Passed: npm run typecheck; npm run lint with zero warnings (type-aware rules, promise handling and import cycles); npm run lint:fsd with fail-on-warnings; npm run format:check; npx expo install --check; git diff --check. No automated tests were added or run.

The simulator build succeeded with CODE_SIGNING_ALLOWED=NO and an empty DEVELOPMENT_TEAM. Installation/launch in Device Hub reached the login screen, but SecureStore failed with a missing Keychain entitlement. A local ad-hoc signature was applied before the user stopped that approach; no Apple Team/certificate or upload was used. SecureStore was removed at the user's request. A fresh unsigned rebuild without ExpoSecureStore now installs and launches successfully. Device Hub UI login loaded the catalog, and a terminate/relaunch restored the SQLite session without login. Playback remains unverified. The isolated backend is running at http://127.0.0.1:18000; login, catalog/progress endpoints, signed-link creation and full audio download returned 200; synthetic audio was indexed (two books, three tracks). Native compatibility, visual parity, long background playback, interrupted downloads, offline JWT, cold notification navigation and live multi-device CAS remain unverified. These acceptance stages require a separate explicit request; static checks do not close the full migration plan.

## Isolated simulator environment — 2026-12-16

`docker-compose.expo.yml` uses project tonezen-expo-local, separate database/file-storage volumes, a loopback-only gateway and an isolated Realtime container alias. Generated .env.expo-local and apps/expo/.env.local are ignored; production .env is unchanged. The local DB override leaves application migrations to the migration service, avoiding partial image init scripts and false legacy marking. Existing local bootstrap required replaying missing 006/008–014 SQL plus the staged Storage-before-017 workaround; committed migrations were not edited.

`TONEZEN_IOS_SIMULATOR=1` enables the simulator-only signing config plugin and local HTTP allowance. No developer team or provisioning profile is configured. Expo Router explicitly uses root app/ because src/app is the FSD application layer. Generated ios/ remains ignored.

The first native build failed in Expo Dev Launcher SwiftUI (`axisBehavior` unavailable in the installed Xcode 27.0 SDK). iOS autolinking excludes expo-dev-client and expo-dev-launcher; Android is unchanged. This uses the ordinary Debug/Metro path without modifying third-party Swift.

## Session persistence decision — 2026-12-16

User explicitly rejected SecureStore in all builds. Supabase now uses the existing expo-sqlite package's kv-store adapter on both Android/iOS, with session persistence and online-only refresh unchanged. Removed the chunked storage adapter, dependency/lock entry and config plugin. Tokens are stored in the application sandbox without OS credential-store encryption; Keychain entitlements are no longer required for session storage. Existing SecureStore sessions are not migrated; signing in again is required. Subsequent unsigned build, UI login and cold session restoration passed during the launch repair below.

## Launch refusal after ad-hoc attempt — 2026-12-16

Reproduced the simulator refusing com.tonezen.expo with FBSOpenApplicationServiceErrorDomain / SBMainWorkspace after the manual ad-hoc attempt. Removed the generated .app build artifact and rebuilt with signing disabled; CocoaPods no longer includes ExpoSecureStore. Metro restarted for SQLite session code. Local expo@tonezen.local credentials were provided to the user and password login returned HTTP 200. Fresh unsigned rebuild succeeded; installed/launched without manual codesign. Device Hub UI login succeeded and loaded EXPO DEMO. Terminate/relaunch restored the session and catalog. The expo-notifications persisted push-registration Keychain warning was subsequently resolved by importing only local notification APIs; see UI kit entry below.

Native build, install, UI login and cold session restoration passed. No playback/background/download UI checks or automated tests were performed in this repair.

## UI kit and local notifications — 2026-12-16

Reviewed PPFMAA TextField → FieldFrame → FloatingHint and password visibility handling. Adapted those patterns to Tonezen shared/ui: controlled Field with a 160 ms floating label (focus or nonempty value), focus/error/disabled styling, helper/error text, native input props and password visibility; common spacing/radius tokens; Button pressed/loading/accessibility states, Card and Notice. Existing forms and search inputs share Field. Informational messages use Notice. Form errors now belong to individual inputs; general failures use toasts (see error feedback revision below). Pending inputs cannot start a second request.

Replaced the expo-notifications root barrel with a shared adapter for the pinned package's local API entrypoints. The root barrel eagerly imports remote push auto-registration, causing Keychain reads even though Tonezen only uses local notifications. Local scheduling, permissions and response navigation remain wired; channel initialization is Android-only. No warning suppression, native fork or signing change.

Verification: TypeScript, strict ESLint, Steiger and formatting passed. Device Hub cold launch no longer displayed the Keychain warning; account inputs were visually checked empty and focused (raised label and focus border). No tests or native rebuild for these JS changes. Full notification delivery and all form interactions remain unverified.

## Kotlin presentation alignment — 2026-12-16

User requested Kotlin screen parity while retaining the current Expo UI kit and explicitly prohibited further computer use. Compared Kotlin LibraryScreen/LibraryCycleCard, CycleDetailScreen, BookDetailScreen/ChapterTrackRow, MusicScreen/MusicTrackList, DownloadsTabScreen, ProfileScreenContent/AccountSettingsScreen, AuthScreen/AuthDecor and NowPlaying/MiniPlayer sources.

- Library: fixed title/search/filter header, portrait covers with overlaid play/progress/download state. Cycle/book bulk actions moved to header overflow; chapter rows now have compact state indicators, progress lines and per-row menus. Server ordering and existing playback/download actions remain in their current modules.
- Music: large spectrum My Wave card, download-all summary, collapsed All Tracks; removed the extra search/offline controls from the page composition. Downloads: Current/Downloaded sections and compact row controls.
- Profile: user/account card, sync status, settings rows and sign-out. Account: profile/avatar, referral and password sections; referral moved out of Profile. Auth: branded introduction/media composition plus separate login/signup/recovery modes with password confirmation.
- Mini-player: cover, metadata, round play control and bottom progress. Expanded sheet: large spectrum cover, centered metadata, seek/remaining-time labels, round five-control transport with visible ±15, bounded previous/next and speed choices. Removed the old T artwork and large text transport buttons. Detail headers hide parent route names.

The floating-field/Button/Card/Notice UI kit remains; reusable presentation components provide covers, headers, menus, rows and choice chips. No Kotlin/backend edits, native modules, dependency changes or computer-use calls for this work. TypeScript, strict ESLint, Steiger and formatting passed; git diff --check passed. No visual/device verification, tests or native build for this revision. Gradients/spectrum are reconstructed with existing React Native/Expo primitives; exact rendering parity remains unverified.

## Field errors and PPFMAA toasts — 2026-12-16

User required form/validation errors at inputs and errors without a dedicated place in toasts. Adapted PPFMAA Toast manager/host/gesture design under shared/toast: immutable external queue, tone cards and stacked presentation, auto-dismiss, swipe-one/swipe-stack and close, deduplication, safe-area/keyboard positioning and active Modal host selection. Root and player/filter/action modals host the same queue; playback uses a UI-free events entrypoint.

Added typed FormError and useFormAction. Login/signup/recovery, profile/password and Book Watch query settings bind validation/server-attributable errors to Field.error; inputs clear their relevant errors on edit and requests run only after validation. Invalid credentials/current password/invite map to their fields. Generic/network/auth errors retain toast routing. useAction reports unplaced explicit-action failures; startup/account-binding and native playback failures also enqueue toasts. Automatic queries and background refresh failures remain silent. Removed generic Page.error, form banners and player metadata errors; Notice now supports information only. Per-download status errors retain their own row location.

TypeScript, strict ESLint, Steiger, formatting and git diff --check passed. No tests, builds, app launches or computer-use calls for this change; toast gestures, keyboard/Modal placement and form feedback are not runtime-verified.

## Design system and themes — 2026-12-16

Added shared/theme with typed immutable theme definitions, semantic foreground/background/state roles, feedback/artwork palettes and shared spacing/radius/typography/control-size/motion/opacity/layer foundations. Two built-in defaults are Tonezen Light and Tonezen Dark (Russian display names). System mode is the default; explicit light/dark and per-mode theme selections persist in SQLite independently of account/network state. Reads validate saved IDs; writes are serialized and failures use toasts.

Replaced the static shared/config palette and module-level colored styles throughout Expo with useTheme/useUi/useThemedStyles. Core controls, all pages, navigation, covers/player overlays and toast tones react to the same theme. Navigation/status bar and iOS input keyboard appearance follow it. Profile → Appearance now exposes only mode choices; a registry supports additional themes. Theme preference changes do not invalidate catalog queries. ESLint rejects hex color literals outside the theme registry. See apps/expo/DESIGN_SYSTEM.md for role/control/extension rules.

Configured automatic native appearance and separate light/dark splash backgrounds. Existing generated native output was not regenerated; those config changes require the next prebuild/rebuild. TypeScript, strict ESLint, Steiger and formatting passed. No tests, builds, app launches or computer-use calls; actual light/dark transitions, persistence and visual contrast remain runtime-unverified.

## Insets and spacing correction — 2026-12-16

User screenshot exposed a repeated bottom safe area on Profile: Page added bottom insets while BottomTabBar already owned them. Page now accepts explicit edges: Profile owns top only, auth owns top/bottom, and detail routes rely on their shell chrome. Scroll views explicitly disable automatic inset adjustment, and lists declare never-adjust behavior. No device/app inspection was used.

Shared screen spacing is now 16 horizontal / 12 vertical with 12 gaps, rather than a blanket 24 padding plus 32 at the bottom. Cards use 12 padding/gaps; the Profile settings group has no additional gap around its separators. Header padding aligns to content and omits the extra bottom pad without search/content. Reduced track/book row padding and tab icon-label top spacing. The filter sheet replaces its fixed bottom reserve with its actual safe area. Player sheet padding uses the screen gutter; control touch targets remain intact.

TypeScript, strict ESLint, Steiger, formatting and git diff --check passed. No tests, builds, app launches or computer use; screenshot/layout confirmation after these source changes remains pending.

## Simplified appearance settings — 2026-12-16

Removed theme preview cards, palette swatches, fake sample controls, redundant per-mode selectors and current-theme caption by user correction. Appearance now contains only System/Light/Dark mode and a short explanation. The two themes and internal registry/persistence remain. TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; no runtime/computer use.

## Quiet background refresh — 2026-12-16

Background catalog/progress/profile refresh, Realtime auth/checks, reconnect/foreground refresh and recovery checkpoints no longer feed SessionProvider error toasts. Failures retain cache/pending state and retry on existing future triggers; development logs record only the error class. Removed QueryCache-wide toast handling so automatic queries/refetches remain quiet. Explicit useAction operations (pull-to-refresh, manual sync/check, playback/download actions) still surface errors. Startup/account-binding failures remain visible. TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; no tests/build/runtime/computer use.
