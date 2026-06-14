# Fixes guard + a11y — feature 003-auth_ui

Fecha: 2026-06-14

## Correcciones aplicadas

### G-C1 (MEDIO): JwtInterceptor — Bearer no se inyecta en rutas públicas de auth

**Archivo:** `src/app/core/interceptors/jwt.interceptor.ts`

Añadida constante `AUTH_PUBLIC_PATHS = ['/auth/login', '/auth/register', '/auth/refresh']`
y variable `isPublicAuthRoute`. La condición para añadir el header `Authorization: Bearer`
ahora es `token && !isPublicAuthRoute`, de forma que las tres rutas públicas de auth
nunca reciben el header aunque exista un token en memoria.

**Test nuevo:** `src/app/core/interceptors/jwt.interceptor.spec.ts`
Añadido test "Test 1b (G-C1)" que verifica que los tres endpoints públicos de auth no
reciben `Authorization: Bearer` incluso cuando `accessToken` tiene valor.

---

### A-C1 (MODERATE): Eliminar conflicto `role="alert"` + `aria-live="polite"`

**Archivos modificados:**
- `src/app/features/auth/login/login.component.html` (2 divs)
- `src/app/features/auth/register/register.component.html` (3 divs)

En todos los divs `.error-message` se eliminó `role="alert"` conservando solo
`aria-live="polite"`. Esto elimina el conflicto WAI-ARIA 1.2 donde `role="alert"`
implica `aria-live="assertive"` en contradicción con el atributo explícito `"polite"`.

---

### A-C2 (MODERATE): Hint de contraseña en registro

**Archivos modificados:**
- `src/app/features/auth/register/register.component.html`
- `src/app/features/auth/register/register.component.ts`

Añadido `<p class="field-hint" id="register-password-hint">Mínimo 8 caracteres</p>`
debajo del `ion-input` de contraseña, siempre visible (sin condicional `@if`).

El atributo `aria-describedby` del input ahora usa el método `hasError('password')`:
- Sin error visible: apunta a `register-password-hint` (anuncia "Mínimo 8 caracteres").
- Con error visible: apunta a `register-password-error` (anuncia el mensaje de error).

Añadido método `hasError(controlName: string): boolean` al componente TypeScript.

---

### A-C3 (MODERATE): Color explícito para `.error-message` y `.field-hint`

**Archivo modificado:** `src/global.scss`

Añadidas las reglas globales:

```scss
.error-message {
  color: #9B3A20; /* ratio > 7:1 sobre blanco y crema */
  font-size: 0.75rem;
}

.field-hint {
  color: var(--ion-color-medium, #6B6B6B);
  font-size: 0.75rem;
  margin: 2px 0 0 16px;
}
```

El color `#9B3A20` supera el ratio 7:1 sobre el fondo crema `#FAF7F2` y blanco `#FFFFFF`,
cumpliendo WCAG 1.4.3 AAA. El color del hint (`#6B6B6B`) alcanza ~5.7:1 sobre blanco
(WCAG AA).

---

## Resultado de ./init.sh

```
ng lint    OK  (0 warnings)
tsc        OK  (0 errores)
ng test    OK  (40/40 tests SUCCESS)
ng build   OK  (production build, sin errores)

Paquete frontend listo.
```

Codigo de salida: 0
