import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { signal } from '@angular/core';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  function createAuthServiceStub(tokenValue: string | null, refresh$?: Observable<string>): Partial<AuthService> {
    const tokenSignal = signal<string | null>(tokenValue);
    return {
      accessToken: tokenSignal,
      refresh$: refresh$ ? jasmine.createSpy('refresh$').and.returnValue(refresh$) : jasmine.createSpy('refresh$')
    };
  }

  it('should allow navigation (return true) when accessToken is not null', () => {
    const stub = createAuthServiceStub('valid-token');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: stub }
      ]
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard(dummyRoute, dummyState)
    );

    expect(result).toBeTrue();
  });

  it('should allow navigation when token is null but refresh succeeds', (done) => {
    const stub = createAuthServiceStub(null, of('new-token'));

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: stub }
      ]
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard(dummyRoute, dummyState)
    );

    (result as Observable<boolean | UrlTree>).subscribe((val) => {
      expect(val).toBeTrue();
      done();
    });
  });

  it('should redirect to /auth/login when token is null and refresh fails', (done) => {
    const stub = createAuthServiceStub(null, throwError(() => new Error('Refresh failed')));

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: stub }
      ]
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard(dummyRoute, dummyState)
    );

    (result as Observable<boolean | UrlTree>).subscribe((val) => {
      expect(val instanceof UrlTree).toBeTrue();
      const urlTree = val as UrlTree;
      expect(urlTree.toString()).toContain('/auth/login');
      done();
    });
  });
});
