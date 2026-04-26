import type { LogRocketInitOptions } from './logrocket-init-options';

export type LogRocketScalar = string | number | boolean;

export type LogRocketScalarRecord = Record<string, LogRocketScalar>;

export interface LogRocketUserTraits {
  [propName: string]: LogRocketScalar;
}

export type LogRocketTrackProperties = {
  revenue?: number;
  [key: string]: string | number | boolean | string[] | number[] | boolean[] | undefined;
};

export interface LogRocketSamplingConfig {
  sessionSampleRatePercent?: number;
  strategy?: 'random' | 'stable-key';
  /** Used with `stable-key` for deterministic sampling. */
  stableKey?: string;
  userIdSalt?: string;
}

export type LogRocketPrivacyPresetId = 'strict' | 'balanced' | 'noDomReplay';

/**
 * How explicit network/browser sanitizer functions combine with a {@link LogRocketPrivacyConfig.preset}.
 * - `wrap` (default): preset runs first, then the explicit `requestSanitizer` / `responseSanitizer` / `urlSanitizer`.
 * - `replace`: an explicit function replaces the preset’s; unset keeps the preset.
 */
export type LogRocketPrivacyMergeMode = 'replace' | 'wrap';

export interface LogRocketPrivacyConfig {
  /** Merged before `dom` / `network` / `browser` on this object. */
  preset?: LogRocketPrivacyPresetId;
  /**
   * @see {@link LogRocketPrivacyMergeMode}
   * @default 'wrap'
   */
  sanitizerMerge?: LogRocketPrivacyMergeMode;
  dom?: LogRocketInitOptions['dom'];
  network?: LogRocketInitOptions['network'];
  browser?: LogRocketInitOptions['browser'];
}

export interface LogRocketErrorMetadata {
  tags?: LogRocketScalarRecord;
  extra?: LogRocketScalarRecord;
}

export interface LogRocketAngularConfig {
  appId: string;
  enabled?: boolean;
  initMode?: 'auto' | 'manual';
  sampling?: LogRocketSamplingConfig;
  /** Shortcut merged into `initOptions.release` unless `initOptions.release` is set. */
  release?: string;
  privacy?: LogRocketPrivacyConfig;
  initOptions?: LogRocketInitOptions;
  /** Passthrough for SDK options not covered by typed fields. */
  rawOptions?: Record<string, unknown>;
}
