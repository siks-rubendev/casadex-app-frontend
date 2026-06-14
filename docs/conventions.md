# Convenciones — Monorepo Guimed

## Commits (Conventional Commits)

`<tipo>(<scope>): <descripción>`

- **scope** recomendado: `backend`, `backoffice`, `app`, o `specs` para solo documentación.
- Ejemplos: `feat(backoffice): listado de pacientes`, `fix(backend): validación DNI`.

## Features y specs

- IDs de spec: `specs/001-nombre_corto/spec.md` (3 dígitos).
- Nombres de feature en `feature_list.json`: `snake_case`.
- Campo **`package`** obligatorio en cada feature: `backend` | `backoffice` | `app`.

## Ramas y PRs

- Una feature = una rama preferiblemente (`feat/001-health`).
- El CI ejecuta `./init.sh` en raíz; debe estar verde para merge.

## Idioma

- Specs y commits: español o catalán según acuerdo del equipo (consistente).
- Código: nombres en inglés (clases, métodos, rutas API).

## Documentació API (OpenAPI)

- El backend exposa **Swagger UI** a `/api/docs` i l’especificació a `/api/docs-json` (veure `backend/docs/openapi.md`).
- **Tot endpoint nou** al mateix PR ha d’incloure decorators `@nestjs/swagger` al controller i DTOs (`@ApiProperty`).
- El spec de la feature segueix sent el contracte; OpenAPI és la vista viva generada des del codi.
- En tancar una feature `package: backend`, el reviewer comprova que els paths del spec apareixen a `docs-json`.
