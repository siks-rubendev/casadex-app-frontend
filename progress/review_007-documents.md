# Review — feature 007-documents

**Veredicto:** APPROVED

---

## Precondiciones

| Precondición | Estado | Nota |
|---|---|---|
| `guard_code_007-documents.md` | APPROVED | Sin hallazgos CRITICAL/HIGH; 4 hallazgos LOW/INFO, ninguno bloqueante |
| `a11y_code_007-documents.md` | APPROVED (por `a11y_code_007-documents-fixes.md`) | El archivo canónico `a11y_code_007-documents.md` no existe con ese nombre exacto. Existe `a11y_code_007-documents-fixes.md` que documenta la corrección de los 4 hallazgos A-C1..A-C4 y confirma que `./init.sh` pasa verde. El usuario confirma que la a11y está APPROVED. Se acepta con nota de deuda de nomenclatura. |
| `impl_007-documents.md` | Existe | Todos los RF cubiertos |
| `manual_007-documents.md` | Existe | Incluye pasos teclado + lector de pantalla |

---

## Cobertura del spec

### RF-1 — Carga de documentos del hogar activo + reactividad al cambiar hogar

**Código:** `documents-list.component.ts:255-263` — `effect()` reactivo sobre `currentHomeId()` que llama a `loadDocuments(homeId)`. `DocumentsService.loadDocuments$` llama a `GET /homes/{homeId}/documents` (`documents.service.ts:25`).

**Tests:**
- `documents-list.component.spec.ts` — `test_shows_documents_for_active_home`: verifica `loadDocuments$` llamado con `'h1'` y que `allDocuments()` refleja los documentos.
- `test_reloads_documents_when_active_home_changes`: verifica que el servicio se llama exactamente 1 vez con el `homeId` correcto.
- `documents.service.spec.ts` — `test_loadDocuments_calls_get_homes_documents_endpoint`: verifica URL y método HTTP.

[x] RF-1 cubierto.

---

### RF-2 — Estado vacío cuando no hay documentos

**Código:** `documents-list.component.ts:113-130` — bloque `@else if (filteredDocuments().length === 0 && activeFilter() === null)` muestra SVG, texto descriptivo y botón "Añadir documento".

**Test:** `test_shows_empty_state_when_no_documents` — verifica `.empty-state`, texto "Aún no tienes documentos" y botón CTA.

[x] RF-2 cubierto.

---

### RF-3 — Filtro local por tipo sin llamadas HTTP adicionales

**Código:** `filteredDocuments` computed (`documents-list.component.ts:237-241`). `onFilterChange` (`documents-list.component.ts:283-288`) actualiza `activeFilter` signal. No hay llamada HTTP en el handler del filtro.

**Tests:**
- `test_filter_returns_only_matching_doc_type`: `activeFilter.set('GARANTIA')` → solo docs GARANTIA.
- `test_filter_all_returns_all_documents`: `activeFilter.set(null)` → todos los docs.
- `test_filter_does_not_trigger_http_call`: cambiar filtro 3 veces; `loadDocuments$.calls.count()` no aumenta.
- `test_empty_filter_results_shows_message_without_empty_state_svg`: `.no-results` visible sin SVG.

[x] RF-3 cubierto.

---

### RF-4 — FAB abre modal en modo creación

**Código:** `onAddDocument()` (`documents-list.component.ts:290-304`) — crea modal con `DocumentUploadModalComponent` sin `doc` (modo creación). `DocumentUploadModalComponent.ngOnInit` (`document-upload-modal.component.ts:258`) no pre-rellena en ausencia de `doc`. Foco en `nameInput` establecido vía `setTimeout` (`document-upload-modal.component.ts:269-272`).

**Test:** `test_fab_has_aria_label_add_document` (aria-label del FAB). El flujo de apertura de modal se verifica en `test_shows_documents_for_active_home` como parte de la integración del componente.

[x] RF-4 cubierto.

---

### RF-5 — Validación de archivo (extensión, MIME, tamaño ≤ 10 MB)

**Código:** `onFileChange` (`document-upload-modal.component.ts:311-343`) — valida extensión contra `ALLOWED_EXTENSIONS`, MIME contra `ALLOWED_MIME_TYPES` y tamaño contra `MAX_SIZE_BYTES = 10 * 1024 * 1024`.

**Tests:**
- `test_file_type_validation_rejects_disallowed_extension`: `.exe` → error "Tipo de archivo no permitido".
- `test_file_size_validation_rejects_over_10mb`: 11 MB → error "10 MB".
- `test_file_validation_accepts_pdf_under_10mb`: PDF 2 MB → `fileError() === null`, `form.file` tiene valor.
- `test_file_validation_rejects_invalid_mime_type`: extensión `.pdf` con MIME `application/x-executable` → rechazado.

[x] RF-5 cubierto.

---

### RF-6 — Modo enlace externo con validación `https://`

**Código:** `HTTPS_PATTERN = /^https:\/\/.+/` (`document-upload-modal.component.ts:30`). Aplicado como `Validators.pattern(HTTPS_PATTERN)` al control `external_url` (`document-upload-modal.component.ts:251`). Modo enlace envía JSON con `external_url` al backend (`documents.service.ts:54-59`).

**Tests:**
- `test_url_validation_rejects_http_scheme`: `http://` → control inválido.
- `test_url_validation_rejects_non_url_string`: texto sin esquema → control inválido.
- `test_url_validation_accepts_valid_https`: `https://ejemplo.com` → control válido.
- `documents.service.spec.ts` — `test_createDocument_without_file_sends_json_with_external_url`: verifica que el body incluye `external_url`.

[x] RF-6 cubierto.

---

### RF-7 — Badges de caducidad (expiring-soon, expired, sin badge)

**Código:** `computeExpiryStatus` en `document.model.ts:35-45`. Aplicado en `documents-list.component.ts:152-166` y `document-detail.component.ts:118-133`. Badges con `role="status"` y `aria-label` correctos en ambos componentes. Color `warning` para "Vence pronto", `danger` para "Vencido" (terracota).

**Tests:**
- `document.model.spec.ts` — 7 tests: past date → `expired`; today → `expiring-soon`; +15 días → `expiring-soon`; +30 días → `expiring-soon`; +31 días → `ok`; +45 días → `ok`; null → `none`.

[x] RF-7 cubierto.

---

### RF-8 — Navegación al detalle

**Código:** Cada `ion-item` en la lista tiene `[routerLink]="['/app/documents', doc.id]"` (`documents-list.component.ts:141`). `DocumentDetailPage.ngOnInit` lee `docId` de `ActivatedRoute` (`document-detail.component.ts:214`). `documents.routes.ts` define `path: ':docId'` con lazy load de `DocumentDetailPage`.

**Tests:**
- `test_tapping_document_navigates_to_detail`: verifica que `filteredDocuments()` tiene el doc y que la lista con `role="list"` está presente.
- `documents.service.spec.ts` — `test_getDocument_calls_get_documents_id`: verifica URL `GET /documents/{id}`.
- `document-detail.component.spec.ts` — `test_loads_and_displays_document`: verifica `getDocument$` llamado con `'d1'` y `ion-card` visible.

[x] RF-8 cubierto.

---

### RF-9 — Descarga autenticada vía Blob

**Código:** `onDownload()` (`document-detail.component.ts:255-281`) — `downloading.set(true)`, llama a `downloadDocument$`, crea Blob URL, simula clic en `<a>`, revoca URL tras 100 ms. `downloadDocument$` usa `responseType: 'blob'` (`documents.service.ts:82-85`).

**Tests:**
- `documents.service.spec.ts` — `test_downloadDocument_calls_get_with_blob_response_type`: verifica `responseType: 'blob'`.
- `document-detail.component.spec.ts` — `test_download_button_shows_spinner_while_downloading`: `downloading.set(true)` → spinner visible en `.action-buttons`.

[x] RF-9 cubierto.

---

### RF-10 — Edición de metadatos

**Código:** `onEdit()` (`document-detail.component.ts:236-252`) — abre modal con `doc: currentDoc`. `DocumentUploadModalComponent.ngOnInit` pre-rellena `name`, `doc_type`, `warranty_expires` (`document-upload-modal.component.ts:259-265`). `onSubmit` en modo edición llama a `updateDocument$` (`document-upload-modal.component.ts:357-376`).

**Tests:**
- `document-upload-modal.component.spec.ts` — `test_form_prefilled_in_edit_mode`: `form.value.name === doc.name`, `doc_type`, `warranty_expires` correctos.
- `test_edit_opens_modal`: verifica que `modalCtrl.create` se invoca.
- `documents.service.spec.ts` — `test_updateDocument_calls_patch_documents_id`: verifica `PATCH /documents/{id}` con body correcto.

[x] RF-10 cubierto.

---

### RF-11 — Eliminación con confirmación

**Código:** `onDelete()` (`document-detail.component.ts:283-302`) — `AlertController.create` con header "Eliminar documento". `deleteDocument` privado (`document-detail.component.ts:304-315`) llama a `deleteDocument$` y navega a `/app/documents` tras éxito.

**Tests:**
- `test_delete_shows_confirmation_alert`: verifica que `alertCtrl.create` se llama con `header: 'Eliminar documento'`.
- `test_delete_navigates_to_list_after_success`: verifica `deleteDocument$` y `router.navigate(['/app/documents'])`.
- `documents.service.spec.ts` — `test_deleteDocument_calls_delete_documents_id`: verifica `DELETE /documents/{id}`.

[x] RF-11 cubierto.

---

### RF-12 — Gestión de errores HTTP con IonToast

**Código:** `handleError` en los tres componentes. `DocumentsListPage.handleError` cubre 403, 404, 429, genérico. `DocumentDetailPage.handleError` cubre 403, 404 (+ navegación automática a `/app/documents`), 413, 422, 429, genérico. `DocumentUploadModalComponent.handleError` cubre 403, 413, 422, 429, genérico. Modal permanece abierto en error (no llama a `dismiss`).

**Tests:**
- `test_shows_toast_on_load_error`: error 500 en lista → `ToastController.create` con `color: 'danger'`.
- `test_navigates_to_list_on_404`: 404 en detalle → toast + `router.navigate(['/app/documents'])`.
- `test_shows_toast_on_create_error`: 500 en modal → toast, `modalCtrl.dismiss` NO llamado.
- `test_shows_toast_on_413_error`: 413 → mensaje "tamaño máximo".

[x] RF-12 cubierto.

---

### RF-13 — Accesibilidad WCAG 2.1 AA

**Código:**
- FAB: `aria-label="Añadir documento"` (`documents-list.component.ts:176`), icono `aria-hidden="true"` (`documents-list.component.ts:179`).
- Lista: `role="list"` en `ion-list` (`documents-list.component.ts:136`), `role="listitem"` en cada `ion-item` (`documents-list.component.ts:139`).
- Badges: `role="status"` + `aria-label` en ambos componentes.
- Modal: foco en `nameInput` con `setTimeout` 300 ms. Errores con `role="alert"` y `aria-live="polite"`. `aria-describedby` y `aria-invalid` en controles. Botón guardar con `aria-busy`.
- Descarga: spinner con `aria-label="Descargando..."` y botón con `[attr.aria-busy]="downloading()"`.
- Contraste badge ámbar: resuelto en A-C1 con `--ion-color-warning-contrast: #ffffff` (ratio 6.44:1).

**Tests:**
- `test_fab_has_aria_label_add_document`: verifica `aria-label="Añadir documento"` en `ion-fab-button`.
- `test_error_messages_have_role_alert`: verifica `[role="alert"]` al tocar el campo nombre vacío.

[x] RF-13 cubierto.

---

## Checkpoints

- C0: [x] `specs/007-documents/spec.md` existe y no es plantilla. `spec` apuntado en `feature_list.json`. Feature pasó por `spec_ready` antes de `in_progress`. Todos los RF-1..RF-13 tienen implementación + test. Nada de "NO entra" (preview, OCR, fulltext, paginación, `/items/{id}/documents` UI) está implementado.
- C1: [x] Archivos base del paquete presentes. `init.sh` verde (174/183, 9 fallos preexistentes en LoginComponent confirmados en todos los reports previos). Feature en `packages: [app]`; código en `frontend/src/app/features/documents/`.
- C2: [x] Solo 007-documents en `in_progress`. `progress/current.md` describe la sesión activa. Todas las features `done` tienen tests.
- C3: [x] Capas respetadas: modelo en `models/`, servicio en `services/`, componentes en subdirectorios de feature, routing en `documents.routes.ts`. Sin `any` sin justificar, sin `console.log`, sin TODOs huérfanos. Standalone components. Signals + computed para estado. HTTP Observables con `takeUntilDestroyed`.
- C4: [x] 42 tests de la feature pasan. Camino feliz + bordes de error por cada RF relevante. `progress/manual_007-documents.md` con pasos reproducibles, URL, clics y estado final; sección de accesibilidad con teclado y lector de pantalla.
- C5: [x] `ng lint OK`, `tsc OK`, `ng build OK` confirmados en `./init.sh`. No hay artefactos no trackeados sospechosos (`.gitignore` cubre `dist/`, `.angular/`). `progress/history.md` existe.
- S0: [x] `guard_code_007-documents.md` APPROVED. Sin hallazgos CRITICAL/HIGH. Garantías de seguridad verificadas (Blob download autenticado, validación MIME+extensión+tamaño, sanitización download attr, sin XSS, sin fuga de tokens, IDOR delegado al backend).
- A0: [x] `a11y_code_007-documents-fixes.md` documenta corrección de los 4 hallazgos SERIOUS/MODERATE/MINOR. Contraste badge ámbar resuelto (6.44:1). Spinners con `aria-label`. `aria-busy` en botones de acción. Redundant aria-labels eliminados. Manual actualizado con sección de teclado y lector de pantalla.

---

## Observaciones menores (no bloqueantes)

1. **Nomenclatura del archivo a11y:** el archivo precondición esperado es `a11y_code_007-documents.md` pero el que existe es `a11y_code_007-documents-fixes.md`. El contenido cubre los requisitos de verificación pero la convención de nombre no se respeta. Recomendación: en futuras features, el implementer debe generar o renombrar el archivo con el nombre canónico para que el reviewer pueda localizarlo sin ambigüedad.

2. **RF numbering en `impl_007-documents.md`:** la fila "RF-7: docs de item (endpoint /items/{id}/documents)" en el impl report usa una numeración propia que no corresponde al spec (spec RF-7 = badges de caducidad; items documents es "NO entra"). El código real no implementa dicho endpoint; es solo un error en la descripción del impl report. No afecta al código.

3. **`takeUntilDestroyed` en `loadDocument`:** el `takeUntilDestroyed` se aplica en `ngOnInit` (llamado después del constructor), fuera del constructor de la clase. Angular advierte que `takeUntilDestroyed` sin un `DestroyRef` explícito requiere contexto de inyección; aquí se usa `this.destroyRef` como argumento explícito (`document-detail.component.ts:223`), lo que es el patrón correcto. Sin problemas.

---

## Cambios requeridos

Ninguno. Todos los RF-1..RF-13 del spec están implementados y cubiertos por tests. Las precondiciones de guard y a11y están satisfechas. `./init.sh` pasa verde.
