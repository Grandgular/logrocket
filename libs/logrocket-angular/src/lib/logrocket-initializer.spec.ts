import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideLogRocket } from './provide-logrocket';
import { LogRocketInitializer } from './logrocket-initializer';
import { LogRocketSdkAdapter } from './logrocket-sdk.adapter';
import { LogRocketService } from './logrocket.service';
import { LogRocketRuntimeState } from './logrocket-runtime.state';

describe('LogRocketInitializer', () => {
  beforeEach(() => {
    jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  async function flushInit(): Promise<void> {
    TestBed.inject(LogRocketService);
    await Promise.resolve();
    await Promise.resolve();
  }

  it('skips adapter.init when enabled is false', async () => {
    const init = jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket({
          appId: 'test/app',
          enabled: false,
        }),
      ],
    });
    await flushInit();
    expect(init).not.toHaveBeenCalled();
    const runtime = TestBed.inject(LogRocketRuntimeState);
    expect(runtime.libraryEnabled()).toBe(false);
    expect(runtime.configReady()).toBe(true);
  });

  it('calls adapter.init in auto mode when enabled and sampling allows', async () => {
    const init = jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket({
          appId: 'test/app',
          enabled: true,
          initMode: 'auto',
          sampling: { sessionSampleRatePercent: 100 },
        }),
      ],
    });
    await flushInit();
    expect(init).toHaveBeenCalledTimes(1);
    expect(init.mock.calls[0][0]).toBe('test/app');
    expect(TestBed.inject(LogRocketRuntimeState).initialized()).toBe(true);
  });

  it('does not auto-init when initMode is manual', async () => {
    const init = jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket({
          appId: 'test/app',
          enabled: true,
          initMode: 'manual',
        }),
      ],
    });
    await flushInit();
    expect(init).not.toHaveBeenCalled();
    expect(TestBed.inject(LogRocketRuntimeState).initialized()).toBe(false);
  });

  it('supports async config factory', async () => {
    const init = jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket(async () => {
          await Promise.resolve();
          return { appId: 'async/app', enabled: true };
        }),
      ],
    });
    await flushInit();
    expect(init).toHaveBeenCalledWith('async/app', expect.any(Object));
  });

  it('does not resolve config or initialize on the server', async () => {
    const init = jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
    const configFactory = jest.fn(() => ({ appId: 'server/app', enabled: true }));
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket(configFactory),
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });

    await flushInit();

    const runtime = TestBed.inject(LogRocketRuntimeState);
    expect(configFactory).not.toHaveBeenCalled();
    expect(init).not.toHaveBeenCalled();
    expect(runtime.configReady()).toBe(true);
    expect(runtime.resolvedConfig()).toBeNull();
  });

  it('kickoff is idempotent', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket({
          appId: 'test/app',
          enabled: true,
        }),
      ],
    });
    const i = TestBed.inject(LogRocketInitializer);
    const init = jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
    i.kickoff();
    i.kickoff();
    await flushInit();
    expect(init).toHaveBeenCalledTimes(1);
  });
});
