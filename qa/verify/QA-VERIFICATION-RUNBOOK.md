# QA Verification Runbook — Stage 1 acceptance (ALL IN ACADEMY)

Status: Pre-code verification preparation. Run these when Builder moves RAK-1 / RAK-2 / RAK-4 to In review.

## QA independence rules
- QA recomputes ALL fixture math independently (this runbook + verify script). Never copy Builder's key/expected values.
- Do NOT share answer keys or instruction files with Builder that let it skip checks.
- Builder never marks its own work Done; QA moves to Done or back with defects.
- Any Section 4 auto-reject condition true => reject build immediately (Critical).

## When Builder moves a ticket to In review
1. Pull Builder's build (do not accept on trust).
2. Run independent recompute: npx vitest run qa/verify/F2-arithmetic.test.ts
3. Run the applicable test area(s) from Sections 3A-3M of the acceptance spec.
4. For leaderboards: perform hand-count vs Fixture F5 (see HAND-COUNT-LEADERBOARD-PROCEDURE.md).
5. Record every defect as: id (QA-S1-###), severity, steps, expected, actual, evidence, owner, resolution, retest — as a task comment AND on the QA report page.
6. Re-test after each fix.

## Verification artifacts (QA-owned, not shared with Builder as skip-keys)
- qa/fixtures/F1-question-bank.json
- qa/fixtures/F2-match-arithmetic.json
- qa/fixtures/F3-zero-bankroll.json
- qa/fixtures/F4-duplicate-submit.json
- qa/fixtures/F5-leaderboard.json
- qa/verify/F2-arithmetic.test.ts   (recomputes F2 from scratch)
- qa/verify/HAND-COUNT-LEADERBOARD-PROCEDURE.md
- qa/verify/AUTO-REJECT-CHECKS.md
- qa/verify/RECONNECT-RESUME-TEST-PLAN.md
- qa/verify/DUPLICATE-SUBMIT-TEST-PLAN.md
- qa/verify/ZERO-BANKROLL-TEST-PLAN.md

## Sign-off gate (Stage 1 passes ONLY when ALL hold)
1. QA ran every test in acceptance spec Sections 3-M; all defects resolved or accepted with rationale.
2. QA independently recomputed all fixture math (did not copy Builder's key).
3. No auto-reject condition (Section 4) is true.
4. Outcome owner personally played a full 10-question match: finished it, refreshed mid-match, and hand-counted the leaderboard against Fixture F5.
5. QA moved the task to Done (Builder did not self-accept).

## Outputs
- This spec: docs/QA-STAGE-1-ACCEPTANCE-SPEC.md
- QA defect log: task comments + QA report page
- Sign-off record
