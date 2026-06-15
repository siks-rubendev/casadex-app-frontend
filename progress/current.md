# Sesión actual

- **Feature en curso:** 6 — rooms_and_items (`in_progress`)
- **Última cerrada:** 5 — design_system (`done`)
- **Spec:** `frontend/specs/006-rooms_and_items/spec.md`

## Plan

- Crear modelos `room.model.ts` e `item.model.ts` en `src/app/features/rooms/models/`
- Crear `RoomsService` con 8 métodos HTTP en `src/app/features/rooms/services/`
- Implementar `RoomsListPage` (reemplazar stub) con lista, FAB, estado vacío y swipe-to-delete
- Implementar `RoomDetailPage` con IonSegment Inventario/Wishlist y gestión de ítems
- Implementar `ItemFormModal` con formulario reactivo para alta/edición/borrado de ítems
- Crear rutas rooms.routes.ts y tests unitarios para cada componente y servicio

## Historial de esta sesión

| Fecha | Acción | Resultado |
|-------|--------|-----------|
| 2026-06-15 | Architect genera spec de feature 6 | `frontend/specs/006-rooms_and_items/spec.md` creado |
| 2026-06-15 | feature_list.json actualizado | feature 6 → `spec_ready`, spec y acceptance rellenados |
| 2026-06-15 | Implementer inicia feature 6 | `in_progress` |
