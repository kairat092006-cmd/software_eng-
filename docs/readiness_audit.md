# Task #04 Part 3 — Agent Readiness Audit

Recorded 2026-11-23 · Read-only stage. Evidence gathered by reading files and running read-only commands (`grep`, `npm audit --json`, `npm outdated`, `npx depcheck`). All checks referenced were actually executed; results in `docs/baseline.md` §5.

**Overall level: Level 2 — Documented** (strong documentation and guardrails; missing automation, formatting, and a git-capable environment keep it out of Level 3).

## Dimension-by-dimension audit

### 1. Repository structure

- **Found:** Clean, purposeful layout — `src/lib` (pure logic + colocated tests), `src/components` (8 UI files), `src/data` (fictional schedule + tests), `src/App.tsx` (page state), `docs/` (5 documents), root configs. One file per concern; no dead files (a previous cleanup removed orphaned code).
- **Issue:** `baseline-snapshot/` (full tree copy) sits inside the root — flagged as R-03. `node_modules/` present as expected.
- **Evidence:** file listing; earlier grep-based cleanups recorded in project history.
- **Assessment:** Good, with one housekeeping flaw. **Contributes: Level 2.**

### 2. README accuracy

- **Found:** README accurately documents setup, run, test, other checks, all 4 rooms, all 5 availability rules (verified against `availability.ts:4` — `MAX_DURATION_MINUTES = 120` matches "at most 120 minutes"), and the project structure.
- **Issue:** No mention of the explanation feature, the QA matrix, or `AGENTS.md` (R-07). An agent or newcomer reading only the README gets an incomplete picture of the architecture's core contract.
- **Evidence:** full read of `README.md`; grep for "explanation" → no hits.
- **Assessment:** Accurate but incomplete. **Contributes: Level 2.**

### 3. Reproducible setup

- **Found:** `npm install` + Node 18+ documented; `package-lock.json` (194,583 bytes) committed, so a fresh install reproduces the exact tree. No native builds, no postinstall scripts beyond standard tooling.
- **Issue:** Node version is documented only as "18 or newer" in prose — no `engines` field, no `.nvmrc`. Verified in this environment: Node 22 works.
- **Evidence:** README §Setup; `package.json` (no `engines`); `ls` shows `package-lock.json`.
- **Assessment:** Reproducible in practice, not enforced in config. **Contributes: Level 2.**

### 4. Dependency pinning

- **Found:** All 22 dependencies use caret ranges (`^`). Reproducibility currently rests entirely on `package-lock.json`, which is present and complete.
- **Evidence:** `node -e` scan → `total deps: 22 | range-pinned: 22`.
- **Issue:** Ranges + an outdated lockfile chain into R-01 (25 audit findings). Exact-version pinning would make audit drift more visible per-change.
- **Assessment:** Lockfile-adequate, not strict. **Contributes: Level 2.**

### 5. Tests and test execution

- **Found:** 54 tests across 6 files, colocated with source, covering the deterministic engine (13), filters (7), data (3), explanation adapter (13), QA scenarios incl. non-interference guards (9), and UI via jsdom (9). Single command, deterministic, ~3 s. This is a genuine strength — tests encode the architecture's core guarantee (verdict never altered by the explanation layer).
- **Issue:** No coverage tooling configured; no CI to enforce the suite; UI tests are jsdom, not a real browser (documented honestly in README).
- **Evidence:** `npm test` → 54/54 (recorded 2026-11-23).
- **Assessment:** Strong suite, missing enforcement. **Contributes: Level 2, on the boundary of 3 for this dimension.**

### 6. Lint / type / build

- **Found:** All three configured and **currently green**: `npm run typecheck` exit 0, `npm run lint` exit 0 with zero findings, `npm run build` exit 0 (~180 kB JS). TypeScript strict mode.
- **Issue:** One suppressed lint rule (`src/App.tsx:80`, R-04); lint covers the repo but nothing runs it automatically.
- **Assessment:** Green and strict, one caveat. **Contributes: Level 2.**

### 7. Logging and security safeguards

- **Found:** No `console.*` calls in application code (`grep -rn "console\." src/` excluding tests → zero hits); no secrets, tokens, or env reads in the client (`grep -rniE "api[_-]?key|secret|token|password" src/` → zero hits; no `import.meta.env`/`process.env` outside the build-time test gate). Failure-injection hook is compile-time gated out of production (`src/App.tsx:53`). No network calls at all — the app is fully local.
- **Assessment:** Excellent for a prototype; attack surface is effectively nil. **Contributes: Level 3-equivalent for this dimension.**

### 8. AGENTS.md, permissions, review gates

- **Found:** `AGENTS.md` exists at root with purpose, architecture, commands, conventions, testing expectations, review requirements, explicit human-approval triggers (engine changes, dependency changes, verdict-affecting changes, deployment), and a forbidden-actions list (secrets, destructive commands, production deployment, unapproved dependencies, unrelated files, unapproved merges, fabrication, bypassing guards). Baseline integrity is preserved via `baseline-snapshot/` with a 54-test checksum.
- **Issue:** Bolt does not auto-load `AGENTS.md` (documented in the file itself — `.bolt/prompt` serves that role here); in a git-capable environment the file would need to be honoured by tooling/convention. Review gates currently depend on discipline, not automation (ties to R-08).
- **Assessment:** Comprehensive content, limited enforcement. **Contributes: Level 2.**

## Level definitions applied

| Level | Meaning | Met? |
|---|---|---|
| 1 — Baseline | Code runs; ad-hoc verification; minimal docs | Exceeded |
| 2 — Documented | Accurate docs, commands, tests, review rules written down; verification manual | **Met (overall)** |
| 3 — Agent-ready | Level 2 **plus**: automated enforcement (CI running the full check set on every change), formatting gate, strict version pinning, machine-readable agent instructions that tooling actually loads, reproducible-from-scratch setup verified in CI | Not met |

## Missing requirements to reach Level 3

1. **CI pipeline** running `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` on every change (requires a git-capable environment — blocked here).
2. **Formatter + format check** (e.g. Prettier) integrated into CI.
3. **Strict dependency pinning** (exact versions or lockfile-only upgrades with audit gate).
4. **`engines` field / `.nvmrc`** pinning the Node version.
5. **Agent instructions loaded by tooling** (in this workspace: `.bolt/prompt` only; `AGENTS.md` honoured by convention).
6. **Resolve R-03** (snapshot location/gitignore) so the tree is clean for version control.
7. **README completion** (R-07) so documentation matches the actual architecture.

Items 1–3 are environment-blocked in this workspace; items 4, 6, 7 are small, actionable changes awaiting approval. None were made in this read-only stage.
