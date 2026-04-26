import { bootstrapApplication } from '@angular/platform-browser';
import { setupLogRocketUserFlowLabels } from '@grandgular/logrocket-angular';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .then(() => {
    setupLogRocketUserFlowLabels();
  })
  .catch((err) => console.error(err));
