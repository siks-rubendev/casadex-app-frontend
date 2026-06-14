# Spec del proyecto — &lt;nombre del proyecto&gt;

> **Plantilla.** Primera tarea del arnés. El `architect` (Modo A) rellena este
> documento **con el humano** y siembra `feature_list.json`. Borra esta nota al
> completar.

## 1. Problema y objetivo

&lt;Qué problema resuelve el producto y para quién. 2-4 frases.&gt;

## 2. Usuarios y casos de uso

- &lt;Usuario / rol&gt; → &lt;qué necesita hacer&gt;

## 3. Alcance del MVP

&lt;Capacidades mínimas que aportan valor, agrupadas como quieras (por dominio,
por canal, etc.). No hace falta seguir backend/backoffice/app — define **tus**
capas.&gt;

## 4. No-objetivos (fuera de alcance)

- &lt;no-objetivo 1&gt;

## 5. Capas del repositorio → `packages[]` + carpetas

Define **qué partes de código** tendrá este repo. Ejemplos (elige los que
apliquen; puedes inventar otros nombres):

| Capa (package) | Carpeta sugerida | Stack / rol |
|----------------|------------------|-------------|
| `api` | `api/` | NestJS, REST, persistencia |
| `admin` | `admin/` | Angular + PrimeNG, panel interno |
| `mobile` | `mobile/` | Ionic Vue, app de campo |
| `worker` | `worker/` | Jobs, colas, batch |
| … | … | … |

**Salida obligatoria del architect:**

1. Rellenar la tabla anterior (solo las capas que entren en el MVP).
2. Actualizar [`docs/architecture.md`](../docs/architecture.md) con diagrama y
   principios.
3. Escribir en `feature_list.json` → `"packages": ["…", "…"]`.
4. Cada feature del roadmap con `"package": "<nombre>"` coherente con la tabla.

## 6. Restricciones

&lt;Plazos, normativa, integraciones externas…&gt;

## 7. Roadmap de features → siembra `feature_list.json`

| id | name | package | Qué entrega (1 línea) |
|----|------|---------|------------------------|
| 1 | define_project_spec | — | Este documento + packages[] |
| 2 | &lt;feature&gt; | &lt;package&gt; | &lt;…&gt; |

## 8. Preguntas abiertas

- [ ] &lt;decisión pendiente&gt;
