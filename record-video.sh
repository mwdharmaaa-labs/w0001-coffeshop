#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="$(basename "${PROJECT_DIR}")"
PUB_ROOT="${PUB_ROOT:-$(cd "${PROJECT_DIR}/../../.." && pwd)/mlabpublications/${PROJECT_NAME}}"
VIDEO_FPS="${VIDEO_FPS:-30}"
TARGET="${1:-all}"
APP_URL="${APP_URL:-http://127.0.0.1:4173}"
cd "$PROJECT_DIR"

source scripts/resource-guard.sh

echo "[*] Checking app health at ${APP_URL}/healthz..."
curl -fsS "${APP_URL}/healthz" >/dev/null

encode_clip() {
  local out_dir="$1"
  local frames_dir="$2"
  local out_name="$3"
  local w="$4"
  local h="$5"
  echo "[*] Encoding ${out_name} (${w}x${h} locked ${VIDEO_FPS}fps CFR VP9)..."
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" \
    --memory="${CONTAINER_MEM_MB}m" \
    --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${out_dir}":/out -w "/out/${frames_dir}" \
    --entrypoint ffmpeg \
    jrottenberg/ffmpeg:latest \
    -y -framerate "${VIDEO_FPS}" -i f-%05d.jpg \
    -vf "scale=${w}:${h}:flags=lanczos,format=yuv420p" \
    -r "${VIDEO_FPS}" \
    -c:v libvpx-vp9 -crf 24 -b:v 0 -qmin 0 -qmax 32 -aq-mode 2 \
    -deadline good -cpu-used 4 -row-mt 1 -tile-columns 2 -g 120 \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -an "/out/${out_name}"

  rm -rf "${out_dir}/${frames_dir}"
}

write_index_html() {
  local dir="$1"
  local label="$2"
  cat > "${dir}/index.html" <<HTML
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${PROJECT_NAME} (${label})</title>
    <style>
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #0a0a0a; color: #e5e5e5; padding: 32px; }
      .wrap { max-width: 1180px; margin: 0 auto; }
      h1 { font-size: 24px; margin: 0 0 8px; letter-spacing: -0.02em; }
      p { margin: 0 0 20px; color: #a3a3a3; font-size: 14px; }
      video { max-width: 100%; border-radius: 12px; border: 1px solid #242424; background: #0a0a0a; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <h1>${PROJECT_NAME}.webm (${label})</h1>
      <p>Website walkthrough followed by minimal Typeshi source code review in locked ${VIDEO_FPS}fps VP9 WebM.</p>
      <video src="${PROJECT_NAME}.webm" controls playsinline></video>
    </div>
  </body>
</html>
HTML
}

render_profile() {
  local profile="$1"
  local primary_folder="$2"
  local mirror_folder="$3"
  local w="$4"
  local h="$5"
  local label="$6"

  local out_dir="${PUB_ROOT}/${primary_folder}"
  local mirror_dir="${PUB_ROOT}/${mirror_folder}"

  echo "=================================================="
  echo "  Rendering ${profile}: ${w}x${h} -> ${primary_folder}/ & ${mirror_folder}/"
  echo "=================================================="

  mkdir -p "${out_dir}/stills" "${mirror_dir}"
  rm -rf "${out_dir}/stills" "${out_dir}/.frames-web" "${out_dir}/.frames-source"
  rm -f "${out_dir}/01-web-review.webm" "${out_dir}/02-source-review.webm" "${out_dir}/.concat-list.txt"
  mkdir -p "${out_dir}/stills"

  docker run --rm \
    --network host --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e APP_URL="${APP_URL}" -e OUT_DIR=/out -e PROFILE="${profile}" -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_web_clip.mjs
  encode_clip "${out_dir}" ".frames-web" "01-web-review.webm" "${w}" "${h}"

  docker run --rm \
    --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e OUT_DIR=/out -e PROFILE="${profile}" -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_source_clip.mjs
  encode_clip "${out_dir}" ".frames-source" "02-source-review.webm" "${w}" "${h}"

  docker run --rm \
    --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e OUT_DIR=/out -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_outro_qr.mjs
  encode_clip "${out_dir}" ".frames-outro" "03-outro-qr.webm" "${w}" "${h}"

  printf "file '01-web-review.webm'\nfile '02-source-review.webm'\nfile '03-outro-qr.webm'\n" > "${out_dir}/.concat-list.txt"
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" \
    --memory="${CONTAINER_MEM_MB}m" \
    --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${out_dir}":/out -w /out \
    --entrypoint ffmpeg \
    jrottenberg/ffmpeg:latest \
    -y -f concat -safe 0 -i .concat-list.txt \
    -c copy "/out/${PROJECT_NAME}.webm"
  rm -f "${out_dir}/.concat-list.txt" "${out_dir}/01-web-review.webm" "${out_dir}/02-source-review.webm" "${out_dir}/03-outro-qr.webm"

  write_index_html "${out_dir}" "${label}"

  # Mirror final deliverable to paired platform folder (yt -> devto, tiktok -> ig)
  cp -f "${out_dir}/${PROJECT_NAME}.webm" "${mirror_dir}/${PROJECT_NAME}.webm"
  write_index_html "${mirror_dir}" "${label}"

  echo "[*] Probe ${primary_folder}/${PROJECT_NAME}.webm:"
  docker run --rm \
    -v "${out_dir}":/out \
    --entrypoint ffprobe \
    jrottenberg/ffmpeg:latest \
    -v error -select_streams v:0 \
    -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate \
    -show_entries format=size,duration \
    -of default=noprint_wrappers=1 \
    "/out/${PROJECT_NAME}.webm"
}

if [[ "$TARGET" == "landscape" || "$TARGET" == "all" ]]; then
  render_profile "landscape" "yt" "devto" 1920 1080 "16:9 1080p ${VIDEO_FPS}fps"
fi

if [[ "$TARGET" == "portrait" || "$TARGET" == "all" ]]; then
  render_profile "portrait" "tiktok" "ig" 1080 1440 "3:4 1080x1440 ${VIDEO_FPS}fps"
fi

echo "[OK] Done rendering target: ${TARGET}"
