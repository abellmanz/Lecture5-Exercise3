# Development

## Prerequisites

- **Python 3** (for `python -m http.server`), or any static file server equivalent.

## Run locally

```bash
cd "path/to/Blackjack game overhaul"
python -m http.server 8000
```

Browse to `http://localhost:8000`.

If port 8000 is in use:

```bash
python -m http.server 8765
```

## Workflow

1. Edit `index.html` / `script.js` / `style.css` as needed.
2. Refresh the browser (hard refresh if CSS caches aggressively).
3. Verify counting panel and trainer if you touched `script.js` deck or count logic.

## Common pitfalls

- **Opening `index.html` via `file://`**: some browsers restrict or behave oddly; prefer `http.server`.
- **Renaming IDs in HTML**: `script.js` uses `document.getElementById` — search and update all references.
- **Chip images**: filenames and folder name include a space (`bj chips`); URLs in CSS are already quoted — keep paths in sync if you rename folders.

## Optional: Cursor skills

Skills under [`skills/`](../skills/) describe how AI assistants can safely change this codebase. Copy them to `.cursor/skills/` if you want them as automatic project skills in Cursor.
