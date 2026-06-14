# Instrucciones para Claude — paquete frontend

> Este paquete forma parte del workspace casadex-app.
> Las reglas de governance (spec-first, rol leader, agentes) se cargan
> automáticamente desde el `CLAUDE.md` del workspace padre.

## Contexto de este paquete

- **Nombre:** `frontend`
- **Feature list:** `./feature_list.json`
- **Specs:** `./specs/`
- **Progress:** `./progress/`
- **Agentes:** `./.claude/agents/`

## Stack de este paquete

- **Framework:** Angular (latest) + Ionic Framework
- **Componentes:** Angular Standalone Components (sin NgModule)
- **Estado:** Angular Signals + RxJS para HTTP
- **Auth:** JWT Bearer token vía `JwtInterceptor`; refresh silencioso
- **PWA:** `@angular/pwa` + Service Worker (shell cache)
- **Tema visual:** "Bitácora" — terracota `#E07A5F`, pizarra `#3D405B`, crema `#FAF7F2`, fuente Plus Jakarta Sans
- **Accesibilidad:** WCAG 2.1 AA (auditado por el agente `accessibility`)
- **i18n:** Solo ES en MVP, preparado para multi-idioma
- **Tests:** Jest (unit); E2E diferido a post-MVP
- **Límite de upload en UI:** 10 MB (validación client-side)

## Reglas específicas

- Solo editas código DENTRO de este directorio.
- El `implementer` trabaja únicamente aquí.
- Los specs van en `./specs/<NNN>-<name>/`.
- El cierre de features usa `./scripts/feature-close.sh`.
