# UI Spec — &lt;APP | BACKOFFICE | NNN-name&gt;

> **Plantilla UI-Interpreter.** Borra esta nota al rellenar.
> Generado por el agente `ui-interpreter` a partir de mockups/capturas.

- **Paquete:** `app` | `backoffice`
- **Feature (opcional):** &lt;NNN&gt;-&lt;name&gt;
- **Fuentes visuales:** [`../assets/design/&lt;scope&gt;/`](../assets/design/)
- **Fecha análisis:** &lt;YYYY-MM-DD&gt;
- **JSON machine-readable:** [`./ui-spec.json`](./ui-spec.json)

## 1. Mapa de pantallas

| # | Pantalla | Ruta propuesta | Captura | Feature relacionada |
|---|----------|----------------|---------|---------------------|
| 1 | &lt;…&gt; | `/…` | `01-….png` | &lt;id&gt; `&lt;name&gt;` |

## 2. Jerarquía de componentes

Árbol de componentes propuesto (framework del paquete: Vue/Ionic o Angular).

```
&lt;PageComponent&gt;
├── &lt;AppHeader&gt;           — logo, perfil
├── &lt;SubHeader&gt;           — título, back (opcional)
├── &lt;main&gt;
│   ├── &lt;SearchBar&gt;       — solo UI si MVP
│   └── &lt;CategoryGrid&gt;
│       └── &lt;CategoryTile&gt; × N
└── &lt;footer&gt; (opcional)
```

| Componente | Tipo | Hijos / slots | Notas |
|------------|------|---------------|-------|
| `AppHeader` | layout | logo, actions | Reutilizar si existe en repo |

## 3. Paleta y tipografía

### Colores detectados → tokens del sistema

| Uso visual | Hex detectado | Token Guimed | PrimeNG / Ionic (si aplica) |
|------------|---------------|--------------|-----------------------------|
| Primario | `#66C7FE` | `--guimed-blue-primary` | `--ion-color-primary` |
| Fondo página | `#F5F5F5` | `--guimed-grey-light` | — |

### Tipografía

| Rol | Familia | Peso | Tamaño aprox. | Color |
|-----|---------|------|---------------|-------|
| Título página | Roboto | 700 | 20px | `--guimed-blue-primary` |
| Cuerpo | Roboto | 400 | 16px | `--guimed-grey-dark` |

## 4. Layout (Flexbox / Grid)

| Región | Contenedor | Display | Dirección / columnas | Gap | Notas |
|--------|------------|---------|----------------------|-----|-------|
| Shell | `.admin-shell` | flex | row | — | sidebar fijo + main fluid |
| Content | `.workspace` | grid | 2 cols | 16px | cards categorías |

### Breakpoints (si inferidos)

| Breakpoint | Cambio de layout |
|------------|------------------|
| &lt;768px | sidebar colapsado / overlay |

## 5. Flujos de interacción y estados

### &lt;Pantalla / componente&gt;

| Elemento | Evento | Estado inicial | Estados | Resultado visible |
|----------|--------|----------------|---------|-------------------|
| Botón «Entrar» | click | enabled | loading, disabled | navegación / spinner |
| Campo Usuari | focus | empty | filled, error | borde focus-visible |

### Estados globales de pantalla

| Estado | Qué ve el usuario |
|--------|-------------------|
| Carga | skeleton / spinner centrado |
| Vacío | mensaje + CTA |
| Error | banner o inline con sugerencia |
| Éxito | contenido principal |

## 6. Detalle por pantalla

### Pantalla N — &lt;título&gt;

![&lt;alt descriptivo&gt;](./assets/design/&lt;scope&gt;/0N-&lt;name&gt;.png)

- **Layout:** &lt;resumen&gt;
- **Copy visible:** &lt;textos literales de la captura&gt;
- **Componentes:** &lt;lista&gt;
- **Acciones:** &lt;botones, enlaces&gt;

## 7. Accesibilidad (observaciones)

- [ ] Contraste texto/fondo ≥ 4.5:1 en &lt;…&gt;
- [ ] Focus visible en controles interactivos
- [ ] Labels asociados a inputs visibles

## 8. Preguntas abiertas

- [ ] &lt;ambigüedad visual; no inventar&gt;
