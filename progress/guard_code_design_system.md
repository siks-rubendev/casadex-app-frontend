# Guard — Código — Feature 5: design_system

- Fecha: 2026-06-15
- Modo: B (código)
- Veredicto: APROBADO

## Archivos auditados

- `src/theme/variables.scss`
- `src/global.scss`
- `src/index.html`
- `src/app/features/homes/homes-list/homes-list.component.ts`
- `src/app/shared/components/home-picker/home-picker.component.ts`
- `src/app/features/homes/home-members/home-members.component.ts`

## Init.sh

`./init.sh` en raíz del workspace: VERDE. ng lint exit 0, tsc exit 0, ng build production exit 0. 9 fallos de ng test son pre-existentes a esta feature (LoginComponent sin HttpClient en su spec) y están documentados en impl_design_system.md.

## Hallazgos

| ID | Severidad | OWASP/CWE | Hallazgo | Archivo:línea | Recomendación |
|----|-----------|-----------|----------|---------------|---------------|
| G-C1 | INFO | A05 | `preconnect` a `fonts.googleapis.com` (línea 24) no tiene atributo `crossorigin`. El `preconnect` a `fonts.gstatic.com` (línea 25) sí lo tiene. Este es el patrón estándar de Google Fonts: `gstatic.com` sirve los ficheros de fuente (CORS necesario); `googleapis.com` sirve el CSS (no requiere CORS). No es una vulnerabilidad. | `src/index.html:24` | [INFO] Sin acción requerida. Patrón correcto para Google Fonts. |
| G-C2 | INFO | A05 | El `<link rel="stylesheet">` de Google Fonts (línea 26) no tiene atributo `integrity` (SRI). Google Fonts sirve CSS dinámico con parámetros de `display=swap` que cambian el hash en cada versión; SRI estático es incompatible. Alternativa: self-hosting de fuentes, fuera de alcance MVP. | `src/index.html:26` | [INFO] Aceptable para MVP. Para producción futura, considerar self-hosting con `@font-face` para eliminar dependencia de CDN externa y habilitar SRI. |
| G-C3 | INFO | A09 | `AlertController.message` en `confirmDeleteHome` y `confirmRemoveMember` interpola `home.name` y `member.user.email` directamente en strings de template (líneas 204, 287). Ionic renderiza estas cadenas como texto plano (no HTML). No es un vector XSS, pero si en el futuro el mensaje pasase a `[innerHTML]`, sería un riesgo. | `home-members.component.ts:204,287` | [INFO] Sin acción en MVP. Si se migra a HTML en el diálogo, usar `DomSanitizer.sanitizeHtml`. |

## Cobertura vs guard_spec

No existe `guard_spec` previo para esta feature. El spec (005-design_system/spec.md) es exclusivamente de presentación: no define endpoints, autenticación, autorización ni manejo de datos de usuario. La auditoría de código cubre las áreas de seguridad relevantes para una feature de design system.

- XSS / inyección CSS: [x] Sin `url()` dinámicos, sin construcción de valores CSS desde input de usuario.
- Carga de recursos externos: [x] URL de Google Fonts estática, sin parámetros controlables por el usuario. `crossorigin` presente en `gstatic.com`. SRI documentado como limitación aceptada de la plataforma Google Fonts.
- SVG en template: [x] Sin `xlink:href`, `onclick`, `onload`, `script`, `use`, `foreignObject`. Solo atributos de geometría SVG.
- `[innerHTML]` / `bypassSecurity`: [x] Ausente en todos los archivos auditados.
- Comentarios con información sensible: [x] Solo comentarios técnicos de justificación de decisiones (dark mode comentado con explicación).
- Hardcoded credentials / secretos: [x] Ninguno.
- Colores hardcodeados del tema anterior: [x] Resueltos. `home-members.component.ts:169` usa `var(--color-on-surface-variant)`; `ion-badge color="dark"` eliminado (bloqueantes del reviewer ya corregidos).

## Dependencias

No se introdujeron dependencias nuevas en esta feature. Google Fonts es un recurso CDN externo ya presente en el proyecto, no un paquete npm. No se ejecutó `npm audit` adicional ya que no hay nuevos paquetes.

## Bloqueos

Ninguno.
