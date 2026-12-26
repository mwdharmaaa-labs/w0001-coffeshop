---
id: "005"
title: "Remove demo media artifacts, add gitignore, and push source code to devv"
type: "refactor"
status: "done"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Refactor] Remove demo media artifacts, add gitignore, and push source code to devv

## Description
Remove demo media artifacts, add gitignore, and push source code to devv

## Acceptance Criteria
- [x] Removed `demo-out/` (two WebM videos, 12 PNG stills, and player HTML) and `dist/` build artifacts
- [x] Added `.gitignore` excluding `node_modules/`, `dist/`, `demo-out/`, `.env*`, logs, and `.DS_Store`
- [x] Retained runtime `public/images/*.jpg` and `demo/` + `record-video.sh` source scripts
- [x] Verified zero secrets and clean untracked tree before committing
- [x] Committed cleanly to `devv`
- [ ] Pushed to `origin/devv` (blocked: GitHub token in session is invalid and SSH has no key)

## Context / Notes
- Remote: `https://github.com/mwdharmaaa-labs/w0001-coffeshop.git`
- Target branch: `devv`
- Dependencies: None
