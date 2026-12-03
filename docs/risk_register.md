# Risk Register

Recorded 2026-11-23 · Updated after the approved mitigations (status column reflects post-mitigation state).

Summary: 8 confirmed risks across 5 categories (Correctness, Maintainability, Security, Dependencies, Agent operations), 2 investigated and rejected.

## Register

| ID | Category | Risk (short) | Evidence source | Status | L | I | Score |
|---|---|---|---|---|---|---|---|
| R-01 | Dependencies | Vulnerable dev/build toolchain (vitest critical; vite, postcss high) | `npm audit --json` output | **Partially mitigated 2026-11-23** — lockfile-only fix: 25 → 6 findings; postcss resolved. Major upgrades of vite/vitest still open (release condition). | 2 | 2 | **4** |
| R-02 | Correctness | Verdict/snapshot invariant enforced by hand in 4 places | grep of `src/App.tsx` handler sites | **Mitigated 2026-11-23** — invariant now structural (atomic decision state in `src/hooks/useAvailabilityCheck.ts`); 5 targeted tests added | 2 | 2 | **4** |
| R-03 | Security | `baseline-snapshot/` not gitignored; full source copy could enter version control | `ls -a`, root `.gitignore` contents | Open (low) | 1 | 2 | 2 |
| R-04 | Maintainability | Suppressed `exhaustive-deps` rule; effect depends on manual counter | `src/App.tsx:80-81` (pre-refactor) | **Mitigated 2026-11-23** — suppression deleted; real dependency arrays in `src/hooks/useExplanation.ts`; lint 0 findings, 0 suppressions | 2 | 1 | 2 |
| R-05 | Dependencies | Unused runtime dependency `@supabase/supabase-js` | grep + `npx depcheck` (baseline §5) | Open (low) — removal requires approval | 2 | 1 | 2 |
| R-06 | Maintainability | Time constants duplicated across 3 modules | grep line numbers in risk_review | Open (low) | 1 | 2 | 2 |
| R-07 | Maintainability | README omits explanation feature, QA matrix, AGENTS.md pointer | full README read | Open (low) | 2 | 1 | 2 |
| R-08 | Agent operations | No CI/formatter/git; verification is entirely manual | absence of `.github/`, format script | Open — environment-blocked | 2 | 2 | **4** |
| R-09 | — | "Prod-reachable test hook" | `src/App.tsx:53` build-time gate | **Unsupported — rejected** | — | — | — |
| R-10 | — | "Secrets in client" | grep across `src/` — zero hits | **Unsupported — rejected** | — | — | — |

## Mitigation record (approved and executed 2026-11-23)

### Priority 1 — R-02 · Verdict/snapshot invariant

- **Owner:** project owner (approval holder); implementation delegated to the coding agent.
- **Action taken:** extracted `useAvailabilityCheck` (verdict + room snapshot as one atomic state object; all four decision paths construct or clear the pair in a single update) and `useExplanation` (orchestration moved verbatim). `App.tsx` slimmed to wiring. Engine untouched.
- **Verification performed:** 5 new renderHook invariant tests covering every decision path; full suite **59/59**; typecheck/lint/build exit 0. Full evidence: `docs/final_verification.md`.
- **Residual risk:** Low. The invariant can no longer be broken by adding a new result path without failing compilation of the atomic object.

### Priority 2 — R-01 · Vulnerable dev/build toolchain

- **Owner:** project owner.
- **Action taken (minimal, within scope):** two `npm audit fix --package-lock-only` passes. Findings 25 → 6 (2 critical, 1 high, 3 moderate); postcss cleared; remaining direct: vitest (critical), vite (high).
- **Verification performed:** `npm audit --json` re-run; full check set green after each pass (59/59, tc 0, lint 0, build 0).
- **Residual risk:** **Open — release condition.** Major upgrades of vite/vitest/postcss require explicit approval per AGENTS.md; see `docs/release_decision.md`.

## Deferred items (deliberately not scheduled now)

| ID | Why deferred |
|---|---|
| R-03 | One-line `.gitignore` addition; do together with any future git init. Needs owner decision on snapshot location. |
| R-05 | Dependency removal requires human approval per AGENTS.md; batch with the R-01 upgrade work. |
| R-06 | Pure cleanup; batch with the next refactor window to avoid churning the diff. |
| R-07 | Documentation edit; do alongside the next documentation pass. |
| R-08 | Blocked by the environment (no git/CI available); owner to action in a git-capable environment. |

*Historical note: the original selection section ("Top 2 confirmed risks selected for corrective action") was written before implementation; the mitigation record above supersedes it.*
