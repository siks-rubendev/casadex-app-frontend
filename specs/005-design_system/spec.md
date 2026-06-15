# Spec — 005-design_system: Guía de estilos — Warm Home Hybrid Design System

- **Feature id:** 5
- **Estado del spec:** spec_ready
- **Spec de proyecto:** [`../PROJECT.md`](../PROJECT.md)
- **Referencia visual:** no aplica (design system definido por tokens — sin mockups de ui-interpreter).

---

## 1. Visión y objetivos

La app fue scaffoldeada con el tema "Bitácora" (terracota `#E07A5F`, pizarra `#3D405B`, crema `#FAF7F2`, fuente Plus Jakarta Sans). Ese tema cumplió su función durante el scaffolding y las features 3 y 4, pero los colores y la tipografía no responden al lenguaje visual definitivo del producto.

Esta feature reemplaza completamente el sistema de tokens visuales por el **Design System "Warm Home Hybrid"**: una paleta Material You derivada del terracota oscuro `#9F4122`, un secundario teal profundo `#006A63`, superficies en lino cálido `#FFF8F6` y una tipografía de dos capas (Quicksand para títulos, Nunito Sans para cuerpo). Los cambios son exclusivamente de presentación: no se toca lógica de negocio, routing ni servicios.

**Qué cambia:**
- Tokens de color: 40+ variables CSS en `:root` que reemplazan las 15 del tema anterior.
- Tipografía: las fuentes Plus Jakarta Sans y JetBrains Mono se sustituyen por Quicksand y Nunito Sans.
- Filosofía de componentes: botones pill con gradiente, inputs "Filled", cards con sombra ambiental terracota, chips pill.
- Las cuatro pantallas ya implementadas (login, registro, homes, selector de hogar) se actualizan para respetar el nuevo vocabulario visual.

**Qué NO cambia:** lógica de servicios, routing, tests unitarios del interceptor o guards, estructura de componentes Angular.

---

## 2. Tokens de diseño

### 2.1 Tokens de color — variables CSS completas

El implementer borra el contenido actual de `src/theme/variables.scss` y lo reemplaza con el bloque siguiente en `:root`. Se mantienen las variables `--ion-color-*` que Ionic necesita internamente (se mapean a los tokens nuevos donde proceda).

| Variable CSS | Valor | Rol semántico |
|---|---|---|
| `--color-surface` | `#fff8f6` | Fondo general de la app |
| `--color-surface-dim` | `#e9d6d1` | Superficie atenuada (separadores, estados hover ligeros) |
| `--color-surface-bright` | `#fff8f6` | Superficie resaltada (idéntica a surface en tema claro) |
| `--color-surface-container-lowest` | `#ffffff` | Contenedor más elevado (modales, popovers) |
| `--color-surface-container-low` | `#fff1ed` | Contenedor bajo (secciones dentro de página) |
| `--color-surface-container` | `#feeae4` | Contenedor estándar (fondo de inputs "Filled") |
| `--color-surface-container-high` | `#f8e4df` | Contenedor alto (headers de tarjeta) |
| `--color-surface-container-highest` | `#f2ded9` | Contenedor más alto (chips, badges de fondo suave) |
| `--color-on-surface` | `#231916` | Texto principal sobre superficie |
| `--color-on-surface-variant` | `#56423c` | Texto secundario / muted sobre superficie |
| `--color-inverse-surface` | `#392e2b` | Superficie invertida (snackbars, toasts oscuros) |
| `--color-inverse-on-surface` | `#ffede8` | Texto sobre superficie invertida |
| `--color-outline` | `#89726b` | Bordes visibles (separadores, divisores) |
| `--color-outline-variant` | `#ddc0b8` | Bordes sutiles (bordes de card en reposo) |
| `--color-surface-tint` | `#9f4122` | Tinte de elevación (overlay de primario en superficies elevadas) |
| `--color-primary` | `#9f4122` | Primario — terracota oscuro |
| `--color-on-primary` | `#ffffff` | Texto sobre primario |
| `--color-primary-container` | `#ff8a65` | Contenedor primario (tono suave del terracota) |
| `--color-on-primary-container` | `#752305` | Texto sobre contenedor primario |
| `--color-inverse-primary` | `#ffb59e` | Primario inverso (modo oscuro futuro) |
| `--color-secondary` | `#006a63` | Secundario — teal profundo |
| `--color-on-secondary` | `#ffffff` | Texto sobre secundario |
| `--color-secondary-container` | `#8bf1e6` | Contenedor secundario |
| `--color-on-secondary-container` | `#006f67` | Texto sobre contenedor secundario |
| `--color-tertiary` | `#735c00` | Terciario — dorado oscuro |
| `--color-on-tertiary` | `#ffffff` | Texto sobre terciario |
| `--color-tertiary-container` | `#cca620` | Contenedor terciario |
| `--color-on-tertiary-container` | `#4d3d00` | Texto sobre contenedor terciario |
| `--color-error` | `#ba1a1a` | Error |
| `--color-on-error` | `#ffffff` | Texto sobre error |
| `--color-error-container` | `#ffdad6` | Contenedor de error (fondo de mensajes de error) |
| `--color-on-error-container` | `#93000a` | Texto sobre contenedor de error |
| `--color-primary-fixed` | `#ffdbd0` | Fixed primario (badges permanentes) |
| `--color-primary-fixed-dim` | `#ffb59e` | Fixed primario atenuado |
| `--color-on-primary-fixed` | `#3a0b00` | Texto sobre fixed primario |
| `--color-on-primary-fixed-variant` | `#7f2a0d` | Texto variante sobre fixed primario |
| `--color-secondary-fixed` | `#8ef4e9` | Fixed secundario |
| `--color-secondary-fixed-dim` | `#71d7cd` | Fixed secundario atenuado |
| `--color-on-secondary-fixed` | `#00201d` | Texto sobre fixed secundario |
| `--color-on-secondary-fixed-variant` | `#00504a` | Texto variante sobre fixed secundario |
| `--color-tertiary-fixed` | `#ffe087` | Fixed terciario |
| `--color-tertiary-fixed-dim` | `#ebc23e` | Fixed terciario atenuado |
| `--color-on-tertiary-fixed` | `#241a00` | Texto sobre fixed terciario |
| `--color-on-tertiary-fixed-variant` | `#574500` | Texto variante sobre fixed terciario |
| `--color-background` | `#fff8f6` | Alias de surface (Ionic `--ion-background-color`) |
| `--color-on-background` | `#231916` | Alias de on-surface |
| `--color-surface-variant` | `#f2ded9` | Superficie variante (alias de surface-container-highest) |

**Mapeo a variables Ionic** (en el mismo bloque `:root`):

| Variable Ionic | Valor |
|---|---|
| `--ion-background-color` | `#fff8f6` |
| `--ion-background-color-rgb` | `255, 248, 246` |
| `--ion-text-color` | `#231916` |
| `--ion-text-color-rgb` | `35, 25, 22` |
| `--ion-color-primary` | `#9f4122` |
| `--ion-color-primary-rgb` | `159, 65, 34` |
| `--ion-color-primary-contrast` | `#ffffff` |
| `--ion-color-primary-contrast-rgb` | `255, 255, 255` |
| `--ion-color-primary-shade` | `#7f2a0d` |
| `--ion-color-primary-tint` | `#ffb59e` |
| `--ion-color-secondary` | `#006a63` |
| `--ion-color-secondary-rgb` | `0, 106, 99` |
| `--ion-color-secondary-contrast` | `#ffffff` |
| `--ion-color-secondary-contrast-rgb` | `255, 255, 255` |
| `--ion-color-secondary-shade` | `#00504a` |
| `--ion-color-secondary-tint` | `#8bf1e6` |
| `--ion-color-danger` | `#ba1a1a` |
| `--ion-color-danger-rgb` | `186, 26, 26` |
| `--ion-color-danger-contrast` | `#ffffff` |
| `--ion-color-danger-contrast-rgb` | `255, 255, 255` |
| `--ion-color-danger-shade` | `#93000a` |
| `--ion-color-danger-tint` | `#ffdad6` |
| `--ion-color-success` | `#006a63` |
| `--ion-color-success-rgb` | `0, 106, 99` |
| `--ion-color-warning` | `#735c00` |
| `--ion-color-warning-rgb` | `115, 92, 0` |
| `--ion-item-background` | `#feeae4` |
| `--ion-card-background` | `#ffffff` |
| `--ion-font-family` | `'Nunito Sans', system-ui, sans-serif` |
| `--ion-border-radius` | `1rem` |

### 2.2 Tokens de espaciado

| Variable CSS | Valor | Uso |
|---|---|---|
| `--spacing-xs` | `4px` | Separación mínima (gap interno de iconos) |
| `--spacing-sm` | `12px` | Separación estrecha (padding de chip, gap de row) |
| `--spacing-md` | `16px` | Espaciado estándar (padding de ion-item) |
| `--spacing-lg` | `24px` | Padding interno de cards |
| `--spacing-xl` | `32px` | Secciones amplias |
| `--spacing-xxl` | `48px` | Padding de pantallas de auth |
| `--spacing-container` | `20px` | Padding horizontal de ion-content con ion-padding |

### 2.3 Tokens de radio de borde

| Variable CSS | Valor | Uso |
|---|---|---|
| `--radius-sm` | `0.25rem` | Badges de estado pequeños |
| `--radius-default` | `0.5rem` | Radio base (chips secundarios) |
| `--radius-md` | `0.75rem` | — |
| `--radius-lg` | `1rem` | Headers de toolbar, ítems de lista |
| `--radius-xl` | `1.5rem` | Cards principales |
| `--radius-full` | `9999px` | Botones pill, chips pill, badges pill |

---

## 3. Tipografía

### 3.1 Carga de Google Fonts

El implementer reemplaza en `src/index.html` el tag `<link>` de Google Fonts actual (que carga `Plus+Jakarta+Sans` y `JetBrains+Mono`) por:

```
https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&family=Nunito+Sans:wght@400;600;700&display=swap
```

La etiqueta de `preconnect` hacia `https://fonts.googleapis.com` y `https://fonts.gstatic.com` se conserva tal cual.

El `<meta name="theme-color">` pasa de `#E07A5F` a `#9f4122`.

### 3.2 Asignación tipográfica

| Elemento | Fuente | Peso | Tamaño/Interlineado | Letter-spacing |
|---|---|---|---|---|
| `h1`, `.headline-xl` | Quicksand | 700 | 32px / 40px | -0.02em |
| `h2`, `.headline-lg` | Quicksand | 700 | 24px / 32px | — |
| `h3`, `.headline-md` | Quicksand | 600 | 20px / 28px | — |
| `h4` | Quicksand | 600 | 18px / 26px | — |
| `.body-lg` | Nunito Sans | 400 | 18px / 26px | — |
| `body`, `p`, `.body-md` | Nunito Sans | 400 | 16px / 24px | — |
| `label`, `.label-md` | Nunito Sans | 600 | 14px / 20px | 0.01em |
| `.label-sm`, small | Nunito Sans | 700 | 12px / 16px | — |
| `input`, `ion-input` | Nunito Sans | 400 | 16px / 24px | — |

Las clases de utilidad (`.headline-xl`, `.headline-lg`, `.headline-md`, `.body-lg`, `.body-md`, `.label-md`, `.label-sm`) se definen en `src/global.scss` como reglas globales, no en componentes individuales.

### 3.3 Actualización de `--ion-font-family`

El valor de `--ion-font-family` en `variables.scss` pasa de `'Plus Jakarta Sans'` a `'Nunito Sans'`. Los headings anulan la fuente localmente con `font-family: 'Quicksand', sans-serif` aplicado mediante las clases de utilidad del punto anterior.

---

## 4. Componentes afectados

### 4.1 `src/theme/variables.scss`

**Acción:** reescritura completa del contenido de `:root`.

- Eliminar todas las variables del tema anterior (terracota `#E07A5F`, pizarra `#3D405B`, crema `#FAF7F2`, Plus Jakarta Sans, JetBrains Mono y sus derivadas).
- Insertar el bloque completo de tokens de §2.1, §2.2 y §2.3.
- Mantener el comentario de cabecera con el nombre del nuevo tema.
- No añadir media queries de tema oscuro (fuera de alcance en MVP).

### 4.2 `src/global.scss`

**Acción:** añadir estilos globales de tipografía y componentes al final del archivo, sin tocar los imports de Ionic existentes ni las reglas `.error-message` y `.field-hint` (que siguen siendo válidas, pero el color de `.error-message` pasa de `#9B3A20` a `var(--color-on-error-container)` = `#93000a` para trazabilidad con el nuevo token).

Reglas a añadir:

1. **Clases de tipografía** (`.headline-xl` a `.label-sm`): `font-family`, `font-size`, `line-height`, `font-weight`, `letter-spacing` según §3.2. Aplicar también a los selectores nativos `h1`, `h2`, `h3`, `h4` con `font-family: 'Quicksand', sans-serif`.

2. **Botones primarios** (`.btn-primary`, `ion-button[color="primary"]`):
   - `border-radius: var(--radius-full)` — pill.
   - `background: linear-gradient(180deg, var(--color-primary) 0%, var(--color-on-primary-fixed-variant) 100%)` — gradiente vertical sutil de `#9f4122` hacia `#7f2a0d`.
   - `color: var(--color-on-primary)`.
   - En `:active`: `transform: scale(0.98)` + `box-shadow: inset 0 2px 4px rgba(0,0,0,0.2)`.
   - Eliminar cualquier referencia previa al color `#E07A5F` en estilos de botón.

3. **Inputs "Filled"** (regla global para `ion-item`, `ion-input`):
   - `--background: var(--color-surface-container)` — rellena el fondo del item con `#feeae4`.
   - `--border-radius: 12px` — en el host del ion-item / slot del input.
   - Sin borde exterior en reposo (Ionic ya aplica `--border-color: transparent` en el estado normal; verificar que no haya override que lo reactive).
   - En `:focus-within`: añadir `outline: 2px solid var(--color-primary)` desplazado 2px hacia fuera (para WCAG 2.4.11 Focus Appearance).

4. **Cards** (`ion-card`):
   - `--background: var(--color-surface-container-lowest)` = `#ffffff`.
   - `border-radius: var(--radius-xl)` = `1.5rem`.
   - `box-shadow: 0 4px 20px rgba(159, 65, 34, 0.10)` — sombra ambiental terracota.
   - Padding interno `var(--spacing-lg)` = `24px`.

5. **Chips / Badges** (`ion-chip`, `ion-badge`):
   - `border-radius: var(--radius-full)`.
   - Para `ion-chip` predeterminado: fondo `var(--color-surface-container-highest)` (`#f2ded9`), texto `var(--color-on-surface)` (`#231916`) — alto contraste.
   - Para `ion-badge`: fondo `var(--color-primary)`, texto `var(--color-on-primary)`.

6. **Tab bar** (`ion-tab-bar`, `ion-tab-button`):
   - `--background: var(--color-surface-container-low)` = `#fff1ed`.
   - Tab activa: color `var(--color-secondary)` = `#006a63` (ya era pizarra; pasa a teal). El implementer verifica que el CSS de Ionic aplicado por `[aria-selected="true"]` usa `--color-tab-button-color-selected` o equivalente Ionic y lo sobreescribe con el nuevo teal.

7. **Header toolbar** (`ion-toolbar[color="primary"]`):
   - El `color="primary"` pasa a usar `--color-primary` nuevo (`#9f4122`); no se necesita cambio en el template, solo que el token esté correctamente mapeado a `--ion-color-primary`.

### 4.3 `src/index.html`

**Acción:**
- Reemplazar el tag `<link>` de Google Fonts (ver §3.1).
- Actualizar `<meta name="theme-color" content="...">` de `#E07A5F` a `#9f4122`.

### 4.4 No existe `tailwind.config` en el proyecto

La exploración del repositorio confirma que no hay ningún archivo `tailwind.config.*` en `frontend/`. El proyecto usa Ionic CSS + SCSS con variables CSS personalizadas; no se usa Tailwind. Este apartado no requiere acción.

### 4.5 Pantalla login — `src/app/features/auth/login/`

Archivos: `login.component.html` y `login.component.ts` (solo el HTML necesita ajuste visual).

**Cambios en el template:**

- El `<div class="auth-container">` debe mostrar el fondo `var(--color-background)` y el texto `var(--color-on-surface)`. Si tiene estilos en línea o en el `:host` que fijen el color antiguo, eliminarlos.
- El `<h1 class="auth-title">` debe recibir la clase `.headline-xl` (o aplicar directamente `font-family: 'Quicksand'`) para que tome la tipografía correcta automáticamente via la regla global de `h1`.
- Los `<ion-item>` que envuelven los inputs heredarán automáticamente el fondo `var(--color-surface-container)` y el `border-radius: 12px` de la regla global de §4.2.
- El `<ion-button color="primary">` heredará automáticamente el pill + gradiente de la regla global de §4.2.
- Si en `login.component.ts` o en un bloque `styles: [...]` hay referencias a colores hardcodeados del tema anterior (`#E07A5F`, `#3D405B`, `#FAF7F2`, `Plus Jakarta Sans`), eliminarlas.

### 4.6 Pantalla registro — `src/app/features/auth/register/`

Mismos criterios que §4.5. Los `ion-item` e `ion-button[color="primary"]` heredarán los estilos globales. Verificar que no hay colores hardcodeados en el componente.

### 4.7 Selector de hogar (`HomePicker`) — `src/app/shared/components/home-picker/home-picker.component.ts`

El componente usa `ion-chip` con `color="light"` (línea 22). **Cambio:** quitar el atributo `color="light"` para que el chip herede los estilos globales del §4.2 (fondo `--color-surface-container-highest`, texto `--color-on-surface`). Alternativamente, sustituir `color="light"` por `color="primary"` si el diseño prefiere un chip con tinte terracota — la elección es del implementer siempre que se cumpla CA-8 (alto contraste).

El estilo en línea `max-width: 130px` del `ion-chip` se conserva.

### 4.8 Gestión de hogares — `src/app/features/homes/homes-list/homes-list.component.ts`

- El SVG del estado vacío tiene el stroke hardcodeado a `#E07A5F` (líneas 76-78). Cambiar a `stroke="currentColor"` y envolver el SVG en un elemento con `color: var(--color-primary)`, o sustituir el valor por `var(--color-primary)` vía el atributo `stroke`.
- El `ion-badge` con `color="dark"` (línea 94) pasa a no usar color de Ionic; en su lugar aplicar las reglas globales de badge (fondo primario, texto blanco) o bien mantener `color="dark"` si el contraste se verifica (pregunta abierta §8).
- El `ion-button fill="solid" color="primary"` del botón "Crear tu primer hogar" hereda el pill y gradiente de la regla global de §4.2.

### 4.9 Modal crear hogar — `src/app/shared/components/create-home-modal/create-home-modal.component.ts`

- El `ion-button fill="solid" color="primary"` hereda el pill + gradiente global.
- El `ion-item` del input del nombre hereda el fondo `surface-container` y `border-radius: 12px` global.
- Sin cambios estructurales en el template.

### 4.10 Header — `src/app/layout/header/header.component.ts`

- El `ion-toolbar color="primary"` usa `--ion-color-primary` que ahora apunta a `#9f4122`. El contraste del texto blanco sobre `#9f4122` es verificable (ver §7).
- El estilo en línea `.header-title { color: white; }` es correcto con el nuevo token primario.
- Sin otros cambios en el template.

### 4.11 Tabs — `src/app/layout/tabs/tabs.component.ts`

- Añadir en la hoja de estilos del componente (o en `global.scss`) el override de la tab activa: `ion-tab-button.tab-selected { color: var(--color-secondary); }` para que use el teal `#006a63` en lugar del anterior pizarra `#3D405B`. El cambio de token hace que esto funcione automáticamente si `--ion-color-secondary` está actualizado.
- Sin cambios en el template.

---

## 5. Guía de migración

El implementer sigue estos pasos en orden para garantizar que no quedan referencias al tema anterior:

1. **Actualizar `src/theme/variables.scss`** — reescribir completamente el bloque `:root` con los nuevos tokens (§2.1, §2.2, §2.3). No dejar ninguna variable antigua.

2. **Actualizar `src/index.html`** — reemplazar la URL de Google Fonts y el `theme-color` (§3.1, §4.3).

3. **Actualizar `src/global.scss`** — añadir clases de tipografía y reglas globales de componentes (§4.2). Actualizar el color de `.error-message` al nuevo token.

4. **Buscar referencias al tema anterior** en todo el código fuente:
   - Buscar los literales `#E07A5F`, `#3D405B`, `#FAF7F2`, `#C4624A`, `#F2A08E`, `#81B29A`, `#F2CC8F`, `#6B6F8C`, `Plus Jakarta Sans`, `JetBrains Mono`, `--color-primary-shade`, `--color-primary-tint`, `--color-secondary-tint`, `--color-accent`.
   - El comando de referencia es: `grep -r "#E07A5F\|#3D405B\|#FAF7F2\|#C4624A\|Plus Jakarta Sans\|JetBrains Mono" src/`.
   - Cada ocurrencia debe migrarse al nuevo token correspondiente o eliminarse.

5. **Actualizar componentes individuales** con colores hardcodeados (§4.5–§4.11).

6. **Verificar compilación**: `ng lint`, `tsc --noEmit`, `ng build --configuration production` con código de salida 0 (CA-9).

7. **Verificación visual en DevTools**: inspeccionar `:root` en el panel Elements y confirmar que los tokens nuevos están presentes y los antiguos ausentes.

---

## 6. Criterios de aceptación

- [ ] **CA-1:** Las variables CSS del tema Warm Home Hybrid (colores, tipografía, espaciado, radios) están definidas en `:root` y reemplazan las del tema anterior. Verificable: inspeccionar `:root` en DevTools > Elements > Computed; deben aparecer `--color-primary: #9f4122`, `--color-secondary: #006a63`, `--color-surface: #fff8f6`, `--color-on-surface: #231916`, `--spacing-md: 16px`, `--radius-full: 9999px`. No debe aparecer ninguna variable del tema anterior (`#E07A5F`, `#3D405B`, `--color-accent`).

- [ ] **CA-2:** La fuente Quicksand se usa en todos los headlines (`h1`-`h4`) y la fuente Nunito Sans en body, labels e inputs. Verificable: seleccionar un `<h1>` en DevTools > Elements > Computed > font-family → debe mostrar "Quicksand". Seleccionar un párrafo o un `ion-input` → debe mostrar "Nunito Sans".

- [ ] **CA-3:** Los colores primario (`#9f4122`), secundario (`#006a63`), surface (`#fff8f6`) y on-surface (`#231916`) son los únicos activos en el tema. No quedan referencias al tema anterior en ningún archivo fuente bajo `src/`. Verificable: el comando `grep -r "#E07A5F\|#3D405B\|#FAF7F2\|Plus Jakarta Sans" src/` devuelve cero resultados.

- [ ] **CA-4:** Las cuatro pantallas implementadas (login en `/auth/login`, registro en `/auth/register`, lista de hogares en `/app/settings/homes`, selector de hogar en el header) muestran el nuevo estilo sin errores visuales ni de compilación. Verificable: navegar a cada pantalla con `ng serve` y confirmar que los colores visibles coinciden con la paleta nueva y no hay errores en consola.

- [ ] **CA-5:** Los botones primarios (`ion-button[color="primary"]`) tienen apariencia pill (`border-radius: 9999px`), gradiente vertical sutil de `#9f4122` a `#7f2a0d` y efecto de profundidad táctil en `:active` (`transform: scale(0.98)` + `box-shadow: inset 0 2px 4px rgba(0,0,0,0.2)`). Verificable: inspeccionar el botón "Iniciar sesión" en DevTools > Elements > Styles; pulsar el botón y observar el efecto de escala.

- [ ] **CA-6:** Los inputs usan estilo "Filled" con fondo `var(--color-surface-container)` (`#feeae4`) y `border-radius: 12px`. Verificable: inspeccionar un `ion-item` que envuelva un `ion-input` en DevTools → `--background: #feeae4`, `--border-radius: 12px`.

- [ ] **CA-7:** Las cards (`ion-card`) muestran `border-radius ≥ 16px` y `box-shadow` con tinte terracota (`rgba(159, 65, 34, 0.10)`). Verificable: si existen cards en pantalla, inspeccionar en DevTools > Elements > Computed > box-shadow.

- [ ] **CA-8:** Los chips (`ion-chip`) y badges (`ion-badge`) son pill-shaped (`border-radius: 9999px`) con texto de alto contraste sobre fondo tintado suave. Verificable: inspeccionar el chip del `HomePicker` en DevTools; el ratio de contraste texto/fondo debe superar 4.5:1 (WCAG AA).

- [ ] **CA-9:** `ng lint`, `tsc --noEmit` y `ng build --configuration production` terminan con código de salida 0. Verificable: ejecutar cada comando en la carpeta `frontend/` y confirmar que no hay errores.

- [ ] **CA-10:** La app pasa la auditoría de contraste WCAG 2.1 AA para todos los pares de color definidos en el tema. Verificable: usar la herramienta de contraste de DevTools (Chrome > Elements > Accessibility) o un checker externo para los pares listados en §7.

---

## 7. Auditoría WCAG 2.1 AA — pares de color a verificar

WCAG 2.1 AA exige ratio mínimo 4.5:1 para texto normal y 3:1 para texto grande (>= 18px regular o >= 14px bold).

| Par | Color texto | Color fondo | Ratio mínimo exigido | Ratio esperado (estimado) |
|---|---|---|---|---|
| Texto principal sobre surface | `#231916` | `#fff8f6` | 4.5:1 | ~18:1 (excelente) |
| Texto muted sobre surface | `#56423c` | `#fff8f6` | 4.5:1 | ~8:1 (pasa AA) |
| on-primary sobre primary | `#ffffff` | `#9f4122` | 4.5:1 | ~5.8:1 (pasa AA) |
| on-secondary sobre secondary | `#ffffff` | `#006a63` | 4.5:1 | ~6.4:1 (pasa AA) |
| on-error sobre error | `#ffffff` | `#ba1a1a` | 4.5:1 | ~5.9:1 (pasa AA) |
| on-error-container sobre error-container | `#93000a` | `#ffdad6` | 4.5:1 | ~9.1:1 (pasa AA) |
| on-surface-container sobre surface-container | `#231916` | `#feeae4` | 4.5:1 | ~14:1 (pasa AA) |
| on-surface-container-highest (chips) | `#231916` | `#f2ded9` | 4.5:1 | ~13:1 (pasa AA) |
| on-primary-container sobre primary-container | `#752305` | `#ff8a65` | 4.5:1 | ~4.6:1 (límite — verificar con herramienta) |
| on-secondary-container sobre secondary-container | `#006f67` | `#8bf1e6` | 4.5:1 | ~4.5:1 (límite — verificar con herramienta) |
| Texto header (blanco) sobre primary | `#ffffff` | `#9f4122` | 4.5:1 | ~5.8:1 (pasa AA) |
| Tab activa sobre surface-container-low | `#006a63` | `#fff1ed` | 4.5:1 | ~6.3:1 (pasa AA) |
| Outline (bordes) sobre surface | `#89726b` | `#fff8f6` | 3:1 (componentes UI) | ~4.0:1 (pasa AA) |

Los dos pares marcados como "límite" (`on-primary-container / primary-container` y `on-secondary-container / secondary-container`) deben verificarse con una herramienta precisa (WebAIM Contrast Checker o la integración de DevTools de Chrome) antes de cerrar la feature. Si alguno no supera 4.5:1, el implementer sustituye el color de texto por la variante más oscura disponible en el token adyacente.

---

## 8. Riesgos / preguntas abiertas

- [ ] **ion-badge con `color="dark"` en homes-list**: El badge "Admin / Miembro" usa `color="dark"` de Ionic. Con el nuevo tema, `--ion-color-dark` no está redefinido y puede resultar en un color inesperado. El implementer debe verificar el contraste resultante o migrar el badge a los estilos globales de §4.2 (eliminar `color="dark"` y dejar que hereden los estilos globales).

- [ ] **Efecto de gradiente en ios-button de Ionic**: Ionic aplica sus propios estilos de botón con especificidad alta mediante shadow DOM. La regla de gradiente del §4.2 puede necesitar la propiedad `--background` de Ionic en lugar de `background` para sobrepasar los estilos shadow DOM. El implementer debe probar ambas alternativas y documentar la que funcione.

- [ ] **`border-radius` en `ion-item` / `ion-input`**: Ionic gestiona el radio de borde del item mediante las variables `--border-radius` en el shadow DOM del ion-item. El implementer debe verificar que la asignación global funciona en Ionic >= 8 o debe añadir la variable CSS directamente en el selector `:root` como `--ion-item-border-radius: 12px` si existe dicha variable en la versión instalada.

- [ ] **Comportamiento del gradiente en botones deshabilitados**: cuando `[disabled]="true"` está activo, Ionic reduce la opacidad del botón. El gradiente puede resultar extraño visualmente. Se acepta el comportamiento por defecto de Ionic para botones deshabilitados (sin acción adicional requerida).

- [ ] **Compatibilidad de `@import` de dark mode en `global.scss`**: El import `@import "@ionic/angular/css/palettes/dark.system.css"` activará el tema oscuro del sistema si el usuario tiene el modo oscuro activado. Los tokens del nuevo tema no tienen contrapartida en modo oscuro. Se recomienda que el implementer comente esa línea mientras el tema oscuro no esté definido (fuera de alcance en MVP), o confirme que el import no afecta al tema claro.

---

## 9. Plan de tests

| Criterio | Test automatizado | Verificación manual en navegador |
|---|---|---|
| CA-1 (tokens en :root) | No aplica test unitario de CSS. | DevTools > Elements > :root > Computed. Buscar `--color-primary`, `--color-secondary`, `--color-surface`. |
| CA-2 (tipografía) | No aplica. | Seleccionar `<h1>` y `<p>` en Elements > Computed > font-family. |
| CA-3 (sin referencias antiguas) | Script de grep en CI: `grep -r "#E07A5F\|#3D405B\|#FAF7F2\|Plus Jakarta Sans" src/` con salida 0. | Revisión visual de paleta en todas las pantallas. |
| CA-4 (pantallas sin errores) | `ng build --configuration production` (integrado en CA-9). | Navegar a `/auth/login`, `/auth/register`, `/app/settings/homes` con `ng serve`. Sin errores en consola. |
| CA-5 (botones pill + gradiente) | No aplica test unitario. | Inspeccionar `ion-button[color="primary"]` en Styles; pulsar para observar `:active`. |
| CA-6 (inputs Filled) | No aplica. | Inspeccionar `ion-item + ion-input` en Computed: `background-color` y `border-radius`. |
| CA-7 (cards) | No aplica. | Inspeccionar `ion-card` en Computed: `box-shadow` y `border-radius`. |
| CA-8 (chips pill + contraste) | No aplica. | Inspeccionar `ion-chip` del HomePicker; verificar ratio con DevTools Accessibility. |
| CA-9 (build verde) | `ng lint && tsc --noEmit && ng build --configuration production` — código salida 0 en cada paso. | Ejecutar `./init.sh` en `frontend/`. |
| CA-10 (WCAG AA) | No aplica test unitario. | Usar DevTools Chrome > Elements > Accessibility > Contrast Ratio para los pares de §7. |
