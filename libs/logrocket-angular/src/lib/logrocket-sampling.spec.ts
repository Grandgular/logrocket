import { shouldRecordLogRocketSession } from './logrocket-sampling';

describe('shouldRecordLogRocketSession', () => {
  it('returns true when no sampling rate is set', () => {
    expect(shouldRecordLogRocketSession({ appId: 'a' })).toBe(true);
  });

  it('clamps rate to 0..100', () => {
    expect(shouldRecordLogRocketSession({ appId: 'a', sampling: { sessionSampleRatePercent: -10 } })).toBe(false);
    expect(shouldRecordLogRocketSession({ appId: 'a', sampling: { sessionSampleRatePercent: 0 } })).toBe(false);
    expect(shouldRecordLogRocketSession({ appId: 'a', sampling: { sessionSampleRatePercent: 150 } })).toBe(true);
  });

  it('uses stable-key strategy deterministically', () => {
    const cfg = {
      appId: 'a',
      sampling: {
        sessionSampleRatePercent: 50,
        strategy: 'stable-key' as const,
        stableKey: 'user-42',
      },
    };
    const a = shouldRecordLogRocketSession(cfg);
    const b = shouldRecordLogRocketSession(cfg);
    expect(a).toBe(b);
  });

  it('incorporates userIdSalt into stable-key material', () => {
    const base = {
      appId: 'a',
      sampling: {
        sessionSampleRatePercent: 50,
        strategy: 'stable-key' as const,
        stableKey: 'k',
      },
    };
    const baseResult = shouldRecordLogRocketSession(base);
    const differs = ['salt', 'a', 'b', 'c', 'd', 'e', 'f', 'g'].some((userIdSalt) => {
      const withSalt = { ...base, sampling: { ...base.sampling, userIdSalt } };
      return shouldRecordLogRocketSession(withSalt) !== baseResult;
    });
    expect(differs).toBe(true);
  });

  it('distributes stable keys roughly evenly', () => {
    let included = 0;
    const n = 5000;
    for (let i = 0; i < n; i++) {
      const cfg = {
        appId: 'a',
        sampling: {
          sessionSampleRatePercent: 30,
          strategy: 'stable-key' as const,
          stableKey: `user-${i}`,
        },
      };
      if (shouldRecordLogRocketSession(cfg)) {
        included++;
      }
    }
    expect(included / n).toBeGreaterThan(0.27);
    expect(included / n).toBeLessThan(0.33);
  });

  it('falls back to random when stable-key is empty', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(
      shouldRecordLogRocketSession({
        appId: 'a',
        sampling: { sessionSampleRatePercent: 40, strategy: 'stable-key', stableKey: '' },
      }),
    ).toBe(false);
    (Math.random as jest.Mock).mockRestore();
  });
});
