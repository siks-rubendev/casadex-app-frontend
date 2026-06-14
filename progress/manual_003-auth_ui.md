# Pruebas manuales — Feature 3: auth_ui

| Campo | Valor |
|-------|-------|
| Fecha | 2026-06-14 |
| Package | `app` |
| Spec | `specs/003-auth_ui/spec.md` |
| Report impl | [`progress/impl_003-auth_ui.md`](./impl_003-auth_ui.md) |

## Prerrequisitos

- **Frontend:** `ng serve` activo en `http://localhost:4200`
- **Backend:** API activa en `http://localhost:8000` con endpoints `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`
- **Navegador:** Chrome con DevTools abierto (panel Network y Application → Cookies)
- **Datos de prueba:** email `demo@test.com`, password `password123`, nombre `Demo User`

## Escenarios

| # | RF | Escenario | Pasos | Resultado esperado |
|---|-----|-----------|-------|-------------------|
| M-1 | RF-1 | Registro exitoso | 1. Ir a `/auth/register` 2. Rellenar nombre, email nuevo, password (≥8 chars) 3. Pulsar "Crear cuenta" | App navega a `/app/home`; en Angular DevTools `AuthService.accessToken()` no es null |
| M-2 | RF-2 | Login exitoso | 1. Ir a `/auth/login` 2. Introducir credenciales válidas 3. Pulsar "Iniciar sesión" | App navega a `/app/home`; Network muestra POST /auth/login con 200 |
| M-3 | RF-3 | Validación formulario login | 1. Ir a `/auth/login` 2. Escribir "noesun@email" en email 3. Tocar el campo password y dejarlo vacío | Botón deshabilitado; mensaje de error "Introduce un email válido." visible debajo del campo email |
| M-4 | RF-4 | Error de credenciales | 1. Ir a `/auth/login` 2. Introducir email válido y password incorrecto 3. Pulsar "Iniciar sesión" | Aparece IonToast en la parte inferior con "Credenciales incorrectas. Revisa tu email y contraseña." (color danger, 3s) |
| M-5 | RF-5 | Guard sin token | 1. Abrir pestaña nueva / modo incógnito 2. Ir directamente a `http://localhost:4200/app/home` | App redirige automáticamente a `/auth/login` |
| M-6 | RF-6 | Recuperación silenciosa al recargar | 1. Iniciar sesión correctamente 2. Recargar la página (F5) con cookie de refresh válida | App no muestra login; permanece en la ruta protegida (token recuperado silenciosamente via `/auth/refresh`) |
| M-7 | RF-7 | Logout | 1. Iniciar sesión 2. Desde cualquier pantalla `/app/*` ejecutar logout (si hay botón) o llamar `authService.logout$().subscribe()` desde DevTools console | Network muestra POST /auth/logout con Bearer; app navega a `/auth/login`; `AuthService.accessToken()` es null |
| M-8 | RF-8 | guestGuard con token activo | 1. Iniciar sesión 2. Escribir `/auth/login` en la barra de direcciones | App redirige a `/app/home` sin mostrar el formulario de login |
| M-9 | RF-9 | Tipos de input en móvil | 1. Abrir DevTools → modo iPhone 12 2. Pulsar el campo email en login | El teclado virtual muestra `@` en posición prominente (teclado de email) |
| M-10 | RF-10 | Accesibilidad básica | 1. Ir a `/auth/login` 2. Abrir DevTools → Accessibility panel 3. Inspeccionar los inputs | Cada input tiene `aria-label`; al disparar un error aparece `aria-describedby` apuntando al div de error; el foco inicial está en el campo email |
| M-11 | Seguridad | Sin token en localStorage | 1. Iniciar sesión 2. DevTools → Application → Local Storage / Session Storage | No hay ninguna clave que contenga "token", "jwt" o "access_token" |
| M-12 | Seguridad | withCredentials en peticiones /auth/* | 1. Iniciar sesión 2. DevTools → Network → petición POST /auth/login | La petición incluye cabecera `Cookie` si ya existe cookie previa; la respuesta incluye `Set-Cookie` |

## Detalle por escenario

### M-3 — Validación de registro (password corta)

1. Ir a `/auth/register`
2. Rellenar nombre "Test" y email "test@test.com"
3. Escribir "corto" en el campo password (solo 5 chars)
4. Tocar otro campo para marcar como `touched`

Resultado esperado: mensaje "La contraseña debe tener al menos 8 caracteres." visible; botón "Crear cuenta" deshabilitado (`disabled` attribute presente).

### M-6 — Recuperación silenciosa (si backend activo)

```bash
# Verificar que el endpoint de refresh devuelve token
curl -X POST http://localhost:8000/auth/refresh \
  --cookie "refresh_token=<token_de_sesion>" \
  -H "Content-Type: application/json"
# Respuesta esperada: {"access_token": "...", "token_type": "bearer"}
```

### M-7 — Logout via Angular DevTools

En la consola del navegador, estando autenticado:
```javascript
// Angular 20 con signals
// Obtener el AuthService e invocar logout
ng.getComponent(document.querySelector('app-root'))
// Alternativamente usar el botón de logout cuando esté implementado en feature posterior
```

## Notas

- Los tests M-6, M-7, M-12 requieren backend activo. Sin backend, verificar solo con mocks en los unit tests.
- Los componentes de login y registro reciben foco automático en el primer campo 150ms después del `ngAfterViewInit` (para dar tiempo a que Ionic renderice el input nativo dentro del `ion-input`).
- Si el backend usa `SameSite=Strict` en la cookie, la prueba M-12 debe hacerse con mismo dominio (no cross-site).
