# Final Verification — Tasks #07–#10

Recorded 2026-11-23 · Node v22.23.1 / npm 10.9.8. Every result below is the verbatim outcome of a command actually run; nothing is invented. Where a check could not run, it is listed under "Not executed".

## Approved scope (per your instruction to proceed)

- **R-02 (Correctness, score 4):** verdict/snapshot invariant enforced by hand in 4 places → extract two hooks; verdict+snapshot become one atomic state object.
- **R-01 (Dependencies, score 4):** vulnerable dev/build toolchain → **minimal step only:** lockfile-only `npm audit fix` (no version-range changes, no new packages). Major upgrades of vite/vitest/postcss remain gated per AGENTS.md and are carried as release conditions.

## Files changed (diff summary)

| File | Change |
|---|---|
| `src/hooks/useAvailabilityCheck.ts` | **New.** Owns `now`, `rooms`, `filters`, `roomId`, form values, and `decision` — `{ result, roomId }` as **one atomic state object**. All four decision paths (check, room switch, filter clear, reset) construct or clear the pair in a single `setDecision` call; room switch uses a functional update so it can never drop the snapshot. |
| `src/hooks/useExplanation.ts` | **New.** Owns the async explanation orchestration verbatim (two effects, cancelled flag, prod-gated test hook). Real dependency arrays `[requestId, decision, rooms, startValue, endValue]` — **the eslint-disable from the old App.tsx line 80 is deleted** (R-04 resolved as a side effect). |
| `src/App.tsx` | Slimmed 165 → 83 lines. Layout + wiring only; zero decision logic. |
| `src/hooks/useAvailabilityCheck.test.ts` | **New.** 5 targeted tests for the atomic invariant (below). |
| `package-lock.json` | R-01: two `npm audit fix --package-lock-only` passes. |

Not changed: `src/lib/availability.ts`, `src/lib/explanations.ts`, all components, `src/data/`, docs (except as noted), no `package.json` changes.

## Targeted tests added (R-02)

`renderHook` tests asserting the invariant on every decision path:

1. Check stores room snapshot with verdict (`decision.roomId === 'A101'`, status `available`).
2. Room switch re-decides without losing the snapshot (`roomId` follows to `B202`).
3. Filter clear wipes verdict and snapshot together (`decision === null`).
4. Reset wipes verdict and snapshot together.
5. Blocked room records `unavailable` with its own snapshot.

## Baseline vs final comparison

| Check | Command | Baseline (2026-11-23, `docs/baseline.md`) | Final | Verdict |
|---|---|---|---|---|
| Tests | `npm test` | **54/54 pass** (6 files) | **59/59 pass** (7 files; +5 new) | Pass |
| Typecheck | `npm run typecheck` | exit 0 | exit 0 | Pass |
| Lint | `npm run lint` | exit 0, **1 suppressed rule** (`exhaustive-deps`, `App.tsx:80`) | exit 0, **zero suppressions** | Pass, improved |
| Build | `npm run build` | exit 0, 179.72 kB JS | exit 0, 180.44 kB JS | Pass |
| `npm audit` totals | `npm audit --json` | 25 (2 critical, 14 high, 7 moderate, 2 low) | **6 (2 critical, 1 high, 3 moderate)** | Improved, not resolved |
| `npm audit` direct deps | same | vitest (critical), vite (high), postcss (high) | vitest (critical), vite (high); postcss **resolved**; new: @vitejs/plugin-react (moderate), eslint (low), typescript-eslint (moderate) | Improved, not resolved |

Intermediate debugging (all resolved; recorded for honesty): hook tests initially failed on `document is not defined` (fixed by `// @vitest-environment jsdom` matching `App.test.tsx` convention); one test asserted `available` for a slot that actually overlapped booking b2 14:00–15:30 — **the app was right, the test was wrong**; slot corrected to the boundary-touching 12:00–13:00 (touching allowed per README). Three transient unused-import lint errors and a wrongly-deleted import were fixed; final state verified.

## Remaining risks (post-mitigation)

| ID | Risk | Status |
|---|---|---|
| R-01 | vitest critical, vite high remain (major upgrades need approval) | **Open — release condition** |
| R-02 | Verdict/snapshot invariant now structural | **Mitigated** (5 tests; atomic state) |
| R-04 | Suppressed exhaustive-deps | **Mitigated** (disable deleted, real deps) |
| R-03/R-05/R-06/R-07 | gitignore, unused dep, duplicated constants, README gap | Open, low, deferred |
| R-08 | No CI/git in workspace | Open, environment-blocked |

## Not executed / requires manual input

- `npm run dev` / browser UI smoke test — blocked in this workspace; UI coverage is via jsdom tests.
- Git commit/tag of the mitigation — git is blocked here; update `baseline-snapshot/` comparison manually if desired.
- Major upgrades of vite/vitest/postcss — deliberately not done (need your approval per AGENTS.md).
