# Arquitectura — Arnés + capas del producto

## 1. Arnés (siempre en la raíz)

El **arnés** es la capa de gobierno spec-first. Vive en la raíz del repo y **no
es código de producto**:

```
specs/  feature_list.json  progress/  docs/  .claude/  init.sh  scripts/
```

Flujo: `specs/PROJECT.md` define **qué capas de código** existirán → cada
feature implementa **una** capa (`package` en `feature_list.json`).

## 2. Capas de producto (plantilla — rellenar en feature 1)

&gt; Sustituye este bloque cuando el `architect` complete `specs/PROJECT.md`.
&gt; Ejemplo ilustrativo (monorepo clásico):

```
                    ┌─────────────────┐
                    │  &lt;admin&gt;/       │
                    │  (panel web)    │
                    └────────┬────────┘
                             │
┌──────────────┐             │             ┌──────────────┐
│  &lt;mobile&gt;/  │─────────────┼────────────►│  &lt;api&gt;/      │
│  (cliente)   │             │             │  (API)       │
└──────────────┘             │             └──────┬───────┘
                             │                    ▼
                             │              &lt;persistencia&gt;
                             └──────────────────┘
```

Cada capa tendrá su carpeta en la raíz (p. ej. `api/`, `admin/`) con
`init.sh` + `docs/` cuando se scaffoldée.

## 3. Principios transversales

1. **Spec antes que código** — contrato en `specs/<feature>/spec.md`.
2. **Una feature `in_progress`** — acotada a un `package`.
3. **Contratos explícitos** — API, eventos o UI documentados en el spec.
4. **Verificación** — `./init.sh` en verde antes de cerrar features.

## 4. Qué NO hacer

- No crear un segundo `feature_list.json` en subcarpetas.
- No mezclar dos features en la misma sesión.
- No implementar capas no listadas en `packages[]` sin actualizar el spec global.
