# AGENTS.md — Smart Campus Room Availability Checker

## 1. Project Purpose

Smart Campus Room Availability Checker is an academic prototype that allows students to:

- Browse fictional campus rooms.
- Filter rooms by seating capacity and equipment.
- Select a room and check its availability for a proposed time window.
- Optionally receive a natural-language explanation of the availability result.

The project demonstrates two architectural principles:

1. **Deterministic authority:** A deterministic availability engine is the single source of truth for every availability decision.
2. **Non-authoritative explanations:** An optional mock explanation adapter can describe an existing result but must never influence, modify, override, or delay that result.

This is a frontend-only academic prototype.

### Explicit Non-Goals

Do not introduce:

- Authentication or user accounts.
- Databases or persistent storage.
- Backend services.
- Real personal or sensitive information.
- External AI APIs or network-dependent explanation services.
- Client-side API keys, credentials, or other secrets.
- Production deployment or public exposure without explicit approval.

All rooms, bookings, schedules, and hosts are fictional.

---

## 2. Architecture

```text
index.html
└── src/main.tsx
    └── src/App.tsx
        ├── src/lib/availability.ts
        ├── src/lib/explanations.ts
        ├── src/lib/roomFilters.ts
        ├── src/lib/time.ts
        ├── src/lib/qaScenarios.ts
        ├── src/data/campus.ts
        └── src/components/
            ├── Header
            ├── RoomBrowser
            ├── RoomCard
            ├── RoomFilterBar
            ├── CheckerCard
            ├── ResultBanner
            ├── EquipmentIcon
            └── QaMatrix
```

### Module Responsibilities

| Module | Responsibility | Restrictions |
|---|---|---|
| availability.ts | Authoritative availability decisions | No UI, async operations, or explanation dependencies |
| explanations.ts | Optional explanation adapter | Cannot make availability decisions |
| roomFilters.ts | Capacity and equipment filtering | Cannot modify availability verdicts |
| time.ts | Shared time parsing and formatting | Must remain independent of UI |
| campus.ts | Fictional room and booking data | No external data sources |
| qaScenarios.ts | Acceptance scenarios and safety guards | Guards must never be weakened |
| App.tsx | Application state and orchestration | Must preserve module boundaries |
| components/ | Reusable presentation components | No independent availability decisions |

### Architectural Invariants

The following rules are mandatory:

1. `availability.ts` is the only authoritative availability decision-maker.
2. Every availability verdict must originate from the deterministic engine.
3. The explanation adapter must receive a copy of an already-computed verdict.
4. Explanation generation must never modify the original verdict.
5. Explanation failures must not affect the result banner.
6. Disabling explanations must not change application functionality.
7. Room filtering must not change the underlying booking schedule.
8. UI components must not independently reimplement availability rules.

### Data Flow

```text
User Input
    |
    v
Input Validation
    |
    v
Deterministic Availability Engine
    |
    v
Frozen Availability Verdict
    |
    +----------------------+
    |                      |
    v                      v
Result Banner        Optional Explanation
                           |
                           v
                    Explanation Adapter
                           |
                           v
                    Non-authoritative UI
```

The availability verdict must be available immediately after the deterministic calculation, independently of explanation processing.

---

## 3. Mandatory AI Agent Workflow

Every AI agent must follow this workflow before modifying the repository.

### Phase 1 — Repository Inspection

Before implementation:

1. Read this entire AGENTS.md.
2. Inspect `.bolt/prompt` when working in Bolt.
3. Inspect the relevant source files and existing tests.
4. Understand existing architecture and dependencies.
5. Identify the exact files relevant to the requested task.
6. Check the current Git working tree when Git is available.

Never assume that the repository matches an earlier conversation or documentation snapshot.

Do not read `.env`, credentials, secret files, or environment variable values.

### Phase 2 — Impact Analysis

Before making changes:

1. Identify the requested behavior.
2. Identify affected modules.
3. Determine whether the change affects an architectural invariant.
4. Identify possible regressions.
5. Determine which existing tests cover the affected behavior.
6. Identify additional tests needed.

If a change requires human approval under Section 10, stop before implementation and request approval.

### Phase 3 — Implementation

During implementation:

- Make the smallest change that completely solves the task.
- Preserve existing public interfaces unless explicitly authorized.
- Reuse existing utilities and dependencies.
- Avoid duplicate business logic.
- Keep changes within the requested scope.
- Preserve existing tests and acceptance criteria.
- Do not introduce unnecessary abstractions.

### Phase 4 — Verification

After implementation, run all required checks:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Inspect the output of every command.

If a command fails:

1. Identify the failure.
2. Determine whether it was introduced by the changes.
3. Fix only issues within the authorized scope.
4. Rerun the affected checks.
5. Never report an unsuccessful check as passing.

### Phase 5 — Completion Report

Every completed task must include:

- Summary of implemented changes.
- Files modified.
- Explanation of important technical decisions.
- Tests added or modified.
- Actual test results.
- Typecheck, lint, and build results.
- Known limitations or unresolved issues.

Clearly distinguish verified findings from assumptions.

---

## 4. Deterministic Availability Engine

The availability engine is the most critical component of the application.

### Authority Requirements

The engine must remain:

- Deterministic.
- Synchronous.
- Independent of the UI.
- Independent of external services.
- Independent of explanation generation.
- Reproducible for identical inputs.

The same input and schedule must always produce the same verdict.

### Change Restrictions

Changes to the following require explicit human approval:

- Availability rules.
- Rule evaluation order.
- Availability messages.
- Boundary conditions.
- Verdict structure.
- Non-interference guarantees.

An agent must never change availability behavior simply to make a test pass.

### Boundary Testing

Preserve coverage for:

- Start time equal to the current time.
- Start time before the current time.
- End time before start time.
- Zero-duration bookings.
- Duration of exactly 120 minutes.
- Duration greater than 120 minutes.
- Booking outside valid daily boundaries.
- Overlapping bookings.
- Adjacent bookings where one ends exactly when another begins.
- Blocked rooms.
- Invalid and malformed input.

Existing acceptance criteria must remain unchanged unless explicitly approved.

---

## 5. Explanation Adapter — Strict Isolation

The explanation feature is optional and strictly non-authoritative.

It must never:

- Calculate availability.
- Re-run availability rules.
- Modify a verdict.
- Replace a verdict.
- Block the result banner.
- Introduce external dependencies.
- Change application behavior when disabled.

### Failure Handling

Every explanation failure must resolve safely.

Cover at least:

1. Successful explanation.
2. Adapter timeout.
3. Adapter rejection.
4. Malformed explanation output.
5. Empty explanation.
6. Invalid input.
7. Unexpected runtime exception.
8. Explanation disabled.

Each failure must produce an appropriate fallback message.

Every fallback must communicate that the original availability result remains unchanged.

### Non-Interference Requirement

The original verdict must be preserved independently of explanation processing.

After explanation processing, the QA guards must rerun the deterministic checker and verify that its result is byte-identical to the original verdict.

Never remove, bypass, weaken, or conditionally disable these guards.

---

## 6. React and TypeScript Standards

### TypeScript

- Maintain strict TypeScript compatibility.
- Avoid `any` unless explicitly justified.
- Prefer explicit types for public interfaces.
- Handle nullable and optional values safely.
- Avoid unnecessary type assertions.
- Keep data structures predictable.

### React

- Use functional components and hooks.
- Keep components focused on a single responsibility.
- Avoid unnecessary component state.
- Avoid duplicating derived state.
- Use stable keys when rendering lists.
- Avoid unnecessary re-renders.
- Keep business logic outside presentation components.

### Maintainability

- Prefer readable code over clever implementations.
- Avoid deeply nested conditional expressions.
- Extract repeated logic when doing so improves clarity.
- Use descriptive variable and function names.
- Avoid unnecessary comments.
- Add comments only for genuinely non-obvious constraints.

### Dependencies

Use existing project dependencies.

Do not add new UI, icon, styling, state-management, or utility packages without explicit human approval.

---

## 7. Testing and Quality Assurance

Baseline:

- 54 tests.
- 6 test files.
- All tests passing.

This is the documented baseline, not permission to assume that the current repository still has those results.

### Testing Requirements

Every modification affecting the following must include appropriate tests:

- Availability.
- Time parsing.
- Room filtering.
- Explanation processing.
- Application state.
- QA scenarios.

### Test Design

Prefer tests that verify observable behavior rather than implementation details.

Include:

- Normal cases.
- Boundary cases.
- Invalid input.
- Unexpected failures.
- Regression cases.
- Non-interference cases.

Tests must be independent and reproducible.

Do not:

- Delete failing tests.
- Reduce assertions to obtain passing results.
- Mock away the behavior being tested.
- Disable test files.
- Modify expected results without justification and approval.

### Required Quality Gate

All four commands must pass:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

No task is considered fully verified until the actual results are available.

---

## 8. Security and Data Integrity

Although this is a fictional frontend prototype, basic security practices remain mandatory.

- Validate user input before processing.
- Handle malformed input safely.
- Do not trust explanation adapter output.
- Do not render untrusted content as raw HTML.
- Do not expose secrets in source code.
- Do not introduce unnecessary network communication.
- Do not collect or persist personal information.
- Do not introduce unnecessary browser storage.
- Do not silently suppress unexpected errors.

Security improvements must not change the application's intended availability behavior.

---

## 9. UI and UX Requirements

The application should remain simple, accessible, and consistent.

### General Requirements

- Maintain responsive layouts.
- Preserve existing visual conventions.
- Use accessible labels and controls.
- Provide clear validation messages.
- Distinguish available and unavailable results.
- Keep explanation content visually separate from authoritative results.
- Clearly label explanations as non-authoritative.
- Provide appropriate loading, empty, and failure states.

### Explanation Presentation

The explanation panel must never visually suggest that it is responsible for deciding availability.

The deterministic result must remain the primary result displayed to the user.

Do not introduce visual changes unrelated to the requested task.

---

## 10. Human Approval Requirements

Explicit human approval is required before:

- Changing availability rules, order, or messages.
- Modifying availability verdict structures.
- Weakening or removing non-interference guards.
- Adding, removing, or upgrading dependencies.
- Introducing authentication.
- Introducing persistent storage.
- Introducing backend services or network calls.
- Introducing real personal information.
- Removing or weakening existing tests.
- Deploying or publicly exposing the application.
- Making changes outside the requested scope that could affect existing behavior.

If approval is required, explain:

1. What needs to change.
2. Why it is necessary.
3. Which files are affected.
4. What risks are involved.
5. Which tests would verify the change.

Wait for explicit approval before proceeding.

---

## 11. Forbidden Actions

Agents must never:

- Read, access, expose, or commit secrets.
- Read `.env` files or print environment variable values.
- Execute destructive commands outside authorized generated output.
- Delete user-created files.
- Force-overwrite files without authorization.
- Kill processes they did not start.
- Add, remove, or upgrade dependencies without approval.
- Deploy or publish the application without approval.
- Push, merge, or publish changes without approval.
- Modify unrelated files.
- Disable lint rules, tests, or safety guards to bypass failures.
- Fabricate test results.
- Claim that code was tested when it was not.
- Introduce hidden behavior or undocumented functionality.

When uncertain whether an action is permitted, stop and ask.

---

## 12. Scope Discipline

Every task must remain limited to its requested scope.

Before modifying a file, determine whether it is necessary.

After implementation:

- Review the complete diff.
- Identify unexpected modifications.
- Check that existing functionality remains intact.
- Ensure no unrelated files were changed.
- Remove temporary artifacts created during implementation when safe and authorized.

Do not perform opportunistic refactoring.

A technically attractive improvement is not automatically an authorized change.

---

## 13. Definition of Done

A task is complete only when:

- [ ] The requested functionality is implemented.
- [ ] Existing architectural invariants are preserved.
- [ ] No unauthorized changes were introduced.
- [ ] Relevant tests pass.
- [ ] Full test suite passes.
- [ ] TypeScript typecheck passes.
- [ ] Lint passes.
- [ ] Production build passes.
- [ ] Non-interference guards remain intact.
- [ ] The final diff has been reviewed.
- [ ] Actual verification results are documented.

If any requirement cannot be satisfied, report it explicitly rather than claiming completion.

---

## 14. Instruction Loading — Bolt and Other Agents

Bolt automatically loads instructions from `.bolt/prompt`.

The root `AGENTS.md` is maintained as the canonical engineering governance document for human contributors and compatible AI coding agents.

The two files have different responsibilities:

- `.bolt/prompt`: Bolt-specific design conventions and implementation guidance.
- `AGENTS.md`: Architecture, engineering workflow, testing, security, approval requirements, and agent conduct.

Neither file should silently override the mandatory architectural invariants or human approval requirements defined here.

If instructions conflict, preserve the more restrictive safety requirement and request clarification when necessary.

---

## 15. Final Principle

**Correctness takes priority over convenience.**

**Deterministic behavior takes priority over generated explanations.**

**Existing guarantees take priority over unnecessary refactoring.**

**Verified results take priority over claimed results.**

An AI agent is responsible not only for implementing requested functionality but also for preserving the architectural integrity, reliability, and safety of the entire project.
