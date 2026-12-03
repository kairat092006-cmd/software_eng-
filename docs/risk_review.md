# Task #04 Part 1 — Risk Review

Recorded 2026-11-23 · Read-only stage: no application files were modified.
Method: direct code inspection (`grep`, file reads), `npm audit --json`, dependency analysis. Every finding below lists its evidence; AI-suggested findings were checked against the code and two were rejected (R-09, R-10).

## Risk catalogue

### R-01 — Vulnerable dev/build toolchain · Dependencies

- **Category:** Dependencies
- **Cause:** Outdated major versions of `vite`, `vitest`, `postcss` (and transitive packages) with known advisories.
- **Event:** Running `npm install` in a fresh environment or CI downloads the vulnerable versions; build/test tooling executes with them.
- **Consequence:** Exploitation of a dev-time tool during build on untrusted input (e.g. malicious source filenames/content in a contributor environment). Users of the built app are unaffected.
- **Affected:** `package.json` / `package-lock.json` (devDependencies).
- **Evidence (actual command output):** `npm audit --json` → `{"low":2,"moderate":7,"high":14,"critical":2}`; direct packages affected: `DIRECT critical vitest`, `DIRECT high vite`, `DIRECT high postcss`.
- **Classification:** **Confirmed** (reproduced command output).
- **Likelihood:** 2 · **Impact:** 2 · **Score: 4**
- **Mitigation:** Review `npm audit fix` on the lockfile; plan major upgrades of vite/vitest/postcss as a separate approved change. **Verification:** `npm audit --json` reports 0 for critical/high on direct deps; `npm test && npm run build` still green.
- **Residual risk:** Low — remaining advisories on transitive packages may persist until ecosystem updates land.

### R-02 — Verdict/snapshot invariant maintained by hand in four places · Correctness

- **Cause:** The invariant "every verdict is stored with the room it was decided for" (established by fix F-02) is enforced by discipline, not structure: `setResult` and `setResultRoomId` are separate `useState` calls.
- **Event:** A future maintainer adds a fifth result-recording path (or edits an existing one) and sets one without the other.
- **Consequence:** Verdict and room snapshot diverge → explanation describes a different room than the verdict — the exact defect class F-02 fixed. AC-1/AC-4 weaken silently.
- **Affected:** `src/App.tsx` lines 87–88, 96–97, 106–107, 114–115.
- **Evidence:** grep of `src/App.tsx` shows 4 handler sites each pairing `setResult`/`setResultRoomId`/`setExplanation` by hand; no shared function or atomic state object.
- **Classification:** **Confirmed** (structural fact; the *failure event* is future-tense, hence not a live bug).
- **Likelihood:** 2 · **Impact:** 2 · **Score: 4**
- **Mitigation:** The approved Task #03 refactor (extract `useAvailabilityCheck` hook holding verdict+snapshot atomically). **Verification:** full suite incl. non-interference guards; new code paths cannot set one without the other.
- **Residual risk:** Low after refactor; Medium if deferred.

### R-03 — Unauthenticated client bundle history reachable via gitignore error · Security

- **Category:** Security
- **Cause:** The root `.gitignore` lists `node_modules/` and `dist/`, but `baseline-snapshot/` — a complete copy of the source tree including `package-lock.json` — sits inside the project root and is **not** ignored.
- **Event:** If this workspace is ever synchronised, zipped, or migrated to git wholesale, the snapshot (including any future secrets accidentally copied into it) would be included in the transfer.
- **Consequence:** Duplicate/stale code entering version control, or leakage of anything sensitive later placed in the snapshot.
- **Affected:** `/baseline-snapshot/`, root `.gitignore`.
- **Evidence:** `ls -a /home/project` shows `baseline-snapshot/`; root `.gitignore` read — no entry for it; baseline-snapshot contains a full source copy (see file listing).
- **Classification:** **Confirmed** (the exposure exists; the *consequence* requires a future sync event).
- **Likelihood:** 1 · **Impact:** 2 · **Score: 2**
- **Mitigation:** Add `baseline-snapshot/` to `.gitignore` before any git init/sync; or move the snapshot outside the project tree. **Verification:** `git check-ignore baseline-snapshot` (once git is available) or `grep baseline .gitignore`.
- **Residual risk:** Low.

### R-04 — Suppressed lint rule creates fragile effect dependency · Maintainability

- **Cause:** `src/App.tsx:80` disables `react-hooks/exhaustive-deps`; the effect reads `result`, `selectedRoom`, `startValue`, `endValue` but depends only on `[requestId]`.
- **Event:** A maintainer adds a new input to the effect (e.g. `now`) and forgets to bump `requestId` in the corresponding handler.
- **Consequence:** Explanation layer sees stale input; subtle mismatch between what the user sees and what was explained. Silent, hard-to-reproduce.
- **Affected:** `src/App.tsx` lines 44–81 (esp. 80–81).
- **Evidence:** `grep -n "exhaustive-deps" src/` → single hit at `src/App.tsx:80`; dep array `[requestId]` at line 81.
- **Classification:** **Confirmed** (disable comment and dep-array fact verified in code).
- **Likelihood:** 2 · **Impact:** 1 · **Score: 2**
- **Mitigation:** Task #03 refactor restores real dependency arrays and deletes the disable comment. **Verification:** `npm run lint` still 0 findings; explanation UI tests pass unchanged.
- **Residual risk:** Low.

### R-05 — Unused runtime dependency invites confusion and supply-chain surface · Dependencies

- **Cause:** `@supabase/supabase-js` is declared in `dependencies` but imported by no file under `src/`.
- **Event:** A future contributor, seeing it in `dependencies`, assumes a backend exists and starts building against it, or an agent "helpfully" wires it up.
- **Consequence:** Scope creep violating the project's explicit non-goals (no DB/auth); extra install weight and one more package in the audit surface.
- **Affected:** `package.json` `dependencies`; absence of usage in `src/`.
- **Evidence:** `grep -rn "supabase" src/` → no hits in application code; `npx depcheck` (recorded in `docs/baseline.md` §5) reports "Unused dependencies: @supabase/supabase-js".
- **Classification:** **Confirmed** (verified by grep and depcheck).
- **Likelihood:** 2 · **Impact:** 1 · **Score: 2**
- **Mitigation:** Remove the dependency (requires human approval per AGENTS.md). **Verification:** `npm ls @supabase/supabase-js` empty; suite and build still green.
- **Residual risk:** Low.

### R-06 — Duplicated time constants risk unit desynchronisation · Maintainability

- **Cause:** Millisecond constants are defined in three modules: `availability.ts:25` (`MINUTE`), `campus.ts:20-21` (`HOUR`, `MIN`), `qaScenarios.ts` (local `HOUR`).
- **Event:** A future change adjusts one file's constant (e.g. redefining `MINUTE`) without the others.
- **Consequence:** Schedule builder and availability checker disagree on time units → wrong duration/overlap verdicts that still pass module-local tests.
- **Affected:** `src/lib/availability.ts:25`, `src/data/campus.ts:20-21`, `src/lib/qaScenarios.ts`.
- **Evidence:** grep output shown above with line numbers.
- **Classification:** **Confirmed** (duplication verified); consequence plausible.
- **Likelihood:** 1 · **Impact:** 2 · **Score: 2**
- **Mitigation:** Export `MINUTE_MS`/`HOUR_MS` from `time.ts` and import in all three. **Verification:** suite green; grep shows single definition.
- **Residual risk:** Low.

### R-07 — README under-documents the explanation feature and QA matrix · Maintainability

- **Cause:** `README.md` documents the deterministic rules and structure but not the explanation feature, its toggle, or the QA matrix; it also doesn't mention `AGENTS.md`.
- **Event:** A new contributor or agent reads only the README and modifies explanation behaviour without knowing the non-authoritative contract or running the QA scenarios.
- **Consequence:** Well-intentioned change violates the architecture's core guarantee; review gates bypassed.
- **Affected:** `README.md`.
- **Evidence:** README read in full — sections cover setup/run/test/rules/structure; "explanation" appears nowhere.
- **Classification:** **Confirmed** (omission verified by reading the file).
- **Likelihood:** 2 · **Impact:** 1 · **Score: 2**
- **Mitigation:** Add a short section on the explanation feature, the non-authoritative contract, and a pointer to AGENTS.md. **Verification:** README review against `docs/submission-explanation-feature.md` §1.
- **Residual risk:** Low.

### R-08 — No CI, no formatter, no git — verification is entirely manual · Agent operations

- **Cause:** The workspace has no CI config, no formatter, and git is blocked by the platform. Every guarantee rests on an agent or human remembering to run `npm test/typecheck/lint/build`.
- **Event:** A change lands (via an agent or contributor) without running the full check set.
- **Consequence:** A regression reaches the demo/submission undetected; AGENTS.md's "checks green" review requirement is unverifiable after the fact.
- **Affected:** repository root (no `.github/`, no CI config); environment limitation.
- **Evidence:** `package.json` scripts contain no format/CI entry; no `.github/` directory; platform blocks git (recorded in `docs/baseline.md` §4).
- **Classification:** **Confirmed** (absence verified).
- **Likelihood:** 2 · **Impact:** 2 · **Score: 4**
- **Mitigation:** In a git-capable environment: add CI workflow running the 4 checks on every PR; add Prettier. Here: keep the AGENTS.md requirement that every change reports actual check output. **Verification:** presence of workflow file + green run in CI history.
- **Residual risk:** Medium until a git-capable environment exists.

---

## Investigated and rejected findings

### R-09 — "Test hook `window.__explanationOptions` is reachable in production" · **Unsupported**

This was suggested by an AI reviewer in a previous stage. **Rejected after inspection:** `src/App.tsx:53` gates the hook behind `import.meta.env.MODE === 'test'`, which Vite statically replaces at build time; production bundles cannot reach it. The gating was itself a prior fix (F-01). Any claim that the hook is live in prod is outdated.

### R-10 — "Secrets or credentials in the client" · **Unsupported**

Checked: `grep -rniE "api[_-]?key|secret|token|password" src/` (excluding tests) → **zero hits**; no `import.meta.env`/`process.env` usage in application code; no `.env` file in the repo root. Confirms AC-5 and rejects the hypothesis.

---

## Scoring rubric

Likelihood and Impact are each scored 1–3 (1 = low, 3 = high). Score = likelihood × impact (1–9).

| ID | Category | Confirmed? | L | I | Score |
|---|---|---|---|---|---|
| R-01 | Dependencies | Yes | 2 | 2 | 4 |
| R-02 | Correctness | Yes | 2 | 2 | 4 |
| R-08 | Agent operations | Yes | 2 | 2 | 4 |
| R-03 | Security | Yes | 1 | 2 | 2 |
| R-04 | Maintainability | Yes | 2 | 1 | 2 |
| R-05 | Dependencies | Yes | 2 | 1 | 2 |
| R-06 | Maintainability | Yes | 1 | 2 | 2 |
| R-07 | Maintainability | Yes | 2 | 1 | 2 |
| R-09 | (rejected) | No — unsupported | — | — | — |
| R-10 | (rejected) | No — unsupported | — | — | — |
