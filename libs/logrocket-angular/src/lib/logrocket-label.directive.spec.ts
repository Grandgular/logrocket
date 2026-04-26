import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LogRocketLabelDirective } from './logrocket-label.directive';

@Component({
  standalone: true,
  imports: [LogRocketLabelDirective],
  template: `<span id="t" grandgularLogRocketLabel="MyLabel">x</span>`,
})
class Host {}

describe('LogRocketLabelDirective', () => {
  it('sets data-lr-name on the host', async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('#t') as HTMLElement;
    expect(el.getAttribute('data-lr-name')).toBe('MyLabel');
  });
});
