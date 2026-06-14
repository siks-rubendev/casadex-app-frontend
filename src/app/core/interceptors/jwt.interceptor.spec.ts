import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import {
  HTTP_INTERCEPTORS,
  HttpClient,
  HttpErrorResponse,
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent
} from '@angular/common/http';
import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { jwtInterceptor } from './jwt.interceptor';
import { AuthService } from '../auth/auth.service';

/**
 * Wrapper de clase para usar el interceptor funcional con HTTP_INTERCEPTORS.
 */
@Injectable()
class JwtInterceptorClass implements HttpInterceptor {
  private readonly injector = inject(EnvironmentInjector);

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return runInInjectionContext(this.injector, () =>
      jwtInterceptor(req, (r) => next.handle(r))
    );
  }
}

describe('JwtInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideRouter([]),
        {
          provide: HTTP_INTERCEPTORS,
          useClass: JwtInterceptorClass,
          multi: true
        },
        JwtInterceptorClass
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);

    // Reset interceptor state before each test
    authService.isRefreshing = false;
    authService.refreshSubject$.next(null);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Test 1 (RF-5): Adds Authorization: Bearer when URL starts with apiUrl
  it('deberia aniadir Authorization: Bearer cuando la URL es apiUrl', (done) => {
    authService.accessToken.set('test-token-123');

    http.get('http://localhost:8000/api/homes').subscribe({
      next: () => done(),
      error: done.fail
    });

    const req = httpMock.expectOne('http://localhost:8000/api/homes');
    expect(req.request.headers.has('Authorization')).toBeTrue();
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token-123');
    req.flush([]);
  });

  // Test 1b (G-C1): Does NOT add Bearer for public auth routes (/auth/login, /auth/register, /auth/refresh)
  it('NO deberia aniadir Authorization: Bearer en rutas publicas de auth', (done) => {
    authService.accessToken.set('test-token-123');

    const publicPaths = [
      'http://localhost:8000/auth/login',
      'http://localhost:8000/auth/register',
      'http://localhost:8000/auth/refresh'
    ];
    let completed = 0;

    publicPaths.forEach(url => {
      http.post(url, {}).subscribe({
        next: () => {
          completed++;
          if (completed === publicPaths.length) { done(); }
        },
        error: done.fail
      });

      const req = httpMock.expectOne(url);
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush({});
    });
  });

  // Test 2 (RF-5): Does NOT add Bearer for external URLs
  it('NO deberia aniadir Authorization: Bearer cuando la URL es externa', (done) => {
    authService.accessToken.set('test-token-123');

    http.get('https://fonts.googleapis.com/css2').subscribe({
      next: () => done(),
      error: done.fail
    });

    const req = httpMock.expectOne('https://fonts.googleapis.com/css2');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush('');
  });

  // Test 3 (RF-6): Excludes /auth/* from 401 handling (no refresh attempt)
  it('deberia excluir /auth/* del manejo de 401 sin llamar a refresh', (done) => {
    spyOn(authService, 'refresh$').and.returnValue(of('new-token'));

    http.post('http://localhost:8000/auth/login', {}).subscribe({
      next: () => done.fail('Expected error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(401);
        expect(authService.refresh$).not.toHaveBeenCalled();
        done();
      }
    });

    const req = httpMock.expectOne('http://localhost:8000/auth/login');
    req.flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );
  });

  // Test 4 (RF-7): isRefreshing — only one refresh call for concurrent 401s
  it('deberia realizar solo una llamada a refresh ante dos peticiones concurrentes con 401', fakeAsync(() => {
    // Use a Subject to control when refresh resolves (async)
    const refreshSubject = new Subject<string>();
    let refreshCallCount = 0;
    spyOn(authService, 'refresh$').and.callFake(() => {
      refreshCallCount++;
      return refreshSubject.asObservable();
    });

    let completedRequests = 0;

    // Launch two concurrent requests
    http.get('http://localhost:8000/api/rooms').subscribe({
      next: () => { completedRequests++; },
      error: () => fail('rooms request should not fail')
    });
    http.get('http://localhost:8000/api/documents').subscribe({
      next: () => { completedRequests++; },
      error: () => fail('documents request should not fail')
    });

    // Both return 401 — triggering catchError in both
    const reqs = httpMock.match((r) =>
      r.url === 'http://localhost:8000/api/rooms' ||
      r.url === 'http://localhost:8000/api/documents'
    );
    expect(reqs.length).toBe(2);

    // Flush first 401: first interceptor sets isRefreshing=true, calls refresh$
    reqs[0].flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );

    // At this point isRefreshing = true
    expect(authService.isRefreshing).toBeTrue();
    expect(refreshCallCount).toBe(1);

    // Flush second 401: second interceptor sees isRefreshing=true, enqueues
    reqs[1].flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );

    // Still only one refresh call
    expect(refreshCallCount).toBe(1);

    // Now resolve the refresh
    refreshSubject.next('new-token-456');
    refreshSubject.complete();

    tick(0);

    // Both retried requests should now be pending
    const retried = httpMock.match((r) =>
      r.url === 'http://localhost:8000/api/rooms' ||
      r.url === 'http://localhost:8000/api/documents'
    );
    retried.forEach(r => r.flush([]));

    tick(0);

    // Both requests completed and refresh was called only once
    expect(refreshCallCount).toBe(1);
    expect(completedRequests).toBe(2);
  }));

  // Test 5 (RF-8): If refresh fails, navigate to /auth/login
  it('deberia navegar a /auth/login y no reintentar si el refresh falla', (done) => {
    spyOn(authService, 'refresh$').and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }))
    );
    spyOn(router, 'navigate');

    http.get('http://localhost:8000/api/homes').subscribe({
      next: () => done.fail('Expected error'),
      error: () => {
        expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
        expect(authService.refresh$).toHaveBeenCalledTimes(1);
        done();
      }
    });

    const req = httpMock.expectOne('http://localhost:8000/api/homes');
    req.flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );
  });
});
