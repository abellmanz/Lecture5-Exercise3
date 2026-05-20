---
name: blackjack-web-maintain
description: >-
  Maintain the web-only Blackjack project (index.html, script.js, style.css).
  Use when changing game rules, counting, trainer behavior, or fixing bugs in
  logic that lives in script.js.
---

# Blackjack Web — Logic and Project Maintenance

## Project shape

- Web stack only: static files in the repo root. No build step.
- **Game UI + logic**: [`index.html`](../../index.html), [`script.js`](../../script.js), [`style.css`](../../style.css).
- **Chip art**: [`assets/bj chips/`](../../assets/bj%20chips/) (referenced from CSS).

## How to run locally

From the project root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`. Use a simple static server so asset paths behave like production.

## Editing rules

- **Preserve behavior unless asked**: strategy tables, payouts, reshuffle threshold, keyboard shortcuts (`D`, `H`, `S`, `B`, `X`, `R`, `E`) are user expectations.
- **Single source of truth for rules**: blackjack flow, splits, doubles, dealer play, counting tags, trainer timing — stay in **`script.js`**. Avoid duplicating numbers in HTML comments only; keep constants near the top of `script.js` (they already mirror engine config).
- **DOM contract**: changing `index.html` `id=` values breaks [`script.js`](../../script.js) `getElementById`. Grep before renames.

## Typical change map

| Change | Likely touch |
| ------ | ------------- |
| New button / panel | `index.html`, `style.css`, `script.js` listeners |
| Cosmetic only | `style.css` (+ rare class in JS if splitting layout) |
| Rule / payout | `script.js` (`resolveHandOutcome`, constants, dealer loop) |
| Strategy / deviations | `script.js` strategy helpers (`getBookMove`, `getCountAwareMove`) |
| Card rendering | `script.js` (`renderHand`, trainers), `.card` in `style.css` |

## After edits

Smoke test: deal, hit, stand, split when allowed, double, finish round win/loss, reset shoe, open Counting trainer and submit a guess.
