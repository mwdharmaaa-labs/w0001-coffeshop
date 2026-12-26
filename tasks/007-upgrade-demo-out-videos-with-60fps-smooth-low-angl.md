---
id: "007"
title: "Upgrade demo-out videos with 60fps smooth low-angle camera and curated source review"
type: "feat"
status: "in-progress"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feat] Upgrade demo-out videos with 60fps smooth low-angle camera and curated source review

## Description
Upgrade demo-out videos with 60fps smooth low-angle camera and curated source review

## Acceptance Criteria
- [x] Low-angle 3D laptop camera perspective added cleanly to both clips
- [x] Smooth 60fps rAF-driven camera, cursor, and typing pipeline without screencast stop/start stutters
- [x] Source code review shows only curated crucial excerpts (no full-file dump or clipping)
- [x] Both 1080p60 WebM clips re-recorded and verified with ffprobe + visual still inspection

## Context / Notes
- Target files: demo/camera_runtime.mjs, demo/actor.mjs, demo/source_stage.html, demo/record_web_clip.mjs, demo/record_source_clip.mjs, record-video.sh
- Outputs (gitignored): demo-out/01-web-review-1080p.webm (1920x1080 60fps VP9, 27.517s, 8.5M), demo-out/02-source-code-review-1080p.webm (1920x1080 60fps VP9, 22.084s, 4.0M)
- Dependencies: None
