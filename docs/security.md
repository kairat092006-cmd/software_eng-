# Task #06 — Security: Threat Model and Checks

Date: 2026-11-30 · Scope: `task-tracker/` (code implementation) plus the AppSheet prototype's posture. Every "applied check" below was actually run; results are verbatim. Nothing was scanned against external services and no secrets exist to leak.

## 1. Threat model

**Assets**

| Asset | Value | Realistic threat |
|---|---|---|
| Task list content | Low (fictional/user's own notes) | Nuisance corruption, spoofed display |
| Feedback UI trust | Medium | If untrusted text were rendered as HTML, XSS would be possible — this is the asset the design protects |
| AppSheet sheet data | Low | Accidental sharing (link set to "anyone with link") |

**Trust boundaries**

1. User input → validation layer (`logic.js`): all input is hostile by definition.
2. Validation output → DOM (`ui.js`): the boundary where injection would occur.
3. Browser → local file/http server: no server code exists; the "server" serves static files only.
4. (Low-code) AppSheet editor → Google Sheet: Google-account boundary, out of my control.

**Attack surfaces**

- Title text field (arbitrary string, 200→100 char ceiling).
- Priority select (constrained, but re-validated — direct script calls can bypass the UI).
- No file uploads, no URLs, no network calls, no storage → those surfaces do not exist.

**Misuse cases**

- Script-tag injection via title (`<img src=x onerror=...>`) — *tested below, blocked*.
- Attribute/quote breakout in the badge class — *tested below*.
- Display spoofing via RTL override character — *confirmed possible, accepted (self-victim only)*.
- DOS via gigantic input — *bounded by maxlength=100 and the 100-char rule*.

## 2. Area-by-area review

**Validation** — both fields validated in one place (`logic.js`), duplicated nowhere; non-string types rejected safely without throwing (test T08). Empty-form submission reports both errors together (T11).

**XSS/injection** — all five DOM writes use `textContent` (grep: 5 occurrences in `ui.js`); **zero** occurrences of `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, or `eval` (grep across all `task-tracker/*.js`: 0). Verified behaviour: a title like `<img src=x onerror=alert(1)>` is stored and rendered as inert text — the browser creates no element because `textContent` sets a text node, not HTML. The one string interpolated into a *class name* (`badge-${task.priority.toLowerCase()}`) is safe because `priority` is validated against the fixed 3-value list before render. AppSheet side: values are stored as sheet data and rendered through platform components — no user HTML surface (platform-managed; see Limitations in `docs/task03_lowcode.md`).

**Injection beyond HTML** — no SQL, no shell, no path construction from input; the app never touches `localStorage`/`fetch`. Nothing to inject into.

**Permissions/sharing** — code version: no permissions model needed (single-user, no backend). AppSheet version: kept as an undeployed prototype; sharing is the main risk (an "anyone-with-link" sheet would expose task data) — flagged as a manual checklist item; do not enable public sharing.

**Secrets** — grep across `task-tracker/` for `api[_-]?key|secret|token|password` (case-insensitive): **0 matches**. No `.env`, no credentials, nothing to rotate. The workspace-wide scan is likewise clean.

**Dependencies** — `task-tracker/` has **zero** dependencies (no package.json; Node checks use built-ins only). The surrounding repo's SCA is reported below. Supply-chain surface of the deliverable itself: none.

**Agent risks** — the root `AGENTS.md` forbids secret access, destructive commands, dependency changes without approval, and fabrication of results; the agent (me) operated within them this session. Residual agent risk: agents editing the AppSheet doc could drift from the real platform UI — mitigated by the `[unverified]` markers and human evidence checklist.

**Prompt injection** — no LLM feature exists in the Task Tracker, so there is no injection surface in it. (The separate booking-checker's explanation adapter is sandboxed by design — outside this assignment's scope.)

## 3. SAST / DAST / SCA — what applies, and what was actually run

| Method | Applies? | What was run | Result (verbatim) |
|---|---|---|---|
| **SAST** (static analysis) | Yes | ESLint `@eslint/js` recommended rules over `task-tracker/**/*.js` via a temporary root config (removed after the run): `npx eslint --config eslint.tasktracker.temp.mjs task-tracker/` | **0 findings, exit 0** — no unused vars, no unresolved references, no suspicious patterns |
| SAST (targeted grep) | Yes | Sinks scan: `innerHTML\|eval\|document.write\|insertAdjacentHTML` → 0 matches; secrets scan → 0 matches | Clean |
| **DAST** (dynamic, against a running app) | Partially — no browser in this environment | Closest executable equivalent: the logic suite (`node tests.js` → **14/14, exit 0**) plus input-probing via `node -e` (fuzz-ish: `123`, `null`, `{}`, `"\u202Eevil"`, 101-char, tab/newline) | Probes matched expected safe behaviour; **true browser DAST (ZAP/browser fuzzing) NOT RUN** — needs a browser; listed as manual work |
| **SCA** (dependency vulnerabilities) | Yes (root repo) / N/A (tracker) | `npm audit --json` | Root repo: **6 findings (2 critical, 1 high, 3 moderate)** — all in dev tooling (vitest, vite), none in `task-tracker/` which has no dependencies. Known and gated behind the release conditions in `docs/release_decision.md` |

**Safe-application notes:** the SAST config was run from the project root only so `@eslint/js` could resolve, written to a temp file, and deleted immediately after; no project file was modified to enable it. No scan was pointed at any external/hosted target (none exists), satisfying the "no unauthorized scans" constraint.

## 4. Residual risks (accepted/documented)

1. **RTL-override display spoofing** in titles (F-04, confirmed by probe) — accepted: self-victim only, no execution path.
2. **Browser-layer behaviours unverified** (form wiring, live rendering) — jsdom/browser coverage would close this; currently manual checklist T13–T15.
3. **Root dev-toolchain advisories** — carried from the baseline, gated by release conditions.
4. **AppSheet sharing/config risk** — human must keep the prototype unshared and the sheet private; cannot be verified from here.
