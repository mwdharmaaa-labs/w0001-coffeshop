#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "[*] Stopping LensDeck containers and pruning dangling Docker state..."
docker compose down --remove-orphans || true
docker container prune -f
docker image prune -f
docker builder prune -f
echo "[OK] Cleanup completed."
