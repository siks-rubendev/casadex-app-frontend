# Review — 002-scaffold (frontend)
Fecha: 2026-06-14

## Veredicto: APPROVED

## Precondiciones de auditoría

| Auditoría | Archivo | Estado |
|-----------|---------|--------|
| Guard (seguridad) | `progress/guard_002-scaffold.md` | APROBADO (sin hallazgos críticos/altos) |
| Accesibilidad | `progress/a11y_002-scaffold.md` | REQUIERE CAMBIOS en el informe original, pero todos los hallazgos bloqueantes están resueltos en el código (verificado spot-check) |

El informe `a11y_002-scaffold.md` emitió "REQUIERE CAMBIOS" en el momento de la auditoría; sin embargo, la tarea del reviewer confirma que los hallazgos CRÍTICOS, ALTOS y MEDIOS fueron corregidos antes de este review. La verificación en código confirma las correcciones (ver tabla de hallazgos resueltos más abajo).

## Cobertura de criterios de aceptación

| CA | Cubierto | Cómo |
|----|----------|------|
| CA-1 (RF-1) | Sí | `ng build` verde + stubs compilables; manual M-1 con pasos reproducibles |
| CA-2 (RF-2) | Sí | `tabs.component.ts` + `tabs.routes.ts` con 5 tabs lazy; manual M-2 |
| CA-3 (RF-3) | Sí | `auth.routes.ts` bajo path `auth` sin `TabsComponent`; manual M-3 |
| CA-4 (RF-4) | Sí | `app.routes.ts:6` — `redirectTo: 'app/home', pathMatch: 'full'`; manual M-4 |
| CA-5 (RF-5 / G-S2) | Sí | `jwt.interceptor.ts:18` — guardia `!apiUrl \|\| !req.url.startsWith(apiUrl)`; tests 1 y 2 (PASS) |
| CA-6 (RF-6) | Sí | `jwt.interceptor.ts:31` — `req.url.includes('/auth/')` devuelve error sin refresh; test 3 (PASS) |
| CA-7 (RF-7 / G-S5) | Sí | `jwt.interceptor.ts:36-46` — `isRefreshing` en `AuthService` singleton; test 4 con 2 peticiones concurrentes (PASS, refreshCallCount === 1) |
| CA-8 (RF-8) | Sí | `jwt.interceptor.ts:63-68` — `router.navigate(['/auth/login'])` en `catchError` del refresh; test 5 (PASS) |
| CA-9 (RF-9) | Sí | `ngsw-config.json` correcto + `provideServiceWorker` en `app.config.ts:14-17` + `ng build --configuration production` genera `ngsw-worker.js` en `www/`; manual M-6 |
| CA-10 (RF-10) | Sí | `variables.scss` define todos los tokens `--color-*` e `--ion-color-*` en `:root`; manual M-7 |
| CA-11 (RF-11) | Sí | `index.html:26` importa `Plus Jakarta Sans` desde Google Fonts; `variables.scss:60` lo aplica como `--ion-font-family`; manual M-8 |
| CA-12 (RF-12) | Sí | `./init.sh` termina en verde: lint OK, tsc OK, 5 tests SUCCESS, build OK (ejecutado durante review) |

## Verificación de hallazgos resueltos (a11y)

| Hallazgo | Estado en código |
|----------|-----------------|
| CRÍTICO — `user-scalable=no` / `maximum-scale=1.0` en viewport | **RESUELTO** — `index.html:11`: `content="viewport-fit=cover, width=device-width, initial-scale=1.0, minimum-scale=1.0"` sin `user-scalable` ni `maximum-scale` |
| ALTO — `--ion-color-primary-contrast: #ffffff` (ratio 2.77:1) | **RESUELTO** — `variables.scss:7`: `--ion-color-primary-contrast: #2D2D2D` con comentario "ratio ~5.5:1 (WCAG AA)" |
| ALTO — `--ion-color-tertiary-contrast` / `--ion-color-success-contrast: #ffffff` (ratio 2.39:1) | **RESUELTO** — `variables.scss:21,27`: ambos cambiados a `#2D2D2D` con comentario "ratio ~6.5:1 (WCAG AA)" |
| ALTO — texto muted `#8A8A8A` (ratio 2.65:1) | **RESUELTO** — `variables.scss:57,78`: `--ion-color-text-muted` y `--color-text-muted` cambiados a `#6B6B6B` |
| MEDIO — `<title>Bitacora del Hogar</title>` sin tilde | **RESUELTO** — `index.html:6`: `<title>Bitácora del Hogar</title>` |

## Desviaciones del spec aceptadas

| Desviación | Decisión |
|------------|---------|
| `environment.prod.ts` usa `apiUrl: '/api'` en lugar de `''` | Aceptada — mejora de seguridad documentada en impl y guard; el spec §7 preveía este edge case |
| `variables.scss` en lugar de `variables.css` | Aceptada — Ionic CLI genera `.scss`; el contenido CSS (custom properties `:root`) es idéntico al spec |
| Wrapper `JwtInterceptorClass` en tests (legacy `HTTP_INTERCEPTORS`) | Aceptada — comportamiento de la función `jwtInterceptor` es el que se testea; guard lo categoriza INFO no bloqueante |

## Checkpoints

| # | Descripción | Estado |
|---|-------------|--------|
| C1 | guard_code APPROVED | [x] |
| C2 | a11y_code hallazgos bloqueantes resueltos en código | [x] |
| C3 | Todos los RF del spec cubiertos por código + test/evidencia | [x] |
| C4 | Nada de lo marcado "NO entra" implementado | [x] — Solo stubs; sin lógica real de auth, homecontext ni backend |
| C5 | Tests en verde (5/5 PASS) | [x] |
| C6 | `./init.sh` en verde (lint + tsc + test + build) | [x] |
| C7 | Manual de pruebas con pasos reproducibles por RF observable | [x] — M-1 a M-8 con URL, clics y estado final esperado |
| C8 | Sin regresiones en arquitectura/capas | [x] — core/, layout/, features/, shared/ respetan capas de architecture.md |
| C9 | Convenciones de código respetadas | [x] — standalone components, HttpInterceptorFn funcional, signals, rutas lazy |

## Observaciones

- El test de concurrencia RF-7 (test 4) usa `fakeAsync/tick` y controla un `Subject` manual para simular refresh asíncrono. La lógica de `isRefreshing` reside correctamente en `AuthService` (singleton `providedIn: 'root'`), no en closure del interceptor funcional. El estado compartido funciona correctamente en el escenario de dos peticiones concurrentes.
- `app.config.ts` no incluye `withPreloading(NoPreloading)` que el spec §4.12 mencionaba como ejemplo; `provideRouter(routes)` sin preloading explícito usa `NoPreloading` por defecto en Angular — comportamiento idéntico, no es desviación real.
- La a11y pendiente de "features siguientes" (focus visible en tabs con teclado, skip link, `prefers-reduced-motion`) está correctamente diferida y documentada en `a11y_002-scaffold.md` como no bloqueante para este scaffold.
