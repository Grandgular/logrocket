import { ENVIRONMENT_INITIALIZER, EnvironmentProviders, inject, makeEnvironmentProviders } from '@angular/core';
import type { LogRocketConfigSource } from './logrocket-config.token';
import { LOGROCKET_CONFIG_SOURCE } from './logrocket-config.token';
import { LogRocketInitializer } from './logrocket-initializer';
import { LogRocketRuntimeState } from './logrocket-runtime.state';
import { LogRocketSdkAdapter } from './logrocket-sdk.adapter';
import { LogRocketService } from './logrocket.service';

/**
 * Registers LogRocket services and kicks off async config resolution + auto-init
 * (unless `initMode: 'manual'`).
 */
export function provideLogRocket(configOrFactory: LogRocketConfigSource): EnvironmentProviders {
  return makeEnvironmentProviders([
    LogRocketRuntimeState,
    LogRocketSdkAdapter,
    LogRocketService,
    LogRocketInitializer,
    { provide: LOGROCKET_CONFIG_SOURCE, useValue: configOrFactory },
    {
      provide: ENVIRONMENT_INITIALIZER,
      multi: true,
      useValue: () => {
        inject(LogRocketInitializer).kickoff();
      },
    },
  ]);
}
