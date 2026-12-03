# folio-board

A ready-to-use personal dashboard in plain HTML, CSS and JavaScript. No build
step, no framework, no dependencies, no backend. Open `index.html` and it works.

## Features

- Live clock, date and time-based greeting
- Quick links, editable and deletable in the UI
- Task list with checkboxes and an open-task counter
- Scratchpad that saves as you type
- Light/dark theme toggle
- At-a-glance stats
- Fully responsive layout
- All data persists in your browser via `localStorage`

## Run it

Just double-click `index.html`, or serve the folder:

```powershell
python -m http.server 8080
```

Then open <http://localhost:8080>.

## Resetting data

Open your browser devtools console and run:

```js
localStorage.removeItem('folio-board-v1'); location.reload();
```

## License

MIT
