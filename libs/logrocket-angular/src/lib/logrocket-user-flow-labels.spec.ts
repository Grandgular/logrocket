import { setupLogRocketUserFlowLabels } from './logrocket-user-flow-labels';

describe('setupLogRocketUserFlowLabels', () => {
  it('sets __lrName from data-lr-name walking up from the target', () => {
    const root = document.createElement('div');
    const inner = document.createElement('button');
    inner.setAttribute('data-lr-name', 'Inner');
    const outer = document.createElement('section');
    outer.setAttribute('data-lr-name', 'Outer');
    outer.appendChild(inner);
    root.appendChild(outer);
    document.body.appendChild(root);

    setupLogRocketUserFlowLabels({ root });

    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'target', { value: inner, enumerable: true });
    inner.dispatchEvent(ev);

    expect((ev as Event & { __lrName?: string[] }).__lrName).toEqual(['Inner', 'Outer']);

    document.body.removeChild(root);
  });
});
