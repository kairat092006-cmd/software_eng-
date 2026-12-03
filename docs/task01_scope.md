# Assignment #06 — Task #01: Problem & Scope

Date: 2026-11-30

## Problem statement

Small teams and individuals often need a minimal way to keep track of ad-hoc tasks without signing up for a project-management product. This assignment delivers a **Task Tracker** in two forms with identical behaviour: a hand-written HTML/CSS/JavaScript implementation, and the same feature recreated in a free low-code platform (AppSheet) to compare the two approaches.

The feature is deliberately small: a user can create a task by entering a **title** and choosing a **priority** (Low, Medium, or High). The system validates both inputs before accepting a task, shows clear feedback when input is rejected, and appends valid tasks to a visible list. Submitting the same title twice creates **two separate tasks** — duplicates are intentionally allowed, matching how real task lists behave.

## Scope boundaries (explicit non-goals)

- No backend, no API calls, no login/authentication, no paid services.
- No real personal data — only fictional example tasks.
- No editing, deleting, persistence, or sorting at this stage; the list is per-session only (a page reload starts empty).
- No styling beyond clean, readable presentation.

## Inputs

| Input | Type | Rules |
|---|---|---|
| Title | text | 1–100 characters **after trimming** leading/trailing spaces; empty or whitespace-only rejected; longer than 100 rejected |
| Priority | single choice | Must be exactly one of `Low`, `Medium`, `High`; anything else rejected |
| Submit | button | Triggers validation then creation |

## Outputs and expected results

| Scenario | Expected result |
|---|---|
| Valid title (1–100 chars) + valid priority | Task appears in the list; inputs clear; confirmation shown |
| Empty or whitespace-only title | Task **not** created; message "Title must be 1–100 characters" |
| Title of 101+ characters | Task **not** created; same message |
| Missing/invalid priority | Task **not** created; message "Priority must be Low, Medium, or High" |
| Same valid input submitted twice | **Two** separate list entries |
| Multiple valid tasks | All remain listed in creation order |

## Five measurable acceptance criteria

- **AC-1** — A task with a trimmed title of 1–100 characters and priority Low/Medium/High is added to the list within one submission.
- **AC-2** — A title that is empty, whitespace-only, or longer than 100 characters (after trimming) is rejected with a visible message naming the rule; no list entry is created.
- **AC-3** — A priority other than Low/Medium/High is rejected with a visible message; no list entry is created.
- **AC-4** — Submitting identical valid input twice produces exactly two list entries (no deduplication).
- **AC-5** — After any rejected submission, the list is unchanged, and feedback states which input failed and why.

## Baseline evidence preservation & environment

- **Baseline evidence:** the pre-existing repository (React booking checker, Python expense CLI) is unchanged by this assignment; its verified baseline lives in `docs/baseline.md` (59 web tests + 9 Python tests, all green, recorded 2026-11-23 and re-verified 2026-11-30). The Task Tracker is added as a new standalone folder `task-tracker/` — no existing file is modified.
- **Tools/environment used:** Node.js v22.23.1 (for running the verification script and ESLint), Python 3.11.2 (for the automated DOM-free logic tests), any modern browser for manual UI testing. No frameworks, package installs, or paid tools; the code version uses plain HTML/CSS/JS only.
