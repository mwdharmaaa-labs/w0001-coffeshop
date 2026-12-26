#!/usr/bin/env bash
# Shared dynamic 50% free-capacity host resource detector.
# Exports CONTAINER_CPUS and CONTAINER_MEM_MB for docker compose and docker run.

RESOURCE_PERCENT="${CONTAINER_RESOURCE_PERCENT:-50}"
MIN_CPU_BUDGET="${CONTAINER_MIN_CPU_BUDGET:-0.5}"
MIN_MEM_BUDGET_MB="${CONTAINER_MIN_MEM_BUDGET_MB:-768}"

resource_cpu_sample() {
  awk '/^cpu / {
    limit = NF < 9 ? NF : 9;
    idle = $5 + $6;
    total = 0;
    for (i = 2; i <= limit; i++) total += $i;
    print idle, total;
    exit;
  }' /proc/stat
}

read -r idle_a total_a < <(resource_cpu_sample)
sleep 0.25
read -r idle_b total_b < <(resource_cpu_sample)

TOTAL_CORES="$(nproc)"
FREE_CORES="$(awk -v t="$TOTAL_CORES" -v i="$((idle_b - idle_a))" -v a="$((total_b - total_a))" 'BEGIN {
  f = a > 0 ? t * (i / a) : t;
  if (f < 0) f = 0;
  if (f > t) f = t;
  printf "%.2f", f;
}')"

CONTAINER_CPUS="$(awk -v f="$FREE_CORES" -v p="$RESOURCE_PERCENT" 'BEGIN { printf "%.2f", f * (p / 100) }')"
AVAILABLE_MB="$(awk '/^MemAvailable:/ {print int($2 / 1024); exit}' /proc/meminfo)"
CONTAINER_MEM_MB=$((AVAILABLE_MB * RESOURCE_PERCENT / 100))

if awk -v v="$CONTAINER_CPUS" -v m="$MIN_CPU_BUDGET" 'BEGIN { exit !(v < m) }'; then
  echo "[x] Not enough free CPU headroom: ${FREE_CORES} free, ${CONTAINER_CPUS} budget, minimum ${MIN_CPU_BUDGET}." >&2
  exit 1
fi

if [ "$CONTAINER_MEM_MB" -lt "$MIN_MEM_BUDGET_MB" ]; then
  echo "[x] Not enough free RAM headroom: ${AVAILABLE_MB} MB free, ${CONTAINER_MEM_MB} MB budget, minimum ${MIN_MEM_BUDGET_MB} MB." >&2
  exit 1
fi

export CONTAINER_CPUS CONTAINER_MEM_MB
echo "[*] Resource budget (${RESOURCE_PERCENT}% free): cpus=${CONTAINER_CPUS}, memory=${CONTAINER_MEM_MB}M (host free: ${FREE_CORES} cores, ${AVAILABLE_MB} MB RAM)"
