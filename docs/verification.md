# Verificación — Monorepo Guimed

## Regla de oro

El agente **demuestra** que funciona; no afirma "debería ir".

## Nivel 0 — Arnés (siempre)

```bash
./init.sh   # raíz: gobierno + init de cada paquete
```

## Por paquete

### backend/

```bash
cd backend && ./init.sh
```

- ESLint, `pnpm run build`, `pnpm run test:e2e` (Jest + Supertest, SQLite in-memory).
- Features API: e2e HTTP + proves manuals a `progress/manual_<feature>.md`.

### backoffice/

```bash
cd backoffice && ./init.sh
```

- lint, format, typecheck, Karma, build.
- Cambios de UI: `pnpm start` + passos a `progress/manual_<feature>.md`.

### app/

```bash
cd app && ./init.sh
```

- lint, test, build según scaffold Ionic Vue.
- UI: `ionic serve` o preview en dispositivo/emulador documentado en `progress/`.

## Cierre de feature

1. `./init.sh` raíz en verde.
2. Cada `RF-n` del spec con test o evidencia.
3. Reviewer `APPROVED` en `progress/review_<feature>.md`.
4. Entrada en `progress/history.md`.
5. `./scripts/feature-close.sh <id>-<name>` — `done` en `feature_list.json` + commit
   Conventional Commits del paquete, specs y `progress/` de la feature.
