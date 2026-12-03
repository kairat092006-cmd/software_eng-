# AI Evidence Appendix

## 1. Tool and model

- **Tool:** Bolt, an AI app builder. The AI worked inside the project with access to file reading and editing, a shell, and a Supabase tool. The shell was used for installing packages, running tests, typecheck, lint and build.
- **Model:** [INPUT NEEDED: the model name and version shown in Bolt, if you can see it]

## 2. Prompts used in this development session

The prompts below are excerpts of the user messages as they appear in the session. Full prompts are in the session history.

**Prompt A (room catalog)**
> Now implement the room catalog in my existing Smart Campus application. Create at least four fictional rooms... Preserve the existing time validation rules. Preserve the fixed current time approach. Do not create real bookings or modify existing booking data. Do not use a backend or database.

**Prompt B (refactoring, testing and quality)**
> Continue working on my existing Smart Campus Room Availability Checker... PART 1 — REFACTORING... PART 4 — AUTOMATED TESTING. Create at least 13 executable tests... Execute the tests... Show the actual terminal output.

**Prompt C (evidence report)**
> Now prepare the final evidence and report material... Use the actual project, code changes, test results and previous AI conversations. Do not invent information.

**Prompt D (deliverables)**
> give me those (source code, README, test files and results, analysis report, AI evidence appendix)

[INPUT NEEDED: prompts used during the initial codebase analysis and planning, which are not visible in this session]

## 3. Key AI outputs and decisions

| Stage | AI output | Decision | Reason |
|-------|-----------|----------|--------|
| Analysis | Risk list and plan | Accepted in part [confirm: from earlier session] | Risks were checked against the files before use |
| Analysis | Suggested database-backed bookings | Rejected [confirm: from earlier session] | The brief says no backend and no stored bookings |
| Catalog | Room data with per-room bookings | Accepted | Matches the requested fields; names were the AI's invention |
| Catalog | Replacing the schedule with a per-check regeneration fix | Modified | You asked to preserve the fixed-time approach, so the behaviour was kept |
| Filters | Claimed filters already existed | Corrected | The code had no filters; they were built in this step |
| Filters | Capacity filter options up to 40+ seats | Extended with 50+ | No room has more than 40 seats, so a 50+ option is needed to show the empty state |
| Refactor | Split UI into components and a rules-only module | Accepted | Each file has one purpose and the rules are testable without the page |
| Tests | Vitest with jsdom and Testing Library | Accepted | Needed for the requested UI test; no other test tools added |
| Requirement AC1 | Planned integer minute check | Not implemented | Left as a known gap in the final report |

## 4. Verification performed

| Check | Command | Result |
|-------|---------|--------|
| Unit and UI tests | `npm test` | 29 of 29 passed |
| Type check | `npm run typecheck` | Exit 0 |
| Lint | `npm run lint` | Exit 0, no messages |
| Build | `npm run build` | Exit 0 |
| Mutation check | Changed equipment matching from "every" to "some" | 11 tests failed; restored and re-run to 29 passing |

Not verified: visual layout on phones and desktops, and behaviour in a real browser.

## 5. Human review

- Checked the stated filter status by searching the code, which showed the filters were absent.
- Checked each test name against the rule it claims to cover.
- Checked the equipment test by breaking the logic on purpose.
- Read the claims in the reports against the test output and line counts.

[INPUT NEEDED: any review you did yourself, such as reading the source files or trying the page in a browser]
