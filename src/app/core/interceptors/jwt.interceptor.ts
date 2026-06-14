import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environment';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // 1. Whitelist de dominio (G-S2): solo añadir Bearer si la URL es del API
  const apiUrl = environment.apiUrl;
  if (!apiUrl || !req.url.startsWith(apiUrl)) {
    return next(req);
  }

  // 2. Inyectar token si existe
  const token = auth.accessToken();
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  // 3. Manejar 401 (excluir rutas /auth/*)
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || req.url.includes('/auth/')) {
        return throwError(() => error);
      }

      // 4. Anti-bucle (G-S5): si ya hay refresh en curso, encolar
      if (auth.isRefreshing) {
        return auth.refreshSubject$.pipe(
          filter((t): t is string => t !== null),
          take(1),
          switchMap(newToken => {
            const retryReq = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` }
            });
            return next(retryReq);
          })
        );
      }

      // 5. Iniciar refresh una sola vez
      auth.isRefreshing = true;
      auth.refreshSubject$.next(null);

      return auth.refresh$().pipe(
        switchMap(newToken => {
          auth.isRefreshing = false;
          auth.accessToken.set(newToken);
          auth.refreshSubject$.next(newToken);
          const retryReq = req.clone({
            setHeaders: { Authorization: `Bearer ${newToken}` }
          });
          return next(retryReq);
        }),
        catchError(refreshError => {
          auth.isRefreshing = false;
          auth.refreshSubject$.next(null);
          auth.logout();
          router.navigate(['/auth/login']);
          return throwError(() => refreshError);
        })
      );
    })
  );
};
