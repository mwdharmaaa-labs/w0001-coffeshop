#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "=========================================="
echo "  Kroma Coffee Deploy"
echo "=========================================="

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "[*] Created .env from .env.example"
fi

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

source scripts/resource-guard.sh

echo "[*] Checking existing Docker containers..."
docker ps -a --format "table {{.ID}}\t{{.Names}}\t{{.Status}}\t{{.Ports}}"

echo "[*] Building production image..."
DOCKER_BUILDKIT=1 docker compose build

echo "[*] Starting Kroma Coffee container..."
docker compose down --remove-orphans
docker compose up -d

echo "[*] Waiting for healthcheck..."
APP_PORT="${APP_PORT:-4173}"
ATTEMPTS=0
until curl -fsS "http://127.0.0.1:${APP_PORT}/healthz" >/dev/null 2>&1; do
  ATTEMPTS=$((ATTEMPTS + 1))
  if [ "$ATTEMPTS" -ge 30 ]; then
    echo "[x] Healthcheck timed out after 30s" >&2
    docker compose logs --tail=50
    exit 1
  fi
  sleep 1
done

echo "[OK] Kroma Coffee is live at http://127.0.0.1:${APP_PORT}"
