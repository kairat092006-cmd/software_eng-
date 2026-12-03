# Assignment #06 — AI Usage, Changes and Decisions

Date: 2026-11-30

## AI usage

- **Tool/model:** Bolt assistant (Anthropic Claude underlying model; exact model version not disclosed to me, so not stated).
- **Prompts given:** the Assignment #06 brief (Tasks #01–#03) and, earlier in the session, the Assignment #05 briefs that produced the surrounding audit repository.
- **What the AI did:** wrote the scope document, the HTML/CSS/JS implementation, the verification script, and the AppSheet guide; ran the executable checks and reported their verbatim results.
- **Human decisions:** approved the plan; will perform the AppSheet hands-on steps and capture the screenshots listed in `task03_lowcode.md` (the AI cannot access external platforms).

## Changes made (this assignment)

| File | Change |
|---|---|
| `task-tracker/index.html` | new — view layer (form, feedback area, list) |
| `task-tracker/styles.css` | new — presentation, priority badges, feedback states |
| `task-tracker/logic.js` | new — pure validation + task creation (no DOM) |
| `task-tracker/ui.js` | new — form wiring, rendering, inline feedback |
| `task-tracker/app.js` | new — browser entry point |
| `task-tracker/verify.js` | new — executable acceptance-criteria checks (Node, no dependencies) |
| `task-tracker/README.md` | new — run + verify instructions |
| `docs/task01_scope.md` | new — problem/scope, ACs, inputs/outputs, environment |
| `docs/task03_lowcode.md` | new — AppSheet setup, evidence checklist, limitations |

No existing application files (React app, Python CLI, docs) were modified.

## Key decisions

1. **Standalone folder, no build tooling.** The root repo is a Vite/TypeScript project; the Task Tracker is deliberately plain HTML/CSS/JS so it runs by opening a file. ESLint's root config only targets `**/*.{ts,tsx}`, so the new `.js` files don't disturb the existing lint baseline (verified: root `npm run lint` still exit 0).
2. **ES modules over script tags.** `logic.js` is a pure ES module imported by `ui.js` — this enforces the validation/logic/UI separation and lets Node import it directly for verification.
3. **A verification script instead of a test framework.** No `package.json` exists inside `task-tracker/`, so `verify.js` uses a tiny assertion helper and `node:` built-ins only. It prints PASS/FAIL per acceptance criterion and exits non-zero on failure.
4. **Priority comparison is exact-match.** Lowercase `high` is rejected in the code version (the spec's priority is a fixed choice; the dropdown makes this the normal path). Documented as a decision rather than hidden.
5. **AppSheet honesty.** The low-code document separates executable instructions from `[unverified]` platform behaviour and puts all screenshot evidence on a human checklist — no fabricated claims.

## Verified evidence (actual runs, 2026-11-30)

- `node verify.js` (in `task-tracker/`) → **13/13 PASS**, exit 0 — covers AC-1…AC-5 including boundaries (1 char, 100 chars, 101 chars, whitespace, duplicates, list-unchanged-on-rejection).
- `node --check ui.js && node --check app.js` → syntax OK.
- Root `npm run lint` → exit 0 (baseline unchanged).
- Root `npm test` → 59/59 (baseline unchanged).
- Browser UI: **not executed here** (no browser in this environment). Run instructions are in `task-tracker/README.md`; manual test steps follow the AC table in `task01_scope.md`.

## Verification checklist for you (human)

- [ ] Open `task-tracker/index.html` in a browser and run the 6 manual scenarios from the AC table.
- [ ] Follow `docs/task03_lowcode.md` and capture the 8 screenshots.
- [ ] Confirm current AppSheet plan terms if the prototype will be shared.
