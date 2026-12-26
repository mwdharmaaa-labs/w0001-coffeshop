#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "=========================================="
echo "  Kroma Coffee Two-Clip 1080p60 WebM Suite"
echo "=========================================="

source scripts/resource-guard.sh

APP_URL="${APP_URL:-http://127.0.0.1:4173}"
echo "[*] Checking Kroma Coffee health at ${APP_URL}/healthz..."
curl -fsS "${APP_URL}/healthz" >/dev/null

rm -rf "${PROJECT_DIR}/demo-out/stills" "${PROJECT_DIR}/demo-out/.frames-web" "${PROJECT_DIR}/demo-out/.frames-source"
rm -f "${PROJECT_DIR}/demo-out/lensdeck-review-1080p.webm"
mkdir -p "${PROJECT_DIR}/demo-out/stills" "${PROJECT_DIR}/demo-out/.frames-web" "${PROJECT_DIR}/demo-out/.frames-source"

encode_clip() {
  local frames_dir="$1"
  local out_name="$2"
  echo "[*] Encoding ${out_name} (1920x1080 60fps VP9 WebM)..."
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" \
    --memory="${CONTAINER_MEM_MB}m" \
    --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${PROJECT_DIR}/demo-out":/out -w "/out/${frames_dir}" \
    --entrypoint ffmpeg \
    jrottenberg/ffmpeg:latest \
    -y -f concat -safe 0 -i concat.txt \
    -vf "scale=1920:1080:flags=lanczos,fps=60,format=yuv420p" \
    -c:v libvpx-vp9 -crf 24 -b:v 0 -deadline good -cpu-used 2 -row-mt 1 -g 120 \
    -an "/out/${out_name}"

  if [ -f "${PROJECT_DIR}/demo-out/${frames_dir}/stills.json" ]; then
    echo "[*] Extracting crisp PNG stills from ${out_name}..."
    local pairs
    pairs="$(python3 -c 'import json,sys; [print(x["name"], x["sec"]) for x in json.load(open(sys.argv[1]))]' "${PROJECT_DIR}/demo-out/${frames_dir}/stills.json")"
    while read -r name sec; do
      [ -z "${name}" ] && continue
      docker run --rm \
        -u "$(id -u):$(id -g)" \
        --cpus="${CONTAINER_CPUS}" \
        --memory="${CONTAINER_MEM_MB}m" \
        --memory-swap="${CONTAINER_MEM_MB}m" \
        -v "${PROJECT_DIR}/demo-out":/out \
        --entrypoint ffmpeg \
        jrottenberg/ffmpeg:latest \
        -y -ss "${sec}" -i "/out/${out_name}" -frames:v 1 "/out/stills/${name}.png" >/dev/null 2>&1
    done <<< "${pairs}"
  fi

  docker run --rm \
    -v "${PROJECT_DIR}/demo-out":/out \
    --entrypoint ffprobe \
    jrottenberg/ffmpeg:latest \
    -v error -select_streams v:0 \
    -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate \
    -show_entries format=size,duration \
    -of default=noprint_wrappers=1 \
    "/out/${out_name}"

  rm -rf "${PROJECT_DIR}/demo-out/${frames_dir}"
}

echo "[*] Recording Clip 1: Kroma Coffee website review (low-angle 60fps)..."
docker run --rm \
  --network host --shm-size=1g \
  -u "$(id -u):$(id -g)" \
  --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
  -e APP_URL="${APP_URL}" -e HOME=/tmp \
  -v "${PROJECT_DIR}":/project -w /project \
  --entrypoint node simple-web-e2e:1.65.0 demo/record_web_clip.mjs
encode_clip ".frames-web" "01-web-review-1080p.webm"

echo "[*] Recording Clip 2: Curated crucial source code review (low-angle 60fps)..."
docker run --rm \
  --shm-size=1g \
  -u "$(id -u):$(id -g)" \
  --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
  -e HOME=/tmp \
  -v "${PROJECT_DIR}":/project -w /project \
  --entrypoint node simple-web-e2e:1.65.0 demo/record_source_clip.mjs
encode_clip ".frames-source" "02-source-code-review-1080p.webm"

cat > "${PROJECT_DIR}/demo-out/index.html" <<'HTML'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kroma Coffee Two-Clip Review (1080p60 WebM)</title>
    <style>
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #09090b; color: #f4f4f5; padding: 32px; }
      .wrap { max-width: 1180px; margin: 0 auto; }
      h1 { font-size: 24px; margin: 0 0 8px; letter-spacing: -0.02em; }
      h2 { font-size: 16px; margin: 28px 0 10px; color: #e4e4e7; }
      p { margin: 0 0 20px; color: #a1a1aa; font-size: 14px; }
      video { width: 100%; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); background: #070709; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <h1>Kroma Coffee Review Clips (1080p60 WebM)</h1>
      <p>Clip 1 walks through the live coffee shop app in clean flat full-screen 60fps. Clip 2 highlights only the 3 crucial source code excerpts in a full-bleed low-angle tilted view.</p>
      <h2>Clip 1: Website Review (01-web-review-1080p.webm)</h2>
      <video src="01-web-review-1080p.webm" controls playsinline></video>
      <h2>Clip 2: Curated Source Code Review (02-source-code-review-1080p.webm)</h2>
      <video src="02-source-code-review-1080p.webm" controls playsinline></video>
    </div>
  </body>
</html>
HTML

ls -lh "${PROJECT_DIR}/demo-out/"*.webm
echo "[OK] Both 1080p60 WebM clips ready."
