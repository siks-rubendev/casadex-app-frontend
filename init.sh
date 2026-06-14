#!/usr/bin/env bash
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
        print(f"[FAIL]  {len(in_progress)} features in_progress (maximo 1)")
        sys.exit(1)
    for f in data["features"]:
        if f.get("status") not in valid:
            print(f"[FAIL]  Estado invalido feature {f['id']}: {f.get('status')}")
            sys.exit(1)
        pkg = f.get("package")
        if pkg and packages and pkg not in packages:
            print(f"[FAIL]  package invalido feature {f['id']}: {pkg}")
            sys.exit(1)
    pkg_note = f"packages: {', '.join(sorted(packages))}" if packages else "packages: pendiente"
    print(f"[OK]    feature_list.json ({len(data['features'])} features, {pkg_note})")
except Exception as e:
    print(f"[FAIL]  feature_list.json: {e}")
    sys.exit(1)
PY
[ $? -ne 0 ] && EXIT_CODE=1

echo ""
echo "── 3. Gates de stack Angular ───────────────────────────"
if [ -f "package.json" ] && command -v node >/dev/null 2>&1; then
  if [ ! -d "node_modules" ]; then
    warn "node_modules ausente — ejecutando npm install"
    npm install --legacy-peer-deps 2>&1 | tail -3
  fi

  echo "==> ng lint"
  npx ng lint 2>&1 | tail -5 && ok "ng lint OK" || { fail "ng lint FALLO"; EXIT_CODE=1; }

  echo "==> tsc --noEmit"
  npx tsc --noEmit 2>&1 | tail -5 && ok "tsc OK" || { fail "tsc FALLO"; EXIT_CODE=1; }

  echo "==> ng test (headless, single run)"
  npx ng test --watch=false --browsers=ChromeHeadless 2>&1 | tail -10 && ok "ng test OK" || { fail "ng test FALLO"; EXIT_CODE=1; }

  echo "==> ng build (production)"
  npx ng build --configuration production 2>&1 | tail -5 && ok "ng build OK" || { fail "ng build FALLO"; EXIT_CODE=1; }
else
  warn "Sin scaffold de codigo Angular"
fi

echo ""
echo "── 4. Resumen ──────────────────────────────────────────"
if [ $EXIT_CODE -eq 0 ]; then
  ok "Paquete frontend listo."
else
  fail "Paquete frontend NO listo. Corrige antes de avanzar."
fi
exit $EXIT_CODE
