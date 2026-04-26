import { isPlatformBrowser } from '@angular/common';

export function isLogRocketBrowser(platformId: object): boolean {
  return isPlatformBrowser(platformId);
}
