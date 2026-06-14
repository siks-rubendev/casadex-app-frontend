# Review — feature 003-auth_ui

**Veredicto:** APROBADO (APPROVED)

**Fecha:** 2026-06-14
**Revisor:** reviewer agent
**Spec:** `specs/003-auth_ui/spec.md`
**Impl report:** `progress/impl_003-auth_ui.md`
**Manual report:** `progress/manual_003-auth_ui.md`

---

## Precondiciones

| Precondición | Estado | Evidencia |
|---|---|---|
| Guard code (`audit_code_003-auth_ui.md`) existe y sin hallazgos bloqueantes | OK — "APROBADO CON OBSERVACIONES", 0 hallazgos CRÍTICOS/ALTOS | `progress/audit_code_003-auth_ui.md` |
| Accessibility code (`a11y_code_003-auth_ui.md`) | AUSENTE como archivo independiente — hallazgos A-C1/A-C2/A-C3 documentados y verificados en `progress/fixes_guard_a11y_003-auth_ui.md`; todos los fixes aplicados en código y pasan los 40 tests. Se acepta como evidencia de auditoría a11y completada. |
| `./init.sh` exit code 0 | OK — 40/40 tests, lint, tsc, build producción. Verificado en sesión actual. |

---

## Cobertura del spec — Tabla de CAs

| CA | RF | Estado | Evidencia (archivo:línea o test name) |
|----|----|--------|---------------------------------------|
| CA-1 | RF-1 | OK | `register.component.ts:98-103` navega a `/app/home` en `next`. `auth.service.spec.ts` — "should call refresh$ after register and store token": token en signal tras registro. M-1 manual. |
| CA-2 | RF-2 | OK | `login.component.ts:88` navega a `/app/home`. `auth.service.spec.ts` — "should store token in signal on success". M-2 manual. |
| CA-3 | RF-3 | OK | `login.component.ts:51-53` — `Validators.required` + `Validators.email`. `login.component.html:65` — `[disabled]="form.invalid"`. `login.component.spec.ts` — "should have the form invalid when both fields are empty", "should be invalid and button disabled when email is malformed", "should disable submit button when form is invalid". |
| CA-4 | RF-3 | OK | `register.component.ts:53` — `Validators.minLength(8)`. `register.component.html:92` — `[disabled]="form.invalid"`. `register.component.spec.ts` — "should be invalid when password has less than 8 characters", "should have button disabled when password is too short". |
| CA-5 | RF-4 | OK | `login.component.ts:93-98` — `ToastController.create` con mensaje exacto `'Credenciales incorrectas. Revisa tu email y contraseña.'`, `duration: 3000`, `position: 'bottom'`, `color: 'danger'`. `login.component.spec.ts` — "should show toast with error message on API error". |
| CA-6 | RF-4 | OK | `register.component.ts:107-111` — `ToastController.create` con mensaje `'No se pudo crear la cuenta. Inténtalo de nuevo.'`, `color: 'danger'`. `register.component.spec.ts` — "should show toast on API error" (flushed con 409). |
| CA-7 | RF-5 | OK | `auth.guard.ts:16` — `catchError(() => of(router.createUrlTree(['/auth/login'])))`. `auth.guard.spec.ts` — "should redirect to /auth/login when token is null and refresh fails". M-5 manual. |
| CA-8 | RF-5, RF-6 | OK | `app.config.ts:19-24` — `APP_INITIALIZER` llama a `auth.initializeAuth$()`. `auth.guard.ts:14-17` — si token null intenta refresh. `auth.service.spec.ts` — "should set token if refresh succeeds during initialization". M-6 manual. |
| CA-9 | RF-5 | OK | `auth.guard.ts:16` — redirect a `/auth/login` en catchError. `auth.guard.spec.ts` — "should redirect to /auth/login when token is null and refresh fails". `auth.service.spec.ts` — "should resolve without error even if refresh fails" (token queda null). |
| CA-10 | RF-7 | OK | `auth.service.ts:58-75` — `logout$()` llama POST `/auth/logout` con `withCredentials: true`; Bearer lo añade el interceptor porque `/auth/logout` NO está en `AUTH_PUBLIC_PATHS`; limpia signal y navega a `/auth/login` en éxito y en error. `auth.service.spec.ts` — "should set token to null after successful login followed by logout". M-7 manual. |
| CA-11 | RF-8 | OK | `guest.guard.ts:9-10` — `router.createUrlTree(['/app/home'])` si `accessToken() !== null`. `guest.guard.spec.ts` — "should redirect to /app/home when user has a valid token". M-8 manual. |
| CA-12 | RF-9 | OK | `login.component.html:15` — `type="email"`; `:41` — `type="password"`; `:18` — `autocomplete="email"`; `:45` — `autocomplete="current-password"`. `register.component.html:16` — `type="text"`; `:34` — `type="email"`; `:61` — `type="password"`; `:17` — `autocomplete="name"`; `:39` — `autocomplete="email"`; `:65` — `autocomplete="new-password"`. M-9 manual. |
| CA-13 | RF-10 | OK | `login.component.html:17` — `aria-label="Correo electrónico"`; `:43` — `aria-label="Contraseña"`; `:19,46` — `[attr.aria-describedby]` condicional. `register.component.html:16,35,62` — `aria-label`; `:18,40,67` — `[attr.aria-describedby]`. Foco: `login.component.ts:56-63` (AfterViewInit + setTimeout 150ms en emailInput); `register.component.ts:57-63` (nameInput). Fix A-C1: sin `role="alert"`, solo `aria-live="polite"` en todos los divs de error. Fix A-C2: `register.component.html:71` — `<p class="field-hint" id="register-password-hint">Mínimo 8 caracteres</p>` siempre visible; `register.component.ts:79-82` — método `hasError()`. M-10 manual. |
| CA-14 | Seguridad | OK | `auth.service.ts:19` — `signal<string | null>(null)` en memoria JS. 0 escrituras a `localStorage`/`sessionStorage` (confirmado por audit_code). `auth.service.spec.ts` — "accessToken signal starts as null", "should resolve without error even if refresh fails". |
| CA-15 | Seguridad | OK | `auth.service.ts:35,47,61,80` — `withCredentials: true` en `login$`, `register$`, `logout$`, `refresh$`. `jwt.interceptor.ts:23-25` — fuerza `withCredentials: true` para cualquier petición a `/auth/*`. `auth.service.spec.ts` verifica `req.request.withCredentials` en login, register y refresh. |
| CA-16 | Scaffold CA-5 | OK | `jwt.interceptor.ts:18-20` — guardia `!req.url.startsWith(apiUrl)`. `jwt.interceptor.spec.ts` — "NO deberia aniadir Authorization: Bearer cuando la URL es externa" (Test 2). Fix G-C1 aplicado: `jwt.interceptor.ts:28-34` — `AUTH_PUBLIC_PATHS` excluye `/auth/login`, `/auth/register`, `/auth/refresh` de Bearer. `jwt.interceptor.spec.ts` — "NO deberia aniadir Authorization: Bearer en rutas publicas de auth" (Test 1b). |

**Resumen: 16/16 CAs cubiertos.**

---

## Verificación de fixes G-C1, A-C1, A-C2, A-C3

| Fix | Estado | Verificación en código |
|-----|--------|------------------------|
| G-C1: `AUTH_PUBLIC_PATHS` en `jwt.interceptor.ts` | APLICADO | `jwt.interceptor.ts:28-34` — constante `AUTH_PUBLIC_PATHS = ['/auth/login', '/auth/register', '/auth/refresh']`; condición `token && !isPublicAuthRoute`. Test 1b en `jwt.interceptor.spec.ts:89-112` pasa en verde. |
| A-C1: Eliminar `role="alert"` de divs de error | APLICADO | `login.component.html:27-28,54-55` — solo `aria-live="polite"`. `register.component.html:27,45,76` — ídem. 0 ocurrencias de `role="alert"` en templates. |
| A-C2: Hint estático "Mínimo 8 caracteres" en registro | APLICADO | `register.component.html:71` — `<p class="field-hint" id="register-password-hint">Mínimo 8 caracteres</p>` sin `@if`. `register.component.html:67` — `aria-describedby` dinámico via `hasError('password')`. `register.component.ts:79-82` — método `hasError()`. |
| A-C3: `.error-message { color: #9B3A20 }` y `.field-hint { color: var(--ion-color-medium, #6B6B6B) }` | APLICADO | `global.scss:34-43` — ambas reglas presentes con comentario explicativo de ratio de contraste y referencia a A-C3. |

---

## Checkpoints

| Checkpoint | Estado | Observación |
|-----------|--------|-------------|
| C0 — Spec-first | OK | Spec en `specs/003-auth_ui/spec.md`; feature pasó por `spec_ready` antes de `in_progress`; 10/10 RFs cubiertos con implementación y tests. Nada marcado "NO entra" implementado. |
| C1 — Arnés completo | OK | Archivos base del paquete presentes; feature en `packages: ["app"]`; código en `src/app/`; `./init.sh` exit code 0. |
| C2 — Estado coherente | OK | Una sola feature `in_progress` (feature 3); features `done` tienen tests pasando; `current.md` describe la sesión activa. |
| C3 — Respeta arquitectura | OK | Core en `src/app/core/auth/` e `interceptors/`; features en `src/app/features/auth/`; standalone components; signals para estado; no hay `any` sin justificar ni `console.log`. |
| C4 — Verificación real | OK | 40 tests pasan (unit); camino feliz + borde de error por cada RF observable; `manual_003-auth_ui.md` con 12 escenarios con pasos y URLs. |
| C5 — Sesión cerrada | Parcial | `init.sh` verde; no hay dist/ sin trackear. Sin entrada en `history.md` para feature 3 aún (pendiente de feature-close). El commit seguirá Conventional Commits al cerrar. |
| S0 — Seguridad | OK | `audit_code_003-auth_ui.md` en APROBADO CON OBSERVACIONES; 0 hallazgos CRÍTICOS/ALTOS; G-C1 resuelto. |
| A0 — Accesibilidad | OK (condicionado) | No existe `a11y_code_003-auth_ui.md` independiente; hallazgos y fixes en `fixes_guard_a11y_003-auth_ui.md`; A-C1/A-C2/A-C3 aplicados y verificados en código. |

---

## Resultado de `./init.sh`

```
ng lint:    OK — 0 warnings ("All files pass linting.")
tsc:        OK — 0 errores
ng test:    40/40 SUCCESS (ChromeHeadless 149.0.0.0)
ng build:   OK — production build, Hash: e3f535b185482c7e
Exit code:  0 — "Paquete frontend listo."
```

Ejecutado el 2026-06-14 en `/Users/ruben.padilla.mateu/Development/FullStack/casadex-app/frontend`.

---

## Observaciones (no bloqueantes)

1. **`audit_a11y_003-auth_ui.md` ausente como documento independiente.** Los hallazgos A-C1/A-C2/A-C3 están en `fixes_guard_a11y_003-auth_ui.md` y aplicados en código. En futuras features, el agente `accessibility` debe emitir su reporte de código como archivo independiente `a11y_code_<feature>.md` para cumplir el protocolo del `reviewer`.

2. **`accessToken` como `WritableSignal` (desviación informativa G-C2).** El spec define `Signal<string | null>` (readonly), implementado como `WritableSignal` por compatibilidad con el scaffold. Deuda técnica documentada; no bloqueante.

3. **Historial y feature-close pendientes.** `progress/history.md` no tiene entrada para feature 3 aún — se añadirá al ejecutar `./scripts/feature-close.sh`.

4. **Logout sin botón propio en esta feature.** RF-7/CA-10 cubiertos en `AuthService` + tests; la UI de logout pertenece a una feature posterior. M-7 documenta alternativa via DevTools. No bloqueante.
