import { Injectable, signal } from '@angular/core';
import type { LogRocketAngularConfig } from './types';

@Injectable()
export class LogRocketRuntimeState {
  /** Consumer config: `enabled !== false` after resolve. */
  readonly libraryEnabled = signal(false);
  /** Session included by sampling and eligible to load the SDK. */
  readonly recording = signal(false);
  /** `LogRocket.init` has completed successfully. */
  readonly initialized = signal(false);
  /** Resolved after async/sync config factory runs. */
  readonly configReady = signal(false);
  readonly sessionUrl = signal<string | null>(null);
  readonly resolvedConfig = signal<LogRocketAngularConfig | null>(null);
}
