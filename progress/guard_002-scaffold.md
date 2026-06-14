# Auditoría de código — 002-scaffold (frontend)
Fecha: 2026-06-14

## Resultado: APROBADO

La implementación del scaffold cumple los dos criterios de seguridad obligatorios (G-S2 y G-S5) y no presenta hallazgos CRÍTICOS ni ALTOS. El código es coherente con el spec aprobado y mejora activamente el edge case documentado en §7 (apiUrl vacío en producción).

---

## Hallazgos

### [INFO] G-C1 — environment.prod.ts usa '/api' en lugar de '' (mejora sobre el spec)

**Archivo:** `src/environments/environment.prod.ts:3`
**Hallazgo:** El spec §4.6 mostraba `apiUrl: ''` como ejemplo para producción, con una nota en §7 de que `startsWith('')` es siempre `true` y debía manejarse. La implementación resuelve esto eligiendo `apiUrl: '/api'` (URL relativa explícita) en lugar de la cadena vacía. La condición en el interceptor (`!apiUrl || !req.url.startsWith(apiUrl)`) también tiene la guardia explícita `!apiUrl` por si el valor quedara vacío. Doble protección correcta.
**Veredicto:** Mejora de seguridad documentada. Sin acción requerida.

---

### [INFO] G-C2 — Tests usan wrapper de clase legacy (HTTP_INTERCEPTORS) en lugar de functional API

**Archivo:** `src/app/core/interceptors/jwt.interceptor.spec.ts:26-37`
**Hallazgo:** Los tests registran el interceptor funcional envolviéndolo en una clase `JwtInterceptorClass` que implementa `HttpInterceptor` y usa `runInInjectionContext`. Esto es necesario para compatibilidad con `HttpClientTestingModule` (API legacy). El path de producción usa `withInterceptors([jwtInterceptor])` (API funcional), que no se cubre en los tests. Sin embargo, el comportamiento del interceptor en sí es idéntico: la lógica auditada (dominio whitelist, token injection, 401 handling) es la misma función `jwtInterceptor`.
**Riesgo real:** Mínimo. El wrapper introduce un nivel de indirección pero no altera la lógica auditada.
**Recomendación (no bloqueante):** En feature 3, cuando los tests sean más complejos, considerar migrar a `provideHttpClientTesting()` + `provideHttpClient(withInterceptors([jwtInterceptor]))` para testear el path exacto de producción.

---

### [INFO] G-C3 — isRefreshing y refreshSubject$ son propiedades públicas mutables en AuthService

**Archivo:** `src/app/core/auth/auth.service.ts:8-9`
**Hallazgo:** `isRefreshing` (boolean) y `refreshSubject$` (BehaviorSubject) son públicos y mutables. Esto es necesario para que el interceptor funcional los gestione (el spec §7 lo documenta como decisión de diseño: estado en AuthService por ser singleton). En scaffold el riesgo es mínimo porque no hay lógica real.
**Recomendación (no bloqueante):** Cuando se implemente la autenticación real (feature 3), considerar si exponer un método `startRefresh()` / `endRefresh()` en AuthService reduce la superficie pública, o aceptar el diseño actual con comentario JSDoc que documente el contrato de uso exclusivo del interceptor.

---

### [INFO] G-C4 — index.html sin Content-Security-Policy

**Archivo:** `src/index.html`
**Hallazgo:** No hay meta tag `Content-Security-Policy`. Esto es correcto en este scaffold: un CSP restrictivo en meta tag podría bloquear scripts inline de Ionic o los estilos generados dinámicamente por el framework. La ausencia de CSP en esta fase es la elección menos arriesgada para el scaffold; debe abordarse en la configuración del servidor en producción (cabecera HTTP, no meta tag) cuando la app sea funcional.
**Veredicto:** Sin acción requerida en esta feature.

---

### [INFO] G-C5 — ngsw-config.json: maxSize:0 + maxAge:'0u' para /api/**

**Archivo:** `ngsw-config.json:27-29`
**Hallazgo:** La estrategia `freshness` con `maxSize: 0` y `maxAge: '0u'` sobre `/api/**` garantiza que el Service Worker no persiste datos de la API en caché. Si la red no responde en el timeout de 3s, el SW devuelve error (no datos en caché). Comportamiento correcto y alineado con el requisito G-S10 del spec de proyecto.
**Veredicto:** Correcto. Sin acción requerida.

---

## Cobertura vs criterios de seguridad obligatorios

| Criterio | Requisito | Estado | Evidencia |
|----------|-----------|--------|-----------|
| G-S2 (CA-5) | JwtInterceptor solo añade Bearer si `req.url.startsWith(environment.apiUrl)` | CUMPLIDO | `jwt.interceptor.ts:18` — guardia `!apiUrl \|\| !req.url.startsWith(apiUrl)` |
| G-S5 (CA-7) | Flag `isRefreshing` para una sola llamada a /auth/refresh ante N 401 simultáneos; /auth/* excluido | CUMPLIDO | `jwt.interceptor.ts:31,36,50` + `auth.service.ts:8-9` |
| Pregunta 1 | edge case `apiUrl: ''` manejado | CUMPLIDO (mejorado) | `environment.prod.ts` usa `'/api'`; interceptor tiene guardia `!apiUrl` adicional |
| Pregunta 2 | Token en Signal (memoria), no localStorage | CUMPLIDO | `auth.service.ts:7` — `signal<string \| null>(null)` |
| Pregunta 3 | ngsw-config no cachea datos de API de forma persistente | CUMPLIDO | `ngsw-config.json` — `maxSize:0, maxAge:'0u'` |
| Pregunta 4 | index.html sin CSP meta tag que rompa Ionic | CUMPLIDO | `index.html` — sin CSP meta tag (correcto en scaffold) |
| Pregunta 5 | 5 unit tests verifican los casos del spec §6 | CUMPLIDO | `jwt.interceptor.spec.ts` — tests RF-5(x2), RF-6, RF-7, RF-8 |
| Pregunta 6 | app.config.ts registra jwtInterceptor con withInterceptors | CUMPLIDO | `app.config.ts:12` — `provideHttpClient(withInterceptors([jwtInterceptor]))` |

---

## Cobertura vs guard_spec (guard_project_spec.md)

Los hallazgos G-S2 y G-S5 del guard de proyecto, trasladados como pendientes para feature 2, quedan cerrados:

- **G-S2 cerrado:** whitelist de dominio implementada con doble guardia (`!apiUrl` + `startsWith`) en `jwt.interceptor.ts:18`.
- **G-S5 cerrado:** `isRefreshing` + `refreshSubject$` en `AuthService` (singleton), `/auth/` excluido en `jwt.interceptor.ts:31`, una sola llamada a `refresh$()` ante 401 concurrentes verificada por test RF-7.

Los hallazgos G-S3, G-S4, G-S6, G-S7 siguen abiertos para features 5, 6, 7, 8, 9 (no aplican a este scaffold).

---

## Veredicto final

**APROBADO** — Sin hallazgos CRÍTICOS ni ALTOS. Los cuatro hallazgos son INFO sin impacto bloqueante. Los criterios de seguridad obligatorios G-S2 y G-S5 están implementados correctamente y verificados por unit tests. El código puede pasar a revisión por el `reviewer`.
