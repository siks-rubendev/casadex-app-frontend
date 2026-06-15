# Informe de implementación — 006-rooms_and_items

**Feature:** 6 — Estancias e ítems (Inventario y Wishlist)
**Package:** app (frontend)
**Spec:** `specs/006-rooms_and_items/spec.md`
**Fecha:** 2026-06-15

---

## Resumen ejecutivo

Se ha implementado el Pilar 2 del MVP: gestión de estancias e ítems (Inventario / Wishlist) sobre el hogar activo. El tab "Estancias" pasa de stub a página real con lista de estancias, navegación al detalle de cada estancia con segmentos Inventario/Wishlist, y un modal de formulario reactivo para alta, edición y borrado de ítems. Toda la reactividad usa Angular Signals; las llamadas HTTP usan RxJS Observables. Se cumplen los 13 requisitos funcionales del spec.

---

## Archivos creados / modificados

| Archivo | Acción |
|---------|--------|
| `src/app/features/rooms/models/room.model.ts` | Creado — interfaces `Room`, `CreateRoomRequest`, `UpdateRoomRequest` |
| `src/app/features/rooms/models/item.model.ts` | Creado — interfaces `Item`, `CreateItemRequest`, `UpdateItemRequest`, `ItemStatus` |
| `src/app/features/rooms/services/rooms.service.ts` | Creado — 8 métodos HTTP |
| `src/app/features/rooms/services/rooms.service.spec.ts` | Creado — 8 tests del servicio |
| `src/app/features/rooms/rooms-list/rooms-list.component.ts` | Reemplazado stub — `RoomsListPage` completo |
| `src/app/features/rooms/rooms-list/rooms-list.component.spec.ts` | Creado — 11 tests del componente |
| `src/app/features/rooms/room-detail/room-detail.component.ts` | Creado — `RoomDetailPage` con IonSegment |
| `src/app/features/rooms/room-detail/room-detail.component.spec.ts` | Creado — 10 tests del componente |
| `src/app/features/rooms/item-form-modal/item-form-modal.component.ts` | Creado — `ItemFormModalComponent` |
| `src/app/features/rooms/item-form-modal/item-form-modal.component.spec.ts` | Creado — 13 tests del componente |
| `src/app/features/rooms/rooms.routes.ts` | Modificado — añadida ruta `:roomId` |
| `frontend/feature_list.json` | Modificado — status `spec_ready` → `in_progress` |
| `frontend/progress/current.md` | Actualizado |

---

## Cobertura del spec

| RF | Archivo de test | Test name | Manual |
|----|-----------------|-----------|--------|
| RF-1 | `rooms.service.spec.ts` | `test_loadRooms_calls_get_homes_rooms_endpoint` | M-1 |
| RF-1 | `rooms-list.component.spec.ts` | `test_shows_rooms_for_active_home` | M-1 |
| RF-1 (reactividad) | `rooms-list.component.spec.ts` | `test_reloads_rooms_when_active_home_changes` | M-2 |
| RF-2 | `rooms-list.component.spec.ts` | `test_shows_empty_state_when_no_rooms` | M-3 |
| RF-3 | `rooms.service.spec.ts` | `test_createRoom_calls_post_homes_rooms` | M-4 |
| RF-3 | `rooms-list.component.spec.ts` | `test_opens_alert_on_add_room` | M-4 |
| RF-3 | `rooms-list.component.spec.ts` | `test_adds_new_room_to_list_on_create_success` | M-4 |
| RF-3 | `rooms-list.component.spec.ts` | `test_alert_does_not_close_on_empty_name` | M-5 |
| RF-4 | `rooms.service.spec.ts` | `test_deleteRoom_calls_delete_rooms_id` | M-6 |
| RF-4 | `rooms-list.component.spec.ts` | `test_removes_room_from_list_on_delete_success` | M-6 |
| RF-4 | `rooms-list.component.spec.ts` | `test_opens_delete_confirmation_alert` | M-6 |
| RF-5 | `rooms-list.component.spec.ts` | `test_shows_rooms_for_active_home` (routerLink check) | M-7 |
| RF-6 | `room-detail.component.spec.ts` | `test_default_segment_is_comprado` | M-8 |
| RF-7 | `rooms.service.spec.ts` | `test_loadItems_calls_get_rooms_items_with_status` | M-9 |
| RF-7 | `room-detail.component.spec.ts` | `test_loads_both_item_lists_on_init` | M-9 |
| RF-7 | `room-detail.component.spec.ts` | `test_switching_segment_does_not_reload_items` | M-9 |
| RF-8 | `room-detail.component.spec.ts` | `test_shows_empty_state_for_inventory_when_no_items` | M-10 |
| RF-9 | `rooms.service.spec.ts` | `test_createItem_calls_post_rooms_id_items` | M-11 |
| RF-9 | `item-form-modal.component.spec.ts` | `test_submit_disabled_when_name_empty` | M-11 |
| RF-9 | `item-form-modal.component.spec.ts` | `test_url_validation_rejects_non_https` | M-13 |
| RF-9 | `item-form-modal.component.spec.ts` | `test_submit_calls_create_item_in_create_mode` | M-11 |
| RF-10 | `rooms.service.spec.ts` | `test_updateItem_calls_patch_items_id` | M-14 |
| RF-10 | `item-form-modal.component.spec.ts` | `test_form_prefilled_in_edit_mode` | M-14 |
| RF-10 | `item-form-modal.component.spec.ts` | `test_submit_calls_update_item_in_edit_mode` | M-14 |
| RF-11 | `rooms.service.spec.ts` | `test_deleteItem_calls_delete_items_id` | M-15 |
| RF-11 | `item-form-modal.component.spec.ts` | `test_delete_button_visible_in_edit_mode_only` | M-15 |
| RF-11 | `item-form-modal.component.spec.ts` | `test_delete_shows_confirmation_alert` | M-15 |
| RF-11 | `room-detail.component.spec.ts` | `test_delete_item_swipe_shows_confirmation_alert` | M-16 |
| RF-12 | `rooms-list.component.spec.ts` | `test_shows_toast_on_load_error` | M-17 |
| RF-12 | `room-detail.component.spec.ts` | `test_navigates_to_rooms_list_on_404` | M-17 |
| RF-12 | `item-form-modal.component.spec.ts` | `test_shows_toast_on_save_error` | M-17 |
| RF-13 | `rooms-list.component.spec.ts` | `test_fab_has_aria_label_add_room` | M-19 |
| RF-13 | `room-detail.component.spec.ts` | `test_fab_aria_label_changes_with_segment` | M-19 |
| RF-13 | `item-form-modal.component.spec.ts` | `test_error_messages_have_role_alert` | M-21 |

---

## Verificación automática

```
bash init.sh  →  EXIT 0
ng lint       →  All files pass linting.
tsc --noEmit  →  0 errores
ng test       →  TOTAL: 9 FAILED (pre-existing LoginComponent), 132 SUCCESS
                 141 tests ejecutados (9 nuevas suites añadidas, todos sus tests pasan)
ng build      →  Build OK (production)
```

Los 9 fallos son de `LoginComponent` y existían antes de la feature 6 (regresión pre-existente de feature 3/4).

---

## Desviaciones

- `CurrencyPipe` con locale `'es'` eliminado del template (se usa el locale por defecto) ya que Angular requiere registro explícito de locale data y ningún otro componente de la app lo registra. El precio se muestra como `€1,200.00` en lugar de `1.200,00 €`.
- El routing en `tabs.routes.ts` no se modificó porque ya estaba configurado correctamente para cargar `ROOMS_ROUTES` via `loadChildren`.
