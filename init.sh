#!/usr/bin/env bash
# init.sh — Verificación del paquete frontend
set -u
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[0;33m'; NC='\033[0m'
ok()   { printf "${GREEN}[OK]${NC}    %s\n" "$1"; }
warn() { printf "${YELLOW}[WARN]${NC}  %s\n" "$1"; }
fail() { printf "${RED}[FAIL]${NC}  %s\n" "$1"; }

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
EXIT_CODE=0

echo "── 1. Archivos base del paquete ────────────────────────"
for f in CLAUDE.md AGENTS.md feature_list.json progress/current.md docs/architecture.md docs/conventions.md CHECKPOINTS.md specs/PROJECT.md; do
  if [ -f "$f" ]; then ok "Existe $f"; else fail "Falta $f"; EXIT_CODE=1; fi
done

echo ""
echo "── 2. feature_list.json ────────────────────────────────"
python3 - <<'PY'
import json, sys
from pathlib import Path

path = Path("feature_list.json")
valid = {"pending", "spec_ready", "in_progress", "done", "blocked"}
try:
    data = json.loads(path.read_text(encoding="utf-8"))
    packages = set(data.get("packages") or [])
    in_progress = [f for f in data["features"] if f.get("status") == "in_progress"]
    if len(in_progress) > 1:
        print(f"[FAIL]  {len(in_progress)} features in_progress (máximo 1)")
        sys.exit(1)
    for f in data["features"]:
        if f.get("status") not in valid:
            print(f"[FAIL]  Estado inválido feature {f['id']}: {f.get('status')}")
            sys.exit(1)
        pkg = f.get("package")
        if pkg and packages and pkg not in packages:
            print(f"[FAIL]  package inválido feature {f['id']}: {pkg}")
            sys.exit(1)
    pkg_note = f"packages: {', '.join(sorted(packages))}" if packages else "packages: pendiente (define en specs/PROJECT.md)"
    print(f"[OK]    feature_list.json ({len(data['features'])} features, {pkg_note})")
except Exception as e:
    print(f"[FAIL]  feature_list.json: {e}")
    sys.exit(1)
PY
[ $? -ne 0 ] && EXIT_CODE=1

echo ""
echo "── 3. Gates de stack (si existen) ─────────────────────"
FOUND_GATES=0
# Node/pnpm/npm
if [ -f "package.json" ] && command -v node >/dev/null 2>&1; then
  FOUND_GATES=1
  if [ -f "pnpm-lock.yaml" ] && command -v pnpm >/dev/null 2>&1; then
    pnpm run lint 2>&1 | tail -3 && ok "pnpm lint OK" || { fail "pnpm lint FALLÓ"; EXIT_CODE=1; }
    pnpm run build 2>&1 | tail -3 && ok "pnpm build OK" || { fail "pnpm build FALLÓ"; EXIT_CODE=1; }
    pnpm test --run 2>&1 | tail -3 && ok "pnpm test OK" || { warn "pnpm test: revisar"; }
  fi
fi
# Python/uv
if [ -f "pyproject.toml" ] && (command -v uv >/dev/null 2>&1 || command -v python3 >/dev/null 2>&1); then
  FOUND_GATES=1
  uv run ruff check . 2>&1 | tail -3 && ok "ruff OK" || { fail "ruff FALLÓ"; EXIT_CODE=1; }
  uv run mypy . 2>&1 | tail -3 && ok "mypy OK" || { fail "mypy FALLÓ"; EXIT_CODE=1; }
  uv run pytest 2>&1 | tail -3 && ok "pytest OK" || { fail "pytest FALLÓ"; EXIT_CODE=1; }
fi
[ $FOUND_GATES -eq 0 ] && warn "Sin scaffold de código — normal en template nuevo; el architect define el stack."

echo ""
echo "── 4. Resumen ──────────────────────────────────────────"
if [ $EXIT_CODE -eq 0 ]; then
  ok "Paquete frontend listo. Siguiente: Claude Code → «define el spec del proyecto»."
else
  fail "Paquete frontend NO listo. Corrige antes de avanzar."
fi
exit $EXIT_CODE
