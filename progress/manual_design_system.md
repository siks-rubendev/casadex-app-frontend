# Pruebas manuales — Feature 5: design_system (Warm Home Hybrid)

| Camp | Valor |
|------|-------|
| Data | 2026-06-15 |
| Package | `app` |
| Spec | `specs/005-design_system/spec.md` |
| Report impl | [`progress/impl_design_system.md`](./impl_design_system.md) |

## Prerequisitos

- Servidor dev arrancado: `cd frontend && ng serve` → `http://localhost:4200`
- Cuenta de usuario registrada en la API local o usar DevTools para inspeccionar estilos sin backend
- Navegador: Chrome (para usar DevTools > Elements > Computed y Accessibility)
- No se requiere backend activo para CA-1, CA-2, CA-5, CA-6, CA-7, CA-8 (inspeccion de estilos)

## Escenarios

| # | CA | Escenario | Pasos | Resultado esperado |
|---|-----|----------|--------|------------------|
| M-1 | CA-1 | Tokens en :root | 1. Abrir DevTools > Elements. 2. Seleccionar `<html>`. 3. Ir a Computed > buscar `--color-primary`. | Valor `#9f4122`. Buscar `--color-secondary` → `#006a63`. Buscar `--spacing-md` → `16px`. Buscar `--radius-full` → `9999px`. No debe aparecer `#E07A5F` en ningun token. |
| M-2 | CA-2 | Tipografia Quicksand en headlines | 1. Navegar a `/auth/login`. 2. Seleccionar el `<h1>` "Bitacora del Hogar" en Elements. 3. Ir a Computed > font-family. | Debe mostrar `Quicksand`. Para un `<p>` o `<ion-input>` → debe mostrar `Nunito Sans`. |
| M-3 | CA-3 | Sin referencias antiguas | 1. Abrir terminal en `frontend/`. 2. Ejecutar: `grep -r "#E07A5F\|#3D405B\|#FAF7F2\|Plus Jakarta Sans" src/` | Salida vacia (cero resultados). |
| M-4 | CA-4 | Cuatro pantallas sin errores visuales | 1. Navegar a `/auth/login`. 2. Navegar a `/auth/register`. 3. Iniciar sesion y navegar a `/app/settings/homes`. 4. Verificar el HomePicker en el header. | Ninguna pantalla muestra colores del tema anterior (terracota #E07A5F, pizarra #3D405B, crema #FAF7F2). No hay errores en consola. El fondo general es lino (#fff8f6). |
| M-5 | CA-5 | Botones pill con gradiente | 1. En `/auth/login`, seleccionar el boton "Iniciar sesion" en Elements > Styles. 2. Buscar `--background` y `--border-radius`. 3. Pulsar el boton rapidamente y observar. | `--border-radius: 9999px`. `--background: linear-gradient(...)`. Al pulsar: transform scale(0.98) visible brevemente. |
| M-6 | CA-6 | Inputs Filled | 1. En `/auth/login`, seleccionar `<ion-item>` que contiene el input de email. 2. Ir a Computed. | `--background: #feeae4` (o `var(--color-surface-container)`). `--border-radius: 12px`. |
| M-7 | CA-7 | Cards con sombra terracota | 1. Navegar a cualquier pantalla con `ion-card` (si existe en las rutas implementadas). 2. Seleccionar `<ion-card>` en Elements > Computed. | `border-radius: 24px` (1.5rem). `box-shadow: 0 4px 20px rgba(159, 65, 34, 0.10)`. |
| M-8 | CA-8 | Chips y badges pill + contraste | 1. En el header, seleccionar el `<ion-chip>` del HomePicker. 2. Ir a Computed: border-radius. 3. Ir a Accessibility > Contrast Ratio. | `border-radius: 9999px`. Contrast ratio > 4.5:1. Fondo: `#f2ded9`, texto: `#231916` → ratio ~13:1. |
| M-9 | CA-9 | Build verde | 1. Ejecutar `ng lint --max-warnings=0`. 2. Ejecutar `npx tsc --noEmit`. 3. Ejecutar `ng build --configuration production`. | Los tres comandos terminan con exit code 0. |
| M-10 | CA-10 | WCAG AA contraste | 1. Usar DevTools Chrome > Elements > Accessibility > Contrast Ratio. 2. Verificar los pares del spec §7. Especial atencion a: `#752305` sobre `#ff8a65` (on-primary-container / primary-container) y `#006f67` sobre `#8bf1e6` (on-secondary-container / secondary-container). | Todos los pares superan 4.5:1 (texto normal) o 3:1 (texto grande). Los dos pares marcados como limite verificados con herramienta precisa. |

## Detalle por escenario

### M-1 — Inspeccion de tokens :root en DevTools

1. Abrir `http://localhost:4200` en Chrome.
2. F12 > Elements > seleccionar `<html>`.
3. Panel Computed (lado derecho) > filtrar por `--color-primary`.
4. Confirmar `#9f4122`.
5. Filtrar por `--color-secondary` → `#006a63`.
6. Filtrar por `--color-surface` → `#fff8f6`.
7. Filtrar por `--color-on-surface` → `#231916`.
8. Filtrar por `--spacing-md` → `16px`.
9. Filtrar por `--radius-full` → `9999px`.
10. Buscar cualquier token del tema anterior (`--color-accent`, `--color-text-muted`) → no deben aparecer.

### M-2 — Tipografia en DevTools

1. Navegar a `/auth/login`.
2. Seleccionar el elemento `<h1>` en Elements.
3. Computed > font-family → debe mostrar `Quicksand, sans-serif` (o Quicksand en primero lugar).
4. Seleccionar un `<p>` o el `<ion-input>` de email.
5. Computed > font-family → debe mostrar `Nunito Sans, system-ui, sans-serif`.

### M-5 — Boton pill con gradiente

1. Navegar a `/auth/login`.
2. Seleccionar `<ion-button color="primary">`.
3. En Styles del panel, buscar `--background` → debe ser `linear-gradient(180deg, #9f4122 0%, #7f2a0d 100%)` o con las variables.
4. Buscar `--border-radius` → `9999px`.
5. Hacer clic rapido en el boton: se aprecia brevemente un ligero encogimiento (scale 0.98) + sombra interior.

### M-8 — Chip HomePicker contraste

1. Navegar a `/app/home` con sesion iniciada.
2. En el header, localizar el chip con el nombre del hogar activo.
3. Seleccionar el elemento `<ion-chip>` en DevTools > Elements.
4. Computed > border-radius → `9999px`.
5. Accessibility (panel lateral) > Contrast Ratio → ratio > 4.5:1.
6. Los colores son: fondo `#f2ded9`, texto `#231916` → ratio esperado ~13:1.

## Notas

- Para CA-7 (cards): si no hay `ion-card` en las pantallas actuales, verificar que las reglas globales estan presentes en el CSS generado usando DevTools > Sources > styles.css y buscar `ion-card`.
- Los 9 test failures de `LoginComponent` en `ng test` son pre-existentes (no relacionados con el design system) y no bloquean el CA-9 (ng lint + tsc + ng build pasan con exit 0).
- El dark.system.css esta comentado; si el sistema operativo tiene modo oscuro activado durante las pruebas, la app debe mostrarse siempre en tema claro.
