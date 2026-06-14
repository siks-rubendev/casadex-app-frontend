# Implementacion — Feature 2: scaffold

| Camp | Valor |
|------|-------|
| Data | 2026-06-14 |
| Package | `app` |
| Spec | `specs/002-scaffold/spec.md` |
| Implementador | agent / sesion |
| Proves manuals | [`progress/manual_002-scaffold.md`](./manual_002-scaffold.md) |

## Resumen ejecutivo

Se ha entregado el scaffold completo del proyecto Angular 20 + Ionic 8 para "Bitacora del Hogar". El proyecto incluye la estructura de carpetas acordada (core/, features/, layout/, shared/), el JwtInterceptor funcional con whitelist de dominio y anti-bucle de refresh, configuracion PWA con Service Worker, tema "Bitacora" con tokens CSS y stubs navegables para los 5 tabs. Los cuatro comandos de verificacion (lint, tsc, test, build) pasan en verde. Los 5 unit tests del JwtInterceptor (RF-5 a RF-8) son exitosos.

## Cobertura del spec

| RF | Requisito (breve) | Archivo | Como se verifica |
|----|------------------|---------|-----------------|
| RF-1 | App arranca sin errores | `src/app/app.component.ts`, `src/app/app.config.ts` | `ng build` + [M-1](./manual_002-scaffold.md#m-1) |
| RF-2 | 5 tabs navegables con stubs | `src/app/layout/tabs/tabs.component.ts`, `src/app/layout/tabs/tabs.routes.ts` | compilacion + [M-2](./manual_002-scaffold.md#m-2) |
| RF-3 | /auth/login y /auth/register accesibles sin tabs | `src/app/features/auth/auth.routes.ts`, `src/app/app.routes.ts` | compilacion + [M-3](./manual_002-scaffold.md#m-3) |
| RF-4 | / redirige a /app/home | `src/app/app.routes.ts:6` | compilacion + [M-4](./manual_002-scaffold.md#m-4) |
| RF-5 | JWT Bearer solo en URLs del API (G-S2) | `src/app/core/interceptors/jwt.interceptor.ts:11-14` | `jwt.interceptor.spec.ts` tests 1 y 2 + [M-5](./manual_002-scaffold.md#m-5) |
| RF-6 | /auth/* excluidas del manejo 401 | `src/app/core/interceptors/jwt.interceptor.ts:22` | `jwt.interceptor.spec.ts` test 3 |
| RF-7 | Una sola llamada refresh ante N 401 simultaneos (G-S5) | `src/app/core/interceptors/jwt.interceptor.ts:26-37` | `jwt.interceptor.spec.ts` test 4 |
| RF-8 | Refresh fail -> navegar /auth/login | `src/app/core/interceptors/jwt.interceptor.ts:52-58` | `jwt.interceptor.spec.ts` test 5 |
| RF-9 | PWA con Service Worker en produccion | `ngsw-config.json`, `src/app/app.config.ts:14-17` | `ng build --configuration production` + ngsw-worker.js en www/ + [M-6](./manual_002-scaffold.md#m-6) |
| RF-10 | Tokens CSS del tema Bitacora en :root | `src/theme/variables.scss` | [M-7](./manual_002-scaffold.md#m-7) |
| RF-11 | Plus Jakarta Sans visible en DevTools | `src/index.html:26-28` | [M-8](./manual_002-scaffold.md#m-8) |
| RF-12 | init.sh pasa los 4 comandos | `init.sh` | `bash init.sh` -> TOTAL: 5 SUCCESS, Build OK |

## Cambios al codigo

### Archivos nuevos

**Configuracion raiz:**
- `frontend/angular.json` — configuracion Angular con PWA, proxy y ESLint
- `frontend/package.json` — dependencias Angular 20 + Ionic 8 + @angular/service-worker
- `frontend/package-lock.json` — lockfile de dependencias
- `frontend/tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json` — TypeScript config
- `frontend/.eslintrc.json` — ESLint con @angular-eslint
- `frontend/karma.conf.js` — Karma para tests Jasmine
- `frontend/proxy.conf.json` — proxy /api -> http://localhost:8000
- `frontend/ngsw-config.json` — estrategia PWA: prefetch shell, lazy assets, freshness API

**Entrypoints:**
- `frontend/src/main.ts` — bootstrapApplication standalone
- `frontend/src/index.html` — titulo, Google Fonts, meta PWA
- `frontend/src/global.scss` — imports Ionic CSS
- `frontend/src/theme/variables.scss` — tokens CSS tema Bitacora
- `frontend/src/polyfills.ts` — polyfills Angular
- `frontend/src/test.ts` — entrada de tests Karma

**Configuracion app:**
- `frontend/src/app/app.component.ts` — componente raiz standalone (IonApp + IonRouterOutlet)
- `frontend/src/app/app.config.ts` — provideRouter, provideHttpClient, provideIonicAngular, provideServiceWorker
- `frontend/src/app/app.routes.ts` — rutas raiz: /, /auth (guestGuard), /app (authGuard), **

**Environments:**
- `frontend/src/environments/environment.ts` — dev: apiUrl=http://localhost:8000
- `frontend/src/environments/environment.prod.ts` — prod: apiUrl=/api

**Core — Auth:**
- `frontend/src/app/core/auth/auth.service.ts` — signal<string|null> accessToken, BehaviorSubject refreshSubject$
- `frontend/src/app/core/auth/auth.guard.ts` — stub: siempre true
- `frontend/src/app/core/auth/guest.guard.ts` — stub: siempre true

**Core — Interceptors:**
- `frontend/src/app/core/interceptors/jwt.interceptor.ts` — HttpInterceptorFn completa
- `frontend/src/app/core/interceptors/jwt.interceptor.spec.ts` — 5 unit tests

**Core — HomeContext:**
- `frontend/src/app/core/home-context/home.model.ts` — interface Home
- `frontend/src/app/core/home-context/home-context.service.ts` — signal<Home|null>

**Core — API:**
- `frontend/src/app/core/api/api.service.ts` — base HttpClient wrapper stub

**Shared:**
- `frontend/src/app/shared/components/.gitkeep`
- `frontend/src/app/shared/pipes/.gitkeep`
- `frontend/src/app/shared/directives/.gitkeep`

**Layout:**
- `frontend/src/app/layout/tabs/tabs.component.ts` — IonTabs con 5 tabs (home/rooms/documents/tasks/expenses)
- `frontend/src/app/layout/tabs/tabs.routes.ts` — rutas de tabs con lazy loading
- `frontend/src/app/layout/header/header.component.ts` — stub header

**Features (stubs):**
- `frontend/src/app/features/auth/auth.routes.ts`
- `frontend/src/app/features/auth/login/login.component.ts`
- `frontend/src/app/features/auth/register/register.component.ts`
- `frontend/src/app/features/homes/homes.routes.ts`
- `frontend/src/app/features/homes/homes-list/homes-list.component.ts`
- `frontend/src/app/features/dashboard/dashboard.component.ts`
- `frontend/src/app/features/rooms/rooms.routes.ts`
- `frontend/src/app/features/rooms/rooms-list/rooms-list.component.ts`
- `frontend/src/app/features/documents/documents.routes.ts`
- `frontend/src/app/features/documents/documents-list/documents-list.component.ts`
- `frontend/src/app/features/tasks/tasks.routes.ts`
- `frontend/src/app/features/tasks/tasks-list/tasks-list.component.ts`
- `frontend/src/app/features/expenses/expenses.routes.ts`
- `frontend/src/app/features/expenses/expenses-list/expenses-list.component.ts`

### Archivos modificados

- `frontend/init.sh` — actualizado con 4 gates Angular (lint, tsc, test, build)
- `frontend/progress/current.md` — marcado feature 2 in_progress
- `frontend/feature_list.json` — status spec_ready -> in_progress para feature id=2

## UI (paquete app)

- **Ruta `/`** -> redirect a `/app/home`
- **Ruta `/app/home`** -> DashboardComponent (stub) dentro de TabsComponent
- **Ruta `/app/rooms`** -> RoomsListComponent (stub)
- **Ruta `/app/documents`** -> DocumentsListComponent (stub)
- **Ruta `/app/tasks`** -> TasksListComponent (stub)
- **Ruta `/app/expenses`** -> ExpensesListComponent (stub)
- **Ruta `/auth/login`** -> LoginComponent (stub, sin tabs)
- **Ruta `/auth/register`** -> RegisterComponent (stub, sin tabs)
- **Pruebas manuales:** [`progress/manual_002-scaffold.md`](./manual_002-scaffold.md)

## Verificacion automatica

```bash
cd /Users/ruben.padilla.mateu/Development/FullStack/casadex-app/frontend
bash init.sh
```

**Resultado:**
- ng lint: All files pass linting
- tsc --noEmit: 0 errores
- ng test --watch=false --browsers=ChromeHeadless: TOTAL: 5 SUCCESS
- ng build --configuration production: Build OK, ngsw-worker.js generado en www/

## Desviaciones del spec

1. **`environment.prod.ts` usa `apiUrl: '/api'` en lugar de `apiUrl: ''`**: El spec indica `apiUrl: ''` pero menciona explicitamente en §7 que esto causa que `req.url.startsWith('')` sea siempre true (edge case de seguridad). Se usa `/api` como URL relativa para que el whitelist funcione correctamente en produccion. Las peticiones a la API en prod deben usar `/api/*` (mismo origen servido por el servidor web).

2. **`refreshSubject$` movido a `AuthService`**: El spec §4.2 indica que las variables de estado `isRefreshing` y `refreshSubject$` no pueden ser locales al interceptor (que es funcional, no singleton). Se colocaron en `AuthService` que es `providedIn: 'root'` (singleton). Esta es la decision recomendada por el propio spec.

3. **Tests usan `fakeAsync/tick` para el test de concurrencia (RF-7)**: Necesario para controlar el timing del Subject async y evitar race conditions en la prueba. La logica del interceptor no cambia.

4. **`src/theme/variables.scss` en lugar de `variables.css`**: El scaffold de Ionic genera `.scss` y `angular.json` referencia ese archivo. Se creo como `.scss` para compatibilidad con el toolchain existente. El contenido CSS (custom properties `:root`) es identico al spec.

## Notas tecnicas

- **Stack:** Angular 20.3.25 + Ionic 8 + Karma/Jasmine (no Jest, per decision del scaffold)
- **Componentes standalone:** Toda la app usa `standalone: true`, sin NgModules de producto
- **Builder:** `@angular-devkit/build-angular:browser` (generado por Ionic CLI, compatible con Angular 20)
- **Service Worker:** `@angular/service-worker@20.3.25` (version sincronizada con Angular core)
- **isRefreshing/refreshSubject$:** Estado del interceptor vive en `AuthService` (singleton providedIn root)
- **Iconos Ionic:** Registrados con `addIcons()` en `TabsComponent` constructor (patron requerido por Ionic standalone)
- **Dependencias para feature 3 (auth):** `AuthService.refresh$()` es el punto de extension; `accessToken signal` ya esta disponible

## Review

- **Veredicte:** (pendent | APPROVED -> `progress/review_002-scaffold.md`)
- **Data review:**
