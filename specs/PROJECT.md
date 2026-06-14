# Spec del proyecto — Bitácora del Hogar (frontend)

> Spec de proyecto del paquete `frontend`. Generado por el `architect` (Modo A).
> Aprobado por el humano antes de sembrar features.

## 1. Problema y objetivo

Los propietarios e inquilinos carecen de un lugar centralizado donde registrar
todo lo relativo a su vivienda: documentos legales, garantías, gastos recurrentes,
tareas de mantenimiento y el inventario de cada habitación. La información vive
dispersa en carpetas físicas, notas, correos y hojas de cálculo, lo que genera
olvidos costosos (garantías caducadas, averías no previstas, gastos desconocidos).

**Bitácora del Hogar** es la app que actúa como manual de instrucciones y
cuaderno de bitácora del hogar: un único punto de verdad que evoluciona con la
vivienda. El objetivo del paquete `frontend` es entregar una PWA en Angular +
Ionic que cubra los cuatro pilares del MVP con una UX nativa móvil desde el
navegador, lista para empaquetarse con Capacitor en una fase posterior.

## 2. Usuarios y casos de uso

- **Propietario** → registra escrituras, seguros y datos clave del inmueble;
  lleva el historial de reformas y mejoras por estancia; controla los gastos
  recurrentes de la comunidad e hipoteca.
- **Inquilino** → guarda contratos de arrendamiento y facturas de suministros;
  registra compras del hogar y su lista de deseos por habitación; revisa qué
  tareas de mantenimiento tiene pendientes.
- **Ambos** → consultan el dashboard para ver de un vistazo las tareas de
  mantenimiento próximas y los gastos que vencen este mes; gestionan varios
  hogares desde la misma cuenta (ej.: vivienda habitual + segunda residencia).

## 3. Alcance del MVP

### Pilar 0 — Autenticación y selección de hogar

- Registro e inicio de sesión con email + contraseña.
- Almacenamiento seguro del JWT y renovación silenciosa vía interceptor.
- Selector de hogar activo en el header/menú: todo el contenido de la app
  fluye del hogar seleccionado.
- Creación y renombrado de hogares; gestión básica de miembros.

### Pilar 1 — Manual Digital (Ficha Técnica)

- Listado de documentos del hogar: garantías, contratos, escrituras, seguros.
- Filtrado por tipo de documento y búsqueda por texto.
- Subida de archivo (PDF, imagen) o enlace externo.
- Campo de fecha de vencimiento/garantía con alerta visual cuando se acerca.

### Pilar 2 — Proyectos por Estancias

- Lista de estancias del hogar activo (salon, cocina, dormitorio, baño…).
- Al acceder a una estancia: pestañas **Inventario** (COMPRADO) y
  **Wishlist** (WISHLIST).
- Cada ítem tiene: nombre, precio, enlace, imagen opcional, notas.
- Formulario de alta/edición de ítem desde cada pestaña.

### Pilar 3 — Mantenimiento Preventivo

- Lista de tareas recurrentes asociadas al hogar (ej.: "Revisar caldera —
  cada 12 meses").
- Frecuencia expresada en meses; fecha de última ejecución → cálculo
  automático de próxima fecha.
- Indicador visual de estado: **al día** / **por vencer** (≤ 30 días) /
  **vencida**.
- Acción "Marcar como realizada" actualiza la fecha de última ejecución.
- Sin gamificación (puntos, insignias, rachas).

### Pilar 4 — Gastos Recurrentes y Puntuales

- **Plantillas** (`recurring_expenses`): CRUD de gastos fijos con importe
  esperado, día de cobro y categoría (comunidad, hipoteca, suministros…).
- **Transacciones** (`expenses`): registro de pagos reales vinculados a una
  plantilla o independientes, con fecha y estado pagado/pendiente.
- Vista de historial mensual: agrupación por mes con suma total.
- Vista "Próximos": gastos que vencen en los próximos 30 días.

## 4. No-objetivos (fuera de alcance en MVP)

- OAuth / inicio de sesión social (Google, Apple…).
- Notificaciones push (APNs, FCM).
- Renderizado del lado servidor (SSR / Angular Universal).
- Empaquetado nativo con Capacitor (se pospone a una fase post-MVP).
- Estado global con NgRx, Akita o similar.
- Tema oscuro (se decide en pregunta abierta).
- Selector de idioma visible en la UI (se decide en pregunta abierta).
- Sincronización offline / caché persistente (Service Worker de datos).
- Adjuntos almacenados localmente en el dispositivo.
- Informes o exportaciones en PDF/Excel.

## 5. Capas del repositorio → `packages[]` + carpetas

El paquete `frontend` contiene **una única capa de código de producto**: la SPA
Angular + Ionic.

| Capa (package) | Carpeta raíz del paquete | Stack / rol |
|----------------|--------------------------|-------------|
| `app` | `src/` | Angular + Ionic, SPA, PWA |

### Estructura interna de `src/app/`

```
src/
└── app/
    ├── core/                  # Servicios singleton, guards, interceptors
    │   ├── auth/              # AuthService, guards de ruta (authed, guest)
    │   ├── interceptors/      # JwtInterceptor (inyección de Bearer token)
    │   ├── home-context/      # HomeContextService (hogar activo, signal)
    │   └── api/               # Servicios HTTP base (RxJS + HttpClient)
    ├── shared/                # Componentes, pipes y directivas reutilizables
    │   ├── components/        # IonCard wrapper, status-badge, empty-state…
    │   ├── pipes/             # date-ago, currency-es…
    │   └── directives/        # long-press, swipe-to-delete…
    ├── features/              # Feature-slices con lazy loading
    │   ├── auth/              # Login, registro
    │   ├── homes/             # Gestión de hogares y miembros
    │   ├── rooms/             # Estancias e ítems (inventario/wishlist)
    │   ├── documents/         # Documentos y garantías
    │   ├── tasks/             # Tareas de mantenimiento
    │   └── expenses/          # Plantillas y transacciones de gasto
    └── layout/                # Shell de la app
        ├── tabs/              # IonTabs + rutas raíz
        └── header/            # Header con selector de hogar activo
```

## 6. Restricciones

| Restricción | Detalle |
|-------------|---------|
| **Framework** | Angular (versión latest estable) + Ionic Framework |
| **Componentes** | Angular Standalone Components; prohibido NgModule salvo que Ionic lo requiera internamente |
| **Estado reactivo** | Angular Signals para estado local y compartido entre componentes hermanos; RxJS para llamadas HTTP (HttpClient) |
| **Lazy loading** | Cada feature-slice se carga bajo demanda mediante `loadComponent` / `loadChildren` en el router |
| **Auth** | JWT Bearer token. Interceptor HTTP inyecta el header. Sin OAuth en MVP |
| **PWA** | `@angular/pwa` + Service Worker activado para caché de assets (shell). Sin sync de datos offline en MVP |
| **Accesibilidad** | WCAG 2.1 AA obligatorio. El agente `accessibility` audita cada feature antes de `spec_ready` |
| **i18n** | Solo ES en MVP. Strings en archivos de traducción (`@ngx-translate` o Angular i18n) para facilitar añadir idiomas |
| **Backend** | API REST FastAPI. CORS configurado. Sin proxy de desarrollo más allá del `angular.json` proxy |
| **Tests** | Unit tests con Jest (o Karma/Jasmine según scaffolding Ionic); E2E diferido a post-MVP |

## 7. Roadmap de features → siembra `feature_list.json`

| id | name | package | Qué entrega |
|----|------|---------|-------------|
| 1 | define_project_spec | — | Este documento + packages[] sembrado |
| 2 | scaffold | app | Proyecto Angular+Ionic inicializado: routing, PWA config, HttpClient, interceptor JWT, tema visual base, estructura de carpetas |
| 3 | auth_ui | app | Pantallas login y registro, guards de ruta (authed/guest), almacenamiento seguro del token |
| 4 | homes_management | app | Crear hogar, selector de hogar activo en header, renombrar, gestión de miembros |
| 5 | rooms_and_items | app | Lista de estancias, detalle con tabs Inventario/Wishlist, formularios de ítem (alta/edición/borrado) |
| 6 | documents | app | Listado filtrable de documentos, upload/enlace externo, detalle con fecha de vencimiento |
| 7 | maintenance_tasks | app | Lista de tareas recurrentes con indicadores de estado, formulario, acción "marcar como realizada" |
| 8 | expenses_templates | app | CRUD de plantillas de gastos recurrentes (recurring_expenses) |
| 9 | expenses_transactions | app | Registro de transacciones reales, historial mensual, marcar como pagado, vista "Próximos" |
| 10 | dashboard | app | Resumen de tareas próximas/vencidas y gastos que vencen en los próximos 30 días |

## 8. Arquitectura de seguridad (decisiones de proyecto)

Incorporadas tras la auditoría del `guard` (2026-06-14).

### Almacenamiento del JWT (G-S1 resuelto)

- **Access token:** guardado en memoria (Angular Signal en `AuthService`). No persiste
  entre recargas de página; el usuario obtiene uno nuevo silenciosamente via refresh.
- **Refresh token:** NO manejado por el frontend directamente. El backend lo emite como
  cookie `HttpOnly; Secure; SameSite=Strict` en `POST /auth/login` y la renueva en
  `POST /auth/refresh`. El navegador la envía automáticamente; JS no puede leerla.
- **Implicación en UX:** una recarga de página requiere un refresh silencioso al arrancar
  la app. Si el refresh falla (cookie expirada/revocada), se redirige a `/auth/login`.
- **Implicación CSRF:** con `SameSite=Strict`, la cookie no se envía en peticiones
  cross-site. No se necesita token CSRF adicional.

### JwtInterceptor — Whitelist de dominio (G-S2 resuelto)

El `JwtInterceptor` **solo añade el header `Authorization: Bearer`** cuando la URL de
la petición comienza con `environment.apiUrl`. Cualquier petición a dominios externos
(imágenes, enlaces de usuario, CDNs) sale sin el token. Esto es criterio de aceptación
obligatorio de la feature `scaffold` (id=2).

### Refresh silencioso — Protección anti-bucle (G-S5 resuelto)

El interceptor mantiene un flag `isRefreshing` (BehaviorSubject). Si ya hay un refresh en
curso, las peticiones 401 adicionales se encolan y se reintentan cuando el refresh
resuelve, en lugar de lanzar nuevas llamadas a `/auth/refresh`. Las rutas `/auth/*`
quedan excluidas del manejo de 401 para prevenir recursión.

## 9. Decisiones de implementación (cerradas)

- [x] **Tema visual** — Diseño "fresco" y acogedor, alejado del look corporativo.
  Ver sección 9 para el sistema de diseño completo.
- [x] **Selector de idioma en MVP** — Oculto hasta que exista un segundo idioma.
  Los strings irán en archivos de traducción desde el inicio para no bloquear la
  internacionalización futura.
- [x] **Tamaño máximo de adjunto** — 10 MB. El frontend valida el tamaño antes
  de enviar y muestra un mensaje de error amigable si se supera.
- [x] **Estrategia de renovación de token** — El backend emite access token +
  refresh token (refresh almacenado en DB). El interceptor HTTP intercepta
  respuestas 401, intenta el refresh silencioso, y solo redirige al login si el
  refresh también falla.

## 9. Sistema de diseño — Tema "Bitácora"

### Filosofía visual
Cálido, hogareño y ligeramente artesanal. La app debe sentirse como un **cuaderno
de notas bien diseñado**, no como un dashboard de empresa. Referencias de
inspiración: Notion (claridad), Bear (tipografía cuidada), Things 3 (fluidez),
paletas de interiores nórdicos.

### Paleta de color

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-primary` | `#E07A5F` | Terracota cálido — botones principales, FABs, iconos activos |
| `--color-primary-shade` | `#C4624A` | Estado pressed/hover del primario |
| `--color-primary-tint` | `#F2A08E` | Fondos suaves, chips, badges |
| `--color-secondary` | `#3D405B` | Azul pizarra oscuro — texto principal, nav activa |
| `--color-secondary-tint` | `#6B6F8C` | Texto secundario, subtítulos |
| `--color-accent` | `#81B29A` | Verde salvia — estado "al día", confirmaciones, éxito |
| `--color-warning` | `#F2CC8F` | Ámbar — "por vencer", alertas suaves |
| `--color-danger` | `#E07A5F` | (mismo que primary) — errores, "vencida" con opacidad |
| `--color-background` | `#FAF7F2` | Blanco roto / crema — fondo general de la app |
| `--color-surface` | `#FFFFFF` | Tarjetas, modales, inputs |
| `--color-surface-alt` | `#F0EDE8` | Fondos de sección, separadores |
| `--color-text` | `#2D2D2D` | Texto principal |
| `--color-text-muted` | `#8A8A8A` | Texto de apoyo, placeholders |

### Tipografía
- **Fuente principal:** `Plus Jakarta Sans` (Google Fonts) — moderna, legible,
  con personalidad sin ser extravagante.
- **Fuente secundaria / mono:** `JetBrains Mono` — solo para datos numéricos
  (importes, fechas) cuando se necesite alineación tabular.
- Escala tipográfica basada en la escala de Ionic + ajuste de `--ion-font-family`.

### Forma y espacio
- Radio de bordes generoso: `--ion-border-radius: 16px` en tarjetas, `12px` en
  inputs, `8px` en chips.
- Sombras suaves y cálidas (`box-shadow: 0 2px 12px rgba(45,45,45,0.08)`).
- Espaciado interior amplio para sensación "aireada".
- Iconos: Ionicons (ya incluidos en Ionic) — estilo `outline` por defecto,
  `filled` para estado activo.

### Patrones de UI recurrentes
- **Tarjeta de item** (`IonCard`): borde izquierdo coloreado según estado
  (verde=al día, ámbar=por vencer, terracota=vencido), título en negrita,
  subtítulo en color muted.
- **FAB** (`IonFab`): color primario (terracota), siempre en la esquina inferior
  derecha para acciones de creación.
- **Estado vacío:** ilustración SVG sencilla + texto + botón de acción. Nunca
  una lista vacía sin guía.
- **Tabs:** iconos outline + label corto. Tab activa con color secondary
  (pizarra), no primary, para no saturar con terracota.
- **Selector de hogar en header:** chip/badge con el nombre del hogar activo +
  icono de casa. Al pulsarlo, abre un `IonActionSheet` o modal con la lista de
  hogares del usuario.
