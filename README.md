# Cinema Seat Manager UI

Interactive seat-booking UI for a cinema room with adjacent-seat search and scenario-driven state.

## What this project does

- Renders an 8 rows x 10 seats room grid in the browser.
- Loads predefined scenarios (`empty`, `partial`, `nearly-full`, `full`) from controls.
- Lets users select multiple available seats, reserve all selected seats, and find adjacent seats with contextual fallbacks.
- Keeps a simple feedback panel and live count summary.
- Includes a deterministic console mode for the same core logic.

## Quick start

```bash
npm install
npm run start
```

Open the printed local URL (usually `http://localhost:5173`).

## Scripts

```bash
npm run start      # launch Vite dev server
npm run test       # run Vitest suite
npm run typecheck  # run TypeScript checks
npm run build      # build for production
npm run console    # run console demo with scenario output
```

## Structure

- `index.html` - shell with `#app`, scenario controls, and feedback panel.
- `src/main.ts` - bootstraps the app and handles safe fallback when the shell is missing.
- `src/ui/*` - UI modules (`app`, `events`, `state`, `render`, `reporting`).
- `src/cinema/*` - seat-domain logic and console scenario runner.

## Notes

- The required 4Geeks challenge is fully satisfied by the deterministic console runner (`npm run console`).
- The web UI is an extra project extension that exposes the same core logic interactively.

- `main.ts` reports initialization errors through a dedicated failure-reporting path.
- Scenario buttons are guarded so unknown or stale `data-scenario` values show an inline error instead of throwing.
- Tests include DOM behavior, scenario loading, fallback handling, and state transitions.
