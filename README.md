# Blackjack (Web)

Classic blackjack trainer in the browser with Hi-Lo counting and strategy helpers.

## Run locally

From this folder:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## What's here

| File / folder | Purpose |
| ------------- | ------- |
| `index.html` | Markup |
| `style.css` | Casino-style UI |
| `script.js` | Game logic, counting, trainer |
| `assets/bj chips/` | Chip images for bets |
| `md/` | Extra project docs (overview, dev, logic map) |
| `skills/` | Cursor-style `SKILL.md` guides for maintainers (copy to `.cursor/skills/` if you want project-wide skills) |

## Features

- 6-deck shoe, dealer stands on soft 17
- Split, double, and blackjack payouts
- Hi-Lo running and true count
- Count-aware strategy deviations
- Betting recommendations (TC units + fractional Kelly)
- Counting trainer (practice + survival)
