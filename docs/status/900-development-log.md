# 900 — Development log

## 2026-12-16 — Stabilize Expo ↔ local Tonezen backend interaction

Verified public Kong API/Auth health and catalog routes against the running local Docker stack; catalog has demo data. Reworked progress sync to coalesce checkpoints, avoid full query refetches, and re-create remote CAS records missing after a DB reset without discarding local progress. Made authenticated requests restore retained offline sessions on reconnect; public endpoints no longer depend on token refresh. Local server reachability does not require public Internet, and Profile shows actual API health. Separated Book Watch action and pull-refresh indicators. Authenticated end-to-end tests, mobile playback and offline/reconnect scenarios remain unverified; no tests/builds executed.

## 2026-12-16 — Stop cycle Play from animating pull-to-refresh

Split Books tab's refresh and playback mutation states. Only manual pull updates FlashList `refreshing`, and playback no longer invalidates all queries on success. No tests, builds or simulator verification performed.

## 2026-12-16 — Safe-area content padding and destructive download confirmations

Changed Auth scroll layout to fill the screen and apply top/bottom safe-area insets to the scrolling content, not outside the scroll viewport. Added explicit confirmations for single download deletion, cancellation/removal of partial files, cancel-all downloads, chapter download deletion, and chapter progress overrides. No commands, tests, builds, or runtime checks performed.

## 2026-12-16 — Login safe area and offline-preserving session recovery

Restructured auth screen to scroll within safe area and avoid the keyboard; moved Forgot Password to an accessible text action beneath the form. Cold startup restores a confirmed SQLite session and migrates older Supabase sessions before any network refresh, so missing connectivity/expired JWT cannot redirect established users to login. Explicit logout clears local entitlement with a persistent marker, and reconnect attempts remote token renewal. No native/device or automated verification performed.

## 2026-12-16 — Simplify player cloud entrance/exit to fade

Removed pop scale animation from Now Playing and shared sheet helper. The player cloud now fades at constant size on opening and dismissal, including Android Back; vertical touch drag still works, other sheet slide animations unchanged. Static checks and iOS Metro export passed; device visual validation pending.

## 2026-12-16 — Floating player cloud and animated Android Back

Now Playing is an isolated rounded card over a scrim with a grip, shared playback controls and bottom breathing room; the full-size modal background/header are gone. It enters/exits in place via cloud-only scale/fade (the filter/watch sheet transitions remain bottom-up), and Android hardware Back uses the same dismiss animation before navigator back. Static checks and iOS Metro export passed; physical Android interaction verification pending.

## 2026-12-16 — Align expanded Now Playing with Music screen coordinates

Top-anchored the full-height modal sheet after the device safe area, reused the Music ScreenHeader and its matching 16px content insets, and overlaid rather than stacked the grip. The common PlayerContent is unchanged, so artwork/metadata/seek/buttons now use matching screen geometry with empty bottom modal space. Universal sheet animations unchanged. Static checks and iOS Metro export passed; device-level pixel comparison pending.

## 2026-12-16 — Remove stretched modal player geometry

Removed forced 92%-screen modal height and flex-stretched playback content. Both Music and Now Playing now use the same intrinsic artwork height and spacing. Preserved exactly the same sheet-opening animation on all screens; no route-specific animation. Static checks and iOS Metro export passed; visual device comparison pending.

## 2026-12-16 — One player component for Music and Now Playing

Extracted the Music-tab playback UI into shared feature PlayerContent and reused it identically in Now Playing: equalizer artwork, metadata, progress, ±15, previous/play/next. Removed playback-speed selector from modal and visual variants between renderers. Only shells and data/control callbacks vary. Static checks and iOS Metro export passed; device appearance not yet verified.

## 2026-12-16 — Add ±15 second seek controls to Music

Added the shared playback SeekButtons at both ends of the Music screen control row, disabled when playback is not the active music item. The same seekBy command as Now Playing preserves position checkpoints. Static checks passed; device visual validation pending.

## 2026-12-16 — Reuse Music artwork in expanded Now Playing

Moved the existing animated equalizer into shared UI and created a shared gradient playback-artwork card for the Music tab and Now Playing. Modal upper artwork now matches the tab, with compact bar sizing for short screens. Bottom controls unchanged. Static quality checks and iOS Metro export passed; visual device verification pending.

## 2026-12-16 — Unify animations for modal-route sheets

Added reusable shared sheet motion: bottom-up eased entrance, animated backdrop, drag-with-finger and spring-back, and downward exit before navigator dismissal. Applied it to FloatingSheet (filter/watch settings and local action menu) and routed Now Playing. Filter Apply/Reset and Watch Save now complete their exit before navigation. Static checks and iOS Metro export passed; device visual gesture verification pending.

## 2026-12-16 — Route Now Playing through Expo Router

Replaced nested React Native Modal with root `/now-playing` transparent-modal route following library-filter navigation. Removed the ScrollView, used a flex/viewport-adaptive layout, and made swipe/backdrop/chevron dismissal pop the route. TypeScript, ESLint, FSD, Prettier and iOS Metro export passed; tactile swipe not device-tested.

## 2026-12-16 — Fix Now Playing swipe-down dismissal

Now Playing captures downward sheet gestures at the top of its scroll content, translates the sheet and closes on sufficient movement; scrolling lower content and horizontal seek remain independent. All Expo static checks and iOS Metro bundle export passed. Device pointer-gesture test remains unverified.

## 2026-12-16 — Drag down expanded Now Playing without ScrollView conflict

Made the expanded player sheet respond to downward drag gestures when its content is at the top, rather than only when dragging the small grip. ScrollView handles other movements; the modal can still be closed by chevron or backdrop. Static checks and device verification recorded in Expo status 007.

## 2026-12-16 — Do not hide mini player on pause

Removed stale local dismissal state that hid the mini-player on Pause after a previous swipe. Active media item controls visibility; stop/queue clearing is the only gesture dismissal path. Checks and device verification recorded in Expo status 007.

## 2026-12-16 — Reveal tab bar corners proportionally during swipe

Linked tab top-left/right corner radii to the mini-player horizontal swipe using one shared Animated.Value, directional interpolation, and reset on new media. The lower tab band remains stationary and corners reset on cancelled gestures. Static checks completed, device confirmation pending.

## 2026-12-16 — Move the upper band background with swipe

Removed the static background/border/clipping wrapper behind the swipeable mini-player. Upper band now owns its full surface and top outline; lower tab band stays stationary with adjoining edges and no gap. The tab band rounds its top corners when playback closes. Passed static checks; device interaction unverified.

## 2026-12-16 — Correct one-island/two-band structure for bottom chrome

Restored one shared rounded/bordered island with upper swipeable mini-player/progress band and lower fixed tab band. Removed independent mini-player card and its external gap; stop removes only upper band. Checks passed; simulator gesture validation pending. Supersedes earlier two-island interpretation.

## 2026-12-16 — Split bottom chrome into two independent islands

Separated mini-player and tab-bar chrome into individually bordered, rounded floating islands with an 8px gap. Swiping the paused mini-player removes that entire island; removed height-collapse code. The tab island remains stationary. Static checks passed; visual verification pending.

## 2026-12-16 — Collapse mini-player slot after swipe stop

Fixed the swipe animation leaving an empty block above tabs. After the horizontal exit, the mini-player height collapses to zero and the stopped section unmounts while the tab island remains. New playback restores the section; failed stop restores it in place. Static checks passed; gesture appearance not yet device-verified.

## 2026-12-16 — Swipe paused mini player to stop

Enabled left/right swipe-to-stop only when the mini player is paused (RNTP Ready + not playing). Animate dismiss, then call the existing checkpointing stop/queue cleanup; short or vertical swipes do not dismiss. Static checks passed; device gesture test remains pending.

## 2026-12-16 — Increase floating island internal vertical spacing

Added more top/bottom breathing room inside the mini-player section and tab controls without changing the external island insets or action sizing. TypeScript, ESLint, Steiger, Prettier and whitespace checks passed; visual check not performed.

## 2026-12-16 — Unify mini player and tab bar in a floating island

Put MiniPlayer and the bottom tab bar inside one rounded card with 8px side margins, a shared theme surface/border and the existing seek progress between sections. Moved iOS bottom safe-area outside the card and removed the mini player’s separate edge. TypeScript, ESLint, FSD, Prettier and git diff --check passed. Visual device check not performed.

## 2026-12-16 — Preserve tab bar and tab selection on detail screens

Moved Books (cycles, books) and Profile (account, appearance, storage, Book Watch) detail routes under nested tab stacks. Common tabs/mini player stay mounted, owning tab remains active during nested navigation, and transparent sheets remain root modals. Updated navigation and push-notification destinations; iOS Metro export, TypeScript, ESLint, Steiger, formatting and git diff --check passed; interactive navigation remains unverified.

## 2026-12-16 — Present Book Watch settings in shared sheet

Aligned the Expo Book Watch settings presentation with Kotlin dialog behavior: transparent-modal route, scrollable and keyboard-aware FloatingSheet form, fixed separated Save footer, dismiss on backdrop/drag and close after successful save. Preserved existing validation, query editing and global check toggle; typecheck, lint, Steiger and format checks passed; no simulator visual verification.

## 2026-12-16 — Make shared switch a full-row touch target

Changed the shared Expo Switch to use an accessible full-card press target with a visual-only native switch, centered vertically across both label and subtitle. Preserved explicit-save state behavior; visual verification remains pending.

## 2026-12-16 — Use shared switch for Book Watch enablement

Added the themed accessible shared/ui Switch and replaced the cycle checking enabled/disabled Button with a controlled toggle. Preserved draft and explicit Save behavior; checked other pages for similar binary buttons. TypeScript, ESLint, Steiger, Prettier and git diff --check passed; runtime not verified.

## 2026-12-16 — Fix floating field line spacing

Reduced only the Expo Field input and floating-label line heights; kept the previous 48px control height, padding and label positions as requested. No changes to global typography or Kotlin. Verification in Expo status 007.

## 2026-12-16 — Silence background refresh failures

Separated background runtime failures from visible session errors and removed global query-error toasts. Cached/pending state and existing retry triggers remain; manual actions still use error toasts. TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; no tests/build/runtime/computer use.

## 2026-12-16 — Simplify appearance settings

Removed redundant theme previews and per-mode selectors; kept only System/Light/Dark mode with explanation. Two default themes remain. TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; no tests/build/runtime/computer use.

## 2026-12-16 — Remove duplicated insets and tighten Expo spacing

Removed Profile bottom safe-area duplication with the tabbar, made Page edges explicit and disabled automatic scroll insets. Standardized screen gutters/gaps, compacted cards/settings/track rows and header/tab spacing; modal sheets retain their own actual bottom inset. TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; no tests/build/runtime/computer use.

## 2026-12-16 — Themeable Expo design system

Added semantic design tokens, two default light/dark themes, system/explicit modes and persisted per-mode choices with an Appearance page. Migrated static styles/colors across all UI, navigation, keyboard, player and toasts; added a literal-color lint guard and design-system guide. TypeScript/ESLint/FSD/formatting passed. Native automatic appearance/splash config awaits rebuild; no tests/build/runtime/computer use.

## 2026-12-16 — Input validation errors and shared toasts

Adapted PPFMAA toast queue/stack/gesture presentation with keyboard/safe-area and Modal hosts. Form validation and attributable backend errors bind to individual inputs; general action/query/runtime/player errors go to toasts. Removed page-level error banners; preserved per-download status placement and UI-free playback events. TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; no tests/builds/runtime/computer use.

## 2026-12-16 — Align Expo screens with Kotlin composition

Compared owning Kotlin UI source and rebuilt Expo library/music/details/download/profile/account/auth/player layouts while retaining the existing UI kit. Restored overlaid cover controls, overflow actions, compact chapter rows, collapsed music list, grouped settings and player transport. Updated Expo flow contract. No computer use, Kotlin/backend changes or native builds; TypeScript/ESLint/FSD/formatting and diff whitespace checks passed; visual parity unverified.

## 2026-12-16 — Expo UI kit and notification import fix

Adapted PPFMAA floating-field/frame/visibility patterns to shared Field, tokens, Button, Card and Notice; form errors reset on edits and pending fields are disabled. Replaced root notification imports with local-only entrypoints to avoid unused remote push Keychain registration. TypeScript/ESLint/FSD/formatting passed; Device Hub cold launch showed no Keychain warning and empty/focused account fields were visually checked. No tests or native rebuild.

## 2026-12-16 — Repair simulator launch after ad-hoc attempt

Reproduced SBMainWorkspace refusing launch of the manually ad-hoc-signed artifact. Rebuilding the generated .app without signing and without ExpoSecureStore; restarted Metro for SQLite session storage. Verified local backend credentials via HTTP 200 and supplied them to the user. Fresh unsigned rebuild/install/launch passed. Device Hub login loaded the catalog; cold relaunch restored the SQLite session. Nonfatal expo-notifications Keychain warning remains. No Apple Team, certificate or manual signing used in the repaired artifact.

## 2026-12-16 — SQLite auth sessions in all Expo builds

Replaced chunked SecureStore with expo-sqlite/kv-store by explicit user direction. Removed the adapter, dependency/lock entry and config plugin; no session migration. The preceding unsigned simulator build reached login but failed Keychain entitlement checks; a local ad-hoc signing attempt was stopped by the user. No Apple Team/certificate/upload was used. No checks, rebuild or simulator interaction for the SQLite change.

## 2026-12-16 — Isolated Expo backend and unsigned iOS simulator build

Started a separate file-backed Supabase/API/indexer stack on loopback port 18000 with fresh ignored credentials. Applied migrations through 060, repaired missing early local schema from partial image initialization, and indexed three synthetic audio tracks. Login, catalog and progress API smoke requests succeeded. Added simulator-only signing configuration and explicit Router root; CocoaPods and Metro iOS bundling passed. Native build/UI verification remains in progress; no production environment or Apple Team was used.

## 2026-12-16 — Expo TypeScript, lint and FSD quality pass

Installed/locked Expo dependencies, resolved React DOM peers and aligned Expo/TypeScript with the SDK check. Reorganized source into FSD slices and public runtime APIs, fixed TypeScript errors and asynchronous download handlers, persisted wave order outside render, and removed filter effect state resets. Added strict ESLint/cycle, Steiger and formatting scripts. Static checks passed; no tests, builds, app/simulator launches, signing or deployment. Initial implementation remains commit 3b4dce6; this quality pass is uncommitted.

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
