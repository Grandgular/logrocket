import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LogRocketPrivateDirective } from './logrocket-private.directive';
import { LogRocketPublicDirective } from './logrocket-public.directive';
import { By } from '@angular/platform-browser';

@Component({
  standalone: true,
  imports: [LogRocketPrivateDirective, LogRocketPublicDirective],
  template: `
    <div id="a" grandgularLogRocketPrivate></div>
    <div id="b" [grandgularLogRocketPrivate]="'lipsum'"></div>
    <div id="c" [grandgularLogRocketPrivate]="'delete'"></div>
    <div id="d" grandgularLogRocketPublic></div>
  `,
})
class HostComponent {}

describe('LogRocket privacy directives', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
  });

  it('sets data-private, variants, and data-public', () => {
    const f = TestBed.createComponent(HostComponent);
    f.detectChanges();
    const a = f.debugElement.query(By.css('#a')).nativeElement as HTMLElement;
    const b = f.debugElement.query(By.css('#b')).nativeElement as HTMLElement;
    const c = f.debugElement.query(By.css('#c')).nativeElement as HTMLElement;
    const d = f.debugElement.query(By.css('#d')).nativeElement as HTMLElement;
    expect(a.hasAttribute('data-private')).toBe(true);
    expect(b.getAttribute('data-private')).toBe('lipsum');
    expect(c.getAttribute('data-private')).toBe('delete');
    expect(d.hasAttribute('data-public')).toBe(true);
  });
});
