# Arquitectura — paquete frontend (Bitácora del Hogar)

## 1. Diagrama de capas

```
┌─────────────────────────────────────────────────────────┐
│                    PWA / Browser                        │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │               Angular + Ionic SPA                 │  │
│  │                                                   │  │
│  │  ┌─────────────┐  ┌────────────┐  ┌───────────┐  │  │
│  │  │   layout/   │  │ features/  │  │  shared/  │  │  │
│  │  │  tabs       │  │  auth      │  │ components│  │  │
│  │  │  header     │  │  homes     │  │ pipes     │  │  │
│  │  │  (selector  │  │  rooms     │  │ directives│  │  │
│  │  │   hogar)    │  │  documents │  └───────────┘  │  │
│  │  └─────────────┘  │  tasks     │                 │  │
│  │                   │  expenses  │  ┌───────────┐  │  │
│  │                   └────────────┘  │   core/   │  │  │
│  │                                   │  auth svc │  │  │
│  │                                   │  home-ctx │  │  │
│  │                                   │  jwt inter│  │  │
│  │                                   │  api svcs │  │  │
│  │                                   └─────┬─────┘  │  │
│  └─────────────────────────────────────────┼─────────┘  │
│                                            │             │
└────────────────────────────────────────────┼─────────────┘
                                             │ HTTP (JWT Bearer)
                                             ▼
                               ┌─────────────────────────┐
                               │   Backend API (FastAPI)  │
                               │   REST — CORS habilitado │
                               └─────────────────────────┘
```

## 2. Estructura interna de src/app/

```
src/
└── app/
    ├── core/                  # Servicios singleton, guards, interceptors
    │   ├── auth/              # AuthService, guards (authed, guest)
    │   ├── interceptors/      # JwtInterceptor
    │   ├── home-context/      # HomeContextService (signal del hogar activo)
    │   └── api/               # Servicios HTTP por dominio
    ├── shared/                # Componentes, pipes y directivas reutilizables
    │   ├── components/
    │   ├── pipes/
    │   └── directives/
    ├── features/              # Feature-slices con lazy loading
    │   ├── auth/
    │   ├── homes/
    │   ├── rooms/
    │   ├── documents/
    │   ├── tasks/
    │   └── expenses/
    └── layout/
        ├── tabs/              # IonTabs raíz de la app
        └── header/            # Header con selector de hogar
```

## 3. Navegación principal (tabs de Ionic)

| Tab | Ruta | Contenido |
|-----|------|-----------|
| Inicio | `/tabs/dashboard` | Resumen: tareas próximas + gastos que vencen |
| Estancias | `/tabs/rooms` | Lista de estancias → detalle con tabs Inventario/Wishlist |
| Documentos | `/tabs/documents` | Listado filtrable de documentos y garantías |
| Mantenimiento | `/tabs/tasks` | Lista de tareas con indicador al día/por vencer/vencida |
| Gastos | `/tabs/expenses` | Sub-vistas: Plantillas y Transacciones (historial mensual) |
| Ajustes | `/tabs/settings` | Perfil, gestión de hogares, miembros |

Rutas fuera de tabs: `/auth/login`, `/auth/register` (sin layout de tabs).

## 4. Principios de diseño

### Standalone Components
Todos los componentes, directivas y pipes usan la API `standalone: true`. No se
crean NgModules de producto. Los proveedores de core se registran en
`app.config.ts` mediante `provideRouter`, `provideHttpClient`, `provideIonicAngular`.

### Signals para estado reactivo
- `HomeContextService` expone un `signal<Home | null>` con el hogar activo.
  Cualquier componente que consuma datos del hogar activo lee este signal.
- Estado de formulario y listas dentro de cada feature: `signal` + `computed`.
- Las llamadas HTTP siguen siendo `Observable` (RxJS + HttpClient); se convierten
  a signal puntualmente con `toSignal()` cuando conviene al template.

### Lazy loading de rutas
Cada feature-slice se carga bajo demanda con `loadComponent` o `loadChildren`.
El bundle inicial solo incluye el layout de tabs y los guards de auth.

### Interceptor JWT
`JwtInterceptor` (funcional, `HttpInterceptorFn`) lee el token de
`AuthService` y añade `Authorization: Bearer <token>` a todas las peticiones
al dominio de la API. Las rutas públicas (`/auth/*`) se excluyen.

### Multi-hogar
`HomeContextService` almacena el hogar activo como `signal`. Al cambiar de hogar,
los componentes suscritos al signal se re-renderizan automáticamente. Las rutas
no incluyen el `homeId` en la URL (se pasa en los servicios API a través del
contexto).

### PWA
`@angular/pwa` activa el Service Worker para caché de la shell (index.html,
assets, JS/CSS). No hay estrategia de caché de datos de API en MVP.

## 5. Principios transversales

1. **Spec antes que código** — contrato en `specs/<NNN>-<name>/spec.md` antes
   de abrir cualquier feature en `in_progress`.
2. **Una feature `in_progress`** al mismo tiempo — acotada al package `app`.
3. **Contratos explícitos** — endpoints, payloads y contratos de componentes
   documentados en el spec de cada feature.
4. **Accesibilidad WCAG 2.1 AA** — auditoría del agente `accessibility` antes
   de marcar un spec como `spec_ready`.
5. **Verificación** — `./init.sh` en verde antes de cerrar cada feature.

## 6. Qué NO hacer

- No crear NgModules de producto.
- No usar estado global (NgRx, Akita) en MVP.
- No mezclar dos features en la misma sesión de implementación.
- No implementar capas no listadas en `packages[]` sin actualizar `PROJECT.md`.
- No activar SSR (Angular Universal) en MVP.
