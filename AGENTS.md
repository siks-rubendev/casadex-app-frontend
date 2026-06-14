# AGENTS.md — Mapa de navegación (paquete frontend)

> Punto de entrada para agentes de IA. Divulgación progresiva.

## 1. Antes de empezar

1. `./init.sh` en la raíz de **este paquete**.
2. Lee `specs/PROJECT.md`. Si es plantilla → «define el spec del proyecto».
3. Lee `feature_list.json` (`packages[]` puede estar vacío al inicio).
4. Lee `progress/current.md`.

## 2. Mapa del repositorio

| Ruta | Contenido |
|------|-----------|
| `specs/PROJECT.md` | Visión, **stack del paquete**, roadmap |
| `feature_list.json` | `packages[]` + features de este paquete |
| `docs/architecture.md` | Diagrama y principios (actualizar en feature 1) |
| `.claude/agents/` | Roles (core + ui/a11y opcionales) |
| `.harness/config.json` | Agents activos en este paquete |
| `progress/` | Reports, audits, review |
| `scripts/feature-close.sh` | Cierre `done` + commit |

## 3. Reglas duras

- Spec antes que código (`spec_ready` → implementación).
- Una feature `in_progress`.
- `./init.sh` verde antes de `done`.

## 4. Flujo

```
pending → architect (+ ui-interpreter opc.) → guard (+ a11y opc.) → spec_ready
→ implementer → guard/a11y code → reviewer → feature-close.sh
```

Detalle: [`../docs/HARNESS.md`](../docs/HARNESS.md) (workspace).
