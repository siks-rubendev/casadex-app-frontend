# Guard (code) — feature 003-auth_ui

**Veredicto:** APROBADO CON OBSERVACIONES

**Fecha:** 2026-06-14
**Auditor:** guard agent (Modo B)
**Spec referencia:** `specs/003-auth_ui/spec.md`
**Impl referencia:** `progress/impl_003-auth_ui.md`
**Guard spec previo:** `progress/guard_002-scaffold.md` (APROBADO)

---

## Resumen

La implementación del flujo de autenticación cumple correctamente las garantías de seguridad principales: el access token vive exclusivamente en memoria (Angular Signal), no hay escritura a ninguna API de persistencia del navegador, el manejo de 401 excluye rutas `/auth/*` previniendo bucles de refresh, y los mensajes de error son genéricos. Se detecta una desviación MEDIA respecto al checklist del spec §8: el interceptor envía el header `Authorization: Bearer` también a `/auth/login` y `/auth/register` cuando hay token en memoria, en lugar de exclusivamente a los endpoints que lo requieren. No hay hallazgos CRÍTICOS ni ALTOS.

---

## Hallazgos

| ID | Severidad | OWASP/CWE | Hallazgo | Archivo:línea | Recomendación |
|----|-----------|-----------|----------|---------------|---------------|
| G-C1 | MEDIO | A07 / CWE-200 | El interceptor añade `Authorization: Bearer` a TODAS las peticiones hacia `apiUrl`, incluidas `/auth/login` y `/auth/register`, cuando existe token en memoria. El spec §8 y el checklist exigen que `/auth/*` reciba solo `withCredentials`, sin Bearer (excepto `/auth/logout` que sí lo requiere por RF-7). | `jwt.interceptor.ts:28-31` | Añadir guardia: si `req.url.includes('/auth/')` y NO es `/auth/logout`, no inyectar el header Bearer. Ejemplo: `const isAuthRoute = req.url.includes('/auth/'); const isLogout = req.url.includes('/auth/logout'); const authReq = (token && (!isAuthRoute || isLogout)) ? req.clone(...) : req;` |
| G-C2 | INFO | A07 | `accessToken` expuesto como `WritableSignal` en lugar de `Signal` (readonly). Cualquier código externo podría llamar `.set()` directamente, rompiendo la invariante de que solo `AuthService` controla el token. | `auth.service.ts:19` | Desviación documentada en `impl_003-auth_ui.md` §Desviaciones, justificada por compatibilidad con el scaffold. Aceptable como deuda técnica. No bloqueante. |
| G-C3 | INFO | A09 | Los eventos de seguridad (login fallido, refresh fallido, logout forzoso) no se reportan al backend como audit log. | `auth.service.ts`, `jwt.interceptor.ts` | Riesgo abierto documentado en spec §7 (G-S7 diferido). No hay endpoint backend disponible en MVP. No bloqueante. |
| G-C4 | INFO | A04 | `isRefreshing` es un booleano plano (`boolean`) en lugar de una primitiva reactiva. En el modelo de concurrencia single-threaded de JS esto es seguro en la práctica, pero si en el futuro se introduce WebWorker o se cambia el patrón, podría provocar una condición de carrera. | `auth.service.ts:22`, `jwt.interceptor.ts:41,55` | Documentado en `guard_002-scaffold.md` G-C3. Sin acción requerida en esta feature. |

---

## Checklist de seguridad (spec §8)

### G-S1: Almacenamiento del token

- [x] El access token se almacena SOLO en un Angular Signal (memoria JS): `signal<string | null>(null)` en `auth.service.ts:19`.
- [x] No hay escritura a `localStorage`, `sessionStorage`, `IndexedDB`, ni `document.cookie`. Búsqueda exhaustiva: 0 resultados.
- [x] `localStorage.setItem`, `sessionStorage.setItem`: 0 resultados en todos los archivos auditados.

### G-S1 / G-S9: Cookie de refresh y withCredentials

- [x] Las peticiones a `/auth/login`, `/auth/register`, `/auth/logout` y `/auth/refresh` en `AuthService` llevan `withCredentials: true` (líneas 35, 47, 61, 80 de `auth.service.ts`).
- [x] El `JwtInterceptor` también fuerza `withCredentials: true` para cualquier petición a `/auth/*` como capa de seguridad adicional (`jwt.interceptor.ts:23-25`).
- [ ] **HALLAZGO G-C1:** El `JwtInterceptor` envía `Authorization: Bearer` a TODAS las rutas `apiUrl` incluyendo `/auth/login` y `/auth/register` cuando hay token en memoria. El spec checklist exige que solo se añada `withCredentials` sin Bearer para `/auth/*` (salvo logout). Ver tabla de hallazgos.
- [x] Las peticiones fuera de `environment.apiUrl` no llevan Bearer: guardia `!apiUrl || !req.url.startsWith(apiUrl)` en `jwt.interceptor.ts:18-20`.

### G-S5: Anti-bucle de refresh

- [x] El `JwtInterceptor` excluye rutas `/auth/*` del manejo de 401: condición `req.url.includes('/auth/')` en `jwt.interceptor.ts:36`. No se entra en bucle al recibir 401 en `/auth/login`.
- [x] El flag `isRefreshing` previene múltiples llamadas simultáneas a `/auth/refresh`: `jwt.interceptor.ts:41-52`. Verificado por test RF-7 (concurrent 401s).
- [x] Las peticiones en cola esperan el resultado del refresh via `refreshSubject$` con `filter` + `take(1)` antes de reintentarse: `jwt.interceptor.ts:43-51`.

### G-S9: CSRF y autocomplete

- [x] `SameSite=Strict` en la cookie (responsabilidad del backend, coordinada en spec §8): documentado, fuera del alcance del frontend.
- [x] No se usa `autocomplete="off"` en ningún campo. Verificado: 0 resultados.
- [x] `autocomplete="email"` en campos de email: `login.component.html:18`, `register.component.html:40`.
- [x] `autocomplete="current-password"` en contraseña de login: `login.component.html:46`.
- [x] `autocomplete="new-password"` en contraseña de registro: `register.component.html:68`.

### Mensajes de error y no revelación de información

- [x] Mensaje de error de login genérico: "Credenciales incorrectas. Revisa tu email y contraseña." — `login.component.ts:94`. No distingue email inexistente de contraseña incorrecta.
- [x] Mensaje de error de registro genérico: "No se pudo crear la cuenta. Inténtalo de nuevo." — `register.component.ts:102`. No confirma si el email ya existe.
- [x] No hay `console.log` con credenciales o tokens: 0 resultados en todos los archivos auditados.

### XSS

- [x] No hay uso de `[innerHTML]` con datos del usuario: 0 resultados en los templates.
- [x] No hay `bypassSecurityTrust*` ni `DomSanitizer`: 0 resultados.
- [x] Los mensajes de error en templates usan interpolación Angular segura (texto estático o valores de enum de Angular Forms), no datos crudos del servidor.

### OWASP adicionales

- [x] No hay hardcoded API keys, secrets ni credentials en el código fuente.
- [x] `console.log` / `console.error` / `console.debug`: 0 resultados en archivos de auth.
- [x] Los enlaces entre login y registro usan `routerLink` (navegación interna), no `<a href>` externos. No se requiere `rel="noopener noreferrer"`. 0 enlaces externos detectados en los templates de auth.

---

## Cobertura vs guard_spec (guard_002-scaffold.md)

| Garantía del spec | Estado | Evidencia |
|-------------------|--------|-----------|
| G-S1: token en Signal, no localStorage | CUMPLIDA | `auth.service.ts:19` — `signal<string \| null>(null)` |
| G-S2 (CA-16): Bearer solo a `apiUrl` | CUMPLIDA | `jwt.interceptor.ts:18-20` — guardia `startsWith(apiUrl)` |
| G-S5: isRefreshing + exclusión /auth/* del 401 | CUMPLIDA | `jwt.interceptor.ts:36,41,55` |
| G-S9: withCredentials en /auth/* | CUMPLIDA | `auth.service.ts:35,47,61,80`; `jwt.interceptor.ts:23-25` |
| RF-4: mensajes de error genéricos | CUMPLIDA | `login.component.ts:94`, `register.component.ts:102` |
| Spec checklist: no Bearer a /auth/* excepto logout | PARCIAL | G-C1: Bearer se envía a /auth/login y /auth/register cuando hay token — ver hallazgos |

---

## Hallazgos bloqueantes

**Ninguno.** No hay hallazgos CRÍTICOS ni ALTOS.

El hallazgo G-C1 (MEDIO) es una desviación del checklist de spec §8 que supone enviar un header redundante (el backend debería ignorar Bearer en `/auth/login`), pero no compromete la confidencialidad del token ni abre vectores de ataque nuevos en el modelo de amenaza actual. Se clasifica como OBSERVACIÓN recomendada antes de pasar a revisión, pero no bloquea el flujo.

---

## Recomendaciones antes del review

1. **(G-C1 — MEDIO)** Corregir `jwt.interceptor.ts:28-31` para no inyectar Bearer en `/auth/login` y `/auth/register`. Añadir test unitario específico que verifique que una petición a `/auth/login` con token en memoria NO lleva el header `Authorization`. Esto cierra completamente el checklist del spec §8.
