import type {
  LogRocketBrowserInitOptions,
  LogRocketDomInitOptions,
  LogRocketInitOptions,
  LogRocketNetworkRequest,
  LogRocketNetworkResponse,
} from './logrocket-init-options';
import type { LogRocketPrivacyConfig, LogRocketPrivacyMergeMode, LogRocketPrivacyPresetId } from './types';
import {
  type SanitizeHttpBodyMode,
  sanitizeBrowserUrlForRecording,
  sanitizeLogRocketNetworkRequest,
  sanitizeLogRocketNetworkResponse,
} from './logrocket-sanitizers';

export type { LogRocketPrivacyPresetId, LogRocketPrivacyMergeMode } from './types';

const DEFAULT_SANITIZER_MERGE: LogRocketPrivacyMergeMode = 'wrap';

/**
 * Pairs `requestSanitizer` / `responseSanitizer` with a per-reqId URL map
 * so response body redaction can use the same path heuristics as the request.
 */
export function createPairedNetworkSanitizers(bodyMode: SanitizeHttpBodyMode): {
  requestSanitizer(req: LogRocketNetworkRequest): LogRocketNetworkRequest | null;
  responseSanitizer(res: LogRocketNetworkResponse): LogRocketNetworkResponse | null;
} {
  const urlByReqId = new Map<string, string>();
  return {
    requestSanitizer(req: LogRocketNetworkRequest): LogRocketNetworkRequest | null {
      urlByReqId.set(req.reqId, req.url);
      return sanitizeLogRocketNetworkRequest(req, bodyMode);
    },
    responseSanitizer(res: LogRocketNetworkResponse): LogRocketNetworkResponse | null {
      const u = urlByReqId.get(res.reqId) ?? '';
      const out = sanitizeLogRocketNetworkResponse(res, bodyMode, u);
      urlByReqId.delete(res.reqId);
      return out;
    },
  };
}

const strictNet = createPairedNetworkSanitizers('strict');
const balancedNet = createPairedNetworkSanitizers('balanced');

/**
 * Hides all inputs, applies strict URL + network body redaction, and full header redaction.
 * Combine with `initOptions: { shouldCaptureIP: false }` or {@link strictPrivacyRecommendedInit}.
 */
export const strictPrivacyPreset: LogRocketPrivacyConfig = {
  dom: {
    inputSanitizer: true,
    textSanitizer: true,
    imageSanitizer: true,
  },
  network: {
    isEnabled: true,
    requestSanitizer: (req) => strictNet.requestSanitizer(req),
    responseSanitizer: (res) => strictNet.responseSanitizer(res),
  },
  browser: {
    urlSanitizer: (url) => sanitizeBrowserUrlForRecording(url),
  },
};

/**
 * Masks auth-like headers and sensitive patterns, keeps status/timing visible (network on).
 */
export const balancedPrivacyPreset: LogRocketPrivacyConfig = {
  dom: {
    inputSanitizer: true,
  },
  network: {
    isEnabled: true,
    requestSanitizer: (req) => balancedNet.requestSanitizer(req),
    responseSanitizer: (res) => balancedNet.responseSanitizer(res),
  },
  browser: {
    urlSanitizer: (url) => sanitizeBrowserUrlForRecording(url),
  },
};

/**
 * Disables DOM replay. Network/browser are unset — combine with
 * `balancedPrivacyPreset` / `strictPrivacyPreset` to layer sanitization.
 */
export const noDomReplayPreset: LogRocketPrivacyConfig = {
  dom: {
    isEnabled: false,
  },
};

/** Suggested `initOptions` for strict privacy (IP off). */
export const strictPrivacyRecommendedInit: Pick<LogRocketInitOptions, 'shouldCaptureIP'> = {
  shouldCaptureIP: false,
};

function getPresetById(id: LogRocketPrivacyPresetId): LogRocketPrivacyConfig {
  switch (id) {
    case 'strict':
      return { ...strictPrivacyPreset };
    case 'balanced':
      return { ...balancedPrivacyPreset };
    case 'noDomReplay':
      return { ...noDomReplayPreset };
    default: {
      const _exhaustive: never = id;
      return _exhaustive;
    }
  }
}

function chainRequest(
  a: ((r: LogRocketNetworkRequest) => LogRocketNetworkRequest | null) | undefined,
  b: ((r: LogRocketNetworkRequest) => LogRocketNetworkRequest | null) | undefined,
):
  | ((r: LogRocketNetworkRequest) => LogRocketNetworkRequest | null)
  | undefined {
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return (req) => {
    const r1 = a(req);
    if (r1 == null) {
      return null;
    }
    return b(r1);
  };
}

function chainResponse(
  a: ((r: LogRocketNetworkResponse) => LogRocketNetworkResponse | null) | undefined,
  b: ((r: LogRocketNetworkResponse) => LogRocketNetworkResponse | null) | undefined,
):
  | ((r: LogRocketNetworkResponse) => LogRocketNetworkResponse | null)
  | undefined {
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return (res) => {
    const r1 = a(res);
    if (r1 == null) {
      return null;
    }
    return b(r1);
  };
}

function chainUrl(
  a: ((u: string) => string | null) | undefined,
  b: ((u: string) => string | null) | undefined,
): ((u: string) => string | null) | undefined {
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return (url) => {
    const u1 = a(url);
    if (u1 == null) {
      return null;
    }
    return b(u1) ?? u1;
  };
}

function shallowDom(base: LogRocketDomInitOptions | undefined, over: LogRocketDomInitOptions | undefined) {
  if (!over) {
    return base;
  }
  if (!base) {
    return { ...over };
  }
  return { ...base, ...over } as LogRocketDomInitOptions;
}

function mergeNetwork(
  base: LogRocketInitOptions['network'] | undefined,
  over: LogRocketInitOptions['network'] | undefined,
  mode: LogRocketPrivacyMergeMode,
): LogRocketInitOptions['network'] | undefined {
  if (!over) {
    return base;
  }
  if (!base) {
    return { ...over };
  }
  if (mode === 'replace') {
    return {
      ...base,
      ...over,
      requestSanitizer: over.requestSanitizer ?? base.requestSanitizer,
      responseSanitizer: over.responseSanitizer ?? base.responseSanitizer,
    };
  }
  return {
    ...base,
    ...over,
    isEnabled: over.isEnabled ?? base.isEnabled,
    requestSanitizer: chainRequest(base.requestSanitizer, over.requestSanitizer),
    responseSanitizer: chainResponse(base.responseSanitizer, over.responseSanitizer),
  };
}

function mergeBrowser(
  base: LogRocketBrowserInitOptions | undefined,
  over: LogRocketBrowserInitOptions | undefined,
  mode: LogRocketPrivacyMergeMode,
): LogRocketBrowserInitOptions | undefined {
  if (!over) {
    return base;
  }
  if (!base) {
    return { ...over };
  }
  if (mode === 'replace') {
    return { ...base, ...over, urlSanitizer: over.urlSanitizer ?? base.urlSanitizer };
  }
  return { ...base, ...over, urlSanitizer: chainUrl(base.urlSanitizer, over.urlSanitizer) };
}

/**
 * Merges built-in or manual preset entries with `privacy` overrides and returns
 * a shape suitable for `init.dom` / `init.network` / `init.browser`.
 * Order: `preset` id (if any) + explicit `dom` / `network` / `browser` in `privacy`
 * (explicit wins on non-function fields; see {@link LogRocketPrivacyMergeMode} for functions).
 */
export function resolveLogRocketPrivacyInitParts(
  privacy: LogRocketPrivacyConfig | undefined,
): Pick<LogRocketInitOptions, 'dom' | 'network' | 'browser'> {
  if (!privacy) {
    return {};
  }
  const { preset, sanitizerMerge, dom, network, browser } = privacy;
  const mode: LogRocketPrivacyMergeMode = sanitizerMerge ?? DEFAULT_SANITIZER_MERGE;
  const presetConfig = preset != null ? getPresetById(preset) : undefined;

  return {
    dom: shallowDom(presetConfig?.dom, dom),
    network: mergeNetwork(presetConfig?.network, network, mode),
    browser: mergeBrowser(presetConfig?.browser, browser, mode),
  };
}
