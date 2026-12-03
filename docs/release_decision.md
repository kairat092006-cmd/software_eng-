# Final Release Decision — Assignment #06 (Task Tracker)

Date: 2026-11-30 · Scope: the `task-tracker/` code implementation and its AppSheet counterpart. (The earlier CONDITIONAL GO in this file referred to the booking-checker prototype; that decision stands and is unaffected.)

## Decision: **READY WITH CONDITIONS**

## Defects found and fixed (evidence in `docs/agent_review.md`)

| ID | Defect | Fix | Verified by |
|---|---|---|---|
| F-01 | HTML allowed 200 chars while validation rejects >100 | `maxlength="100"` | regression test F-01 (executed) |
| F-02 | Entry point could miss `DOMContentLoaded` in edge contexts | `readyState` guard | `node --check` + manual browser check pending |
| F-03 | Task IDs could collide under external array mutation | id = max(existing)+1, stateless | regression test T10b (executed) |

The first F-03 attempt (module-level counter) failed its own tests and was reverted — recorded in the review doc as part of the process.

## Verification basis (all actually executed 2026-11-30)

- `node tests.js` — **14/14 pass, exit 0** (normal, boundary, invalid, repeated, error cases; incl. both new regression tests)
- `node verify.js` — **ALL CHECKS PASSED** (13 checks)
- SAST: ESLint recommended over `task-tracker/` — **0 findings**
- Secrets/sinks scan — **0 matches**; zero dependencies in the tracker
- Root repo untouched and still green: 59/59 web tests, 9/9 Python tests, lint/typecheck/build exit 0

## Residual risks (documented, accepted)

1. **Browser-only paths unverified by automation** — form wiring and rendering (T13–T15) need a human with a browser. This is the largest gap; it is a *verification* gap, not a known defect.
2. RTL-override display spoofing in titles — confirmed possible, accepted (self-victim only).
3. Root repo dev-toolchain advisories (vitest/vite) — unchanged, gated by the pre-existing release conditions.

## Conditions to convert to full READY

1. A human opens `task-tracker/index.html` in a browser and executes T13–T15 plus the AC scenarios (10 minutes); results appended to `docs/test_cases.md`.
2. The AppSheet prototype is built and its 8-screenshot evidence checklist completed, with observed results (pass or fail) recorded in `docs/test_cases.md`.
3. Optional: root-repo dependency upgrades (pre-existing condition, unrelated to the tracker).

**Not ready** would apply if browser checks reveal a wiring defect (most plausible failure: none observed so far — `app.js`/`ui.js` are syntax-verified and the handler logic is fully covered at the logic layer).

## What would change the decision

- A failing browser check on any AC → fix and re-run, decision drops to CONDITIONAL until fixed.
- AppSheet divergence on trim semantics → comparison doc updated; does not block the code deliverable.
