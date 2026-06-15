# Manual Tests — 004-homes_management

**Feature:** 4 — Gestión de hogares y selector de hogar activo
**Spec:** `specs/004-homes_management/spec.md`

---

## Prerrequisitos

1. Backend corriendo en `http://localhost:8000` con al menos un usuario registrado.
2. `ng serve` activo en `http://localhost:4200`.
3. Limpiar `localStorage` antes de cada prueba de persistencia:
   `localStorage.clear()` en DevTools > Console.

---

## Tabla de pruebas manuales

| ID | RF | Pasos | Resultado esperado |
|----|----|-------|--------------------|
| M-1 | RF-1 | 1. Login. 2. Navegar a `/app/settings/homes`. 3. Pulsar "+" en el header. 4. Introducir "Casa de prueba". 5. Pulsar "Crear". | El modal se cierra. La lista muestra "Casa de prueba". El picker del header muestra "Casa de prueba". `activeHome()` en DevTools apunta al nuevo hogar. |
| M-2 | RF-2 | 1. Crear un hogar (M-1). 2. Abrir DevTools > Application > Local Storage > `activeHomeId`. 3. Recargar la página. | El picker sigue mostrando "Casa de prueba" sin interacción. `activeHomeId` en localStorage contiene el UUID correcto. |
| M-2b | RF-2 | 1. Con hogar creado, editar `localStorage.activeHomeId` a un UUID inexistente. 2. Recargar la página. | El picker muestra el primer hogar de la lista. No hay crash. |
| M-3 | RF-3 | 1. Con al menos un hogar. 2. Pulsar el chip del header. | Aparece un `IonActionSheet` con todos los hogares, check en el activo, opción "+ Nuevo hogar" y "Cancelar". |
| M-4 | RF-4 | 1. Con 2 o más hogares. 2. Pulsar chip del header. 3. Seleccionar un hogar diferente. | El chip actualiza el nombre inmediatamente. `localStorage.activeHomeId` cambia al nuevo UUID. |
| M-5 | RF-5 | 1. Navegar a `/app/settings/homes`. 2. Pulsar el icono de editar en un hogar donde eres ADMIN. 3. Cambiar el nombre. 4. Pulsar "Guardar". | El nombre del hogar cambia en la lista y en el picker. |
| M-6 | RF-6 | 1. Navegar a `/app/settings/homes`. 2. Pulsar el icono de eliminar en el hogar activo. 3. Confirmar. | El hogar desaparece de la lista. El picker pasa al siguiente hogar (o "Sin hogar"). |
| M-7 | RF-7 | 1. Navegar a `/app/settings/homes/:id/members` como ADMIN. 2. Introducir email de usuario existente. 3. Pulsar "Invitar". | El nuevo miembro aparece en la lista con badge "Miembro". |
| M-7b | RF-7 | 1. Invitar un email ya miembro. | Toast "Este usuario ya es miembro del hogar." visible. Input no se vacía. |
| M-8 | RF-8 | 1. En la página de miembros como ADMIN. 2. Pulsar el icono de expulsar sobre otro miembro. 3. Confirmar. | El miembro desaparece de la lista. No hay botón de expulsar sobre uno mismo. |
| M-9 | RF-9 | 1. Acceder como MEMBER (no ADMIN). 2. Navegar a `/app/settings/homes/:id/members`. 3. Pulsar "Salir del hogar". 4. Confirmar. | Navega de vuelta a `/app/settings/homes`. El hogar ya no aparece en la lista. |
| M-10 | RF-10 | 1. Quitar token JWT. 2. Intentar cualquier operación de hogar. | Toast de error apropiado visible (403 "No tienes permiso" / 404 "El hogar no existe"). Estado local no modificado. |
| M-11 | RF-11 | 1. Inspeccionar el chip del header. 2. Verificar `aria-label`. 3. Usar lector de pantalla (VoiceOver). | `aria-label="Hogar activo: [nombre]. Pulsa para cambiar."`. Al abrir el modal, el foco recae sobre el input. La lista de miembros usa `role="list"`. Botones de expulsar tienen `aria-label="Expulsar a [email]"`. |

---

## Estado de verificación

- [ ] Pendiente de ejecución manual contra backend real.
