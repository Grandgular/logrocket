import { InjectionToken } from '@angular/core';
import type { LogRocketAngularConfig } from './types';

export type LogRocketConfigFactory = () => LogRocketAngularConfig | Promise<LogRocketAngularConfig>;

export type LogRocketConfigSource = LogRocketAngularConfig | LogRocketConfigFactory;

export const LOGROCKET_CONFIG_SOURCE = new InjectionToken<LogRocketConfigSource>(
  'grandgular.logrocket-angular.config-source',
);
