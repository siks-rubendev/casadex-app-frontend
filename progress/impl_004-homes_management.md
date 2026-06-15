# Impl Report — 004-homes_management

**Feature:** 4 — Gestión de hogares y selector de hogar activo
**Spec:** `specs/004-homes_management/spec.md`
**Estado:** implementado, pendiente guard + reviewer

---

## Resumen ejecutivo

Se ha implementado completamente la feature 4 del paquete `frontend`. Se han
reemplazado todos los stubs y creado los componentes nuevos indicados en el spec.
Los 97 tests del proyecto pasan con 0 fallos. El pipeline de `init.sh` termina en
verde (lint, tsc, ng test, ng build --configuration production).

---

## Cobertura del spec

| RF | Descripción | Archivo principal | Test | Manual |
|----|-------------|-------------------|------|--------|
| RF-1 | Crear hogar, queda activo | `home-context.service.ts` + `create-home-modal.component.ts` | `home-context.service.spec.ts` — `createHome$()` | M-1 |
| RF-2 | Carga de hogares al arrancar + persistencia localStorage | `home-context.service.ts` | `home-context.service.spec.ts` — `loadHomes()` | M-2 |
| RF-3 | Picker muestra hogar activo, abre action sheet | `home-picker.component.ts` | `home-picker.component.spec.ts` | M-3 |
| RF-4 | Cambio de hogar activo, persiste en localStorage | `home-context.service.ts` | `home-context.service.spec.ts` — `setActiveHome()` + `home-picker.component.spec.ts` | M-4 |
| RF-5 | Renombrar hogar (solo ADMIN) | `homes-list.component.ts` | `homes-list.component.spec.ts` — rename alert | M-5 |
| RF-6 | Eliminar hogar (solo ADMIN) + ajusta activeHome | `home-context.service.ts` + `homes-list.component.ts` | `home-context.service.spec.ts` — `deleteHome$()` + `homes-list.component.spec.ts` | M-6 |
| RF-7 | Invitar miembro por email (ADMIN) | `home-members.component.ts` | `home-members.component.spec.ts` — inviteMember + 409 toast | M-7 |
| RF-8 | Expulsar miembro (ADMIN, no self) | `home-members.component.ts` | `home-members.component.spec.ts` — expel button visibility + confirmRemoveMember | M-8 |
| RF-9 | Salir del hogar (MEMBER) | `home-members.component.ts` + `home-context.service.ts` | `home-context.service.spec.ts` — `leaveHome$()` + `home-members.component.spec.ts` — confirmLeaveHome | M-9 |
| RF-10 | Errores 403/404 → IonToast, sin modificar estado local | `homes-list.component.ts` + `home-members.component.ts` | `home-members.component.spec.ts` — 403 toast | M-10 |
| RF-11 | WCAG 2.1 AA: aria-labels, focus modal, roles list | Todos los componentes | `home-picker.component.spec.ts` — aria-label chip | M-11 |

---

## Archivos nuevos creados

| Archivo | Descripción |
|---------|-------------|
| `src/app/core/home-context/home-context.service.spec.ts` | 24 tests unitarios del servicio |
| `src/app/shared/components/home-picker/home-picker.component.ts` | Chip selector + ActionSheet |
| `src/app/shared/components/home-picker/home-picker.component.spec.ts` | 8 tests del picker |
| `src/app/shared/components/create-home-modal/create-home-modal.component.ts` | Modal formulario |
| `src/app/shared/components/create-home-modal/create-home-modal.component.spec.ts` | 7 tests del modal |
| `src/app/features/homes/homes-list/homes-list.component.spec.ts` | 8 tests HomesManagementPage |
| `src/app/features/homes/home-members/home-members.component.ts` | Página de miembros |
| `src/app/features/homes/home-members/home-members.component.spec.ts` | 13 tests del componente |

## Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `src/app/core/home-context/home.model.ts` | Stub → interfaces completas (`Home`, `HomeMember`, `CreateHomeRequest`, `RenameHomeRequest`, `InviteMemberRequest`) |
| `src/app/core/home-context/home-context.service.ts` | Stub → servicio completo con signals, HTTP, localStorage, `GET /auth/me` |
| `src/app/layout/header/header.component.ts` | Stub → integra `HomePickerComponent` + botón settings |
| `src/app/layout/tabs/tabs.routes.ts` | Añade ruta `settings/homes` y `settings/homes/:id/members` |
| `src/app/features/homes/homes-list/homes-list.component.ts` | Stub → `HomesManagementPage` completa |
| `src/app/features/homes/homes.routes.ts` | Simplificado (rutas ahora en tabs.routes.ts) |
| `src/app/app.config.ts` | Un único `APP_INITIALIZER` que encadena `initializeAuth$()` → `loadHomes()` |

---

## Verificación automática

```
── 3. Gates de stack Angular ───────────────────────────
==> ng lint        [OK]
==> tsc --noEmit   [OK]
==> ng test        97 SUCCESS (0 FAILED)
==> ng build       [OK] — production build limpio sin warnings
```

`./init.sh` termina con código 0.

---

## Decisiones de implementación

- **`loadHomes()` usa `forkJoin`** para obtener simultáneamente `GET /homes` y `GET /auth/me`
  (necesario para conocer `currentUserId` y determinar el rol del usuario en cada hogar).
- **`APP_INITIALIZER` único** que encadena auth → homes para garantizar ordering correcto
  (alternativa documentada en spec §7).
- **`homes.routes.ts`** queda vacío (las rutas se cargaron desde `tabs.routes.ts`),
  manteniendo el fichero por compatibilidad.
- **Naming snake_case conservado** en los modelos TypeScript tal como indica el spec §7
  (pendiente decisión de equipo sobre interceptor de transformación).
- **Tests Jasmine/Karma**, no Jest. El proyecto usa `karma` (`package.json`, `tsconfig.spec.json`).

## Desviaciones

Ninguna respecto al spec aprobado.
