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
