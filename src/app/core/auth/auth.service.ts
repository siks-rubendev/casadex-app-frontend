import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly accessToken = signal<string | null>(null);
  isRefreshing = false;
  readonly refreshSubject$ = new BehaviorSubject<string | null>(null);

  private readonly http = inject(HttpClient);

  refresh$(): Observable<string> {
    // Se implementa en feature 3
    return throwError(() => new Error('Not implemented'));
  }

  logout(): void {
    this.accessToken.set(null);
  }
}
