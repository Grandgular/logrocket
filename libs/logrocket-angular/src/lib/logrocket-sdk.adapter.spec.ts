import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import LogRocket from 'logrocket';
import { LogRocketRuntimeState } from './logrocket-runtime.state';
import { LogRocketSdkAdapter } from './logrocket-sdk.adapter';

jest.mock('logrocket', () => ({
  __esModule: true,
  default: {
    init: jest.fn(),
    identify: jest.fn(),
    track: jest.fn(),
    getSessionURL: jest.fn(),
    startNewSession: jest.fn(),
    captureException: jest.fn(),
    captureMessage: jest.fn(),
    log: jest.fn(),
    version: '8.0.0',
    sessionURL: null,
  },
}));

const sdk = LogRocket as unknown as {
  init: jest.Mock;
  identify: jest.Mock;
  getSessionURL: jest.Mock;
  sessionURL: string | null;
};

describe('LogRocketSdkAdapter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sdk.sessionURL = null;
    sdk.getSessionURL.mockImplementation((callback: (url: string) => void) => {
      callback('https://sessions.example/current');
    });
  });

  function setup(platformId: 'browser' | 'server' = 'browser'): LogRocketSdkAdapter {
    TestBed.configureTestingModule({
      providers: [
        LogRocketRuntimeState,
        LogRocketSdkAdapter,
        { provide: PLATFORM_ID, useValue: platformId },
      ],
    });
    return TestBed.inject(LogRocketSdkAdapter);
  }

  it('does not load or initialize the SDK on the server', async () => {
    const adapter = setup('server');

    await adapter.init('test/app');

    expect(sdk.init).not.toHaveBeenCalled();
    expect(adapter.isInitialized()).toBe(false);
  });

  it('initializes once for concurrent calls', async () => {
    const adapter = setup();

    await Promise.all([
      adapter.init('test/app', { release: '1' }),
      adapter.init('test/app', { release: '1' }),
    ]);

    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.init).toHaveBeenCalledWith('test/app', { release: '1' });
    expect(adapter.isInitialized()).toBe(true);
  });

  it('binds and stores the session URL after init', async () => {
    const adapter = setup();
    const runtime = TestBed.inject(LogRocketRuntimeState);

    await adapter.init('test/app');

    expect(sdk.getSessionURL).toHaveBeenCalled();
    expect(runtime.sessionUrl()).toBe('https://sessions.example/current');
  });

  it('uses synchronous sessionURL when available', async () => {
    sdk.sessionURL = 'https://sessions.example/sync';
    const adapter = setup();

    await adapter.init('test/app');

    expect(adapter.getSyncSessionURL()).toBe('https://sessions.example/sync');
  });

  it('forwards identify after initialization', async () => {
    const adapter = setup();

    await adapter.init('test/app');
    adapter.identify('42', { plan: 'pro' });

    expect(sdk.identify).toHaveBeenCalledWith('42', { plan: 'pro' });
  });
});
