# Background Agent Plan — Hypothetical Asynchronous Coding-Agent Task

Design only. No background agent was run; this is the safeguard blueprint for a future unattended run.

## Hypothetical task

"Add a minimum-lead-time rule: a booking must start at least 15 minutes in the future, with a new error message, tests, README rule update, and QA scenario."

## 1. Isolation

- **Worktree:** agent works in an isolated `git worktree` branched from the approved baseline tag (`baseline-2026-11-23`), never on a shared checkout.
- **Branch:** single branch `agent/min-lead-time`, created from the tag; no pushes to shared branches.
- **Environment:** no network egress except the package registry (read-only, lockfile-frozen install). No access to production, secrets, or other projects. Ephemeral credentials only; auto-expiring.

## 2. Allowed files (allowlist)

- `src/lib/availability.ts` (add rule + message)
- `src/lib/availability.test.ts`, `src/lib/qaScenarios.ts` (tests + scenario)
- `README.md` (rules section only)
- `docs/pattern_decision.md` excluded; anything else requires pre-approval.

**Forbidden paths:** `src/hooks/`, `src/components/`, `src/data/`, `src/App.tsx`, `package.json`, `package-lock.json`, all root configs, `AGENTS.md`, `baseline-snapshot/`, `.bolt/`, `.env` (never readable at all).

## 3. Allowed commands

```
npm install            # lockfile-frozen: npm ci
npm test
npm run typecheck
npm run lint
npm run build
git add / git commit   # on the agent branch only
```

## 4. Time limits

- **Wall clock:** 45 minutes per run; hard kill at 60.
- **Command timeout:** 5 minutes per command.
- **Iterations:** max 3 full check cycles; if checks still fail, stop and hand back — no guessing loops.

## 5. Forbidden operations

- Accessing, reading, or transmitting secrets (including `.env` values).
- Destructive commands (`rm -rf` outside its own worktree, force-push, history rewrite, `git reset --hard` on shared refs).
- Any deployment, publish, or public exposure.
- Installing, removing, or upgrading dependencies.
- Editing files outside the allowlist; reformatting untouched code.
- Disabling lint rules, deleting/weakening tests, or editing checks to pass.
- Merging, pushing to shared branches, or opening PRs beyond draft.
- Fabricating or paraphrasing check output as success.

## 6. Required artifacts before handback

1. **Change summary** — plain-language what/why, files touched.
2. **Diff** — full `git diff baseline-tag...agent-branch`.
3. **Test log** — raw `npm test` output (pass/fail totals).
4. **Build result** — `npm run build` + `npm run typecheck` + `npm run lint` exit codes and output tail.
5. **Risk notes** — self-identified risks, AC impact check (all 5 acceptance criteria), open questions.

## 7. Human approval gate

- The agent opens a **draft PR** only. No merge, deploy, or promotion without a human reviewing the artifacts and explicitly approving.
- Approval requires: artifacts complete, checks green with evidence, allowlist respected, AC-1–AC-5 verified by the reviewer.

## 8. Failure handling and rollback

| Failure | Response |
|---|---|
| Check fails after max cycles | Agent stops, marks PR "blocked", attaches last logs; no workarounds |
| Timeout / crash | Worktree kept for forensics, then discarded; nothing merged |
| Out-of-scope edits detected | Run rejected wholesale; diff reviewed before any reuse |
| Secrets exposure suspected | Revoke credentials immediately; discard worktree |
| Rollback | Worktree is isolated by design — delete branch + worktree (`git worktree remove`, `git branch -D`); the baseline tag and protected main are untouched, so rollback = discard |
