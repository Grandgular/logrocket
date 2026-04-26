import {
  SESSION_RECORDING_REDACTED,
  maskSecretPatterns,
  redactHeaderValues,
  sanitizeBrowserUrlForRecording,
  sanitizeHttpRecordingBody,
  sanitizeLogRocketNetworkRequest,
} from './logrocket-sanitizers';

describe('logrocket-sanitizers', () => {
  it('redactHeaderValues does not mutate the source headers object', () => {
    const h = { authorization: 'secret', 'x-custom': 'ok' };
    const out = redactHeaderValues(h);
    expect(h.authorization).toBe('secret');
    expect(out.authorization).toBe(SESSION_RECORDING_REDACTED);
    expect(out['x-custom']).toBe('ok');
  });

  it('sanitizeHttpRecordingBody redacts on sensitive path in strict mode', () => {
    const body = '{"password":"x"}';
    const out = sanitizeHttpRecordingBody(body, 'https://app.test/auth/login', 'strict');
    expect(out).toBe(SESSION_RECORDING_REDACTED);
  });

  it('maskSecretPatterns redacts jwt-like and bearer substrings', () => {
    const s = 't eyJ1234567890abcdef.abcdef1234567.sub token bearer abc.def';
    expect(maskSecretPatterns(s)).toContain(SESSION_RECORDING_REDACTED);
  });

  it('sanitizeBrowserUrlForRecording redacts known query param values', () => {
    const u = 'https://x.com/page?access_token=secret&x=1';
    const out = sanitizeBrowserUrlForRecording(u);
    expect(out).toMatch(/REDACTED/);
    expect(out).toContain('x=1');
  });

  it('sanitizeLogRocketNetworkRequest does not mutate the original request', () => {
    const req = {
      reqId: '1',
      url: 'https://api.test/auth',
      method: 'POST',
      headers: { authorization: 'a', z: 'b' },
      body: 'x',
    };
    const out = sanitizeLogRocketNetworkRequest(req, 'strict');
    expect(req.headers.authorization).toBe('a');
    expect(out.headers.authorization).toBe(SESSION_RECORDING_REDACTED);
    expect(out).not.toBe(req);
  });
});
