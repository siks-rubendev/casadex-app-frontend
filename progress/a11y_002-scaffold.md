# Auditoría de accesibilidad — 002-scaffold (frontend)
Fecha: 2026-06-14
Estándar: WCAG 2.1 AA

## Resultado: REQUIERE CAMBIOS

---

## Hallazgos

### [CRÍTICO] WCAG 1.4.4 — user-scalable=no bloquea zoom
**Archivo:** `src/index.html:11`

La etiqueta viewport contiene `maximum-scale=1.0, user-scalable=no`. Esto impide que el usuario amplíe la página con gestos de pellizco o doble toque. Es una violación directa de WCAG 1.4.4 (Redimensionar texto) nivel AA, que exige que el texto pueda redimensionarse hasta un 200% sin pérdida de contenido o funcionalidad. Ionic funciona correctamente sin estas restricciones.

**Recomendación:** Eliminar `maximum-scale=1.0` y `user-scalable=no` del atributo content. La línea debe quedar:
`<meta name="viewport" content="viewport-fit=cover, width=device-width, initial-scale=1.0, minimum-scale=1.0" />`

---

### [ALTO] WCAG 1.4.3 — Contraste insuficiente: texto primario (#E07A5F) sobre fondo crema (#FAF7F2)
**Archivo:** `src/theme/variables.scss:5–6, 66`

La terracota `#E07A5F` usada como color primario tiene luminancia relativa ≈ 0.3295. El fondo crema `#FAF7F2` tiene luminancia ≈ 0.9398. El ratio resultante es **(0.9398 + 0.05) / (0.3295 + 0.05) = 2.61:1**, muy por debajo del mínimo 4.5:1 exigido para texto normal en WCAG AA. Esto afecta a cualquier texto renderizado con `color: var(--color-primary)` o `color: var(--ion-color-primary)` sobre el fondo de la app.

**Recomendación:** Para uso de texto, utilizar el shade `#C4624A` (token `--color-primary-shade`), que mejora el ratio a aproximadamente 3.8:1, o bien el secondary `#3D405B` (ratio >10:1). Si se mantiene el terracota como color decorativo/interactivo, asegurar que nunca se aplique como texto sobre `#FAF7F2`. Documentar en el design token qué usos son válidos para cada token.

---

### [ALTO] WCAG 1.4.3 — Contraste insuficiente: blanco sobre terracota (#E07A5F como color primario interactivo)
**Archivo:** `src/theme/variables.scss:7`

`--ion-color-primary-contrast: #ffffff` sobre `--ion-color-primary: #E07A5F` da ratio **(1.05) / (0.3295 + 0.05) = 2.77:1**. Cuando Ionic aplique el color primario como fondo de un botón con texto blanco, el contraste es insuficiente para WCAG AA (4.5:1 texto, 3:1 UI components).

**Recomendación:** Usar `#ffffff` sobre el shade más oscuro `#C4624A` (ratio ≈ 3.8:1 para componentes UI de gran tamaño/18px bold) o cambiar el texto de contraste a oscuro `#2D2D2D` sobre la terracota. Alternativamente, rediseñar el botón primario usando `--color-secondary: #3D405B` como fondo.

---

### [ALTO] WCAG 1.4.3 — Contraste insuficiente: texto muted (#8A8A8A) sobre fondo crema (#FAF7F2)
**Archivo:** `src/theme/variables.scss:57, 78`

`--ion-color-text-muted: #8A8A8A` / `--color-text-muted: #8A8A8A` sobre `#FAF7F2` tiene luminancia ≈ 0.3231, dando ratio **(0.9898) / (0.3731) = 2.65:1**. Inaceptable para texto informativo en WCAG AA.

**Recomendación:** Oscurecer el muted a mínimo `#767676` sobre fondo blanco puro (ratio exacto 4.54:1) o a `#6B6B6B` sobre `#FAF7F2` para garantizar 4.5:1. Usar el color muted únicamente para texto decorativo irrelevante (y marcarlo como tal en los tokens), nunca para texto de contenido.

---

### [ALTO] WCAG 1.4.3 — Contraste insuficiente: blanco sobre verde sage (#81B29A como success/tertiary)
**Archivo:** `src/theme/variables.scss:19–28`

`--ion-color-tertiary-contrast: #ffffff` / `--ion-color-success-contrast: #ffffff` sobre `#81B29A` da luminancia ≈ 0.3897, ratio **(1.05) / (0.4397) = 2.39:1**. Falla tanto 4.5:1 como 3:1.

**Recomendación:** Para texto o iconos sobre este color, usar el color de texto oscuro `#2D2D2D` en lugar de blanco. Modificar `--ion-color-tertiary-contrast` y `--ion-color-success-contrast` a `#1a1a1a` o `#2D2D2D`.

---

### [MEDIO] WCAG 3.1.1 — Título de página sin acento diacrítico
**Archivo:** `src/index.html:6`

`<title>Bitacora del Hogar</title>` — La palabra "Bitácora" carece de tilde. El `lang="es"` declarado indica español, por lo que los lectores de pantalla leerán "Bitacora" con pronunciación incorrecta en TTS español. Es un problema menor de calidad lingüística que afecta la experiencia auditiva.

**Recomendación:** Cambiar a `<title>Bitácora del Hogar</title>`. Aplicar el mismo criterio al título en `header.component.ts:11`.

---

### [INFO] Ionic IonTabButton — focus visible
**Archivo:** `src/app/layout/tabs/tabs.component.ts`

Ionic aplica su propio sistema de focus mediante `:focus-visible` en su shadow DOM. En el contexto de aplicación móvil PWA con Ionic, el estilo de focus de los tab buttons no es configurable directamente desde CSS externo sin `::part()`. En uso de teclado/ratón en escritorio, Ionic muestra outline en sus propios estilos internos, pero esto debe verificarse manualmente una vez la app corra en navegador.

**Acción para features siguientes:** Cuando se añada UI real, verificar en Chrome con Tab que los botones de tab muestran indicador de foco visible. Si no, añadir `ion-tab-button::part(native) { outline: 2px solid var(--color-secondary); }`.

---

### [INFO] Stubs sin semántica de página completa
**Archivos:** `src/app/features/dashboard/dashboard.component.ts`, `src/app/features/auth/login/login.component.ts`

Los stubs actuales usan `IonContent` + `IonHeader` + `IonTitle` de Ionic, que internamente renderizan elementos con roles ARIA apropiados (header, main). No usan `<div>` sin rol. Es correcto para un scaffold de stubs. No se requiere acción ahora.

---

## Cobertura vs spec y a11y_spec

No existe `progress/a11y_spec_002-scaffold.md` previo (auditoría Modo A). El spec de scaffold no incluye requisitos a11y explícitos — la feature es infraestructura base. Los hallazgos aquí documentados son estructurales y condicionarán todas las features con UI.

| Punto auditado | Estado |
|---------------|--------|
| `lang="es"` en `<html>` | [x] Correcto |
| `<title>` descriptivo | [~] Presente pero sin tilde |
| Tabs con etiqueta visible (`IonLabel`) | [x] Todos los tabs tienen IonLabel con texto |
| Viewport sin `user-scalable=no` | [ ] FALLA — bloqueado |
| Contraste texto principal sobre fondo | [ ] FALLA — 2.61:1 |
| Contraste blanco sobre primario | [ ] FALLA — 2.77:1 |
| Contraste texto muted | [ ] FALLA — 2.65:1 |
| Contraste blanco sobre success/tertiary | [ ] FALLA — 2.39:1 |
| Stubs usan componentes semánticos Ionic | [x] IonContent/IonHeader correcto |

---

## Manual tests a11y

El archivo `manual_002-scaffold.md` no incluye ningún paso de verificación por teclado (Tab, Enter, Escape) ni comprobación de zoom/escalado. Para un scaffold que establece la navegación principal, debería incluir al menos:
- Verificar que los tabs son alcanzables por teclado (Tab) y activables con Enter/Space.
- Verificar que el zoom al 200% (Ctrl++) no rompe el layout.

Los test manuales actuales cubren funcionalidad y tokens CSS pero no accesibilidad operacional.

---

## Cambios requeridos

1. **[CRÍTICO - index.html:11]** Eliminar `maximum-scale=1.0` y `user-scalable=no` del viewport meta. Sin esta corrección la app viola WCAG 1.4.4 desde el arranque.

2. **[ALTO - variables.scss]** Revisar y corregir todos los pares texto/fondo antes de implementar UI real:
   - `--color-text-muted` y `--ion-color-text-muted`: oscurecer de `#8A8A8A` a `#6B6B6B` mínimo.
   - `--ion-color-tertiary-contrast` y `--ion-color-success-contrast`: cambiar de `#ffffff` a `#1a1a1a`.
   - Documentar en los tokens qué combinaciones cumplen 4.5:1 y cuáles solo son válidas para elementos UI grandes (>3:1).
   - El terracota `#E07A5F` no debe usarse como color de texto sobre el fondo crema; únicamente como color decorativo o de acento de gran tamaño.

3. **[MEDIO - index.html:6 y header.component.ts:11]** Corregir "Bitacora" → "Bitácora" en title y en el header.

4. **[PROCESO - manual_002-scaffold.md]** Añadir escenarios de verificación por teclado y zoom a los manuales de prueba.

---

## Pendientes para features siguientes

Los siguientes puntos deben cuidarse cuando se implemente UI real en cada feature:

- **Formularios (auth login/register, RF-3 y futuras):** Cada `<input>` debe tener `<ion-label>` asociado o `aria-label`. Los errores deben usar `aria-invalid="true"` y `aria-describedby` hacia el texto de error, más `role="alert"` o `aria-live="polite"` en el contenedor de error.
- **Botones con solo icono:** Si se añaden botones con solo `IonIcon` (sin texto visible), añadir `aria-label` descriptivo. Los tabs actuales son correctos porque tienen `IonLabel`.
- **Modales y sheets:** Implementar focus trap, `aria-modal="true"`, `aria-labelledby` y retorno de foco al cerrar siguiendo WAI-ARIA APG Dialog pattern.
- **Contenido dinámico:** Toasts, contadores y estados de carga deben usar `aria-live="polite"` o `role="alert"` según urgencia.
- **Focus visible en elementos custom:** Cualquier elemento custom clickable debe tener `:focus-visible` explícito con mínimo `outline: 2px solid` en color con ratio ≥3:1 sobre su fondo.
- **Colores de estado:** El color de danger (`--ion-color-danger`) es el mismo terracota `#E07A5F` que el primario. Los errores no deben comunicarse únicamente por color (WCAG 1.4.1); añadir icono + texto.
- **Skip link:** Si el layout final incluye header fijo y contenido extenso, añadir skip link "Saltar al contenido principal" antes del header.
- **`prefers-reduced-motion`:** Cualquier animación de transición entre tabs o de elementos UI debe respetar `@media (prefers-reduced-motion: reduce)`.
