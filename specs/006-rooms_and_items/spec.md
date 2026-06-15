# Spec — 006-rooms_and_items: Estancias e ítems (Inventario y Wishlist)

- **Feature id:** 6
- **Estado del spec:** spec_ready
- **Spec de proyecto:** [`../PROJECT.md`](../PROJECT.md)

---

## 1. Contexto y objetivo

La feature `rooms_and_items` es el **Pilar 2 — Proyectos por Estancias** del
MVP (PROJECT.md §3). Permite al usuario organizar el contenido de su hogar
habitación por habitación: qué ha comprado para cada estancia (Inventario) y qué
quiere comprar (Wishlist).

Depende directamente de la feature 4 (`homes_management`): el
`HomeContextService` ya está operativo y expone `activeHome: Signal<Home | null>`
con el hogar seleccionado. Esta feature lo consume sin duplicar la selección de
hogar ni almacenar el `homeId` en estado propio.

El tab "Estancias" (`/app/rooms`) ya existe como stub en el scaffold (feature 2).
Esta feature sustituye ese stub con la implementación real: lista de estancias y,
al entrar en una, las pestañas Inventario / Wishlist con sus ítems.

---

## 2. Alcance

### Entra

- `RoomsService`: servicio HTTP para CRUD de estancias e ítems.
- `room.model.ts` e `item.model.ts`: interfaces TypeScript de los tipos del
  backend.
- `RoomsListPage` (`/app/rooms`): lista de estancias del hogar activo con
  estado vacío y FAB para crear estancia.
- `RoomDetailPage` (`/app/rooms/:roomId`): detalle de una estancia con
  `IonSegment` para alternar entre Inventario y Wishlist.
- `ItemFormModal`: `IonModal` con formulario reactivo para dar de alta o editar
  un ítem (nombre, precio, enlace, notas).
- Borrado de estancia con confirmación `IonAlert`.
- Borrado de ítem con confirmación `IonAlert` o swipe-to-delete.
- Estado de carga (`IonSpinner`), estado vacío (SVG + CTA) y estado de error
  (`IonToast`) para todas las listas.
- Accesibilidad WCAG 2.1 AA: aria-labels en FAB y botones de icono, roles ARIA
  en listas, gestión de foco en modal y alert.
- Reactividad: al cambiar el hogar activo en el picker, la lista de estancias
  se recarga automáticamente sin navegación adicional.

### NO entra (explícito)

- Subida de imagen para ítems. El modelo backend acepta el campo `image_url`
  pero el endpoint de upload de imágenes no está en el contrato de la feature 6
  del backend. Queda fuera del MVP frontend.
- Edición del nombre de una estancia (PATCH /rooms/{id}). El endpoint existe
  pero la UI de edición de estancia queda fuera para simplificar el MVP.
  Documentado en preguntas abiertas (§7).
- Ordenación manual de estancias o ítems (drag & drop).
- Búsqueda o filtrado de ítems dentro de una pestaña.
- Paginación de ítems (el backend devuelve toda la lista; se asume un número
  manejable en el MVP).
- Icono personalizable de estancia desde la UI (el backend admite `icon` en
  POST pero la UI usará un icono por defecto `home-outline`; se puede ampliar
  en post-MVP).
- Compartir o exportar el inventario.
- Notificaciones push relacionadas con ítems de wishlist.

---

## 3. Requisitos funcionales

- **RF-1** — Al navegar a `/app/rooms`, la página carga la lista de estancias
  del hogar activo llamando a `GET /homes/{home_id}/rooms`. La lista se
  actualiza automáticamente cuando `homeContextService.activeHome()` cambia
  (efecto Angular Signal).

- **RF-2** — Si no hay estancias para el hogar activo, la página muestra un
  estado vacío con ilustración SVG, texto descriptivo y botón "Añadir estancia"
  que abre el modal de creación.

- **RF-3** — El usuario puede crear una nueva estancia pulsando el FAB (esquina
  inferior derecha). Se abre un `IonAlert` con un input de nombre. Tras
  confirmar, se llama a `POST /homes/{home_id}/rooms` con `{ name, icon: 'home-outline' }`
  y la nueva estancia aparece al principio de la lista.

- **RF-4** — El usuario puede eliminar una estancia deslizando el ítem
  (swipe-to-delete con `IonItemSliding`) o mediante botón de opciones. Antes de
  eliminar se muestra un `IonAlert` de confirmación. Tras confirmar, se llama a
  `DELETE /rooms/{room_id}` y la estancia desaparece de la lista.

- **RF-5** — Al pulsar una estancia, la app navega a `/app/rooms/:roomId` y
  muestra el `RoomDetailPage` con el nombre de la estancia en el header.

- **RF-6** — `RoomDetailPage` presenta dos segmentos mediante `IonSegment`:
  "Inventario" (ítems con `status === 'COMPRADO'`) y "Wishlist" (ítems con
  `status === 'WISHLIST'`). El segmento activo por defecto es "Inventario".

- **RF-7** — Al seleccionar un segmento, se carga la lista de ítems del segmento
  activo llamando a `GET /rooms/{room_id}/items?status=COMPRADO` o
  `?status=WISHLIST`. Las dos listas se cargan de forma independiente y se
  cachean en Signals locales para evitar llamadas repetidas al cambiar de
  segmento.

- **RF-8** — Si no hay ítems en el segmento activo, se muestra un estado vacío
  específico por pestaña con texto y botón CTA "Añadir ítem".

- **RF-9** — El usuario puede crear un nuevo ítem desde cualquier pestaña
  pulsando el FAB de la `RoomDetailPage`. El ítem se crea con el `status`
  correspondiente al segmento activo (`COMPRADO` si está en Inventario,
  `WISHLIST` si está en Wishlist). Se abre `ItemFormModal` con campos: nombre
  (obligatorio), precio (opcional, €), enlace (opcional, URL válida), notas
  (opcional, texto libre).

- **RF-10** — El usuario puede editar un ítem existente pulsando sobre él o
  mediante un botón de edición. Se abre `ItemFormModal` pre-relleno con los
  datos actuales del ítem. Tras confirmar, se llama a `PATCH /items/{item_id}`.

- **RF-11** — El usuario puede eliminar un ítem deslizando el elemento (swipe-
  to-delete) o mediante el botón de eliminación en `ItemFormModal`. Antes de
  eliminar se muestra un `IonAlert` de confirmación. Tras confirmar, se llama
  a `DELETE /items/{item_id}` y el ítem desaparece de la lista.

- **RF-12** — Si cualquier llamada HTTP devuelve error (4xx, 5xx), se muestra
  un `IonToast` con un mensaje genérico y la operación no modifica el estado
  local. Errores específicos:
  - 401: redirigir a `/auth/login` (ya gestionado por el interceptor JWT de
    la feature 3).
  - 403: "No tienes permiso para realizar esta acción."
  - 403 en carga inicial de `RoomDetailPage`: Si `GET /rooms/{room_id}/items`
    devuelve 403 durante la carga inicial de `RoomDetailPage` (p. ej., si el
    usuario navegó manualmente a una URL de una estancia ajena), la página
    muestra un `IonToast` con el mensaje "No tienes acceso a esta estancia." y
    navega automáticamente a `/app/rooms`.
  - 404: "El elemento no existe o fue eliminado."
  - 5xx: "Se produjo un error. Inténtalo de nuevo."

- **RF-13** — La feature cumple WCAG 2.1 AA: el FAB tiene `aria-label`
  descriptivo, los botones de acción de icono tienen `aria-label`, las listas
  de estancias e ítems usan `role="list"` / `role="listitem"`, el modal gestiona
  el foco al abrirse y cerrarse, los `IonAlert` de confirmación tienen título y
  descripción accesibles.

---

## 4. Diseño propuesto

### Paquete / capa

`app` — todo el código reside bajo `frontend/src/app/`.

### Archivos a crear o modificar

| Archivo | Accion | Notas |
|---------|--------|-------|
| `src/app/features/rooms/models/room.model.ts` | Crear | Interfaces `Room`, `CreateRoomRequest` |
| `src/app/features/rooms/models/item.model.ts` | Crear | Interfaces `Item`, `CreateItemRequest`, `UpdateItemRequest`, `ItemStatus` |
| `src/app/features/rooms/services/rooms.service.ts` | Crear | CRUD completo de estancias e ítems |
| `src/app/features/rooms/services/rooms.service.spec.ts` | Crear | Tests unitarios del servicio |
| `src/app/features/rooms/rooms-list/rooms-list.component.ts` | Reemplazar stub | `RoomsListPage`: lista de estancias del hogar activo |
| `src/app/features/rooms/rooms-list/rooms-list.component.html` | Crear | Template con lista, FAB y estado vacío |
| `src/app/features/rooms/rooms-list/rooms-list.component.scss` | Crear | Estilos locales |
| `src/app/features/rooms/rooms-list/rooms-list.component.spec.ts` | Crear | Tests del componente |
| `src/app/features/rooms/room-detail/room-detail.component.ts` | Crear | `RoomDetailPage`: detalle con IonSegment |
| `src/app/features/rooms/room-detail/room-detail.component.html` | Crear | Template con segmentos e ítems |
| `src/app/features/rooms/room-detail/room-detail.component.scss` | Crear | Estilos locales |
| `src/app/features/rooms/room-detail/room-detail.component.spec.ts` | Crear | Tests del componente |
| `src/app/features/rooms/item-form-modal/item-form-modal.component.ts` | Crear | Modal formulario ítem (alta y edición) |
| `src/app/features/rooms/item-form-modal/item-form-modal.component.html` | Crear | Template del formulario |
| `src/app/features/rooms/item-form-modal/item-form-modal.component.scss` | Crear | Estilos locales |
| `src/app/features/rooms/item-form-modal/item-form-modal.component.spec.ts` | Crear | Tests del modal y formulario |
| `src/app/features/rooms/rooms.routes.ts` | Crear (o reemplazar stub) | Rutas `/app/rooms` y `/app/rooms/:roomId` |
| `src/app/layout/tabs/tabs.routes.ts` | Modificar | Apuntar el tab "Estancias" a `rooms.routes.ts` |

### Contrato de API

Todas las peticiones llevan `Authorization: Bearer <token>` inyectado por
`JwtInterceptor` (`src/app/core/interceptors/jwt.interceptor.ts`).

| Endpoint | Metodo | Body | Respuesta exitosa | Errores relevantes |
|----------|--------|------|-------------------|--------------------|
| `/homes/{home_id}/rooms` | GET | — | 200 `Room[]` | 401, 403, 404 |
| `/homes/{home_id}/rooms` | POST | `{ name, icon? }` | 201 `Room` | 401, 403, 422 |
| `/rooms/{room_id}` | PATCH | `{ name?, icon? }` | 200 `Room` | 401, 403, 404 |
| `/rooms/{room_id}` | DELETE | — | 204 | 401, 403, 404 |
| `/rooms/{room_id}/items` | GET | query `status=COMPRADO\|WISHLIST` | 200 `Item[]` | 401, 403, 404 |
| `/rooms/{room_id}/items` | POST | `{ name, status, price?, purchase_url?, notes? }` | 201 `Item` | 401, 403, 422 |
| `/items/{item_id}` | PATCH | `{ name?, status?, price?, purchase_url?, notes? }` | 200 `Item` | 401, 403, 404 |
| `/items/{item_id}` | DELETE | — | 204 | 401, 403, 404 |

### Modelos / tipos

**`src/app/features/rooms/models/room.model.ts`**

```typescript
export interface Room {
  id: string;          // UUID
  home_id: string;
  name: string;
  icon: string | null; // nombre de icono Ionic (p.ej. 'home-outline')
  created_at: string;  // ISO 8601
}

export interface CreateRoomRequest {
  name: string;
  icon?: string;
}

export interface UpdateRoomRequest {
  name?: string;
  icon?: string;
}
```

**`src/app/features/rooms/models/item.model.ts`**

```typescript
export type ItemStatus = 'COMPRADO' | 'WISHLIST';

export interface Item {
  id: string;                 // UUID
  room_id: string;
  name: string;
  status: ItemStatus;
  price: number | null;       // en euros
  purchase_url: string | null;
  notes: string | null;
  created_at: string;         // ISO 8601
}

export interface CreateItemRequest {
  name: string;
  status: ItemStatus;
  price?: number | null;
  purchase_url?: string | null;
  notes?: string | null;
}

export interface UpdateItemRequest {
  name?: string;
  status?: ItemStatus;
  price?: number | null;
  purchase_url?: string | null;
  notes?: string | null;
}
```

### Contrato de `RoomsService`

Ubicación: `src/app/features/rooms/services/rooms.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class RoomsService {
  // Carga la lista de estancias del hogar activo.
  // Emite Room[] y completa. Errores HTTP propagados al llamante.
  loadRooms$(homeId: string): Observable<Room[]>;

  // Crea una nueva estancia. Emite la Room creada y completa.
  createRoom$(homeId: string, req: CreateRoomRequest): Observable<Room>;

  // Actualiza el nombre o icono de una estancia. Emite la Room actualizada.
  updateRoom$(roomId: string, req: UpdateRoomRequest): Observable<Room>;

  // Elimina una estancia. Emite void cuando el backend devuelve 204.
  deleteRoom$(roomId: string): Observable<void>;

  // Carga los ítems de una estancia filtrados por status.
  loadItems$(roomId: string, status: ItemStatus): Observable<Item[]>;

  // Crea un nuevo ítem. Emite el Item creado y completa.
  createItem$(roomId: string, req: CreateItemRequest): Observable<Item>;

  // Actualiza los campos de un ítem. Emite el Item actualizado.
  updateItem$(itemId: string, req: UpdateItemRequest): Observable<Item>;

  // Elimina un ítem. Emite void cuando el backend devuelve 204.
  deleteItem$(itemId: string): Observable<void>;
}
```

Todos los métodos usan `HttpClient` inyectado y devuelven Observables fríos
(sin suscripción interna). El componente gestiona la suscripción y actualiza los
Signals locales. No se mantiene estado global en el servicio: cada componente
gestiona su propio Signal de datos.

### Routing

Estructura de rutas a implementar en `src/app/features/rooms/rooms.routes.ts`:

```typescript
// rooms.routes.ts
export const ROOMS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./rooms-list/rooms-list.component')
        .then(m => m.RoomsListPage),
  },
  {
    path: ':roomId',
    loadComponent: () =>
      import('./room-detail/room-detail.component')
        .then(m => m.RoomDetailPage),
  },
];
```

En `tabs.routes.ts`, el tab "Estancias" apunta a:

```typescript
{
  path: 'rooms',
  loadChildren: () =>
    import('../../features/rooms/rooms.routes')
      .then(m => m.ROOMS_ROUTES),
}
```

Esto produce las URLs:
- `/app/rooms` → `RoomsListPage`
- `/app/rooms/:roomId` → `RoomDetailPage`

### Decision: IonSegment vs rutas anidadas para las pestañas Inventario/Wishlist

**Decision: `IonSegment`** (no rutas anidadas).

Justificacion:
- Las dos pestañas (Inventario / Wishlist) pertenecen a la misma página
  `RoomDetailPage` y comparten el mismo contexto (`roomId`, nombre de la
  estancia). Mantenerlas en un único componente evita overhead de routing y
  simplifica la gestión del estado (dos Signals locales `inventoryItems` y
  `wishlistItems`).
- Con rutas anidadas (`/app/rooms/:roomId/inventory` y
  `/app/rooms/:roomId/wishlist`) se necesitaría un componente shell extra y
  una URL adicional en el historial del navegador, lo que complica el botón
  "back" en móvil.
- `IonSegment` renderiza ambas listas en el DOM y usa `[hidden]` para ocultar
  la no activa, lo que permite pre-cargar ambas listas en paralelo en la
  inicialización de `RoomDetailPage` sin bloquear la interacción.
- El trade-off: no se puede compartir la URL de una pestaña concreta. Aceptable
  en el MVP dado que la feature no requiere deep-links a nivel de pestaña.

### RoomsListPage — diseño detallado

Ubicación: `src/app/features/rooms/rooms-list/rooms-list.component.ts`

**Reactividad (patron acordado):**

```typescript
@Component({ standalone: true, ... })
export class RoomsListPage {
  private readonly homeContext = inject(HomeContextService);
  private readonly roomsService = inject(RoomsService);

  private readonly currentHomeId = computed(() =>
    this.homeContext.activeHome()?.id ?? null
  );

  readonly rooms = signal<Room[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      const homeId = this.currentHomeId();
      if (homeId) this.loadRooms(homeId);
      else {
        this.rooms.set([]);
        this.loading.set(false);
      }
    });
  }

  private loadRooms(homeId: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.roomsService.loadRooms$(homeId).subscribe({
      next: (rooms) => { this.rooms.set(rooms); this.loading.set(false); },
      error: (err) => { this.handleError(err); this.loading.set(false); },
    });
  }
  // ...
}
```

**Estructura de template:**

```
IonHeader
  IonToolbar [color="primary"]
    IonTitle — "Estancias"
IonContent
  @if (loading()) { IonSpinner }
  @else if (error()) { [bloque de error] }
  @else if (rooms().length === 0) { [estado vacío] }
  @else {
    IonList [role="list"]
      @for (room of rooms(); track room.id) {
        IonItemSliding
          IonItem [button] [routerLink]="['/app/rooms', room.id]" [role="listitem"]
            IonIcon [name]="room.icon ?? 'home-outline'" [slot]="start"
            IonLabel — room.name
            IonIcon name="chevron-forward-outline" [slot]="end"
          IonItemOptions [side]="end"
            IonItemOption [color]="danger" (click)="onDeleteRoom(room)"
              IonIcon name="trash-outline" [aria-label]="'Eliminar ' + room.name"
      }
  }
IonFab [vertical]="bottom" [horizontal]="end" [slot]="fixed"
  IonFabButton [color]="primary" (click)="onAddRoom()"
    aria-label="Añadir estancia"
    IonIcon name="add-outline"
```

**Mockup textual — con datos:**

```
┌─────────────────────────────────────────────────────┐
│  [IonToolbar terracota]                             │
│               Estancias                             │
├─────────────────────────────────────────────────────┤
│                                                     │
│  🏠  Salón                              >           │
│  ────────────────────────────────────────           │
│  🍳  Cocina                             >           │
│  ────────────────────────────────────────           │
│  🛏  Dormitorio principal               >           │
│  ────────────────────────────────────────           │
│  🚿  Baño                               >           │
│                                                     │
│                                        [＋ FAB]     │
└─────────────────────────────────────────────────────┘
```

**Mockup textual — estado vacío:**

```
┌─────────────────────────────────────────────────────┐
│  [IonToolbar terracota]                             │
│               Estancias                             │
├─────────────────────────────────────────────────────┤
│                                                     │
│            [ilustración SVG casa]                   │
│                                                     │
│       Aún no tienes estancias en este hogar         │
│   Añade tu primera estancia para organizar          │
│              tu inventario                          │
│                                                     │
│           [ Añadir estancia ]                       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Flujo de creación de estancia:**

El FAB abre un `IonAlert` nativo con un campo de texto:

```typescript
const alert = await this.alertController.create({
  header: 'Nueva estancia',
  inputs: [{ name: 'name', type: 'text', placeholder: 'Nombre de la estancia' }],
  buttons: [
    { text: 'Cancelar', role: 'cancel' },
    {
      text: 'Crear',
      handler: (data) => {
        if (!data.name?.trim()) return false; // evita cerrar con nombre vacio
        this.createRoom(data.name.trim());
      },
    },
  ],
});
await alert.present();
```

Para prevenir doble envío, el componente mantiene un `isCreatingRoom = signal(false)`.
El handler del botón "Crear" del `IonAlert` verifica `isCreatingRoom()` antes de
llamar al servicio; si ya está en `true`, retorna sin hacer nada. Al iniciar la
llamada HTTP, `isCreatingRoom.set(true)`; al completar (éxito o error),
`isCreatingRoom.set(false)`. El FAB de creación de estancia tiene
`[disabled]="isCreatingRoom()"` para reforzar esta protección visualmente.

Tras la creación, la nueva estancia se añade al principio de `rooms()`:
`this.rooms.update(prev => [newRoom, ...prev])`.

### RoomDetailPage — diseño detallado

Ubicación: `src/app/features/rooms/room-detail/room-detail.component.ts`

**Inicialización:**

```typescript
@Component({ standalone: true, ... })
export class RoomDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly roomsService = inject(RoomsService);

  readonly roomId = signal<string | null>(null);
  readonly roomName = signal<string>('Estancia');
  readonly activeSegment = signal<ItemStatus>('COMPRADO');

  readonly inventoryItems = signal<Item[]>([]);
  readonly wishlistItems = signal<Item[]>([]);
  readonly loadingInventory = signal(false);
  readonly loadingWishlist = signal(false);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('roomId');
    this.roomId.set(id);
    if (id) {
      this.loadItems(id, 'COMPRADO');
      this.loadItems(id, 'WISHLIST');
    }
    // Nombre de la estancia: leer de navigation extras o llamada a GET /rooms/{id}
    // (ver preguntas abiertas §7)
  }
  // ...
}
```

**Estructura de template:**

```
IonHeader
  IonToolbar [color]="primary"
    IonButtons [slot]="start"
      IonBackButton [defaultHref]="'/app/rooms'"
    IonTitle — roomName()

IonContent
  IonSegment [value]="activeSegment()" (ionChange)="onSegmentChange($event)"
    IonSegmentButton [value]="'COMPRADO'"
      IonLabel — "Inventario"
    IonSegmentButton [value]="'WISHLIST'"
      IonLabel — "Wishlist"

  <!-- Panel Inventario -->
  [hidden]="activeSegment() !== 'COMPRADO'"
  div.segment-panel
    @if (loadingInventory()) { IonSpinner }
    @else if (inventoryItems().length === 0) { [estado vacío Inventario] }
    @else {
      IonList [role]="list"
        @for (item of inventoryItems(); track item.id) {
          IonItemSliding
            IonItem (click)="onEditItem(item)" [role]="listitem"
              IonLabel
                h3 — item.name
                p — precio formateado + notas preview
              IonNote [slot]="end" — item.price | currency:'EUR'
            IonItemOptions [side]="end"
              IonItemOption [color]="danger" (click)="onDeleteItem(item)"
                IonIcon name="trash-outline" [aria-label]="'Eliminar ' + item.name"
        }
    }

  <!-- Panel Wishlist -->
  [hidden]="activeSegment() !== 'WISHLIST'"
  div.segment-panel
    (estructura identica al panel Inventario)

IonFab [vertical]="bottom" [horizontal]="end" [slot]="fixed"
  IonFabButton [color]="primary" (click)="onAddItem()"
    [aria-label]="'Añadir ítem a ' + (activeSegment() === 'COMPRADO' ? 'Inventario' : 'Wishlist')"
    IonIcon name="add-outline"
```

**Mockup textual — con datos (segmento Inventario activo):**

```
┌─────────────────────────────────────────────────────┐
│  [←]    Salón                                       │
├─────────────────────────────────────────────────────┤
│  ┌──────────────────┬──────────────────────┐        │
│  │   Inventario     │      Wishlist        │        │
│  └══════════════════┴──────────────────────┘        │
│  (segmento activo subrayado en terracota)           │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Sofá esquinero                       € 1.200,00    │
│  Comprado en El Corte Inglés                        │
│  ──────────────────────────────────────             │
│  Mesa de centro                          € 350,00   │
│  Sin notas                                          │
│  ──────────────────────────────────────             │
│  Lámpara de pie                          € 89,99    │
│  Ver en link externo                                │
│                                                     │
│                                        [＋ FAB]     │
└─────────────────────────────────────────────────────┘
```

**Mockup textual — estado vacío (segmento Wishlist activo):**

```
┌─────────────────────────────────────────────────────┐
│  [←]    Cocina                                      │
├─────────────────────────────────────────────────────┤
│  ┌──────────────────┬══════════════════════┐        │
│  │   Inventario     ║      Wishlist        ║        │
│  └──────────────────╝══════════════════════╝        │
├─────────────────────────────────────────────────────┤
│                                                     │
│         [ilustración SVG lista deseos]              │
│                                                     │
│       Tu wishlist para Cocina está vacía            │
│   Añade los artículos que quieres comprar           │
│                                                     │
│             [ Añadir ítem ]                         │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### ItemFormModal — diseño detallado

Ubicación: `src/app/features/rooms/item-form-modal/item-form-modal.component.ts`

Se abre mediante `ModalController.create(...)` tanto desde el FAB (alta) como
desde el toque en un ítem existente (edición).

**Entradas del componente (pasadas via `componentProps`):**

```typescript
@Input() roomId!: string;
@Input() status!: ItemStatus;  // pre-seleccionado según el segmento activo
@Input() item?: Item;          // si se pasa, modo edición; si no, modo alta
```

**Formulario reactivo:**

```typescript
this.form = this.fb.group({
  name:         ['', [Validators.required, Validators.maxLength(100)]],
  price:        [null, [Validators.min(0), Validators.max(9999999.99)]],
  purchase_url: [null, [Validators.pattern(URL_PATTERN)]],
  notes:        [null, [Validators.maxLength(500)]],
});

// URL_PATTERN: /^https?:\/\/.+/ — acepta http y https, rechaza cadenas sin esquema
const URL_PATTERN = /^https?:\/\/.+/;
```

En modo edición, el formulario se inicializa con los valores del ítem:
`this.form.patchValue({ name: item.name, price: item.price, ... })`.

**Estructura de template:**

```
IonHeader
  IonToolbar [color]="primary"
    IonButtons [slot]="start"
      IonButton (click)="dismiss()" fill="clear" [color]="light"
        aria-label="Cerrar formulario"
        IonIcon name="close-outline"
    IonTitle — "Nuevo ítem" | "Editar ítem"
    IonButtons [slot]="end"
      IonButton (click)="onSubmit()" [disabled]="form.invalid || saving()"
        aria-label="Guardar ítem"
        @if (saving()) { IonSpinner } @else { "Guardar" }

IonContent
  form [formGroup]="form"
    IonList lines="none"

      IonItem
        IonInput formControlName="name"
                 label="Nombre del ítem *"
                 labelPlacement="floating"
                 autocomplete="off"
                 [aria-label]="'Nombre del ítem'"
                 [attr.aria-describedby]="'name-error'"
        @if (nameInvalid) {
          p#name-error.error-text [role]="alert" — error mensaje
        }

      IonItem
        IonInput formControlName="price"
                 type="number"
                 label="Precio (€)"
                 labelPlacement="floating"
                 inputmode="decimal"
                 placeholder="0,00"
                 [aria-label]="'Precio en euros'"

      IonItem
        IonInput formControlName="purchase_url"
                 type="url"
                 label="Enlace de compra"
                 labelPlacement="floating"
                 placeholder="https://..."
                 [aria-label]="'Enlace de compra'"
                 [attr.aria-describedby]="'url-error'"
        @if (urlInvalid) {
          p#url-error.error-text [role]="alert" — "Introduce una URL válida (https://...)"
        }

      IonItem
        IonTextarea formControlName="notes"
                    label="Notas"
                    labelPlacement="floating"
                    rows="3"
                    [aria-label]="'Notas adicionales'"

  <!-- Solo en modo edición -->
  @if (item) {
    IonButton expand="block" [color]="danger" fill="outline"
              (click)="onDelete()"
      IonIcon name="trash-outline" [slot]="start"
      "Eliminar ítem"
  }
```

**Mockup textual — modo alta:**

```
┌──────────────────────────────────────┐
│  [✕]   Nuevo ítem          [Guardar] │
│  ─────────────────────────────────── │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Nombre del ítem *             │  │  ← IonInput required
│  └────────────────────────────────┘  │
│  [Error: El nombre es obligatorio]   │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Precio (€)                    │  │  ← IonInput type="number"
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Enlace de compra              │  │  ← IonInput type="url"
│  └────────────────────────────────┘  │
│  [Error: Introduce una URL válida]   │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Notas                         │  │  ← IonTextarea rows="3"
│  │                                │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

**Mockup textual — modo edición:**

```
┌──────────────────────────────────────┐
│  [✕]   Editar ítem         [Guardar] │
│  ─────────────────────────────────── │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Sofá esquinero                │  │  ← pre-rellenado
│  └────────────────────────────────┘  │
│  ┌────────────────────────────────┐  │
│  │  1200                          │  │
│  └────────────────────────────────┘  │
│  ┌────────────────────────────────┐  │
│  │  https://elcorteingles.es/...  │  │
│  └────────────────────────────────┘  │
│  ┌────────────────────────────────┐  │
│  │  Comprado en oferta de verano  │  │
│  └────────────────────────────────┘  │
│                                      │
│  ─────────────────────────────────── │
│  [🗑  Eliminar ítem]                  │  ← outline rojo, solo en edición
└──────────────────────────────────────┘
```

**Flujo de guardado:**

- En modo alta: llama a `roomsService.createItem$(roomId, { name, status, price, purchase_url, notes })`.
- En modo edición: llama a `roomsService.updateItem$(item.id, { name, price, purchase_url, notes })`.
- En ambos casos: `saving.set(true)`, botón "Guardar" muestra `IonSpinner` y queda deshabilitado.
- Al éxito: `ModalController.dismiss({ item: result, action: 'saved' })`.
- Al error: `IonToast` con mensaje genérico; el modal permanece abierto.
- Al eliminar: `IonAlert` de confirmación → `roomsService.deleteItem$(item.id)` → `ModalController.dismiss({ item, action: 'deleted' })`.

**Respuesta del modal en `RoomDetailPage`:**

```typescript
const modal = await this.modalController.create({
  component: ItemFormModalComponent,
  componentProps: { roomId: this.roomId(), status: this.activeSegment(), item: editItem },
});
await modal.present();
const { data } = await modal.onDidDismiss<{ item: Item; action: 'saved' | 'deleted' }>();
if (data?.action === 'saved') {
  // Actualizar el Signal correspondiente (inventoryItems o wishlistItems)
}
if (data?.action === 'deleted') {
  // Eliminar del Signal correspondiente
}
```

### Comportamiento de UI por estado

| Estado | RoomsListPage | RoomDetailPage | ItemFormModal |
|--------|---------------|----------------|---------------|
| Sin hogar activo | Lista vacía sin FAB; texto "Selecciona un hogar" | No aplica (solo se llega con roomId válido) | No aplica |
| Cargando estancias | `IonSpinner` centrado; FAB visible | — | — |
| Sin estancias | SVG + texto + botón "Añadir estancia" | — | — |
| Con estancias | `IonList` con cards de estancia + FAB | — | — |
| Error al cargar estancias | `IonToast` "Se produjo un error"; lista vacía; FAB visible para reintentar | — | — |
| Cargando ítems (inventario/wishlist) | — | `IonSpinner` dentro del panel activo; ambos paneles cargan en paralelo al entrar | — |
| Sin ítems en pestaña | — | SVG específico + texto + botón "Añadir ítem" | — |
| Con ítems en pestaña | — | `IonList` con ítems; swipe-to-delete disponible | — |
| Error al cargar ítems | — | `IonToast` con error; lista vacía en el panel afectado | — |
| Guardando ítem | — | — | Spinner en botón "Guardar"; todos los inputs deshabilitados |
| Error al guardar | — | — | `IonToast`; modal permanece abierto |
| Eliminando ítem | — | `IonAlert` de confirmación visible | `IonAlert` de confirmación desde el botón del modal |
| Creando estancia (POST en vuelo) | FAB deshabilitado (`[disabled]="isCreatingRoom()"`); spinner visible; el alert ya fue cerrado antes del POST | — | — |
| Eliminando estancia | `IonAlert` de confirmación visible | — | — |
| Error 403 | `IonToast` "No tienes permiso…" | `IonToast` "No tienes permiso…" | `IonToast` "No tienes permiso…" |
| Error 403 al cargar ítems de una estancia (RoomDetailPage) | — | `IonToast` "No tienes acceso a esta estancia." + navegación automática a `/app/rooms` | — |
| Error 404 | `IonToast` "El elemento no existe…" | `IonToast` "El elemento no existe o fue eliminado." + navega a `/app/rooms` | `IonToast` "El elemento no existe…" |

---

## 5. Criterios de aceptación

- [ ] **CA-1 [RF-1]**: Al navegar a `/app/rooms` con un hogar activo, la app
  llama a `GET /homes/{home_id}/rooms` y muestra la lista de estancias devuelta
  por el backend. Las estancias aparecen en el mismo orden que devuelve la API.

- [ ] **CA-2 [RF-1, Reactividad]**: Al cambiar el hogar activo en el picker del
  header, `RoomsListPage` descarta las estancias del hogar anterior y recarga
  inmediatamente con `GET /homes/{nuevo_home_id}/rooms`, sin que el usuario
  navegue ni recargue la página. Verificable con Angular DevTools observando el
  Signal `currentHomeId` y la llamada HTTP resultante.

- [ ] **CA-3 [RF-2]**: Si `GET /homes/{home_id}/rooms` devuelve `[]`, la página
  muestra el estado vacío con ilustración SVG, texto descriptivo y botón "Añadir
  estancia". El FAB en la esquina inferior derecha también está visible.

- [ ] **CA-4 [RF-3]**: Al pulsar el FAB en `RoomsListPage`, se abre un
  `IonAlert` con un input de texto. Al introducir un nombre válido y pulsar
  "Crear", se llama a `POST /homes/{home_id}/rooms` con `{ name, icon: 'home-outline' }`.
  Tras la respuesta 201, la nueva estancia aparece al principio de la lista sin
  recargar la página completa.

- [ ] **CA-5 [RF-3, Validación]**: El `IonAlert` de creación de estancia no
  cierra ni llama al backend si el campo de nombre está vacío o contiene solo
  espacios; el handler devuelve `false` para mantener el alert abierto.

- [ ] **CA-6 [RF-4]**: Al deslizar una estancia hacia la izquierda aparece el
  botón de eliminar. Al pulsarlo se presenta un `IonAlert` con título
  "Eliminar estancia" y el nombre de la estancia en la descripción. Al confirmar,
  se llama a `DELETE /rooms/{room_id}` y la estancia desaparece de la lista.

- [ ] **CA-7 [RF-5]**: Al pulsar una estancia en la lista, la app navega a
  `/app/rooms/:roomId`. El header de `RoomDetailPage` muestra el nombre de la
  estancia y el botón de retroceso navega a `/app/rooms`.

- [ ] **CA-8 [RF-6]**: `RoomDetailPage` muestra un `IonSegment` con dos
  botones: "Inventario" y "Wishlist". El segmento activo por defecto al entrar
  en la página es "Inventario".

- [ ] **CA-9 [RF-7]**: Al entrar en `RoomDetailPage`, se llaman en paralelo
  `GET /rooms/{room_id}/items?status=COMPRADO` y
  `GET /rooms/{room_id}/items?status=WISHLIST`. Cada lista se almacena en su
  propio Signal (`inventoryItems`, `wishlistItems`). Cambiar de segmento no
  dispara nuevas llamadas HTTP si los datos ya están cargados.

- [ ] **CA-10 [RF-8]**: Si `GET /rooms/{room_id}/items?status=COMPRADO` devuelve
  `[]`, el panel "Inventario" muestra el estado vacío con texto "Tu inventario
  para [nombre estancia] está vacío" y botón "Añadir ítem". Lo mismo aplica para
  el panel "Wishlist" de forma independiente.

- [ ] **CA-11 [RF-9, Alta]**: Al pulsar el FAB en `RoomDetailPage` con el
  segmento "Inventario" activo, se abre `ItemFormModal` con `status='COMPRADO'`
  pre-seleccionado. Al guardar, el ítem creado aparece en la lista de Inventario
  sin recargar la página.

- [ ] **CA-12 [RF-9, Alta]**: Al pulsar el FAB con el segmento "Wishlist" activo,
  se abre `ItemFormModal` con `status='WISHLIST'`. Al guardar, el ítem creado
  aparece en la lista de Wishlist.

- [ ] **CA-13 [RF-9, Validación formulario]**: El formulario de `ItemFormModal`
  no permite guardar si el campo "Nombre del ítem" está vacío; el botón "Guardar"
  permanece deshabilitado y se muestra el error inline "El nombre es obligatorio."
  Si el campo "Enlace de compra" tiene un valor que no comienza por `http://` o
  `https://`, se muestra "Introduce una URL válida (https://...)". El botón
  "Guardar" también se deshabilita en este caso.

- [ ] **CA-14 [RF-10, Edición]**: Al pulsar sobre un ítem existente en cualquier
  pestaña, se abre `ItemFormModal` en modo edición con los campos pre-rellenados:
  nombre, precio, enlace y notas. Al guardar, se llama a `PATCH /items/{item_id}`
  y el ítem actualizado se refleja en la lista sin recargar.

- [ ] **CA-15 [RF-11, Eliminación desde modal]**: En `ItemFormModal` en modo
  edición, al pulsar "Eliminar ítem" se muestra un `IonAlert` con título
  "Eliminar ítem" y el nombre del ítem en la descripción. Al confirmar, se llama
  a `DELETE /items/{item_id}` y el ítem desaparece de la lista correspondiente.
  El modal se cierra automáticamente.

- [ ] **CA-16 [RF-11, Swipe]**: Al deslizar un ítem de la lista hacia la
  izquierda, aparece el botón de eliminar rojo. Al pulsarlo, se muestra el
  `IonAlert` de confirmación antes de llamar al backend.

- [ ] **CA-17 [RF-12]**: Si `DELETE /rooms/{room_id}` devuelve 500, se muestra
  `IonToast` con "Se produjo un error. Inténtalo de nuevo." y la estancia no
  desaparece de la lista local.

- [ ] **CA-18 [RF-12]**: Si `POST /rooms/{home_id}/rooms` devuelve 403, se
  muestra `IonToast` "No tienes permiso para realizar esta acción." y no se
  añade ninguna estancia a la lista.

- [ ] **CA-19 [RF-13, Accesibilidad — FAB]**: El FAB de "Añadir estancia" en
  `RoomsListPage` tiene `aria-label="Añadir estancia"`. El FAB de "Añadir ítem"
  en `RoomDetailPage` tiene `aria-label` dinámico: "Añadir ítem a Inventario" o
  "Añadir ítem a Wishlist" según el segmento activo.

- [ ] **CA-20 [RF-13, Accesibilidad — listas]**: La lista de estancias en
  `RoomsListPage` y las listas de ítems en `RoomDetailPage` tienen `role="list"`;
  cada elemento tiene `role="listitem"`. Los botones de eliminar en swipe-to-delete
  tienen `aria-label="Eliminar [nombre]"`.

- [ ] **CA-21 [RF-13, Accesibilidad — modal]**: Al abrir `ItemFormModal`, el
  foco recae automáticamente sobre el input "Nombre del ítem". Al cerrarlo, el
  foco retorna al elemento que lo abrió (FAB o ítem de la lista). Los errores
  inline tienen `role="alert"` y están enlazados con `aria-describedby` al input
  correspondiente.

- [ ] **CA-22 [RF-13, Accesibilidad — contraste]**: El badge del precio en la
  lista de ítems y el texto de estado en los segmentos cumplen ratio de contraste
  >= 4.5:1 contra el fondo (WCAG AA). Verificable con la herramienta de
  contraste de DevTools.

- [ ] **CA-23 [Seguridad]**: El campo `purchase_url` validado en el frontend
  solo acepta URLs con esquema `http://` o `https://`. El valor validado se pasa
  exclusivamente al binding `[href]` de Angular; nunca se llama a ninguna variante
  de `DomSanitizer.bypassSecurityTrust*`. Si en el futuro se usa `Browser.open()`
  de Capacitor, debe recibir el valor ya validado por el formulario reactivo,
  nunca el valor raw del modelo. El enlace incluye `rel="noopener noreferrer"`.

- [ ] **CA-24 [Build]**: `ng lint`, `tsc --noEmit` y `ng build --configuration production`
  terminan con código de salida 0 tras implementar la feature.

---

## 6. Plan de tests

| RF | Archivo de test | Nombre de test | Verificación en navegador |
|----|-----------------|----------------|--------------------------|
| RF-1 | `rooms.service.spec.ts` | `test_loadRooms_calls_get_homes_rooms_endpoint` | Navegar a `/app/rooms`; verificar en DevTools Network que se llama `GET /homes/{id}/rooms` |
| RF-1 | `rooms-list.component.spec.ts` | `test_shows_rooms_for_active_home` | La lista muestra los nombres de las estancias devueltas por la API |
| RF-1 (reactividad) | `rooms-list.component.spec.ts` | `test_reloads_rooms_when_active_home_changes` | Cambiar hogar en el picker; comprobar que la lista cambia en Angular DevTools |
| RF-2 | `rooms-list.component.spec.ts` | `test_shows_empty_state_when_no_rooms` | Con mock que devuelve `[]`; verificar texto y botón CTA visibles |
| RF-3 | `rooms.service.spec.ts` | `test_createRoom_calls_post_homes_rooms` | Pulsar FAB, introducir "Salón", pulsar "Crear"; verificar que aparece en la lista |
| RF-3 | `rooms-list.component.spec.ts` | `test_adds_new_room_to_list_on_create_success` | Mock `createRoom$` que devuelve Room; verificar Signal `rooms` actualizado |
| RF-3 | `rooms-list.component.spec.ts` | `test_alert_does_not_close_on_empty_name` | Simular submit con nombre vacío; verificar que el handler devuelve `false` |
| RF-4 | `rooms.service.spec.ts` | `test_deleteRoom_calls_delete_rooms_id` | Swipe + confirmar alert; verificar llamada `DELETE /rooms/{id}` en Network |
| RF-4 | `rooms-list.component.spec.ts` | `test_removes_room_from_list_on_delete_success` | Mock `deleteRoom$`; verificar Signal `rooms` sin la room eliminada |
| RF-6 | `room-detail.component.spec.ts` | `test_default_segment_is_comprado` | Al renderizar `RoomDetailPage`, `activeSegment()` es `'COMPRADO'` |
| RF-7 | `rooms.service.spec.ts` | `test_loadItems_calls_get_rooms_items_with_status` | Mock `HttpClient`; verificar URL con query param `?status=COMPRADO` |
| RF-7 | `room-detail.component.spec.ts` | `test_loads_both_item_lists_on_init` | Al inicializar, se llaman `loadItems(id, 'COMPRADO')` y `loadItems(id, 'WISHLIST')` |
| RF-7 | `room-detail.component.spec.ts` | `test_switching_segment_does_not_reload_items` | Cambiar `IonSegment` de Inventario a Wishlist; verificar que no se dispara nueva llamada HTTP |
| RF-8 | `room-detail.component.spec.ts` | `test_shows_empty_state_for_inventory_when_no_items` | Mock `inventoryItems = []`; verificar texto de estado vacío del panel Inventario |
| RF-9 | `rooms.service.spec.ts` | `test_createItem_calls_post_rooms_id_items` | Mock `HttpClient`; verificar body con `{ name, status, price, purchase_url, notes }` |
| RF-9 | `item-form-modal.component.spec.ts` | `test_submit_disabled_when_name_empty` | Formulario con `name = ''`; verificar `form.invalid === true` |
| RF-9 | `item-form-modal.component.spec.ts` | `test_url_validation_rejects_non_https` | `purchase_url = 'ftp://algo'`; verificar error de validación visible |
| RF-10 | `rooms.service.spec.ts` | `test_updateItem_calls_patch_items_id` | Mock `HttpClient`; verificar método PATCH y body |
| RF-10 | `item-form-modal.component.spec.ts` | `test_form_prefilled_in_edit_mode` | Pasar `item` como input; verificar que `form.value` coincide con `item` |
| RF-11 | `rooms.service.spec.ts` | `test_deleteItem_calls_delete_items_id` | Mock `HttpClient`; verificar URL `DELETE /items/{id}` |
| RF-11 | `item-form-modal.component.spec.ts` | `test_delete_button_visible_in_edit_mode_only` | Sin `item` input: botón ausente; con `item`: botón visible |
| RF-12 | `rooms-list.component.spec.ts` | `test_shows_toast_on_load_error` | Mock `loadRooms$` que lanza error; verificar que `ToastController.create` es llamado |
| RF-12 | `room-detail.component.spec.ts` | `test_navigates_to_rooms_list_on_404` | Mock `loadItems$` con error 404; verificar navegación a `/app/rooms` |
| RF-13 | `rooms-list.component.spec.ts` | `test_fab_has_aria_label_add_room` | `expect(fab.ariaLabel).toBe('Añadir estancia')` |
| RF-13 | `room-detail.component.spec.ts` | `test_fab_aria_label_changes_with_segment` | Segmento 'COMPRADO' → label "Añadir ítem a Inventario"; segmento 'WISHLIST' → label "Añadir ítem a Wishlist" |
| RF-13 | `item-form-modal.component.spec.ts` | `test_error_messages_have_role_alert` | Los `p` de error tienen `role="alert"` y `aria-describedby` en el input correspondiente |

---

## 7. Riesgos / preguntas abiertas

- [ ] **Nombre de la estancia en RoomDetailPage:** al navegar a
  `/app/rooms/:roomId` desde la lista, se puede pasar el nombre de la estancia
  vía `NavigationExtras.state` para mostrarlo inmediatamente en el header sin
  esperar a una llamada HTTP adicional. Sin embargo, si el usuario llega
  directamente a la URL (deep-link o recarga), no hay `state`. Se debe decidir
  si: (a) se añade `GET /rooms/{room_id}` al contrato del backend para obtener
  los datos de la estancia, o (b) se busca en el Signal de `RoomsListPage` (no
  disponible si se llega por deep-link). Recomendación: pasar el nombre vía
  `state` y, si `state` es nulo, llamar al backend. Documentar el endpoint
  `GET /rooms/{room_id}` como necesario o confirmar con el equipo de backend.

- [ ] **Edición del nombre de estancia:** el endpoint `PATCH /rooms/{room_id}`
  existe pero la UI de edición queda fuera del MVP por decisión de alcance. Si
  el humano lo reconsiderase, el implementer podría añadir un `IonAlert` similar
  al de creación, accesible desde el swipe-to-delete de la estancia.

- [ ] **Icono de la estancia:** el backend acepta el campo `icon` (nombre de
  Ionicon). En el MVP, el frontend siempre envía `'home-outline'`. En post-MVP
  se puede añadir un picker de icono en el `IonAlert` de creación.

- [ ] **Límite de ítems por estancia:** no está definido en el contrato del
  backend. Si el backend no pagina, el frontend recibirá toda la lista. Si en
  producción una estancia tiene cientos de ítems, la lista puede ser lenta.
  Confirmar con el equipo de backend si existe paginación o un límite.

- [ ] **Precio como number en el formulario:** el input `type="number"` con
  `inputmode="decimal"` puede tener comportamientos distintos en iOS y Android
  (separador de decimales). Verificar que el backend acepta el número con punto
  (`1200.50`) y no con coma. Si el usuario introduce coma, el formulario debe
  normalizarla antes de enviar.

- [ ] **Tests con IonModal e IonAlert en Jest:** los componentes de Ionic
  renderizados en un portal DOM separado pueden requerir mocks específicos de
  `ModalController` y `AlertController` en `TestBed`. Confirmar con el equipo
  el patrón de mock utilizado en los tests de la feature 4 para reutilizarlo.

---

## 8. Consideraciones de seguridad

### Validación de URLs (CA-23)

El campo `purchase_url` acepta texto libre del usuario que luego puede
renderizarse como enlace navegable. Riesgos:

- **XSS via `javascript:` URIs:** el validador `URL_PATTERN` rechaza cualquier
  URL que no comience por `http://` o `https://`, bloqueando esquemas como
  `javascript:`, `data:` o `vbscript:`.
- **Inyección en DOM:** El valor validado del formulario (patrón `^https?://`) se
  pasa exclusivamente al binding `[href]` de Angular. No se debe llamar a ninguna
  variante de `DomSanitizer.bypassSecurityTrust*`. Si se usa `Browser.open()` de
  Capacitor en el futuro, debe recibir el valor ya validado por el formulario
  reactivo, nunca el valor raw del modelo.
- **Apertura en nueva pestaña:** usar `target="_blank" rel="noopener noreferrer"`
  para evitar que la página destino acceda a `window.opener`.

### Control de acceso (no hay lógica de roles en esta feature)

Las estancias e ítems son recursos del hogar. El backend verifica que el usuario
autenticado es miembro del hogar antes de servir cualquier dato (`403` si no lo
es). El frontend no tiene lógica de roles específica para esta feature (no hay
distinción ADMIN/MEMBER para crear o eliminar ítems, todos los miembros tienen
los mismos permisos de escritura sobre estancias e ítems en el MVP). Si esto
cambia, el `guard` debe ser notificado.

### Datos sensibles en respuestas

Los objetos `Item` pueden contener URLs de compra y precios, que son datos
personales de nivel bajo. No se almacenan en `localStorage` ni en `sessionStorage`.
Los Signals viven en memoria y se descartan al navegar fuera de los componentes.

### Validación de entradas en formulario

| Campo | Validaciones client-side | Qué hace el backend si falla |
|-------|--------------------------|------------------------------|
| `name` | `required`, `maxLength(100)` | 422 Unprocessable Entity |
| `price` | `min(0)`, `max(9999999.99)` — opcional | 422 si valor negativo |
| `purchase_url` | Patrón `^https?:\/\/.+` — opcional | 422 si URL inválida |
| `notes` | `maxLength(500)` — opcional | 422 si supera límite |

Si el backend devuelve 422, la UI muestra `IonToast` "Datos inválidos.
Comprueba los campos e inténtalo de nuevo." sin revelar el detalle interno del
error de validación del servidor.

### Rate limiting

No se implementa rate limiting en el frontend para esta feature. El usuario
puede crear estancias e ítems de forma continuada. El backend es responsable
de limitar el abuso. Si el backend devuelve 429, la UI lo trata como cualquier
otro error 4xx y muestra `IonToast` "Demasiadas solicitudes. Inténtalo más tarde."
