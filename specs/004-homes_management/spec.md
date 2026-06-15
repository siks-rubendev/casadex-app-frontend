# Spec — 004-homes_management: Gestión de hogares y selector de hogar activo

- **Feature id:** 4
- **Estado del spec:** spec_ready
- **Spec de proyecto:** [`../PROJECT.md`](../PROJECT.md)

## 1. Contexto y objetivo

Bitácora del Hogar organiza toda la información (estancias, documentos, tareas,
gastos) dentro de un hogar concreto. Sin esta feature no existe ningún contexto
de hogar que las features 5-10 puedan consumir: son dependientes directos.

Esta feature entrega el servicio singleton `HomeContextService` — la fuente de
verdad del hogar activo — y los componentes de UI necesarios para crear hogares,
cambiar el activo desde el header, y gestionar los miembros de cada hogar. Una
vez completada, cualquier otro feature-slice puede leer `activeHome()` como
Signal y reaccionar automáticamente cuando el usuario cambia de hogar.

## 2. Alcance

**Entra:**
- `HomeContextService`: carga la lista de hogares, mantiene el hogar activo en
  un Signal, persiste el `activeHomeId` en `localStorage` entre recargas.
- `home.model.ts`: interfaces `Home`, `HomeMember`, `CreateHomeRequest`,
  `RenameHomeRequest`, `InviteMemberRequest`.
- `HomePickerComponent` (layout/header): chip en el header con el nombre del
  hogar activo; al pulsarlo abre un `IonPopover` o `IonActionSheet` con la lista
  de hogares y la opción "+ Nuevo hogar".
- `CreateHomeModalComponent` (shared/components): modal con formulario de nombre
  del hogar; reutilizable desde el picker y desde la página de gestión.
- `HomesManagementPage` (features/homes): página completa con la lista de hogares
  del usuario, acceso a la gestión de miembros de cada uno; ruta
  `/app/settings/homes`.
- `HomeMembersComponent` (dentro de HomesManagementPage o como subruta): lista
  de miembros con rol, botón invitar por email, botón expulsar (solo para ADMIN),
  botón "Salir del hogar".
- Primer uso: si el usuario no tiene hogares al arrancar, se muestra pantalla
  vacía con CTA "Crear tu primer hogar" que abre `CreateHomeModalComponent`.
- Confirmación con `IonAlert` antes de eliminar un hogar o expulsar a un miembro.
- Acceso a la página de gestión desde un ítem "Mis hogares" en el menú de
  configuración o desde el tab de ajustes (ver §4 Routing).
- Accesibilidad WCAG 2.1 AA: aria-labels en el picker, foco en modal y alertas.

**NO entra (explícito):**
- Cambio de rol de un miembro a ADMIN (PATCH /homes/{id}/members/{uid}). El
  endpoint existe en el backend pero la UI de cambio de rol queda fuera del MVP.
  El rol inicial siempre es MEMBER al invitar.
- Subida de foto o avatar para el hogar. Fuera del MVP.
- Notificaciones push al invitar o expulsar miembros. Fuera del MVP (PROJECT.md §4).
- Filtrado o búsqueda dentro de la lista de hogares. No se espera un número de
  hogares elevado en el MVP.
- Transferencia de propiedad (cambio de owner). Fuera del MVP.
- Deep-links a un hogar concreto desde un correo de invitación. El invitado ve
  el hogar en su lista la próxima vez que abra la app.
- Gestión de perfil de usuario (nombre, email, contraseña). Feature separada.

## 3. Requisitos funcionales

- **RF-1** — El usuario puede crear un nuevo hogar introduciendo un nombre. Tras
  la creación, el hogar queda seleccionado automáticamente como activo y
  `homeContextService.activeHome()` apunta al nuevo hogar.
- **RF-2** — Al arrancar la app con sesión activa, `HomeContextService` carga la
  lista de hogares del usuario (`GET /homes`). Si había un `activeHomeId` en
  `localStorage`, selecciona ese hogar; si no existe en la lista (hogar eliminado
  o expulsado), selecciona el primer hogar de la lista. Si la lista está vacía,
  `activeHome()` es `null`.
- **RF-3** — El selector en el header muestra el nombre del hogar activo. Si no
  hay hogar activo muestra el texto "Sin hogar". Al pulsarlo, abre una lista de
  todos los hogares del usuario con el activo resaltado, y una opción "+ Nuevo
  hogar" al final.
- **RF-4** — Al seleccionar un hogar diferente en el picker, `activeHome()` se
  actualiza inmediatamente y se persiste el nuevo `activeHomeId` en `localStorage`.
  Las features 5-10 que consumen el signal reaccionan sin navegación adicional.
- **RF-5** — El usuario puede renombrar un hogar del que es ADMIN desde la página
  de gestión. El nuevo nombre debe tener entre 1 y 50 caracteres.
- **RF-6** — El usuario ADMIN puede eliminar un hogar desde la página de gestión,
  previa confirmación con `IonAlert`. Tras eliminar, si era el hogar activo se
  selecciona el siguiente de la lista (o `null` si no queda ninguno).
- **RF-7** — El usuario ADMIN puede invitar a otro usuario por email desde la
  sección de miembros de un hogar. Se llama a `POST /homes/{id}/members` con el
  email introducido.
- **RF-8** — El usuario ADMIN puede expulsar a un miembro (que no sea él mismo)
  de la lista de miembros, previa confirmación con `IonAlert`.
- **RF-9** — Un usuario MEMBER (no ADMIN) puede salir de un hogar del que es
  miembro mediante el botón "Salir del hogar", previa confirmación con `IonAlert`.
  La llamada usa `DELETE /homes/{id}/members/me`.
- **RF-10** — Si la API devuelve error 403 (sin permisos) o 404 (hogar no
  encontrado), se muestra un `IonToast` con el mensaje de error correspondiente
  y la operación no modifica el estado local.
- **RF-11** — La página de gestión de hogares y el picker cumplen WCAG 2.1 AA:
  aria-labels en botones de icono, foco gestionado al abrir y cerrar modal y
  alert, roles ARIA correctos en la lista de miembros.

## 4. Diseño propuesto

### Paquete / capa

`app` — todo el código reside bajo `frontend/src/app/`.

### Archivos a crear o modificar

| Archivo | Accion | Notas |
|---------|--------|-------|
| `src/app/core/home-context/home.model.ts` | Reemplazar stub | Ampliar con `HomeMember`, `CreateHomeRequest`, `RenameHomeRequest`, `InviteMemberRequest` |
| `src/app/core/home-context/home-context.service.ts` | Reemplazar stub | Implementacion completa con Signal `activeHome`, Signal `homes`, metodos HTTP, persistencia `localStorage` |
| `src/app/core/home-context/home-context.service.spec.ts` | Crear | Tests unitarios del servicio |
| `src/app/layout/header/header.component.ts` | Modificar | Integrar `HomePickerComponent` en el toolbar |
| `src/app/layout/header/header.component.html` | Crear | Template con toolbar + picker |
| `src/app/shared/components/home-picker/home-picker.component.ts` | Crear | Chip + popover/action-sheet para cambio de hogar |
| `src/app/shared/components/home-picker/home-picker.component.html` | Crear | Template del picker |
| `src/app/shared/components/home-picker/home-picker.component.spec.ts` | Crear | Tests de presentacion y accesibilidad |
| `src/app/shared/components/create-home-modal/create-home-modal.component.ts` | Crear | Modal con formulario (nombre del hogar) |
| `src/app/shared/components/create-home-modal/create-home-modal.component.html` | Crear | Template del modal |
| `src/app/shared/components/create-home-modal/create-home-modal.component.spec.ts` | Crear | Tests del formulario y validacion |
| `src/app/features/homes/homes-list/homes-list.component.ts` | Reemplazar stub | `HomesManagementPage`: lista de hogares + acciones ADMIN |
| `src/app/features/homes/homes-list/homes-list.component.html` | Crear | Template con lista, botones y estado vacio |
| `src/app/features/homes/homes-list/homes-list.component.spec.ts` | Crear | Tests de la pagina |
| `src/app/features/homes/home-members/home-members.component.ts` | Crear | `HomeMembersComponent`: lista de miembros, invitar, expulsar, salir |
| `src/app/features/homes/home-members/home-members.component.html` | Crear | Template de miembros |
| `src/app/features/homes/home-members/home-members.component.spec.ts` | Crear | Tests del componente |
| `src/app/features/homes/homes.routes.ts` | Modificar | Ampliar con ruta de miembros |
| `src/app/layout/tabs/tabs.routes.ts` | Modificar | Anadir ruta `/app/settings/homes` fuera de los tabs |
| `src/app/app.config.ts` | Modificar | Anadir inicializacion de `HomeContextService` tras auth |

### Contrato de API

Todas las peticiones usan el header `Authorization: Bearer <token>` inyectado
por el `JwtInterceptor` existente (`src/app/core/interceptors/jwt.interceptor.ts`).

| Endpoint | Metodo | Body | Respuesta exitosa | Errores relevantes |
|----------|--------|------|-------------------|--------------------|
| `/homes` | POST | `{ name: string }` | 201 `HomeResponse` | 422 validacion |
| `/homes` | GET | — | 200 `HomeResponse[]` | 401 sin sesion |
| `/homes/{id}` | GET | — | 200 `HomeResponse` | 403 no miembro, 404 |
| `/homes/{id}` | PATCH | `{ name: string }` | 200 `HomeResponse` | 403 no ADMIN, 404 |
| `/homes/{id}` | DELETE | — | 204 | 403 no ADMIN, 404 |
| `/homes/{id}/members` | POST | `{ email: string }` | 201 `HomeMemberResponse` | 403 no ADMIN, 404, 409 ya miembro |
| `/homes/{id}/members/{uid}` | PATCH | `{ role: 'ADMIN' | 'MEMBER' }` | 200 `HomeMemberResponse` | 403 no ADMIN (excluido de UI en MVP) |
| `/homes/{id}/members/{uid}` | DELETE | — | 204 | 403 no ADMIN, 404 |
| `/homes/{id}/members/me` | DELETE | — | 204 | 403 unico ADMIN (no puede salir) |

### Modelos / tipos — `home.model.ts`

El stub actual (`src/app/core/home-context/home.model.ts` lineas 1-5) define
solo `Home { id, name, createdAt }`. Se reemplaza completamente:

```typescript
export interface Home {
  id: string;            // UUID
  name: string;
  owner_id: string;
  created_at: string;   // ISO 8601
  members: HomeMember[];
}

export interface HomeMember {
  user_id: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
  joined_at: string;    // ISO 8601
}

export interface CreateHomeRequest {
  name: string;
}

export interface RenameHomeRequest {
  name: string;
}

export interface InviteMemberRequest {
  email: string;
}
```

Nota: `HomeResponse` y `HomeMemberResponse` del backend mapean 1:1 a `Home` y
`HomeMember` respectivamente. No se necesita capa de transformacion de nombres
ya que el backend usa snake_case y el frontend consumira los campos tal cual para
simplificar. Si el equipo decide pasar a camelCase en el interceptor, se añade
un transformador global; esta decision queda como pregunta abierta (ver §7).

### Contrato de `HomeContextService`

El servicio stub actual (`src/app/core/home-context/home-context.service.ts`
lineas 1-7) solo expone `activeHome`. Se reemplaza por la implementacion completa:

```typescript
@Injectable({ providedIn: 'root' })
export class HomeContextService {
  // Signal de solo lectura con el hogar activo.
  // null = sin hogar seleccionado (primer uso o tras eliminar todos).
  readonly activeHome: Signal<Home | null>;

  // Signal con la lista completa de hogares del usuario.
  readonly homes: Signal<Home[]>;

  // Carga la lista de hogares desde GET /homes y aplica la persistencia.
  // Llamado una vez al arrancar la app (tras initializeAuth$).
  // Devuelve Promise para encadenarse con APP_INITIALIZER si se requiere.
  loadHomes(): Promise<void>;

  // Cambia el hogar activo y persiste activeHomeId en localStorage.
  setActiveHome(homeId: string): void;

  // Llama a POST /homes, añade el nuevo hogar a homes() y lo marca como activo.
  createHome$(name: string): Observable<Home>;

  // Llama a PATCH /homes/{id} y actualiza el hogar en la lista.
  // Solo disponible si el usuario es ADMIN del hogar.
  renameHome$(homeId: string, name: string): Observable<Home>;

  // Llama a DELETE /homes/{id} con confirmacion previa (gestionada en el componente).
  // Elimina el hogar de la lista y ajusta activeHome si era el activo.
  deleteHome$(homeId: string): Observable<void>;

  // Llama a POST /homes/{id}/members con el email y actualiza members[].
  inviteMember$(homeId: string, email: string): Observable<HomeMember>;

  // Llama a DELETE /homes/{id}/members/{uid} y elimina el miembro de members[].
  removeMember$(homeId: string, userId: string): Observable<void>;

  // Llama a DELETE /homes/{id}/members/me y elimina el hogar de homes().
  // Ajusta activeHome si era el hogar activo.
  leaveHome$(homeId: string): Observable<void>;
}
```

**Persistencia de `activeHomeId`:**

- Al llamar a `setActiveHome(id)`: `localStorage.setItem('activeHomeId', id)`.
- Al llamar a `loadHomes()`: se lee `localStorage.getItem('activeHomeId')`. Si
  el id existe en la lista recibida, se selecciona ese hogar. Si no existe (fue
  eliminado o el usuario fue expulsado), se selecciona `homes[0]` o `null`.
- `localStorage` solo guarda el string del UUID, nunca el objeto completo.

**Inicializacion en `app.config.ts`:**

`HomeContextService.loadHomes()` se encadena tras `AuthService.initializeAuth$()`.
La forma mas simple en el MVP es llamarlo desde el `authGuard` la primera vez
que navega a una ruta protegida, o bien registrar un segundo `APP_INITIALIZER`
que dependa de que `authService.accessToken()` no sea null. Se documenta como
pregunta abierta la estrategia exacta (ver §7).

### Routing

Se añaden las siguientes rutas al router existente:

```
/app/settings/homes          → HomesManagementPage (lista de hogares)
/app/settings/homes/:id/members  → HomeMembersComponent (miembros de un hogar)
```

Estas rutas se situan **dentro de** `/app` (protegidas por `authGuard`) pero
**fuera de** los tabs del `TabsComponent`, ya que son pantallas de configuracion
sin tab propio. La implementacion recomendada es anadir un hijo adicional al
componente `TabsComponent` que no aparezca en el `IonTabBar`:

```typescript
// tabs.routes.ts (extracto del cambio)
{
  path: 'settings',
  children: [
    {
      path: 'homes',
      loadComponent: () =>
        import('../../features/homes/homes-list/homes-list.component')
          .then(m => m.HomesManagementPage)
    },
    {
      path: 'homes/:id/members',
      loadComponent: () =>
        import('../../features/homes/home-members/home-members.component')
          .then(m => m.HomeMembersComponent)
    }
  ]
}
```

El acceso desde la UI se realiza mediante un boton de icono de configuracion en
el header (junto al `HomePickerComponent`) que navega a `/app/settings/homes`.

### HomePickerComponent — diseño detallado

Ubicacion: `src/app/shared/components/home-picker/home-picker.component.ts`
Importado en: `HeaderComponent` (`src/app/layout/header/header.component.ts`).

**Presentacion:**
- Un `IonChip` o `IonButton fill="clear"` con el nombre del hogar activo (o
  "Sin hogar" si `activeHome()` es null) y el icono `home-outline` a la
  izquierda. Aria-label: "Hogar activo: [nombre]. Pulsa para cambiar.".
- Al pulsar, presenta un `IonActionSheet` con:
  - Una entrada por cada hogar en `homes()`. El hogar activo lleva un icono
    de check (`checkmark-outline`) a la derecha.
  - Ultima opcion: "+ Nuevo hogar" (icono `add-outline`).
  - Boton de cancelar.
- Al seleccionar un hogar del action sheet: llama a `homeContextService.setActiveHome(id)`.
- Al seleccionar "+ Nuevo hogar": abre `CreateHomeModalComponent` via
  `ModalController.create(...)`.
- Si `homes()` esta vacio: el chip muestra "Sin hogar" y al pulsarlo abre
  directamente `CreateHomeModalComponent` sin pasar por el action sheet.

**Mockup textual — Header:**

```
┌─────────────────────────────────────────────────────┐
│  [IonToolbar color="primary" (terracota)]           │
│  ┌────────────────────┐              [⚙ settings]  │
│  │ 🏠 Mi Casa ▾       │                            │
│  └────────────────────┘                            │
│  (IonChip / IonButton con el nombre del hogar)      │
└─────────────────────────────────────────────────────┘
```

**Mockup textual — IonActionSheet al pulsar el chip:**

```
┌──────────────────────────────────────┐
│  Seleccionar hogar                   │
│  ─────────────────────────────────── │
│  🏠 Mi Casa              ✓           │  ← hogar activo
│  🏠 Apartamento Playa                │
│  ─────────────────────────────────── │
│  ＋ Nuevo hogar                       │
│  ─────────────────────────────────── │
│  Cancelar                            │
└──────────────────────────────────────┘
```

### CreateHomeModalComponent — diseño detallado

Ubicacion: `src/app/shared/components/create-home-modal/`.

- Presenta un `IonModal` con `IonHeader`, `IonContent`, `IonFooter`.
- Formulario reactivo con un unico campo: `name` (requerido, maxLength 50).
- `IonInput` con label "Nombre del hogar", `aria-label="Nombre del hogar"`,
  `autocomplete="off"`.
- Error inline si se envia vacio: "El nombre del hogar es obligatorio."
- Error inline si supera 50 chars: "Maximo 50 caracteres."
- Botones en el footer: "Cancelar" (dismiss sin guardar) y "Crear" (disabled si
  formulario invalido; spinner mientras la peticion esta en curso).
- Al exito: llama a `homeContextService.createHome$(name)`, cierra el modal y
  devuelve el hogar creado al componente que lo abrio mediante
  `ModalController.dismiss(home, 'created')`.
- Al error: `IonToast` con "No se pudo crear el hogar. Inténtalo de nuevo."
- Al abrirse, el foco recae automaticamente sobre el input de nombre.

**Mockup textual:**

```
┌──────────────────────────────────────┐
│  Nuevo hogar                  [✕]    │
│  ─────────────────────────────────── │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Nombre del hogar              │  │  ← IonInput required maxlength=50
│  └────────────────────────────────┘  │
│  [Error: El nombre es obligatorio]   │
│                                      │
│  ─────────────────────────────────── │
│  [Cancelar]             [Crear]      │  ← Crear disabled si form invalido
└──────────────────────────────────────┘
```

### HomesManagementPage — diseño detallado

Ubicacion: `src/app/features/homes/homes-list/homes-list.component.ts`
(reemplaza el stub actual, lineas 1-19).
Ruta: `/app/settings/homes`.

- `IonHeader` con boton back (`IonBackButton`) + titulo "Mis hogares" + boton
  `IonFab`-like o `IonButton` en el slot `end` con icono `add-outline` y
  aria-label "Crear nuevo hogar".
- Lista (`IonList`) de hogares del usuario. Cada item (`IonItem`) muestra:
  - Nombre del hogar.
  - Badge con el rol del usuario en ese hogar ("Admin" | "Miembro").
  - Boton `>` que navega a `/app/settings/homes/:id/members`.
  - Menu de opciones (tres puntos o deslizar): "Renombrar" (solo ADMIN) y
    "Eliminar" (solo ADMIN). "Eliminar" abre `IonAlert` de confirmacion.
- **Estado vacio:** si `homes()` es `[]`, muestra ilustracion SVG simple +
  texto "Aun no tienes ningun hogar" + boton "Crear tu primer hogar" que abre
  `CreateHomeModalComponent`.
- Al pulsar "Renombrar": un `IonAlert` con input que pre-rellena el nombre actual
  y un boton "Guardar" que llama a `homeContextService.renameHome$()`.

**Mockup textual — lista:**

```
┌──────────────────────────────────────┐
│  [←]  Mis hogares            [＋]    │
│  ─────────────────────────────────── │
│  🏠 Mi Casa                [Admin] > │
│  🏠 Apartamento Playa    [Miembro] > │
│  ─────────────────────────────────── │
└──────────────────────────────────────┘
```

**Mockup textual — estado vacio:**

```
┌──────────────────────────────────────┐
│  [←]  Mis hogares                    │
│                                      │
│         [ilustracion SVG]            │
│   Aun no tienes ningun hogar         │
│                                      │
│      [Crear tu primer hogar]         │
└──────────────────────────────────────┘
```

### HomeMembersComponent — diseño detallado

Ubicacion: `src/app/features/homes/home-members/`.
Ruta: `/app/settings/homes/:id/members`.

- Carga el hogar por id (`GET /homes/{id}`) al inicializar; muestra spinner
  mientras carga.
- `IonHeader` con boton back y titulo con el nombre del hogar + " — Miembros".
- Seccion "Miembros" (`IonList`):
  - Cada miembro: avatar con inicial del email, email, badge de rol ("Admin" |
    "Miembro"), boton expulsar (icono `person-remove-outline`) visible solo para
    el ADMIN y solo sobre miembros que no son el propio usuario. Aria-label del
    boton: "Expulsar a [email]".
  - El propio usuario no puede expulsarse a si mismo via este boton (para eso
    existe "Salir del hogar").
- Seccion "Invitar miembro" (visible solo para ADMIN):
  - `IonInput` de tipo email con label "Email del nuevo miembro" y boton "Invitar"
    a la derecha. Validacion: email con formato valido.
  - Al invitar con exito: el nuevo miembro aparece en la lista (actualizado el
    signal), el input se limpia.
  - Error 409 (ya miembro): `IonToast` "Este usuario ya es miembro del hogar."
  - Error 404 (usuario no encontrado): `IonToast` "No se encontro ningun usuario
    con ese email."
- Boton "Salir del hogar" al final (solo visible para MEMBER, no para el ADMIN
  unico). Abre `IonAlert` de confirmacion.

**Mockup textual:**

```
┌──────────────────────────────────────┐
│  [←]  Mi Casa — Miembros            │
│  ─────────────────────────────────── │
│  MIEMBROS                            │
│  ─────────────────────────────────── │
│  [R]  ruben@email.com    [Admin]     │
│  [A]  ana@email.com      [Miembro] [expulsar] │
│  ─────────────────────────────────── │
│  INVITAR MIEMBRO (solo ADMIN)        │
│  ┌──────────────────────┐ [Invitar]  │
│  │  Email del miembro   │            │
│  └──────────────────────┘            │
│  ─────────────────────────────────── │
│  [Salir del hogar]  (solo MEMBER)   │
└──────────────────────────────────────┘
```

### Reactividad — contrato para features 5-10

Todas las features que necesiten el hogar activo (rooms, documents, tasks,
expenses, dashboard) deben:

1. Inyectar `HomeContextService` via `inject(HomeContextService)`.
2. Leer `homeContextService.activeHome()` en una computed/effect Signal para
   obtener el `home_id` actual.
3. Cuando `activeHome()` cambie, recargar los datos del nuevo hogar.

Patron recomendado para un feature-slice:

```typescript
// Dentro del componente de lista (ej: RoomsListComponent)
private readonly homeContext = inject(HomeContextService);

// Computed que dispara la carga cuando cambia el hogar activo
private readonly currentHomeId = computed(() =>
  this.homeContext.activeHome()?.id ?? null
);

constructor() {
  effect(() => {
    const homeId = this.currentHomeId();
    if (homeId) {
      this.loadItems(homeId); // llama al servicio HTTP del feature
    }
  });
}
```

Los componentes de features 5-10 no deben almacenar el `homeId` en estado propio;
siempre lo leen del Signal. Esto garantiza que un cambio de hogar se propague sin
necesidad de navegacion extra.

### Comportamiento de UI por estado

| Estado | Que ve el usuario |
|--------|-------------------|
| Cargando hogares al arrancar | El picker muestra un `IonSpinner` mini mientras `loadHomes()` resuelve |
| Sin hogares (primer uso) | Picker muestra "Sin hogar"; HomesManagementPage muestra estado vacio con CTA |
| Con un solo hogar | Picker muestra el nombre; el action sheet sigue apareciendo con la opcion "+ Nuevo" |
| Con multiples hogares | Picker muestra el activo; action sheet lista todos con check en el activo |
| Creando hogar | Modal: boton "Crear" con spinner; input deshabilitado para evitar doble envio |
| Error al crear | `IonToast` con mensaje; el modal permanece abierto para reintentar |
| Renombrando | `IonAlert` con input; boton "Guardar" con estado de carga |
| Error de permisos (403) | `IonToast` "No tienes permiso para realizar esta accion." |
| Recurso no encontrado (404) | `IonToast` "El hogar no existe o fue eliminado." |

## 5. Criterios de aceptacion

- [ ] **CA-1 [RF-1]**: El usuario puede abrir el modal "Nuevo hogar", introducir
  un nombre valido y pulsar "Crear"; tras la respuesta exitosa del backend, el
  nuevo hogar aparece en la lista de `homeContextService.homes()` y
  `homeContextService.activeHome()` apunta a ese hogar.

- [ ] **CA-2 [RF-2]**: Al recargar la pagina con sesion activa y con un hogar
  previamente seleccionado, `HomeContextService.loadHomes()` restaura el hogar
  activo leyendo `activeHomeId` de `localStorage`; `activeHome()` contiene el
  hogar correcto sin intervencion del usuario.

- [ ] **CA-3 [RF-2]**: Si `activeHomeId` guardado en `localStorage` ya no existe
  en la lista devuelta por `GET /homes` (el hogar fue eliminado o el usuario fue
  expulsado), `activeHome()` se fija en el primer hogar de la lista, o en `null`
  si la lista esta vacia.

- [ ] **CA-4 [RF-3]**: El header muestra un chip/boton con el nombre del hogar
  activo. Si `activeHome()` es `null`, el chip muestra el texto "Sin hogar".
  El elemento tiene `aria-label="Hogar activo: [nombre]. Pulsa para cambiar."`.

- [ ] **CA-5 [RF-3]**: Al pulsar el chip del header, se presenta un
  `IonActionSheet` con la lista de hogares del usuario y la opcion "+ Nuevo
  hogar". El hogar activo esta visualmente marcado (icono de check).

- [ ] **CA-6 [RF-4]**: Al seleccionar un hogar diferente en el action sheet,
  `homeContextService.activeHome()` se actualiza inmediatamente, `localStorage`
  contiene el nuevo `activeHomeId`, y los componentes que consumen el signal
  (ej: DashboardComponent) reaccionan sin necesidad de navegacion manual.

- [ ] **CA-7 [RF-5]**: Un usuario ADMIN puede renombrar un hogar desde la pagina
  `/app/settings/homes` mediante un `IonAlert` con input; tras confirmar,
  `homes()` refleja el nuevo nombre y `activeHome()` se actualiza si era el
  hogar activo.

- [ ] **CA-8 [RF-6]**: Un usuario ADMIN puede eliminar un hogar previa
  confirmacion con `IonAlert`. Tras eliminar, el hogar desaparece de `homes()`;
  si era el activo, `activeHome()` pasa al primer hogar restante o a `null`.

- [ ] **CA-9 [RF-7]**: Un usuario ADMIN puede invitar a un nuevo miembro
  introduciendo su email en el campo de la pagina de miembros y pulsando
  "Invitar"; el nuevo miembro aparece en la lista de miembros del hogar.

- [ ] **CA-10 [RF-7]**: Si el email invitado ya es miembro (respuesta 409), se
  muestra un `IonToast` con el mensaje "Este usuario ya es miembro del hogar." y
  el input no se limpia para facilitar la correccion.

- [ ] **CA-11 [RF-8]**: Un usuario ADMIN puede expulsar a un miembro (que no sea
  el mismo) previa confirmacion con `IonAlert`; el miembro expulsado desaparece
  de la lista de miembros del hogar.

- [ ] **CA-12 [RF-8]**: El boton de expulsar no es visible para usuarios con rol
  MEMBER, ni aparece sobre el propio usuario en la lista (un ADMIN no puede
  expulsarse a si mismo mediante este boton).

- [ ] **CA-13 [RF-9]**: Un usuario MEMBER puede salir de un hogar pulsando "Salir
  del hogar" previa confirmacion con `IonAlert`; tras salir, el hogar desaparece
  de `homes()` y `activeHome()` se ajusta al primer hogar restante o a `null`.

- [ ] **CA-14 [RF-10]**: Si la API devuelve 403 en cualquier operacion de hogar o
  miembros, se muestra un `IonToast` con "No tienes permiso para realizar esta
  accion." y el estado local no se modifica.

- [ ] **CA-15 [RF-10]**: Si la API devuelve 404 (hogar no encontrado) al cargar
  miembros o al realizar una operacion, se muestra un `IonToast` con "El hogar
  no existe o fue eliminado." y la app navega de vuelta a `/app/settings/homes`.

- [ ] **CA-16 [RF-1, Primer uso]**: Si `homes()` es `[]` al cargar la app, la
  pagina `/app/settings/homes` y el header picker muestran el estado vacio con
  el CTA "Crear tu primer hogar"; al pulsarlo, se abre el modal `CreateHomeModal`
  correctamente.

- [ ] **CA-17 [RF-1, Validacion]**: El formulario del modal "Nuevo hogar" no
  permite enviar si el campo de nombre esta vacio o supera 50 caracteres; el
  boton "Crear" permanece deshabilitado y se muestra el error inline
  correspondiente.

- [ ] **CA-18 [RF-11, Accesibilidad]**: El chip del header tiene `aria-label`
  descriptivo. El `IonActionSheet` del picker tiene un titulo legible por
  lectores de pantalla. Al abrir el modal "Nuevo hogar", el foco recae
  automaticamente sobre el input del nombre.

- [ ] **CA-19 [RF-11, Accesibilidad]**: Los `IonAlert` de confirmacion (eliminar
  hogar, expulsar miembro, salir del hogar) tienen un titulo y descripcion
  claros. El foco se mueve al alert al abrirse y regresa al elemento disparador
  al cerrarse.

- [ ] **CA-20 [RF-11, Accesibilidad]**: Los botones de expulsar miembro tienen
  `aria-label="Expulsar a [email]"` (no solo un icono). La lista de miembros
  usa `role="list"` y cada item `role="listitem"` para lectores de pantalla.

- [ ] **CA-21 [Seguridad, RF-6]**: Las opciones de "Renombrar" y "Eliminar" solo
  se renderizan en la UI para usuarios con `role === 'ADMIN'` en ese hogar; un
  usuario MEMBER no ve estos controles aunque manipule el DOM (el backend rechaza
  la peticion con 403).

- [ ] **CA-22 [Seguridad, localStorage]**: `localStorage` solo contiene el UUID
  del hogar activo (`activeHomeId`). Ningun dato sensible del hogar ni del
  usuario (nombres de miembros, emails, tokens) se escribe en `localStorage`.

- [ ] **CA-23 [Integracion con features 5-10]**: Al cambiar el hogar activo en el
  picker, un componente consumidor (ej. `DashboardComponent` o `RoomsListComponent`)
  que lee `homeContextService.activeHome()` via effect detecta el cambio y
  ejecuta una nueva carga de datos sin que el usuario navegue; verificable
  con Angular DevTools observando el signal y la llamada HTTP resultante.

## 6. Plan de tests

| RF | Unit (`*.spec.ts`) | Verificacion en navegador |
|----|--------------------|--------------------------|
| RF-1 | `home-context.service.spec.ts`: mock `HttpClient`; verificar que `createHome$('Nombre')` llama a `POST /homes`, anade el hogar al signal `homes` y actualiza `activeHome` con el nuevo hogar | Navegar a `/app/settings/homes`, pulsar el FAB "+", rellenar nombre "Casa de prueba", pulsar "Crear"; verificar que el hogar aparece en la lista y el picker del header lo muestra |
| RF-2 | `home-context.service.spec.ts`: mock `GET /homes` con lista; mock `localStorage.getItem('activeHomeId')` con un id valido; verificar que `activeHome()` apunta al hogar correcto | Recargar la pagina con sesion activa; verificar en Angular DevTools que `activeHome` Signal contiene el hogar guardado |
| RF-2 (id no encontrado) | `home-context.service.spec.ts`: mock `activeHomeId` con id inexistente; verificar que `activeHome()` es `homes[0]` | Modificar manualmente `activeHomeId` en localStorage a un UUID invalido y recargar; verificar que el picker muestra el primer hogar |
| RF-3 | `home-picker.component.spec.ts`: renderizar con `homes = [h1, h2]`, `activeHome = h1`; verificar que el chip muestra h1.name; simular click; verificar que `ActionSheetController.create` es llamado con los botones correctos | Pulsar el chip del header; verificar que el action sheet muestra los nombres de los hogares y el check en el activo |
| RF-4 | `home-context.service.spec.ts`: llamar a `setActiveHome(h2.id)`; verificar que `activeHome()` es `h2` y que `localStorage.setItem` fue llamado con `h2.id` | Cambiar hogar en el action sheet; verificar en DevTools que el signal cambia y que `localStorage.activeHomeId` se actualiza |
| RF-5 | `homes-list.component.spec.ts`: mock `homeContextService.renameHome$()` que devuelve exito; verificar que el alert con input se muestra y que el metodo del servicio es llamado con el nuevo nombre | En la pagina de hogares, pulsar "Renombrar", cambiar el nombre y confirmar; verificar el nuevo nombre en la lista y en el picker |
| RF-6 | `homes-list.component.spec.ts`: mock `homeContextService.deleteHome$()` que devuelve exito; verificar que el `IonAlert` de confirmacion se presenta y que, tras confirmar, el hogar se elimina de la lista | Pulsar "Eliminar" en un hogar, confirmar el alert; verificar que desaparece de la lista y que el picker no lo muestra |
| RF-7 | `home-members.component.spec.ts`: mock `homeContextService.inviteMember$()` con exito; verificar que el nuevo miembro aparece en el signal; con error 409, verificar que `ToastController.create` es llamado con el mensaje correcto | En la pagina de miembros, introducir un email valido y pulsar "Invitar"; verificar que el nuevo miembro aparece en la lista |
| RF-8 | `home-members.component.spec.ts`: verificar que el boton de expulsar solo esta presente para ADMIN; verificar que al pulsar aparece el `IonAlert` y al confirmar se llama a `homeContextService.removeMember$()` | Como ADMIN, pulsar el boton de expulsar sobre un miembro, confirmar; verificar que el miembro desaparece de la lista |
| RF-9 | `home-members.component.spec.ts`: verificar que el boton "Salir del hogar" solo aparece para MEMBER; al pulsar y confirmar, verificar llamada a `leaveHome$()` | Como MEMBER, pulsar "Salir del hogar" y confirmar; verificar redireccion a la pagina de hogares |
| RF-10 | `home-context.service.spec.ts`: mock `deleteHome$()` que devuelve `throwError({ status: 403 })`; verificar que el estado local no cambia y que `ToastController.create` es llamado | Intentar eliminar un hogar como MEMBER desde DevTools de red (manipulacion directa del rol); verificar toast de error |
| RF-11 | `home-picker.component.spec.ts`: verificar `aria-label` en el chip; `create-home-modal.component.spec.ts`: verificar que el foco recae en el input al abrir | Usar Axe DevTools en la pagina de miembros y en el modal; score WCAG AA sin errores criticos |

## 7. Riesgos / preguntas abiertas

- [ ] **Inicializacion de `HomeContextService` al arrancar:** el patron mas seguro
  es llamar a `loadHomes()` dentro del `authGuard`, justo despues de verificar
  que el token es valido. La alternativa es un segundo `APP_INITIALIZER` que
  espere al token. El riesgo del `APP_INITIALIZER` es que si `loadHomes()` falla
  (backend caido), Angular puede bloquear el arranque. Se recomienda el patron
  del guard con manejo de error suave.
- [ ] **Conversion de naming convention (snake_case vs camelCase):** el backend
  devuelve `owner_id`, `created_at`, `joined_at` en snake_case. El spec actual
  mantiene snake_case en el modelo TypeScript para no necesitar transformacion.
  Si el equipo prefiere camelCase uniforme en el frontend, se añade un
  interceptor HTTP de transformacion global (o un pipe en el servicio). Debe
  decidirse antes de implementar para no crear deuda tecnica.
- [ ] **Comportamiento del `IonActionSheet` en iOS con muchos hogares:** si un
  usuario tiene mas de 8-10 hogares, el action sheet puede quedar muy largo en
  pantallas pequenas. Se puede cambiar a `IonModal` con lista scrollable si el
  equipo anticipa un numero elevado de hogares en uso real.
- [ ] **Eliminacion del unico ADMIN del hogar:** el backend rechaza `DELETE /homes/{id}/members/me`
  si el usuario es el unico ADMIN (devuelve 403 con mensaje especifico). La UI
  debe capturar este error y mostrar un mensaje claro: "Eres el unico administrador.
  Asigna otro administrador antes de salir." La gestion de cambio de rol (PATCH
  /members/{uid}) esta excluida del MVP, lo que crea esta inconsistencia. Se
  documenta para que el implementer decida si mostrar el boton de salir o
  deshabilitarlo con un tooltip.
- [ ] **Estado del picker durante la carga inicial de hogares:** si `loadHomes()`
  tarda, el picker puede parpadear de "Sin hogar" al nombre real. Evaluar si
  se debe mostrar un spinner en el chip o simplemente esperar antes de renderizar
  el header.
- [ ] **Tests de accesibilidad con IonActionSheet:** `IonActionSheet` de Ionic
  renderiza en un portal DOM separado; los tests de Jest con `TestBed` pueden
  necesitar la configuracion de `IonicModule` standalone o mocks especificos.
  Verificar con el equipo antes de implementar los tests.

## 8. Consideraciones de seguridad

### Control de acceso en la UI (CA-21)

Las acciones de ADMIN (renombrar, eliminar hogar, expulsar miembro, invitar
miembro) solo se renderizan en la UI si `member.role === 'ADMIN'` para el
usuario actual. Esto es una proteccion de UX, no de seguridad real: el backend
es la linea de defensa definitiva. Cualquier intento de llamar a endpoints ADMIN
sin el rol correcto recibira un 403, que la UI muestra como `IonToast`.

El implementer debe obtener el `user_id` del usuario actual desde
`AuthService` (via `GET /auth/me` o leyendo el JWT decodificado) para compararlo
con `member.user_id` en la lista y determinar el rol del usuario en cada hogar.

### Almacenamiento en localStorage (CA-22)

Solo se persiste el UUID del hogar activo (`activeHomeId`). No se guardan nombres
de hogares, emails de miembros ni ningun dato personal en `localStorage`. Esto
minimiza la exposicion en caso de XSS: el atacante obtendria el UUID del hogar
activo pero no credenciales ni datos sensibles.

### Validacion de entradas

- Nombre del hogar: validacion client-side con `Validators.required` y
  `Validators.maxLength(50)`. El backend impone sus propias restricciones de
  longitud; si discrepan, la respuesta 422 se muestra via `IonToast`.
- Email de invitacion: validacion client-side con `Validators.email`. El backend
  verifica que el email corresponde a un usuario registrado; si no, devuelve 404.

### No exposicion de informacion sensible en errores

Los mensajes de error mostrados al usuario son genericos ("No tienes permiso",
"El hogar no existe"). No se revelan detalles del error de backend ni
trazas de stack al usuario final. Los detalles se registran en `console.error`
en modo desarrollo pero se suprimen en produccion via `environment.production`.

### Rate limiting

Esta feature no implementa rate limiting en el frontend. El backend es
responsable de limitar las invitaciones por email para prevenir spam. Si el
backend devuelve 429 (Too Many Requests), la UI lo trata como cualquier otro
error 4xx y muestra un `IonToast` con "Demasiadas solicitudes. Inténtalo mas
tarde."
