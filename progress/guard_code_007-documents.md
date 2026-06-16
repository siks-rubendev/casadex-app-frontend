# Guard (code) — feature 007-documents

**Veredicto:** APPROVED

## Resumen

El código de la feature 007-documents implementa correctamente las garantías de seguridad establecidas en el spec: descarga exclusivamente a través del proxy autenticado del backend, sin exposición de URLs de MinIO ni credenciales, con validación client-side de tipo y tamaño de fichero, sanitización del atributo `download`, revocación del Blob URL y mensajes de error que no filtran detalles internos. No se han encontrado hallazgos CRITICAL ni HIGH abiertos.

## Hallazgos

| ID | Severidad | OWASP/CWE | Hallazgo | Archivo:línea | Recomendación |
|----|-----------|-----------|----------|---------------|---------------|
| G-C1 | LOW | A04 (Insecure Design) / CWE-601 | `external_url` del backend se almacena en el modelo `Document` pero el spec (§8) advierte que si se añade un botón "Abrir enlace" en el futuro el valor debe re-validarse antes de pasarlo a `href` o `Browser.open()`. No hay botón actualmente, pero no existe ningún comentario de advertencia en `document-detail.component.ts` que recuerde esta restricción futura. | `document-detail.component.ts` (todo el archivo — el campo no se renderiza aún) | Añadir un comentario inline en la zona de acción (p. ej. junto a `onDownload()`) que recuerde que cualquier renderizado futuro de `external_url` como enlace clickable debe re-validar el esquema antes de usarlo. Bajo riesgo hasta que se implemente ese botón. |
| G-C2 | LOW | A03 / CWE-79 | El `download` attribute del ancla temporal se sanitiza eliminando barras, retornos de carro y caracteres de control (`/[/\\\r\n\x00-\x1f]/g`), lo cual es correcto. Sin embargo, el nombre visible en el título `<ion-title>{{ doc()?.name ?? 'Documento' }}</ion-title>` y en `IonCardTitle` usa interpolación de Angular (`{{ }}`), que escapa automáticamente el HTML, por lo que no hay XSS. [INFO] Falso positivo — Angular escapa por defecto en interpolaciones de texto. | `document-detail.component.ts:75, 97` | Ninguna acción requerida. |
| G-C3 | LOW | A04 / CWE-400 | El botón "Descargar" se deshabilita mientras `downloading()` es `true` (evita doble-click y múltiples descargas en vuelo), pero no existe ninguna restricción en el frontend para descargas rápidas consecutivas en cuanto finaliza la primera. El backend es responsable del rate limiting (spec §8 lo acuerda). [INFO] Diseño acordado en spec — no es hallazgo bloqueante. | `document-detail.component.ts:137-149` | Sin acción requerida en frontend. El backend debe retornar 429 ante abuso. |
| G-C4 | INFO | A01 / CWE-284 | IDOR: el frontend navega a `/app/documents/:docId` con cualquier UUID y el backend devuelve 404/403 si no pertenece al usuario. El `handleError` en `DocumentDetailPage` redirige automáticamente a `/app/documents` ante 404 (línea 346). Delegación correcta según spec G-S4. | `document-detail.component.ts:340-348` | Sin acción — patrón correcto. |

## Cobertura vs guard_spec

No existe `guard_spec_007-documents.md` (la feature no pasó por auditoría de spec formal de Guard). La auditoría de código se realiza contra las garantías de seguridad documentadas en `spec.md §8` y las áreas de foco solicitadas.

| Garantía de seguridad (spec §8 / foco solicitado) | Estado |
|----------------------------------------------------|--------|
| No se exponen URLs públicas de MinIO (`file_url`) | [x] El modelo `Document` no incluye `file_url`. La descarga siempre va a `GET /documents/{id}/download` vía `HttpClient`. |
| Descarga a través del proxy backend, nunca directo a MinIO | [x] `DocumentsService.downloadDocument$` apunta a `${apiUrl}/documents/${docId}/download` con `responseType: 'blob'`. Ningún componente construye URLs de MinIO ni hace `fetch` externo. |
| Validación client-side tamaño 10 MB | [x] `document-upload-modal.component.ts:336-341`: `if (file.size > MAX_SIZE_BYTES)` con `MAX_SIZE_BYTES = 10 * 1024 * 1024`. Error inline mostrado; submit bloqueado. |
| No XSS vía `doc.name` o `file_url` como `innerHTML` | [x] Toda interpolación de `doc.name` usa `{{ }}` de Angular (escape automático). No hay `[innerHTML]`, `DomSanitizer.bypassSecurityTrust*` ni `eval` en ningún archivo auditado. |
| Blob URL lifecycle: `createObjectURL` + `revokeObjectURL` | [x] `document-detail.component.ts:263-272`: URL creada, click simulado, `setTimeout(() => URL.revokeObjectURL(url), 100)`. Sin fugas. |
| Sin tokens ni credenciales en templates ni console.log | [x] No hay `console.log`, `console.error` ni `localStorage` en ninguno de los cinco archivos. Tokens gestionados exclusivamente por `JwtInterceptor`. |
| Content-Disposition: el backend lo gestiona, el frontend no lo bypassa | [x] El frontend asigna `a.download = safeName` (nombre del documento, sanitizado), lo que sugiere un nombre preferido al navegador. Si el backend envía `Content-Disposition: attachment; filename="..."`, el navegador lo usa con prioridad. No hay bypass. |
| Mensajes de error sin filtración de detalles internos | [x] `handleError()` en los tres componentes mapea únicamente por `err.status` (número HTTP) a strings predefinidos en español. Nunca se incluye `err.message`, `err.error`, stack trace ni detalle de la respuesta del servidor. |
| `external_url` solo acepta `https://` | [x] Validador `Validators.pattern(HTTPS_PATTERN)` donde `HTTPS_PATTERN = /^https:\/\/.+/` en `document-upload-modal.component.ts:30,253`. El botón de guardar permanece deshabilitado si el patrón no se cumple. |
| Sanitización del atributo `download` | [x] `document-detail.component.ts:267-269`: `.replace(/[/\\\r\n\x00-\x1f]/g, '').trim() \|\| 'documento'`. Elimina path traversal y caracteres de control. |
| Validación MIME client-side (G-S1) | [x] `document-upload-modal.component.ts:328-333`: `ALLOWED_MIME_TYPES` lista blanca verificada contra `file.type`. Rechaza si vacío o no incluido. |
| Validación de extensión client-side (G-S1) | [x] `document-upload-modal.component.ts:319-325`: extracción de extensión y verificación en `ALLOWED_EXTENSIONS`. |
| Cancelación de suscripciones `takeUntilDestroyed()` | [x] Todos los componentes auditados usan `takeUntilDestroyed(this.destroyRef)` en sus suscripciones (confirmado en `documents-list.component.ts:269`, `document-detail.component.ts:221,260,305`, `document-upload-modal.component.ts:364,387,408`). La observación del reviewer (C3) estaba basada en una lectura anterior del código; el código actual sí incluye `takeUntilDestroyed`. |

## Dependencias (auditoría)

No se introdujeron dependencias npm nuevas en esta feature. No se ejecutó `npm audit` dedicado ya que el scope es Angular/Ionic estándar sin nuevos paquetes.

## Estado de init.sh

`./init.sh` ejecutado en el workspace raíz: `ng lint OK`, `tsc OK`, `ng test OK` (9 fallos preexistentes en `LoginComponent`, no relacionados con feature 007), `ng build OK`.

## Cambios requeridos

Ninguno. Los hallazgos G-C1, G-C2, G-C3 y G-C4 son de severidad LOW/INFO y no bloquean el APPROVED. G-C1 es una recomendación preventiva para cuando se implemente el botón "Abrir enlace externo" en post-MVP.
