import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { LogRocketRuntimeState } from './logrocket-runtime.state';
import { LogRocketSdkAdapter } from './logrocket-sdk.adapter';
import { LogRocketService } from './logrocket.service';

function adapterMock(): jest.Mocked<
  Pick<
    LogRocketSdkAdapter,
    | 'init'
    | 'isInitialized'
    | 'identify'
    | 'track'
    | 'getSessionURL'
    | 'getSyncSessionURL'
    | 'startNewSession'
    | 'captureException'
    | 'captureMessage'
    | 'log'
    | 'getSdkVersion'
  >
> {
  return {
    init: jest.fn().mockResolvedValue(undefined),
    isInitialized: jest.fn().mockReturnValue(true),
    identify: jest.fn(),
    track: jest.fn(),
    getSessionURL: jest.fn((cb: (u: string) => void) => {
      cb('https://sessions.example/r1');
    }),
    getSyncSessionURL: jest.fn().mockReturnValue(null),
    startNewSession: jest.fn(),
    captureException: jest.fn(),
    captureMessage: jest.fn(),
    log: jest.fn(),
    getSdkVersion: jest.fn().mockReturnValue('8.0.0'),
  };
}

describe('LogRocketService', () => {
  let runtime: LogRocketRuntimeState;
  let mock: ReturnType<typeof adapterMock>;

  function setupBrowser(): void {
    mock = adapterMock();
    TestBed.configureTestingModule({
      providers: [
        LogRocketRuntimeState,
        LogRocketService,
        { provide: LogRocketSdkAdapter, useValue: mock },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
    runtime = TestBed.inject(LogRocketRuntimeState);
    runtime.resolvedConfig.set({ appId: 't', enabled: true });
    runtime.libraryEnabled.set(true);
    runtime.recording.set(true);
    runtime.configReady.set(true);
    runtime.initialized.set(true);
  }

  it('is a no-op on the server for identify and track', () => {
    mock = adapterMock();
    TestBed.configureTestingModule({
      providers: [
        LogRocketRuntimeState,
        LogRocketService,
        { provide: LogRocketSdkAdapter, useValue: mock },
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });
    runtime = TestBed.inject(LogRocketRuntimeState);
    runtime.configReady.set(true);
    runtime.libraryEnabled.set(true);
    runtime.recording.set(true);
    runtime.initialized.set(true);
    const svc = TestBed.inject(LogRocketService);
    svc.identify(1, { plan: 'pro' });
    svc.track('evt', { x: 1 });
    expect(mock.identify).not.toHaveBeenCalled();
    expect(mock.track).not.toHaveBeenCalled();
  });

  it('normalizes identify uid to string', () => {
    setupBrowser();
    const svc = TestBed.inject(LogRocketService);
    svc.identify(42);
    expect(mock.identify).toHaveBeenCalledWith('42', undefined);
  });

  it('getSessionUrl emits callback result when adapter is initialized', async () => {
    setupBrowser();
    const svc = TestBed.inject(LogRocketService);
    const url = await firstValueFrom(svc.getSessionUrl());
    expect(url).toBe('https://sessions.example/r1');
  });

  it('forwards captureException and captureMessage when canSend', () => {
    setupBrowser();
    const svc = TestBed.inject(LogRocketService);
    const err = new Error('x');
    svc.captureException(err, { tags: { a: '1' } });
    svc.captureMessage('hello', { extra: { b: true } });
    expect(mock.captureException).toHaveBeenCalledWith(err, { tags: { a: '1' } });
    expect(mock.captureMessage).toHaveBeenCalledWith('hello', { extra: { b: true } });
  });

  it('startNewSession delegates to adapter', () => {
    setupBrowser();
    const svc = TestBed.inject(LogRocketService);
    svc.startNewSession();
    expect(mock.startNewSession).toHaveBeenCalled();
  });

  it('sdkVersion proxies adapter', () => {
    setupBrowser();
    const svc = TestBed.inject(LogRocketService);
    expect(svc.sdkVersion()).toBe('8.0.0');
    expect(svc.sdkVersion()).toBe('8.0.0');
  });

  it('queues identify until initialized then flushes via effect', async () => {
    mock = adapterMock();
    mock.isInitialized.mockReturnValue(false);
    TestBed.configureTestingModule({
      providers: [
        LogRocketRuntimeState,
        LogRocketService,
        { provide: LogRocketSdkAdapter, useValue: mock },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
    runtime = TestBed.inject(LogRocketRuntimeState);
    runtime.resolvedConfig.set({ appId: 't', enabled: true });
    runtime.libraryEnabled.set(true);
    runtime.recording.set(true);
    runtime.configReady.set(true);
    runtime.initialized.set(false);
    TestBed.inject(LogRocketService);
    const svc = TestBed.inject(LogRocketService);
    svc.identify('u1');
    expect(mock.identify).not.toHaveBeenCalled();
    mock.isInitialized.mockReturnValue(true);
    runtime.initialized.set(true);
    TestBed.tick();
    expect(mock.identify).toHaveBeenCalledWith('u1', undefined);
  });

  it('queues captureException/captureMessage/log until config and SDK are ready', () => {
    setupBrowser();
    runtime.configReady.set(false);
    runtime.initialized.set(false);
    mock.isInitialized.mockReturnValue(false);
    const svc = TestBed.inject(LogRocketService);
    const err = new Error('early');
    svc.captureException(err);
    svc.captureMessage('early msg');
    svc.log('hi', 1);
    expect(mock.captureException).not.toHaveBeenCalled();
    mock.isInitialized.mockReturnValue(true);
    runtime.configReady.set(true);
    runtime.initialized.set(true);
    TestBed.tick();
    expect(mock.captureException).toHaveBeenCalledWith(err, undefined);
    expect(mock.captureMessage).toHaveBeenCalledWith('early msg', undefined);
    expect(mock.log).toHaveBeenCalledWith('hi', 1);
  });

  it('drops queued ops when manual init fails', async () => {
    setupBrowser();
    runtime.initialized.set(false);
    mock.isInitialized.mockReturnValue(false);
    mock.init.mockRejectedValue(new Error('load failed'));
    const svc = TestBed.inject(LogRocketService);
    svc.track('x');
    await expect(svc.init()).rejects.toThrow('load failed');
    mock.init.mockResolvedValue(undefined);
    mock.isInitialized.mockReturnValue(true);
    runtime.initialized.set(true);
    TestBed.tick();
    expect(mock.track).not.toHaveBeenCalled();
  });
});
