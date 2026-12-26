# Kroma Coffee

Functional specialty coffee roastery and cafe web application built with React 19, TypeScript, Tailwind CSS v4, and Vite under a Monochrome Light aesthetic.

## Features

- **Home**: Editorial hero with pour-over photography, featured drinks with instant Add to Cart, roaster stats, and validated newsletter signup (`KROMA10`).
- **Menu**: Full drink and bakery catalog with search, custom popover category filter, styled native sort select, dietary checkboxes (Iced, Dairy-free, Decaf), price ceiling slider, and an interactive Drink Customization Modal (size, milk, sweetener, extra shot with live price math).
- **Roasts**: Single-origin bean catalog with roast level filter, grind selector, bag size pricing (`250g`, `500g`, `1kg`), tasting notes, and Add to Cart.
- **Locations**: Three cafe locations with architectural interior photo and a working Table Reservation form persisted to `localStorage`.
- **About**: Direct trade story, roasting pillars, and transparency metrics.
- **Cart Drawer**: Persistent slide-over cart with quantity +/- controls, item removal, promo code (`KROMA10` = 10%, `FIRSTCUP` = 15%), live subtotal/discount/tax/total math, checkout form, and Order Confirmation receipt.

## Commands

```bash
# Deploy production container (127.0.0.1:4173)
./deploy.sh

# Run line budgets, typecheck, Vitest, build, and bundle secret scan
./runtest.sh

# Record separate 1080p WebM clips (web review + standalone source code review)
./record-video.sh

# Stop container and prune dangling Docker artifacts
./cleanup.sh
```
