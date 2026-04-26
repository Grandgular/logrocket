import { Directive, Input } from '@angular/core';

/**
 * Sets `data-private` for DOM sanitization
 * (see [Sanitize DOM Data](https://docs.logrocket.com/reference/dom)).
 *
 * - `grandgularLogRocketPrivate` → `data-private`
 * - `[grandgularLogRocketPrivate]="'lipsum'"` → `data-private="lipsum"`
 * - `[grandgularLogRocketPrivate]="'delete'"` → `data-private="delete"`
 */
@Directive({
  selector: '[grandgularLogRocketPrivate]',
  standalone: true,
  host: {
    '[attr.data-private]': 'privateAttr',
  },
})
export class LogRocketPrivateDirective {
  private _value: string | boolean = true;

  @Input()
  set grandgularLogRocketPrivate(v: string | boolean | null | undefined) {
    this._value = v === null || v === undefined ? true : v;
  }

  get grandgularLogRocketPrivate(): string | boolean {
    return this._value;
  }

  get privateAttr(): string | null {
    const v = this._value;
    if (v === false) {
      return null;
    }
    if (v === true) {
      return '';
    }
    return String(v);
  }
}
