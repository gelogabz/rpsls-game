# Rock · Paper · Scissors · Lizard · Spock

A best-of-five browser game against the computer. Originally built for the WD20P
course, rebuilt as a single self-contained page: no framework, no build step, no CDN
for anything except the web font.

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000
```

## What's in here

| File | Purpose |
|---|---|
| `index.html` | Markup, scoreboard, arena, match history, rules dialog |
| `styles.css` | All styling — dark "game room" theme, responsive 320px up |
| `app.js` | Round logic, score, history, keyboard shortcuts, dialog |
| `assets/` | Hand art, logo, rules chart, background portrait |

## How it plays

- Five throws: rock, paper, scissors, lizard, spock. First to **5 points** wins the match.
- Ties score nothing, are logged in the history, and are counted under the buttons.
- Every round states *why* it resolved: "Bot wins — lizard poisons your Spock."
- `1`–`5` keys pick a throw while the page has focus.
- **New match** resets scores and history without reloading the page.
- Score, history, and result are announced through a polite live region.

## Notes

- Rules come from the canonical chart (each throw beats two others), not from a
  chain of `if` branches — `BEATS` in `app.js` is the single source of truth.
- The rules modal is a native `<dialog>`, so focus trapping and Escape handling
  come from the browser.
- `prefers-reduced-motion` disables the throw and row animations.
- `assets/sheldon.webp` (38 KB) and `assets/rules.webp` (61 KB) are resized copies of
  the original PNGs, which are kept alongside them.
- `sass/`, `package.json`, and `package-lock.json` are left over from the old
  Bootstrap build and are no longer referenced. Safe to delete.
