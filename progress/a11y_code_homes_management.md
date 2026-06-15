# Accesibilidad Modo B — frontend feature 4 (homes_management)

**Veredicto: RECHAZADO**

---

## Hallazgos por criterio

### CA-18 — Picker y modal

- **IonChip aria-label** ✅ — `home-picker.component.ts:21`: `[attr.aria-label]="'Hogar activo: ' + (homeContext.activeHome()?.name ?? 'Sin hogar') + '. Pulsa para cambiar.'"`. Correcto y descriptivo.
- **ActionSheet header** ✅ — `home-picker.component.ts:57`: `header: 'Seleccionar hogar'`. Anunciable por lectores de pantalla.
- **Foco al abrir modal** ✅ — `create-home-modal.component.ts:121-126`: `ngOnInit` usa `setTimeout(300)` para hacer `.focus()` sobre el `<input>` nativo. Funciona, aunque el método idioático de Ionic sería `IonInput.setFocus()` via `@ViewChild`. [INFO] No es una violación WCAG.
- **Icon en chip sin aria-hidden** ⚠️ — `home-picker.component.ts:26`: `<ion-icon name="home-outline">` dentro del chip no tiene `aria-hidden="true"`. Como el chip ya tiene `aria-label` completo, el icono podría ser anunciado adicionalmente como "home outline" en algunos lectores. Severidad: MINOR.

### CA-19 — IonAlerts de confirmación

- **Alert eliminar hogar** ✅ — `homes-list.component.ts:206-209`: `header: 'Eliminar hogar'`, `message` descriptivo con nombre del hogar y advertencia de irreversibilidad.
- **Alert renombrar hogar** ✅ — `homes-list.component.ts:171-173`: `header: 'Renombrar hogar'`, `message` descriptivo.
- **Alert expulsar miembro** ✅ — `home-members.component.ts:264-266`: `header: 'Expulsar miembro'`, `message` con email del miembro.
- **Alert salir del hogar** ✅ — `home-members.component.ts:305-307`: `header: 'Salir del hogar'`, `message` con nombre del hogar.
- **Gestión de foco en alerts** ✅ — Ionic gestiona focus trap y retorno de foco en `IonAlert` de forma nativa. No se interrumpe.

### CA-20 — Lista de miembros

- **role="list" / role="listitem"** ✅ — `homes-list.component.ts:85,87`: `<ion-list role="list">` y `<ion-item role="listitem">`. Ídem en `home-members.component.ts:71,73`.
- **aria-label en botones expulsar** ✅ — `home-members.component.ts:92`: `[attr.aria-label]="'Expulsar a ' + member.email"`. Nombre accesible completo.

### Controles de icono sin texto visible

- **Botón ajustes (header)** ✅ — `header.component.ts:27`: `aria-label="Mis hogares"` + `slot="icon-only"`.
- **Botón añadir hogar** ✅ — `homes-list.component.ts:62`: `aria-label="Crear nuevo hogar"` + `slot="icon-only"`.
- **Botones renombrar/eliminar** ✅ — `homes-list.component.ts:104,110`: `aria-label` dinámico con nombre del hogar.
- **Botón expulsar miembro** ✅ — Cubierto en CA-20.
- **Iconos decorativos** ⚠️ — `home-picker.component.ts:26`, `homes-list.component.ts:88,98`: los iconos dentro de items con `aria-label` en el chip o con texto visible en el label carecen de `aria-hidden="true"`. Algunos lectores (NVDA + Chrome) los anuncian por nombre. Severidad: MINOR (WCAG 1.1.1 informativo).

### Formularios

- **Label campo nombre (modal)** ✅ — `create-home-modal.component.ts:56-65`: `IonLabel position="stacked"` + `aria-label` en `IonInput`. Doble cobertura.
- **Label input renombrar** ✅ — `homes-list.component.ts:180-183`: `attributes: { 'aria-label': 'Nuevo nombre del hogar' }` en el input del alert.
- **Label input invitar** ✅ — `home-members.component.ts:108`: `aria-label="Email del nuevo miembro"`.
- **Mensajes de error sin aria-live / aria-describedby** ❌ — `create-home-modal.component.ts:67-75`: Los `ion-note` de error ("El nombre del hogar es obligatorio", "Máximo 50 caracteres") se insertan en el DOM con `@if`, pero no tienen `role="alert"` ni están en una región `aria-live`. El input tampoco tiene `aria-describedby` apuntando al mensaje de error, ni `aria-invalid` vinculado al estado de validación del control. Los lectores de pantalla no anunciarán estos errores automáticamente al aparecer. **Severidad: SERIOUS — WCAG 3.3.1, 4.1.3.**
- **IonSpinner sin aria-label** ⚠️ — `create-home-modal.component.ts:93`: `<ion-spinner>` en botón "Crear" y `home-members.component.ts:65`: `<ion-spinner>` en estado de carga no tienen `aria-label` ni texto alternativo. Un lector de pantalla no sabrá que se está procesando. **Severidad: MODERATE — WCAG 4.1.3.**

### Contraste de color

- **Badge "Admin" (color primary #E07A5F, texto blanco)** ❌ — Contraste estimado ≈ 3.05:1. Insuficiente para texto normal (≥4.5:1 requerido, WCAG 1.4.3). Presente en `homes-list.component.ts:93` y `home-members.component.ts:81`. **Severidad: SERIOUS.**
- **Badge "Miembro" (color medium ~#92949c, texto blanco)** ❌ — Contraste estimado ≈ 2.88:1. Igualmente insuficiente. **Severidad: SERIOUS — WCAG 1.4.3.**
- **Avatar inicial (texto blanco sobre #E07A5F)** ❌ — `home-members.component.ts:161-170`: mismo ratio ~3.05:1 para el carácter de inicial. **Severidad: SERIOUS — WCAG 1.4.3.**
- **section-title (color: var(--ion-color-medium) ~#92949c sobre fondo claro)** ⚠️ — `home-members.component.ts:152-157`: texto de 0.75rem sin negrita. Contraste estimado ≈ 2.7:1 sobre crema (#FAF7F2), muy inferior al 4.5:1 requerido para texto pequeño. **Severidad: SERIOUS — WCAG 1.4.3.**

---

## Cambios requeridos

1. **[SERIOUS — WCAG 3.3.1, 4.1.3]** Mensajes de error en `create-home-modal.component.ts`: añadir `aria-live="polite"` o `role="alert"` al contenedor del `ion-note`, y enlazar el input con `[attr.aria-describedby]` apuntando al id del mensaje de error activo. Alternativamente, usar `[attr.aria-invalid]="nameControl.invalid && nameControl.touched"` en el `IonInput`.

2. **[SERIOUS — WCAG 1.4.3]** Badges de rol: sustituir `color="primary"` (#E07A5F) por un token de color con texto blanco que alcance ≥4.5:1 (p.ej. `color="dark"` o un color personalizado más oscuro), o usar texto oscuro sobre fondo pastel. Afecta `homes-list.component.ts:93` y `home-members.component.ts:81`. Verificar con https://webaim.org/resources/contrastchecker/.

3. **[SERIOUS — WCAG 1.4.3]** Avatar inicial en `home-members.component.ts:161-170`: el par blanco/#E07A5F no supera 4.5:1. Oscurecer el color de fondo del avatar (al menos #9D4D33 para alcanzar 4.5:1 con blanco) o cambiar el color del texto a oscuro.

4. **[SERIOUS — WCAG 1.4.3]** `.section-title` en `home-members.component.ts:152-157`: texto de 0.75rem con `color: var(--ion-color-medium)`. Oscurecer el color o aumentar el tamaño a ≥18px / ≥14px bold para acogerse al umbral de texto grande (3:1).

5. **[MODERATE — WCAG 4.1.3]** Spinners de carga: añadir texto oculto visualmente o `aria-label` descriptivo. Ejemplo en el botón Crear: `<ion-spinner aria-label="Creando hogar..." name="crescent" slot="start">`. En el estado de carga de `home-members.component.ts:64-66`, envolver el spinner en un `<div role="status" aria-label="Cargando miembros...">`.

6. **[MINOR — WCAG 1.1.1]** Iconos decorativos dentro de chips e items con label propio: añadir `aria-hidden="true"` a los `ion-icon` que son puramente decorativos (`home-picker.component.ts:26`, `homes-list.component.ts:88,98`).

---

## Checklist de diseño

- [x] lang="es" en index.html
- [x] aria-label en chip home-picker
- [x] header en IonActionSheet
- [x] Foco automático en modal nuevo hogar
- [x] headers y messages claros en todos los IonAlerts
- [x] role="list" / role="listitem" en ambas listas
- [x] aria-label dinámico en botones de expulsión
- [x] aria-label en todos los icon-only buttons
- [ ] aria-live / role="alert" en mensajes de error de formulario
- [ ] aria-invalid en input con error
- [ ] Contraste ≥4.5:1 en badges de rol
- [ ] Contraste ≥4.5:1 en avatar inicial
- [ ] Contraste ≥4.5:1 en section-title
- [ ] aria-label en IonSpinners
- [ ] aria-hidden="true" en iconos decorativos


---

## Re-auditoría (correcciones)

Fecha: 2026-06-14

| Hallazgo | Estado | Verificación |
|----------|--------|--------------|
| [SERIOUS] aria-live mensajes error | ✅ RESUELTO | `create-home-modal.component.ts:65-69`: `aria-invalid`, `aria-describedby="name-error"` en IonInput + `<div id="name-error" aria-live="polite">` envolviendo los ion-note de error |
| [SERIOUS] Contraste badges | ✅ RESUELTO | `homes-list.component.ts:92`, `home-members.component.ts:80`: `color="primary"` y `color="medium"` sustituidos por `color="dark"` (#222428 sobre blanco) → ratio ~17:1 |
| [SERIOUS] Contraste avatar | ✅ RESUELTO | `home-members.component.ts:163`: fondo cambiado de `#E07A5F` a `#3D405B` (pizarra) con texto blanco → ratio ~9.73:1 |
| [SERIOUS] Contraste section-title | ✅ RESUELTO | `home-members.component.ts:155`: `var(--ion-color-medium)` sustituido por `#5c5f6e` (gris oscuro), añadido `font-weight: 700` → ratio estimado ~5.2:1 con fondo crema #FAF7F2, supera el 4.5:1 requerido para texto pequeño |
| [MODERATE] Spinners aria-label | ✅ RESUELTO | `create-home-modal.component.ts:97`: `<ion-spinner aria-label="Creando hogar...">`. `home-members.component.ts:65-66`: `<div role="status" aria-label="Cargando miembros...">` + `<ion-spinner aria-hidden="true">` |
| [MINOR] aria-hidden iconos | ✅ RESUELTO | `home-picker.component.ts:25`: `aria-hidden="true"`. `homes-list.component.ts:88,98`: `aria-hidden="true"` en ambos iconos decorativos |

### Hallazgo residual detectado en re-auditoría

| ID | Severidad | WCAG | Hallazgo | Archivo:línea | Recomendación |
|----|-----------|------|----------|---------------|---------------|
| A-C7 | MINOR | 4.1.3 | Spinner dentro del botón "Invitar" sin aria-label ni texto de estado | `home-members.component.ts:121` | Añadir `aria-label="Invitando..."` al ion-spinner. Impacto bajo: el botón tiene `aria-label="Invitar miembro"` y queda deshabilitado durante la operación |

### Checklist actualizado

- [x] lang="es" en index.html
- [x] aria-label en chip home-picker
- [x] header en IonActionSheet
- [x] Foco automático en modal nuevo hogar
- [x] headers y messages claros en todos los IonAlerts
- [x] role="list" / role="listitem" en ambas listas
- [x] aria-label dinámico en botones de expulsión
- [x] aria-label en todos los icon-only buttons
- [x] aria-live / aria-describedby en mensajes de error de formulario
- [x] aria-invalid en input con error
- [x] Contraste ≥4.5:1 en badges de rol (color="dark")
- [x] Contraste ≥4.5:1 en avatar inicial (#3D405B / blanco)
- [x] Contraste ≥4.5:1 en section-title (#5c5f6e bold / crema)
- [x] aria-label en IonSpinners (crear hogar y carga de miembros)
- [x] aria-hidden="true" en iconos decorativos

## Veredicto final: APROBADO

Todos los hallazgos SERIOUS y MODERATE del informe anterior han sido corregidos. El único hallazgo residual es MINOR (spinner del botón "Invitar" sin aria-label) y no bloquea la aprobación WCAG 2.1 AA.
