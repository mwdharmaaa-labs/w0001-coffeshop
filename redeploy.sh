#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "=========================================="
echo "  LensDeck Redeploy"
echo "=========================================="

docker compose down --remove-orphans || true
bash deploy.sh
