---
id: "004"
title: "Record two separate cinematic 1080p WebM clips for web review and source code"
type: "feature"
status: "done"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feature] Record two separate cinematic 1080p WebM clips for web review and source code

## Description
Split the YouTube Playwright walkthrough into two independent 1920x1080 VP9 WebM clips: Clip 1 reviews the functional Kroma Coffee website with dramatic 2.8x navigation zoom-click-unzoom transitions and full ordering/checkout flow; Clip 2 reviews the real Kroma Coffee source code inside a standalone dark-cinema explorer stage with top-to-bottom tree reveal, 2.4x left-anchored file zoom, horizontal slide, and cinematic top-to-bottom typing.

## Acceptance Criteria
- [x] Dramatic 2.8x zoom-click-unzoom camera runtime with vignette and viewport-safe `will-change` cleanup at 1x
- [x] Clip 1 (`demo-out/01-web-review-1080p.webm`): Kroma Coffee web review (Home, Menu, Customize modal, Cart Drawer + KROMA10 promo, Receipt, Roasts, Locations reservation, About)
- [x] Clip 2 (`demo-out/02-source-code-review-1080p.webm`): Standalone `demo/source_stage.html` dark-cinema explorer (top-to-bottom tree reveal, 2.4x zoom on `src/features/cart/cart_math.ts`, horizontal slide, cinematic typing to 100%)
- [x] Fixed `ToastBanner` overlap bug discovered during Clip 1 visual review (`top-20 left-1/2`) and redeployed Kroma Coffee
- [x] Visually inspected keyframe stills across both clips with crisp framing and zero clipping

## Context / Notes
- Clip 1: `demo-out/01-web-review-1080p.webm` (1920x1080, VP9, 30fps, 23.53s, 4.4M)
- Clip 2: `demo-out/02-source-code-review-1080p.webm` (1920x1080, VP9, 30fps, 19.47s, 1.2M)
- Player: `demo-out/index.html`
