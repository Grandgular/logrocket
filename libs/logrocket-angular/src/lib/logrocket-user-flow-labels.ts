/**
 * Attaches a capture-phase `click` listener (same pattern as `logrocket-react`) that walks
 * from the event target up the DOM and sets `__lrName` on the event to an array of
 * `data-lr-name` values (innermost element first).
 *
 * Use with {@link LogRocketLabelDirective} or your own `data-lr-name` attributes.
 * This is a **best-effort** companion to LogRocket session / flow filtering — not an
 * officially documented Angular API; verify behavior in your LogRocket workspace.
 */
export function setupLogRocketUserFlowLabels(options?: {
  /** Element that receives the listener. Defaults to `document.body` in the browser. */
  root?: HTMLElement;
}): void {
  const root = options?.root ?? (typeof document !== 'undefined' ? document.body : null);
  if (!root) {
    return;
  }

  const listener = (event: Event): void => {
    try {
      const names: string[] = [];
      let el: Element | null = null;
      const t = event.target;
      if (t instanceof Element) {
        el = t;
      } else if (t instanceof Text) {
        el = t.parentElement;
      }

      while (el) {
        const label = el.getAttribute('data-lr-name');
        if (label?.trim()) {
          names.push(label.trim());
        }
        if (el === root) {
          break;
        }
        el = el.parentElement;
      }

      (event as Event & { __lrName?: string[] }).__lrName = names;
    } catch {
      console.error(
        '@grandgular/logrocket-angular: setupLogRocketUserFlowLabels failed while annotating a click. Check `data-lr-name` / directive usage.',
      );
    }
  };

  root.addEventListener('click', listener, { capture: true, passive: true });
}
