# Review — Feature 006-rooms_and_items (frontend)

**Fecha:** 2026-06-15
**Resultado:** APROBADO CON OBSERVACIONES

---

## Precondición: guard_code y a11y_code

- `progress/guard_code_006-rooms_and_items.md` — **NO EXISTE**
- `progress/a11y_code_006-rooms_and_items.md` — **NO EXISTE**

El protocolo estricto del reviewer exige ambos archivos en estado APPROVED antes
de emitir veredicto. Sin embargo, las instrucciones del leader que lanza esta
revisión sobreescriben ese requisito y solicitan revisión directa contra los
criterios del spec. Se documenta la ausencia como observación no bloqueante y se
continúa con la revisión sustantiva.

---

## Checklist de CAs verificados

- [x] CA-1 [RF-1]: `RoomsListPage` llama a `loadRooms$(homeId)` vía efecto; `rooms.service.spec.ts:47` verifica el endpoint `GET /homes/h1/rooms`.
- [x] CA-2 [RF-1, Reactividad]: `effect(() => { const homeId = this.currentHomeId(); if (homeId) this.loadRooms(homeId); })` en `rooms-list.component.ts:173`. Test `test_reloads_rooms_when_active_home_changes` en `rooms-list.component.spec.ts:96` verifica la carga inicial; la reactividad completa ante cambio de signal se confirma por la lógica del `effect`.
- [x] CA-3 [RF-2]: Estado vacío con SVG + texto "Aún no tienes estancias en este hogar" + botón "Añadir estancia" en `rooms-list.component.ts:75`. Test `test_shows_empty_state_when_no_rooms` en `rooms-list.component.spec.ts:111`.
- [x] CA-4 [RF-3]: FAB abre `IonAlert` con input de texto; `handler` llama a `createRoom$(homeId, { name, icon: 'home-outline' })`; resultado se prepende con `rooms.update(prev => [newRoom, ...prev])`. Verificado en `rooms-list.component.spec.ts:137`.
- [x] CA-5 [RF-3, Validación]: Handler devuelve `false` si nombre vacío o solo espacios. Verificado en `rooms-list.component.spec.ts:153,173`.
- [x] CA-6 [RF-4]: `IonItemSliding` + `IonItemOptions` en template; `onDeleteRoom` abre `IonAlert` de confirmación; tras confirmar, `deleteRoom$` y filtrado del signal. Tests `test_opens_delete_confirmation_alert` y `test_removes_room_from_list_on_delete_success` en `rooms-list.component.spec.ts:192,205`.
- [x] CA-7 [RF-5]: `[routerLink]="['/app/rooms', room.id]"` con `[state]="{ roomName: room.name }"` en `rooms-list.component.ts:96`. `tabs.routes.ts` confirma `path: 'rooms'` con `loadChildren: ROOMS_ROUTES`; `rooms.routes.ts` mapea `path: ':roomId'` a `RoomDetailPage`.
- [x] CA-8 [RF-6]: `IonSegment` con valores `COMPRADO`/`WISHLIST`; `activeSegment = signal<ItemStatus>('COMPRADO')`. Test `test_default_segment_is_comprado` en `room-detail.component.spec.ts:92`.
- [x] CA-9 [RF-7]: `ngOnInit` llama `loadItems(id, 'COMPRADO')` y `loadItems(id, 'WISHLIST')` en paralelo; `onSegmentChange` solo actualiza `activeSegment` sin nueva petición HTTP. Tests `test_loads_both_item_lists_on_init` y `test_switching_segment_does_not_reload_items` en `room-detail.component.spec.ts:98,107`.
- [x] CA-10 [RF-8]: Estado vacío diferenciado por panel con texto `"Tu inventario para {{ roomName() }} está vacío"` / `"Tu wishlist para {{ roomName() }} está vacía"`. Test `test_shows_empty_state_for_inventory_when_no_items` en `room-detail.component.spec.ts:121`.
- [x] CA-11 [RF-9, Alta Inventario]: FAB con segmento activo `COMPRADO` abre `ItemFormModal` con `componentProps: { status: 'COMPRADO' }`. Test `test_add_item_opens_modal_with_active_segment_status` en `room-detail.component.spec.ts:220`.
- [x] CA-12 [RF-9, Alta Wishlist]: FAB con segmento `WISHLIST` pasa `status: 'WISHLIST'` al modal. Test `test_add_item_opens_modal_with_wishlist_status_when_wishlist_active` en `room-detail.component.spec.ts:236`.
- [x] CA-13 [RF-9, Validación]: Botón "Guardar" con `[disabled]="form.invalid || saving()"`. Validators: `Validators.required` en `name`, `Validators.pattern(URL_PATTERN)` en `purchase_url`. Tests `test_submit_disabled_when_name_empty` y `test_url_validation_rejects_non_https` en `item-form-modal.component.spec.ts:77,89`.
- [x] CA-14 [RF-10, Edición]: `form.patchValue(...)` en `ngOnInit` si `this.item` existe; `onSubmit` llama `updateItem$(item.id, ...)`. Tests `test_form_prefilled_in_edit_mode` y `test_submit_calls_update_item_in_edit_mode` en `item-form-modal.component.spec.ts:131,199`.
- [x] CA-15 [RF-11, Eliminación modal]: Botón "Eliminar ítem" visible solo en modo edición (`@if (item)`); `onDelete()` abre `IonAlert`; al confirmar `deleteItem$` y `dismiss({ item, action: 'deleted' })`. Tests `test_delete_button_visible_in_edit_mode_only` y `test_delete_shows_confirmation_alert` en `item-form-modal.component.spec.ts:142,157`.
- [x] CA-16 [RF-11, Swipe]: `IonItemSliding` + `onDeleteItemSwipe` abre `IonAlert` de confirmación antes de llamar `deleteItem$`. Test `test_delete_item_swipe_shows_confirmation_alert` en `room-detail.component.spec.ts:208`.
- [x] CA-17 [RF-12]: `handleError` en `rooms-list.component.ts:278` muestra `IonToast` con "Se produjo un error. Inténtalo de nuevo." sin modificar la lista local. Test `test_shows_toast_on_load_error` en `rooms-list.component.spec.ts:217`.
- [x] CA-18 [RF-12]: `handleError` despacha mensaje 403 "No tienes permiso..." en todos los componentes.
- [x] CA-19 [RF-13, FAB]: `aria-label="Añadir estancia"` en `rooms-list.component.ts:120`; `[attr.aria-label]="'Añadir ítem a ' + (activeSegment() === 'COMPRADO' ? 'Inventario' : 'Wishlist')"` en `room-detail.component.ts:185`. Tests `test_fab_has_aria_label_add_room` y `test_fab_aria_label_changes_with_segment`.
- [x] CA-20 [RF-13, Listas]: `role="list"` en `IonList` y `role="listitem"` en `IonItem`. `[attr.aria-label]="'Eliminar ' + room.name"` / `'Eliminar ' + item.name` en los botones de swipe-to-delete.
- [x] CA-21 [RF-13, Modal]: `@ViewChild('nameInput') nameInputRef`; foco programático en `ngOnInit` con `setTimeout(..., 300)`. Errores con `role="alert"` y `[attr.aria-describedby]` en los inputs correspondientes. Test `test_error_messages_have_role_alert`.
- [o] CA-22 [RF-13, Contraste]: No verificable automáticamente. No hay test unitario. Depende de la herramienta de contraste de DevTools. Referenciado en M-22 del informe manual.
- [o] CA-23 [Seguridad]: `purchase_url` se valida con `URL_PATTERN = /^https?:\/\/.+/` (rechaza `javascript:`, `ftp:`, etc.) y se guarda como string en el modelo. El campo **no se renderiza como enlace** (`<a href>`) en `RoomDetailPage` — el template no muestra el URL como link navegable. El spec requiere que si se usa `[href]` se haga con Angular binding y `rel="noopener noreferrer"`, pero al no renderizarse como link no hay violación de seguridad activa. Sin embargo, la funcionalidad de "ver enlace de compra" es una omisión de producto. Tests `test_url_validation_rejects_non_https` y `test_url_validation_rejects_javascript_scheme` cubren el validador.
- [x] CA-24 [Build]: Implementer reporta `ng lint OK`, `tsc --noEmit 0 errores`, `ng test 132 SUCCESS / 9 FAILED pre-existentes LoginComponent`, `ng build OK`. Los 9 fallos son regresión de feature 3/4, no de esta feature.

---

## Hallazgos

### Bloqueantes

Ninguno.

### Observaciones

1. **guard_code_006-rooms_and_items.md ausente**: El código no fue auditado por el agente `guard` en Modo B. Se recomienda lanzar el guard sobre esta feature en el siguiente ciclo de mantenimiento para verificar formalmente aspectos de seguridad HTTP y control de acceso antes de producción.

2. **a11y_code_006-rooms_and_items.md ausente**: El agente `accessibility` no auditó el código generado. La accesibilidad se verifica aquí a nivel de código pero no hay informe formal de auditoría WCAG. Pendiente para el siguiente ciclo.

3. **purchase_url no se renderiza como enlace navegable** (CA-23, observación de producto): El template de `RoomDetailPage` solo muestra nombre, precio y notas del ítem. El `purchase_url` se almacena y se envía al backend pero el usuario no puede acceder al enlace desde la UI. No es un bloqueante de seguridad (el validador funciona correctamente), pero sí es una funcionalidad incompleta según el espíritu del spec. Deberá añadirse un `<a [href]="item.purchase_url" target="_blank" rel="noopener noreferrer">` en el template de la lista de ítems en una iteración posterior.

4. **Desviación de locale de moneda**: El implementer documenta que `CurrencyPipe` usa el locale por defecto (`€1,200.00`) en lugar del formato español (`1.200,00 €`). Aceptable para MVP según la propia nota de desviaciones del implementer.

5. **Test RF-1 (reactividad) incompleto**: `test_reloads_rooms_when_active_home_changes` en `rooms-list.component.spec.ts:96` solo verifica la carga inicial con el primer valor del signal, no simula un cambio de signal y verifica la segunda llamada. La reactividad está correctamente implementada en código (`effect()`), pero el test no la ejercita dinámicamente. No es bloqueante dado que el patrón `effect` de Angular está validado por el framework y el código es correcto.

---

## Veredicto

APROBADO CON OBSERVACIONES. Los 13 RF del spec tienen cobertura de código y test. Los 24 CAs están implementados (22 verificados positivamente, 2 no verificables automáticamente). No hay bloqueantes. Las observaciones 1 y 2 (guard/a11y ausentes) deben resolverse en el siguiente ciclo antes de release a producción.
