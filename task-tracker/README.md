# Task Tracker (Assignment #06, Task #02)

A minimal task-creation feature in plain HTML/CSS/JavaScript. Create tasks with
a **title** (1–100 characters after trimming) and a **priority** (Low, Medium,
High). Invalid input is rejected with clear inline feedback; valid tasks are
appended to a list. Repeated submissions create separate tasks.

No backend, APIs, login, paid services, or real data. Nothing is stored — a
page reload starts an empty list (by design, per the assignment scope).

## Run instructions

Option A — just open the file:

1. Open `task-tracker/index.html` in any modern browser (double-click it).
2. Type a title, pick a priority, press **Add task**.

Option B — serve it locally (avoids any browser file:// restrictions):

```bash
cd task-tracker
python3 -m http.server 8000
# then visit http://localhost:8000 in your browser
```

## Verify the logic without a browser

An executable check script exercises every acceptance criterion:

```bash
cd task-tracker
node verify.js
```

Verified result (Node v22.23.1, 2026-11-30): **13/13 checks passed, exit 0.**

## Structure (validation / logic / UI separation)

| File | Layer | Responsibility |
|---|---|---|
| `logic.js` | Logic + validation | Pure functions: `validateTitle`, `validatePriority`, `validateTask`, `addTask`. No DOM access — testable anywhere. |
| `ui.js` | UI | Reads form values, calls the logic layer, renders the list and inline feedback. |
| `app.js` | Entry point | Mounts the UI when the page loads. |
| `index.html` | View | The form, feedback area and task list markup. |
| `styles.css` | View | Presentation and priority badge colours. |
| `verify.js` | Verification | Node script asserting all 5 acceptance criteria (13 checks). |

## Validation rules

- **Title:** trimmed, must be 1–100 characters. Empty, whitespace-only, or 101+
  characters → rejected with "Title must be 1–100 characters (after trimming)."
- **Priority:** must be exactly `Low`, `Medium`, or `High` (the dropdown only
  offers these, and the value is re-validated in code — an empty or tampered
  value is rejected with "Priority must be Low, Medium, or High.").
- On rejection the list is unchanged and both problems (if any) are reported
  together in a red inline feedback area.

## Behaviour notes

- Submitting identical valid input twice creates **two** separate tasks with
  distinct ids (AC-4).
- After a successful add, the form clears and focus returns to the title field.
- Feedback is announced to assistive technology via `aria-live`.
