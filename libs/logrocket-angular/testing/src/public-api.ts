import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { LogRocketService } from '@grandgular/logrocket-angular';
import { of } from 'rxjs';

/**
 * Returns a no-op {@link LogRocketService} stand-in for unit tests (no SDK load, all methods safe).
 */
export function createNoOpLogRocketService(): LogRocketService {
  const noop = (): void => {
    /* no-op test double */
  };
  return {
    sessionUrl$: of(null),
    sessionUrl: () => null,
    isEnabled: () => false,
    isInitialized: () => false,
    init: async () => {
      noop();
    },
    identify: noop,
    track: noop,
    getSessionUrl: () => of(null),
    startNewSession: noop,
    captureException: noop,
    captureMessage: noop,
    discardPendingOps: noop,
    sdkVersion: () => undefined,
    version: () => undefined,
    log: noop,
  } as unknown as LogRocketService;
}

/**
 * Provides a no-op {@link LogRocketService} for `TestBed` or test `ApplicationConfig`.
 */
export function provideNoOpLogRocket(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: LogRocketService, useFactory: () => createNoOpLogRocketService() },
  ]);
}
