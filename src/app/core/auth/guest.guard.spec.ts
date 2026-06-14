import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';
import { signal } from '@angular/core';
import { guestGuard } from './guest.guard';
import { AuthService } from './auth.service';

describe('guestGuard', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  function createAuthServiceStub(tokenValue: string | null): Partial<AuthService> {
    const tokenSignal = signal<string | null>(tokenValue);
    return {
      accessToken: tokenSignal
    };
  }

  it('should redirect to /app/home when user has a valid token', () => {
    const stub = createAuthServiceStub('valid-token');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: stub }
      ]
    });

    const result = TestBed.runInInjectionContext(() =>
      guestGuard(dummyRoute, dummyState)
    );

    expect(result instanceof UrlTree).toBeTrue();
    const urlTree = result as UrlTree;
    expect(urlTree.toString()).toContain('/app/home');
  });

  it('should allow navigation (return true) when user has no token', () => {
    const stub = createAuthServiceStub(null);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: stub }
      ]
    });

    const result = TestBed.runInInjectionContext(() =>
      guestGuard(dummyRoute, dummyState)
    );

    expect(result).toBeTrue();
  });
});
