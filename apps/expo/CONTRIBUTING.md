# Expo client contribution guidelines

Adapted from PPF Agent artifacts/CONTRIBUTING.md. Tonezen AGENTS.md takes precedence.

## Structure and boundaries

Keep domain rules pure and native SDK access inside data/playback adapters. UI orchestrates typed actions and renders state. Do not initialize native services when importing pure domain helpers. Split modules by feature and keep them around 200 lines. Do not create empty architectural directories.

## TypeScript and naming

Use TypeScript for application modules; unknown external data requires runtime validation. Avoid any, ts-ignore and unchecked assertions. Use import type for type dependencies. Components and their directories use PascalCase; hooks use useCamelCase; ordinary modules use camelCase. One component per TSX file. Keep component styles in a colocated styles.ts using StyleSheet.create and named theme tokens.

Expose feature contracts through explicit public index.ts exports. Relative imports are allowed within a feature. Avoid cross-feature internals, circular imports and barrels that initialize playback as a side effect.

## State and UI

Use typed TanStack Query hooks for network reads/mutations with explicit keys, enabled conditions and invalidation. Do not duplicate query data in another state store. SQLite owns persistent offline data; local drafts and transient overlays remain separate. No network requests through screen useEffect plus useState.

Reuse common UI components and theme tokens. Russian UI copy stays inline. Account for Safe Area, keyboard, small screens, long text, accessibility, repeated navigation, cancellation and retries. Dispose subscriptions and timers.

## Workflow

Preserve the Kotlin app, backend and unrelated edits. No native forks or handwritten native modules. Do not copy PPF-specific push, PIN, worktree or release configuration. Tests, dependency installation, lint, builds and application runs require an explicit user request under Tonezen rules. Do not stage, commit or push without instruction.

Update the relevant docs/status topic and development log after material changes. Report only checks actually performed, and distinguish source inspection from a working device build.
