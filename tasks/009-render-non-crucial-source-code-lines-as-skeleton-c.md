---
id: "009"
title: "Render non-crucial source code lines as skeleton context in Clip 2"
type: "feat"
status: "in-progress"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feat] Render non-crucial source code lines as skeleton context in Clip 2

## Description
Render non-crucial source code lines as skeleton context in Clip 2

## Acceptance Criteria
- [x] Non-crucial lines rendered as deterministic skeleton bars matching real indentation and token lengths
- [x] Crucial excerpts remain highlighted, typed smoothly via rAF, and fit inside the full-bleed tilted frame with zero clipping
- [x] Clip 2 re-recorded at 1920x1080 60fps VP9 and verified via ffprobe + visual still inspection

## Context / Notes
- Target files: demo/source_stage.html, demo/record_source_clip.mjs
- Output (gitignored): demo-out/02-source-code-review-1080p.webm (1920x1080 60fps VP9, 21.884s, 4.85MB)
- Dependencies: None
