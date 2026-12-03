# AGENTS.md — Smart Campus Room Availability Checker

Instructions for AI agents and human contributors working in this repository.

## Project purpose

A prototype web app that lets a student filter fictional campus rooms by seats and equipment, select a room, and check whether a proposed time window is free. It exists to demonstrate two things:

1. A **deterministic availability engine** — the single, authoritative decision-maker for all availability verdicts.
2. An **optional, strictly non-authoritative explanation feature** — a mock adapter that can describe a verdict in prose but can never alter, override, re-decide, or delay it.

This is an academic prototype: all rooms, bookings, and hosts are fictional; nothing is stored; there is no backend. Explicit non-goals: **no authentication, no database, no real personal data, no client-side API secrets.**

## Architecture

```
index.html
└── src/main.tsx                 entry point; mounts App
    └── src/App.tsx              page state: form, room selection, verdict, explanation toggle, QA matrix
        ├── src/lib/availability.ts     AUTHORITATIVE engine — the only code that decides availability
        ├── src/lib/explanations.ts     NON-AUTHORITATIVE mock adapter (validation, delay/timeout, failure modes, fallbacks)
        ├── src/lib/roomFilters.ts      capacity / equipment filtering
        ├── src/lib/time.ts             shared time parsing & formatting
        ├── src/data/campus.ts          fictional schedule (4 rooms, 6 bookings, built relative to session clock)
        ├── src/components/             Header, RoomBrowser, RoomCard, RoomFilterBar, CheckerCard, ResultBanner, EquipmentIcon, QaMatrix
        └── src/lib/qaScenarios.ts      8 acceptance scenarios, each with a non-interference guard
```

Data flows in one direction: user input → deterministic engine → frozen verdict → (optionally, a *copy* of the verdict) → explanation adapter → labelled non-authoritative panel. The explanation layer is strictly downstream; see Review requirements.

## Setup

Requires Node.js 18+ and npm.

```bash
npm install
```

## Commands

| Purpose | Command |
|---|---|
| Dev server | `npm run dev` |
| Tests (all) | `npm test` |
| Type-check | `npm run typecheck` |
| Lint | `npm run lint` |
| Production build | `npm run build` |

There is no formatter configured. `npm audit` and `npm outdated` may be run for reporting; do not "fix" their findings without human approval (see forbidden actions).

## Conventions

- TypeScript strict, Vite + React 18, Tailwind CSS, Lucide React icons. Do not add UI/icon/theme packages.
- Import project modules with the `@/` alias (`@/lib/availability`), not deep relative paths.
- Tests are colocated with the code they cover (`*.test.ts(x)`).
- No comments except where a constraint is genuinely non-obvious.
- Keep the deterministic engine free of UI, async, and explanation concerns.
- Any new failure path in the explanation layer must resolve (never reject, never hang) and must state that the availability result is unchanged.

## Testing expectations

- Every change that touches availability, filtering, time logic, explanations, or the QA matrix must be accompanied by tests.
- Baseline: **54 tests, 6 files, all passing.** `npm test` must stay green; a change that removes or weakens an existing test requires human approval.
- The per-scenario non-interference guards (in `qaScenarios.ts`) are load-bearing: each re-runs the deterministic checker after the explanation layer executes and asserts the verdict is byte-identical. Do not remove or weaken them.
- Run the full set before reporting completion: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Report actual output; never fabricate or summarise a failed run as success.

## Review requirements

Before any change is considered complete, the reviewer (human or AI) must verify:

1. **Authority preserved** — the explanation feature and UI do not alter, override, or re-decide any verdict, including on timeout, adapter failure, malformed output, or bad input.
2. **Failure isolation** — every explanation failure path resolves to a clearly-labelled fallback; the result banner is never blocked or corrupted.
3. **Checks green** — test, typecheck, lint, and build all pass on the actual repository, with evidence.
4. **Non-goals respected** — no auth, no database, no real PII, no client-side secrets introduced.
5. **Scope discipline** — changes limited to what was asked; unrelated files untouched.

Findings should separate **confirmed** issues (with file and command evidence) from **hypotheses** (unverified observations).

## Substantial changes — human approval required

The following require explicit human approval **before** implementation:

- Changes to the availability engine's rules, their order, or their messages
- Any change that could alter an availability verdict or weaken a non-interference guard
- Adding, removing, or upgrading dependencies (including dev dependencies)
- Changes to authentication, data persistence, or network calls (currently none exist)
- Changes to the test suite that remove or weaken existing assertions
- Any production deployment or public exposure of the app

## Forbidden actions

An agent must never, under any circumstance:

- **Access, read, exfiltrate, or commit secrets** — API keys, tokens, credentials, or environment variable values (including files like `.env`).
- **Run destructive commands** — `rm -rf` outside the project's own generated output, force-overwriting files it did not write, deleting or dropping data, killing processes it did not start.
- **Deploy to production** or any publicly reachable environment, or publish/package the app for distribution.
- **Add, remove, or upgrade dependencies** without prior human approval.
- **Modify files unrelated to the task at hand** — no drive-by refactors, no reformatting untouched files, no "cleanup" beyond the requested scope.
- **Merge, publish, or push** anything without explicit human approval (including pull requests and branch operations on any remote).
- **Fabricate results** — never report a check as passing without running it, and never edit code or tests to make a failing check appear green.
- **Bypass safety checks** — no disabling lint rules, guards, or tests to make an obstacle disappear instead of diagnosing it.

## Instruction loading (Bolt note)

Bolt automatically loads agent instructions from `.bolt/prompt` (already present, containing the project's design conventions); it does not auto-load a root `AGENTS.md`. This file is therefore preserved as the assignment deliverable and as the canonical instruction set for human contributors and any agent used in a git-capable environment. The two files coexist: `.bolt/prompt` governs Bolt-specific design defaults; `AGENTS.md` governs conduct, review, and safety in this repository.
