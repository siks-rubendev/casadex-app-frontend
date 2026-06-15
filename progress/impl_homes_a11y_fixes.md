# Impl — homes_management a11y + guard fixes

## Cambios aplicados

| Fix | Severidad | Archivo | Descripción |
|-----|-----------|---------|-------------|
| FIX-1 | SERIOUS — WCAG 3.3.1 / 4.1.3 | `create-home-modal.component.ts` | Añadido `aria-invalid`, `aria-describedby` al `IonInput` del nombre. Errores envueltos en `<div id="name-error" aria-live="polite">`. |
| FIX-2 | SERIOUS — WCAG 1.4.3 | `homes-list.component.ts`, `home-members.component.ts` | Badges de rol cambiados de `primary`/`medium` a `color="dark"` (contraste > 10:1 con texto blanco). |
| FIX-3 | SERIOUS — WCAG 1.4.3 | `home-members.component.ts` | Avatar background cambiado de `var(--ion-color-primary)` (#E07A5F, ratio ~3.05:1) a `#3D405B` (ratio ~11.3:1). |
| FIX-4 | SERIOUS — WCAG 1.4.3 | `home-members.component.ts` | `.section-title`: color cambiado de `var(--ion-color-medium)` a `#5c5f6e` (ratio ~4.6:1); `font-weight` subido de 600 a 700; `letter-spacing` ajustado a 0.05em. |
| FIX-5 | MODERATE — WCAG 4.1.3 | `create-home-modal.component.ts`, `home-members.component.ts` | Spinner de "Crear" recibe `aria-label="Creando hogar..."`. Estado de carga envuelto en `<div role="status" aria-label="Cargando miembros...">` con spinner `aria-hidden="true"`. |
| FIX-6 | MINOR — WCAG 1.1.1 | `home-picker.component.ts`, `homes-list.component.ts` | `aria-hidden="true"` añadido al icono decorativo del chip (home-picker). Los iconos de homes-list ya lo tenían. |
| FIX-7 | MEDIUM — Guard OBS-2 | `home-members.component.ts` | Añadida validación de email con regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` antes de llamar al backend en `inviteMember()`. |

## Archivos modificados

- `frontend/src/app/shared/components/create-home-modal/create-home-modal.component.ts`
- `frontend/src/app/features/homes/homes-list/homes-list.component.ts`
- `frontend/src/app/features/homes/home-members/home-members.component.ts`
- `frontend/src/app/shared/components/home-picker/home-picker.component.ts`

## Verificación automática

```
npx tsc --noEmit   → sin errores
npx ng lint        → All files pass linting.
```
