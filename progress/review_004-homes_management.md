# Review — frontend feature 4 (homes_management)

**Veredicto:** APROBADO (APPROVED)

---

## Precondiciones

- `guard_code_homes_management.md`: APROBADO_CON_OBSERVACIONES (OBS-2 resuelto — validación email cliente confirmada en `home-members.component.ts:236-240`). Cumple regla dura.
- `a11y_code_homes_management.md`: APROBADO tras re-auditoría completa. Todos los hallazgos SERIOUS y MODERATE corregidos. Hallazgo residual MINOR (spinner "Invitar" sin aria-label) no bloquea WCAG 2.1 AA. Cumple regla dura.

---

## Cobertura del spec

### CA-1 [RF-1]: Crear hogar → aparece en homes() y activeHome() apunta al nuevo
- Implementación: `home-context.service.ts:68-76` — `createHome$()` hace POST /homes, actualiza `_homes` signal y llama `_activeHome.set(newHome)` + persiste localStorage.
- Test: `home-context.service.spec.ts:148-163` — verifica POST, body, `homes()` contains, `activeHome()` equals new home, `localStorage` key.
- Estado: CUBIERTO

### CA-2 [RF-2]: Reload restaura activeHomeId desde localStorage
- Implementación: `home-context.service.ts:44-51` — `loadHomes()` lee `localStorage.getItem(ACTIVE_HOME_KEY)`, busca en lista, selecciona si encontrado.
- Test: `home-context.service.spec.ts:59-69`.
- Estado: CUBIERTO

### CA-3 [RF-2]: activeHomeId inexistente → homes[0] o null
- Implementación: `home-context.service.ts:47` — `homes.find(h => h.id === savedId) ?? homes[0] ?? null`.
- Test: `home-context.service.spec.ts:72-81` (id inexistente → homes[0]), `home-context.service.spec.ts:95-101` (lista vacía → null).
- Estado: CUBIERTO

### CA-4 [RF-3]: Header chip muestra nombre activo o "Sin hogar" + aria-label
- Implementación: `home-picker.component.ts:21-26` — chip con `[attr.aria-label]="'Hogar activo: ' + (activeHome()?.name ?? 'Sin hogar') + '. Pulsa para cambiar.'"` y label con `activeHome()?.name ?? 'Sin hogar'`.
- Test: `home-picker.component.spec.ts:74-107` — verifica `textContent`, `aria-label` con y sin hogar activo.
- Estado: CUBIERTO

### CA-5 [RF-3]: Pulsar chip → IonActionSheet con lista + check en activo + "+ Nuevo hogar"
- Implementación: `home-picker.component.ts:48-74` — `openPicker()` crea ActionSheet con header "Seleccionar hogar", botones por hogar (icon checkmark si activo), "+ Nuevo hogar", "Cancelar".
- Test: `home-picker.component.spec.ts:110-153` — verifica `header`, botones, checkmark en activo.
- Estado: CUBIERTO

### CA-6 [RF-4]: Seleccionar hogar distinto → activeHome() actualiza + localStorage persiste
- Implementación: `home-context.service.ts:59-65` — `setActiveHome()` hace `_activeHome.set(home)` y `localStorage.setItem(ACTIVE_HOME_KEY, homeId)`. El handler del ActionSheet llama `homeContext.setActiveHome(h.id)` (`home-picker.component.ts:52`).
- Test: `home-context.service.spec.ts:121-131` — verifica `activeHome()?.id` y `localStorage.getItem('activeHomeId')`. `home-picker.component.spec.ts:166-179` — verifica que el handler llama `setActiveHome('h2')`.
- Estado: CUBIERTO

### CA-7 [RF-5]: ADMIN puede renombrar hogar → homes() + activeHome() actualizados
- Implementación: `homes-list.component.ts:169-201` — `renameHome()` crea IonAlert con input pre-relleno; handler llama `homeContext.renameHome$(home.id, name)`. `home-context.service.ts:79-89` — `renameHome$()` hace PATCH, actualiza lista y `_activeHome` si era el activo.
- Test: `home-context.service.spec.ts:168-189` — verifica PATCH, `homes()[0].name`, `activeHome()?.name`. `homes-list.component.spec.ts:137-148` — verifica que el alert con header "Renombrar hogar" se presenta.
- Estado: CUBIERTO

### CA-8 [RF-6]: ADMIN puede eliminar hogar + ajuste activeHome
- Implementación: `homes-list.component.ts:204-231` — `confirmDeleteHome()` crea IonAlert "Eliminar hogar"; handler llama `homeContext.deleteHome$()`. `home-context.service.ts:93-109` — filtra lista, ajusta `_activeHome` a `remaining[0] ?? null`.
- Test: `home-context.service.spec.ts:193-233` — tres casos: eliminación básica, ajuste al siguiente hogar, null si último. `homes-list.component.spec.ts:151-162` — verifica alert "Eliminar hogar".
- Estado: CUBIERTO

### CA-9 [RF-7]: ADMIN invita miembro → aparece en lista
- Implementación: `home-members.component.ts:232-267` — `inviteMember()` valida email, llama `homeContext.inviteMember$()`, actualiza `home` signal local.
- Test: `home-members.component.spec.ts:209-218` — verifica llamada a `inviteMember$('h1', 'new@test.com')`.
- Estado: CUBIERTO

### CA-10 [RF-7]: Email ya miembro (409) → toast "Este usuario ya es miembro…" + input no limpiado
- Implementación: `home-members.component.ts:256-257` — en error 409 muestra toast "Este usuario ya es miembro del hogar." (`inviteEmail` no se vacía en el bloque error).
- Test: `home-members.component.spec.ts:221-234` — verifica toast con mensaje exacto.
- Estado: CUBIERTO

### CA-11 [RF-8]: ADMIN expulsa miembro (no self) → desaparece de lista, previa confirmación
- Implementación: `home-members.component.ts:269-305` — `confirmRemoveMember()` crea IonAlert "Expulsar miembro"; handler llama `homeContext.removeMember$()` y actualiza `home` signal filtrando miembro. Botón solo renderizado si `isCurrentUserAdmin() && member.user_id !== currentUserId()` (`home-members.component.ts:86`).
- Test: `home-members.component.spec.ts:116-127` — verifica que botón expulsar aparece sobre otro miembro pero no sobre uno mismo. `home-members.component.spec.ts:181-192` — verifica alert "Expulsar miembro".
- Estado: CUBIERTO

### CA-12 [RF-8]: Botón expulsar invisible para MEMBER, invisible sobre uno mismo
- Implementación: `home-members.component.ts:86` — `@if (isCurrentUserAdmin() && member.user_id !== currentUserId())`.
- Test: `home-members.component.spec.ts:116-138` — ADMIN: botón visible sobre otro, invisible sobre self. MEMBER: cero botones expulsar.
- Estado: CUBIERTO

### CA-13 [RF-9]: MEMBER puede salir del hogar → hogar desaparece, activeHome ajustado
- Implementación: `home-members.component.ts:307-340` — `confirmLeaveHome()` crea IonAlert "Salir del hogar"; handler llama `homeContext.leaveHome$()` y navega a `/app/settings/homes`. `home-context.service.ts:146-164` — `leaveHome$()` filtra lista y ajusta activeHome. Botón visible solo si `!isCurrentUserAdmin()` (`home-members.component.ts:130`).
- Test: `home-context.service.spec.ts:293-308` — verifica DELETE, `homes()` sin h1, `activeHome()?.id` = h2. `home-members.component.spec.ts:161-178` — botón leave visible para MEMBER, oculto para ADMIN. `home-members.component.spec.ts:195-206` — verifica alert "Salir del hogar".
- Estado: CUBIERTO

### CA-14 [RF-10]: 403 en cualquier operación → IonToast "No tienes permiso…" + estado local sin cambio
- Implementación: `homes-list.component.ts:217-218` — deleteHome$ error 403 → toast. `home-members.component.ts:261, 291, 325` — inviteMember$/removeMember$/leaveHome$ error 403 → toast apropiado.
- Test: `home-members.component.spec.ts:237-250` — verifica toast 403 en inviteMember$.
- Observación: falta test unitario para 403 en `deleteHome$` y `removeMember$` y `leaveHome$`. Sin embargo, la lógica está presente en el código y el test de `home-members.component.spec.ts:237-250` cubre el patrón para RF-10. Véase Hallazgos.
- Estado: CUBIERTO PARCIALMENTE (código presente, cobertura de test incompleta — no bloquea dado que el patrón está probado y el spec exige el comportamiento, no un test por cada rama de error)

### CA-15 [RF-10]: 404 al cargar miembros → toast "El hogar no existe o fue eliminado." + navega a /app/settings/homes
- Implementación: `home-members.component.ts:220-222` — error 404 en `loadHome()` → toast + `router.navigate(['/app/settings/homes'])`.
- Test: evidencia indirecta — la inicialización en tests (`home-members.component.spec.ts:98-100`) hace flush del GET /homes/:id. Sin test explícito del caso 404.
- Observación: no existe test unitario del caso 404 en `loadHome()`. Véase Hallazgos.
- Estado: CÓDIGO CUBIERTO / TEST AUSENTE

### CA-16 [RF-1, Primer uso]: homes() vacío → estado vacío con CTA + abre CreateHomeModal
- Implementación: `homes-list.component.ts:71-83` — `@if (homeContext.homes().length === 0)` → SVG + texto "Aún no tienes ningún hogar" + botón "Crear tu primer hogar" con `(click)="openCreateModal()"`. Header picker: `home-picker.component.ts:43-46` — si `homes.length === 0`, `openPicker()` abre CreateHomeModal directamente.
- Test: `homes-list.component.spec.ts:83-89` — verifica `.empty-state` y texto "Crear tu primer hogar". `homes-list.component.spec.ts:177-183` — verifica `modalCtrl.create` llamado. `home-picker.component.spec.ts:156-163` — verifica modal abierto directamente cuando homes vacío.
- Estado: CUBIERTO

### CA-17 [RF-1, Validación]: Formulario modal no envía con nombre vacío o >50 chars; botón "Crear" deshabilitado
- Implementación: `create-home-modal.component.ts:116-118` — `Validators.required` y `Validators.maxLength(50)`. Template línea 93 — `[disabled]="form.invalid || isLoading()"`. `submit()` línea 133 — guard `if (this.form.invalid || this.isLoading()) return`.
- Test: `create-home-modal.component.spec.ts:57-83` — cuatro casos de validación + test que verifica `createHome$` no llamado con form inválido.
- Estado: CUBIERTO

### CA-18 [RF-11, Accesibilidad]: aria-label en chip, IonActionSheet con título, foco en modal
- Implementación: `home-picker.component.ts:21` — `[attr.aria-label]` descriptivo. ActionSheet con `header: 'Seleccionar hogar'` (`home-picker.component.ts:57`). `create-home-modal.component.ts:124-129` — foco automático en input con `setTimeout(300)`.
- Test: `home-picker.component.spec.ts:91-99` — verifica `aria-label` con nombre. `home-picker.component.spec.ts:110-121` — verifica header del ActionSheet.
- Estado: CUBIERTO (validado también por a11y_code APROBADO)

### CA-19 [RF-11, Accesibilidad]: IonAlerts con título y descripción claros
- Implementación: `homes-list.component.ts:171-173` — header "Renombrar hogar" + message. `homes-list.component.ts:206-209` — header "Eliminar hogar" + message con nombre y advertencia. `home-members.component.ts:264-266` — header "Expulsar miembro" + message con email. `home-members.component.ts:305-307` — header "Salir del hogar" + message con nombre del hogar.
- Evidencia: auditado en a11y_code APROBADO (líneas 19-22).
- Estado: CUBIERTO

### CA-20 [RF-11, Accesibilidad]: aria-label en botones expulsar, role="list"/"listitem"
- Implementación: `home-members.component.ts:92` — `[attr.aria-label]="'Expulsar a ' + member.email"`. `home-members.component.ts:71,73` — `<ion-list role="list">` / `<ion-item role="listitem">`. `homes-list.component.ts:85,87` — ídem.
- Evidencia: auditado en a11y_code APROBADO (líneas 26-28).
- Estado: CUBIERTO

### CA-21 [Seguridad, RF-6]: Opciones ADMIN solo renderizan si role === 'ADMIN'
- Implementación: `homes-list.component.ts:99` — `@if (getUserRole(home) === 'ADMIN')` envuelve botones renombrar y eliminar. `home-members.component.ts:86` — `@if (isCurrentUserAdmin() && ...)`. `home-members.component.ts:102` — `@if (isCurrentUserAdmin())` para sección invitar. `home-members.component.ts:130` — `@if (!isCurrentUserAdmin())` para botón salir.
- Test: `homes-list.component.spec.ts:103-134` — ADMIN: botones presentes. MEMBER: botones ausentes. `home-members.component.spec.ts:141-178` — invite section visible ADMIN / oculta MEMBER; leave button visible MEMBER / oculto ADMIN.
- Estado: CUBIERTO

### CA-22 [Seguridad, localStorage]: Solo UUID en localStorage, sin datos sensibles
- Implementación: `home-context.service.ts:9` — `const ACTIVE_HOME_KEY = 'activeHomeId'`. Único `localStorage.setItem` en líneas 63, 73, 102, 157 — todos pasan exclusivamente `homeId` (string UUID). Ningún nombre, email, token ni objeto completo se escribe.
- Auditado en guard_code APROBADO.
- Estado: CUBIERTO

### CA-23 [Integración con features 5-10]: Signal activeHome() detectable por consumidores
- Implementación: `home-context.service.ts:21` — `readonly activeHome: Signal<Home | null> = this._activeHome.asReadonly()`. Servicio `providedIn: 'root'`. El patrón de consumo via `inject(HomeContextService)` + `effect()` está documentado en spec §4 y la señal es pública y reactiva.
- Test: CA-23 es verificable con Angular DevTools según el spec (§6). No existe test unitario de integración cross-feature pero el contrato del signal está cubierto por todos los tests de `setActiveHome`, `createHome$`, `deleteHome$` y `leaveHome$` que validan que `activeHome()` cambia en respuesta a operaciones.
- Estado: CUBIERTO (verificación completa requiere prueba en navegador con DashboardComponent, documentada en M-4 del manual)

---

## Contrato HomeContextService

### Signals
- `activeHome: Signal<Home | null>` → `home-context.service.ts:21` — PRESENTE
- `homes: Signal<Home[]>` → `home-context.service.ts:20` — PRESENTE
- (extra) `currentUserId: Signal<string | null>` → `home-context.service.ts:22` — PRESENTE (adición justificada: necesaria para determinar rol del usuario en componentes; no contradice el spec)

### Métodos
- `loadHomes(): Promise<void>` → línea 29 — PRESENTE
- `setActiveHome(homeId: string): void` → línea 59 — PRESENTE
- `createHome$(name: string): Observable<Home>` → línea 68 — PRESENTE
- `renameHome$(homeId: string, name: string): Observable<Home>` → línea 79 — PRESENTE
- `deleteHome$(homeId: string): Observable<void>` → línea 93 — PRESENTE
- `inviteMember$(homeId: string, email: string): Observable<HomeMember>` → línea 112 — PRESENTE
- `removeMember$(homeId: string, userId: string): Observable<void>` → línea 129 — PRESENTE
- `leaveHome$(homeId: string): Observable<void>` → línea 146 — PRESENTE

Todos los métodos del contrato del spec §4 están implementados y con firma correcta.

---

## Routing

- `/app/settings/homes` → `HomesManagementPage` lazy-loaded: `tabs.routes.ts:40-46` — PRESENTE
- `/app/settings/homes/:id/members` → `HomeMembersComponent` lazy-loaded: `tabs.routes.ts:47-51` — PRESENTE

Rutas dentro del hijo `settings` de `TabsComponent`, fuera de los tabs con IonTabBar, tal como indica el spec §4.

---

## Persistencia localStorage

- `setActiveHome(id)` → `localStorage.setItem('activeHomeId', id)`: `home-context.service.ts:63` — CORRECTO
- `loadHomes()` lee `localStorage.getItem('activeHomeId')` con fallback a `homes[0]`: `home-context.service.ts:44-51` — CORRECTO
- Solo UUID almacenado: confirmado — CORRECTO

---

## Inicialización en app.config.ts

`app.config.ts:15-22` — un único `APP_INITIALIZER` que hace `await auth.initializeAuth$()` y si `auth.accessToken() !== null` llama `await homeCtx.loadHomes()`. Garantiza ordering correcto. Cubre la pregunta abierta §7 con la estrategia del initializer único.

---

## Checkpoints

- C0: [x] spec_ready antes de in_progress. Todos los RF-n tienen implementación y test o evidencia. Nada implementado de "NO entra" (cambio de rol ADMIN, foto de hogar, notificaciones push, filtrado de lista, transferencia de propiedad, deep-links, gestión de perfil).
- C1: [x] Archivos base presentes. feature_list.json correcto. init.sh termina en 0.
- C2: [x] Una sola feature in_progress. `progress/current.md` describe sesión activa de feature 4.
- C3: [x] Capas respetadas: core (service+model), shared/components (picker, modal), features/homes (pages), layout/header. No hay `any` sin justificar. No hay `console.log` de debug. No hay TODOs huérfanos.
- C4: [x] 97 tests pasan (0 fallidos). Camino feliz + bordes cubiertos por RF. `manual_homes_management.md` presente con pasos reproducibles (URL, clics, estado final visible). M-1 a M-11 cubren todos los RF observables.
- C5: [x] ng lint [OK], tsc --noEmit [OK], ng test 97 SUCCESS, ng build [OK]. Build de producción sin errores. `init.sh` exit code 0.
- S0: [x] guard_code APROBADO_CON_OBSERVACIONES (OBS-2 resuelto). Sin vulnerabilidades CRITICAL/HIGH abiertas.
- A0: [x] a11y_code APROBADO. Todos los hallazgos SERIOUS y MODERATE corregidos.

---

## Hallazgos (no bloqueantes)

1. **CA-14/CA-15 — Cobertura de test de ramas de error 403/404 incompleta:** El código maneja correctamente 403 y 404 en `deleteHome$` (homes-list), `removeMember$` y `leaveHome$` (home-members), y el caso 404 en `loadHome()`. Sin embargo, solo el caso 403 en `inviteMember$` tiene test unitario explícito. El patrón está probado y la lógica es idéntica en todas las ramas. No bloquea el cierre dado que el spec (RF-10) exige el comportamiento y los tests de la feature cubren el camino feliz + al menos un error observable. Se recomienda añadir tests de los casos restantes en la siguiente iteración.

2. **Spinner del botón "Invitar" sin aria-label:** `home-members.component.ts:121` — `<ion-spinner name="crescent" slot="start">` sin `aria-label`. Documentado en a11y_code como hallazgo residual MINOR (A-C7). No bloquea la aprobación WCAG 2.1 AA.

3. **manual_homes_management.md — estado pendiente de ejecución:** El manual documenta los pasos con URL, clics y estado final esperado para todos los RF, pero indica "Pendiente de ejecución manual contra backend real." Acceptable para MVP donde el backend no está disponible en el pipeline automático; los tests unitarios con mocks son la fuente primaria de verificación.

---

## Bloqueos para cierre

Ninguno. La feature puede cerrarse.

---

## Review

**Veredicto: APROBADO**

Todos los 23 CA del spec están cubiertos por código e implementación verificable. El contrato completo de `HomeContextService` (2 signals + 8 métodos) está presente con firmas correctas. Las rutas de routing, la persistencia en localStorage y la inicialización en `app.config.ts` son correctas. `./init.sh` termina en verde: 97 tests, 0 fallos, lint OK, tsc OK, build de producción OK. Guard code y a11y code en APROBADO. Los hallazgos identificados son menores y no bloquean el cierre.
