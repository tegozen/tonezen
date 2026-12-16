# Expo client contribution guidelines

Adapted from PPF Agent artifacts/CONTRIBUTING.md. Tonezen AGENTS.md takes precedence.

## Structure and boundaries

Use FSD layers under src: app → pages → features → entities → shared. Root app/ belongs to Expo Router and contains route/layout wiring. Keep page-local UI and state in its page slice; extract a feature or entity only for actual reuse. Do not add empty layers or a widgets layer without a concrete need.

Library, downloads, Book Watch and profile are independent entity slices. Playback is a reusable feature. Shared owns transport, SQLite/cache infrastructure, session storage/context, generic query utilities and the UI kit. App owns startup, runtime composition and routing. Pages must never import from app; global refresh is injected through a shared contract.

Domain rules stay pure. Entity index.ts exports pure models/types; index.runtime.ts is the explicit public entry for storage/native/query adapters. Playback has separate UI index.ts, command index.runtime.ts and session.ts entrypoints so the headless service never imports navigation/screens. Do not name these entrypoints index.native.ts: Metro would prefer that file over index.ts and silently replace pure/UI exports. Import across slices only through these explicit public APIs, using @/ aliases. Imports inside a slice remain relative.

SQLite opens lazily. Pure models do not import transport or native adapters. Keep modules around 200 lines; separate native transfer callbacks, recovery and queue scheduling. UI only orchestrates typed actions and renders state.

## TypeScript and naming

Use TypeScript for application modules; unknown external data requires runtime validation. Avoid any, ts-ignore and unchecked assertions. Use import type for type dependencies. Components and their directories use PascalCase; hooks use useCamelCase; ordinary modules use camelCase. One component per TSX file. Keep component styles in a colocated styles.ts using StyleSheet.create and named theme tokens.

Expose feature contracts through explicit public entrypoint exports. Relative imports are allowed within a feature. Avoid cross-feature internals, circular imports and barrels that initialize playback as a side effect.

## State and UI

Use typed TanStack Query hooks for network reads/mutations with explicit keys, enabled conditions and invalidation. Do not duplicate query data in another state store. SQLite owns persistent offline data; local drafts and transient overlays remain separate. No network requests through screen useEffect plus useState.

Reuse common UI components and theme tokens. Russian UI copy stays inline. Account for Safe Area, keyboard, small screens, long text, accessibility, repeated navigation, cancellation and retries. Dispose subscriptions and timers.

## Workflow

Preserve the Kotlin app, backend and unrelated edits. No native forks or handwritten native modules. Do not copy PPF-specific push, PIN, worktree or release configuration. Tests, dependency installation, lint, builds and application runs require an explicit user request under Tonezen rules. Do not stage, commit or push without instruction.

Update the relevant docs/status topic and development log after material changes. Report only checks actually performed, and distinguish source inspection from a working device build.

## Static checks

Run npm run check when verification is requested. It runs strict TypeScript, type-aware ESLint including promise handling and import cycles, Steiger FSD rules with fail-on-warnings, and Prettier verification. No architecture rules are disabled to hide violations. npm run lint:fsd runs the structural check alone; npx expo install --check verifies SDK dependency compatibility.

Keep package-lock.json and use the React/React DOM versions prescribed by the Expo SDK. RNTP 5.13 still references React Native's legacy CodegenTypes import path; shared/api/reactNativeCodegen.d.ts forwards only its UnsafeObject type to the real RN 0.88 CodegenTypes namespace. Do not replace it with any or patch native dependencies.

Checks are not native builds or device acceptance. Do not create tests, run builds or launch apps unless explicitly requested.
