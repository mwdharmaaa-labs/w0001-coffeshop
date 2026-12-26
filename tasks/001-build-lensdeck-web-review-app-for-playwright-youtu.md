---
id: "001"
title: "Build LensDeck web review app for Playwright YouTube workflow"
type: "feature"
status: "done"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feature] Build LensDeck web review app for Playwright YouTube workflow

## Description
Build LensDeck directly at repository root in `/home/user/space/mproject/webcontent` following all AgenticWay standards: Pure Crisp Monochrome Light (`default` template), Semantic Atomic Architecture (~150-line soft cap per file), root-first scaffolding, Docker trifecta with dynamic 50% host CPU/RAM resource caps, and single-enter shell scripts. The web app is designed for YouTube Playwright review videos with crisp zoomable navigation routes and a Source Code Explorer featuring staggered top-to-bottom file tree reveal and a horizontal slide transition into a cinematic top-to-bottom code typing viewer backed by real repository files.

## Acceptance Criteria
- [x] Root Vite + React 19 + TypeScript + Tailwind CSS v4 project configured with verified live registry versions and frozen lockfile
- [x] Source manifest generator emits typed real file entries from `src/` with zero secrets
- [x] Default Monochrome Light (`#ffffff`/`#fafafa`, Fraunces + DM Sans + JetBrains Mono, `#111111` buttons, 1px hairline borders, themed selects/checkboxes/sliders, zero emojis, zero em dashes) implemented
- [x] Atomic navigation shell with 5 clear zoomable routes: Overview, Showcase, Architecture, Source Code, Workflow
- [x] Source Code Explorer animates tree contents top-to-bottom, supports file selection zoom targets, and slides to a cinematic top-to-bottom code typing view with syntax highlighting and playback controls
- [x] Docker trifecta (`Dockerfile`, `docker-compose.yml`, `nginx.conf`, `.dockerignore`) and shell bundles (`deploy.sh`, `redeploy.sh`, `runtest.sh`, `cleanup.sh`, `scripts/resource-guard.sh`) implemented with dynamic 50% free CPU/RAM caps and non-root runtime
- [x] Vitest tests, TypeScript check, production build, bundle secret scan, and Docker runtime healthcheck all pass
- [x] README and task checklist updated and committed cleanly on `devv`

## Context / Notes
- Target directory: `/home/user/space/mproject/webcontent`
- Branch: `devv`
- Dependencies verified via `ecosystem-version-sentinel/scripts/query-registry.sh`
- Verified live at `http://127.0.0.1:4173`
