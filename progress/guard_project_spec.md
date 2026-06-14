# Auditoría de seguridad — frontend/specs/PROJECT.md
Fecha: 2026-06-14

## Resultado: APROBADO CON OBSERVACIONES → CERRADO (2026-06-14)

**Actualización:** Los hallazgos G-S1, G-S2 y G-S5 (ALTO/MEDIO arquitectural) han sido
incorporados en `specs/PROJECT.md §8` como decisiones de seguridad de proyecto. Los
hallazgos restantes se trasladan como requisitos a los specs de features individuales.

El diseño a nivel de proyecto es coherente y consciente de varios riesgos de seguridad,
pero deja sin resolver cuatro decisiones concretas que deben especificarse antes de que
las features 2, 3 y 6 pasen a `spec_ready`. Ningún hallazgo es CRÍTICO bloqueante en
este nivel de spec de proyecto, pero dos son ALTO y deben cerrarse en los specs de feature.

---

## Hallazgos

### [ALTO] G-S1 — Almacenamiento del JWT sin estrategia definida (A07 / A02)

El criterio de aceptación de la feature 3 dice "no en localStorage sin cifrar" pero no
especifica la alternativa. Para una SPA + PWA sin SSR hay tres opciones posibles:

- **Memory-only (variable en AuthService / Signal):** el token vive en memoria JS,
  desaparece al recargar la página y el usuario debe volver a iniciar sesión. Alta
  seguridad frente a XSS, pero mala UX en PWA donde el usuario espera persistencia.
- **sessionStorage:** persiste en la pestaña pero no entre pestañas ni entre reinicios.
  Sigue siendo accesible por JS, por lo que XSS lo expone igual que localStorage.
  No aporta ventaja de seguridad relevante sobre localStorage sin cifrar.
- **HttpOnly cookie emitida por el backend:** el backend establece el access token (o
  solo el refresh token) en una cookie `HttpOnly; Secure; SameSite=Strict`. JS no
  puede leerla, eliminando el vector XSS. Requiere que el backend colabore (cambio
  de contrato). Con SameSite=Strict el CSRF queda mitigado sin token adicional.
- **localStorage con cifrado de capa aplicación:** protección marginal; la clave de
  cifrado también debe residir en memoria/localStorage, lo que anula el beneficio.

**Recomendación para el spec de feature 3:** declarar explícitamente la estrategia
elegida entre memory-only + refresh cookie HttpOnly (opción más segura para SPA/PWA)
o aceptar localStorage con justificación de riesgo documentada. La decisión afecta al
contrato con el backend (feature 2 y API) y debe cerrarse antes de implementar.

---

### [ALTO] G-S2 — JwtInterceptor sin whitelist de dominios (A07 / A01)

El spec del `JwtInterceptor` (feature 2, architecture.md §4) solo indica que se excluyen
las rutas `/auth/*`. No menciona restricción por dominio. En Angular, si el interceptor
añade el header `Authorization: Bearer` a todas las peticiones salientes salvo `/auth/*`,
un `HttpClient.get('https://externo.com/…')` inyectaría el token a un dominio externo.

Vectores plausibles: cualquier componente que consuma una URL de usuario (por ejemplo
el campo "enlace externo" de la feature 6 — documentos) o una URL de imagen dinámica
podría provocar una petición outbound que lleve el JWT a un servidor de terceros.

**Recomendación para el spec de feature 2:** el JwtInterceptor debe comparar el
`request.url` con el dominio base de la API (configurable por entorno). Solo se añade
el header si `url.startsWith(environment.apiUrl)`. Esto debe constar como criterio de
aceptación explícito.

---

### [MEDIO] G-S3 — Enlace externo en documentos (feature 6) sin validación de esquema (A03 / A10)

El spec menciona "subida de archivo o enlace externo" sin ningún detalle sobre validación
del enlace. Si el campo acepta URLs arbitrarias y la app las abre mediante `window.open`
o las pasa a un `<a href>` con `target="_blank"`, el riesgo más inmediato es phishing
intra-app o abuso de `javascript:` URIs si se renderiza sin sanitización.
Si en el futuro el backend hace fetch del enlace para generar una previsualización,
el riesgo escala a SSRF.

**Recomendación para el spec de feature 6:** (a) especificar que el frontend valida
que el enlace tiene esquema `https://` antes de persistirlo o mostrarlo; (b) que todo
`<a>` generado con URL de usuario lleve `rel="noopener noreferrer"`; (c) que el spec
aclare que el backend no realiza fetch de la URL en el MVP para descartar SSRF.

---

### [MEDIO] G-S4 — Validación de tipo de fichero en upload: responsabilidad no asignada (A04)

El spec fija un límite de tamaño de 10 MB en el frontend (decisión cerrada §8) pero no
dice nada sobre validación de tipo MIME. El criterio de aceptación de feature 6 acepta
"PDF/imagen" sin aclarar si el frontend valida el tipo solo para UX o si el backend
es quien impone la restricción real.

La validación client-side de tipo MIME es trivialmente bypasseable (cambio de extensión
o de Content-Type con herramientas de proxy). Si el backend no valida, se pueden subir
archivos ejecutables o HTML que el servidor sirva con un tipo permisivo.

**Recomendación para el spec de feature 6:** añadir explícitamente que (a) el frontend
valida el tipo usando el atributo `accept` del input y verifica `file.type` para UX
inmediata; (b) la validación definitiva (incluyendo magic bytes) recae en el backend; y
(c) el criterio de aceptación de la feature solo cubre la parte frontend con la
salvedad de que el backend es la última línea de defensa.

---

### [MEDIO] G-S5 — Refresh silencioso: riesgo de bucle infinito no mitigado (A04 / A07)

La decisión de diseño §8 describe el flujo de refresh pero no menciona ningún mecanismo
de protección contra el bucle infinito. El patrón habitual problemático es:

1. Petición falla con 401.
2. Interceptor llama a `/auth/refresh`.
3. Si `/auth/refresh` también devuelve 401 (token expirado o revocado), el interceptor
   podría volver a interceptarlo y llamar de nuevo a `/auth/refresh` recursivamente.

Esto puede generar cientos de peticiones por segundo, degradar la UX y saturar el backend.

**Recomendación para el spec de feature 2 (scaffold/interceptor) y feature 3 (auth):**
el spec debe exigir que el interceptor tenga un flag `isRefreshing` (o equivalente con
RxJS `BehaviorSubject`) que evite múltiples intentos concurrentes de refresh, y que las
rutas `/auth/*` (incluido `/auth/refresh`) queden excluidas del manejo del 401 por el
interceptor. Este requisito debe aparecer como criterio de aceptación.

---

### [BAJO] G-S6 — IDs de hogar en URL: decisión positiva pero no documentada (A09)

El architecture.md §4 menciona explícitamente: "Las rutas no incluyen el `homeId` en
la URL (se pasa en los servicios API a través del contexto)." Esta es la decisión
correcta para evitar filtración de IDs en logs de servidor, analíticas de terceros y
el historial del navegador.

Sin embargo, el spec de proyecto no lo documenta como decisión de seguridad explícita.
Features como rooms y documents usarán IDs de ítem en la URL (`:roomId`, `:documentId`).
Estos IDs deben ser UUIDs u opacos, nunca enteros secuenciales que permitan IDOR
enumeración.

**Recomendación:** (a) documentar en PROJECT.md la decisión del homeId como decisión de
seguridad explícita; (b) en los specs de features 5, 6, 7, 8 y 9, especificar que los
IDs expuestos en URL son UUIDs generados por el backend, no secuencias predecibles.

---

### [BAJO] G-S7 — Eventos de autenticación: ausencia de logging en cliente (A09)

El spec no menciona logging de eventos de seguridad en el cliente (fallos de login,
refresh fallido, cierre de sesión forzoso). En un contexto SPA/PWA sin SSR, el logging
del lado cliente es la única fuente de visibilidad ante ataques de credential stuffing
u otros.

**Recomendación:** en el spec de feature 3 (auth_ui), definir qué eventos de seguridad
se envían al backend como audit log (sin incluir credenciales ni tokens): p. ej. login
exitoso, login fallido (sin email completo si es PII), refresh fallido, logout. El
backend es quien persiste estos eventos.

---

### [INFO] G-S8 — XSS: Angular sanitiza por defecto, sin usos peligrosos detectados en spec

El spec no menciona uso de `[innerHTML]`, `bypassSecurityTrust*` ni `eval`. Los
componentes Ionic generan HTML propio internamente pero sin interpolación de datos de
usuario sin sanitizar según el diseño descrito. Sin vectores explícitos identificados
a nivel de spec.

Verificar en Modo B (auditoría de código) que ningún componente usa
`DomSanitizer.bypassSecurityTrustHtml()` con datos de usuario.

---

### [INFO] G-S9 — CSRF: SPA con JWT Bearer está naturalmente protegida

Las peticiones usan el header `Authorization: Bearer`, que no puede ser enviado por un
formulario HTML externo (CSRF clásico). El riesgo de CSRF solo reaparece si se adopta
la opción de cookie HttpOnly (hallazgo G-S1). En ese caso, el spec de feature 3 debe
requerir `SameSite=Strict` en la cookie o un token CSRF adicional.

---

### [INFO] G-S10 — PWA Service Worker: caché solo de shell, sin datos de API

El spec delimita explícitamente que el Service Worker cachea solo assets estáticos (shell,
JS/CSS), no datos de API. Esto evita el riesgo de que datos sensibles del hogar queden
persistidos en la caché del navegador sin control. Decisión correcta documentada.

---

## Checklist de diseño

- [x] Modelo de permisos explícito (auth/guest guards, JWT Bearer)
- [ ] Estrategia de almacenamiento del JWT definida (G-S1 — ALTO)
- [ ] JwtInterceptor con whitelist de dominio (G-S2 — ALTO)
- [ ] Validación de tipo de fichero con responsabilidad asignada (G-S4 — MEDIO)
- [ ] Protección anti-bucle en refresh silencioso (G-S5 — MEDIO)
- [ ] Validación de esquema en enlaces externos (G-S3 — MEDIO)
- [x] Sin exposición de homeId en URL (architecture.md §4)
- [x] Sin caché de datos sensibles en Service Worker
- [x] Sin OAuth ni SSR en MVP (superficie reducida)
- [x] Límite de tamaño de upload definido (10 MB)

---

## Pendientes para specs de features individuales

### Feature 2 — scaffold (JwtInterceptor)
1. Criterio de aceptación explícito: el interceptor solo añade el header `Authorization`
   si la URL comienza con `environment.apiUrl` (whitelist de dominio). (G-S2)
2. Criterio de aceptación explícito: flag `isRefreshing` o equivalente para evitar
   bucles infinitos de refresh. Las rutas `/auth/*` excluidas del manejo de 401. (G-S5)

### Feature 3 — auth_ui (autenticación)
1. Declarar la estrategia de almacenamiento del token: memory-only + refresh en cookie
   HttpOnly o alternativa con justificación de riesgo documentada. (G-S1)
2. Si se usa cookie HttpOnly: especificar `SameSite=Strict` y coordinar con el backend
   la emisión de la cookie. (G-S1 / G-S9)
3. Definir qué eventos de seguridad se reportan al backend como audit log (sin PII
   completo). (G-S7)
4. Criterio de aceptación: el guard redirige a `/auth/login` cuando el refresh falla,
   sin reintentos. (G-S5)

### Feature 6 — documents (upload y enlace externo)
1. Criterio de aceptación: el frontend valida esquema `https://` en enlaces externos
   antes de persistir o mostrar. Todo `<a>` con URL de usuario lleva
   `rel="noopener noreferrer"`. (G-S3)
2. Criterio de aceptación: frontend valida tipo MIME por UX (`file.type`, atributo
   `accept`); la validación definitiva (magic bytes) corresponde al backend y debe
   constar en el spec como premisa. (G-S4)

### Features 5, 6, 7, 8, 9 — cualquier ruta con ID de recurso en URL
1. Especificar que los IDs en URL son UUIDs opacos generados por el backend, no
   enteros secuenciales. Indicar que el backend valida la pertenencia del recurso al
   hogar del usuario autenticado (prevención IDOR). El frontend no asume ownership
   por la presencia del ID en la URL. (G-S6)
