# Contrato — UI Spec (UI-Interpreter)

> Artefacto generado por `.claude/agents/ui-interpreter.md`. Consumido por
> `architect` (al redactar `spec.md`) e `implementer` (contrato visual).

## Ubicaciones

| Alcance | Markdown | JSON | Imágenes fuente |
|---------|----------|------|-----------------|
| App global | `specs/APP-DESIGN.md` | `specs/APP-DESIGN.ui-spec.json` (opcional) | `specs/assets/design/` |
| Backoffice global | `specs/BACKOFFICE-DESIGN.md` | `specs/BACKOFFICE-DESIGN.ui-spec.json` (opcional) | `specs/assets/design/backoffice/` |
| Por feature | `specs/<NNN>-<name>/ui-spec.md` | `specs/<NNN>-<name>/ui-spec.json` | referencia a assets globales |

Plantilla: `specs/_TEMPLATE/ui-spec.md`.

## Secciones obligatorias (Markdown)

1. Mapa de pantallas (ruta ↔ captura ↔ feature)
2. Jerarquía de componentes (árbol + tabla)
3. Paleta y tipografía (hex + mapeo a tokens `--guimed-*`)
4. Layout (Flexbox/Grid por región)
5. Flujos de interacción y estados
6. Detalle por pantalla (con `![…](…)`)
7. Observaciones de accesibilidad
8. Preguntas abiertas

## Esquema JSON (`ui-spec.json`)

El `ui-interpreter` genera un JSON junto al markdown para parsing automático.

```json
{
  "meta": {
    "package": "app | backoffice",
    "feature": "NNN-name | null",
    "generatedAt": "ISO-8601",
    "sourceImages": ["specs/assets/design/01-login.png"]
  },
  "screens": [
    {
      "id": "login",
      "title": "Login",
      "route": "/login",
      "screenshot": "specs/assets/design/01-login.png",
      "relatedFeature": "010-app_auth"
    }
  ],
  "componentTree": {
    "root": "LoginPage",
    "children": [
      {
        "name": "LoginPage",
        "type": "page",
        "children": [
          { "name": "GuiMedLogo", "type": "component", "children": [] },
          { "name": "LoginForm", "type": "component", "children": [] }
        ]
      }
    ]
  },
  "designTokens": {
    "colors": [
      {
        "role": "primary",
        "detected": "#66C7FE",
        "token": "--guimed-blue-primary",
        "framework": { "ionic": "--ion-color-primary" }
      }
    ],
    "typography": [
      {
        "role": "body",
        "family": "Roboto",
        "weight": 400,
        "size": "16px",
        "colorToken": "--guimed-grey-dark"
      }
    ],
    "radii": [
      { "role": "button", "value": "50px", "token": "--guimed-radius-button" }
    ]
  },
  "layouts": [
    {
      "region": "page",
      "display": "flex",
      "direction": "column",
      "align": "center",
      "justify": "center",
      "gap": "24px",
      "notes": "login centrado vertical"
    }
  ],
  "interactions": [
    {
      "screenId": "login",
      "element": "button#submit",
      "label": "Entrar",
      "events": ["click"],
      "states": {
        "default": { "enabled": true },
        "loading": { "spinner": true, "disabled": true },
        "error": { "ariaLive": "polite", "messageRef": "login-error" }
      }
    }
  ],
  "openQuestions": [
    "Comportamiento del enlace '¿Olvidaste la contraseña?' no visible en mockup"
  ]
}
```

## Integración en el flujo

```text
mockups → ui-interpreter → APP/BACKOFFICE-DESIGN.md (+ ui-spec.json)
                        ↘ specs/<feature>/ui-spec.md (si acotado)
         architect lee UI spec → spec.md (RF + criterios)
         implementer lee ambos → código + tests
```

## Respuesta en chat (UI-Interpreter)

Una sola línea:

```text
done -> specs/APP-DESIGN.md (+ ui-spec.json)
```
