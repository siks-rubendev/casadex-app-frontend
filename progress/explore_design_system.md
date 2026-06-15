# Exploración — 005-design_system

Fecha: 2026-06-15
Agente: architect

## Archivos que deberán modificarse (rutas reales)

### 1. Tokens y estilos globales

| Archivo | Tipo de cambio |
|---|---|
| `frontend/src/theme/variables.scss` | Reescritura completa del bloque `:root`. Elimina 15 variables del tema anterior (terracota `#E07A5F`, pizarra `#3D405B`, crema `#FAF7F2`, Plus Jakarta Sans, JetBrains Mono y derivadas). Inserta 45+ variables del Design System Warm Home Hybrid. |
| `frontend/src/global.scss` | Añadir clases de tipografía (`.headline-xl` a `.label-sm`) y reglas globales de botones pill, inputs Filled, cards y chips. Actualizar color de `.error-message` al nuevo token `--color-on-error-container`. |
| `frontend/src/index.html` | Reemplazar URL Google Fonts (de Plus Jakarta Sans + JetBrains Mono a Quicksand + Nunito Sans). Actualizar `<meta name="theme-color">` de `#E07A5F` a `#9f4122`. |

### 2. Componentes con colores hardcodeados a migrar

| Archivo | Líneas de referencia | Qué cambiar |
|---|---|---|
| `frontend/src/app/features/homes/homes-list/homes-list.component.ts` | L76-78 (SVG stroke `#E07A5F`) | Cambiar stroke a `currentColor` o a `var(--color-primary)`. |
| `frontend/src/app/features/homes/homes-list/homes-list.component.ts` | L94 (`ion-badge color="dark"`) | Verificar contraste o migrar a estilos globales de badge. |
| `frontend/src/app/shared/components/home-picker/home-picker.component.ts` | L22 (`ion-chip color="light"`) | Quitar atributo `color` para heredar estilos globales. |

### 3. Componentes que heredarán los estilos globales sin edición de template

Los siguientes archivos no requieren cambios de template si las reglas globales de `global.scss` están bien definidas. Solo requieren verificación visual:

| Archivo | Qué hereda |
|---|---|
| `frontend/src/app/features/auth/login/login.component.html` | `ion-item` → fondo surface-container; `ion-button[color="primary"]` → pill + gradiente. |
| `frontend/src/app/features/auth/register/register.component.html` | Igual que login. |
| `frontend/src/app/shared/components/create-home-modal/create-home-modal.component.ts` | `ion-item + ion-input` → Filled; `ion-button[color="primary"]` → pill + gradiente. |
| `frontend/src/app/layout/header/header.component.ts` | `ion-toolbar[color="primary"]` → nuevo `#9f4122` vía `--ion-color-primary`. |
| `frontend/src/app/layout/tabs/tabs.component.ts` | Tab activa → color `--ion-color-secondary` = `#006a63`. |

### 4. Archivos que NO necesitan cambios

| Archivo | Razón |
|---|---|
| `frontend/angular.json` | Estilos referenciados (`src/global.scss`, `src/theme/variables.scss`) no cambian de ruta. |
| `frontend/src/app/core/**` | Sin superficie visual ni referencias de color. |
| `frontend/src/app/features/auth/login/login.component.ts` | Sin estilos inline ni colores hardcodeados en el TS. |
| `frontend/src/app/features/auth/register/register.component.ts` | Sin estilos inline ni colores hardcodeados en el TS. |
| `frontend/src/app/features/homes/home-members/**` | Feature de miembros no tiene pantalla implementada visualmente. |
| `frontend/src/app/features/dashboard/**` | Stub sin estilos. |
| `frontend/src/app/features/rooms/**` | Stub sin estilos. |
| `frontend/src/app/features/documents/**` | Stub sin estilos. |
| `frontend/src/app/features/tasks/**` | Stub sin estilos. |
| `frontend/src/app/features/expenses/**` | Stub sin estilos. |

### 5. No existe Tailwind en el proyecto

La búsqueda en `frontend/` no ha encontrado ningún archivo `tailwind.config.*`. El proyecto usa Ionic CSS + SCSS con variables CSS personalizadas exclusivamente. No se necesita acción en configuración de Tailwind.

## Resumen de hallazgos clave

- **Token actual de variables**: `src/theme/variables.scss` define 15 variables bajo `:root` (L1-L79). Cargado en `angular.json` junto a `src/global.scss` (L34: `"styles": ["src/global.scss", "src/theme/variables.scss"]`).
- **Fuentes actuales**: `index.html` L26 carga `Plus+Jakarta+Sans:wght@400;500;600;700` y `JetBrains+Mono:wght@400;500`.
- **Color primario actual**: `#E07A5F` (terracota suave). Referencia hardcodeada en `homes-list.component.ts` L76 (stroke SVG) y en `index.html` L21 (`theme-color`).
- **Chipset del home-picker**: `ion-chip color="light"` en `home-picker.component.ts` L22. Necesita migración para cumplir CA-8.
- **Inputs actuales**: usan `ion-item > ion-input` sin estilos "Filled" (fondo transparente heredado de Ionic). La migración a Filled se hace enteramente via `global.scss` sin tocar templates.
- **Botones**: `ion-button color="primary"` en login, register y create-home-modal. Migran a pill + gradiente via `global.scss`.
