# Review — feature 5 (design_system)

**Veredicto:** APPROVED

## Precondiciones

- [x] guard_code_design_system.md: APROBADO — sin bloqueos.
- [x] a11y_code_design_system.md: APROBADO_CON_ADVERTENCIAS — sin bloqueantes.

## Cobertura del spec

- CA-1: [x] cubierto por src/theme/variables.scss (tokens completos) + manual M-1 (DevTools :root con pasos y URL).
- CA-2: [x] cubierto por src/global.scss (h1-h4, .headline-xl a .label-sm, --ion-font-family) + M-2.
- CA-3: [x] cubierto por grep exit 0 documentado en impl + M-3. Sin referencias a #E07A5F, #3D405B, #FAF7F2, Plus Jakarta Sans en src/.
- CA-4: [x] cubierto por cambios en login, register, homes-list, home-picker + M-4 con URLs /auth/login, /auth/register, /app/settings/homes y header.
- CA-5: [x] cubierto por global.scss (--background: linear-gradient, --border-radius: var(--radius-full), :active scale) + M-5.
- CA-6: [x] cubierto por global.scss (ion-item --border-radius:12px, --background:var(--color-surface-container)) + M-6.
- CA-7: [x] cubierto por global.scss (ion-card border-radius:var(--radius-xl), box-shadow rgba(159,65,34,0.10)) + M-7.
- CA-8: [x] cubierto por global.scss (ion-chip/ion-badge border-radius:9999px) + home-picker sin color="light" + M-8 (ratio ~13:1 verificado).
- CA-9: [x] ng lint exit 0, tsc exit 0, ng build production exit 0 — verificado en ./init.sh tercera pasada (2026-06-15).
- CA-10: [x] pares WCAG 2.1 AA auditados por a11y; par on-primary-container/primary-container (ratio 4.10:1) marcado advertencia pero no activo en ningun componente; par on-secondary-container/secondary-container (4.56:1) pasa AA por estrecho margen — documentado en a11y_code.

## Fixes verificados

- [x] home-members.component.ts:167 — `.section-title { color: var(--color-on-surface-variant) }`. Hardcode #5c5f6e ausente. Verificado leyendo lineas 163-169.
- [x] home-members.component.ts:93-96 — `<ion-badge slot="end">` sin atributo `color`. ion-badge color="dark" eliminado. Verificado leyendo lineas 93-97.

## Checkpoints

- C0: [x] Spec existia (spec_ready) antes de in_progress. Cada CA tiene M-n con pasos reproducibles. Nada fuera de alcance del spec implementado (la migracion de home-members avatar es una desviacion justificada para CA-3, documentada en Desviaciones del spec).
- C1: [x] Archivos base presentes. ./init.sh VERDE: ng lint OK, tsc OK, ng test OK (9 failures pre-existentes documentados), ng build OK.
- C2: [x] Una sola feature in_progress. progress/current.md coherente con sesion activa.
- C3: [x] Solo cambios de presentacion. No hay logica de dominio tocada. No hay any sin justificar, console.log de debug ni TODOs huerfanos en los archivos modificados.
- C4: [x] 88 tests pasan. 9 failures de LoginComponent pre-existentes a esta feature (HttpClient no provisto en spec, no relacionados con design_system). manual_design_system.md tiene M-1 a M-10 con URL, pasos de clic y estado final observable. CA-7 incluye nota para el caso en que no haya ion-card visible en pantalla.
- C5: [x] ng lint, tsc, ng build en verde. dist/ en .gitignore (no rastreado).
- S0: [x] guard_code APROBADO. Hallazgos G-C1, G-C2, G-C3 todos INFO — sin accion requerida en MVP.
- A0: [x] a11y_code APROBADO_CON_ADVERTENCIAS. Sin BLOQUEANTES. Advertencias A-C1 (par no activo) y A-C2 (label-sm decorativo) no bloquean.

## Cambios requeridos

Ninguno.
