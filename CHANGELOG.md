# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.1] - 2026-12-07

### Changed

- Version bump only. The `1.0.0` git tag and GitHub Release exist, but `1.0.0` was never published to npm; `1.0.1` is the first npm release containing the changes listed under 1.0.0 below.

## [1.0.0] - 2026-12-07

### Changed

- **Breaking:** removed `LogRocketService.version()`; use `sdkVersion()` instead. `createNoOpLogRocketService()` no longer exposes `version`.
- Session sampling with `strategy: 'stable-key'` now uses 32-bit FNV-1a for bucketing, so the same key may land in a different bucket than in 0.1.0.
- Dev-mode detection in the initializer uses Angular's `isDevMode()`.

### Fixed

- A failed dynamic `import('logrocket')` is no longer cached; a later `init()` retries the load.
- A failed manual `LogRocketService.init()` discards queued operations before rethrowing.
- `captureException`, `captureMessage` and `log` called before config or SDK are ready are now queued and flushed after init instead of being dropped.

## [0.1.0] - 2026-04-27

### Added

- Nx workspace and publishable Angular package `@grandgular/logrocket-angular` (skeleton, build, test, lint, pack scripts).
- Documentation: community companion positioning, parity table with `logrocket-react`, compatibility matrix, recipes (consent/CMP, release, lazy routes, `ENVIRONMENT_INITIALIZER`, testing).
- `setupLogRocketUserFlowLabels()` and `LogRocketLabelDirective` for optional `data-lr-name` / `__lrName` click annotation (best-effort, similar pattern to `logrocket-react`).
- Secondary entry `@grandgular/logrocket-angular/testing` with `createNoOpLogRocketService()` and `provideNoOpLogRocket()` for unit tests.
- Showcase: `setupLogRocketUserFlowLabels()` after bootstrap; labeled Track button.
- `SECURITY.md` and CI step to assert `logrocket` peer dependency in the built `package.json`.

### Changed

- Root and library README: clarify unofficial / community-maintained status; document `rxjs` peer.
- Library `package.json` description and keywords expanded for npm discovery; publishable README with quickstart and badges; root `CHANGELOG.md` copied into the npm artifact after build (`build:lib` script).

[Unreleased]: https://github.com/Grandgular/logrocket/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/Grandgular/logrocket/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/Grandgular/logrocket/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/Grandgular/logrocket/releases/tag/v0.1.0
