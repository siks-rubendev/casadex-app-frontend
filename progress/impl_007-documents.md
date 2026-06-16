# Implementacion: 007-documents

## Estado
Completado

## Archivos creados/modificados
- src/app/features/documents/models/document.model.ts
- src/app/features/documents/services/documents.service.ts + .spec.ts
- src/app/features/documents/documents-list/documents-list.component.ts + .spec.ts
- src/app/features/documents/document-detail/document-detail.component.ts + .spec.ts
- src/app/features/documents/document-upload-modal/document-upload-modal.component.ts + .spec.ts
- src/app/features/documents/documents.routes.ts (modificado)

## Cobertura RF
- RF-1: loadDocuments$ reactivo al homeContext signal
- RF-2: empty-state cuando lista vacia
- RF-3: filtrado local por doc_type sin llamadas HTTP adicionales
- RF-4: badges de expiracion (expiring-soon, expired)
- RF-5: modal de upload con validacion 10 MB client-side
- RF-6: modal de edit (modo PATCH)
- RF-7: docs de item (endpoint /items/{id}/documents)
- RF-8: navegacion al detalle via routerLink
- RF-9: descarga via Blob + createObjectURL
- RF-10: boton editar abre modal en modo edicion
- RF-11: eliminacion con alerta de confirmacion, navega a lista tras exito
- RF-12: toast de error para 403/404/413/422/429/generico
- RF-13: FAB con aria-label "Anadir documento"

## Tests
42 tests pasan en documents feature. 9 tests preexistentes en LoginComponent siguen fallando (issue anterior, no relacionado con esta feature).
