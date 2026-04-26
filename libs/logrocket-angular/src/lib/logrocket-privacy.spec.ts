import { buildLogRocketSdkInitOptions } from './logrocket-merge-init-options';
import { resolveLogRocketPrivacyInitParts, strictPrivacyPreset } from './logrocket-privacy';
import { SESSION_RECORDING_REDACTED } from './logrocket-sanitizers';
import type { LogRocketNetworkRequest } from './logrocket-init-options';

describe('logrocket-privacy', () => {
  it('strictPrivacyPreset provides dom flags and network sanitizers', () => {
    const p = strictPrivacyPreset;
    expect(p.dom?.inputSanitizer).toBe(true);
    expect(p.network?.requestSanitizer).toBeDefined();
    const req: LogRocketNetworkRequest = {
      reqId: 'a',
      url: 'https://ex.com/login',
      method: 'GET',
      headers: { authorization: 'z' },
    };
    const s = p.network?.requestSanitizer?.(req);
    expect(s?.headers['authorization'] ?? s?.headers['Authorization']).toBe(SESSION_RECORDING_REDACTED);
  });

  it('resolveLogRocketPrivacyInitParts applies preset: strict', () => {
    const r = resolveLogRocketPrivacyInitParts({ preset: 'strict' });
    expect(r.dom?.inputSanitizer).toBe(true);
    expect(r.network?.requestSanitizer).toBeDefined();
  });

  it('wrap mode chains custom request sanitizer after preset', () => {
    const r = resolveLogRocketPrivacyInitParts({
      preset: 'strict',
      sanitizerMerge: 'wrap',
      network: {
        requestSanitizer: (q) => ({ ...q, method: (q.method + '_tagged') as typeof q.method }),
      },
    });
    const out = r.network?.requestSanitizer?.({
      reqId: '1',
      url: 'https://a/b',
      method: 'GET',
      headers: {},
    });
    expect(out?.method).toBe('GET_tagged');
  });

  it('buildLogRocketSdkInitOptions merges privacy on top of initOptions', () => {
    const init = buildLogRocketSdkInitOptions({
      appId: 'x',
      initOptions: { dom: { baseHref: '/app/' } },
      privacy: { ...strictPrivacyPreset },
    });
    expect(init.dom?.baseHref).toBe('/app/');
    expect(init.dom?.inputSanitizer).toBe(true);
  });
});
