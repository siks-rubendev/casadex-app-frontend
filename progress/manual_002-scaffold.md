# Pruebas manuales — Feature 2: scaffold

| Camp | Valor |
|------|-------|
| Data | 2026-06-14 |
| Package | `app` |
| Spec | `specs/002-scaffold/spec.md` |
| Report impl | [`progress/impl_002-scaffold.md`](./impl_002-scaffold.md) |

## Prerequisitos

- Node.js v24+ y npm instalados
- Chrome instalado (para inspeccionar DevTools)
- Directorio de trabajo: `frontend/` del paquete
- Iniciar servidor de desarrollo: `npx ng serve` (puerto por defecto 4200)
- No se requiere backend activo para los stubs de esta feature

```bash
cd /Users/ruben.padilla.mateu/Development/FullStack/casadex-app/frontend
npx ng serve
```

## Escenarios

| # | RF | Escenario | Pasos | Resultado esperado |
|---|-----|-----------|-------|-------------------|
| M-1 | RF-1 | App arranca sin errores | Abrir http://localhost:4200, revisar Console | Consola limpia, 5 tabs visibles |
| M-2 | RF-2 | 5 tabs navegables | Pulsar cada tab | Cada tab muestra texto stub identificativo |
| M-3 | RF-3 | Rutas /auth/* sin tabs | Ir a /auth/login y /auth/register | Stub visible, sin barra de tabs |
| M-4 | RF-4 | Redirect desde / | Abrir http://localhost:4200/ | URL cambia a /app/home |
| M-5 | RF-5 | JWT whitelist en Network | Inspeccionar Network de Google Fonts | No llevan header Authorization |
| M-6 | RF-9 | ngsw-worker.js en dist | ng build production + ls www/ | Archivos ngsw-worker.js y ngsw.json presentes |
| M-7 | RF-10 | Tokens CSS en :root | DevTools > Computed > --color-primary | #E07A5F y demas tokens visibles |
| M-8 | RF-11 | Fuente Plus Jakarta Sans | DevTools > Computed > font-family en tab label | 'Plus Jakarta Sans' |

## Detalle por escenario

### M-1 — App arranca sin errores (RF-1)

1. Abrir terminal: `npx ng serve`
2. Esperar mensaje `Local: http://localhost:4200/`
3. Abrir Chrome en `http://localhost:4200`
4. Abrir DevTools (F12) > pestana Console
5. Verificar que no hay errores en rojo
6. Verificar que la barra de tabs inferior con 5 tabs es visible

**Resultado esperado:** Consola limpia. Los 5 tabs (Inicio, Estancias, Documentos, Mantenimiento, Gastos) son visibles en la parte inferior.

---

### M-2 — 5 tabs navegables (RF-2)

1. Con la app en `http://localhost:4200` (redirigido a `/app/home`)
2. Verificar que el tab "Inicio" muestra texto "Dashboard (stub)"
3. Pulsar tab "Estancias" -> URL /app/rooms, muestra "Estancias (stub)"
4. Pulsar tab "Documentos" -> URL /app/documents, muestra "Documentos (stub)"
5. Pulsar tab "Mantenimiento" -> URL /app/tasks, muestra "Mantenimiento (stub)"
6. Pulsar tab "Gastos" -> URL /app/expenses, muestra "Gastos (stub)"
7. Verificar en Console que no hay errores de routing

**Resultado esperado:** Cada tab muestra su texto identificativo. La barra de tabs permanece visible en todos.

---

### M-3 — Rutas /auth/* sin layout de tabs (RF-3)

1. En la barra de URL escribir: `http://localhost:4200/auth/login`
2. Verificar que muestra "Login (stub)" sin barra de tabs inferior
3. Navegar a `http://localhost:4200/auth/register`
4. Verificar que muestra "Registro (stub)" sin barra de tabs

**Resultado esperado:** Las rutas de autenticacion muestran el stub pero NO la barra IonTabBar.

---

### M-4 — Redirect automatico desde / (RF-4)

1. Abrir `http://localhost:4200/` en Chrome
2. Observar la URL en la barra del navegador

**Resultado esperado:** La URL cambia automaticamente a `http://localhost:4200/app/home`.

---

### M-5 — JWT whitelist (RF-5)

1. Abrir DevTools > Network
2. Filtrar por "XHR" o "Fetch"
3. Observar las peticiones a `fonts.googleapis.com`
4. Verificar que NO tienen header `Authorization`

**Resultado esperado:** Las peticiones a dominios externos no llevan Authorization. Verificado tambien por unit tests 1 y 2.

---

### M-6 — PWA: ngsw-worker.js en dist (RF-9)

```bash
cd /Users/ruben.padilla.mateu/Development/FullStack/casadex-app/frontend
npx ng build --configuration production
ls www/ | grep ngsw
```

**Resultado esperado:**
```
ngsw-worker.js
ngsw.json
```

---

### M-7 — Tokens CSS del tema Bitacora en :root (RF-10)

1. Con la app en `http://localhost:4200`
2. DevTools > Elements > seleccionar `<html>`
3. Panel derecho > Computed > buscar `--color-primary`
4. Verificar: `--color-primary: #E07A5F`, `--color-secondary: #3D405B`, `--color-accent: #81B29A`, `--color-warning: #F2CC8F`, `--color-background: #FAF7F2`, `--color-surface: #FFFFFF`

**Resultado esperado:** Todas las custom properties del tema "Bitacora" son visibles en `:root`.

---

### M-8 — Fuente Plus Jakarta Sans (RF-11)

1. Con la app en `http://localhost:4200`
2. DevTools > Elements
3. Seleccionar el label de un tab (ej. "Inicio")
4. Computed > buscar `font-family`
5. Verificar que incluye `Plus Jakarta Sans`

**Resultado esperado:** `font-family: 'Plus Jakarta Sans', system-ui, sans-serif` o similar con Plus Jakarta Sans como primera fuente.

## Notas

- El backend no es necesario para esta feature; todos los componentes son stubs estaticos
- El Service Worker solo se activa en produccion (`ng build --configuration production`), no en `ng serve`
- Los tests automaticos (RF-5 a RF-8) se verifican con: `npx ng test --watch=false --browsers=ChromeHeadless`
- La fuente Plus Jakarta Sans requiere conexion a internet para cargarse desde Google Fonts
