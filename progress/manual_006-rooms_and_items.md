# Pruebas manuales — 006-rooms_and_items

**Feature:** 6 — Estancias e ítems (Inventario y Wishlist)
**Fecha:** 2026-06-15

---

## Prerrequisitos

1. Backend arriba en `http://localhost:8000`
2. `ng serve` arrancado en `frontend/`
3. Usuario registrado con al menos un hogar creado (hogar activo seleccionado en el picker del header)

---

## Tabla de pruebas manuales

| ID | RF | Pasos | Resultado esperado |
|----|----|-------|--------------------|
| M-1 | RF-1 | Navegar a `/app/rooms`. Abrir DevTools > Network. | Se realiza `GET /homes/{home_id}/rooms`. La lista de estancias se renderiza con el nombre de cada una. |
| M-2 | RF-1 (reactividad) | Estando en `/app/rooms`, cambiar el hogar en el picker del header. | La lista se vacía y se recarga automáticamente con las estancias del nuevo hogar, sin recargar la página. |
| M-3 | RF-2 | Con un hogar sin estancias, navegar a `/app/rooms`. | Se muestra ilustración SVG, texto "Aún no tienes estancias en este hogar" y botón "Añadir estancia". |
| M-4 | RF-3 | Pulsar el FAB (+) en `/app/rooms`. Introducir "Salón" y pulsar "Crear". | Se llama `POST /homes/{id}/rooms`. La nueva estancia aparece al principio de la lista sin recargar. |
| M-5 | RF-3 (validación) | Pulsar el FAB, dejar el campo vacío y pulsar "Crear". | El alert no se cierra. No se llama al backend. |
| M-6 | RF-4 | Deslizar una estancia hacia la izquierda. Pulsar el botón rojo de eliminar. Confirmar en el alert. | Se llama `DELETE /rooms/{id}`. La estancia desaparece de la lista. |
| M-7 | RF-5 | Pulsar una estancia en la lista. | La app navega a `/app/rooms/:roomId`. El header muestra el nombre de la estancia y el botón "atrás" lleva a `/app/rooms`. |
| M-8 | RF-6 | Navegar a una estancia. | Se muestran dos segmentos: "Inventario" y "Wishlist". El segmento activo por defecto es "Inventario". |
| M-9 | RF-7 | Navegar a una estancia. Abrir DevTools > Network. Cambiar entre segmentos varias veces. | Al entrar se hacen 2 peticiones en paralelo (`?status=COMPRADO` y `?status=WISHLIST`). Cambiar de segmento no dispara nuevas peticiones. |
| M-10 | RF-8 | Navegar a una estancia sin ítems. | Cada pestaña vacía muestra su propio estado vacío con texto descriptivo y botón "Añadir ítem". |
| M-11 | RF-9 (alta) | En "Inventario", pulsar FAB. Rellenar "Nombre del ítem" y pulsar "Guardar". | Se llama `POST /rooms/{id}/items` con `status=COMPRADO`. El ítem aparece en la lista de Inventario. |
| M-12 | RF-9 (wishlist) | Cambiar a "Wishlist", pulsar FAB. Rellenar "Nombre del ítem" y pulsar "Guardar". | Se llama con `status=WISHLIST`. El ítem aparece en la lista de Wishlist. |
| M-13 | RF-9 (validación) | Abrir modal de nuevo ítem. Dejar el nombre vacío. Introducir `ftp://algo.com` como enlace. | El botón "Guardar" está deshabilitado. Se muestran errores inline con `role="alert"`. |
| M-14 | RF-10 (edición) | Pulsar sobre un ítem existente. Modificar el nombre y pulsar "Guardar". | Se llama `PATCH /items/{id}`. El ítem actualizado se refleja en la lista sin recargar. |
| M-15 | RF-11 (modal) | En modo edición del modal, pulsar "Eliminar ítem" y confirmar. | Se llama `DELETE /items/{id}`. El modal se cierra y el ítem desaparece de la lista. |
| M-16 | RF-11 (swipe) | En la lista de ítems, deslizar un ítem y pulsar el botón rojo. | Se muestra un `IonAlert` de confirmación antes de llamar al backend. |
| M-17 | RF-12 (error 5xx) | Desconectar el backend. Intentar eliminar una estancia. | Aparece `IonToast` con "Se produjo un error. Inténtalo de nuevo." La estancia no desaparece. |
| M-18 | RF-12 (error 403) | Simular 403 en `POST /homes/{id}/rooms`. | Aparece `IonToast` "No tienes permiso para realizar esta acción." No se añade estancia. |
| M-19 | RF-13 (FAB) | Inspeccionar el FAB de RoomsListPage con DevTools. | `aria-label="Añadir estancia"`. En RoomDetailPage con Inventario activo: `aria-label="Añadir ítem a Inventario"`; con Wishlist: `aria-label="Añadir ítem a Wishlist"`. |
| M-20 | RF-13 (listas) | Inspeccionar la lista de estancias e ítems con DevTools Accessibility. | `role="list"` en los contenedores, `role="listitem"` en cada elemento, `aria-label="Eliminar [nombre]"` en los botones de eliminar. |
| M-21 | RF-13 (modal) | Abrir ItemFormModal. Tocar el campo nombre y dejarlo vacío. | El foco recae en el campo nombre al abrir. Los mensajes de error tienen `role="alert"`. |
| M-22 | RF-13 (contraste) | Abrir DevTools > Accessibility > Contrast. Revisar precio en lista y texto de segmentos. | Ratio de contraste >= 4.5:1 para todos los pares de color (WCAG AA). |
| M-23 | Seguridad (CA-23) | En el formulario de ítem, introducir `javascript:alert(1)` como enlace. | El validador rechaza el valor; error "Introduce una URL válida (https://...)". El botón "Guardar" queda deshabilitado. |
| M-24 | Build (CA-24) | Ejecutar `bash init.sh` en `frontend/`. | Todos los gates (lint, tsc, test, build) con exit code 0. |
