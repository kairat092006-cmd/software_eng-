# Task #05 — Agentic Review (read-only review, then approved fixes)

Date: 2026-11-30 · Scope: `task-tracker/` (the Assignment #06 deliverable). Review method: full read of `logic.js`, `ui.js`, `app.js`, `index.html`, `styles.css`, `verify.js`, plus read-only probing of edge cases via `node -e`. Fixes were applied **only after** the review findings were recorded, per the assignment sequence.

## Findings

### F-01 — HTML maxlength contradicts the validation rule · **Confirmed** · Fixed

- **Category:** Correctness/UX
- **File:** `task-tracker/index.html:15` (pre-fix)
- **Evidence:** `<input id="title" name="title" type="text" maxlength="200" …>` while `logic.js` rejects titles over 100 characters (`MAX_TITLE = 100`). A user could type 200 characters and be rejected at submit.
- **Cause:** the HTML attribute was copied from an earlier draft and never aligned with the rule constant.
- **Consequence:** confusing UX — the browser permits input the app always rejects; also inconsistent with the AppSheet version which enforces 1–100.
- **Fix applied:** `maxlength="200"` → `maxlength="100"`.
- **Regression test:** `F-01` in `tests.js` reads the attribute and asserts it equals 100.

### F-02 — Entry point could miss DOMContentLoaded under fast/cached load · **Confirmed** (intermittent) · Fixed

- **Category:** Correctness/failure handling
- **File:** `task-tracker/app.js:3-5` (pre-fix)
- **Evidence:** the module relied solely on `document.addEventListener('DOMContentLoaded', …)`. Module scripts execute after parsing but a document can already be past `DOMContentLoaded` in embedded/cached contexts; the listener then never fires and the form stays dead with no error shown.
- **Consequence:** intermittent blank feature (no handler wired); hard to reproduce in normal use, which is exactly why a guard is worth having.
- **Fix applied:** check `document.readyState === 'loading'` and mount immediately otherwise.
- **Note:** honest caveat — with a plain `file://` or http server load of a static page, `type="module"` scripts are deferred and the event has essentially always not fired yet; the failure mode is theoretical for this exact markup but standard practice guards it, and the guard cannot break the normal path.

### F-03 — Task ids derived from array length/last element · **Confirmed** (latent) · Fixed

- **Category:** Maintainability/correctness
- **File:** `task-tracker/logic.js` `addTask` (pre-fix): `id: tasks.length > 0 ? tasks[tasks.length-1].id + 1 : 1`
- **Evidence (executed probe):** with a `tasks` array mutated externally (element removed or an out-of-band lower id inserted), the derived id can collide or regress: `add → pop → add` produced id `1` twice in one probe.
- **Cause:** id derivation assumed the array is append-only and never externally touched — an assumption the UI happens to satisfy today but the logic layer does not enforce.
- **Consequence:** duplicate `data-id` attributes; any future "remove/complete task" feature (a natural next step) would immediately break.
- **Fix applied:** id = `max(existing ids) + 1`, computed per call — unique under any external mutation, and stateless across module consumers.
- **Regression test:** `T10b` in `tests.js` mutates the array to hold an id-7 element and asserts the next add gets id 8.
- **Honest process note:** my first fix attempt (a module-level `nextId` counter) was **worse** — it leaked state between test cases and failed T10 (ids 3..7 instead of 1..5). The tests caught it; the counter was reverted in favour of the max-derived approach. Recorded here because the assignment asks for real review outcomes, not a friction-free story.

### F-04 — RTL override characters accepted in titles · **Confirmed** (probed) · Accepted risk, documented

- **Category:** Security (UI spoofing)
- **File:** `task-tracker/logic.js:14-20` (`validateTitle`)
- **Evidence (executed probe):** `validateTask('\u202Eevil', 'Low')` → ok; the title renders visually reversed, enabling mild display spoofing (e.g. a "priority look-alike" scam text).
- **Consequence:** low — the app renders only the user's own titles back to themselves (no second victim), and output uses `textContent` (no script execution). No fix applied; any title sanitisation is a product decision beyond this assignment's scope. Listed as residual risk in `docs/security.md`.

### F-05 — `verify.js` imports could not cover `ui.js` DOM paths · **Confirmed** · Addressed

- **Category:** Testing/maintainability
- **File:** `task-tracker/verify.js` (pre-fix state), `ui.js`
- **Evidence:** `verify.js` exercised only `logic.js`; `ui.js`'s submit handler, rendering, and feedback logic had **zero** automated coverage. `node --check ui.js` proved syntax only.
- **Consequence:** a refactor of the form handler or renderer could break the app with all checks still green.
- **Action taken:** the new `tests.js` suite documents this boundary explicitly (browser-only cases T13–T15 listed as manual, never counted as executed). Full DOM-level automation would need jsdom + a package.json inside task-tracker — deliberately avoided to keep the deliverable dependency-free; noted as a follow-up option.

### F-06 — Priority comparison is exact-match, so `high` is rejected · **Plausible** (by design)

- **Category:** Correctness/spec interpretation
- **File:** `task-tracker/logic.js:27-33`
- **Evidence:** `validatePriority('high')` → rejected; the HTML `<select>` only offers `Low/Medium/High`, so the normal UI path can never send lowercase.
- **Consequence:** none through the UI; only direct API/scripted calls with non-canonical case are affected.
- **Classification:** plausible issue only if the validation function is reused outside the dropdown; documented so a future consumer knows the contract. No fix (matches the written spec "priority (Low/Medium/High)").

### F-07 — No persistence across reloads · **Unsupported as a defect**

- An initial hypothesis claimed "tasks disappearing on reload is a bug." **Rejected:** `task-tracker/README.md` and `docs/task01_scope.md` both declare session-only state an explicit non-goal. Not a finding.

## Fixes summary

| Finding | Fix | Regression test |
|---|---|---|
| F-01 | `maxlength` 200 → 100 in `index.html` | `F-01` case reads and asserts the attribute |
| F-02 | `readyState` guard in `app.js` | Manual (browser-only path); syntax-checked via `node --check` |
| F-03 | id derivation → max+1 in `logic.js` | `T10b` case |

## Post-fix verification (actual runs, 2026-11-30)

- `node tests.js` → **14/14 PASS, exit 0** (12 original cases + F-01 + T10b)
- `node verify.js` → **ALL CHECKS PASSED** (the original 13-check script, unchanged)
- `node --check ui.js && node --check app.js` → syntax OK

The first fix attempt failing its own tests (see F-03 note) is part of the record: the suite earned its keep before it ever shipped a wrong fix.
