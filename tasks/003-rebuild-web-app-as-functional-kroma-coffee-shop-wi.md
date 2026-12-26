---
id: "003"
title: "Rebuild web app as functional Kroma Coffee shop without embedded source code"
type: "feature"
status: "done"
created_at: "2026-12-26"
updated_at: "2026-12-26"
---

# [Feature] Rebuild web app as functional Kroma Coffee shop without embedded source code

## Description
Replace the meta LensDeck showcase with a real, fully functional specialty coffee shop web application (Kroma Coffee) in Monochrome Light (`default` template). Zero source code is embedded inside the web app; source code review runs in a completely separate standalone clip.

## Acceptance Criteria
- [x] Pure Kroma Coffee brand with zero embedded source explorer or manifest generator
- [x] Home page with generated editorial coffee photography, signature drinks, instant Add to Cart, brew guide, and validated newsletter signup
- [x] Menu page with search, custom popover category select, native sort select, dietary checkboxes, price ceiling slider, and interactive Drink Customization Modal
- [x] Roasts page with roast-level filter, grind selector, bag size pricing, tasting notes, and Add to Cart
- [x] Locations page with city filter, cafe cards, and working Table Reservation form persisted to localStorage
- [x] About page with sourcing story, roast pipeline, and transparency metrics
- [x] Slide-over Cart Drawer with live quantities, promo code (`KROMA10`), tax/discount math, checkout form, and Order Confirmation receipt
- [x] All source files <= 150 lines, Vitest tests green, typecheck/build clean, Docker redeployed and healthy

## Context / Notes
- Previous LensDeck features removed cleanly
- Generated editorial photography placed in `public/images/`
- Verified live on `http://127.0.0.1:4173`
