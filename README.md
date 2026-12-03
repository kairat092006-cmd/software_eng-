# Smart Campus Room Availability Checker

A prototype that lets a student filter campus rooms by seats and equipment, select a room, and check whether a proposed time window is free.

The app uses fictional rooms and fictional bookings. Nothing is stored or saved; the schedule is generated when the page loads and again on each check. No backend or database is used.

## Setup

Requirements: Node.js 18 or newer and npm.

```bash
npm install
```

## Run

```bash
npm run dev
```

Then open the local address that Vite prints in the terminal.

## Test

```bash
npm test
```

This runs Vitest with the unit tests in `src/lib` and `src/data`, and the UI tests in `src/App.test.tsx`. The UI tests run in a simulated browser environment (jsdom), not a real browser.

## Other checks

```bash
npm run typecheck   # TypeScript check
npm run lint        # ESLint
npm run build       # Production build
```

## Rooms and rules

| Room | Name | Seats | Equipment | Status |
|------|------|-------|-----------|--------|
| A101 | Athena Seminar Room | 10 | Projector, Whiteboard | Open |
| B202 | Curie Workshop | 20 | Projector, Computer | Open |
| C303 | Turing Meeting Room | 30 | Whiteboard, Computer | Open |
| D404 | Newton Lab | 40 | Projector, Whiteboard, Computer | Blocked |

Availability rules:

- Start time must be later than the current time.
- End time must be later than the start time.
- A booking may last at most 120 minutes.
- Blocked rooms are never available.
- A requested window that overlaps an existing booking is unavailable. Windows that only touch a booking's start or end are allowed.

## Project structure

- `src/data/campus.ts`: room definitions and each room's fictional bookings.
- `src/lib/availability.ts`: availability and booking validation rules.
- `src/lib/roomFilters.ts`: capacity and equipment filtering.
- `src/lib/time.ts`: time formatting and parsing.
- `src/components/`: user interface pieces.
- `src/App.tsx`: page state and layout.
- `docs/`: refactoring report and AI evidence appendix.
