/**
 * Typed subset of LogRocket Web SDK init options, aligned with
 * https://docs.logrocket.com/reference/init — extended where docs mention fields
 * not yet present in published SDK typings (still passed through at runtime).
 */
export interface LogRocketConsoleInitOptions {
  isEnabled?:
    | boolean
    | {
        log?: boolean;
        info?: boolean;
        debug?: boolean;
        warn?: boolean;
        error?: boolean;
      };
  shouldAggregateConsoleErrors?: boolean;
}

export interface LogRocketDomInitOptions {
  isEnabled?: boolean;
  baseHref?: string;
  textSanitizer?: boolean | string;
  inputSanitizer?: boolean | string;
  /** Documented DOM option; merged into SDK options even if typings lag. */
  imageSanitizer?: boolean | string;
  privateAttributeBlocklist?: string[];
  privateClassNameBlocklist?: string[];
  hiddenAttributes?: string[];
  disableWebAnimations?: boolean;
  /** https://docs.logrocket.com/reference/disable-page-titles */
  disablePageTitles?: boolean;
}

export interface LogRocketNetworkRequest {
  reqId: string;
  url: string;
  headers: { [key: string]: string | undefined };
  body?: string;
  method: string;
  referrer?: string;
  mode?: string;
  credentials?: string;
}

export interface LogRocketNetworkResponse {
  reqId: string;
  status?: number;
  headers: { [key: string]: string | undefined };
  body?: string;
  method: string;
}

export interface LogRocketNetworkInitOptions {
  isEnabled?: boolean;
  requestSanitizer?(request: LogRocketNetworkRequest): LogRocketNetworkRequest | null;
  responseSanitizer?(response: LogRocketNetworkResponse): LogRocketNetworkResponse | null;
}

export interface LogRocketBrowserInitOptions {
  urlSanitizer?(url: string): string | null;
}

export interface LogRocketInitOptions {
  release?: string;
  console?: LogRocketConsoleInitOptions;
  dom?: LogRocketDomInitOptions;
  network?: LogRocketNetworkInitOptions;
  browser?: LogRocketBrowserInitOptions;
  shouldCaptureIP?: boolean;
  /** Leading dot required, e.g. `.example.com`. */
  rootHostname?: string;
  serverURL?: string;
  uploadTimeInterval?: number;
  shouldSendData?(): boolean;
  shouldDebugLog?: boolean;
  mergeIframes?: boolean;
  childDomains?: string[] | null;
  parentDomain?: string | null;
  shouldAugmentNPS?: boolean;
  shouldParseXHRBlob?: boolean;
  shouldDetectExceptions?: boolean;
  disableBusyFramesTracker?: boolean;
  /** Cookie / cross-subdomain user id persistence. The documented public value is `true`. */
  persistUserIdInfo?: boolean | Record<string, unknown>;
}
