# Bitácora histórica

> Append-only. Al cerrar cada feature `done`, añade una entrada con enlace al report.
> No se edita lo ya escrito.

## Formato de entrada

```markdown
### YYYY-MM-DD — Feature <id>: <name> (`<package>`)

- **Report:** [progress/impl_<id>-<name>.md](./impl_<id>-<name>.md)
- **Manual:** [progress/manual_<id>-<name>.md](./manual_<id>-<name>.md)
- **Review:** [progress/review_<id>-<name>.md](./review_<id>-<name>.md) (APPROVED)
- **Resumen:** una línea de qué se entregó
```

### 2026-06-15 — Feature 4: homes_management (`app`)

- **Report:** [progress/impl_004-homes_management.md](./impl_004-homes_management.md)
- **Manual:** [progress/manual_004-homes_management.md](./manual_004-homes_management.md)
- **Review:** [progress/review_004-homes_management.md](./review_004-homes_management.md) (APPROVED)
- **Resumen:** Gestión de hogares y selector activo: HomeContextService con Signals + localStorage, HomePickerComponent en header, CreateHomeModal, HomesManagementPage, HomeMembersComponent (invitar/expulsar/salir), routing /app/settings/homes, WCAG 2.1 AA auditado, 97 tests en verde.

### 2026-06-14 — Feature 3: auth_ui (`app`)

- **Report:** [progress/impl_003-auth_ui.md](./impl_003-auth_ui.md)
- **Manual:** [progress/manual_003-auth_ui.md](./manual_003-auth_ui.md)
- **Review:** [progress/review_003-auth_ui.md](./review_003-auth_ui.md) (APPROVED)
- **Resumen:** Autenticación UI completa: pantallas login/registro con ReactiveForm, AuthService con Signal + refresh silencioso via APP_INITIALIZER, authGuard/guestGuard, JwtInterceptor con withCredentials y exclusión de rutas públicas de auth del Bearer, WCAG 2.1 AA, 40 tests en verde.

### 2026-06-14 — Feature 2: scaffold (`app`)

- **Report:** [progress/impl_002-scaffold.md](./impl_002-scaffold.md)
- **Manual:** [progress/manual_002-scaffold.md](./manual_002-scaffold.md)
- **Review:** [progress/review_002-scaffold.md](./review_002-scaffold.md) (APPROVED)
- **Resumen:** Scaffold Angular 20 + Ionic 8 PWA: estructura `core/features/layout/shared/`, JwtInterceptor funcional con whitelist dominio y anti-bucle refresh, tema "Bitácora" con tokens WCAG AA corregidos, Service Worker, 5 tests en verde.

### 2026-06-15 — Feature 5: design_system (`app`)

- **Report:** [progress/impl_005-design_system.md](./impl_005-design_system.md)
- **Manual:** [progress/manual_005-design_system.md](./manual_005-design_system.md)
- **Review:** [progress/review_005-design_system.md](./review_005-design_system.md) (APPROVED)
- **Resumen:** Reemplazo completo del tema "Bitácora" por el Design System "Warm Home Hybrid": 40+ tokens CSS, tipografía Quicksand + Nunito Sans, botones pill con gradiente, inputs Filled, cards con sombra terracota, chips/badges pill, migración de 5 componentes con colores hardcodeados del tema anterior. WCAG 2.1 AA auditado. ng lint + tsc + ng build en verde.

### 2026-06-16 — Feature 7: documents (`app`)

- **Report:** [progress/impl_007-documents.md](./impl_007-documents.md)
- **Manual:** [progress/manual_007-documents.md](./manual_007-documents.md)
- **Review:** [progress/review_007-documents.md](./review_007-documents.md) (APPROVED)
- **Resumen:** Feature completa de Documentos y Garantías: DocumentsService (CRUD + descarga Blob autenticada), DocumentsListPage con filtro local IonSegment + badges de caducidad + reactividad a hogar activo, DocumentDetailPage con descarga autenticada + edición + eliminación, DocumentUploadModal con modo archivo (validación extensión+MIME+10 MB) y modo enlace externo (validación https://), WCAG 2.1 AA (contraste badge ámbar resuelto, aria-busy/aria-label en spinners), 42 tests en verde, guard_code APPROVED, init.sh verde.
