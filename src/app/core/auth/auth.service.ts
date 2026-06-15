import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, lastValueFrom, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  UserResponse
} from './auth.model';
import { HomeContextService } from '../home-context/home-context.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // WritableSignal exposed as WritableSignal for backward compatibility with JwtInterceptor
  // which calls auth.accessToken.set(). The spec contract says Signal<string | null>,
  // but the scaffold interceptor uses .set() directly.
  readonly accessToken: WritableSignal<string | null> = signal<string | null>(null);

  // Used by JwtInterceptor (scaffold compatibility)
  isRefreshing = false;
  readonly refreshSubject$ = new BehaviorSubject<string | null>(null);

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly homeCtx = inject(HomeContextService);

  private get apiUrl(): string {
    return environment.apiUrl;
  }

  login$(body: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${this.apiUrl}/auth/login`, body, {
        withCredentials: true
      })
      .pipe(
        tap(response => {
          this.accessToken.set(response.access_token);
        })
      );
  }

  register$(body: RegisterRequest): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${this.apiUrl}/auth/register`, body, {
        withCredentials: true
      })
      .pipe(
        switchMap(userResponse =>
          this.refresh$().pipe(
            map(() => userResponse)
          )
        )
      );
  }

  logout$(): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/auth/logout`, null, {
        withCredentials: true
      })
      .pipe(
        tap(() => {
          this.accessToken.set(null);
          this.homeCtx.clearState();
          this.router.navigate(['/auth/login']);
        }),
        catchError(_err => {
          this.accessToken.set(null);
          this.homeCtx.clearState();
          this.router.navigate(['/auth/login']);
          return of(undefined as void);
        })
      );
  }

  refresh$(): Observable<string> {
    return this.http
      .post<TokenResponse>(`${this.apiUrl}/auth/refresh`, null, {
        withCredentials: true
      })
      .pipe(
        map(response => response.access_token),
        tap(token => {
          this.accessToken.set(token);
        })
      );
  }

  // Compatible with APP_INITIALIZER
  initializeAuth$(): Promise<void> {
    return lastValueFrom(
      this.refresh$().pipe(
        catchError(() => of(null))
      )
    ).then(() => {});
  }

  // Kept for backward compatibility with JwtInterceptor (scaffold calls auth.logout())
  logout(): void {
    this.accessToken.set(null);
  }
}
