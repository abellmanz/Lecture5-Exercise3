# Project overview

This repository is a **browser-only** blackjack practice app: play hands, track Hi‑Lo counts, compare book vs count-aware moves, and use the counting trainer (practice / survival modes).

Android / native code was intentionally removed; everything ships as static assets.

## File map

| Path | Role |
| ---- | ---- |
| [`index.html`](../index.html) | Structure: blackjack table, counting panel, trainer screen |
| [`script.js`](../script.js) | Shoe, hands, payouts, counting, strategy hints, trainer, keyboard shortcuts |
| [`style.css`](../style.css) | Casino-themed layout, panels, cards, chips, animations |
| [`assets/bj chips/`](../assets/bj%20chips/) | PNG sprites for stacked bet visualization |
| [`README.md`](../README.md) | Quick start (`python -m http.server`) |
| [`skills/`](../skills/) | Cursor-ready skill stubs for maintaining this repo |
| [`md/`](../md/) | This documentation set |

## Feature summary (logical)

Configured near the top of `script.js` (example: shoe size, reshuffle threshold, dealer hits soft 17 flag). UI surfaces running count, true count, recommended bets (unit scaling and fractional Kelly approximation), and per-decision accuracy vs book vs count-aware suggestions.
