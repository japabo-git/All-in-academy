# Implementation Audit — Phase 3 pushed baseline

**Date:** 21 December 2026  
**Repository:** `japabo-git/All-in-academy`  
**Audited branch:** `main`  
**Audited commit:** `6c0d89b04fb841c15808dc29c33eb5aa4b293b48`  
**Product specification:** v0.2.4  
**Scope:** Static review of the pushed implementation while Phase 4 remains in progress.

## Executive summary

The repository now contains a Vite/React/TypeScript player prototype, match engine, 10-question Grade 8 maths bank, selector, tests and independent QA fixtures.

It is **not yet a trustworthy multi-player ranked platform**. The current app is a local, single-device prototype:
- match/profile persistence uses browser `localStorage`;
- timing uses browser `Date.now()`;
- the question bank (including correct answers) and settlement code ship to the browser;
- there is no server API, database, authenticated participant identity or shared leaderboard persistence.

That is acceptable for a local prototype, but not for tamper-resistant ranked competition. No public/shared leaderboard claim should be made until authoritative state and answer-key secrecy move to a server.

**Phase 4:** `Leaderboard.tsx`, `Summary.tsx`, and `RAK-4` are not present on pushed `main` or any currently listed remote branch. User reports these are being corrected locally. They are treated as in progress and not accepted.

## Findings

| ID | Severity | Finding | Evidence / consequence | Recommended disposition |
|---|---|---|---|---|
| AIA-AUD-001 | Critical for public ranking | Match rules are client-side. | `useMatchSession.ts` uses `localStorage` and `Date.now()`; client can alter clock, bankroll, profile and stored match. | Label as local prototype; move authoritative state/timers/settlement/ranking to server before public ranked play. |
| AIA-AUD-002 | Critical for answer secrecy | Correct answers are available to the browser. | `QUESTION_BANK` contains answer keys; `createMatch` copies them into `Match.answerKeys`; the full match is stored in browser storage. `getAuthoritativeView` redacts only its own DTO, not the `Match` passed to UI. | Server retains answer keys; return a redacted client DTO and reveal answers only after match completion. |
| AIA-AUD-003 | High | No fresh question content between matches. | Bank has exactly 10 questions and each match selects 10. Seed changes order only; caller does not pass recent exclusions. | Expand and validate the bank before repeatable ranked play; until then label it a fixed demo pack. |
| AIA-AUD-004 | High | Q007 did not test Grade 8 Thales theorem. | It tested the circle-diameter/inscribed-angle theorem; Grade 8 curriculum specifies Thales' theorem in a triangle. Vietnamese solution also contained an unrelated Hangul fragment. | Corrected in this PR; answer option C preserved. |
| AIA-AUD-005 | High | QA acceptance document is stale and internally inconsistent. | It references spec v0.2.1 and Pre-code status; still requires audience/overlay and tests Elo/risk-adjusted boards, contrary to v0.2.4. F2 paragraph says “6 correct” before correctly recalculating 5 correct, 3 incorrect and 2 timeouts. | Reconcile QA spec and F1–F5 with v0.2.4 before Stage 1 sign-off. |
| AIA-AUD-006 | High | Stage 1 still computes/displays Elo and risk-adjusted rankings. | `engine.ts` contains `computeRating`, `riskAdjustedScore` and those leaderboard categories; `useMatchSession.ts` updates rating; `App.tsx` renders it. This conflicts with v0.2.4, which defers both. | Remove from Stage 1 path or explicitly revisit the product decision. Do not call rating QA-approved. |
| AIA-AUD-007 | High | Audit event timestamps/IDs are not deterministic and events have no match ID. | `auditEvent()` uses global `Date.now()` and a module counter rather than `EngineContext.now`; each event has `matchId: ''`. `createMatch()` also calls `Date.now()`. | Inject IDs/timestamps and populate the actual match ID; test monotonic timestamps and event ownership. |
| AIA-AUD-008 | Medium | Current summary does not meet v0.2.4 learning-review contract. | Inline `Summary` shows correct-answer letter and explanation, but not student's submitted option text or strongest/review topic. | Phase 4 Summary should show selected answer, correct option text, worked explanation and cautious topic summary with counts. |
| AIA-AUD-009 | Medium | Selected answer may persist after a timeout. | `MatchScreen` clears selection only on manual submit. System timeout does not run that handler; component remains mounted when question index changes. | Reset selection when question index changes; add timeout → next-question regression test. |
| AIA-AUD-010 | Medium | No CI/test-run evidence on pushed `main`. | Tests exist, but there is no `.github/workflows` CI workflow or committed execution record. | Run build, lint, unit tests and independent QA on one immutable commit; record output. |
| AIA-AUD-011 | Medium | Provenance and difficulty calibration are unsubstantiated. | Most items lack `sourceReference`; all are marked `validated` without an item-by-item independent review record. Difficulty bands have no observed item-performance evidence. | Keep content labelled curriculum-derived, not past exam; add source mapping/reviewer evidence; treat difficulty as provisional. |
| AIA-AUD-012 | Medium | “Ranked” overstates current capability. | One local profile; no participant identity, cross-device persistence or shared board source. | Label current records local-only until server-backed cohort scoring exists. |
| AIA-AUD-013 | Low | Q008 mixed “greater than 8” with “8 or higher”. | Vietnamese wording conflicted with the calculation and English version. | Corrected in this PR. |
| AIA-AUD-014 | High | The new Hangul regression test used an invalid, over-escaped Unicode property expression. | Node 22.16 rejected `/\\p{Script=Hangul}/u` at parse time, which would prevent the test file from loading. | Corrected to `/\p{Script=Hangul}/u`; Node parsing and sample positive/negative checks passed. Full Vitest suite remains unrun. |
| AIA-AUD-015 | Low | An existing test title claimed every answer key was independently recomputed, but its body only spot-checked selected keys. | Test description overstated the assurance actually provided. | Renamed the test to accurately state that it spot-checks selected answer keys. Complete item-by-item validation remains outstanding. |

## Small source correction included in this PR

- Replaced Q007 with a Grade 8 application of Thales' theorem in a triangle.
- Preserved answer option C and added curriculum reference metadata.
- Added regression checks for the topic, equation, answer option text and stray Hangul.
- Corrected the Unicode property regex so the test file parses; verified the regex against Hangul and non-Hangul samples with Node 22.16.
- Renamed the answer-key test to describe its actual spot-check scope; corrected the stale Q007 `90°` comment.
- Clarified Q008 as scores of 8 or higher.

No Phase 4 files were changed. RAK-4 is not marked complete.

## Verification limits

- Inspected pushed source, package manifest, tests, QA documents, fixtures, PWA shell and remote branch/file list.
- No remote CI workflow or recorded test run was present on `main`.
- Could not run `npm ci`, build or Vitest because the execution container could not reach GitHub.
- The added Q007 regression test is committed. Its Unicode-property regex was independently parse-checked with Node 22.16, but the complete Vitest suite has **not** been executed here.
- This is a static source audit, not a production penetration test or release sign-off.

## Required next actions

1. Reconcile QA acceptance spec and F1–F5 fixtures with product spec v0.2.4.
2. Run `npm ci`, `npm run build`, `npm run lint`, and `npm test` on the exact PR head.
3. Fix stale selection after timeout.
4. Ensure Phase 4 Summary shows the player's selected answer and worked explanation.
5. Decide whether the immediate release is a local classroom demo or shared multi-device competition. If shared, server authority and answer-key redaction are prerequisites.
6. Keep RAK-4 open until independent QA passes against the merged code.

## Disposition

- Content correction: proposed; test not executed here.
- Static source audit: findings recorded.
- Phase 4: in progress; no acceptance claim.
- Public/shared ranked release: not ready on current evidence.
