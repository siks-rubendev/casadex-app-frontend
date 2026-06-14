#!/usr/bin/env bash
# Tanca una feature (review APPROVED → done) i fa commit Conventional Commits.
# Ús: ./scripts/feature-close.sh 004-users_groups
#     ./scripts/feature-close.sh users_groups
# Opcions:
#   --dry-run          mostra accions sense escriure ni commit
#   --message "..."    sobreescriu el missatge de commit
#   --skip-init        no executa ./init.sh (només depuració)

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

DRY_RUN=0
SKIP_INIT=0
COMMIT_MSG=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY_RUN=1; shift ;;
    --skip-init) SKIP_INIT=1; shift ;;
    --message)
      COMMIT_MSG="${2:?--message requires a value}"
      shift 2
      ;;
    -h|--help)
      sed -n '2,8p' "$0" | sed 's/^# //'
      exit 0
      ;;
    --) shift; break ;;
    -*) echo "Unknown option: $1" >&2; exit 1 ;;
    *) break ;;
  esac
done

SLUG="${1:?Usage: $0 [--dry-run] [--message \"...\"] <id>-<name> | <name>}"
export ROOT SLUG DRY_RUN SKIP_INIT COMMIT_MSG

python3 <<'PY'
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Optional

root = Path(os.environ["ROOT"])
slug = os.environ["SLUG"]
dry_run = os.environ["DRY_RUN"] == "1"
skip_init = os.environ["SKIP_INIT"] == "1"
commit_msg_override = os.environ.get("COMMIT_MSG", "").strip()

features_path = root / "feature_list.json"
data = json.loads(features_path.read_text(encoding="utf-8"))


def run(
    cmd: list[str],
    *,
    check: bool = True,
    capture: bool = False,
    cwd: Optional[Path] = None,
) -> subprocess.CompletedProcess:
    if dry_run and cmd[0] in ("git",) and "commit" in cmd:
        print(f"[dry-run] would run (cwd={cwd or root}): {' '.join(cmd)}")
        return subprocess.CompletedProcess(cmd, 0, "", "")
    kwargs = {"cwd": cwd or root, "text": True}
    if capture:
        kwargs["capture_output"] = True
    return subprocess.run(cmd, check=check, **kwargs)


def find_git_root(path: Path) -> Optional[Path]:
    resolved = path.resolve()
    if (resolved / ".git").is_dir():
        return resolved
    return None


def fmt_id(n: int) -> str:
    return f"{n:03d}"


match = None
if re.fullmatch(r"\d{1,3}-[\w_]+", slug):
    want_id = int(slug.split("-", 1)[0])
    want_name = slug.split("-", 1)[1]
    for f in data["features"]:
        if f["id"] == want_id and f["name"] == want_name:
            match = f
            break
else:
    for f in data["features"]:
        if f["name"] == slug:
            match = f
            break

if not match:
    print(f"No feature for slug: {slug}", file=sys.stderr)
    sys.exit(1)

fid = fmt_id(match["id"])
name = match["name"]
package = match["package"]
title = match.get("title") or name
file_slug = f"{fid}-{name}"

review_path = root / "progress" / f"review_{file_slug}.md"
impl_path = root / "progress" / f"impl_{file_slug}.md"
manual_path = root / "progress" / f"manual_{file_slug}.md"
spec_dir = root / "specs" / file_slug

if not review_path.is_file():
    print(f"Missing review: {review_path}", file=sys.stderr)
    sys.exit(1)

review_text = review_path.read_text(encoding="utf-8")
if not re.search(r"\*\*Veredicto:\*\*\s*APPROVED", review_text, re.I) and "APPROVED" not in review_text:
    print(f"Review not APPROVED: {review_path}", file=sys.stderr)
    sys.exit(1)

for p, label in ((impl_path, "impl"), (manual_path, "manual")):
    if not p.is_file():
        print(f"Missing {label} report: {p}", file=sys.stderr)
        sys.exit(1)

history_path = root / "progress" / "history.md"
history_text = history_path.read_text(encoding="utf-8") if history_path.is_file() else ""
if f"Feature {match['id']}:" not in history_text and f"Feature {match['id']} " not in history_text:
    print(
        f"Add an entry to {history_path} before closing (see progress/history.md format).",
        file=sys.stderr,
    )
    sys.exit(1)

if match["status"] == "done":
    print(f"Feature {match['id']} already done — nothing to close.", file=sys.stderr)
    sys.exit(0)
if match["status"] not in ("in_progress", "spec_ready"):
    print(f"Feature status is {match['status']!r}; expected in_progress.", file=sys.stderr)
    sys.exit(1)

if not skip_init:
    print("Running ./init.sh …")
    if dry_run:
        print("[dry-run] would run: ./init.sh")
    else:
        run(["./init.sh"], check=True)

# Next pending feature hint for current.md
next_hint = "«define el spec del proyecto»"
for f in sorted(data["features"], key=lambda x: x["id"]):
    if f["status"] in ("pending", "spec_ready") and f["id"] != match["id"]:
        if f["status"] == "pending" or not f.get("spec"):
            next_hint = f'«genera el spec de la feature {f["id"]}» (`{f["name"]}`)'
        else:
            next_hint = f'«implementa la feature {f["id"]}» (`{f["name"]}`)'
        break

current_body = f"""# Sesión actual

- **Feature en curso:** _ninguna_
- **Última cerrada:** {match['id']} — {name} (`done`)

## Próximo paso

{next_hint}
"""

stage_paths: list[Path] = [
    features_path,
    history_path,
    root / "progress" / "current.md",
    impl_path,
    manual_path,
    review_path,
]
if spec_dir.is_dir():
    stage_paths.append(spec_dir)

pkg_dir = root / package
if pkg_dir.is_dir():
    stage_paths.append(pkg_dir)

if dry_run:
    print(f"[dry-run] would set feature {match['id']} → done")
    print(f"[dry-run] would write progress/current.md")
    for p in stage_paths:
        print(f"[dry-run] would stage: {p.relative_to(root)}")
else:
    match["status"] = "done"
    features_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (root / "progress" / "current.md").write_text(current_body, encoding="utf-8")

commit_msg = commit_msg_override or f"feat({package}): {title}"

root_git = find_git_root(root)
pkg_git = find_git_root(pkg_dir) if pkg_dir.is_dir() else None
git_root = root_git or pkg_git

harness_paths = [p for p in stage_paths if p != pkg_dir]
package_paths = [p for p in stage_paths if p == pkg_dir or pkg_dir in p.parents]

if not git_root:
    print("Warning: no git repository at root or package — status updated, no commit.", file=sys.stderr)
    print(f"done -> feature {match['id']} closed (no git commit)")
    sys.exit(0)

commit_paths = stage_paths if root_git else package_paths
commit_cwd = root_git or pkg_git


def git(*args: str, capture: bool = False, cwd: Optional[Path] = None) -> str:
    work = cwd or commit_cwd
    r = run(["git", *args], check=False, capture=capture, cwd=work)
    if r.returncode != 0 and not dry_run:
        raise SystemExit(r.stderr or f"git {' '.join(args)} failed (cwd={work})")
    return (r.stdout or "").strip()


if dry_run:
    print(f"[dry-run] git root: {git_root.relative_to(root)}")
    print(f"[dry-run] commit message: {commit_msg}")
    for p in commit_paths:
        print(f"[dry-run] would stage: {p.relative_to(commit_cwd)}")
    if not root_git and harness_paths:
        print("[dry-run] harness files updated but not in package git:", ", ".join(p.relative_to(root).as_posix() for p in harness_paths))
    print(f"done -> feature {match['id']} closed (dry-run)")
    sys.exit(0)

for p in commit_paths:
    rel = p.relative_to(commit_cwd)
    git("add", "--", str(rel), cwd=commit_cwd)

staged = git("diff", "--cached", "--name-only", capture=True, cwd=commit_cwd)
if not staged:
    print("Nothing staged for commit. Check git status in package dir.", file=sys.stderr)
    sys.exit(1)

unstaged_outside = []
status = git("status", "--porcelain", capture=True, cwd=commit_cwd)
for line in status.splitlines():
    if not line.strip():
        continue
    path = line[3:].split(" -> ")[-1].strip()
    staged_lines = staged.splitlines()
    if path not in staged_lines and not any(
        path.startswith(str(p.relative_to(commit_cwd))) for p in commit_paths if p.is_dir()
    ):
        unstaged_outside.append(path)

git("commit", "-m", commit_msg, cwd=commit_cwd)
print(f"Committed ({commit_cwd.relative_to(root)}): {commit_msg}")
if not root_git and harness_paths:
    print(
        "Note: harness files updated at repo root (not in package git):",
        ", ".join(p.relative_to(root).as_posix() for p in harness_paths[:6]),
        file=sys.stderr,
    )
if unstaged_outside:
    print("Note: other unstaged changes remain:", ", ".join(unstaged_outside[:5]), file=sys.stderr)
print(f"done -> feature {match['id']} closed + commit")
PY
