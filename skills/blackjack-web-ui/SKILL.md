---
name: blackjack-web-ui
description: >-
  Restyle or extend the casino-themed UI without breaking layout. Use for CSS
  tweaks, typography, spacing, animations, accessibility, and chip/card visuals.
---

# Blackjack Web — UI and Styling

## Design tokens

[`style.css`](../../style.css) defines `:root` variables (`--felt-*`, `--gold-*`, `--ivory`, panels, shadows). Prefer adjusting tokens before hard-coding new colors scattered through the file.

## Conventions

- **Cards**: `.card` faces; `.card.back` hole card; suit colors use `.suit-hearts`, `.suit-diamonds`, `.suit-spades`, `.suit-clubs` (classes added in `renderHand()` in **`script.js`**).
- **Betting chips**: `.chip-token` with `data-value` drives background images — paths stay relative to repo root (`assets/bj chips/...`).
- **Quick bet buttons**: class `.chip[data-bet]` — do not confuse with `.chip-token`.
- **Screens**: `#blackjack-screen` / `#trainer-screen` toggled with `.screen.active`; keep display rules consistent if adding a third tab.

## Layout tips

- Main grid: `.table-main` splits into `.table-left` and `.table-right` at `@media (min-width: 900px)`.
- `.result-wrap` positions `.winloss-float` over the outcome line — avoid `overflow: hidden` on ancestors that clip the float unless intentional.

## Accessibility

Keep `:focus-visible` outlines on interactive controls; sufficient contrast on `--text-muted` against felt panels.

## Scope discipline

Prefer CSS-only redesigns unless new structure is necessary. If restructuring HTML, update every `getElementById` / selector in **`script.js`**.
