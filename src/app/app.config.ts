import { APP_INITIALIZER, ApplicationConfig, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { AuthService } from './core/auth/auth.service';
import { HomeContextService } from './core/home-context/home-context.service';

/**
 * Initializes the app: refreshes the auth token, then loads homes if authenticated.
 * Runs as a single APP_INITIALIZER to guarantee correct ordering.
 */
function initializeApp(auth: AuthService, homeCtx: HomeContextService): () => Promise<void> {
  return async () => {
    await auth.initializeAuth$();
    if (auth.accessToken() !== null) {
      await homeCtx.loadHomes();
    }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideIonicAngular({}),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [AuthService, HomeContextService],
      multi: true
    }
  ]
};
