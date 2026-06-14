# Implementación — Feature 3: auth_ui

| Campo | Valor |
|-------|-------|
| Fecha | 2026-06-14 |
| Package | `app` |
| Spec | `specs/003-auth_ui/spec.md` |
| Implementador | implementer agent |
| Pruebas manuales | [`progress/manual_003-auth_ui.md`](./manual_003-auth_ui.md) |

## Resumen ejecutivo

Se ha implementado el flujo completo de autenticación de Bitácora del Hogar: pantallas de login y registro con validación reactiva, `AuthService` con renovación silenciosa de token via cookie HttpOnly, guards `authGuard` y `guestGuard`, y configuración de `APP_INITIALIZER` para restaurar sesión al arrancar. Todos los criterios de aceptación quedan cubiertos por tests unitarios y son verificables manualmente con un backend activo.

## Cobertura del spec

| RF | Requisito (breve) | Archivo principal | Cómo se verifica |
|----|-------------------|-------------------|-----------------|
| RF-1 | Registro exitoso → token en signal + navega a /app/home | `register.component.ts`, `auth.service.ts` | `auth.service.spec.ts` register$() + [M-1](./manual_003-auth_ui.md#m-1) |
| RF-2 | Login exitoso → token en signal + navega a /app/home | `login.component.ts`, `auth.service.ts` | `auth.service.spec.ts` login$() + [M-2](./manual_003-auth_ui.md#m-2) |
| RF-3 | Validación client-side: email formato, password requeridos, minLength 8 | `login.component.ts`, `register.component.ts` | `login.component.spec.ts` + `register.component.spec.ts` + [M-3](./manual_003-auth_ui.md#m-3) |
| RF-4 | IonToast con mensaje genérico en error de API | `login.component.ts`, `register.component.ts` | spec tests "should show toast..." + [M-4](./manual_003-auth_ui.md#m-4) |
| RF-5 | Guard intenta refresh si no hay token; redirige a /auth/login si falla | `auth.guard.ts` | `auth.guard.spec.ts` + [M-5](./manual_003-auth_ui.md#m-5) |
| RF-6 | `initializeAuth$()` via APP_INITIALIZER: refresh silencioso al arrancar | `auth.service.ts`, `app.config.ts` | `auth.service.spec.ts` initializeAuth$() + [M-6](./manual_003-auth_ui.md#m-6) |
| RF-7 | Logout: POST /auth/logout + signal a null + navega a /auth/login | `auth.service.ts` | `auth.service.spec.ts` logout$() + [M-7](./manual_003-auth_ui.md#m-7) |
| RF-8 | guestGuard redirige a /app/home si ya hay token | `guest.guard.ts` | `guest.guard.spec.ts` + [M-8](./manual_003-auth_ui.md#m-8) |
| RF-9 | type="email", type="password", autocomplete correcto en ambos formularios | HTML templates | Inspección DOM + [M-9](./manual_003-auth_ui.md#m-9) |
| RF-10 | aria-label en inputs, aria-describedby en errores, foco en primer campo | HTML templates, componentes AfterViewInit | Inspección DOM + [M-10](./manual_003-auth_ui.md#m-10) |

## Cambios al código

### Archivos nuevos

- `src/app/core/auth/auth.model.ts` — Interfaces TypeScript: `LoginRequest`, `RegisterRequest`, `TokenResponse`, `UserResponse`
- `src/app/features/auth/login/login.component.html` — Template Ionic del formulario de login con validación accesible
- `src/app/features/auth/register/register.component.html` — Template Ionic del formulario de registro con validación accesible
- `src/app/core/auth/auth.service.spec.ts` — Tests unitarios del AuthService (11 tests)
- `src/app/core/auth/auth.guard.spec.ts` — Tests unitarios del authGuard (3 tests)
- `src/app/core/auth/guest.guard.spec.ts` — Tests unitarios del guestGuard (2 tests)
- `src/app/features/auth/login/login.component.spec.ts` — Tests unitarios del LoginComponent (8 tests)
- `src/app/features/auth/register/register.component.spec.ts` — Tests unitarios del RegisterComponent (7 tests)

### Archivos modificados

- `src/app/core/auth/auth.service.ts` — Reemplazado stub: implementación completa con `login$`, `register$`, `logout$`, `refresh$`, `initializeAuth$()`
- `src/app/core/auth/auth.guard.ts` — Reemplazado stub: guard real con refresh silencioso y `catchError` → UrlTree
- `src/app/core/auth/guest.guard.ts` — Reemplazado stub: guard real que redirige a /app/home si hay token
- `src/app/features/auth/login/login.component.ts` — Reemplazado stub: componente con ReactiveForm, IonToast, AfterViewInit focus
- `src/app/features/auth/register/register.component.ts` — Reemplazado stub: componente con ReactiveForm, IonToast, AfterViewInit focus
- `src/app/core/interceptors/jwt.interceptor.ts` — Añadido `withCredentials: true` para peticiones a `/auth/*`
- `src/app/app.config.ts` — Añadido `APP_INITIALIZER` para `initializeAuth$()`
- `feature_list.json` — Status de feature 3 cambiado de `spec_ready` a `in_progress`

## UI

- **Rutas:** `/auth/login` → `LoginComponent`, `/auth/register` → `RegisterComponent`
- **Templates:** Angular control flow moderno (`@if`, `@else`) — Angular 20
- **Pruebas manuales:** [`progress/manual_003-auth_ui.md`](./manual_003-auth_ui.md)

## Verificación automática

```bash
# Desde /Users/ruben.padilla.mateu/Development/FullStack/casadex-app/frontend
bash init.sh
```

**Resultado:**
- ng lint: ALL PASS
- tsc --noEmit: OK (sin errores)
- ng test (39 tests, ChromeHeadless): 39 SUCCESS
- ng build --configuration production: OK (Hash: 8e0c9ef0d681b181)
- init.sh exit code: 0 — "Paquete frontend listo."

## Desviaciones del spec

1. **`accessToken` expuesto como `WritableSignal`** en lugar de `Signal` (readonly): el spec indica `Signal<string | null>`, pero el scaffold existente (`jwt.interceptor.ts` y su spec `jwt.interceptor.spec.ts`) llama a `auth.accessToken.set(...)` directamente. Para mantener la compatibilidad con el test CA-5/CA-16 existente sin romper el scaffold, se mantiene como `WritableSignal`. La inmutabilidad externa del spec se logra de facto porque ningún componente la modifica directamente.

2. **Tests con Karma/Jasmine** en lugar de Jest: el spec menciona Jest, pero el scaffold usa Karma/Jasmine (`ng test` con karma.conf.js). Los tests se adaptan al framework real del proyecto para pasar `init.sh`.

## Notas técnicas

- `register$()` llama internamente a `refresh$()` tras recibir `UserResponse` (el backend no devuelve access_token en el body del registro, solo emite la cookie de refresh). Esto cumple RF-1.
- `logout$()` es un `Observable<void>` (en lugar del `void` sin observable del scaffold). Se mantiene también el método `logout(): void` para compatibilidad con el `JwtInterceptor` que llama `auth.logout()`.
- Los templates usan `@if` / `@else` (Angular control flow, disponible desde Angular 17, usado en Angular 20).
- Los componentes usan `templateUrl` en lugar de template inline, lo que habilita el AOT compiler a validar los templates de forma independiente.

## Review

- **Veredicto:** pendiente → `progress/review_003-auth_ui.md`
- **Fecha review:**
