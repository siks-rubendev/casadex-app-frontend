# Spec — 003-auth_ui: Autenticación — Login y Registro

- **Feature id:** 3
- **Estado del spec:** spec_ready
- **Spec de proyecto:** [`../PROJECT.md`](../PROJECT.md)

## 1. Contexto y objetivo

Bitácora del Hogar requiere que cualquier dato del hogar quede protegido detrás
de una sesión autenticada. Esta feature entrega las pantallas de login y registro,
el servicio central `AuthService` con renovación silenciosa de token al arrancar,
y los guards que protegen las rutas internas y redirigen al invitado al flujo de
autenticación.

Sin esta feature ninguna otra feature del MVP puede funcionar: todos los tabs
(`/app/*`) dependen de que exista un access token válido en memoria. Es la puerta
de entrada a toda la aplicación.

## 2. Alcance

**Entra:**
- Pantalla de login: formulario email + contraseña, validación client-side, llamada a `POST /auth/login`.
- Pantalla de registro: formulario nombre + email + contraseña, validación client-side, llamada a `POST /auth/register`.
- `AuthService`: métodos `login$()`, `register$()`, `logout$()`, `refresh$()`, `initializeAuth$()`. Signal `accessToken` en memoria.
- `authGuard`: protege rutas `/app/*`; intenta refresh silencioso si el token es null; redirige a `/auth/login` si falla.
- `guestGuard`: protege rutas `/auth/*`; redirige a `/app/home` si ya hay token válido.
- `auth.model.ts`: interfaces TypeScript `LoginRequest`, `RegisterRequest`, `UserResponse`, `TokenResponse`.
- Renovación silenciosa al arrancar la app via `APP_INITIALIZER` o llamada en el guard.
- Logout: llama a `POST /auth/logout`, limpia el signal, navega a `/auth/login`.
- UX de error: `IonToast` para errores de API; mensaje genérico para credenciales incorrectas.
- Validación de formulario client-side: email con formato válido, contraseña mínimo 8 caracteres, campos requeridos.
- Accesibilidad WCAG 2.1 AA: `aria-label` en inputs, errores asociados con `aria-describedby`, focus en primer input al abrir la pantalla.
- Añadir `withCredentials: true` a las peticiones a `/auth/*` en el `JwtInterceptor`.

**NO entra (explícito):**
- OAuth / inicio de sesión social (Google, Apple). Fuera del MVP (PROJECT.md §4).
- Recordar sesión con `localStorage` ni ninguna otra forma de persistencia del access token entre recargas. El refresh silencioso es el mecanismo de recuperación.
- Pantalla de recuperación de contraseña (olvidé mi contraseña).
- Verificación de email tras registro.
- Gestión del perfil de usuario (cambio de contraseña, nombre). Es responsabilidad de una feature posterior.
- Logging de eventos de seguridad al backend (audit log). Se pospone por ausencia de endpoint definido en el backend MVP; se documenta como riesgo abierto.
- Selector de hogar ni HomeContextService. Feature 4.

## 3. Requisitos funcionales

- **RF-1** — El usuario puede registrarse introduciendo nombre, email y contraseña. Si el registro es exitoso, queda autenticado de inmediato (el backend emite access token + cookie de refresh) y la app navega a `/app/home`.
- **RF-2** — El usuario registrado puede iniciar sesión con email y contraseña. Tras un login exitoso, el access token queda en el signal `AuthService.accessToken` y la app navega a `/app/home`.
- **RF-3** — El formulario de login invalida el envío si el email no tiene formato válido o si algún campo está vacío. El formulario de registro invalida adicionalmente si la contraseña tiene menos de 8 caracteres.
- **RF-4** — Cuando la API devuelve un error de credenciales (login: 401; registro: 409 email ya existe), la app muestra un `IonToast` con un mensaje genérico: "Credenciales incorrectas" para login, "No se pudo crear la cuenta. Inténtalo de nuevo." para registro. No se revela si el email existe o no.
- **RF-5** — Al acceder a cualquier ruta protegida (`/app/*`) sin token en memoria, el guard intenta una renovación silenciosa (`POST /auth/refresh`). Si el refresh es exitoso, la navegación continúa. Si falla, el usuario es redirigido a `/auth/login`.
- **RF-6** — Al recargar la página, la app ejecuta `initializeAuth$()` antes de mostrar cualquier ruta protegida. Esta función llama a `POST /auth/refresh`; si obtiene un nuevo access token, lo almacena en el signal; si falla, no redirige (el guard se encargará en la siguiente navegación a una ruta protegida).
- **RF-7** — Al pulsar el botón de cerrar sesión, la app llama a `POST /auth/logout` (con `Authorization: Bearer`), borra el signal `accessToken` (lo pone a `null`) y navega a `/auth/login`. La cookie de refresh la borra el backend.
- **RF-8** — Si el usuario ya tiene token válido en memoria e intenta navegar a `/auth/login` o `/auth/register`, el `guestGuard` lo redirige a `/app/home`.
- **RF-9** — Los formularios son usables en dispositivos móviles: el input de email usa `type="email"` (activa el teclado de email en iOS/Android), el input de contraseña usa `type="password"`. Ambos tienen `autocomplete` configurado apropiadamente.
- **RF-10** — Las pantallas de login y registro cumplen WCAG 2.1 AA: cada input tiene `aria-label` o `<label>` asociado; los mensajes de error de validación están enlazados con `aria-describedby`; al abrir la pantalla, el foco recae sobre el primer campo de formulario.

## 4. Diseño propuesto

### Paquete / capa

`app` — todo el código reside bajo `frontend/src/app/`.

### Archivos a crear o modificar

| Archivo | Accion | Notas |
|---------|--------|-------|
| `src/app/core/auth/auth.model.ts` | Crear | Interfaces TypeScript del dominio de auth |
| `src/app/core/auth/auth.service.ts` | Reemplazar stub | Implementacion completa |
| `src/app/core/auth/auth.guard.ts` | Reemplazar stub | Guard real con refresh silencioso |
| `src/app/core/auth/guest.guard.ts` | Reemplazar stub | Guard real de ruta publica |
| `src/app/features/auth/login/login.component.ts` | Reemplazar stub | Componente con ReactiveForm |
| `src/app/features/auth/login/login.component.html` | Crear | Template Ionic |
| `src/app/features/auth/register/register.component.ts` | Reemplazar stub | Componente con ReactiveForm |
| `src/app/features/auth/register/register.component.html` | Crear | Template Ionic |
| `src/app/core/interceptors/jwt.interceptor.ts` | Modificar | Añadir `withCredentials: true` a peticiones `/auth/*` |

### Contrato de API

Todas las peticiones a `/auth/*` se envian con `withCredentials: true` para que el
navegador incluya y reciba la cookie HttpOnly del refresh token.

| Endpoint | Metodo | Body | Respuesta exitosa | Errores relevantes |
|----------|--------|------|-------------------|--------------------|
| `/auth/register` | POST | `{ email, password, name }` | 201 `{ id, email, name, created_at }` + Set-Cookie refresh | 409 email ya existe |
| `/auth/login` | POST | `{ email, password }` | 200 `{ access_token, token_type }` + Set-Cookie refresh | 401 credenciales invalidas |
| `/auth/refresh` | POST | — (cookie automatica) | 200 `{ access_token, token_type }` + Set-Cookie nueva cookie | 401 cookie expirada/invalida |
| `/auth/logout` | POST | — (Bearer en header) | 204 + Set-Cookie clear | 401 si token invalido |
| `/auth/me` | GET | — (Bearer en header) | 200 `{ id, email, name, created_at }` | 401 token invalido |

### Modelos / tipos — `auth.model.ts`

```typescript
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string; // siempre "bearer"
}

export interface UserResponse {
  id: string;       // UUID opaco generado por el backend
  email: string;
  name: string;
  created_at: string; // ISO 8601
}
```

### Contrato de `AuthService`

El servicio expone la siguiente interfaz publica. Todos los metodos que hacen HTTP
devuelven `Observable` (RxJS); el consumidor decide si suscribirse directamente o
convertir con `toSignal()`.

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Signal de solo lectura con el access token en memoria.
  // null = no autenticado. Nunca se persiste en localStorage/sessionStorage.
  readonly accessToken: Signal<string | null>;

  // Flags internos usados por el JwtInterceptor (ya existentes en el scaffold).
  isRefreshing: boolean;
  readonly refreshSubject$: BehaviorSubject<string | null>;

  // Autentica al usuario. En exito, almacena el access token en el signal.
  // Emite el UserResponse tras /auth/login + /auth/me si se necesita el perfil,
  // o simplemente el TokenResponse si el componente solo necesita saber que logro.
  login$(body: LoginRequest): Observable<TokenResponse>;

  // Registra al usuario. En exito, almacena el access token en el signal.
  register$(body: RegisterRequest): Observable<UserResponse>;

  // Llama a POST /auth/logout con Bearer, borra el signal, navega a /auth/login.
  logout$(): Observable<void>;

  // Llama a POST /auth/refresh (withCredentials). En exito actualiza el signal.
  // Usado por el JwtInterceptor y por initializeAuth$.
  refresh$(): Observable<string>; // devuelve el nuevo access_token como string

  // Llamado una vez al arrancar la app (APP_INITIALIZER o en el guard).
  // Intenta refresh silencioso; si falla, NO redirige (deja actuar al guard).
  // Devuelve una Promise para ser compatible con APP_INITIALIZER.
  initializeAuth$(): Promise<void>;
}
```

**Integracion de `initializeAuth$()` con `APP_INITIALIZER`:**

En `app.config.ts` se registra un `APP_INITIALIZER` que llama a
`authService.initializeAuth$()`. Esto garantiza que, antes de que Angular
renderice la primera ruta, se haya intentado el refresh silencioso. Si el refresh
tiene exito, el signal tiene el token listo cuando los guards evaluen la ruta
inicial. Si falla, el signal permanece `null` y el guard redirige a `/auth/login`.

```typescript
// app.config.ts (extracto)
{
  provide: APP_INITIALIZER,
  useFactory: (auth: AuthService) => () => auth.initializeAuth$(),
  deps: [AuthService],
  multi: true
}
```

### Comportamiento de los guards

**`authGuard` (protege `/app/*`):**

1. Lee `authService.accessToken()`.
2. Si no es `null` → permite la navegacion (`return true`).
3. Si es `null` → intenta `authService.refresh$()`:
   - Exito: almacena el nuevo token en el signal, permite la navegacion.
   - Error: redirige a `router.createUrlTree(['/auth/login'])`.

Nota: dado que `APP_INITIALIZER` ya ejecuta el refresh al arrancar, el guard
encontrara el token listo en la mayoria de los casos. El refresh en el guard es
una segunda linea de defensa para navegaciones posteriores si el token caduca
durante la sesion y el interceptor no lo ha renovado todavia.

**`guestGuard` (protege `/auth/*`):**

1. Lee `authService.accessToken()`.
2. Si no es `null` → redirige a `router.createUrlTree(['/app/home'])`.
3. Si es `null` → permite la navegacion (`return true`).

Ambos guards son funcionales (`CanActivateFn`), coherentes con la arquitectura
standalone del proyecto (PROJECT.md §6, architecture.md §4).

### Mockup textual — Pantalla de login (`/auth/login`)

```
┌──────────────────────────────────────┐
│  [IonHeader invisible / sin toolbar] │
│                                      │
│  [Logo / Ilustracion centrada]       │
│  Bitacora del Hogar                  │
│  "Tu hogar, todo en orden"           │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Correo electronico            │  │  ← IonInput type="email"
│  │  aria-label="Correo electronico"│  │     autocomplete="email"
│  └────────────────────────────────┘  │
│  [Error: Introduce un email valido]  │  ← aria-describedby apuntando al input
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Contrasena                    │  │  ← IonInput type="password"
│  │  aria-label="Contrasena"       │  │     autocomplete="current-password"
│  └────────────────────────────────┘  │
│  [Error: La contrasena es requerida] │
│                                      │
│  [Boton: Iniciar sesion]             │  ← IonButton expand="block", color="primary"
│                                      │     disabled mientras el form es invalido
│  ─────────────────────────────────── │
│  ¿No tienes cuenta? [Registrate]     │  ← routerLink="/auth/register"
│                                      │
└──────────────────────────────────────┘
```

### Mockup textual — Pantalla de registro (`/auth/register`)

```
┌──────────────────────────────────────┐
│                                      │
│  Crea tu cuenta                      │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Nombre                        │  │  ← IonInput type="text"
│  │  aria-label="Nombre completo"  │  │     autocomplete="name"
│  └────────────────────────────────┘  │
│  [Error: El nombre es requerido]     │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Correo electronico            │  │  ← IonInput type="email"
│  └────────────────────────────────┘  │
│  [Error: Introduce un email valido]  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Contrasena                    │  │  ← IonInput type="password"
│  └────────────────────────────────┘  │  autocomplete="new-password"
│  [Error: Minimo 8 caracteres]        │
│                                      │
│  [Boton: Crear cuenta]               │  ← IonButton expand="block", color="primary"
│                                      │
│  ¿Ya tienes cuenta? [Inicia sesion]  │  ← routerLink="/auth/login"
│                                      │
└──────────────────────────────────────┘
```

### IonToast para errores de API

- **Trigger:** llamada HTTP a `/auth/login` devuelve 4xx, o `/auth/register` devuelve 4xx.
- **Mensaje login:** "Credenciales incorrectas. Revisa tu email y contrasena." (identico para 401 usuario-no-encontrado y 401 contrasena-erronea, para no revelar si el email existe).
- **Mensaje registro:** "No se pudo crear la cuenta. Inténtalo de nuevo." (para 409 y cualquier otro 4xx/5xx).
- **Configuracion:** `duration: 3000`, `position: "bottom"`, `color: "danger"`.
- **Implementacion:** el componente llama a `ToastController.create(...)` e invoca `.present()` dentro del bloque `catchError` de la suscripcion.

### Comportamiento de UI por estado

| Estado | Que ve el usuario |
|--------|-------------------|
| Carga inicial | `APP_INITIALIZER` activo; se puede mostrar un `IonSpinner` en el layout raiz mientras se resuelve el refresh inicial |
| Formulario invalido | Boton "Iniciar sesion" / "Crear cuenta" deshabilitado; mensajes de error inline visibles debajo del campo tocado |
| Enviando | Boton deshabilitado con spinner; inputs deshabilitados para evitar doble envio |
| Error de API | `IonToast` en la parte inferior con el mensaje generco; el formulario vuelve a estar activo |
| Exito | Navegacion inmediata a `/app/home`; no se muestra confirmacion intermedia |

## 5. Criterios de aceptacion

- [ ] **CA-1 [RF-1]**: Un usuario nuevo puede registrarse rellenando nombre, email y contrasena (>= 8 chars) validos; tras el envio, la app navega a `/app/home` y `authService.accessToken()` devuelve una cadena no nula.
- [ ] **CA-2 [RF-2]**: Un usuario registrado puede iniciar sesion con sus credenciales; tras el envio, la app navega a `/app/home` y `authService.accessToken()` devuelve una cadena no nula.
- [ ] **CA-3 [RF-3]**: El formulario de login muestra error inline y mantiene el boton deshabilitado si el email no tiene formato valido o si algun campo esta vacio.
- [ ] **CA-4 [RF-3]**: El formulario de registro muestra error inline si la contrasena tiene menos de 8 caracteres; el boton "Crear cuenta" permanece deshabilitado hasta que todos los campos sean validos.
- [ ] **CA-5 [RF-4]**: Al introducir credenciales incorrectas en login, aparece un `IonToast` con el mensaje "Credenciales incorrectas. Revisa tu email y contrasena." No se revela si el email existe o no.
- [ ] **CA-6 [RF-4]**: Al intentar registrarse con un email ya existente, aparece un `IonToast` con el mensaje "No se pudo crear la cuenta. Inténtalo de nuevo."
- [ ] **CA-7 [RF-5]**: Acceder a `/app/home` (o cualquier `/app/*`) sin token en memoria redirige a `/auth/login` — verificable abriendo la URL en una pestana nueva sin sesion activa.
- [ ] **CA-8 [RF-5, RF-6]**: Al recargar la pagina con una cookie de refresh valida, la app recupera el access token silenciosamente y muestra la ruta protegida sin pasar por el login.
- [ ] **CA-9 [RF-5]**: Si la cookie de refresh ha expirado o es invalida, la recarga de pagina redirige al usuario a `/auth/login`.
- [ ] **CA-10 [RF-7]**: Al ejecutar el logout, `authService.accessToken()` pasa a `null` y la app navega a `/auth/login`; la accion llama a `POST /auth/logout` con el Bearer token — verificable en el panel de red del navegador.
- [ ] **CA-11 [RF-8]**: Un usuario con token valido que navega a `/auth/login` o `/auth/register` es redirigido a `/app/home`.
- [ ] **CA-12 [RF-9]**: En un dispositivo movil (o DevTools en modo movil), el campo de email abre el teclado de email (con `@` visible) y el campo de contrasena oculta los caracteres.
- [ ] **CA-13 [RF-10]**: Cada input de los formularios tiene `aria-label` o `<label>` asociado; los mensajes de error estan enlazados con `aria-describedby`; al abrir la pantalla de login/registro, el foco recae sobre el primer campo.
- [ ] **CA-14 [Seguridad]**: `authService.accessToken()` devuelve `null` tras recargar la pagina si no hay cookie de refresh valida; la inspeccion de `localStorage` y `sessionStorage` no contiene ningun token JWT.
- [ ] **CA-15 [Seguridad]**: Las peticiones a `/auth/*` llevan `withCredentials: true` — verificable en el panel de red (la peticion incluye la cabecera `Cookie` si ya existe la cookie, y la respuesta de login incluye `Set-Cookie`).
- [ ] **CA-16 [Scaffold CA-5]**: El `JwtInterceptor` no añade `Authorization: Bearer` a peticiones fuera de `environment.apiUrl`; esto se preserva tras los cambios de esta feature — verificado por unit test existente.

## 6. Plan de tests

| RF | Unit (`*.spec.ts`) | Verificacion en navegador |
|----|--------------------|--------------------------|
| RF-1, RF-2 | `auth.service.spec.ts`: mock `HttpClient`; verificar que `login$()` y `register$()` almacenan el token en el signal tras respuesta exitosa | Navegar a `/auth/login`, introducir credenciales validas, confirmar redireccion a `/app/home` y token en signal (Angular DevTools) |
| RF-3 | `login.component.spec.ts` y `register.component.spec.ts`: testear con `ReactiveFormsModule`; disparar `submit` con valores invalidos y verificar que el form permanece invalido y el boton esta `disabled` | Intentar enviar formulario con email malformado o contrasena corta; comprobar que el boton no reacciona |
| RF-4 | `login.component.spec.ts`: mock `AuthService.login$()` que devuelve `throwError({ status: 401 })`; verificar que `ToastController.create` es llamado con el mensaje correcto | Introducir credenciales incorrectas; verificar que el toast aparece con el mensaje generico |
| RF-5, RF-6 | `auth.guard.spec.ts`: mock `AuthService` con `accessToken` null; verificar que el guard llama a `refresh$()` y permite la navegacion si tiene exito, o redirige a `/auth/login` si falla | Recargar la pagina con cookie valida → acceso directo; recargar sin cookie → redireccion a login |
| RF-7 | `auth.service.spec.ts`: verificar que `logout$()` llama a `POST /auth/logout` con Bearer, pone el signal a `null` y que el componente redirige | Pulsar logout; comprobar en DevTools que se llama `POST /auth/logout` y que la app navega a `/auth/login` |
| RF-8 | `guest.guard.spec.ts`: mock `AuthService` con `accessToken` no null; verificar que el guard redirige a `/app/home` | Iniciar sesion y navegar manualmente a `/auth/login` en la barra de direcciones; debe redirigir a `/app/home` |
| RF-9 | `login.component.spec.ts`: verificar atributos `type="email"` y `type="password"` en el DOM renderizado | Abrir en Chrome DevTools modo iPhone; pulsar campo email y verificar teclado con `@` |
| RF-10 | Test de accesibilidad con `@angular/cdk/testing`: verificar presencia de `aria-label` y `aria-describedby` en el DOM; verificar que el foco inicial cae en el primer input | Usar Axe DevTools o Lighthouse Accessibility en la pantalla de login; debe obtener score >= 90 y 0 errores criticos |

## 7. Riesgos / preguntas abiertas

- [ ] **CORS con `withCredentials`:** el navegador rechaza la cookie si el backend no envía `Access-Control-Allow-Credentials: true` y si `Access-Control-Allow-Origin` es `*`. Esto debe verificarse en el entorno de desarrollo conjunto frontend+backend. Si el backend no esta disponible durante el desarrollo, el interceptor devolvera un error de red antes del error de autenticacion.
- [ ] **`SameSite=Strict` en subdomains de produccion:** si en produccion el frontend y el backend se sirven desde subdominios diferentes (ej. `app.casadex.com` y `api.casadex.com`), la cookie con `SameSite=Strict` no se enviara en la navegacion cross-site inicial. La alternativa es `SameSite=Lax` o `SameSite=None; Secure`. Esta decision es del backend pero el frontend debe coordinarla para que `withCredentials` funcione.
- [ ] **Logging de eventos de seguridad (G-S7 diferido):** el guard del proyecto recomendo enviar eventos de login/logout/refresh-fallido al backend como audit log. No hay endpoint definido en el backend MVP para ello. Se pospone. Si en el futuro se añade, `AuthService` es el punto natural para instrumentarlo.
- [ ] **`APP_INITIALIZER` vs refresh en guard:** si `APP_INITIALIZER` falla (p.ej. backend caido), Angular puede retrasar o bloquear el arranque de la app. Debe evaluarse si es preferible un timeout en `initializeAuth$()` o un manejo de error suave que permita el arranque aunque el refresh falle.
- [ ] **Toast en Ionic standalone:** `ToastController` requiere `IonicModule` o registro explícito del controlador. Verificar que esta disponible en la configuracion standalone del scaffold antes de implementar.

## 8. Consideraciones de seguridad

### Almacenamiento del token (G-S1 cerrado)

El access token se guarda exclusivamente en el Angular Signal `AuthService.accessToken`
(memoria JS). No se escribe en `localStorage`, `sessionStorage`, `IndexedDB` ni
ninguna otra API de persistencia del navegador. El token desaparece al cerrar la
pestana o recargar la pagina. La persistencia de sesion se recupera mediante el
refresh token almacenado en una cookie `HttpOnly; Secure; SameSite=Strict` emitida y
gestionada unicamente por el backend. JS no puede leer esta cookie, lo que elimina el
vector de exfiltración via XSS.

### Cookie de refresh y CSRF (G-S1 / G-S9)

Con `SameSite=Strict`, la cookie de refresh no se envia en peticiones cross-site, lo
que mitiga el CSRF sin necesidad de un token CSRF adicional. Las peticiones de
renovacion usan `POST /auth/refresh` con `withCredentials: true`; el backend debe
emitir la cookie con los atributos `HttpOnly; Secure; SameSite=Strict`.

### Formulario y autocomplete

- El campo de email usa `autocomplete="email"` para que el gestor de contrasenas del
  navegador lo identifique correctamente.
- El campo de contrasena en login usa `autocomplete="current-password"`; en registro
  usa `autocomplete="new-password"`. Esto permite que el gestor de contrasenas ofrezca
  autocompletado o generacion de contrasena, mejorando la seguridad real del usuario.
- No se deshabilita el autocomplete del navegador (`autocomplete="off"` esta
  desaconsejado por WCAG y por los estandares de seguridad modernos).

### No revelacion de informacion (RF-4)

Los mensajes de error para login son genericos: "Credenciales incorrectas" se muestra
tanto si el email no existe como si la contrasena es incorrecta. Esto evita la
enumeracion de cuentas. El mismo principio aplica al registro: el mensaje generico no
confirma si el email ya estaba registrado.

### Anti-bucle de refresh (G-S5 heredado del scaffold)

El `JwtInterceptor` ya implementa el flag `isRefreshing` y la exclusion de rutas
`/auth/*` del manejo de 401. Esta feature no modifica esa logica; solo añade
`withCredentials: true` a las peticiones `/auth/*`. Cualquier cambio en el interceptor
debe preservar los criterios CA-5 a CA-8 de la feature 2 (scaffold).

### Enlace "¿No tienes cuenta?" y otros enlaces externos

El enlace entre login y registro usa `routerLink` de Angular, no `<a href>` externo,
por lo que no requiere `rel="noopener"`. Si en el futuro se añaden enlaces a terminos
de servicio u otras paginas externas, deben llevar `rel="noopener noreferrer"`.
