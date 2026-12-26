---
id: "002"
title: "Record 1080p WebM Playwright zoom review video of LensDeck"
type: "feature"
status: "done"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feature] Record 1080p WebM Playwright zoom review video of LensDeck

## Description
Create a containerized Playwright CDP screencast pipeline that records a 1920x1080 WebM (VP9) YouTube-style review video of LensDeck running at `http://127.0.0.1:4173`. Every navigation click performs a smooth zoom-in -> click -> immediate zoom-out. The Source Code section zooms in on the top-to-bottom staggered file tree reveal, zooms in on a target file row, clicks to slide horizontally into the editor, and holds cleanly while the real source code types cinematically from top to bottom.

## Acceptance Criteria
- [x] Camera runtime (`demo/camera_runtime.mjs`) renders GPU zoom on `#root`, unscaled SVG cursor, click ripple, and English caption bar
- [x] Choreography actor (`demo/actor.mjs`) drives zoom-in -> click -> immediate zoom-out across all navigation tabs and the Source Code tree-to-typewriter sequence
- [x] Recorder (`demo/record_review.mjs`) captures true 1920x1080 CDP screencast frames with exact per-frame timestamps and keyframe PNG stills
- [x] Encoder (`demo/encode_webm.sh`) outputs verified 1920x1080 VP9 WebM (`demo-out/lensdeck-review-1080p.webm`) plus `demo-out/index.html` review player and cleans temporary frame chunks
- [x] Single-enter `record-video.sh` enforces dynamic 50% host CPU/RAM caps inside cached Docker containers
- [x] Rendered keyframes are inspected visually and verified crisp with zero clipping, no glitches, and accurate framing

## Context / Notes
- Output format requested by user: WebM 1080p (`1920x1080`, `libvpx-vp9`, `30fps`, `29.67s`, `5.9 MB`)
- Cached Playwright container: `simple-web-e2e:1.65.0` (`/work/node_modules/playwright`)
- Cached FFmpeg container: `jrottenberg/ffmpeg:latest`
- Visual review passed after fixing left-anchored file zoom on `src/app/router.tsx`
