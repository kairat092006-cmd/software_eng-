# Task #04 — Test Cases (Code vs Low-Code)

Date: 2026-11-30 · **Integrity note:** the "code observed" column below contains only results from actually executed commands (`node tests.js` in `task-tracker/`, Node v22.23.1). The "low-code observed" column is **not filled in** — AppSheet cannot be operated from this environment. Those cells are marked NOT RUN and become executable only after you follow `docs/task03_lowcode.md` and record what you see. No simulated result is counted as a pass.

**Executed result: 12/12 passed, exit 0** (`node tests.js`, full transcript: T01–T12 all PASS).

## Test cases

| ID | Category | Input | Expected | Code observed | Pass/Fail | Low-code observed |
|---|---|---|---|---|---|---|
| T01 | Normal | title `"  Buy milk "`, priority `High` | accepted; title trimmed to `Buy milk` | ok, title `"Buy milk"`, priority `High` | **Pass** | NOT RUN — manual |
| T02 | Normal | `Task` with each of Low / Medium / High | all three accepted | all three accepted | **Pass** | NOT RUN — manual |
| T03 | Boundary | title `"a"` (1 char) | accepted | ok | **Pass** | NOT RUN — manual |
| T04 | Boundary | title 100 × `x` | accepted | ok | **Pass** | NOT RUN — manual |
| T05 | Boundary | title 101 × `x` | rejected, 1–100 message | rejected with "Title must be 1–100 characters (after trimming)." | **Pass** | NOT RUN — manual |
| T06 | Invalid | titles `""`, `"   "`, `"\t\n"` | all rejected | all rejected | **Pass** | NOT RUN — manual |
| T07 | Invalid | priorities `""`, `"high"`, `"Urgent"`, `{}` | all rejected, priority message | all rejected | **Pass** | NOT RUN — manual |
| T08 | Error | `123`/`null` as title; `{}` as priority | rejected safely, no exception | all rejected safely, no throw | **Pass** | NOT RUN — manual |
| T09 | Repeated | `addTask("Buy milk","Low")` twice | 2 separate entries, distinct ids | count=2, ids 1,2 | **Pass** | NOT RUN — manual |
| T10 | Repeated | 5 sequential adds | ids 1..5 unique | ids 1,2,3,4,5 | **Pass** | NOT RUN — manual |
| T11 | Error | `""` + `"Nope"` | both errors reported together | ok=false, errors: [title, priority] | **Pass** | NOT RUN — manual |
| T12 | Boundary | `"  a   b  "` | accepted, internal spacing kept | title `"a   b"` | **Pass** | NOT RUN — manual |
| T13 | Normal (browser) | type + submit via the real form; submit with leading/trailing spaces | task appears; stored title trimmed | **NOT EXECUTED** — needs a browser; verify via `task-tracker/index.html` | Not executed | NOT RUN — manual |
| T14 | Error (browser) | submit empty form; submit 150-char title via form | red inline feedback; list unchanged | **NOT EXECUTED** — needs a browser | Not executed | NOT RUN — manual |
| T15 | Error (browser) | submit form twice fast; reload page | two entries kept; reload clears list (documented scope) | **NOT EXECUTED** — needs a browser | Not executed | NOT RUN — manual |

## Summary

- **Code implementation:** 12/12 executed cases passed. Cases T13–T15 are browser-only and are honestly marked not executed; they remain as a manual checklist.
- **Low-code (AppSheet):** 0 executed — every cell is NOT RUN. The mapping of each AC to AppSheet configuration is in `docs/task03_lowcode.md`; after you perform the setup, fill in the observed column with what the preview actually shows (including any failures — e.g. if the trim rule behaves differently, record it; that is a genuine comparison result, not a mistake).

## How to re-run

```bash
cd task-tracker
node tests.js     # acceptance + unit cases, exit 0 = all pass
node verify.js    # earlier 13-check verification script, also passing
```
