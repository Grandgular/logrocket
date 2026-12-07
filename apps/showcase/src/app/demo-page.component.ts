import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LogRocketLabelDirective,
  LogRocketPrivateDirective,
  LogRocketPublicDirective,
  LogRocketService,
} from '@grandgular/logrocket-angular';

@Component({
  selector: 'app-demo-page',
  standalone: true,
  imports: [
    AsyncPipe,
    FormsModule,
    LogRocketLabelDirective,
    LogRocketPrivateDirective,
    LogRocketPublicDirective,
  ],
  template: `
    <section class="panel">
      <h2>@grandgular/logrocket-angular showcase</h2>
      <p class="hint">
        By default LogRocket is <strong>disabled</strong> so the SDK is not loaded. Append
        <code>?logrocket=1</code> to the URL to enable recording (use a valid LogRocket
        <code>appId</code> in <code>app.config.ts</code> for a real session). Use
        <code>?logrocket=1&amp;manual=1</code> for <code>initMode: 'manual'</code> — then press
        “Manual init”.
      </p>
      <ul class="state">
        <li>Library enabled (config): {{ lr.isEnabled() }}</li>
        <li>Initialized: {{ lr.isInitialized() }}</li>
        <li>Session URL (sync): {{ lr.sessionUrl() ?? '—' }}</li>
        <li>Session URL (stream): {{ (lr.sessionUrl$ | async) ?? '—' }}</li>
        <li>SDK version: {{ lr.sdkVersion() ?? '—' }}</li>
      </ul>
    </section>

    <section class="panel">
      <h3>Actions</h3>
      <div class="row">
        <button type="button" (click)="lr.init()">Manual init</button>
        <button type="button" (click)="lr.identify('showcase-user', { segment: 'demo' })">
          Identify
        </button>
        <button
          type="button"
          grandgularLogRocketLabel="ShowcaseTrack"
          (click)="lr.track('showcase_event', { source: 'showcase', n: 1 })"
        >
          Track
        </button>
        <button type="button" (click)="onSessionUrl()">Get session URL (once)</button>
      </div>
      <div class="row">
        <button type="button" (click)="lr.captureMessage('hello from showcase', { tags: { demo: true } })">
          captureMessage
        </button>
        <button type="button" (click)="lr.captureException(demoError, { extra: { from: 'showcase' } })">
          captureException
        </button>
        <button type="button" (click)="onStartNewSession()">startNewSession</button>
      </div>
      <p class="mono">Last getSessionUrl(): {{ lastGetSessionUrl() }}</p>
    </section>

    <section class="panel">
      <h3>Privacy directives</h3>
      <p>
        <label>
          Private field (masked in replay)
          <input grandgularLogRocketPrivate [(ngModel)]="secret" name="secret" />
        </label>
      </p>
      <p>
        <label>
          Public allowlist
          <input grandgularLogRocketPublic [(ngModel)]="visible" name="visible" />
        </label>
      </p>
      <p class="hint">
        <code>grandgularLogRocketPrivate</code> sets <code>data-private</code>;
        <code>grandgularLogRocketPublic</code> sets <code>data-public</code>
        (<a href="https://docs.logrocket.com/reference/dom">DOM privacy</a>).
        The Track button uses <code>grandgularLogRocketLabel</code> so clicks get
        <code>data-lr-name</code> for <code>setupLogRocketUserFlowLabels()</code> (see main README).
      </p>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        max-width: 52rem;
        margin: 0 auto;
        padding: 1rem 1.25rem 2rem;
        font-family:
          system-ui,
          -apple-system,
          Segoe UI,
          Roboto,
          sans-serif;
      }
      .panel {
        margin-bottom: 1.5rem;
        padding: 1rem 1.25rem;
        border: 1px solid #c8ccd0;
        border-radius: 8px;
        background: #fafbfc;
      }
      h2,
      h3 {
        margin-top: 0;
      }
      .hint {
        color: #444;
        font-size: 0.9rem;
        line-height: 1.45;
      }
      .state {
        font-size: 0.9rem;
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
      }
      button {
        cursor: pointer;
        padding: 0.35rem 0.65rem;
        border-radius: 6px;
        border: 1px solid #888;
        background: #fff;
      }
      button:hover {
        background: #f0f0f0;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        font-size: 0.9rem;
      }
      input {
        max-width: 24rem;
        padding: 0.35rem 0.5rem;
      }
      .mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.85rem;
        word-break: break-all;
      }
      code {
        font-size: 0.88em;
      }
    `,
  ],
})
export class DemoPageComponent {
  readonly lr = inject(LogRocketService);

  secret = 'card 4111-1111-1111-1111';
  visible = 'safe to show';

  readonly demoError = new Error('Showcase demo exception');

  readonly lastGetSessionUrl = signal<string>('—');

  onSessionUrl(): void {
    this.lr.getSessionUrl().subscribe((u) => this.lastGetSessionUrl.set(u ?? '(null)'));
  }

  onStartNewSession(): void {
    const ok = globalThis.confirm(
      'startNewSession() starts a fresh recording. Call identify() again after this. Continue?',
    );
    if (ok) {
      this.lr.startNewSession();
    }
  }
}
