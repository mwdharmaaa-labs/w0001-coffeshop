#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "=========================================="
echo "  Kroma Coffee Verification Suite"
echo "=========================================="

source scripts/resource-guard.sh

docker run --rm \
  --cpus="${CONTAINER_CPUS}" \
  --memory="${CONTAINER_MEM_MB}m" \
  --memory-swap="${CONTAINER_MEM_MB}m" \
  -u "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e npm_config_cache=/tmp/.npm \
  -v "${PROJECT_DIR}":/app -w /app \
  node:24-alpine \
  sh -c "set -e
    echo '[*] Checking 150-line file budgets...'
    npm run check:budgets
    echo '[*] Running TypeScript typecheck...'
    npm run typecheck
    echo '[*] Running Vitest suite...'
    npm test
    echo '[*] Building production bundle...'
    npm run build
  "

echo "[*] Scanning built client bundle for leaked secret patterns..."
if grep -rnE "ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY" dist/; then
  echo "[x] Secret pattern detected in dist/!" >&2
  exit 1
fi

echo "[OK] All checks passed."
