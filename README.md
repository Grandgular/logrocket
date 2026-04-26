# @grandgular/logrocket-angular

**Community-maintained companion** to the official [`logrocket`](https://www.npmjs.com/package/logrocket) npm package (not an official LogRocket product). It mirrors the same integration pattern as the optional [`logrocket-react`](https://www.npmjs.com/package/logrocket-react) add-on: install the Web SDK, call `LogRocket.init` (here via `provideLogRocket` / `LogRocketService.init`), then use Angular-specific helpers.

Angular library on top of the [LogRocket](https://logrocket.com/) Web SDK: standalone `provideLogRocket`, DI-friendly `LogRocketService`, browser-only lazy loading, typed `init` options, privacy helpers, and DOM directives for `data-private` / `data-public`.

## Install

```bash
npm add @grandgular/logrocket-angular logrocket
```

Peer dependencies: `@angular/core`, `@angular/common`, `rxjs`, and `logrocket`.

### Parity with `logrocket-react`

| `logrocket-react` | This library |
| --- | --- |
| `import LogRocket from 'logrocket';` then `LogRocket.init(...)` | Same SDK; init is wired through config + [`provideLogRocket`](libs/logrocket-angular/src/lib/provide-logrocket.ts) (auto) or [`LogRocketService.init()`](libs/logrocket-angular/src/lib/logrocket.service.ts) (manual) |
| `setupLogRocketReact()` after init (click / component names for session filters) | Optional [`setupLogRocketUserFlowLabels()`](libs/logrocket-angular/src/lib/logrocket-user-flow-labels.ts) plus [`LogRocketLabelDirective`](libs/logrocket-angular/src/lib/logrocket-label.directive.ts) (`data-lr-name` on elements). Behavior depends on LogRocket product support; treat as best-effort, not identical to React fiber names. |
| Build tooling for `displayName` | Use explicit labels on interactive elements (directive) or your own `data-lr-name` attributes |

## Compatibility

| | Supported range (intended) |
| --- | --- |
| **Angular** | `>=18 <22` (see `peerDependencies` in [libs/logrocket-angular/package.json](libs/logrocket-angular/package.json)) |
| **logrocket (Web SDK)** | `^8` (aligned with [Initialize SDK](https://docs.logrocket.com/reference/init); use `initOptions.rawOptions` if a new SDK key is not yet in our types) |
| **Node (library consumers / tooling)** | `>=20` |

When LogRocket ships a new major SDK, bump the peer range after smoke-testing `init` / `identify` / `track` against their [reference docs](https://docs.logrocket.com/reference/init).

## Quickstart

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideLogRocket } from '@grandgular/logrocket-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideLogRocket({
      appId: 'your/app-id',
      enabled: !['localhost'].includes(location.hostname),
      privacy: { preset: 'balanced' },
      initOptions: {
        release: '1.2.3',
        shouldCaptureIP: false,
      },
    }),
  ],
};
```

Async / remote config:

```ts
provideLogRocket(async () => {
  const cfg = await fetch('/api/logrocket-config').then((r) => r.json());
  return {
    appId: cfg.appId,
    enabled: cfg.enabled,
    initOptions: { release: cfg.release },
  };
});
```

Manual init (`initMode: 'manual'`): call `inject(LogRocketService).init()` when ready.

## Recipes

### Consent / CMP before recording

Use [`initMode: 'manual'`](libs/logrocket-angular/src/lib/types.ts) in config, omit or delay enabling until the user accepts analytics, then call `inject(LogRocketService).init()` from your consent callback. Until `init()` runs, the SDK is not loaded on the client.

### `release` and environments

Pass the same `release` string you use with the [LogRocket CLI](https://docs.logrocket.com/docs/stacktraces) for source maps (`initOptions.release` or top-level `release` in config; merged options document which wins).

### Lazy-loaded routes / feature areas

`provideLogRocket` is an `EnvironmentProviders` helper: register it once in `ApplicationConfig` (e.g. `app.config.ts`). Do not re-provide the full LogRocket stack in lazy routes unless you intentionally isolate testing; child injectors can use [`provideNoOpLogRocket`](libs/logrocket-angular/testing/src/public-api.ts) from `@grandgular/logrocket-angular/testing` in unit tests.

### `APP_INITIALIZER` vs `ENVIRONMENT_INITIALIZER`

This library uses `ENVIRONMENT_INITIALIZER` to kick off async config resolution without blocking `APP_INITIALIZER` ([`LogRocketInitializer.kickoff`](libs/logrocket-angular/src/lib/logrocket-initializer.ts)). Prefer that over duplicating init logic in `APP_INITIALIZER`.

### Unit tests without the real SDK

```ts
import { TestBed } from '@angular/core/testing';
import { LogRocketService } from '@grandgular/logrocket-angular';
import { provideNoOpLogRocket } from '@grandgular/logrocket-angular/testing';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [provideNoOpLogRocket()],
  });
});
```

### User-flow-style labels (optional)

After `LogRocket.init` has run (auto or manual), call `setupLogRocketUserFlowLabels()` once in browser code (e.g. after bootstrap). Mark interactive elements with `grandgularLogRocketLabel` or `data-lr-name`. See [logrocket-user-flow-labels.ts](libs/logrocket-angular/src/lib/logrocket-user-flow-labels.ts).

## Workspace scripts

| Script | Description |
|--------|-------------|
| `npm run build:lib` | Build `@grandgular/logrocket-angular` → `dist/libs/logrocket-angular` |
| `npm run test:lib` | Library unit tests (Jest) |
| `npm run lint:lib` | ESLint for the library |
| `npm run pack:lib` | `npm pack --dry-run` inside `dist/libs/logrocket-angular` (run `build:lib` first) |
| `npm run publish:lib` | `npm publish` from `dist/libs/logrocket-angular` |
| `npm run build:showcase` | Build the demo app (`apps/showcase`) |
| `npm run serve:showcase` | Serve the demo app locally |

Path alias in this repo: `@grandgular/logrocket-angular` → `libs/logrocket-angular/src/index.ts` (`tsconfig.base.json`).

## API overview

- **`provideLogRocket(config | () => config | Promise<config>)`** — registers runtime state, adapter, service, and initializer (`ENVIRONMENT_INITIALIZER`).
- **`LogRocketService`** — `init()`, `identify`, `track`, `getSessionUrl()` (Observable), `sessionUrl` / `sessionUrl$`, `startNewSession`, `captureException`, `captureMessage`, `log`, `version` / `sdkVersion`, `isEnabled`, `isInitialized`.
- **Privacy directives** — `grandgularLogRocketPrivate`, `grandgularLogRocketPublic` (see [DOM](https://docs.logrocket.com/reference/dom)).
- **User flow labels (optional)** — `setupLogRocketUserFlowLabels()`, `LogRocketLabelDirective`.
- **Testing** — `provideNoOpLogRocket`, `createNoOpLogRocketService` from `@grandgular/logrocket-angular/testing`.
- **Presets / sanitizers** — `strictPrivacyPreset`, `balancedPrivacyPreset`, `noDomReplayPreset`, URL/body/header helpers (see package exports).

### Init options vs Web SDK

Typed fields mirror the LogRocket reference (e.g. `release`, `rootHostname`, `shouldDebugLog`, `console`, `dom`, `network`, `browser`, iframe/cookie-related flags). Use `rawOptions` for SDK keys not yet modeled. **`initOptions.release` wins over top-level `release`** when both are set.

DOM sanitization (replay, `data-private`, input/text sanitizers) and network sanitization (request/response sanitizers) are **independent** — configure both for strict products.

## SSR

The adapter does not import the SDK on the server. With `PLATFORM_ID` other than browser, service methods are safe no-ops (no `window` access in consumer code paths).

## Showcase

`apps/showcase` is a manual QA app (not for production). By default LogRocket is **off**; add `?logrocket=1` to enable, and `&manual=1` for manual init. Replace the placeholder `appId` in `apps/showcase/src/app/app.config.ts` for real sessions.

## Source maps & release

Stack traces in LogRocket align with the **`release`** string you pass into `init` and the artifacts you upload. Use the LogRocket CLI so release matches everywhere:

- Same `release` in `LogRocket.init(..., { release })`, `logrocket release <release>`, and `logrocket upload ... --release=<release>`.

See [JavaScript stack traces](https://docs.logrocket.com/docs/stacktraces).

## Iframes

If you use `mergeIframes`, enable it consistently in parent and child. Cross-domain setups need `parentDomain` / `childDomains` as per [LogRocket iframe docs](https://docs.logrocket.com/reference/mergeiframes).

## Troubleshooting

- **Nx: daemon or plugin workers** — If `nx run …` fails with “Nx Daemon was not able to compute the project graph” or “Failed to start plugin worker”, run `npx nx reset` and retry. In restricted environments (some sandboxes/CI), Nx may need permission to spawn child processes; on a normal dev machine `npm run test:lib` should work once the graph loads.
- **CommonJS warning** — `logrocket` may be CJS; the Angular CLI can warn during build. If needed, add `logrocket` to `allowedCommonJsDependencies` in the consumer `angular.json` / build config.
- **No sessions when testing** — check `enabled`, sampling (`sessionSampleRatePercent`), and that `appId` is valid.
- **Codecov in CI** — optional; the workflow uploads coverage when `CODECOV_TOKEN` is available (step does not fail the job by default).

## Community / LogRocket visibility

This package is **not** an official LogRocket product. For a possible docs or integrations listing, contact LogRocket DevRel or support with a short summary: community-maintained Angular companion, official `logrocket` peer only, SSR-safe, typed `init`, link to this repo and npm.

Security reporting: see [SECURITY.md](SECURITY.md).

## References

- [Introduction](https://docs.logrocket.com/docs/introduction)
- [Initialize SDK](https://docs.logrocket.com/reference/init)
- [Identify](https://docs.logrocket.com/reference/identify)
- [Privacy](https://docs.logrocket.com/docs/privacy)
- [Session URL](https://docs.logrocket.com/reference/get-session-url)
- [Track](https://docs.logrocket.com/reference/track)
- [Capture exception](https://docs.logrocket.com/reference/capture-exception)

## License

MIT
