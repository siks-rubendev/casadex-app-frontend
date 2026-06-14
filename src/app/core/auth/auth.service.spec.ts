import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { TokenResponse, UserResponse } from './auth.model';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [provideRouter([])]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('accessToken signal starts as null', () => {
    expect(service.accessToken()).toBeNull();
  });

  describe('login$()', () => {
    it('should store token in signal on success', () => {
      const mockResponse: TokenResponse = {
        access_token: 'test-jwt-token',
        token_type: 'bearer'
      };

      let result: TokenResponse | undefined;
      service.login$({ email: 'user@test.com', password: 'pass123' }).subscribe(r => {
        result = r;
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.withCredentials).toBeTrue();
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
      expect(service.accessToken()).toBe('test-jwt-token');
    });

    it('should propagate error on failure', () => {
      let errorReceived = false;
      service.login$({ email: 'user@test.com', password: 'wrong' }).subscribe({
        next: () => fail('Expected error'),
        error: () => { errorReceived = true; }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

      expect(errorReceived).toBeTrue();
      expect(service.accessToken()).toBeNull();
    });
  });

  describe('register$()', () => {
    it('should call refresh$ after register and store token', () => {
      const mockUser: UserResponse = {
        id: 'user-id-1',
        email: 'new@test.com',
        name: 'New User',
        created_at: '2026-01-01T00:00:00Z'
      };
      const mockToken: TokenResponse = {
        access_token: 'new-user-token',
        token_type: 'bearer'
      };

      let result: UserResponse | undefined;
      service.register$({ name: 'New User', email: 'new@test.com', password: 'password123' }).subscribe(r => {
        result = r;
      });

      // First call: register
      const registerReq = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
      expect(registerReq.request.method).toBe('POST');
      expect(registerReq.request.withCredentials).toBeTrue();
      registerReq.flush(mockUser, { status: 201, statusText: 'Created' });

      // Second call: refresh$ (triggered after register)
      const refreshReq = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      expect(refreshReq.request.method).toBe('POST');
      refreshReq.flush(mockToken);

      expect(result).toEqual(mockUser);
      expect(service.accessToken()).toBe('new-user-token');
    });

    it('should propagate error if register fails', () => {
      let errorReceived = false;
      service.register$({ name: 'User', email: 'existing@test.com', password: 'password123' }).subscribe({
        next: () => fail('Expected error'),
        error: () => { errorReceived = true; }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
      req.flush({ message: 'Conflict' }, { status: 409, statusText: 'Conflict' });

      expect(errorReceived).toBeTrue();
    });
  });

  describe('logout$()', () => {
    it('should set token to null after successful login followed by logout', () => {
      // First login to set the token
      service.login$({ email: 'u@t.com', password: 'p' }).subscribe();
      const loginReq = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      loginReq.flush({ access_token: 'active-token', token_type: 'bearer' });

      expect(service.accessToken()).toBe('active-token');

      // Now logout
      service.logout$().subscribe();
      const logoutReq = httpMock.expectOne(`${environment.apiUrl}/auth/logout`);
      expect(logoutReq.request.method).toBe('POST');
      logoutReq.flush(null, { status: 204, statusText: 'No Content' });

      expect(service.accessToken()).toBeNull();
    });
  });

  describe('refresh$()', () => {
    it('should update signal with new token on success', () => {
      const mockToken: TokenResponse = {
        access_token: 'refreshed-token',
        token_type: 'bearer'
      };

      let resultToken: string | undefined;
      service.refresh$().subscribe(t => { resultToken = t; });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      expect(req.request.method).toBe('POST');
      expect(req.request.withCredentials).toBeTrue();
      req.flush(mockToken);

      expect(resultToken).toBe('refreshed-token');
      expect(service.accessToken()).toBe('refreshed-token');
    });

    it('should propagate error if refresh fails', () => {
      let errorReceived = false;
      service.refresh$().subscribe({
        next: () => fail('Expected error'),
        error: () => { errorReceived = true; }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

      expect(errorReceived).toBeTrue();
    });
  });

  describe('initializeAuth$()', () => {
    it('should resolve without error even if refresh fails', async () => {
      let resolved = false;
      const promise = service.initializeAuth$().then(() => { resolved = true; });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

      await promise;
      expect(resolved).toBeTrue();
      expect(service.accessToken()).toBeNull();
    });

    it('should set token if refresh succeeds during initialization', async () => {
      const promise = service.initializeAuth$();

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      req.flush({ access_token: 'init-token', token_type: 'bearer' });

      await promise;
      expect(service.accessToken()).toBe('init-token');
    });
  });
});
