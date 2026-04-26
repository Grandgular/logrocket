import { TestBed } from '@angular/core/testing';
import { provideLogRocket } from './provide-logrocket';
import { LogRocketService } from './logrocket.service';
import { LogRocketSdkAdapter } from './logrocket-sdk.adapter';

describe('LogRocket core', () => {
  beforeEach(() => {
    jest.spyOn(LogRocketSdkAdapter.prototype, 'init').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('registers LogRocketService via provideLogRocket', () => {
    TestBed.configureTestingModule({
      providers: [
        provideLogRocket({
          appId: 'test/app',
          enabled: false,
        }),
      ],
    });

    expect(TestBed.inject(LogRocketService)).toBeTruthy();
  });
});
