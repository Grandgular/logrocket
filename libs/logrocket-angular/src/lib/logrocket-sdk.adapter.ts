import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isLogRocketBrowser } from './browser-env';
import { LogRocketRuntimeState } from './logrocket-runtime.state';
import type { LogRocketInitOptions } from './logrocket-init-options';

/** Narrow surface used by the adapter; loaded via dynamic `import('logrocket')`. */
interface LogRocketSdk {
  init(appId: string, options?: unknown): void;
  identify(uid: string, traits?: Record<string, string | number | boolean>): void;
  track(eventName: string, eventProperties?: Record<string, unknown>): void;
  getSessionURL(callback: (sessionURL: string) => void): void;
  startNewSession(): void;
  captureException(exception: Error, options?: unknown): void;
  captureMessage(message: string, options?: unknown): void;
  log(...args: unknown[]): void;
  version: string | undefined;
  sessionURL: string | null;
}

@Injectable()
export class LogRocketSdkAdapter {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly runtime = inject(LogRocketRuntimeState);

  private sdk: LogRocketSdk | null = null;
  private initCompleted = false;
  private loadPromise: Promise<LogRocketSdk> | null = null;
  private initPromise: Promise<void> | null = null;

  isBrowser(): boolean {
    return isLogRocketBrowser(this.platformId);
  }

  isInitialized(): boolean {
    return this.initCompleted;
  }

  private async ensureLoaded(): Promise<LogRocketSdk | null> {
    if (!isLogRocketBrowser(this.platformId)) {
      return null;
    }
    if (this.sdk) {
      return this.sdk;
    }
    if (!this.loadPromise) {
      this.loadPromise = import('logrocket').then((m) => {
        const mod = m as { default?: LogRocketSdk };
        if (mod.default) {
          return mod.default;
        }
        return m as unknown as LogRocketSdk;
      });
      // Allow a retry if the chunk fails to load (offline, ad blocker, etc.).
      this.loadPromise.catch(() => {
        this.loadPromise = null;
      });
    }
    this.sdk = await this.loadPromise;
    return this.sdk;
  }

  /**
   * Idempotent: subsequent calls are no-ops after the first successful init.
   */
  async init(appId: string, options?: LogRocketInitOptions & Record<string, unknown>): Promise<void> {
    if (!isLogRocketBrowser(this.platformId) || this.initCompleted) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }
    this.initPromise = this.initOnce(appId, options).finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async initOnce(
    appId: string,
    options?: LogRocketInitOptions & Record<string, unknown>,
  ): Promise<void> {
    const LogRocket = await this.ensureLoaded();
    if (!LogRocket || this.initCompleted) {
      return;
    }
    LogRocket.init(appId, options);
    this.initCompleted = true;
    this.bindSessionUrl(LogRocket);
    const sync = LogRocket.sessionURL;
    if (sync != null) {
      this.runtime.sessionUrl.set(sync);
    }
  }

  private bindSessionUrl(LogRocket: LogRocketSdk): void {
    try {
      LogRocket.getSessionURL((url) => {
        this.runtime.sessionUrl.set(url);
      });
    } catch {
      /* SDK not ready — ignore */
    }
  }

  identify(uid: string, traits?: Record<string, string | number | boolean>): void {
    this.sdk?.identify(uid, traits);
  }

  track(eventName: string, eventProperties?: Record<string, unknown>): void {
    this.sdk?.track(eventName, eventProperties);
  }

  getSessionURL(callback: (sessionURL: string) => void): void {
    if (!this.sdk) {
      return;
    }
    this.sdk.getSessionURL(callback);
  }

  getSyncSessionURL(): string | null {
    return this.sdk?.sessionURL ?? null;
  }

  startNewSession(): void {
    if (!this.sdk) {
      return;
    }
    this.sdk.startNewSession();
    this.bindSessionUrl(this.sdk);
  }

  captureException(exception: Error, options?: { tags?: Record<string, string | number | boolean>; extra?: Record<string, string | number | boolean> }): void {
    this.sdk?.captureException(exception, options);
  }

  captureMessage(message: string, options?: { tags?: Record<string, string | number | boolean>; extra?: Record<string, string | number | boolean> }): void {
    this.sdk?.captureMessage(message, options);
  }

  log(...args: unknown[]): void {
    const fn = this.sdk?.log;
    if (typeof fn === 'function') {
      fn.apply(this.sdk, args);
    }
  }

  getSdkVersion(): string | undefined {
    return this.sdk?.version;
  }
}
