import { Directive } from '@angular/core';

/**
 * Sets `data-public` (allowlist) for DOM sanitization
 * (see [Sanitize DOM Data](https://docs.logrocket.com/reference/dom)).
 */
@Directive({
  selector: '[grandgularLogRocketPublic]',
  standalone: true,
  host: {
    '[attr.data-public]': "''",
  },
})
export class LogRocketPublicDirective {}
