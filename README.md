# simple-counter

**Tally** — a simple multi-counter app for the browser. Create named counters, increment or decrement each one, and keep track of a running total. Everything is saved automatically to `localStorage` — no backend, no sign-up.

## Features

- Create, rename, and delete named counters
- Increment / decrement each counter independently
- Running total across all counters
- Autosaves to the browser's `localStorage`
- Plain HTML/CSS/JS — no framework, no build step

## Getting started

```bash
npm install
npm start
```

This serves the app at `http://localhost:3000`.

You can also just open [index.html](index.html) directly in a browser — no server required.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Serve the app locally on `0.0.0.0:3000` |
| `npm run build` | No-op (static app, nothing to build) |

## Tech stack

Plain HTML, CSS, and JavaScript. [serve](https://github.com/vercel/serve) is used only to serve the static files locally/in deployment — it is not a build dependency.

## Data & privacy

Counters are stored entirely in your browser's `localStorage`. Clearing your browser data or site storage will delete them. There is no server-side storage or sync.

## Demo
[Demo Website](https://simple-counter.andyfransisko.com)

## License

[MIT](LICENSE)
