import { Injectable, Injector, PLATFORM_ID, effect, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable, defer, of } from 'rxjs';
import { isLogRocketBrowser } from './browser-env';
import { buildLogRocketSdkInitOptions } from './logrocket-merge-init-options';
import { LogRocketRuntimeState } from './logrocket-runtime.state';
import { LogRocketSdkAdapter } from './logrocket-sdk.adapter';
import type { LogRocketErrorMetadata, LogRocketTrackProperties, LogRocketUserTraits } from './types';

const MAX_PENDING_OPS = 50;

type PendingOp =
  | { kind: 'identify'; uid: string; traits?: LogRocketUserTraits }
  | { kind: 'track'; name: string; props?: LogRocketTrackProperties };

@Injectable()
export class LogRocketService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly injector = inject(Injector);
  private readonly runtime = inject(LogRocketRuntimeState);
  private readonly adapter = inject(LogRocketSdkAdapter);

  /** Emits session URL updates from the SDK callback. */
  readonly sessionUrl$ = toObservable(this.runtime.sessionUrl, { injector: this.injector });

  private pending: PendingOp[] = [];

  constructor() {
    effect(() => {
      if (this.runtime.initialized()) {
        this.flushPending();
      }
    });
  }

  /** Synchronous session URL from the SDK when available (may be null before load). */
  sessionUrl(): string | null {
    return this.adapter.getSyncSessionURL() ?? this.runtime.sessionUrl();
  }

  isEnabled(): boolean {
    return this.runtime.libraryEnabled();
  }

  isInitialized(): boolean {
    return this.runtime.initialized();
  }

  /**
   * Manual init when `initMode: 'manual'` or when auto-init was skipped (e.g. late config).
   */
  async init(): Promise<void> {
    if (!isLogRocketBrowser(this.platformId)) {
      return;
    }
    const config = this.runtime.resolvedConfig();
    if (!config || config.enabled === false || !this.runtime.recording()) {
      return;
    }
    if (this.adapter.isInitialized()) {
      this.flushPending();
      return;
    }
    await this.adapter.init(config.appId, buildLogRocketSdkInitOptions(config));
    this.runtime.initialized.set(true);
    this.flushPending();
  }

  identify(userId: string | number, traits?: LogRocketUserTraits): void {
    if (!isLogRocketBrowser(this.platformId)) {
      return;
    }
    const uid = String(userId);
    if (!this.runtime.configReady()) {
      this.enqueue({ kind: 'identify', uid, traits });
      return;
    }
    if (!this.runtime.libraryEnabled() || !this.runtime.recording()) {
      return;
    }
    if (this.adapter.isInitialized()) {
      this.adapter.identify(uid, traits);
      return;
    }
    this.enqueue({ kind: 'identify', uid, traits });
  }

  track(eventName: string, properties?: LogRocketTrackProperties): void {
    if (!isLogRocketBrowser(this.platformId)) {
      return;
    }
    if (!this.runtime.configReady()) {
      this.enqueue({ kind: 'track', name: eventName, props: properties });
      return;
    }
    if (!this.runtime.libraryEnabled() || !this.runtime.recording()) {
      return;
    }
    if (this.adapter.isInitialized()) {
      this.adapter.track(eventName, properties);
      return;
    }
    this.enqueue({ kind: 'track', name: eventName, props: properties });
  }

  getSessionUrl(): Observable<string | null> {
    return defer(() => {
      if (!isLogRocketBrowser(this.platformId) || !this.adapter.isInitialized()) {
        return of(this.sessionUrl());
      }
      return new Observable<string | null>((subscriber) => {
        this.adapter.getSessionURL((url) => {
          subscriber.next(url);
          subscriber.complete();
        });
      });
    });
  }

  startNewSession(): void {
    if (!this.canSend()) {
      return;
    }
    this.adapter.startNewSession();
  }

  captureException(error: Error, metadata?: LogRocketErrorMetadata): void {
    if (!this.canSend()) {
      return;
    }
    this.adapter.captureException(error, metadata);
  }

  captureMessage(message: string, metadata?: LogRocketErrorMetadata): void {
    if (!this.canSend()) {
      return;
    }
    this.adapter.captureMessage(message, metadata);
  }

  /** Drops queued identify/track ops (e.g. session excluded by sampling). */
  discardPendingOps(): void {
    this.pending = [];
  }

  sdkVersion(): string | undefined {
    return this.adapter.getSdkVersion();
  }

  /** Same as {@link LogRocketService.sdkVersion}. */
  version(): string | undefined {
    return this.sdkVersion();
  }

  /** Thin wrapper over `LogRocket.log` when the loaded SDK exposes it. */
  log(message: unknown, ...args: unknown[]): void {
    if (!this.canSend()) {
      return;
    }
    this.adapter.log(message, ...args);
  }

  private canSend(): boolean {
    return (
      isLogRocketBrowser(this.platformId) &&
      this.runtime.libraryEnabled() &&
      this.runtime.recording() &&
      this.adapter.isInitialized()
    );
  }

  private enqueue(op: PendingOp): void {
    if (this.pending.length >= MAX_PENDING_OPS) {
      this.pending.shift();
    }
    this.pending.push(op);
  }

  private flushPending(): void {
    if (!this.adapter.isInitialized()) {
      return;
    }
    const ops = this.pending;
    this.pending = [];
    for (const op of ops) {
      if (op.kind === 'identify') {
        this.adapter.identify(op.uid, op.traits);
      } else {
        this.adapter.track(op.name, op.props);
      }
    }
  }
}
