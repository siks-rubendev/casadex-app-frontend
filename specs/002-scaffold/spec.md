# Spec — 002-scaffold: Scaffold del proyecto Angular + Ionic

- **Feature id:** 2
- **Estado del spec:** spec_ready
- **Spec de proyecto:** [`../PROJECT.md`](../PROJECT.md)
- **Referencia visual:** no aplica (no hay superficie de UI funcional en esta feature; solo estructura y stubs).

## 1. Contexto y objetivo

El scaffold es la base estructural sobre la que se construyen todas las features del MVP. Sin él, ningún otro agente puede empezar: no existe proyecto Angular, no existe routing, no existe el interceptor de seguridad ni el tema visual. Esta feature entrega un proyecto Angular + Ionic completamente inicializado, con la estructura de carpetas acordada en `PROJECT.md §5`, el `JwtInterceptor` completamente funcional (los requisitos G-S2 y G-S5 del guard ya están cerrados en `PROJECT.md §8`), la configuración PWA, el tema "Bitácora" y los stubs necesarios para que el proyecto compile y navegue sin errores. El resultado es un repositorio en verde: `ng lint`, `tsc --noEmit`, `ng test` y `ng build --configuration production` pasan todos.

## 2. Alcance

**Entra:**
- Inicialización del proyecto Angular (latest stable, >=18) + Ionic Framework (>=8) con standalone components.
- Estructura de carpetas `src/app/core/`, `shared/`, `features/`, `layout/` con todos los subdirectorios acordados.
- `JwtInterceptor` completamente funcional: whitelist de dominio, manejo de 401 con flag `isRefreshing`, exclusión de rutas `/auth/*`.
- `environment.ts` y `environment.prod.ts` con `apiUrl`.
- `proxy.conf.json` para desarrollo local.
- Configuración PWA con `@angular/pwa` y `ngsw-config.json`.
- Tema "Bitácora": `src/theme/variables.css` con todos los tokens de color de `PROJECT.md §9`. Import de `Plus Jakarta Sans` y `JetBrains Mono` en `index.html`.
- Routing raíz en `app.routes.ts` con lazy loading, guard stub y redirect.
- `IonTabs` en `layout/tabs/` con 5 tabs apuntando a stubs de cada feature.
- `HomeContextService` stub con `activeHome = signal<Home | null>(null)`.
- `AuthService` stub con `accessToken = signal<string | null>(null)`.
- Guards `authGuard` y `guestGuard` stubs (siempre permiten el paso en scaffold).
- `init.sh` actualizado con los cuatro comandos de verificación.
- Unit tests del `JwtInterceptor` con los tres casos descritos en §6.

**NO entra (explícito):**
- Ninguna pantalla funcional de producto (login, rooms, documents, tasks, expenses, dashboard). Solo stubs con texto plano.
- Lógica real de autenticación (se implementa en feature 3).
- Lógica real del `HomeContextService` (se implementa en feature 4).
- Comunicación real con el backend.
- Notificaciones push, SSR, empaquetado con Capacitor.
- Tema oscuro.
- Estrategia de caché de datos de API en el Service Worker.
- Tests E2E.

## 3. Requisitos funcionales

- **RF-1** — La aplicación arranca con `ng serve` y muestra el layout de 5 tabs sin errores en la consola del navegador (ni errores de compilación ni runtime).
- **RF-2** — Los 5 tabs (Inicio, Estancias, Documentos, Mantenimiento, Gastos) son navegables. Cada tab muestra un stub de página con texto identificativo y no produce error de routing.
- **RF-3** — Las rutas `/auth/login` y `/auth/register` son accesibles directamente y muestran un stub de pantalla sin el layout de tabs.
- **RF-4** — La URL raíz `/` redirige automáticamente a `/app/home`.
- **RF-5** — El `JwtInterceptor` añade el header `Authorization: Bearer <token>` únicamente cuando la URL de la petición comienza con el valor de `environment.apiUrl`. Cualquier petición a un dominio distinto sale sin ese header.
- **RF-6** — El `JwtInterceptor` excluye las rutas `/auth/*` del manejo de respuestas 401: si una petición a `/auth/*` devuelve 401, el interceptor la deja pasar sin intentar el refresh.
- **RF-7** — Ante múltiples respuestas 401 simultáneas a rutas no `/auth/*`, el interceptor intenta el refresh **una sola vez**. Las peticiones concurrentes que reciben 401 mientras el refresh está en curso se encolan y se reintentan con el nuevo token, sin lanzar llamadas adicionales a `/auth/refresh`.
- **RF-8** — Si el refresh falla (respuesta de error en `POST /auth/refresh`), el interceptor redirige al usuario a `/auth/login` y no reintenta.
- **RF-9** — La app está registrada como PWA: el Service Worker de `@angular/pwa` se activa en producción y la app pasa el checklist básico de Lighthouse PWA (registrable, instalable, HTTPS en prod).
- **RF-10** — Los tokens CSS de color del tema "Bitácora" (terracota, pizarra, crema, verde salvia, ámbar y sus variantes) están definidos en `src/theme/variables.css` como custom properties de Ionic y se aplican visualmente en los tabs y el layout.
- **RF-11** — La fuente `Plus Jakarta Sans` se carga desde Google Fonts y es la fuente visible en todo el layout (tabs, headers, texto de stubs).
- **RF-12** — El proyecto supera los cuatro comandos de `init.sh` sin errores: `ng lint`, `tsc --noEmit`, `ng test --watch=false --browsers=ChromeHeadless`, `ng build --configuration production`.

## 4. Diseño propuesto

- **Paquete / capa:** `app`
- **Capas afectadas:** `core/`, `layout/`, `features/` (stubs), `shared/` (vacío pero creado), configuración raíz (`src/`, `angular.json`, `package.json`).

### 4.1 Lista exhaustiva de ficheros a crear

Rutas relativas al paquete `frontend/` (raíz donde vive `angular.json`):

```
# Configuración raíz del proyecto
angular.json
package.json
tsconfig.json
tsconfig.app.json
tsconfig.spec.json
.eslintrc.json                         (o eslint.config.mjs si Angular >=18.2)
proxy.conf.json
ngsw-config.json
init.sh                                (actualizado)

# Entrypoint
src/main.ts
src/index.html
src/styles.css
src/theme/variables.css

# Configuración de la app
src/app/app.config.ts
src/app/app.routes.ts

# Environments
src/environments/environment.ts
src/environments/environment.prod.ts

# Core — Auth
src/app/core/auth/auth.service.ts
src/app/core/auth/auth.guard.ts        (authGuard stub)
src/app/core/auth/guest.guard.ts       (guestGuard stub)

# Core — Interceptors
src/app/core/interceptors/jwt.interceptor.ts
src/app/core/interceptors/jwt.interceptor.spec.ts

# Core — HomeContext
src/app/core/home-context/home-context.service.ts
src/app/core/home-context/home.model.ts

# Core — API (base)
src/app/core/api/api.service.ts        (wrapper HttpClient — opcional, puede quedar vacío en scaffold)

# Shared (carpetas creadas, sin componentes reales aún)
src/app/shared/components/.gitkeep
src/app/shared/pipes/.gitkeep
src/app/shared/directives/.gitkeep

# Layout — Tabs
src/app/layout/tabs/tabs.component.ts
src/app/layout/tabs/tabs.routes.ts

# Layout — Header
src/app/layout/header/header.component.ts

# Features — Auth (stub)
src/app/features/auth/auth.routes.ts
src/app/features/auth/login/login.component.ts
src/app/features/auth/register/register.component.ts

# Features — Homes (stub vacío)
src/app/features/homes/homes.routes.ts
src/app/features/homes/homes-list/homes-list.component.ts

# Features — Dashboard (tab Inicio, stub)
src/app/features/dashboard/dashboard.component.ts

# Features — Rooms (stub)
src/app/features/rooms/rooms.routes.ts
src/app/features/rooms/rooms-list/rooms-list.component.ts

# Features — Documents (stub)
src/app/features/documents/documents.routes.ts
src/app/features/documents/documents-list/documents-list.component.ts

# Features — Tasks (stub)
src/app/features/tasks/tasks.routes.ts
src/app/features/tasks/tasks-list/tasks-list.component.ts

# Features — Expenses (stub)
src/app/features/expenses/expenses.routes.ts
src/app/features/expenses/expenses-list/expenses-list.component.ts
```

### 4.2 Contrato de `JwtInterceptor` (lógica completa)

El interceptor se implementa como `HttpInterceptorFn` (API funcional de Angular, sin clase).

Pseudocódigo de la lógica:

```
JwtInterceptor(req, next):

  // 1. Whitelist de dominio (G-S2)
  SI req.url NO empieza por environment.apiUrl:
    RETORNAR next(req)          // petición externa: sale SIN token

  // 2. Inyección del token en peticiones al dominio API
  token = inject(AuthService).accessToken()   // Signal<string | null>
  SI token != null:
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })

  // 3. Manejo de 401 (solo para rutas NO /auth/*)
  RETORNAR next(req).pipe(
    catchError(error =>
      SI error.status == 401 Y req.url NO contiene '/auth/':

        // 4. Anti-bucle (G-S5): encolar si ya hay refresh en curso
        SI isRefreshing == true:
          RETORNAR refreshSubject$.pipe(
            filter(token => token != null),
            take(1),
            switchMap(token => {
              req2 = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
              RETORNAR next(req2)
            })
          )

        // 5. Iniciar refresh (solo una vez)
        isRefreshing = true
        refreshSubject$.next(null)

        RETORNAR inject(AuthService).refresh$().pipe(
          switchMap(newToken => {
            isRefreshing = false
            refreshSubject$.next(newToken)
            req2 = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } })
            RETORNAR next(req2)
          }),
          catchError(refreshError => {
            isRefreshing = false
            refreshSubject$.next(null)
            inject(Router).navigate(['/auth/login'])
            RETORNAR throwError(() => refreshError)
          })
        )

      SINO:
        RETORNAR throwError(() => error)
    )
  )
```

Variables de estado compartidas entre llamadas del interceptor:
- `isRefreshing: boolean` — inicializado a `false`.
- `refreshSubject$: BehaviorSubject<string | null>` — inicializado con `null`. Emite el nuevo token cuando el refresh resuelve, o `null` cuando falla / está en curso.

Nota de implementación: dado que `HttpInterceptorFn` es una función y no una clase singleton, `isRefreshing` y `refreshSubject$` deben vivir en `AuthService` o en un closure de módulo, no como variables locales de la función, para que el estado se comparta entre instancias paralelas del interceptor.

### 4.3 Estructura de `app.routes.ts`

```typescript
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'app/home',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    canActivate: [guestGuard],          // stub: siempre true en scaffold
    loadChildren: () =>
      import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'app',
    canActivate: [authGuard],           // stub: siempre true en scaffold
    loadChildren: () =>
      import('./layout/tabs/tabs.routes').then(m => m.TABS_ROUTES)
  },
  {
    path: '**',
    redirectTo: 'app/home'
  }
];
```

### 4.4 Estructura de `layout/tabs/tabs.routes.ts`

```typescript
export const TABS_ROUTES: Routes = [
  {
    path: '',
    component: TabsComponent,
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('../../features/dashboard/dashboard.component')
            .then(m => m.DashboardComponent)
      },
      {
        path: 'rooms',
        loadChildren: () =>
          import('../../features/rooms/rooms.routes').then(m => m.ROOMS_ROUTES)
      },
      {
        path: 'documents',
        loadChildren: () =>
          import('../../features/documents/documents.routes')
            .then(m => m.DOCUMENTS_ROUTES)
      },
      {
        path: 'tasks',
        loadChildren: () =>
          import('../../features/tasks/tasks.routes').then(m => m.TASKS_ROUTES)
      },
      {
        path: 'expenses',
        loadChildren: () =>
          import('../../features/expenses/expenses.routes')
            .then(m => m.EXPENSES_ROUTES)
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  }
];
```

### 4.5 `IonTabs` en `layout/tabs/tabs.component.ts`

El componente usa `IonTabs`, `IonTabBar` y `IonTabButton` de `@ionic/angular/standalone`. Cada tab tiene:
- Icono Ionicons en variante `outline` por defecto; la tab activa usa la variante sin sufijo (filled) mediante `[selected]` o la directiva CSS `:not([aria-selected="false"])` que Ionic aplica automáticamente.
- Label corto en español.
- Color de tab activa: `--color-secondary` (pizarra), no primario.

Tabs:
| tab | icon (outline / filled) | label |
|-----|-------------------------|-------|
| home | `home-outline` / `home` | Inicio |
| rooms | `business-outline` / `business` | Estancias |
| documents | `document-text-outline` / `document-text` | Documentos |
| tasks | `construct-outline` / `construct` | Mantenimiento |
| expenses | `wallet-outline` / `wallet` | Gastos |

### 4.6 `environments/`

```typescript
// environment.ts (desarrollo)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000'
};

// environment.prod.ts (producción)
export const environment = {
  production: true,
  apiUrl: ''   // relativo; el servidor sirve la API en el mismo dominio
};
```

### 4.7 `proxy.conf.json`

```json
{
  "/api": {
    "target": "http://localhost:8000",
    "secure": false,
    "changeOrigin": true
  }
}
```

Referenciado en `angular.json` bajo `projects.<name>.architect.serve.options.proxyConfig`.

### 4.8 `ngsw-config.json` (estrategia PWA)

```json
{
  "$schema": "./node_modules/@angular/service-worker/config/schema.json",
  "index": "/index.html",
  "assetGroups": [
    {
      "name": "app-shell",
      "installMode": "prefetch",
      "updateMode": "prefetch",
      "resources": {
        "files": ["/favicon.ico", "/index.html", "/*.css", "/*.js"]
      }
    },
    {
      "name": "assets",
      "installMode": "lazy",
      "updateMode": "prefetch",
      "resources": {
        "files": ["/assets/**", "/*.(svg|cur|jpg|jpeg|png|apng|webp|avif|gif|otf|ttf|woff|woff2)"]
      }
    }
  ],
  "dataGroups": [
    {
      "name": "api-freshness",
      "urls": ["/api/**"],
      "cacheConfig": {
        "strategy": "freshness",
        "maxSize": 0,
        "maxAge": "0u",
        "timeout": "3s"
      }
    }
  ]
}
```

La estrategia `freshness` para `/api/**` implica que el Service Worker siempre intenta la red primero; si la red falla en el timeout, devuelve caché (sin datos en MVP, pero la entrada existe para no requerir cambiar el archivo más adelante). Los assets estáticos usan `performance` (prefetch).

### 4.9 `src/theme/variables.css`

El archivo extiende las variables de Ionic con los tokens del tema "Bitácora" (PROJECT.md §9):

```css
:root {
  --ion-color-primary: #E07A5F;
  --ion-color-primary-shade: #C4624A;
  --ion-color-primary-tint: #F2A08E;

  --ion-color-secondary: #3D405B;
  --ion-color-secondary-shade: #2D2F43;
  --ion-color-secondary-tint: #6B6F8C;

  /* Accent / success */
  --ion-color-success: #81B29A;

  /* Warning */
  --ion-color-warning: #F2CC8F;

  /* Danger (mismo que primary con opacidad para vencidas) */
  --ion-color-danger: #E07A5F;

  /* Background y superficie */
  --ion-background-color: #FAF7F2;
  --ion-item-background: #FFFFFF;
  --ion-card-background: #FFFFFF;

  /* Texto */
  --ion-text-color: #2D2D2D;
  --ion-color-text-muted: #8A8A8A;

  /* Tipografía */
  --ion-font-family: 'Plus Jakarta Sans', system-ui, sans-serif;

  /* Forma y espacio */
  --ion-border-radius: 16px;

  /* Tokens semánticos propios (no de Ionic) */
  --color-primary: #E07A5F;
  --color-primary-shade: #C4624A;
  --color-primary-tint: #F2A08E;
  --color-secondary: #3D405B;
  --color-secondary-tint: #6B6F8C;
  --color-accent: #81B29A;
  --color-warning: #F2CC8F;
  --color-danger: #E07A5F;
  --color-background: #FAF7F2;
  --color-surface: #FFFFFF;
  --color-surface-alt: #F0EDE8;
  --color-text: #2D2D2D;
  --color-text-muted: #8A8A8A;
}
```

### 4.10 `init.sh` (comandos de verificación del scaffold)

```bash
#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "==> ng lint"
npx ng lint

echo "==> tsc --noEmit"
npx tsc --noEmit

echo "==> ng test (headless, single run)"
npx ng test --watch=false --browsers=ChromeHeadless

echo "==> ng build (production)"
npx ng build --configuration production

echo "==> OK"
```

### 4.11 Modelos base

`src/app/core/home-context/home.model.ts`:
```typescript
export interface Home {
  id: string;          // UUID opaco del backend
  name: string;
  createdAt: string;   // ISO 8601
}
```

### 4.12 `app.config.ts`

Registra los proveedores raíz: `provideRouter(routes, withPreloading(NoPreloading))`, `provideHttpClient(withInterceptors([jwtInterceptor]))`, `provideIonicAngular({})`, `provideServiceWorker('ngsw-worker.js', { enabled: isDevMode() === false, registrationStrategy: 'registerWhenStable:30000' })`.

### 4.13 Comportamiento de UI en scaffold

No hay estados de carga, vacío ni error en esta feature; los stubs muestran texto estático. El layout de tabs es el único elemento observable.

| Estado | Qué ve el usuario |
|--------|-------------------|
| App arrancada | Layout de 5 tabs con icons y labels correctos; contenido stub con texto identificativo por tab |
| Navegacion entre tabs | La tab activa cambia color a pizarra (`--color-secondary`); el icono pasa de outline a filled |
| Ruta `/auth/login` | Pantalla sin tabs con texto "Login (stub)" |
| Ruta `/` | Redirige silenciosamente a `/app/home` |

## 5. Criterios de aceptación

- [ ] **CA-1 (trazado a RF-1):** `ng serve` arranca sin errores en consola del navegador. No hay errores de compilación TypeScript ni warnings de Angular.
- [ ] **CA-2 (trazado a RF-2):** Los 5 tabs son navegables. Cada uno muestra texto de stub identificativo. El routing no produce errores en consola.
- [ ] **CA-3 (trazado a RF-3):** Las rutas `/auth/login` y `/auth/register` son accesibles y muestran sus stubs sin el layout de tabs.
- [ ] **CA-4 (trazado a RF-4):** Acceder a `http://localhost:4200/` redirige a `http://localhost:4200/app/home`.
- [ ] **CA-5 (trazado a RF-5) [G-S2 OBLIGATORIO]:** El `JwtInterceptor` solo añade el header `Authorization: Bearer` cuando `req.url.startsWith(environment.apiUrl)`. Una petición `HttpClient` a cualquier URL externa (ej. `https://externo.com`) sale sin ese header. Verificado por unit test.
- [ ] **CA-6 (trazado a RF-6):** Las peticiones cuya URL contiene `/auth/` no activan el flujo de refresh ante un 401: el interceptor deja pasar el error tal cual. Verificado por unit test.
- [ ] **CA-7 (trazado a RF-7) [G-S5 OBLIGATORIO]:** Ante N peticiones simultáneas que reciben 401, el interceptor realiza exactamente **una** llamada a `/auth/refresh`. Las N-1 peticiones restantes se encolan y se reintentan con el nuevo token. Verificado por unit test con dos peticiones concurrentes mockeadas.
- [ ] **CA-8 (trazado a RF-8):** Si el refresh devuelve error, el interceptor redirige a `/auth/login` y no reintenta el refresh. Verificado por unit test.
- [ ] **CA-9 (trazado a RF-9):** En build de producción (`ng build --configuration production`), el archivo `ngsw-worker.js` está presente en `dist/`. Lighthouse PWA (CLI o DevTools) reporta que la app es registrable e instalable.
- [ ] **CA-10 (trazado a RF-10):** Las custom properties `--color-primary`, `--color-secondary`, `--color-accent`, `--color-warning`, `--color-background` y `--color-surface` son inspeccionables en el elemento `:root` con DevTools. Los tabs muestran el color de pizarra en la tab activa.
- [ ] **CA-11 (trazado a RF-11):** La fuente `Plus Jakarta Sans` aparece en la columna "Computed > font-family" de DevTools para el texto del layout de tabs.
- [ ] **CA-12 (trazado a RF-12):** Los cuatro comandos de `init.sh` terminan con código de salida 0. Ningún test falla.

## 6. Plan de tests

| RF | Unit (`*.spec.ts`) | Verificacion en navegador |
|----|--------------------|---------------------------|
| RF-5 | `jwt.interceptor.spec.ts` — caso "añade Bearer cuando URL es apiUrl": mockear `AuthService.accessToken()` retornando un token; la petición a `http://localhost:8000/api/homes` debe incluir `Authorization: Bearer <token>`. | Abrir DevTools > Network, hacer una petición a la API desde la app en dev, verificar header presente. |
| RF-5 | `jwt.interceptor.spec.ts` — caso "NO añade Bearer cuando URL es externa": petición a `https://fonts.googleapis.com/` no debe incluir `Authorization`. | Abrir DevTools > Network, verificar que las peticiones a Google Fonts no llevan el header. |
| RF-6 | `jwt.interceptor.spec.ts` — caso "excluye /auth/*": petición a `http://localhost:8000/auth/login` que retorna 401 no debe disparar ninguna llamada a `/auth/refresh`; el error se propaga tal cual. | No aplica verificación manual en scaffold (no hay pantalla de login funcional). |
| RF-7 | `jwt.interceptor.spec.ts` — caso "isRefreshing: una sola llamada a refresh ante N 401 simultáneos": lanzar dos peticiones concurrentes, ambas retornan 401 mockeado; el spy de `AuthService.refresh$()` debe haber sido llamado exactamente una vez; ambas peticiones deben resolverse con el nuevo token. | No aplica en scaffold. |
| RF-8 | `jwt.interceptor.spec.ts` — caso "refresh falla: redirige a /auth/login": `AuthService.refresh$()` retorna un error; verificar que `Router.navigate` fue llamado con `['/auth/login']` y que no hubo más llamadas a `refresh$()`. | No aplica en scaffold. |
| RF-1 | No hay unit test específico de arranque; cubierto por `ng build` sin errores. | `ng serve`, abrir `http://localhost:4200`, verificar consola limpia. |
| RF-2 | No hay unit test específico de tabs; cubierto por compilación. | Navegar entre los 5 tabs manualmente. |
| RF-3 | No hay unit test específico de routing de auth. | Acceder directamente a `http://localhost:4200/auth/login`. |
| RF-4 | No hay unit test. | Acceder a `http://localhost:4200/` y verificar redirect. |
| RF-9 | No hay unit test de PWA. | Ejecutar `npx ng build --configuration production` y después Lighthouse en Chrome. |
| RF-10 | No hay unit test de CSS. | DevTools > Elements > Computed. |
| RF-11 | No hay unit test de fuente. | DevTools > Elements > Computed > font-family. |
| RF-12 | El propio `init.sh` es el test de integración de este RF. | Ejecutar `./init.sh` y verificar salida "OK". |

### Cobertura mínima del `JwtInterceptor`

Los cinco tests del interceptor listados arriba son requisito de cierre de esta feature. El implementer no puede marcar la feature como `in_progress` → `done` sin que esos tests estén en verde. Los tests usan `HttpClientTestingModule` (o `provideHttpClientTesting()` en la API funcional) y `SpyOn` / `jasmine.createSpy` sobre los métodos de `AuthService`.

## 7. Riesgos y preguntas abiertas

- [ ] **Versión exacta Angular + Ionic:** El spec usa Angular >=18 e Ionic >=8 (Ionic 8 es compatible con Angular 18+). Si el CLI de Ionic genera el proyecto con Angular 17 o Ionic 7, el implementer debe forzar la versión correcta en `package.json` antes de continuar. Verificar compatibilidad en [https://ionicframework.com/docs/reference/versioning](https://ionicframework.com/docs/reference/versioning) al momento de crear el proyecto.
- [ ] **Conflictos de dependencias peer:** `@ionic/angular` >=8 puede requerir `@angular/core` >=18 y `rxjs` >=7.8. El implementer debe revisar el árbol de dependencias con `npm install --legacy-peer-deps` como último recurso y documentar cualquier excepción.
- [ ] **Karma vs Jest:** El CLI de Ionic CLI puede generar el proyecto con Karma/Jasmine. La decisión de usar Jest queda abierta al momento de scaffolding: si el CLI genera Karma, se acepta Karma para el MVP (los tests del spec están escritos en sintaxis agnóstica). El implementer documenta la decisión en `progress/impl_scaffold.md`.
- [ ] **`isRefreshing` como closure vs propiedad de servicio:** La implementación funcional del interceptor (`HttpInterceptorFn`) no es una clase singleton. El estado `isRefreshing` y `refreshSubject$` deben residir en `AuthService` (que sí es singleton via `providedIn: 'root'`) o en variables de módulo. El implementer elige y lo documenta.
- [ ] **`environment.apiUrl` vacío en producción:** Con `apiUrl: ''`, la condición `req.url.startsWith('')` es siempre `true`. El implementer debe manejar este edge case: si `apiUrl` está vacío, comparar con el origen del documento (`window.location.origin`) o usar una URL relativa explícita como `'/api'`. Esta decisión afecta también a los unit tests.
- [ ] **`proxy.conf.json` vs `angular.json` proxy:** Verificar que el path `/api/*` en el proxy no entre en conflicto con las rutas Angular del router. Las rutas de la app no usan el prefijo `/api`.
- [ ] **Icono de app y splash para PWA:** `@angular/pwa` requiere un `manifest.webmanifest` con iconos. El implementer puede usar el icon placeholder de Ionic o crear uno básico con el color primario. No es requisito de aceptación del scaffold que los iconos sean definitivos.

## 8. Consideraciones de seguridad

Los dos requisitos de seguridad del guard ya cerrados en `PROJECT.md §8` se traducen directamente en criterios de aceptación CA-5 y CA-7 de este spec.

- **G-S2 (dominio whitelist):** implementado como `req.url.startsWith(environment.apiUrl)` antes de añadir el header Bearer. Ninguna petición a dominios externos lleva el token. Verificado por unit test (CA-5).
- **G-S5 (anti-bucle refresh):** implementado mediante `isRefreshing` (`boolean` en `AuthService`) y `refreshSubject$` (`BehaviorSubject<string | null>`). Las rutas `/auth/*` excluidas del manejo de 401. Una sola llamada a `/auth/refresh` por ciclo de refresh. Verificado por unit test (CA-7).
- **Token en memoria:** el `AuthService` stub expone `accessToken = signal<string | null>(null)`. En scaffold el token es siempre `null`; la lógica real de autenticación (feature 3) rellenará este signal sin tocar `localStorage`.
- **No hay datos sensibles en esta feature:** el scaffold no procesa credenciales ni datos de usuario.
