# Baseline Report — Smart Campus Room Availability Checker

Assignment #05 · Recorded 2026-11-23 · Node v22.23.1 / npm 10.9.8

The repository contained working code, so the existing Smart Campus booking checker was kept (the Expense-Tracker fallback did not apply). **No application code was modified for this assignment.** The only tooling change: `baseline-snapshot/` was excluded from the test runner's file scan after the snapshot caused tests to be collected twice (108 instead of 54).

## 1. Repository map

| Area | Path | Role |
|---|---|---|
| Entry point (HTML) | `index.html` | Single-page root that loads `src/main.tsx` |
| Entry point (JS) | `src/main.tsx` | Mounts React app into the page |
| Page / state | `src/App.tsx` (154 lines) | Owns form state, room selection, availability verdict, explanation toggle, QA matrix |
| Deterministic rules | `src/lib/availability.ts` | The authoritative availability engine (order: missing room → missing/invalid times → end ≤ start → past start → duration > 120 min → blocked room → booking overlap → available) |
| Explanation feature | `src/lib/explanations.ts` | Non-authoritative mock adapter: validation, simulated delay/timeout, failure modes, fallbacks |
| QA layer | `src/lib/qaScenarios.ts`, `src/lib/qaRunner.ts`, `src/components/QaMatrix.tsx` | 8 runnable acceptance scenarios with a non-interference guard per scenario |
| Filters | `src/lib/roomFilters.ts` | Capacity / equipment filtering |
| Time helpers | `src/lib/time.ts` | Parsing and formatting shared by all layers |
| Fictional data | `src/data/campus.ts` | 4 rooms, 6 bookings; built relative to the session clock |
| UI components | `src/components/` (8 files) | Header, RoomBrowser, RoomCard, RoomFilterBar, CheckerCard, ResultBanner, EquipmentIcon, QaMatrix |
| Tests | colocated `*.test.ts(x)` | `availability` 13, `roomFilters` 7, `campus` 3, `explanations` 13, `qaScenarios` 9, `App` UI 9 — **54 total** |
| Docs | `docs/` | `refactoring-report.md`, `ai-evidence-appendix.md`, `submission-explanation-feature.md`, this file |

Dependencies: `react`, `react-dom`, `lucide-react`, `@supabase/supabase-js` (installed but unused in the client — see weakness W-3). Dev tooling: Vite 5, Vitest 2, Testing Library, ESLint 9, TypeScript 5.5, Tailwind 3.

## 2. How the application works

1. `main.tsx` renders `App.tsx`. The app builds the fictional schedule from the current minute, so the data is always fresh and nothing persists.
2. The left panel lists rooms; the user filters by minimum seats and equipment and selects a room.
3. The right panel takes a start and end time. On submit, `checkFormAvailability` runs the deterministic engine: it validates the window (both times present and parseable, end after start, start in the future, duration ≤ 120 minutes), then rejects blocked rooms and windows overlapping an existing booking. The verdict — `available`, `unavailable`, or `invalid` with a fixed message — is displayed in a banner.
4. Optionally, the user enables "Explain this result". A copy of the decided verdict plus the room snapshot is sent to the mock adapter (`explanations.ts`), which validates the payload, simulates generation under a timeout race, and returns either text or a fallback message (`invalid_input` / `timeout` / `adapter_error`). The verdict is never re-decided; a non-interference guard in every QA scenario re-runs the checker and asserts the verdict is byte-identical.
5. A collapsible QA matrix at the page bottom runs the 8 scenarios in-browser, showing Expected vs Observed per case.

## 3. Commands

| Purpose | Command | Status in this environment |
|---|---|---|
| Setup | `npm install` | Works |
| Dev server | `npm run dev` | Configured; not run here (blocked in this workspace, no browser) |
| Test | `npm test` (vitest run) | Works — 54/54 pass |
| Type-check | `npm run typecheck` | Works — exit 0 |
| Lint | `npm run lint` | Works — exit 0, no warnings |
| Build | `npm run build` | Works — exit 0 (≈180 kB JS) |
| Preview build | `npm run preview` | Configured; not exercised |
| Format | — | **Unavailable:** no formatter (Prettier etc.) is configured |
| Audit | `npm audit` | Works — see results below |

## 4. Baseline preservation

Git is **unavailable** in this workspace (the platform blocks all git commands; the directory is not a repository and commits do not persist). Preserved instead as a full file snapshot:

- **Location:** `/baseline-snapshot/` (inside the project, copied with `cp -r` on 2026-11-23)
- **Contents:** complete copies of `src/`, `docs/`, `index.html`, `package.json`, `package-lock.json`, and all root config files, plus `SNAPSHOT_INFO.txt` recording the timestamp and purpose
- **Integrity method:** restore = copy the snapshot back over the tree; the test suite (54 tests) doubles as a checksum — if any baseline behaviour changed, the suite fails

## 5. Baseline check results (actual, recorded 2026-11-23)

| Check | Command | Result |
|---|---|---|
| Tests | `npm test` | **Pass — 54/54** (6 files), ~3 s |
| Type-check | `npm run typecheck` | **Pass** — exit 0, no errors |
| Lint | `npm run lint` | **Pass** — exit 0, zero findings |
| Build | `npm run build` | **Pass** — exit 0, built in ~2 s |
| Dependency audit | `npm audit` | **Fail — 25 vulnerabilities (2 critical, 14 high, 7 moderate, 2 low)**; direct dependencies affected: `vitest` (critical), `vite` (high), `postcss` (high) |
| Outdated dependencies | `npm outdated` | **Notice — many majors behind** (e.g. eslint 9 → 10, vite 5 → 7, @vitejs/plugin-react 4 → 6, react 18 → 19) |
| Unused dependencies | `npx depcheck` | **Notice — `@supabase/supabase-js` unused**; `autoprefixer`/`postcss`/`tailwindcss` flagged by static analysis but genuinely used via PostCSS config (false positive) |
| Formatting | — | **Unavailable** — no formatter configured |
| Dev-server smoke test | `npm run dev` | **Not run** — blocked in this workspace; no browser to verify UI |

Nothing was fabricated: every result above is the verbatim outcome of a command run during this assignment; unavailable checks are stated as such.

## 6. Acceptance criteria (must remain true after any future change)

- **AC-1 — Deterministic authority.** The availability engine (`src/lib/availability.ts`) is the only component that decides `available` / `unavailable` / `invalid`. No UI or explanation code may re-decide, mutate, or delay a verdict.
- **AC-2 — Green baseline suite.** `npm test` passes all 54 tests, including the per-scenario non-interference guards (each asserts the checker's verdict is byte-identical after the explanation layer runs).
- **AC-3 — Clean static checks.** `npm run typecheck` and `npm run lint` both exit 0.
- **AC-4 — Explanation isolation.** With the toggle off, no explanation code executes; with it on, every failure path (timeout, adapter error, malformed output, invalid/oversized input) resolves to a clearly-labelled non-authoritative fallback and never blocks or corrupts the result banner.
- **AC-5 — No secrets, no backend coupling.** No API keys, tokens, or credentials in the client; no auth, database, or real personal data; `@supabase/supabase-js` remains unused by application code.

## 7. Identified weaknesses (with evidence)

**W-1 — Vulnerable dependency chain in build/test tooling. Severity: High.**
`npm audit` → 25 vulnerabilities; directly depended-upon packages affected: `vitest` **critical**, `vite` **high**, `postcss` **high**. Evidence: `npm audit --json | …` lists `isDirect: true` for all three. Impact is limited to dev/build time (none ship in the bundle), but the chain is exploitable where builds run on untrusted input. Recommendation: targeted `npm audit fix` review of the lockfile, then major-version upgrades of the three packages in a separate change.

**W-2 — No formatting gate and no pre-commit/CI verification. Severity: Medium.**
There is no formatter (`npm run format` → "missing script"; no Prettier in `package.json`), no CI config, and no git hooks. Style consistency currently rests on ESLint only. Evidence: `package.json` `scripts` block contains only dev/build/lint/preview/typecheck/test. Recommendation: add Prettier plus a CI job running test/typecheck/lint/build on every change.

**W-3 — Declared but unused runtime dependency. Severity: Medium.**
`@supabase/supabase-js` (^2.57.4) is in `dependencies` but no file under `src/` imports it. Evidence: `npx depcheck` reports "Unused dependencies: @supabase/supabase-js"; `grep -r "supabase" src/` returns no imports (only the seeded explanation doc mentions the word). Impact: extra install weight and a misleading signal that the app has a backend. Recommendation: remove it (per project memory the non-goals already exclude any database).

**W-4 — Suppressed lint rule makes an effect's correctness depend on a manual counter. Severity: Low.**
`src/App.tsx` line 73: `// eslint-disable-next-line react-hooks/exhaustive-deps` with dependency array `[requestId]`; the effect reads `result`, `selectedRoom`, `startValue`, `endValue`. It is safe only because every result change bumps `requestId`. Evidence: the disable comment and dep array in situ; finding F-03 from the earlier review. Recommendation: restate real dependencies and derive the counter inside the effect in a future refactor.

**W-5 — Duplicated time constants across three modules. Severity: Low.**
`const MINUTE = 60 * 1000` (`availability.ts:25`), `const HOUR/MIN` (`campus.ts:20-21`), local `HOUR` (`qaScenarios.ts:14`). A future unit change in one file would desynchronise the schedule builder from the checker. Recommendation: export `MINUTE_MS`/`HOUR_MS` from `time.ts` and import everywhere.

**W-6 — Snapshot directory sits inside the project root. Severity: Low (housekeeping).**
The baseline copy lives at `/baseline-snapshot/` inside the app tree because no other persistent location is available here. It is excluded from the test runner (`vite.config.ts` `test.exclude`), but tooling that scans by glob (e.g. `eslint .`) still traverses it. Recommendation: on a machine with git, replace the snapshot with a proper commit/tag and delete the directory.

## 8. Missing / unavailable checks (explicit list)

- **Formatting check** — no formatter configured; nothing to run.
- **Dev-server / UI smoke test** — cannot be executed in this workspace (long-running servers and browsers are unavailable); UI correctness is covered by the jsdom UI tests instead.
- **Git history / integrity check** — git is blocked in this workspace; baseline integrity is provided by the file snapshot plus the 54-test suite.
- **CI pipeline** — none exists in the repository; nothing to run.
- **`npm run format`** — reported above; listed separately because the script name suggests it might exist and does not.
