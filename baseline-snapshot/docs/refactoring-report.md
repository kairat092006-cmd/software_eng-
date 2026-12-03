# Refactoring and Quality Report

## 1. Scope

This report covers the Smart Campus Room Availability Checker. It describes the original application, the feature extension, the refactoring, the tests, and the quality comparison.

The original source was edited in place during development and no separate copy was kept. The original version can be restored from Bolt's Version History (clock icon in the header). The original file measurements below were taken from the file contents as they were read at the start of the work.

## 2. Original application

| File | Lines | Contents |
|------|-------|----------|
| `src/App.tsx` | 376 | Page state, header, time form, result banner, schedule list, and the rooms selector |
| `src/lib/availability.ts` | 96 | Availability rules plus time formatting and parsing |
| `src/data/campus.ts` | 90 | Three rooms and a separate generated schedule joined by room ID |
| `src/lib/availability.test.ts` | 51 | 10 tests; could not run because no test runner was installed |

## 3. New functionality

- Fourth room, D404, blocked for maintenance.
- Per-room bookings, with six fictional bookings across A101, B202 and C303.
- Capacity filter ("Minimum seats").
- Equipment filter that requires every selected item.
- Empty state with a "Clear filters" action.
- Room cards showing status, seats, equipment and today's bookings.
- Re-check of the selected time when the room is changed.
- Automated tests (Vitest, Testing Library, jsdom).

## 4. Problems found and fixes

| Problem | Location | Fix |
|---------|----------|-----|
| Page file mixed state, layout and six components | `App.tsx` | Split into `src/components/` (7 files); `App.tsx` now holds state only |
| Booking filter and sort duplicated | `App.tsx` (unused `roomBookings`) and the schedule list | Removed; sort happens once in `RoomCard` |
| 120-minute limit written in logic and in UI text | `availability.ts`, `App.tsx` | One exported constant, `MAX_DURATION_MINUTES` |
| Time formatting inside the rules module | `availability.ts` | Moved to `src/lib/time.ts` |
| Schedule joined to rooms by ID | `campus.ts` | Each room holds its own bookings |
| Test file imported a missing test library; no test script | `availability.test.ts`, `package.json` | Installed Vitest and added `npm test` |
| Filters described as existing but absent | Whole codebase | Implemented in `src/lib/roomFilters.ts` and `RoomFilterBar.tsx` |

## 5. Tests

Run with `npm test`.

```
 RUN  v2.1.9 /home/project
 ✓ src/lib/availability.test.ts (13 tests) 20ms
 ✓ src/lib/roomFilters.test.ts (7 tests) 11ms
 ✓ src/data/campus.test.ts (3 tests) 3ms
 ✓ src/App.test.tsx (6 tests) 429ms
 Test Files  4 passed (4)
      Tests  29 passed (29)
```

Other checks in the final run: `npm run typecheck` exit 0, `npm run lint` exit 0, `npm run build` exit 0.

Verification of the equipment rule: changing the "every selected item" check to "any selected item" made 11 tests fail. The restored code passes all 29.

Limits of the tests: they run in jsdom, not a real browser, so layout on phones and desktops has not been visually checked.

## 6. Quality comparison

| Measure | Original | Final | How measured |
|---------|----------|-------|--------------|
| `App.tsx` lines | 376 | 92 | Line count of file |
| `availability.ts` lines | 96 | 88 | Line count of file |
| Time helpers | in `availability.ts` | `time.ts`, 29 lines | Line count of file |
| Room data file lines | 90 | 115 | Line count (fourth room and bookings added) |
| Automated tests | 10, none runnable | 29, all passing | Vitest output |
| Component files | 0 | 7 | File count in `src/components/` |
| Rooms | 3 | 4 | Count in `campus.ts` |
| Duplicated booking sort/filter | 2 places | 1 place | Code search |
| Duplicated duration limit | 2 places | 1 place | Code search |

Not measured: the production bundle size before the refactor. The first build I ran was after the room data change, so no pre-refactor size exists to compare.

## 7. Architecture

### Before

```
main.tsx -> App.tsx (state + all UI)
         -> lib/availability.ts (rules + time formatting)
         -> data/campus.ts (rooms + separate schedule joined by roomId)
```

### After

```
main.tsx -> App.tsx (state and layout)
         -> components/RoomBrowser -> RoomFilterBar, RoomCard, EquipmentIcon
         -> components/CheckerCard -> ResultBanner
         -> components/Header
         -> lib/availability.ts   (rules, form-level check helper)
         -> lib/roomFilters.ts    (capacity and equipment filtering)
         -> lib/time.ts           (formatting and parsing)
         -> data/campus.ts        (rooms, each with its own bookings)
```

## 8. Design decisions

1. **Bookings nested inside each room.** A room's bookings are read directly from the room, so there is no lookup by ID and no separate filter step. This removed the duplicated booking filter and makes room switching a simple read.
2. **One check helper for both the Check button and room switching.** When the room changes after a check, the same function runs again with the new room. This avoids two code paths that could disagree.
3. **Filters are pure functions.** `filterRooms` takes rooms and filter settings and returns a list. It has no UI code, so it is tested directly. Blocked rooms stay in the list so they can be shown as blocked.
4. **Shared rules stay separate from the UI.** The availability rules do not know about React, so the same rules are used by tests and by the page.

## 9. Maintainability improvements

- A rule change (for example the duration limit) happens in one place.
- A component can be changed without touching the rules or the filters.
- Failures in the rules, the filters, or the page flow are caught by named tests.

## 10. Remaining limitations

- **Requirement AC1 is not implemented.** The integer minute check (0 to 1440) from the original criteria is missing.
- **Bookings are not limited to today.** A date tomorrow is compared with today's schedule and may show as available.
- **The schedule is rebuilt on each check,** as the original application did and as you asked to preserve.
- **Time helpers have no direct unit tests.** They are exercised only through the availability tests.
- **Visual layout is unverified.** No browser was available, so responsive behaviour and styling were not checked by eye.
- **Duplicated time constants remain.** `MINUTE` in `availability.ts` and `HOUR` and `MIN` in `campus.ts` are still defined separately.
- **Package audit warnings were not reviewed.** Installation reported them.
- **No persistence.** Nothing is saved between visits, by design.
