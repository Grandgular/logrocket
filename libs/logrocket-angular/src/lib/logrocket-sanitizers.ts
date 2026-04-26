import type { LogRocketNetworkRequest, LogRocketNetworkResponse } from './logrocket-init-options';

export const SESSION_RECORDING_REDACTED = '[REDACTED]' as const;

/**
 * HTTP header names treated as sensitive for session recording redaction
 * (lowercase, compared case-insensitively at runtime).
 */
export const SENSITIVE_HTTP_HEADER_NAMES: readonly string[] = [
  'authorization',
  'cookie',
  'set-cookie',
  'x-auth-token',
  'x-access-token',
  'x-refresh-token',
  'x-id-token',
  'x-csrf-token',
  'x-sentry-auth',
  'x-api-key',
  'api-key',
] as const;

const SENSITIVE_HEADER_SET = new Set(SENSITIVE_HTTP_HEADER_NAMES);

/** Query parameter names whose values are redacted in recorded URLs. */
export const SENSITIVE_URL_QUERY_PARAMS: readonly string[] = [
  'access_token',
  'token',
  'id_token',
  'refresh_token',
  'code',
  'key',
  'apikey',
  'api_key',
  'password',
  'secret',
] as const;

const SENSITIVE_PATH_FRAGMENT = new Set([
  'auth',
  'login',
  'signin',
  'sign-in',
  'token',
  'oauth',
  'password',
  'reset-password',
  'register',
  'session',
  'pay',
  'payment',
  'card',
  'checkout',
  'webhook',
  'order',
]);

const JWT_RE = /eyJ[a-z0-9_-]{10,}\.[a-z0-9._-]{10,}/gi;
const BEARER_RE = /bearer\s+[-\w._~+/]+=*/gi;
const BASIC_AUTH_RE = /basic\s+[\w+/=]+/gi;
/** Very loose 13–19 digit runs (Luhn not applied — defensive masking only). */
const PAN_LIKE_RE = /\b(?:\d[ -]?){12,18}\d\b/g;

export function isSensitiveHeaderName(name: string): boolean {
  return SENSITIVE_HEADER_SET.has(name.trim().toLowerCase());
}

/**
 * Redacts values for sensitive header names. Does not mutate the input map.
 */
export function redactHeaderValues(
  headers: { [key: string]: string | undefined },
): { [key: string]: string | undefined } {
  const out: { [key: string]: string | undefined } = { ...headers };
  for (const key of Object.keys(out)) {
    if (isSensitiveHeaderName(key) && out[key] != null) {
      out[key] = SESSION_RECORDING_REDACTED;
    }
  }
  return out;
}

/**
 * Masks common secret patterns in a string (JWT, Bearer/Basic, PAN-like runs).
 * Safe to call on URLs or bodies.
 */
export function maskSecretPatterns(value: string): string {
  return value
    .replace(JWT_RE, SESSION_RECORDING_REDACTED)
    .replace(BEARER_RE, `bearer ${SESSION_RECORDING_REDACTED}`)
    .replace(BASIC_AUTH_RE, `basic ${SESSION_RECORDING_REDACTED}`)
    .replace(PAN_LIKE_RE, SESSION_RECORDING_REDACTED);
}

function isLikelySensitivePath(url: string): boolean {
  try {
    const u = new URL(url, 'https://local.invalid');
    const parts = u.pathname.toLowerCase().split('/').filter(Boolean);
    for (const p of parts) {
      const seg = p.split('?')[0] ?? p;
      if (SENSITIVE_PATH_FRAGMENT.has(seg)) {
        return true;
      }
    }
  } catch {
    const lower = url.toLowerCase();
    for (const seg of SENSITIVE_PATH_FRAGMENT) {
      if (lower.includes(`/${seg}/`) || lower.includes(`/${seg}`)) {
        return true;
      }
    }
  }
  return false;
}

export type SanitizeHttpBodyMode = 'strict' | 'balanced';

/**
 * Redacts or masks HTTP request/response bodies for recording.
 * Does not throw on invalid URLs; treats relative URLs as non-sensitive for path heuristics
 * if `URL` fails (still applies pattern masking in strict mode).
 */
export function sanitizeHttpRecordingBody(
  body: string | undefined,
  url: string,
  mode: SanitizeHttpBodyMode,
): string | undefined {
  if (body == null || body.length === 0) {
    return body;
  }
  const pathSensitive = isLikelySensitivePath(url);
  const bodyHintSensitive = /password|card|token|secret|bearer|authorization/i.test(body);
  if (pathSensitive || bodyHintSensitive) {
    return mode === 'strict' ? SESSION_RECORDING_REDACTED : maskSecretPatterns(body);
  }
  return maskSecretPatterns(body);
}

/**
 * `browser.urlSanitizer` implementation: redacts sensitive query param values
 * and masks common secret patterns. Returns `null` to drop the URL from recording
 * (not used here — we always return a string).
 */
export function sanitizeBrowserUrlForRecording(url: string): string {
  try {
    const parsed = new URL(url, 'https://local.invalid');
    for (const name of SENSITIVE_URL_QUERY_PARAMS) {
      if (parsed.searchParams.has(name)) {
        parsed.searchParams.set(name, SESSION_RECORDING_REDACTED);
      }
    }
    let s = parsed.toString();
    if (parsed.protocol === 'https:' && parsed.host === 'local.invalid') {
      s = s.replace(/^https:\/\/local\.invalid/i, '') || url;
    }
    return maskSecretPatterns(s);
  } catch {
    return maskSecretPatterns(url);
  }
}

/**
 * Redacts `Authorization` / cookie-like headers; optionally bodies by mode and URL.
 * Returns a new request object; does not mutate the argument.
 */
export function sanitizeLogRocketNetworkRequest(
  request: LogRocketNetworkRequest,
  bodyMode: SanitizeHttpBodyMode,
): LogRocketNetworkRequest {
  return {
    ...request,
    headers: redactHeaderValues({ ...request.headers }),
    body:
      request.body == null
        ? request.body
        : sanitizeHttpRecordingBody(request.body, request.url, bodyMode) ?? request.body,
  };
}

/**
 * Redacts `Set-Cookie` and similar; optionally response bodies on sensitive paths.
 * Returns a new response object; does not mutate the argument.
 * Pass `requestUrl` when the response has no path context (e.g. from the paired request’s URL).
 */
export function sanitizeLogRocketNetworkResponse(
  response: LogRocketNetworkResponse,
  bodyMode: SanitizeHttpBodyMode,
  requestUrl = '',
): LogRocketNetworkResponse {
  return {
    ...response,
    headers: redactHeaderValues({ ...response.headers }),
    body:
      response.body == null
        ? response.body
        : sanitizeHttpRecordingBody(response.body, requestUrl, bodyMode) ?? response.body,
  };
}
