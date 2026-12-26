---
id: "008"
title: "Zoom source code review clip to full-bleed tilted view"
type: "feat"
status: "in-progress"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feat] Zoom source code review clip to full-bleed tilted view

## Description
Zoom source code review clip to full-bleed tilted view

## Acceptance Criteria
- [x] Clip 2 zoomed to full-bleed tilted low-angle view with zero visible outer bezel/margin and no clipped code
- [x] Clip 1 restored to clean flat full-screen 1080p60 view (no tilt, no laptop bezel)
- [x] Both 1080p60 WebM clips re-recorded and verified with ffprobe + visual still inspection

## Context / Notes
- Target files: demo/camera_runtime.mjs, demo/source_stage.html, demo/record_source_clip.mjs, demo/record_web_clip.mjs, record-video.sh
- Outputs (gitignored): demo-out/01-web-review-1080p.webm (1920x1080 60fps VP9, 25.634s, 9.19MB), demo-out/02-source-code-review-1080p.webm (1920x1080 60fps VP9, 21.917s, 4.87MB)
- Dependencies: None
