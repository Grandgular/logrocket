import { TestBed } from '@angular/core/testing';
import { LogRocketService } from '@grandgular/logrocket-angular';
import { createNoOpLogRocketService, provideNoOpLogRocket } from './public-api';

describe('@grandgular/logrocket-angular/testing', () => {
  it('createNoOpLogRocketService implements the public surface', async () => {
    const svc = createNoOpLogRocketService();
    expect(svc.isInitialized()).toBe(false);
    expect(svc.sessionUrl()).toBeNull();
    await expect(svc.init()).resolves.toBeUndefined();
    svc.identify('u');
    svc.track('e');
    svc.discardPendingOps();
  });

  it('provideNoOpLogRocket registers LogRocketService', () => {
    TestBed.configureTestingModule({ providers: [provideNoOpLogRocket()] });
    const svc = TestBed.inject(LogRocketService);
    expect(svc.isEnabled()).toBe(false);
  });
});
