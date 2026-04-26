import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideLogRocket, type LogRocketAngularConfig } from '@grandgular/logrocket-angular';
import { appRoutes } from './app.routes';

function readShowcaseLogRocketConfig(): LogRocketAngularConfig {
  if (typeof window === 'undefined') {
    return { appId: 'showcase/ssr', enabled: false };
  }
  const params = new URLSearchParams(window.location.search);
  const live = params.get('logrocket') === '1';
  const manual = params.get('manual') === '1';
  return {
    appId: 'demo/replace-with-your-app-id',
    enabled: live,
    initMode: manual ? 'manual' : 'auto',
    privacy: { preset: 'balanced' },
    initOptions: {
      release: 'showcase-local',
      shouldDebugLog: false,
    },
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    provideLogRocket(() => Promise.resolve(readShowcaseLogRocketConfig())),
  ],
};
