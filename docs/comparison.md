# Task #07 — Code vs Low-Code Comparison

Date: 2026-11-30 · **Evidence policy:** every number in the code column comes from commands actually executed in this session; every AppSheet cell that requires hands-on platform work is marked **NOT MEASURED** and must be filled in by you. Estimated ranges are labelled as estimates and never presented as measurements.

## Time measurements

| Activity | Code (HTML/CSS/JS) | Low-code (AppSheet) |
|---|---|---|
| Setup | ~0 min — files created directly in the workspace; `node verify.js` needed no install (measured: no setup commands were required beyond `cd`) | NOT MEASURED — account + sheet + wizard steps; estimate 20–40 min for a first-time user |
| Implementation | One working session: 3 JS files + HTML + CSS (7 files, ~10 KB total) | NOT MEASURED — estimate 30–60 min incl. column config and views |
| Debugging | **Measured: 2 real debug cycles.** (1) ES-module/CJS mismatch in the first verifier (fixed by rewriting as ESM); (2) the ID-counter fix broke T10/T10b and was reworked after the tests caught it (`docs/agent_review.md` F-03) | NOT MEASURED |
| Testing | **Measured:** `node tests.js` 14/14 pass, `node verify.js` all pass; +3 browser-only cases not executable here | NOT MEASURED — 8-screenshot checklist pending |

## Evidence-based matrix

| Dimension | Code implementation | Low-code (AppSheet) | Winner |
|---|---|---|---|
| **Test results so far** | 14/14 executed + 13-check verifier, all passing (real runs) | 0 executed — checklist pending | Code (on current evidence) |
| **Setup friction** | None (no install, no account) | Google account; plan terms to verify | Code |
| **Customization (styling/behaviour)** | Full control — CSS, exact messages, exact trim semantics | Constrained to platform options; trimmed storage needs a workaround (`docs/task03_lowcode.md`) | Code |
| **Maintainability** | 7 small files, plain JS, readable by a beginner; tests guard regressions | No code to maintain, but logic lives in platform UI config — versioning is opaque | Tie, different failure modes |
| **Security posture** | `textContent`-only rendering (verified 0 dangerous sinks), zero dependencies, no secrets | Platform-managed XSS surface; sharing/config risk sits with the human | Code (verifiable) — platform likely strong but unauditable here |
| **Portability** | Any browser, any host, works from `file://` | Locked to AppSheet/Google ecosystem; export path non-trivial | Code |
| **Versioning** | File-based; diffable; snapshot preserved in repo | Platform history only; no textual diffs of config | Code |
| **Mobile UX out of the box** | Basic responsive CSS only | Platform's native phone rendering (claimed, unverified here) | Low-code (per platform claims) |
| **Limitations** | No persistence (by design); browser-only cases need manual testing | Trim workaround; sharing requires accounts; free-tier drift risk | Different, documented |
| **Cost** | £0 | £0 at prototype tier (plan terms must be re-checked — subject to vendor change) | Tie (conditional) |

## Measured comparison of test behaviour

Both implementations target identical ACs. The code version's behaviour is machine-verified (T01–T12 + F-01/T10b). The AppSheet version's behaviour **cannot be confirmed** until the setup steps are performed and the checklist in `docs/task03_lowcode.md` is completed — notably AC-2's trim-on-save, where the platform may behave differently from the code (documented as the most likely divergence).

## Recommendation

**Use the code implementation as the primary deliverable**, on measured evidence: it is the only version with executed passing tests, it has zero dependency/security surface, it is fully portable, and its behaviour is exactly specified and diffable. **Use the AppSheet prototype as a complementary demonstration** of low-code trade-offs — it is worth building for the comparison exercise (fast mobile-ready UI, near-zero maintenance), with two caveats to verify by hand: the trim-on-save workaround and the free-tier terms. If the module needs one canonical version to assess, assess the code version; its evidence trail is complete and reproducible with two commands (`node tests.js`, `node verify.js`).
