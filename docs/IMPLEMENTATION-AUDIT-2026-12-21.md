# Technical & Integrity Audit — 21 December 2026

**Repository:** `japabo-git/All-in-academy`  
**Audited ref:** `main` at commit `a2801c1b4a0010bc93603a5e53eb224ce4de3d40`  
**Audit type:** Product-specification, scope, and integrity review  
**Status:** **Runtime audit blocked — implementation source is not in this repository.**

## Executive conclusion

The repository's main branch contains project guidance, the product specification, brand assets, and a concept board. It does **not** contain an application implementation, dependency manifest, test suite, database migrations/schema, or deployment configuration.

This review therefore validates the specification's internal logic and intent alignment. It cannot verify or repair runtime behaviour. No claims are made that the application has been built, tested, security-scanned, or fixed.

The intended product is retained: a Vietnamese-first competitive knowledge game; a 10-question Grade 8 mathematics starting match; virtual-chip strategy; separate academic and bankroll results; useful post-match learning review; later social and audience features. Corrections are deliberately scoped to Stage 1.

## Repository inspection

Inspected:
- `AGENTS.md`
- `README.md`
- `docs/PRODUCT-SPEC.md`
- `brand/brand-guide.md`
- Recursive file tree on `main`

The tree contains only `AGENTS.md`, `README.md`, `docs/PRODUCT-SPEC.md`, files under `brand/`, and `inspiration/concept-board.jpg`.

Not found on `main`:
- `src/`, `app/`, or equivalent application source
- `package.json`, lockfile, or other dependency manifest
- Automated tests or CI workflows
- Database schema or migrations
- Deployment configuration
- The actual question-bank dataset
- `PERSONALIZE.md` or a bootstrap/personalisation instruction file

The repository is public. Existing agent instructions correctly prohibit committing a child's real name, school, parent contact, reward information, or credentials.

## Findings register

| ID | Severity | Finding | Impact | Disposition |
|---|---|---|---|---|
| AUD-001 | Blocker | No application source or build/test surface is present in the repository. | Runtime logic, privacy enforcement, vulnerabilities and defects cannot be inspected or tested here. | Open; requires the actual implementation repository/workspace. |
| AUD-002 | High | Stage 1 was described as the first playable milestone, but overall “first release” success also required friend challenges, audience predictions and live streaming. | Encourages scope creep and makes acceptance ambiguous. | Fixed in spec v0.2.4: separates Stage 1 acceptance from later product ambition. |
| AUD-003 | High | Elo/Glicko guidance applied rating concepts to solo matches with randomly selected question sets. | Players may not be compared under equivalent conditions; a rating would imply unsupported precision. | Fixed: defer Elo/Glicko until comparable head-to-head competition. Stage 1 uses transparent accuracy ranking. |
| AUD-004 | High | Stake size was described as “confidence calibration” and a Brier-style metric was suggested for raw stake sizes. | A wager reflects risk preference as well as confidence; it is not a calibrated probability estimate. | Fixed: wager behaviour is labelled risk profile only; confidence and risk-adjusted rankings are deferred. |
| AUD-005 | High | The 8-second wager-window timeout had no defined outcome. | Implementations could force a wager, lose a turn, or behave inconsistently. | Fixed: missed window records 0-chip/no-wager and continues to answering. |
| AUD-006 | Medium | Bankroll formulas did not state whether the stake was debited at lock or only at settlement. | A naive implementation could double-debit or double-credit. | Fixed: lock is a commitment; apply net change exactly once at settlement. |
| AUD-007 | Medium | A question-level misconception tag could be displayed for a wrong answer without proving that the selected option represented that misconception. | Review could diagnose the wrong cause and teach an incorrect lesson. | Fixed: map feedback to the selected option; show no specific misconception when mapping is not validated. |
| AUD-008 | Medium | Leaderboard requirements mixed global/friends/clubs/seasons and performance from non-identical question sets into the first milestone. | Incomparable scores can make rankings unfair and expand Stage 1. | Fixed: Stage 1 cohort ranking requires identical pack, ordered set, timing and scoring; bankroll is separate. |
| AUD-009 | Medium | QA coverage included deferred Stage 2–5 functionality without clear stage gates. | Stage 1 could be delayed by features not being built. | Fixed: QA is stage-scoped; safety still applies at every stage. |
| AUD-010 | Medium | The specification listed anti-cheating rules that could be read as a promise to prevent off-device assistance. | A browser game cannot claim to prevent external calculators, AI, messaging or collusion without actual controls. | Fixed: describe Stage 1 as fair-play, not proctored; do not claim undelivered detection. |
| AUD-011 | High / policy | Private chip-to-streaming-time conversion makes virtual risk affect a real privilege for a minor. | Not cash betting, but it may encourage risk-taking or make learning feel punitive. | Not silently changed. Spec requires explicit responsible-parent approval, private handling and ability to disable. Product owner/parent decision remains open. |
| AUD-012 | High / readiness | No question-bank dataset or confirmed textbook/semester scope is in the repository. | Content coverage, answer correctness, provenance and exam alignment cannot be validated. | Open; require a verified pack and confirmed curriculum scope before calling it exam-aligned. |
| AUD-013 | Medium | Stage 1 cohort leaderboard had no explicit attempt policy or stable participant-identity/persistence contract. | Repeated attempts can distort ranks; a local-only store cannot support a shared multi-device leaderboard. | Fixed in spec v0.2.4: one ranked attempt per pseudonymous participant/cohort; clarify local-demo versus server-backed shared leaderboard. |

## Corrections applied in product specification v0.2.4

1. Defined safe zero-stake behaviour when the wager-selection window expires.
2. Defined one unambiguous bankroll accounting convention.
3. Removed stake size as a proxy for confidence.
4. Removed solo Elo/Glicko and risk-adjusted ranking from Stage 1.
5. Restricted the first leaderboard to comparable competition results and separated academic result from bankroll.
6. Made misconception feedback specific to the answer actually selected.
7. Split Stage 1 acceptance criteria from later product ambitions.
8. Made QA requirements stage-specific.
9. Clarified the fair-play limitations of an unproctored browser game.
10. Strengthened parent control for the private streaming-time reward.\n11. Added one official Stage 1 attempt per participant/cohort and clarified the persistence requirement for a shared leaderboard.\n12. Reduced Stage 1 analytics to match and learning outcomes; later-stage metrics are deferred.

These are specification fixes, not application-code fixes.

## Required inputs to complete a technical audit

The implementation must be available in this repository or its actual current repository/workspace. Minimum evidence:
- Source code and dependency lockfile.
- Test suite and latest test output.
- Database schema/migrations and access-control policies.
- Runtime/API handlers for match state, timers, wager locking/settlement and leaderboard calculation.
- Question-bank data with source and validation metadata.
- Deployment configuration and environment-variable names (never secret values).

Then perform:
1. Independent code and architecture review.
2. Deterministic tests of all match-state transitions and settlement edge cases.
3. Question selection, repeat and question/answer/solution integrity checks.
4. Leaderboard recalculation from event logs.
5. Privacy, authorisation, data exposure and minor-safety review.
6. Build/test execution and evidence capture.
7. Minimal, isolated bug-fix PRs with independent retests.

## Audit disposition

- **Specification:** corrected in v0.2.4, pending review/merge.
- **Application implementation:** not auditable from current repository contents.
- **Question-bank quality:** not verifiable because the dataset is absent.
- **Release readiness:** not established by this audit.
