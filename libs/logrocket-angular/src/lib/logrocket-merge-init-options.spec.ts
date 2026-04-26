import { buildLogRocketSdkInitOptions } from './logrocket-merge-init-options';

describe('buildLogRocketSdkInitOptions', () => {
  it('merges top-level release when initOptions.release is absent', () => {
    const o = buildLogRocketSdkInitOptions({
      appId: 'a',
      release: '1.0.0',
    });
    expect(o.release).toBe('1.0.0');
  });

  it('prefers initOptions.release over top-level release', () => {
    const o = buildLogRocketSdkInitOptions({
      appId: 'a',
      release: 'from-root',
      initOptions: { release: 'from-init' },
    });
    expect(o.release).toBe('from-init');
  });

  it('applies rawOptions last', () => {
    const o = buildLogRocketSdkInitOptions({
      appId: 'a',
      initOptions: { shouldDebugLog: false },
      rawOptions: { shouldDebugLog: true, customFlag: 1 },
    });
    expect(o.shouldDebugLog).toBe(true);
    expect((o as { customFlag?: number }).customFlag).toBe(1);
  });

  it('merges rootHostname and console flags from initOptions', () => {
    const o = buildLogRocketSdkInitOptions({
      appId: 'a',
      initOptions: {
        rootHostname: '.example.com',
        console: { isEnabled: true, shouldAggregateConsoleErrors: true },
      },
    });
    expect(o.rootHostname).toBe('.example.com');
    expect(o.console?.shouldAggregateConsoleErrors).toBe(true);
  });

  it('passes documented cookie persistence option through initOptions', () => {
    const o = buildLogRocketSdkInitOptions({
      appId: 'a',
      initOptions: {
        persistUserIdInfo: true,
      },
    });
    expect(o.persistUserIdInfo).toBe(true);
  });
});
