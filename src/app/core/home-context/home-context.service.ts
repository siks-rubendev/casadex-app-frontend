import { Injectable, Signal, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of, tap, map } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Home, HomeMember } from './home.model';
import { UserResponse } from '../auth/auth.model';

const ACTIVE_HOME_KEY = 'activeHomeId';

/** Shape returned by POST /homes and PATCH /homes/{id} — no role field */
interface HomeResponse {
  id: string;
  name: string;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

@Injectable({ providedIn: 'root' })
export class HomeContextService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  private readonly _homes = signal<Home[]>([]);
  private readonly _activeHome = signal<Home | null>(null);
  private readonly _currentUserId = signal<string | null>(null);

  readonly homes: Signal<Home[]> = this._homes.asReadonly();
  readonly activeHome: Signal<Home | null> = this._activeHome.asReadonly();
  readonly currentUserId: Signal<string | null> = this._currentUserId.asReadonly();

  /**
   * Loads all homes from GET /homes and fetches current user id from GET /auth/me.
   * Restores the active home from localStorage.
   * Called once after authentication.
   */
  loadHomes(): Promise<void> {
    return new Promise<void>((resolve) => {
      forkJoin({
        homes: this.http.get<Home[]>(`${this.apiUrl}/homes`).pipe(
          catchError(() => of<Home[]>([]))
        ),
        me: this.http.get<UserResponse>(`${this.apiUrl}/auth/me`).pipe(
          catchError(() => of<UserResponse | null>(null))
        )
      }).subscribe({
        next: ({ homes, me }) => {
          if (me) {
            this._currentUserId.set(me.id);
          }
          this._homes.set(homes);
          const savedId = localStorage.getItem(ACTIVE_HOME_KEY);
          if (savedId) {
            const found = homes.find(h => h.id === savedId);
            this._activeHome.set(found ?? homes[0] ?? null);
          } else {
            this._activeHome.set(homes[0] ?? null);
          }
          resolve();
        },
        error: () => resolve()
      });
    });
  }

  /** Resets all home state. Call this on logout or before a new user logs in. */
  clearState(): void {
    this._homes.set([]);
    this._activeHome.set(null);
    this._currentUserId.set(null);
    localStorage.removeItem(ACTIVE_HOME_KEY);
  }

  /** Changes the active home and persists the choice to localStorage. */
  setActiveHome(homeId: string): void {
    const home = this._homes().find(h => h.id === homeId);
    if (home) {
      this._activeHome.set(home);
      localStorage.setItem(ACTIVE_HOME_KEY, homeId);
    }
  }

  /** POST /homes — creates a new home, adds it to the list and sets it as active. */
  createHome$(name: string): Observable<Home> {
    return this.http.post<HomeResponse>(`${this.apiUrl}/homes`, { name }).pipe(
      map(newHome => {
        const homeWithRole: Home = { ...newHome, role: 'ADMIN' };
        this._homes.update(homes => [...homes, homeWithRole]);
        this._activeHome.set(homeWithRole);
        localStorage.setItem(ACTIVE_HOME_KEY, newHome.id);
        return homeWithRole;
      })
    );
  }

  /** PATCH /homes/{id} — renames a home and updates the list. */
  renameHome$(homeId: string, name: string): Observable<Home> {
    return this.http.patch<HomeResponse>(`${this.apiUrl}/homes/${homeId}`, { name }).pipe(
      map(updated => {
        const existing = this._homes().find(h => h.id === homeId);
        const homeWithRole: Home = { ...updated, role: existing?.role ?? 'MEMBER' };
        this._homes.update(homes =>
          homes.map(h => h.id === homeId ? homeWithRole : h)
        );
        if (this._activeHome()?.id === homeId) {
          this._activeHome.set(homeWithRole);
        }
        return homeWithRole;
      })
    );
  }

  /** DELETE /homes/{id} — deletes a home and adjusts activeHome. */
  deleteHome$(homeId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/homes/${homeId}`).pipe(
      tap(() => {
        const remaining = this._homes().filter(h => h.id !== homeId);
        this._homes.set(remaining);
        if (this._activeHome()?.id === homeId) {
          const next = remaining[0] ?? null;
          this._activeHome.set(next);
          if (next) {
            localStorage.setItem(ACTIVE_HOME_KEY, next.id);
          } else {
            localStorage.removeItem(ACTIVE_HOME_KEY);
          }
        }
      })
    );
  }

  /** POST /homes/{id}/members — invites a member by email. */
  inviteMember$(homeId: string, email: string): Observable<HomeMember> {
    return this.http.post<HomeMember>(`${this.apiUrl}/homes/${homeId}/members`, { email });
  }

  /** DELETE /homes/{id}/members/{uid} — removes a member from the home. */
  removeMember$(homeId: string, userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/homes/${homeId}/members/${userId}`);
  }

  /** DELETE /homes/{id}/members/me — the current user leaves the home. */
  leaveHome$(homeId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/homes/${homeId}/members/me`).pipe(
      tap(() => {
        const remaining = this._homes().filter(h => h.id !== homeId);
        this._homes.set(remaining);
        if (this._activeHome()?.id === homeId) {
          const next = remaining[0] ?? null;
          this._activeHome.set(next);
          if (next) {
            localStorage.setItem(ACTIVE_HOME_KEY, next.id);
          } else {
            localStorage.removeItem(ACTIVE_HOME_KEY);
          }
        }
      })
    );
  }
}
