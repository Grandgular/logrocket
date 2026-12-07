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
  | { kind: 'track'; name: string; props?: LogRocketTrackProperties }
  | { kind: 'exception'; error: Error; metadata?: LogRocketErrorMetadata }
  | { kind: 'message'; message: string; metadata?: LogRocketErrorMetadata }
  | { kind: 'log'; message: unknown; args: unknown[] };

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
    try {
      await this.adapter.init(config.appId, buildLogRocketSdkInitOptions(config));
    } catch (err) {
      this.discardPendingOps();
      throw err;
    }
    this.runtime.initialized.set(true);
    this.flushPending();
  }

  identify(userId: string | number, traits?: LogRocketUserTraits): void {
    this.dispatch({ kind: 'identify', uid: String(userId), traits });
  }

  track(eventName: string, properties?: LogRocketTrackProperties): void {
    this.dispatch({ kind: 'track', name: eventName, props: properties });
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
    this.dispatch({ kind: 'exception', error, metadata });
  }

  captureMessage(message: string, metadata?: LogRocketErrorMetadata): void {
    this.dispatch({ kind: 'message', message, metadata });
  }

  /** Drops queued identify/track ops (e.g. session excluded by sampling). */
  discardPendingOps(): void {
    this.pending = [];
  }

  sdkVersion(): string | undefined {
    return this.adapter.getSdkVersion();
  }

  /** Thin wrapper over `LogRocket.log` when the loaded SDK exposes it. */
  log(message: unknown, ...args: unknown[]): void {
    this.dispatch({ kind: 'log', message, args });
  }

  private canSend(): boolean {
    return (
      isLogRocketBrowser(this.platformId) &&
      this.runtime.libraryEnabled() &&
      this.runtime.recording() &&
      this.adapter.isInitialized()
    );
  }

  /** Sends now when the SDK is ready, queues while config/SDK are pending, drops when disabled. */
  private dispatch(op: PendingOp): void {
    if (!isLogRocketBrowser(this.platformId)) {
      return;
    }
    if (this.runtime.configReady() && (!this.runtime.libraryEnabled() || !this.runtime.recording())) {
      return;
    }
    if (this.runtime.configReady() && this.adapter.isInitialized()) {
      this.apply(op);
      return;
    }
    this.enqueue(op);
  }

  private apply(op: PendingOp): void {
    switch (op.kind) {
      case 'identify':
        this.adapter.identify(op.uid, op.traits);
        break;
      case 'track':
        this.adapter.track(op.name, op.props);
        break;
      case 'exception':
        this.adapter.captureException(op.error, op.metadata);
        break;
      case 'message':
        this.adapter.captureMessage(op.message, op.metadata);
        break;
      case 'log':
        this.adapter.log(op.message, ...op.args);
        break;
    }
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
      this.apply(op);
    }
  }
}
