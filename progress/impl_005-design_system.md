# Implementacion — Feature 5: design_system (Warm Home Hybrid)

| Camp | Valor |
|------|-------|
| Data | 2026-06-15 |
| Package | `app` |
| Spec | `specs/005-design_system/spec.md` |
| Implementador | agent / sesion |
| Pruebas manuales | [`progress/manual_design_system.md`](./manual_design_system.md) |

## Resumen ejecutivo

Se ha reemplazado completamente el tema visual "Bitacora" (terracota #E07A5F, pizarra #3D405B, crema #FAF7F2) por el Design System "Warm Home Hybrid". Los cambios son exclusivamente de presentacion: 40+ tokens CSS en `:root`, nueva tipografia Quicksand + Nunito Sans, estilos globales de botones pill con gradiente, inputs Filled, cards con sombra ambiental terracota, chips/badges pill y tab bar teal. Los cuatro componentes con colores hardcodeados del tema anterior han sido actualizados.

## Cobertura del spec

| CA | Criterio (breve) | Archivos afectados | Como se verifica |
|----|-----------------|---------|-----------------|
| CA-1 | Tokens Warm Home Hybrid en `:root` | `src/theme/variables.scss` | DevTools > :root + [M-1](./manual_design_system.md#m-1) |
| CA-2 | Tipografia Quicksand headlines / Nunito Sans body | `src/global.scss` | DevTools > font-family + [M-2](./manual_design_system.md#m-2) |
| CA-3 | Cero referencias al tema anterior en src/ | todos los `.ts`, `.scss`, `.html` | grep exit 0 + [M-3](./manual_design_system.md#m-3) |
| CA-4 | Cuatro pantallas sin errores visuales | `src/app/features/auth/login/`, `register/`, `homes/homes-list/`, `shared/components/home-picker/` | [M-4](./manual_design_system.md#m-4) |
| CA-5 | Botones pill + gradiente + :active | `src/global.scss` | DevTools > Styles de ion-button + [M-5](./manual_design_system.md#m-5) |
| CA-6 | Inputs Filled: fondo surface-container + border-radius 12px | `src/global.scss` | DevTools > Computed ion-item + [M-6](./manual_design_system.md#m-6) |
| CA-7 | Cards con border-radius xl y sombra terracota | `src/global.scss` | DevTools > Computed ion-card + [M-7](./manual_design_system.md#m-7) |
| CA-8 | Chips y badges pill con alto contraste | `src/global.scss`, `home-picker.component.ts` | DevTools Accessibility + [M-8](./manual_design_system.md#m-8) |
| CA-9 | ng lint, tsc --noEmit, ng build --configuration production: exit 0 | todos | comandos en CI + [M-9](./manual_design_system.md#m-9) |
| CA-10 | WCAG 2.1 AA pares de color documentados en spec §7 | `src/theme/variables.scss` | DevTools Accessibility + [M-10](./manual_design_system.md#m-10) |

## Cambios en el codigo

### Archivos nuevos

Ninguno.

### Archivos modificados

- `src/theme/variables.scss` — reescritura completa: eliminados todos los tokens del tema Bitacora, insertados 40+ tokens Warm Home Hybrid (§2.1 colores, §2.2 espaciado, §2.3 radios) + mapeo completo a variables Ionic
- `src/index.html` — Google Fonts reemplazado por `Quicksand:wght@600;700&Nunito+Sans:wght@400;600;700`; `theme-color` actualizado de `#E07A5F` a `#9f4122`
- `src/global.scss` — se comenta `dark.system.css`; se actualiza `.error-message` al token `var(--color-on-error-container)`; se anade bloque completo: clases tipograficas (`.headline-xl` a `.label-sm`, `h1`-`h4`), reglas globales de botones pill + gradiente, inputs Filled, cards, chips/badges pill, tab bar
- `src/app/features/homes/homes-list/homes-list.component.ts` — SVG estado vacio: atributos `stroke="#E07A5F"` → `stroke="currentColor"` + `style="color: var(--color-primary)"` en el `<svg>`; `ion-badge color="dark"` → sin atributo `color`
- `src/app/shared/components/home-picker/home-picker.component.ts` — `ion-chip color="light"` → sin atributo `color` (hereda estilos globales)
- `src/app/features/homes/home-members/home-members.component.ts` — `.avatar-initial { background: #3D405B }` → `background: var(--color-secondary)`; `.section-title { color: #5c5f6e }` → `color: var(--color-on-surface-variant)` (fix reviewer); `ion-badge color="dark"` eliminado — hereda estilos globales de `ion-badge` en `global.scss` (fix reviewer)

## UI

- **Rutas afectadas:** `/auth/login`, `/auth/register`, `/app/settings/homes`, `/app/settings/homes/:id/members` (header con HomePicker)
- **Pruebas manuales:** [`progress/manual_design_system.md`](./manual_design_system.md)

## Decisiones tecnicas para riesgos del spec §8

**Gradiente en ion-button (shadow DOM):** Se uso `--background: linear-gradient(...)` (variable CSS de Ionic) en lugar de `background: linear-gradient(...)`. Esto penetra el shadow DOM de Ionic correctamente. Tambien se uso `--border-radius: var(--radius-full)` como variable Ionic en lugar de `border-radius` directo.

**border-radius en ion-item:** Se uso `--border-radius: 12px` como variable CSS de Ionic en el selector `ion-item` global, junto con `border-radius: 12px` para el host. Ionic 8 respeta `--border-radius` en el shadow DOM del item.

**ion-badge color="dark":** Se elimino el atributo `color="dark"` del badge en `homes-list.component.ts`. El badge hereda los estilos globales de `ion-badge` en `global.scss` (fondo `var(--color-primary)` #9f4122, texto `var(--color-on-primary)` blanco) con ratio ~5.8:1, que supera WCAG AA.

**dark.system.css:** Comentado en `global.scss`. Los nuevos tokens no tienen contrapartida oscura; activar el import causaria estilos inesperados cuando el usuario tiene modo oscuro en el sistema.

**home-members avatar (#3D405B hardcodeado):** Encontrado en `home-members.component.ts` (fuera de los archivos listados en §4 del spec pero con referencia al tema anterior). Se migro a `var(--color-secondary)` (#006a63, teal profundo) — mismo rol semantico (color de avatar de usuario sin foto).

## Verificacion automatica

```
ng lint --max-warnings=0    → exit 0 ("All files pass linting.")
tsc --noEmit                → exit 0 (sin salida)
ng build --configuration production → exit 0 (build completado en ~4.4s)
grep -r "#E07A5F|#3D405B|#FAF7F2|#C4624A|Plus Jakarta Sans|JetBrains Mono" src/ → 0 resultados
init.sh                     → "[OK] Paquete frontend listo."
```

**Nota sobre ng test:** 9 tests de `LoginComponent` fallan por `No provider found for HttpClient` (raiz: en feature 4 se inyecto `HomeContextService` en `LoginComponent`, pero `login.component.spec.ts` no fue actualizado para proveer `HttpClient`). Esta regresion es pre-existente a esta feature (design_system no toca logica de negocio ni specs de tests).

## Desviaciones del spec

- **home-members.component.ts no estaba en §4:** El archivo no aparecia en la lista de componentes a modificar (§4.5–§4.11) pero contenia una referencia hardcodeada al color pizarra `#3D405B`. Se migro para cumplir CA-3 (cero referencias al tema anterior en src/).

## Review

### Primera pasada — 2026-06-15 — CHANGES_REQUESTED

- **Veredicto:** CHANGES_REQUESTED
- **Bloqueos:**
  1. BLOQUEANTE — progress/guard_code_design_system.md no existia. Resuelto.
  2. BLOQUEANTE — progress/a11y_code_design_system.md no existia.
  3. BLOQUEANTE — home-members.component.ts:169 contenia color #5c5f6e hardcodeado. Resuelto.
  4. MENOR — home-members.component.ts:93-96: ion-badge color="dark" persistia. Resuelto.

### Segunda pasada — 2026-06-15 — CHANGES_REQUESTED

- **Veredicto:** CHANGES_REQUESTED
- **Hallazgos resueltos:**
  - [x] guard_code_design_system.md existe y veredicto APPROVED.
  - [x] home-members.component.ts:167 — .section-title usa color: var(--color-on-surface-variant). #5c5f6e eliminado.
  - [x] home-members.component.ts:93-96 — ion-badge sin color="dark". Hereda estilos globales.
- **Bloqueo pendiente:**
  - [ ] progress/a11y_code_design_system.md NO EXISTE. El agente accessibility esta habilitado en .harness/config.json y la feature tiene superficie UI. Regla dura: no se puede aprobar sin a11y_code en APPROVED. Remitir a accessibility (Modo B).
- **CA cubiertos:** CA-1 a CA-10 todos cubiertas por implementacion + evidencia manual. Solo bloquea la precondicion a11y.
- **./init.sh:** VERDE (ng lint exit 0, tsc exit 0, ng build production exit 0). 9 failures de LoginComponent pre-existentes y documentados.

### Tercera pasada — 2026-06-15 — APPROVED

- **Veredicto:** APPROVED
- **Precondiciones:**
  - [x] guard_code_design_system.md existe en disco y veredicto APROBADO (sin bloqueos).
  - [x] a11y_code_design_system.md existe en disco y veredicto APROBADO_CON_ADVERTENCIAS (sin bloqueantes).
- **Fixes verificados en codigo:**
  - [x] home-members.component.ts:167 — `.section-title { color: var(--color-on-surface-variant) }`. Hardcode #5c5f6e ausente.
  - [x] home-members.component.ts:93-96 — `<ion-badge slot="end">` sin atributo color. ion-badge color="dark" eliminado.
- **Cobertura CA:**
  - [x] CA-1: tokens Warm Home Hybrid en `:root` — src/theme/variables.scss verifica --color-primary:#9f4122, --color-secondary:#006a63, --color-surface:#fff8f6, --spacing-md:16px, --radius-full:9999px.
  - [x] CA-2: tipografia Quicksand/Nunito Sans — global.scss contiene reglas h1-h4 y clases .headline-xl a .label-sm; --ion-font-family: 'Nunito Sans'.
  - [x] CA-3: cero referencias al tema anterior en src/ — grep exit 0 documentado en Verificacion automatica.
  - [x] CA-4: cuatro pantallas cubiertas por M-4 con pasos de navegacion y URL explicitas.
  - [x] CA-5: botones pill + gradiente + :active — global.scss + M-5 con pasos de inspeccion DevTools.
  - [x] CA-6: inputs Filled border-radius:12px fondo #feeae4 — global.scss + M-6.
  - [x] CA-7: cards border-radius:1.5rem sombra rgba(159,65,34,0.10) — global.scss + M-7.
  - [x] CA-8: chips/badges pill border-radius:9999px, ratio chip HomePicker ~13:1 — global.scss + M-8.
  - [x] CA-9: ng lint exit 0, tsc exit 0, ng build production exit 0 — verificado en ./init.sh tercera pasada. 9 failures de LoginComponent pre-existentes y documentados.
  - [x] CA-10: pares WCAG 2.1 AA documentados en M-10; par limite on-primary-container/primary-container marcado como advertencia por a11y (no en uso activo, no bloquea).
- **Checkpoints:**
  - [x] C0 — spec.md aprobado; feature paso por spec_ready antes de in_progress; cada CA tiene implementacion + evidencia M-n; nada implementado fuera del alcance del spec.
  - [x] C1 — archivos base existen; init.sh VERDE tercera pasada.
  - [x] C2 — una sola feature in_progress; progress/current.md coherente.
  - [x] C3 — no hay logica de dominio modificada; solo presentacion; no hay any sin justificar ni console.log de debug.
  - [x] C4 — ng test: 88 pass, 9 failures pre-existentes documentados; manual_design_system.md con M-1 a M-10 con pasos, URL y estado final observable.
  - [x] C5 — ng lint, tsc, ng build en verde; dist/ en .gitignore.
  - [x] S0 — guard_code en APPROVED; ningun hallazgo CRITICAL/HIGH.
  - [x] A0 — a11y_code en APROBADO_CON_ADVERTENCIAS; ningun hallazgo BLOQUEANTE; advertencias documentadas (A-C1 par no activo, A-C2 label-sm informativo).
- **Cambios requeridos:** ninguno.
