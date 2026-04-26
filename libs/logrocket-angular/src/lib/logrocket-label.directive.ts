import { Directive, Input } from '@angular/core';

/**
 * Sets `data-lr-name` on the host element for {@link setupLogRocketUserFlowLabels}.
 *
 * @example
 * ```html
 * <button type="button" grandgularLogRocketLabel="CheckoutPay">Pay</button>
 * ```
 */
@Directive({
  selector: '[grandgularLogRocketLabel]',
  standalone: true,
  host: {
    '[attr.data-lr-name]': 'dataLrNameAttr',
  },
})
export class LogRocketLabelDirective {
  private _label = '';

  @Input()
  set grandgularLogRocketLabel(value: string | null | undefined) {
    this._label = value?.trim() ? String(value) : '';
  }

  get grandgularLogRocketLabel(): string {
    return this._label;
  }

  get dataLrNameAttr(): string | null {
    return this._label || null;
  }
}
