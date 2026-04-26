# @grandgular/logrocket-angular

[![npm version](https://img.shields.io/npm/v/@grandgular/logrocket-angular.svg)](https://www.npmjs.com/package/@grandgular/logrocket-angular)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![CI](https://github.com/Grandgular/logrocket/actions/workflows/ci.yml/badge.svg)](https://github.com/Grandgular/logrocket/actions/workflows/ci.yml)

**Community-maintained companion** to the official [`logrocket`](https://www.npmjs.com/package/logrocket) Web SDK (not an official LogRocket product). Same integration idea as [`logrocket-react`](https://www.npmjs.com/package/logrocket-react): install the Web SDK, initialize recording, then use Angular helpers—`provideLogRocket` for standalone/DI wiring, `LogRocketService`, privacy directives, optional user-flow labels (`data-lr-name`), typed `init` options, sanitizers, and **`@grandgular/logrocket-angular/testing`** for no-op DI in unit tests. **SSR-safe:** the adapter does not load the SDK on the server.

**Full documentation** (recipes, consent/CMP, lazy routes, troubleshooting): [repository README](https://github.com/Grandgular/logrocket/blob/main/README.md).

## Install

```bash
npm add @grandgular/logrocket-angular logrocket
```

**Peer dependencies:** `@angular/core`, `@angular/common`, `rxjs`, `logrocket`.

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

Async config factory:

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

For manual init after consent, use `initMode: 'manual'` and call `inject(LogRocketService).init()` when ready—see the [full README](https://github.com/Grandgular/logrocket/blob/main/README.md).

## Compatibility

| | Intended range |
| --- | --- |
| **Angular** | `>=18 <22` (see `peerDependencies` in this package) |
| **logrocket (Web SDK)** | `^8` |
| **Node** (consumers / tooling) | `>=20` |

## Testing (`@grandgular/logrocket-angular/testing`)

```ts
import { TestBed } from '@angular/core/testing';
import { provideNoOpLogRocket } from '@grandgular/logrocket-angular/testing';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [provideNoOpLogRocket()],
  });
});
```

## Security & support

- **Security:** [SECURITY.md](https://github.com/Grandgular/logrocket/blob/main/SECURITY.md)
- **Issues:** [GitHub Issues](https://github.com/Grandgular/logrocket/issues)

## License

MIT
