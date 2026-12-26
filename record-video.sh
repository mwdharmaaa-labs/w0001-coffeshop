#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="$(basename "${PROJECT_DIR}")"
PUBLICATIONS_DIR="${PUBLICATIONS_DIR:-$(cd "${PROJECT_DIR}/../../.." && pwd)/mlabpublications/${PROJECT_NAME}/yt}"
cd "$PROJECT_DIR"

echo "=========================================="
echo "  Kroma Coffee Two-Clip 1080p60 WebM Suite"
echo "=========================================="

source scripts/resource-guard.sh

APP_URL="${APP_URL:-http://127.0.0.1:4173}"
echo "[*] Checking Kroma Coffee health at ${APP_URL}/healthz..."
curl -fsS "${APP_URL}/healthz" >/dev/null

rm -rf "${PUBLICATIONS_DIR}/stills" "${PUBLICATIONS_DIR}/.frames-web" "${PUBLICATIONS_DIR}/.frames-source"
rm -f "${PUBLICATIONS_DIR}/lensdeck-review-1080p.webm"
mkdir -p "${PUBLICATIONS_DIR}/stills" "${PUBLICATIONS_DIR}/.frames-web" "${PUBLICATIONS_DIR}/.frames-source"

encode_clip() {
  local frames_dir="$1"
  local out_name="$2"
  echo "[*] Encoding ${out_name} (1920x1080 60fps high-sharpness VP9 WebM from lossless PNG)..."
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" \
    --memory="${CONTAINER_MEM_MB}m" \
    --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${PUBLICATIONS_DIR}":/out -w "/out/${frames_dir}" \
    --entrypoint ffmpeg \
    jrottenberg/ffmpeg:latest \
    -y -f concat -safe 0 -i concat.txt \
    -vf "fps=60,scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" \
    -c:v libvpx-vp9 -crf 12 -b:v 0 -qmin 0 -qmax 20 -aq-mode 2 \
    -deadline good -cpu-used 2 -row-mt 1 -tile-columns 2 -g 120 \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -an "/out/${out_name}"

  if [ -f "${PUBLICATIONS_DIR}/${frames_dir}/stills.json" ]; then
    echo "[*] Saving lossless PNG stills from ${frames_dir}..."
    python3 -c '
import json, shutil, sys
from pathlib import Path
frames_dir = Path(sys.argv[1])
stills_dir = Path(sys.argv[2])
for item in json.load(open(frames_dir / "stills.json")):
    src = item.get("file")
    if src and (frames_dir / src).is_file():
        name = item["name"]
        shutil.copy2(frames_dir / src, stills_dir / f"{name}.png")
' "${PUBLICATIONS_DIR}/${frames_dir}" "${PUBLICATIONS_DIR}/stills"
  fi

  docker run --rm \
    -v "${PUBLICATIONS_DIR}":/out \
    --entrypoint ffprobe \
    jrottenberg/ffmpeg:latest \
    -v error -select_streams v:0 \
    -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate \
    -show_entries format=size,duration \
    -of default=noprint_wrappers=1 \
    "/out/${out_name}"

  rm -rf "${PUBLICATIONS_DIR}/${frames_dir}"
}

echo "[*] Recording Clip 1: Kroma Coffee website review (low-angle 60fps)..."
docker run --rm \
  --network host --shm-size=1g \
  -u "$(id -u):$(id -g)" \
  --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
  -e APP_URL="${APP_URL}" -e OUT_DIR=/out -e HOME=/tmp \
  -v "${PROJECT_DIR}":/project -v "${PUBLICATIONS_DIR}":/out -w /project \
  --entrypoint node simple-web-e2e:1.65.0 demo/record_web_clip.mjs
encode_clip ".frames-web" "01-web-review-1080p.webm"

echo "[*] Recording Clip 2: Curated crucial source code review (low-angle 60fps)..."
docker run --rm \
  --shm-size=1g \
  -u "$(id -u):$(id -g)" \
  --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
  -e OUT_DIR=/out -e HOME=/tmp \
  -v "${PROJECT_DIR}":/project -v "${PUBLICATIONS_DIR}":/out -w /project \
  --entrypoint node simple-web-e2e:1.65.0 demo/record_source_clip.mjs
encode_clip ".frames-source" "02-source-code-review-1080p.webm"

cat > "${PUBLICATIONS_DIR}/index.html" <<'HTML'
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

ls -lh "${PUBLICATIONS_DIR}/"*.webm
echo "[OK] Both 1080p60 WebM clips ready in ${PUBLICATIONS_DIR}."
