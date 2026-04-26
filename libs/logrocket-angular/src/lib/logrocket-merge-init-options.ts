import type { LogRocketAngularConfig } from './types';
import type { LogRocketInitOptions } from './logrocket-init-options';
import { resolveLogRocketPrivacyInitParts } from './logrocket-privacy';

function shallowMerge<T extends Record<string, unknown> | undefined>(
  base: T,
  patch: T | undefined,
): T | undefined {
  if (!patch) {
    return base;
  }
  if (!base) {
    return { ...patch } as T;
  }
  return { ...base, ...patch } as T;
}

/**
 * Precedence: `initOptions.release` wins over top-level `release`.
 * `privacy` (including built-in `preset` and `sanitizerMerge`) is resolved and merged
 * on top of `initOptions` dom/network/browser. `rawOptions` is applied last (Object.assign).
 */
export function buildLogRocketSdkInitOptions(config: LogRocketAngularConfig): LogRocketInitOptions & Record<string, unknown> {
  const init = { ...(config.initOptions ?? {}) } as LogRocketInitOptions & Record<string, unknown>;
  if (config.release != null && init.release == null) {
    init.release = config.release;
  }
  const privacyParts = resolveLogRocketPrivacyInitParts(config.privacy);
  if (privacyParts.dom) {
    init.dom = shallowMerge(
      init.dom as Record<string, unknown> | undefined,
      privacyParts.dom as Record<string, unknown> | undefined,
    ) as LogRocketInitOptions['dom'];
  }
  if (privacyParts.network) {
    init.network = shallowMerge(
      init.network as Record<string, unknown> | undefined,
      privacyParts.network as Record<string, unknown> | undefined,
    ) as LogRocketInitOptions['network'];
  }
  if (privacyParts.browser) {
    init.browser = shallowMerge(
      init.browser as Record<string, unknown> | undefined,
      privacyParts.browser as Record<string, unknown> | undefined,
    ) as LogRocketInitOptions['browser'];
  }
  if (config.rawOptions) {
    Object.assign(init, config.rawOptions);
  }
  return init;
}
