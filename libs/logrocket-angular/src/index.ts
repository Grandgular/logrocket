/*
 * Public API surface of @grandgular/logrocket-angular
 */

export { provideLogRocket } from './lib/provide-logrocket';
export { LogRocketService } from './lib/logrocket.service';
export { LOGROCKET_CONFIG_SOURCE } from './lib/logrocket-config.token';
export type { LogRocketConfigFactory, LogRocketConfigSource } from './lib/logrocket-config.token';

export type {
  LogRocketAngularConfig,
  LogRocketErrorMetadata,
  LogRocketPrivacyConfig,
  LogRocketPrivacyMergeMode,
  LogRocketPrivacyPresetId,
  LogRocketSamplingConfig,
  LogRocketScalar,
  LogRocketScalarRecord,
  LogRocketTrackProperties,
  LogRocketUserTraits,
} from './lib/types';

export type {
  LogRocketBrowserInitOptions,
  LogRocketConsoleInitOptions,
  LogRocketDomInitOptions,
  LogRocketInitOptions,
  LogRocketNetworkInitOptions,
  LogRocketNetworkRequest,
  LogRocketNetworkResponse,
} from './lib/logrocket-init-options';

export { shouldRecordLogRocketSession } from './lib/logrocket-sampling';

export {
  balancedPrivacyPreset,
  createPairedNetworkSanitizers,
  noDomReplayPreset,
  resolveLogRocketPrivacyInitParts,
  strictPrivacyPreset,
  strictPrivacyRecommendedInit,
} from './lib/logrocket-privacy';

export {
  isSensitiveHeaderName,
  maskSecretPatterns,
  redactHeaderValues,
  sanitizeBrowserUrlForRecording,
  sanitizeHttpRecordingBody,
  sanitizeLogRocketNetworkRequest,
  sanitizeLogRocketNetworkResponse,
  SENSITIVE_HTTP_HEADER_NAMES,
  SENSITIVE_URL_QUERY_PARAMS,
  SESSION_RECORDING_REDACTED,
} from './lib/logrocket-sanitizers';

export type { SanitizeHttpBodyMode } from './lib/logrocket-sanitizers';

export { LogRocketPrivateDirective } from './lib/logrocket-private.directive';
export { LogRocketPublicDirective } from './lib/logrocket-public.directive';

export { setupLogRocketUserFlowLabels } from './lib/logrocket-user-flow-labels';
export { LogRocketLabelDirective } from './lib/logrocket-label.directive';
