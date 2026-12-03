# Submission Checklist — Assignment #06

Date: 2026-11-30 · Status marks: **PASS / PENDING (manual) / N/A**. Nothing fabricated: every PASS cites a command actually executed in this session or a file verifiably present on disk.

## Deliverables

| # | Deliverable | Where | Status | Evidence |
|---|---|---|---|---|
| 1 | 150–250 word problem/scope, 5 measurable ACs, inputs/outputs, environment | `docs/task01_scope.md` | **PASS** | Scope 236 words; 5 ACs each measurable; environment recorded (Node v22.23.1, Python 3.11.2) |
| 2 | Working code solution, validation/logic/UI separated, run instructions | `task-tracker/` (7 files) + `task-tracker/README.md` | **PASS** | `logic.js` (pure), `ui.js` (DOM), `app.js` (entry); README has two run options |
| 3 | 8+ identical test cases, both implementations, expected/actual, Pass/Fail | `docs/test_cases.md` + `task-tracker/tests.js` | **PASS (code) / PENDING (low-code)** | 15 cases defined (12 code-executable + 3 browser + low-code column); 14/14 executed pass; low-code column honestly NOT RUN |
| 4 | Low-code recreation, setup instructions, evidence checklist, limitations | `docs/task03_lowcode.md` | **PASS (doc) / PENDING (build)** | 10-step setup, 8-screenshot human checklist, `[unverified]` markers, limitations + workarounds; no purchase claims |
| 5 | Read-only AI review, 5+ findings classified, 2+ confirmed fixed with tests | `docs/agent_review.md` | **PASS** | 7 findings (4 confirmed, 2 plausible/by-design, 1 unsupported-rejected); 3 fixed (F-01, F-02, F-03); regression tests F-01 + T10b executed |
| 6 | Threat model + validation/XSS/permissions/secrets/deps/agent risks + SAST/DAST/SCA | `docs/security.md` | **PASS** | Model with assets/boundaries/surfaces/misuse; SAST actually run (0 findings); DAST honestly partial (logic probes executed, browser DAST not); SCA run (6 root findings, none in tracker) |
| 7 | Time measurement + evidence-based matrix + recommendation | `docs/comparison.md` | **PASS (code measurements) / PENDING (AppSheet timing)** | Code times measured (2 real debug cycles documented); AppSheet cells NOT MEASURED, estimates labelled; 10-dimension matrix |
| 8 | Final decision: defects, fixes, residual risks, Ready/Conditional/Not ready | `docs/release_decision.md` | **PASS** | READY WITH CONDITIONS; 3 fixed defects; 3 residual risks; 3 explicit conditions |
| 9 | 150–200 word AI reflection | `docs/reflection.md` | **PASS** | 196 words: usefulness, inaccurate suggestions, verification, one improvement |
| 10 | AI-use record: tool, date, prompts, outputs, changes, verification | `docs/ai_usage_log.md` | **PASS** | Tool/model (version honestly unknown), 2026-11-30, prompts summarised, file-level changes, verification commands |

## Test-evidence summary (real runs, 2026-11-30)

| Command | Result |
|---|---|
| `node tests.js` (in `task-tracker/`) | 14/14 PASS, exit 0 |
| `node verify.js` (in `task-tracker/`) | ALL CHECKS PASSED (13) |
| ESLint recommended over `task-tracker/` | 0 findings |
| Secrets/sinks grep over `task-tracker/` | 0 matches |
| Root `npm test` / `typecheck` / `lint` / `build` | 59/59 / 0 / 0 / exit 0 (baseline intact) |

## Missing items requiring your manual work

1. **Browser execution of T13–T15 and the AC scenarios** — no browser exists in this environment. Open `task-tracker/index.html`, run the scenarios, append results to `docs/test_cases.md`. ~10 minutes.
2. **AppSheet prototype build** — follow `docs/task03_lowcode.md`; capture the 8 checklist screenshots; record observed results (including failures) in the low-code column of `docs/test_cases.md`; add your actual timings to `docs/comparison.md`.
3. **AppSheet plan-terms check** — confirm the free prototype tier terms are still current before relying on them.
4. Optional: approve the pre-existing root-repo dependency upgrades (booking-checker release condition, unrelated to this assignment).

## Integrity statement

No screenshots, platform observations, timings, or test outcomes were invented. Simulated or unexecutable checks are marked NOT RUN / NOT MEASURED / Not executed throughout, and each pending item names its owner (you) and where the evidence belongs.
