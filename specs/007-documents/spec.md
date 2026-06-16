# Spec — 007-documents: Documentos y garantías

- **Feature id:** 7
- **Estado del spec:** spec_ready
- **Spec de proyecto:** [`../PROJECT.md`](../PROJECT.md)

---

## 1. Contexto y objetivo

La feature `documents` es el **Pilar 1 — Manual Digital** del MVP
(PROJECT.md §3). Permite al usuario centralizar todos los documentos
importantes del hogar: escrituras, garantías de electrodomésticos,
contratos de arrendamiento y seguros.

Depende de la feature 4 (`homes_management`): el `HomeContextService`
ya está operativo y expone `activeHome: Signal<Home | null>`. Esta
feature lo consume sin duplicar la selección de hogar. La feature 6
(`rooms_and_items`) está en marcha y establece el patrón de reactividad
con Signals + `effect()` que esta feature replica.

El tab "Documentos" (`/app/documents`) ya existe como stub en el
scaffold (feature 2). Esta feature sustituye ese stub con la
implementación real: lista filtrable de documentos, modal de subida
(archivo o enlace), detalle con descarga autenticada y alerta visual
de caducidad.

---

## 2. Alcance

### Entra

- `DocumentsService`: servicio HTTP para CRUD de documentos del hogar.
- `document.model.ts`: interfaces TypeScript de los tipos del backend.
- `DocumentsListPage` (`/app/documents`): lista de documentos del
  hogar activo con filtro por tipo, estado vacío, estado de carga y FAB
  para añadir.
- `DocumentDetailPage` (`/app/documents/:docId`): detalle con nombre,
  tipo, fecha de caducidad, indicador visual de caducidad, botón
  descargar, botón eliminar y botón editar.
- `DocumentUploadModal`: `IonModal` con dos modos — **Archivo** (file
  input con validación de tipo y tamaño) y **Enlace externo** (campo URL
  con validación `https://`).
- Descarga autenticada vía `HttpClient` + Blob URL temporal
  (`URL.createObjectURL`).
- Indicador visual de caducidad: badge ámbar (vence en ≤ 30 días),
  badge terracota (ya vencido), sin badge (sin fecha o fecha futura
  > 30 días).
- Filtro por `doc_type` mediante `IonSegment` / chips horizontales:
  Todos | Escrituras | Garantías | Contratos | Seguros | Otros.
- Borrado de documento con confirmación `IonAlert`.
- Edición de metadatos (nombre, tipo, fecha de caducidad) desde
  `DocumentDetailPage` abriendo el `DocumentUploadModal` en modo
  edición.
- Estado de carga (`IonSpinner`), estado vacío (SVG + CTA) y estado de
  error (`IonToast`) para todas las listas y operaciones.
- Accesibilidad WCAG 2.1 AA: aria-labels en FAB y botones de icono,
  roles ARIA en listas, gestión de foco en modal y alert, `role="alert"`
  en badges de caducidad.
- Reactividad: al cambiar el hogar activo, la lista de documentos se
  recarga automáticamente sin navegación adicional.

### NO entra (explícito)

- Documentos vinculados a ítems específicos (`GET /items/{item_id}/documents`).
  El endpoint existe en el backend pero la UI de esta feature solo gestiona
  documentos del hogar (`home_id`). La asociación a ítems queda para
  post-MVP.
- Vista previa (preview) en línea del PDF o imagen dentro de la app.
  La descarga abre el archivo en el navegador nativo o aplicación externa.
- OCR o extracción automática de texto de los documentos subidos.
- Búsqueda de texto libre (fulltext) dentro de la lista. Solo se filtra
  por `doc_type` en el MVP.
- Paginación de documentos (el backend devuelve toda la lista; se asume
  un número manejable en el MVP).
- Compartir documentos con otros miembros del hogar vía enlace externo.
- Notificaciones push por caducidad (se pospone a post-MVP).
- Edición del fichero adjunto una vez subido (requeriría borrar y
  re-subir).
- Visualización de documentos de estancias (`item_id`) desde esta feature.

---

## 3. Requisitos funcionales

- **RF-1** — Al navegar a `/app/documents`, la página carga la lista de
  documentos del hogar activo llamando a `GET /homes/{home_id}/documents`.
  La lista se actualiza automáticamente cuando
  `HomeContextService.activeHome()` cambia (efecto Angular Signal).

- **RF-2** — Si no hay documentos para el hogar activo, la página
  muestra un estado vacío con ilustración SVG, texto descriptivo y botón
  "Añadir documento" que abre el modal de subida.

- **RF-3** — La lista de documentos se puede filtrar por tipo mediante
  `IonSegment` con opciones: "Todos", "Escrituras" (`ESCRITURA`),
  "Garantías" (`GARANTIA`), "Contratos" (`CONTRATO`), "Seguros"
  (`SEGURO`), "Otros" (`OTRO`). El filtro se aplica siempre localmente
  sobre `allDocuments` (Signal). Solo se hace una llamada a
  `GET /homes/{home_id}/documents` sin parámetro `doc_type` al cargar
  la página o al cambiar de hogar activo. El componente filtra
  `allDocuments` con `computed(() => ...)` según el tipo seleccionado.
  No se hacen llamadas adicionales al cambiar el filtro.

- **RF-4** — El usuario puede añadir un documento pulsando el FAB
  (esquina inferior derecha). Se abre `DocumentUploadModal` en modo
  creación con dos pestañas: "Archivo" y "Enlace externo".

- **RF-5** — En el modo "Archivo" del modal, el usuario selecciona un
  fichero con `input[type=file]` que acepta `.pdf`, `.jpg`, `.jpeg`,
  `.png`, `.webp`, `.doc`, `.docx`. Antes de enviar se valida:
  (a) extensión en lista blanca, (b) tamaño ≤ 10 MB. Si alguna
  validación falla, se muestra el error inline y no se llama al backend.
  Al confirmar, se llama a `POST /homes/{home_id}/documents` con
  `multipart/form-data` incluyendo el fichero y los metadatos (name,
  doc_type, warranty_expires).

- **RF-6** — En el modo "Enlace externo" del modal, el usuario introduce
  una URL (validación: esquema `https://` obligatorio), nombre del
  documento, tipo y fecha de caducidad. Al confirmar, se llama a
  `POST /homes/{home_id}/documents` con `multipart/form-data` sin
  `file` pero incluyendo los metadatos. El enlace externo se almacena
  en el campo `name` del documento con un prefijo convencional
  `[ENLACE] <url>` o según la decisión del backend (ver §7). El nombre
  visible en la UI es el campo `name` que el usuario introdujo, no la
  URL.

- **RF-7** — Los documentos cuya `warranty_expires` esté dentro de los
  próximos 30 días (inclusive hoy) muestran un badge ámbar
  (`--color-warning: #F2CC8F`) con texto "Vence pronto" en la tarjeta
  de la lista y en el detalle. Los documentos con `warranty_expires`
  en el pasado muestran un badge terracota (`--color-primary: #9f4122`)
  con texto "Vencido".

- **RF-8** — Al pulsar un documento de la lista, la app navega a
  `/app/documents/:docId` y muestra `DocumentDetailPage` con: nombre,
  tipo de documento, fecha de creación, fecha de caducidad (si existe),
  indicador de caducidad (si aplica), botón "Descargar", botón "Editar"
  y botón "Eliminar".

- **RF-9** — El botón "Descargar" en `DocumentDetailPage` inicia la
  descarga autenticada llamando a `GET /documents/{id}/download` vía
  `HttpClient` (el `JwtInterceptor` añade el Bearer automáticamente).
  La respuesta `Blob` se convierte en una URL temporal con
  `URL.createObjectURL()`, se simula un clic en un `<a>` temporal y se
  libera la URL con `URL.revokeObjectURL()` después de 100 ms. Esta
  descarga es opaca para el usuario: solo ve un estado de carga
  transitorio y el archivo aparece en las descargas del navegador.

- **RF-10** — El botón "Editar" en `DocumentDetailPage` abre
  `DocumentUploadModal` en modo edición, pre-rellenando nombre, tipo y
  fecha de caducidad. El usuario puede modificar estos campos y guardar
  llamando a `PATCH /documents/{id}`. El fichero adjunto no se puede
  cambiar desde la edición (ver §2 NO entra).

- **RF-11** — El usuario puede eliminar un documento desde
  `DocumentDetailPage` pulsando "Eliminar". Se muestra un `IonAlert` de
  confirmación. Al confirmar, se llama a `DELETE /documents/{id}`. Tras
  la respuesta 204, la app navega automáticamente a `/app/documents`.

- **RF-12** — Si cualquier llamada HTTP devuelve error, se muestra un
  `IonToast` con mensaje apropiado y la operación no modifica el estado
  local. Errores específicos:
  - 401: gestionado por el `JwtInterceptor` (refresh silencioso o
    redirección a `/auth/login`).
  - 403: "No tienes permiso para realizar esta acción."
  - 404 al cargar `DocumentDetailPage`: `IonToast` "El documento no
    existe o fue eliminado." + navegación automática a `/app/documents`.
  - 413 (fichero demasiado grande según el backend): "El fichero supera
    el tamaño máximo permitido." (complementa la validación client-side).
  - 422: "Datos inválidos. Comprueba los campos e inténtalo de nuevo."
  - 5xx: "Se produjo un error. Inténtalo de nuevo."

- **RF-13** — La feature cumple WCAG 2.1 AA: el FAB tiene `aria-label`
  descriptivo, los botones de icono tienen `aria-label`, la lista de
  documentos usa `role="list"` / `role="listitem"`, el modal gestiona
  el foco al abrirse y cerrarse, los badges de caducidad tienen
  `role="status"` y texto alternativo accesible, los errores inline en
  el formulario tienen `role="alert"` y están enlazados con
  `aria-describedby` al input correspondiente.

---

## 4. Diseño propuesto

### Paquete / capa

`app` — todo el código reside bajo `frontend/src/app/`.

### Archivos a crear o modificar

| Archivo | Accion | Notas |
|---------|--------|-------|
| `src/app/features/documents/models/document.model.ts` | Crear | Interfaces `Document`, `DocType`, `CreateDocumentRequest`, `UpdateDocumentRequest` |
| `src/app/features/documents/services/documents.service.ts` | Crear | CRUD completo de documentos del hogar |
| `src/app/features/documents/services/documents.service.spec.ts` | Crear | Tests unitarios del servicio |
| `src/app/features/documents/documents-list/documents-list.component.ts` | Crear (reemplazar stub) | `DocumentsListPage`: lista filtrable de documentos del hogar activo |
| `src/app/features/documents/documents-list/documents-list.component.html` | Crear | Template con lista, filtro IonSegment, FAB y estado vacío |
| `src/app/features/documents/documents-list/documents-list.component.scss` | Crear | Estilos locales |
| `src/app/features/documents/documents-list/documents-list.component.spec.ts` | Crear | Tests del componente |
| `src/app/features/documents/document-detail/document-detail.component.ts` | Crear | `DocumentDetailPage`: detalle con descarga, edición y eliminación |
| `src/app/features/documents/document-detail/document-detail.component.html` | Crear | Template del detalle |
| `src/app/features/documents/document-detail/document-detail.component.scss` | Crear | Estilos locales |
| `src/app/features/documents/document-detail/document-detail.component.spec.ts` | Crear | Tests del componente |
| `src/app/features/documents/document-upload-modal/document-upload-modal.component.ts` | Crear | Modal con modos Archivo y Enlace; creación y edición |
| `src/app/features/documents/document-upload-modal/document-upload-modal.component.html` | Crear | Template del modal |
| `src/app/features/documents/document-upload-modal/document-upload-modal.component.scss` | Crear | Estilos locales |
| `src/app/features/documents/document-upload-modal/document-upload-modal.component.spec.ts` | Crear | Tests del modal y formulario |
| `src/app/features/documents/documents.routes.ts` | Crear (o reemplazar stub) | Rutas `/app/documents` y `/app/documents/:docId` |
| `src/app/layout/tabs/tabs.routes.ts` | Modificar | Apuntar el tab "Documentos" a `documents.routes.ts` |

### Contrato de API

Todas las peticiones llevan `Authorization: Bearer <token>` inyectado por
`JwtInterceptor` (`src/app/core/interceptors/jwt.interceptor.ts`).

| Endpoint | Metodo | Body / params | Respuesta exitosa | Errores relevantes |
|----------|--------|---------------|-------------------|--------------------|
| `/homes/{home_id}/documents` | GET | sin parámetros (filtro client-side) | 200 `DocumentResponse[]` | 401, 403, 404 |
| `/homes/{home_id}/documents` | POST | `multipart/form-data`: `file?`, `name`, `doc_type?`, `warranty_expires?` | 201 `DocumentResponse` | 401, 403, 413, 422 |
| `/documents/{id}` | GET | — | 200 `DocumentResponse` | 401, 403, 404 |
| `/documents/{id}/download` | GET | — | 200 `Blob` (fichero) | 401, 403, 404 |
| `/documents/{id}` | PATCH | JSON `{ name?, doc_type?, warranty_expires? }` | 200 `DocumentResponse` | 401, 403, 404, 422 |
| `/documents/{id}` | DELETE | — | 204 | 401, 403, 404 |

### Modelos / tipos

**`src/app/features/documents/models/document.model.ts`**

```typescript
export type DocType = 'ESCRITURA' | 'GARANTIA' | 'CONTRATO' | 'SEGURO' | 'OTRO';

export interface Document {
  id: string;                    // UUID
  home_id: string | null;
  item_id: string | null;
  name: string;
  doc_type: DocType | null;
  warranty_expires: string | null;  // ISO date YYYY-MM-DD
  created_at: string;               // ISO 8601
}

export interface CreateDocumentRequest {
  name: string;
  doc_type?: DocType | null;
  warranty_expires?: string | null;  // YYYY-MM-DD
  file?: File;                       // undefined en modo enlace externo
}

export interface UpdateDocumentRequest {
  name?: string;
  doc_type?: DocType | null;
  warranty_expires?: string | null;
}

// Estado de caducidad calculado en el frontend
export type ExpiryStatus = 'expired' | 'expiring-soon' | 'ok' | 'none';
```

### Contrato de `DocumentsService`

Ubicación: `src/app/features/documents/services/documents.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class DocumentsService {
  // Carga la lista de documentos del hogar.
  // Si docType es null/undefined, devuelve todos.
  // Emite Document[] y completa. Errores HTTP propagados al llamante.
  loadDocuments$(homeId: string, docType?: DocType): Observable<Document[]>;

  // Carga el detalle de un documento por ID.
  getDocument$(docId: string): Observable<Document>;

  // Crea un nuevo documento (multipart/form-data).
  // Si req.file es undefined, envía solo metadatos (modo enlace externo).
  createDocument$(homeId: string, req: CreateDocumentRequest): Observable<Document>;

  // Actualiza metadatos de un documento. Emite el Document actualizado.
  updateDocument$(docId: string, req: UpdateDocumentRequest): Observable<Document>;

  // Elimina un documento. Emite void cuando el backend devuelve 204.
  deleteDocument$(docId: string): Observable<void>;

  // Descarga autenticada: devuelve el Blob del fichero.
  downloadDocument$(docId: string): Observable<Blob>;
}
```

Todos los métodos usan `HttpClient` inyectado y devuelven Observables fríos.
Para la descarga, se usa `{ responseType: 'blob' }` en `HttpClient.get()`.
Para la subida, se construye un `FormData` en el servicio antes de enviar.
No se mantiene estado global en el servicio: cada componente gestiona su
propio Signal de datos.

**G-S3 — Cancelación de suscripciones:** Todas las suscripciones a
observables en los componentes deben cancelarse al destruirse el componente
usando `takeUntilDestroyed()` (de `@angular/core/rxjs-interop`) para evitar
llamadas huérfanas y memory leaks.

### Routing

Estructura de rutas en `src/app/features/documents/documents.routes.ts`:

```typescript
export const DOCUMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./documents-list/documents-list.component')
        .then(m => m.DocumentsListPage),
  },
  {
    path: ':docId',
    loadComponent: () =>
      import('./document-detail/document-detail.component')
        .then(m => m.DocumentDetailPage),
  },
];
```

En `tabs.routes.ts`, el tab "Documentos" apunta a:

```typescript
{
  path: 'documents',
  loadChildren: () =>
    import('../../features/documents/documents.routes')
      .then(m => m.DOCUMENTS_ROUTES),
}
```

Esto produce las URLs:
- `/app/documents` → `DocumentsListPage`
- `/app/documents/:docId` → `DocumentDetailPage`

### DocumentsListPage — diseño detallado + mockup textual

Ubicación: `src/app/features/documents/documents-list/documents-list.component.ts`

**Reactividad (patron acordado):**

```typescript
@Component({ standalone: true, ... })
export class DocumentsListPage {
  private readonly homeContext = inject(HomeContextService);
  private readonly documentsService = inject(DocumentsService);

  private readonly currentHomeId = computed(() =>
    this.homeContext.activeHome()?.id ?? null
  );

  readonly allDocuments = signal<Document[]>([]);
  readonly activeFilter = signal<DocType | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // Lista filtrada localmente según activeFilter
  readonly filteredDocuments = computed(() => {
    const filter = this.activeFilter();
    const docs = this.allDocuments();
    return filter ? docs.filter(d => d.doc_type === filter) : docs;
  });

  constructor() {
    effect(() => {
      const homeId = this.currentHomeId();
      if (homeId) this.loadDocuments(homeId);
      else {
        this.allDocuments.set([]);
        this.loading.set(false);
      }
    });
  }

  private loadDocuments(homeId: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.documentsService.loadDocuments$(homeId).subscribe({
      next: (docs) => { this.allDocuments.set(docs); this.loading.set(false); },
      error: (err) => { this.handleError(err); this.loading.set(false); },
    });
  }

  onFilterChange(docType: DocType | null): void {
    // G-S5: El filtro se aplica siempre localmente sobre allDocuments (Signal)
    // vía computed(). No se realiza ninguna llamada HTTP adicional al cambiar el filtro.
    this.activeFilter.set(docType);
  }
}
```

**Estructura de template:**

```
IonHeader
  IonToolbar [color]="primary"
    IonTitle — "Documentos"

IonContent
  <!-- Filtro de tipo -->
  div.filter-bar
    IonSegment [value]="activeFilter() ?? 'ALL'"
                (ionChange)="onFilterChange($event.detail.value)"
                scrollable="true"
      IonSegmentButton [value]="'ALL'"    — "Todos"
      IonSegmentButton [value]="'ESCRITURA'" — "Escrituras"
      IonSegmentButton [value]="'GARANTIA'"  — "Garantías"
      IonSegmentButton [value]="'CONTRATO'"  — "Contratos"
      IonSegmentButton [value]="'SEGURO'"    — "Seguros"
      IonSegmentButton [value]="'OTRO'"      — "Otros"

  @if (loading()) { IonSpinner }
  @else if (error()) { [bloque de error con mensaje y botón reintentar] }
  @else if (filteredDocuments().length === 0 && activeFilter() === null) {
    [estado vacío: SVG + texto + botón "Añadir documento"]
  }
  @else if (filteredDocuments().length === 0) {
    [estado sin resultados para el filtro activo]
  }
  @else {
    IonList [role]="list"
      @for (doc of filteredDocuments(); track doc.id) {
        IonItem [button]="true"
                [routerLink]="['/app/documents', doc.id]"
                [role]="'listitem'"
          IonIcon [name]="docTypeIcon(doc.doc_type)" [slot]="'start'"
                  [aria-hidden]="'true'"
          IonLabel
            h3 — doc.name
            p  — docTypeLabel(doc.doc_type) + ' · ' + (doc.created_at | date:'dd/MM/yyyy')
          <!-- Badge de caducidad -->
          @if (expiryStatus(doc) === 'expiring-soon') {
            IonBadge [color]="'warning'" [slot]="'end'"
                     [role]="'status'"
                     [attr.aria-label]="'Vence en menos de 30 días'"
              "Vence pronto"
          }
          @else if (expiryStatus(doc) === 'expired') {
            IonBadge [color]="'danger'" [slot]="'end'"
                     [role]="'status'"
                     [attr.aria-label]="'Documento vencido'"
              "Vencido"
          }
          IonIcon name="chevron-forward-outline" [slot]="'end'" [aria-hidden]="'true'"
      }
  }

IonFab [vertical]="'bottom'" [horizontal]="'end'" [slot]="'fixed'"
  IonFabButton [color]="'primary'" (click)="onAddDocument()"
    [attr.aria-label]="'Añadir documento'"
    IonIcon name="add-outline" [aria-hidden]="'true'"
```

**Mockup textual — con datos:**

```
┌─────────────────────────────────────────────────────┐
│  [IonToolbar terracota]                             │
│               Documentos                            │
├─────────────────────────────────────────────────────┤
│  Todos | Escrituras | Garantías | Contratos | …    │
│  ─────────────────────────────────────────────────  │
│                                                     │
│  [doc-icon]  Escritura de compraventa        >      │
│              Escritura · 10/01/2025                 │
│  ─────────────────────────────────────────────────  │
│  [doc-icon]  Garantía lavadora Samsung       >      │
│              Garantía · 15/03/2024  [Vence pronto]  │
│  ─────────────────────────────────────────────────  │
│  [doc-icon]  Seguro multirriesgo hogar       >      │
│              Seguro · 20/06/2023     [Vencido]      │
│  ─────────────────────────────────────────────────  │
│  [doc-icon]  Contrato alquiler               >      │
│              Contrato · 01/09/2024                  │
│                                                     │
│                                        [＋ FAB]     │
└─────────────────────────────────────────────────────┘
```

**Mockup textual — estado vacío:**

```
┌─────────────────────────────────────────────────────┐
│  [IonToolbar terracota]                             │
│               Documentos                            │
├─────────────────────────────────────────────────────┤
│  Todos | Escrituras | Garantías | Contratos | …    │
│  ─────────────────────────────────────────────────  │
│                                                     │
│         [ilustración SVG carpeta / archivos]        │
│                                                     │
│      Aún no tienes documentos en este hogar         │
│  Guarda escrituras, garantías y contratos           │
│              en un solo lugar                       │
│                                                     │
│           [ Añadir documento ]                      │
│                                                     │
│                                        [＋ FAB]     │
└─────────────────────────────────────────────────────┘
```

### DocumentDetailPage — diseño detallado + mockup textual

Ubicación: `src/app/features/documents/document-detail/document-detail.component.ts`

**Inicialización:**

```typescript
@Component({ standalone: true, ... })
export class DocumentDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly documentsService = inject(DocumentsService);

  readonly doc = signal<Document | null>(null);
  readonly loading = signal(true);
  readonly downloading = signal(false);
  readonly error = signal<string | null>(null);

  readonly expiryStatus = computed<ExpiryStatus>(() => {
    const d = this.doc();
    if (!d?.warranty_expires) return 'none';
    return computeExpiryStatus(d.warranty_expires);
  });

  ngOnInit(): void {
    const docId = this.route.snapshot.paramMap.get('docId');
    if (docId) this.loadDocument(docId);
  }

  private loadDocument(docId: string): void {
    this.loading.set(true);
    this.documentsService.getDocument$(docId).subscribe({
      next: (doc) => { this.doc.set(doc); this.loading.set(false); },
      error: (err) => { this.handleError(err); this.loading.set(false); },
    });
  }
}
```

**Estructura de template:**

```
IonHeader
  IonToolbar [color]="'primary'"
    IonButtons [slot]="'start'"
      IonBackButton [defaultHref]="'/app/documents'"
    IonTitle — doc()?.name ?? 'Documento'
    IonButtons [slot]="'end'"
      IonButton (click)="onEdit()" fill="clear" [color]="'light'"
        [attr.aria-label]="'Editar documento'"
        IonIcon name="create-outline"

IonContent
  @if (loading()) { IonSpinner centrado }
  @else if (error()) { [bloque de error] }
  @else if (doc()) {
    IonCard
      IonCardHeader
        IonCardTitle — doc()!.name
        IonCardSubtitle — docTypeLabel(doc()!.doc_type)

      IonCardContent
        IonList lines="none"
          IonItem
            IonIcon name="calendar-outline" [slot]="'start'" [aria-hidden]="'true'"
            IonLabel
              p — "Subido el"
              h3 — doc()!.created_at | date:'dd/MM/yyyy'

          @if (doc()!.warranty_expires) {
            IonItem
              IonIcon name="time-outline" [slot]="'start'" [aria-hidden]="'true'"
              IonLabel
                p — "Vence el"
                h3 — doc()!.warranty_expires | date:'dd/MM/yyyy'
              <!-- Badge de caducidad -->
              @if (expiryStatus() === 'expiring-soon') {
                IonBadge [color]="'warning'" [slot]="'end'"
                         [role]="'status'" [attr.aria-label]="'Vence en menos de 30 días'"
                  "Vence pronto"
              }
              @else if (expiryStatus() === 'expired') {
                IonBadge [color]="'danger'" [slot]="'end'"
                         [role]="'status'" [attr.aria-label]="'Documento vencido'"
                  "Vencido"
              }
          }

        div.action-buttons
          IonButton expand="block" [color]="'primary'"
                    (click)="onDownload()" [disabled]="downloading()"
            @if (downloading()) { IonSpinner } @else { IonIcon name="download-outline" [slot]="'start'" }
            "Descargar"

          IonButton expand="block" [color]="'danger'" fill="outline"
                    (click)="onDelete()"
            IonIcon name="trash-outline" [slot]="'start'" [aria-hidden]="'true'"
            "Eliminar documento"
  }
```

**Mockup textual — documento con caducidad próxima:**

```
┌─────────────────────────────────────────────────────┐
│  [←]    Garantía lavadora Samsung        [editar]   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │  Garantía lavadora Samsung                  │    │
│  │  Garantía                                   │    │
│  │  ─────────────────────────────────────────  │    │
│  │  [cal]  Subido el                           │    │
│  │         15/03/2024                          │    │
│  │  ─────────────────────────────────────────  │    │
│  │  [clk]  Vence el          [Vence pronto]    │    │
│  │         15/07/2026                          │    │
│  │                                             │    │
│  │  [ Descargar ]                              │    │
│  │                                             │    │
│  │  [ Eliminar documento ]  (outline rojo)     │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Mockup textual — documento vencido:**

```
┌─────────────────────────────────────────────────────┐
│  [←]    Seguro multirriesgo hogar        [editar]   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │  Seguro multirriesgo hogar                  │    │
│  │  Seguro                                     │    │
│  │  ─────────────────────────────────────────  │    │
│  │  [cal]  Subido el                           │    │
│  │         20/06/2023                          │    │
│  │  ─────────────────────────────────────────  │    │
│  │  [clk]  Vence el              [Vencido]     │    │
│  │         20/06/2025 (terracota badge)        │    │
│  │                                             │    │
│  │  [ Descargar ]                              │    │
│  │                                             │    │
│  │  [ Eliminar documento ]                     │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### DocumentUploadModal — diseño detallado + mockup textual

Ubicación: `src/app/features/documents/document-upload-modal/document-upload-modal.component.ts`

Se abre mediante `ModalController.create(...)` tanto desde el FAB
(creación) como desde el botón "Editar" de `DocumentDetailPage` (edición).

**Entradas del componente (pasadas via `componentProps`):**

```typescript
@Input() homeId!: string;
@Input() doc?: Document;  // si se pasa, modo edición; si no, modo creación
```

**Modos del modal:**

- **Modo creación:** `doc` es `undefined`. Se muestran las dos pestañas
  (Archivo / Enlace externo) para seleccionar el método de subida.
- **Modo edición:** `doc` tiene valor. Solo se muestran los campos de
  metadatos (nombre, tipo, fecha de caducidad) pre-rellenados. No se
  muestra el selector de archivo ni la pestaña de enlace externo.

**Formulario reactivo (modo creación):**

```typescript
this.form = this.fb.group({
  uploadMode: ['file'],   // 'file' | 'link'
  name:        ['', [Validators.required, Validators.maxLength(200)]],
  doc_type:    [null],
  warranty_expires: [null],   // string YYYY-MM-DD
  // Solo modo file:
  file:        [null],        // validado en onFileChange()
  // Solo modo link:
  external_url: [null, [Validators.pattern(HTTPS_PATTERN)]],
});

// HTTPS_PATTERN: /^https:\/\/.+/
const HTTPS_PATTERN = /^https:\/\/.+/;
```

**Validación del fichero (`onFileChange`):**

```typescript
onFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const ALLOWED_EXTENSIONS = ['.pdf','.jpg','.jpeg','.png','.webp','.doc','.docx'];
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    this.fileError.set('Tipo de archivo no permitido. Usa PDF, imagen o Word.');
    this.form.patchValue({ file: null });
    return;
  }
  // G-S1: Validar también file.type (MIME) contra lista blanca.
  // El backend sigue siendo la barrera definitiva con validación por magic bytes.
  const ALLOWED_MIME_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (!file.type || !ALLOWED_MIME_TYPES.includes(file.type)) {
    this.fileError.set('Tipo de fichero no permitido.');
    this.form.patchValue({ file: null });
    return;
  }
  const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
  if (file.size > MAX_SIZE_BYTES) {
    this.fileError.set('El archivo supera el límite de 10 MB.');
    this.form.patchValue({ file: null });
    return;
  }
  this.fileError.set(null);
  this.form.patchValue({ file });
}
```

**Estructura de template (modo creación):**

```
IonHeader
  IonToolbar [color]="'primary'"
    IonButtons [slot]="'start'"
      IonButton (click)="dismiss()" fill="clear" [color]="'light'"
        [attr.aria-label]="'Cerrar formulario'"
        IonIcon name="close-outline"
    IonTitle — "Añadir documento"
    IonButtons [slot]="'end'"
      IonButton (click)="onSubmit()" [disabled]="!formValid() || saving()"
        [attr.aria-label]="'Guardar documento'"
        @if (saving()) { IonSpinner } @else { "Guardar" }

IonContent
  <!-- Selector de modo (solo en creación) -->
  @if (!doc) {
    IonSegment [value]="form.value.uploadMode"
                (ionChange)="onUploadModeChange($event.detail.value)"
      IonSegmentButton [value]="'file'"   — "Archivo"
      IonSegmentButton [value]="'link'"   — "Enlace externo"
  }

  form [formGroup]="form"
    IonList lines="none"

      <!-- Campos comunes -->
      IonItem
        IonInput formControlName="name"
                 label="Nombre del documento *"
                 labelPlacement="floating"
                 [attr.aria-describedby]="'name-error'"
        @if (nameInvalid) {
          p#name-error.error-text [role]="'alert'" — "El nombre es obligatorio"
        }

      IonItem
        IonSelect formControlName="doc_type"
                  label="Tipo de documento"
                  labelPlacement="floating"
                  [attr.aria-label]="'Tipo de documento'"
          IonSelectOption [value]="null"           — "Sin tipo"
          IonSelectOption [value]="'ESCRITURA'"    — "Escritura"
          IonSelectOption [value]="'GARANTIA'"     — "Garantía"
          IonSelectOption [value]="'CONTRATO'"     — "Contrato"
          IonSelectOption [value]="'SEGURO'"       — "Seguro"
          IonSelectOption [value]="'OTRO'"         — "Otro"

      IonItem
        IonInput formControlName="warranty_expires"
                 type="date"
                 label="Fecha de caducidad"
                 labelPlacement="floating"
                 [attr.aria-label]="'Fecha de caducidad del documento'"

      <!-- Solo si uploadMode === 'file' -->
      @if (form.value.uploadMode === 'file') {
        IonItem
          IonLabel — "Seleccionar archivo"
          input type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                (change)="onFileChange($event)"
                [attr.aria-label]="'Seleccionar archivo para subir'"
                [attr.aria-describedby]="'file-error'"
          @if (fileError()) {
            p#file-error.error-text [role]="'alert'" — fileError()
          }
          @if (selectedFileName()) {
            p.file-name — selectedFileName()
          }
      }

      <!-- Solo si uploadMode === 'link' -->
      @if (form.value.uploadMode === 'link') {
        IonItem
          IonInput formControlName="external_url"
                   type="url"
                   label="URL del enlace *"
                   labelPlacement="floating"
                   placeholder="https://..."
                   [attr.aria-describedby]="'url-error'"
          @if (urlInvalid) {
            p#url-error.error-text [role]="'alert'" — "Introduce una URL válida (https://...)"
          }
      }
```

**Mockup textual — modo creación, pestaña Archivo:**

```
┌──────────────────────────────────────┐
│  [✕]  Añadir documento   [Guardar]   │
│  ─────────────────────────────────── │
│  [ Archivo ] [ Enlace externo ]      │
│  ─────────────────────────────────── │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Nombre del documento *        │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Tipo de documento  [dropdown] │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Fecha de caducidad  [date]    │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Seleccionar archivo [Browse]  │  │
│  │  garantia_tv.pdf (2.3 MB)      │  │
│  └────────────────────────────────┘  │
│                                      │
└──────────────────────────────────────┘
```

**Mockup textual — modo creación, pestaña Enlace externo:**

```
┌──────────────────────────────────────┐
│  [✕]  Añadir documento   [Guardar]   │
│  ─────────────────────────────────── │
│  [ Archivo ] [ Enlace externo ]      │  ← pestaña activa: Enlace externo
│  ─────────────────────────────────── │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Nombre del documento *        │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Tipo de documento  [dropdown] │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Fecha de caducidad  [date]    │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  URL del enlace *              │  │
│  │  https://...                   │  │
│  └────────────────────────────────┘  │
│  [Error: Introduce una URL válida]   │
│                                      │
└──────────────────────────────────────┘
```

**Mockup textual — modo edición:**

```
┌──────────────────────────────────────┐
│  [✕]  Editar documento   [Guardar]   │
│  ─────────────────────────────────── │
│  (sin selector de modo: solo metad.) │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Garantía lavadora Samsung     │  │  ← pre-rellenado
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Garantía            [▼]       │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  15/07/2026          [date]    │  │
│  └────────────────────────────────┘  │
│                                      │
└──────────────────────────────────────┘
```

**Flujo de guardado:**

En modo creación con archivo:
1. Se construye `FormData` con `file`, `name`, `doc_type`, `warranty_expires`.
2. `saving.set(true)`, botón "Guardar" deshabilitado.
3. Se llama a `documentsService.createDocument$(homeId, req)`.
4. Éxito: `ModalController.dismiss({ doc: result, action: 'created' })`.
5. Error: `IonToast`; el modal permanece abierto.

En modo creación con enlace externo:
1. Se construye `FormData` sin `file`. La URL externa se incluye
   en el cuerpo de la petición de forma que el implementer decida
   (ver §7 — Pregunta abierta sobre enlace externo).
2. Resto del flujo igual al modo archivo.

En modo edición:
1. Se llama a `documentsService.updateDocument$(doc.id, { name, doc_type, warranty_expires })`.
2. Éxito: `ModalController.dismiss({ doc: result, action: 'updated' })`.
3. Error: `IonToast`; el modal permanece abierto.

**Respuesta del modal en los componentes padre:**

```typescript
// En DocumentsListPage (creación):
const modal = await this.modalController.create({
  component: DocumentUploadModalComponent,
  componentProps: { homeId: this.currentHomeId() },
});
await modal.present();
const { data } = await modal.onDidDismiss<{ doc: Document; action: 'created' | 'updated' }>();
if (data?.action === 'created') {
  this.allDocuments.update(prev => [data.doc, ...prev]);
}

// En DocumentDetailPage (edición):
const modal = await this.modalController.create({
  component: DocumentUploadModalComponent,
  componentProps: { homeId: doc.home_id, doc: this.doc() },
});
await modal.present();
const { data } = await modal.onDidDismiss<{ doc: Document; action: 'created' | 'updated' }>();
if (data?.action === 'updated') {
  this.doc.set(data.doc);
}
```

### Descarga autenticada — flujo técnico (Blob URL)

El endpoint `GET /documents/{id}/download` requiere el header
`Authorization: Bearer <token>`. No se puede usar un `<a href>` directo
porque el token no va en la URL.

**Flujo en `DocumentDetailPage.onDownload()`:**

```typescript
async onDownload(): Promise<void> {
  const docId = this.doc()?.id;
  if (!docId) return;
  this.downloading.set(true);
  this.documentsService.downloadDocument$(docId).subscribe({
    next: (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // G-S2: Sanear el nombre antes de asignarlo como atributo download.
      const safeName = this.doc()!.name
        .replace(/[/\\\r\n\x00-\x1f]/g, '')
        .trim() || 'documento';
      a.download = safeName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 100);
      this.downloading.set(false);
    },
    error: (err) => {
      this.handleError(err);
      this.downloading.set(false);
    },
  });
}
```

**En `DocumentsService.downloadDocument$`:**

```typescript
downloadDocument$(docId: string): Observable<Blob> {
  return this.http.get(`${environment.apiUrl}/documents/${docId}/download`, {
    responseType: 'blob',
  });
}
```

El `JwtInterceptor` añade el Bearer automáticamente porque la URL
comienza con `environment.apiUrl` (whitelist de dominio, PROJECT.md §8).

### Indicador visual de caducidad — lógica

La función `computeExpiryStatus(warrantyExpires: string): ExpiryStatus`
se define en `document.model.ts` como función pura (no método de clase)
para facilitar los tests unitarios:

```typescript
export function computeExpiryStatus(warrantyExpires: string | null): ExpiryStatus {
  if (!warrantyExpires) return 'none';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expires = new Date(warrantyExpires);
  expires.setHours(0, 0, 0, 0);
  if (expires < today) return 'expired';
  const diffDays = Math.floor((expires.getTime() - today.getTime()) / 86_400_000);
  if (diffDays <= 30) return 'expiring-soon';
  return 'ok';
}
```

**Mapping de ExpiryStatus a UI:**

| ExpiryStatus | Badge color | Badge texto | aria-label |
|---|---|---|---|
| `expired` | `danger` (terracota `#9f4122`) | "Vencido" | "Documento vencido" |
| `expiring-soon` | `warning` (ámbar `#F2CC8F`) | "Vence pronto" | "Vence en menos de 30 días" |
| `ok` | — | — | — |
| `none` | — | — | — |

El método `docTypeIcon(docType: DocType | null): string` devuelve el
nombre del Ionicon correspondiente a cada tipo:

| DocType | Ionicon |
|---------|---------|
| `ESCRITURA` | `document-outline` |
| `GARANTIA` | `shield-checkmark-outline` |
| `CONTRATO` | `reader-outline` |
| `SEGURO` | `umbrella-outline` |
| `OTRO` | `attach-outline` |
| `null` | `document-outline` |

### Comportamiento de UI por estado

| Estado | DocumentsListPage | DocumentDetailPage | DocumentUploadModal |
|--------|-------------------|--------------------|---------------------|
| Sin hogar activo | Lista vacía sin FAB; texto "Selecciona un hogar" | No aplica | No aplica |
| Cargando documentos | `IonSpinner` centrado; FAB visible | `IonSpinner` centrado | — |
| Sin documentos (todos los filtros) | SVG + texto + botón "Añadir documento" | — | — |
| Sin documentos para el filtro activo | Mensaje "No hay documentos de este tipo" sin SVG; FAB visible | — | — |
| Con documentos | `IonList` con tarjetas; badges de caducidad; FAB visible | — | — |
| Error al cargar lista | `IonToast` con error; lista vacía; FAB visible | — | — |
| Error 404 al cargar detalle | — | `IonToast` "El documento no existe o fue eliminado." + navega a `/app/documents` | — |
| Descargando | — | Botón "Descargar" con spinner; deshabilitado durante descarga | — |
| Error al descargar | — | `IonToast` con error; botón "Descargar" vuelve a estado normal | — |
| Guardando documento (POST/PATCH en vuelo) | — | — | Spinner en botón "Guardar"; formulario deshabilitado |
| Error al guardar | — | — | `IonToast`; modal permanece abierto |
| Archivo inválido (tipo o tamaño) | — | — | Error inline bajo el input de archivo; botón "Guardar" deshabilitado |
| Eliminando (DELETE en vuelo) | — | `IonAlert` de confirmación visible; botón "Eliminar" deshabilitado | — |
| Error al eliminar | — | `IonToast` con error; documento no desaparece | — |
| Error 403 | `IonToast` "No tienes permiso…" | `IonToast` "No tienes permiso…" | `IonToast` "No tienes permiso…" |
| Error 413 | — | — | `IonToast` "El fichero supera el tamaño máximo." |
| Error 422 | — | — | `IonToast` "Datos inválidos. Comprueba los campos." |

---

## 5. Criterios de aceptación

- [ ] **CA-1 [RF-1]**: Al navegar a `/app/documents` con un hogar activo, la
  app llama a `GET /homes/{home_id}/documents` y muestra la lista de documentos
  devuelta por el backend. Los documentos aparecen en el mismo orden que
  devuelve la API.

- [ ] **CA-2 [RF-1, Reactividad]**: Al cambiar el hogar activo en el picker del
  header, `DocumentsListPage` descarta los documentos del hogar anterior y
  recarga inmediatamente con `GET /homes/{nuevo_home_id}/documents`, sin que el
  usuario navegue ni recargue la página. Verificable observando el Signal
  `currentHomeId` y la llamada HTTP resultante en DevTools.

- [ ] **CA-3 [RF-2]**: Si `GET /homes/{home_id}/documents` devuelve `[]` y no
  hay filtro activo, la página muestra el estado vacío con ilustración SVG,
  texto descriptivo y botón "Añadir documento". El FAB también está visible.

- [ ] **CA-4 [RF-3, Filtro Todos]**: Al seleccionar "Todos" en el `IonSegment`,
  se muestran todos los documentos del hogar activo (`allDocuments()`). No se
  realiza nueva llamada HTTP si los datos ya están en el Signal `allDocuments`.

- [ ] **CA-5 [RF-3, Filtro tipo]**: Al seleccionar "Garantías" en el `IonSegment`,
  la lista muestra únicamente los documentos con `doc_type === 'GARANTIA'`,
  aplicando el filtro localmente sobre `allDocuments()`. Los documentos de
  otros tipos quedan ocultos pero no se eliminan del Signal local.

- [ ] **CA-6 [RF-3, Sin resultados para filtro]**: Si al aplicar un filtro de tipo
  no hay documentos que coincidan, la página muestra el mensaje "No hay
  documentos de este tipo" sin SVG de estado vacío, y el FAB continúa visible.

- [ ] **CA-7 [RF-4]**: Al pulsar el FAB en `DocumentsListPage`, se abre
  `DocumentUploadModal` en modo creación con la pestaña "Archivo" activa por
  defecto. El campo "Nombre del documento" está enfocado al abrir el modal.

- [ ] **CA-8 [RF-5, Validación tipo de archivo]**: En el modal, al seleccionar
  un archivo con extensión no permitida (p. ej. `.exe`, `.zip`), se muestra el
  error inline "Tipo de archivo no permitido. Usa PDF, imagen o Word." y el
  botón "Guardar" permanece deshabilitado. No se llama al backend.

- [ ] **CA-9 [RF-5, Validación tamaño]**: Al seleccionar un archivo de más de
  10 MB, se muestra el error inline "El archivo supera el límite de 10 MB." y
  el botón "Guardar" permanece deshabilitado. No se llama al backend.

- [ ] **CA-10 [RF-5, Subida correcta]**: Al seleccionar un PDF válido (≤ 10 MB),
  introducir un nombre y pulsar "Guardar", el modal llama a
  `POST /homes/{home_id}/documents` con `multipart/form-data` que incluye
  el fichero y los metadatos. Tras la respuesta 201, el modal se cierra y el
  nuevo documento aparece al principio de la lista sin recargar la página.

- [ ] **CA-11 [RF-6, Enlace externo]**: Al seleccionar la pestaña "Enlace externo"
  e introducir una URL `https://...` válida y un nombre, al pulsar "Guardar"
  se llama a `POST /homes/{home_id}/documents` con los metadatos sin fichero.
  Tras la respuesta 201, el documento aparece en la lista.

- [ ] **CA-12 [RF-6, Validación URL]**: Si en la pestaña "Enlace externo" se
  introduce una URL que no comienza por `https://` (p. ej. `http://`, `ftp://`,
  texto sin esquema), se muestra el error "Introduce una URL válida (https://...)"
  y el botón "Guardar" permanece deshabilitado.

- [ ] **CA-13 [RF-7, Badge Vence pronto]**: Un documento cuya `warranty_expires`
  sea hoy o en los próximos 30 días muestra el badge ámbar con texto "Vence pronto"
  tanto en la tarjeta de la lista como en la página de detalle. El badge tiene
  `role="status"` y `aria-label="Vence en menos de 30 días"`.

- [ ] **CA-14 [RF-7, Badge Vencido]**: Un documento cuya `warranty_expires` sea
  anterior a la fecha actual muestra el badge terracota con texto "Vencido" tanto
  en la lista como en el detalle. El badge tiene `role="status"` y
  `aria-label="Documento vencido"`.

- [ ] **CA-15 [RF-7, Sin badge]**: Un documento sin `warranty_expires` o con
  `warranty_expires` a más de 30 días en el futuro no muestra ningún badge de
  caducidad en la lista ni en el detalle.

- [ ] **CA-16 [RF-8]**: Al pulsar un documento de la lista, la app navega a
  `/app/documents/:docId`. El header de `DocumentDetailPage` muestra el nombre
  del documento y el botón de retroceso navega a `/app/documents`.

- [ ] **CA-17 [RF-9, Descarga]**: Al pulsar "Descargar" en `DocumentDetailPage`,
  el botón muestra un spinner y queda deshabilitado mientras se realiza la
  llamada `GET /documents/{id}/download`. La petición incluye el header
  `Authorization: Bearer <token>` (añadido por `JwtInterceptor`). Tras recibir
  el Blob, el navegador inicia la descarga del archivo.

- [ ] **CA-18 [RF-10, Edición]**: Al pulsar el botón "Editar" en
  `DocumentDetailPage`, se abre `DocumentUploadModal` en modo edición con
  nombre, tipo y fecha de caducidad pre-rellenados. Al guardar, se llama a
  `PATCH /documents/{id}` y los campos actualizados se reflejan en la página
  de detalle sin recargar.

- [ ] **CA-19 [RF-11, Eliminación]**: Al pulsar "Eliminar documento" en
  `DocumentDetailPage`, se muestra un `IonAlert` con título "Eliminar documento"
  y el nombre del documento en la descripción. Al confirmar, se llama a
  `DELETE /documents/{id}`. Tras la respuesta 204, la app navega a
  `/app/documents` y el documento ya no aparece en la lista.

- [ ] **CA-20 [RF-12, Error 404 en detalle]**: Si `GET /documents/{id}` devuelve
  404, `DocumentDetailPage` muestra un `IonToast` "El documento no existe o fue
  eliminado." y navega automáticamente a `/app/documents`.

- [ ] **CA-21 [RF-12, Error 5xx]**: Si `POST /homes/{home_id}/documents` devuelve
  500, el modal muestra `IonToast` "Se produjo un error. Inténtalo de nuevo." y
  permanece abierto. No se añade ningún documento a la lista local.

- [ ] **CA-22 [RF-12, Error 413]**: Si `POST /homes/{home_id}/documents` devuelve
  413 (backend rechaza por tamaño), el modal muestra `IonToast` "El fichero
  supera el tamaño máximo permitido." y permanece abierto.

- [ ] **CA-23 [RF-13, Accesibilidad — FAB]**: El FAB de "Añadir documento" en
  `DocumentsListPage` tiene `aria-label="Añadir documento"`. El icono interior
  tiene `aria-hidden="true"`.

- [ ] **CA-24 [RF-13, Accesibilidad — listas]**: La lista de documentos en
  `DocumentsListPage` tiene `role="list"` y cada elemento tiene `role="listitem"`.
  Verificable con un lector de pantalla (VoiceOver en iOS o TalkBack en Android).

- [ ] **CA-25 [RF-13, Accesibilidad — modal]**: Al abrir `DocumentUploadModal`, el
  foco recae automáticamente en el input "Nombre del documento". Al cerrarlo,
  el foco retorna al elemento que lo abrió (FAB o botón "Editar"). Los errores
  inline tienen `role="alert"` y están enlazados con `aria-describedby` al
  input correspondiente.

- [ ] **CA-26 [RF-13, Accesibilidad — contraste]**: Los badges de caducidad
  cumplen ratio de contraste >= 4.5:1 con su color de fondo. El badge ámbar
  (`#F2CC8F`) sobre blanco: verificar con DevTools antes de publicar;
  si el ratio es insuficiente, usar el texto en oscuro (`#2D2D2D`) sobre el
  fondo ámbar.

- [ ] **CA-27 [Seguridad — descarga]**: La descarga del fichero se realiza
  exclusivamente vía `HttpClient` con el Bearer token inyectado por el
  interceptor. No se genera ni se expone ninguna URL firmada ni URL pública
  del fichero. La URL temporal `blob:` se libera con `URL.revokeObjectURL()`
  a los 100 ms de haberse usado.

- [ ] **CA-28 [Build]**: `ng lint`, `tsc --noEmit` y
  `ng build --configuration production` terminan con código de salida 0 tras
  implementar la feature.

---

## 6. Plan de tests

| RF | Archivo de test | Nombre de test | Verificacion en navegador |
|----|-----------------|----------------|--------------------------|
| RF-1 | `documents.service.spec.ts` | `test_loadDocuments_calls_get_homes_documents_endpoint` | Navegar a `/app/documents`; verificar en DevTools Network la llamada a `GET /homes/{id}/documents` |
| RF-1 | `documents-list.component.spec.ts` | `test_shows_documents_for_active_home` | La lista muestra los nombres de los documentos devueltos por el mock |
| RF-1 (reactividad) | `documents-list.component.spec.ts` | `test_reloads_documents_when_active_home_changes` | Cambiar hogar en el picker; verificar que `loadDocuments` se invoca con el nuevo `homeId` |
| RF-2 | `documents-list.component.spec.ts` | `test_shows_empty_state_when_no_documents` | Mock que devuelve `[]`; verificar SVG, texto y botón CTA visibles |
| RF-3 | `documents-list.component.spec.ts` | `test_filter_returns_only_matching_doc_type` | Establecer `activeFilter('GARANTIA')`; `filteredDocuments()` solo contiene `GARANTIA` |
| RF-3 | `documents-list.component.spec.ts` | `test_filter_all_returns_all_documents` | `activeFilter(null)`; `filteredDocuments()` igual a `allDocuments()` |
| RF-3 | `documents-list.component.spec.ts` | `test_filter_does_not_trigger_http_call` | Cambiar filtro con docs en memoria; verificar que `DocumentsService.loadDocuments$` no se llama de nuevo |
| RF-5 | `document-upload-modal.component.spec.ts` | `test_file_type_validation_rejects_disallowed_extension` | Simular `onFileChange` con archivo `.exe`; `fileError()` no es null |
| RF-5 | `document-upload-modal.component.spec.ts` | `test_file_size_validation_rejects_over_10mb` | Simular archivo de 11 MB; `fileError()` contiene mensaje de tamaño |
| RF-5 | `document-upload-modal.component.spec.ts` | `test_file_validation_accepts_pdf_under_10mb` | Simular PDF de 2 MB; `fileError()` es null; `form.value.file` tiene valor |
| RF-6 | `document-upload-modal.component.spec.ts` | `test_url_validation_rejects_http_scheme` | `external_url = 'http://ejemplo.com'`; control inválido |
| RF-6 | `document-upload-modal.component.spec.ts` | `test_url_validation_rejects_non_url_string` | `external_url = 'no es una url'`; control inválido |
| RF-6 | `document-upload-modal.component.spec.ts` | `test_url_validation_accepts_valid_https` | `external_url = 'https://ejemplo.com'`; control válido |
| RF-7 | `document.model.spec.ts` | `test_computeExpiryStatus_returns_expired_for_past_date` | `computeExpiryStatus('2020-01-01')` → `'expired'` |
| RF-7 | `document.model.spec.ts` | `test_computeExpiryStatus_returns_expiring_soon_for_date_within_30_days` | Fecha = hoy + 15 días → `'expiring-soon'` |
| RF-7 | `document.model.spec.ts` | `test_computeExpiryStatus_returns_ok_for_date_over_30_days` | Fecha = hoy + 45 días → `'ok'` |
| RF-7 | `document.model.spec.ts` | `test_computeExpiryStatus_returns_none_for_null` | `computeExpiryStatus(null)` → `'none'` |
| RF-7 | `document.model.spec.ts` | `test_computeExpiryStatus_returns_expiring_soon_for_today` | Fecha = hoy → `'expiring-soon'` |
| RF-8 | `documents-list.component.spec.ts` | `test_tapping_document_navigates_to_detail` | Simular clic en ítem; verificar llamada a `router.navigate` con `/app/documents/{id}` |
| RF-9 | `documents.service.spec.ts` | `test_downloadDocument_calls_get_with_blob_response_type` | Mock `HttpClient`; verificar `responseType: 'blob'` en la petición |
| RF-9 | `document-detail.component.spec.ts` | `test_download_button_shows_spinner_while_downloading` | `downloading()` = true durante la suscripción; spinner visible |
| RF-10 | `documents.service.spec.ts` | `test_updateDocument_calls_patch_documents_id` | Mock `HttpClient`; verificar método PATCH y body `{ name, doc_type, warranty_expires }` |
| RF-10 | `document-upload-modal.component.spec.ts` | `test_form_prefilled_in_edit_mode` | Pasar `doc` como input; `form.value.name === doc.name`, etc. |
| RF-11 | `documents.service.spec.ts` | `test_deleteDocument_calls_delete_documents_id` | Mock `HttpClient`; verificar URL `DELETE /documents/{id}` |
| RF-11 | `document-detail.component.spec.ts` | `test_delete_navigates_to_list_after_success` | Mock `deleteDocument$` que devuelve `void`; verificar navegación a `/app/documents` |
| RF-12 | `documents-list.component.spec.ts` | `test_shows_toast_on_load_error` | Mock `loadDocuments$` que lanza error; verificar `ToastController.create` invocado |
| RF-12 | `document-detail.component.spec.ts` | `test_navigates_to_list_on_404` | Mock `getDocument$` con 404; verificar navegación a `/app/documents` |
| RF-13 | `documents-list.component.spec.ts` | `test_fab_has_aria_label_add_document` | `expect(fab.ariaLabel).toBe('Añadir documento')` |
| RF-13 | `document-upload-modal.component.spec.ts` | `test_error_messages_have_role_alert` | Los `p` de error tienen `role="alert"` y `aria-describedby` en el input correcto |

---

## 7. Riesgos / preguntas abiertas

- [ ] **Enlace externo — contrato con el backend:** el backend solo expone
  `POST /homes/{home_id}/documents` con `multipart/form-data` y espera un
  `file`. Para el modo "Enlace externo", el implementer debe decidir con el
  equipo de backend: (a) enviar el `FormData` sin campo `file` y que el backend
  acepte la creación sin adjunto guardando la URL en un campo adicional
  `external_url`, o (b) guardar la URL como parte del campo `name` usando un
  prefijo convencional. **Decisión bloqueante:** sin acuerdo previo con backend,
  el modal no puede finalizar el POST en modo enlace externo. Recomendación:
  añadir campo `external_url` al modelo del backend (opción a).

- [ ] **`GET /documents/{id}` no aparece en el contrato inicial:** el listado
  solo devuelve `DocumentResponse[]`. Si `DocumentDetailPage` necesita los datos
  del documento al hacer deep-link (navegación directa a
  `/app/documents/:docId`), requiere `GET /documents/{id}`. Confirmar con el
  equipo de backend que este endpoint está disponible (aparece referenciado en
  los endpoints de la tarea pero debe verificarse que responde los mismos campos
  que `DocumentResponse`).

- [ ] **Nombre del archivo al descargar:** `DocumentResponse` no incluye el
  nombre del fichero original ni su extensión. El atributo `download` del `<a>`
  temporal usará `doc.name` como nombre de descarga. Si el backend devuelve el
  `Content-Disposition: attachment; filename="..."`, el navegador puede
  sobreescribir el nombre. Confirmar comportamiento esperado con el equipo de
  backend y ajustar si fuera necesario.

- [ ] **Vista previa del documento en la app:** para el MVP, la descarga abre el
  fichero en el navegador nativo o la app de archivos del sistema operativo. Si
  en post-MVP se requiere vista previa en línea (especialmente para PDFs), se
  evaluará el uso de `pdf.js` o un `IonModal` con `<object>` o `<iframe>` y una
  Blob URL. Esto queda fuera del alcance actual.

- [ ] **Filtro server-side vs. client-side:** el filtro se aplica siempre
  localmente sobre `allDocuments` (Signal). Si el número de documentos por
  hogar es grande en producción, una llamada server-side con `?doc_type=...`
  sería más eficiente y se puede activar en post-MVP sin cambiar la API del
  servicio (el parámetro `docType?` ya está en `loadDocuments$`).

- [ ] **Comportamiento con `doc.home_id === null`:** el backend permite que un
  documento tenga `home_id: null` (documentos de ítem, no de hogar). El frontend
  de esta feature solo gestiona documentos con `home_id` definido. Si la lista
  `GET /homes/{home_id}/documents` devuelve documentos con `home_id: null`, el
  comportamiento está indefinido. Confirmar con backend que este caso no ocurre.

- [ ] **Tests con `ModalController` en Jest:** igual que en la feature 6,
  `ModalController` y `AlertController` deben mockearse en `TestBed`.
  Reutilizar el patrón de mock de la feature 6 o confirmar el patrón con el
  equipo antes de implementar.

- [ ] **Contraste del badge ámbar:** el color `#F2CC8F` sobre fondo blanco
  (`#FFFFFF`) puede no alcanzar el ratio 4.5:1 de WCAG AA. El implementer debe
  verificarlo con DevTools o una herramienta de contraste y, si falla, usar texto
  oscuro (`#2D2D2D`) sobre fondo ámbar o ajustar el color del badge. Documentado
  en CA-26.

---

## 8. Consideraciones de seguridad

### Descarga autenticada (CA-27)

El fichero adjunto nunca se expone mediante una URL pública. El acceso a
`GET /documents/{id}/download` requiere el Bearer token. El `JwtInterceptor`
lo inyecta automáticamente porque la petición se realiza mediante `HttpClient`
y la URL comienza con `environment.apiUrl` (whitelist de dominio, PROJECT.md §8).

La URL temporal `blob:` se genera en el cliente con `URL.createObjectURL()` y
se libera con `URL.revokeObjectURL()` a los 100 ms. En ningún momento la URL
firmada o el contenido del fichero se almacena en `localStorage`, `sessionStorage`
ni en ningún Signal persistente entre navegaciones.

### Validación de URLs de enlace externo (CA-12)

El campo `external_url` acepta solo URLs con esquema `https://`. El validador
de formulario reactivo rechaza esquemas como `http://`, `javascript:`, `data:`
y cadenas sin esquema. El valor del formulario (ya validado) se usa solo como
dato de texto enviado al backend en el cuerpo de la petición; nunca se pasa
directamente a `[href]`, `window.open()` ni a ninguna variante de
`DomSanitizer.bypassSecurityTrust*`.

Si en una iteración futura se añade un botón "Abrir enlace" en
`DocumentDetailPage`, el valor del `name` o `external_url` procedente del
backend debe re-validarse en el frontend antes de usarlo como `href` o pasarlo
a `Browser.open()` de Capacitor.

### Control de acceso

Los documentos son recursos del hogar. El backend verifica que el usuario
autenticado es miembro del hogar antes de servir cualquier documento (403 si
no lo es). El frontend no implementa lógica de roles para esta feature: todos
los miembros del hogar tienen los mismos permisos de lectura, escritura y
eliminación de documentos en el MVP.

### Validación de entradas en formulario

| Campo | Validaciones client-side | Qué hace el backend si falla |
|-------|--------------------------|------------------------------|
| `name` | `required`, `maxLength(200)` | 422 Unprocessable Entity |
| `doc_type` | Enum `DocType` o null — opcional | 422 si valor desconocido |
| `warranty_expires` | Formato `YYYY-MM-DD` vía `type="date"` — opcional | 422 si formato incorrecto |
| `file` (modo archivo) | Lista blanca de extensiones + validación `file.type` contra lista blanca MIME + ≤ 10 MB — requerido en modo archivo | 413 si supera límite del servidor; 422 si tipo no permitido |
| `external_url` (modo enlace) | Patrón `^https://` — requerido en modo enlace | 422 si URL inválida |

Si el backend devuelve 422, la UI muestra `IonToast` "Datos inválidos.
Comprueba los campos e inténtalo de nuevo." sin revelar el detalle interno del
error de validación del servidor.

### IDOR — verificación delegada al backend (G-S4)

El frontend no implementa comprobaciones de IDOR. La verificación de que el
documento pertenece a un hogar del usuario autenticado es responsabilidad
exclusiva del backend (responde 404 si no hay acceso). Si el usuario navega
manualmente a `/app/documents/<id-ajeno>`, el backend devuelve 403/404 y el
frontend muestra `IonToast` con "Documento no encontrado." y navega a
`/app/documents`.

### Validación MIME client-side (G-S1)

En el `DocumentUploadModal`, además de validar la extensión del fichero, se
valida `file.type` contra la lista blanca de tipos MIME permitidos:
`['application/pdf', 'image/jpeg', 'image/png', 'image/webp',
'application/msword',
'application/vnd.openxmlformats-officedocument.wordprocessingml.document']`.
Si `file.type` no está en la lista o está vacío, se muestra el error "Tipo
de fichero no permitido." sin enviar la petición. El backend sigue siendo la
barrera definitiva con validación por magic bytes.

### Rate limiting

No se implementa throttling en el frontend para esta feature. El backend es
responsable de limitar el abuso (p. ej., múltiples subidas de fichero
consecutivas). Si el backend devuelve 429, la UI lo trata como cualquier otro
error 4xx y muestra `IonToast` "Demasiadas solicitudes. Inténtalo más tarde."
