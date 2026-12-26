---
id: "006"
title: "Hide public/images from git tracking and re-record demo videos locally"
type: "refactor"
status: "done"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Refactor] Hide public/images from git tracking and re-record demo videos locally

## Description
Hide public/images from git tracking and re-record demo videos locally

## Acceptance Criteria
- [x] Added `public/images/` to `.gitignore` and untracked all 4 JPGs from git HEAD (`git rm --cached`) while keeping local files for runtime/recording
- [x] Verified zero tracked media files in `git ls-files`
- [x] Re-recorded `demo-out/01-web-review-1080p.webm` and `demo-out/02-source-code-review-1080p.webm` locally via `./record-video.sh`
- [x] Visually inspected generated keyframe stills and verified clean `git status`
- [x] Confirmed NO push to GitHub (kept strictly local on `devv`)

## Context / Notes
- Target files: `.gitignore`, `demo-out/` (gitignored)
- Deleted `public/` (`public/images/*.jpg`) from disk per user follow-up request
- Local commits only; do not push to `origin`
- Dependencies: None
