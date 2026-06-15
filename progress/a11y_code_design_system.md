# Accessibility — Código — Feature 5: design_system

- Fecha: 2026-06-15
- Estándar: WCAG 2.1 AA + COGA (informativo)
- Veredicto: APROBADO_CON_ADVERTENCIAS

## Hallazgos

### BLOQUEANTE

Ninguno.

### ADVERTENCIA

**A-C1 — Contraste on-primary-container / primary-container no alcanza 4.5:1 para texto normal**
- WCAG: 1.4.3 (Contraste — nivel AA)
- Par: `#752305` (texto) sobre `#ff8a65` (fondo)
- Ratio calculado: **4.10:1** — por debajo del umbral 4.5:1 para texto normal.
- El spec §7 lo marcaba como "límite ~4.6:1"; el cálculo exacto por luminancia relativa WCAG da 4.10:1.
- El par está definido en `variables.scss` pero **no se usa activamente** en ninguno de los componentes auditados.
- Si el texto servido sobre ese par tiene tamaño >= 18px regular o >= 14px bold, el umbral WCAG es 3:1 y el par lo supera.
- Recomendación: antes de usar este par en texto normal (< 18px), sustituir `--color-on-primary-container: #752305` por `--color-on-primary-fixed: #3a0b00` (ratio ~8.5:1 sobre `#ff8a65`).
- No bloquea la feature actual.

**A-C2 — `.label-sm` / `small` a 12px: por debajo de la recomendación COGA**
- Referencia: COGA (informativo) — WCAG 2.1 AA no fija mínimo absoluto de tamaño de fuente.
- Definido en `src/global.scss`.
- Verificar que `.label-sm` / `small` se usen únicamente para texto decorativo o metadatos auxiliares, no para instrucciones funcionales.
- No bloquea.

### INFORMATIVO

**A-I1 — Foco visible en ion-item: PASA**
- `src/global.scss`: `ion-item:focus-within { outline: 2px solid var(--color-primary); outline-offset: 2px; }` — cumple WCAG 2.4.7 y 2.4.11.

**A-I2 — SVG decorativo con aria-hidden="true": PASA**
- `homes-list.component.ts`: `<svg ... aria-hidden="true" style="color: var(--color-primary)">` — correcto. `stroke="currentColor"` elimina el hardcode anterior.

**A-I3 — ion-chip en HomePicker: contraste ~12.4:1: PASA**
- `#231916` sobre `#f2ded9` — muy por encima de 4.5:1.

**A-I4 — Botones primarios: blanco sobre #7f2a0d ratio ~8.39:1: PASA**
- `#ffffff` sobre el extremo más oscuro del gradiente (`#7f2a0d`) supera AA y AAA.

**A-I5 — lang="es" en index.html: PASA**

**A-I6 — Dark mode comentado correctamente en global.scss: PASA**

**A-I7 — ion-badge sin color="dark" en homes-list y home-members: PASA**
- Ambos heredan estilos globales: fondo `var(--color-primary)` (#9f4122), texto blanco, ratio ~5.8:1.

**A-I8 — .section-title en home-members migrado a token: PASA**
- `color: var(--color-on-surface-variant)` — hardcode `#5c5f6e` eliminado.

**A-I9 — on-secondary-container / secondary-container ratio 4.56:1: PASA (por estrecho margen)**
- `#006f67` sobre `#8bf1e6` → ratio 4.56:1 ≥ 4.5:1. Monitorizar si los tokens cambian en iteraciones futuras.

**A-I10 — Accesibilidad de formularios en home-members: PASA**
- `aria-label` presente en ion-input. Botones de acción con `aria-label` dinámico.

**A-I11 — Plan de pruebas manuales sin paso de teclado explícito**
- `manual_design_system.md` no incluye M-11 de navegación por teclado (Tab/Enter).
- Recomendación para iteraciones futuras: añadir verificación explícita de flujo de teclado en /auth/login.

## Bloqueos

Ninguno.
