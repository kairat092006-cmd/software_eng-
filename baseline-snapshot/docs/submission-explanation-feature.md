# Smart Campus Booking Checker — Explanation Feature (Submission Draft)

## 1. Feature Contract

### Inputs

| Input | Type | Constraints |
|---|---|---|
| Room | Room selected from a fixed fictional schedule | Must exist in the schedule; blocked rooms cannot be selected |
| Start / End time | `datetime-local` strings parsed to local `Date`s | Both required, must parse, end strictly after start, start strictly in the future, duration ≤ 120 min |
| Explanation toggle | boolean checkbox ("Explain this result") | Optional; defaults to **off** |

### Outputs

- **Availability result** (authoritative): one of `available` / `unavailable` / `invalid` with a fixed, deterministic message. Produced only by the deterministic checker.
- **Explanation** (non-authoritative, only when toggled on): one of
  - an explanation paragraph (≤ 800 chars), or
  - a fallback message with reason `invalid_input` | `timeout` | `adapter_error`.

### Explanation toggle behaviour

- **Off (default):** no explanation code runs at all. The page behaves exactly as the original booking checker.
- **On:** after each check, a copy of the decided result is sent to the mock adapter; the panel below the result shows the generated text, a loading state, or a fallback message. Toggling off hides the panel and clears pending state.

### Validation rules (explanation input)

Strict, applied before any generation: known status; non-empty room ID ≤ 32 chars; room name ≤ 80 chars; non-empty message ≤ 500 chars; time values ≤ 32 chars. Any violation → fallback `invalid_input`.

### Timeout / failure fallback behaviour

| Situation | Behaviour |
|---|---|
| Adapter slower than timeout (2 s default) | Promise race resolves with fallback `timeout`; generation is cancelled |
| Simulated adapter failure (`failureMode: 'error'`) | Fallback `adapter_error` |
| Malformed / unexpected adapter output | Fallback `adapter_error` |
| Invalid or oversized explanation input | Fallback `invalid_input` |

All fallback messages state explicitly that the availability result is unchanged and remains the final decision.

### Non-authoritative guarantee

The explanation layer **only reads** an already-completed verdict. It cannot alter, override, or re-decide availability. Every QA scenario and every adapter test re-runs the deterministic checker after the explanation layer has executed and asserts the verdict is byte-identical.

### Explicit non-goals

- No authentication / login
- No database or persistence of any kind
- No real personal data (all rooms, bookings, and hosts are fictional)
- No client-side API secrets (the adapter is a local mock; no external service is called)

---

## 2. Architecture & Flow

```mermaid
flowchart TD
    U[User submits form / switches room] --> C[Deterministic Checker<br/>lib/availability.ts]
    C --> R[Verdict + message<br/>authoritative, frozen]
    R --> UI[Result banner]
    R -->|copy of decided result, only if toggle ON| V{Validate inputs}
    V -->|invalid / oversized| F[fallback: invalid_input]
    V -->|valid| A[Mock adapter<br/>lib/explanations.ts]
    A -->|delay| T{Timeout race}
    T -->|too slow| F2[fallback: timeout]
    T -->|in time| O{Output well-formed?}
    O -->|no| F3[fallback: adapter_error]
    O -->|yes| OK[Explanation text]
    F & F2 & F3 & OK --> P[Explanation panel<br/>labelled non-authoritative]
    R -.->|re-run with same inputs| G[Non-interference guard<br/>verdict must be identical]
```

**Step-by-step**

1. The user's form input goes **only** to the deterministic checker (`checkFormAvailability`), which applies the rules in a fixed order (missing room → missing/invalid times → end ≤ start → past start → duration > 120 min → blocked room → booking overlap → available).
2. The verdict is stored and rendered immediately. It is frozen; nothing downstream can rewrite it.
3. If — and only if — the explanation toggle is on, a *copy* of the verdict plus the room snapshot taken at decision time is handed to the explanation layer.
4. The explanation layer validates the copy, then runs the mock adapter under a timeout race.
5. Whatever comes back (text or fallback) is rendered in a panel explicitly labelled "Explanation (non-authoritative)".
6. A non-interference guard (in tests and in every QA scenario) re-runs the checker with the same inputs and asserts the verdict is unchanged — the architectural proof that explanation failures cannot corrupt availability.

**Failure isolation:** every failure path is inside `generateExplanation`; it always resolves (never rejects, never hangs past the timeout), so the page and the verdict are unaffected. With the toggle off, none of this code executes.

---

## 3. Test Results Table

All runs: **54/54 tests passing** (deterministic booking suite 13, room filters 7, campus data 3, App UI 9, explanation adapter 13, QA scenarios 9). Typecheck, lint, and production build clean.

| Case ID | Scenario | Input | Expected Outcome | Observed Outcome | Decision Intact |
|---|---|---|---|---|---|
| QA-1 | Available room & valid slot | A101 (open), 12:30–13:30, no conflicts | available; explanation generated; decision unchanged | available, "A101 is available…"; explanation generated; re-check identical | Yes |
| QA-2 | Overlapping booking | A101, 11:30–12:30 (overlaps "Intro to Algorithms" 11:00–12:00) | unavailable (overlap); unchanged | unavailable, "Overlaps with an existing booking: 'Intro to Algorithms'…"; unchanged | Yes |
| QA-3 | Blocked room | D404 (maintenance), 11:00–12:00 | unavailable (blocked); unchanged | unavailable, "D404 (Newton Lab) is unavailable. Closed for equipment maintenance…"; unchanged | Yes |
| QA-4 | Invalid time range + malformed dates | end 10:00 before start 13:00; "not-a-date" strings | invalid for both; unchanged | invalid, "End time must be later than the start time." / invalid, "Please choose both a start and an end time."; unchanged | Yes |
| QA-5 | Past time attempt | A101, 09:00–09:30 (both past) | invalid; unchanged | invalid, "Start time must be later than the current time."; unchanged | Yes |
| QA-6 | Empty explanation context | empty room ID + empty message | fallback invalid_input; unchanged | fallback (invalid_input), "…request data was incomplete or too long…"; unchanged | Yes |
| QA-7 | Overlong explanation input | 501-char message (limit 500) | fallback invalid_input; unchanged | fallback (invalid_input); unchanged | Yes |
| QA-8a | Simulated timeout | valid verdict, forced timeout failure mode | fallback timeout; unchanged | fallback (timeout); unchanged | Yes |
| QA-8b | Simulated adapter failure | valid verdict, forced error failure mode | fallback adapter_error; unchanged | fallback (adapter_error); unchanged | Yes |

"Decision Intact" = the deterministic checker was re-run with identical inputs after the explanation layer executed and produced a byte-identical verdict.

---

## 4. Agentic Review & Reflection

### Evaluated findings

| ID | Title | Status | Resolution |
|---|---|---|---|
| F-01 | Test-only failure hook (`window.__explanationOptions`) reachable in production — console user could force all explanations into fallback | **Confirmed · fixed** | Hook access is now compiled out of non-test builds (`import.meta.env.MODE === 'test'` gate in the App); production always passes clean options |
| F-02 | Explanation payload built from `selectedRoom` rather than the room the verdict was decided for — correctness depended on state-update ordering | **Confirmed · fixed** | Verdict and room are now snapshotted together (`resultRoomId` set in the same handler as every `setResult`), so the explanation always describes the room the verdict was about |
| F-03 | Effect suppresses `exhaustive-deps` and runs only on a counter — safe today, fragile under refactor | Confirmed · accepted | Not fixed (would exceed "minimal fixes" scope); safe as long as `requestId` is bumped on every result change |
| F-04 | Millisecond time constants duplicated across three files | Confirmed · accepted | Cosmetic duplication only; no desync exists today |
| F-05 | Malformed dates and empty fields share one error message | Confirmed · accepted | Handled, but the message could be more specific; UX polish, not a correctness issue |
| H-01 | Output > 800 chars would fall back mid-generation | Hypothetical / unverified | Mock output never approaches the limit; needs a boundary test before a real adapter |
| H-02 | Stale-room explanation race | **Downgraded** | Unreproducible after F-02's snapshot fix; no failing test could be constructed |
| H-03 | Unbounded time-value strings hit the generic `invalid_input` fallback | Hypothetical / unverified | Browser `datetime-local` input enforces its own format; not reachable through the real UI |

### Reflection outline

**What AI generated**
- The explanation adapter, its validation rules, failure modes, and fallback copy
- The QA scenario definitions, runner, and collapsible QA matrix UI
- All test files (adapter unit tests, UI interaction tests, per-scenario non-interference guards)
- The initial review findings, including severity and evidence citations

**What I manually verified**
- Ran the full suite after every change (54/54 green) plus typecheck, lint, and the production build
- Confirmed the deterministic checker and its tests were never modified by any explanation work
- Traced each failure path by hand: timeout race, simulated error, malformed output, oversized/empty input — each resolves to a fallback, never a hang or a changed verdict
- Verified the two fixes: the hook is inert outside test mode; `resultRoomId` is set in every code path that sets a result (submit, room switch, filter clear, reset)
- Checked the review findings against real code (line-level evidence) before acting on them; rejected or downgraded the three hypotheticals

**What I changed as a result**
- Fixed F-01 and F-02 (the only confirmed findings in scope)
- Accepted F-03/F-04/F-05 as documented, out-of-scope polish
- Retired H-02 after the F-02 fix removed the suspected race
