# ALL IN ACADEMY — Stage 1 QA Acceptance Specification

**Version:** 1.0  
**Date:** 21 December 2026  
**Scope:** Stage 1 — Grade 8 mathematics match, governed question pack, player results, and same-paper event leaderboard.  
**Status:** Draft for independent review. This document must be approved by someone other than the implementer before product code is started.

## 1. Purpose and authority

This document converts Product Spec v0.2.2 and the Competition Readiness Plan into testable acceptance criteria.

- **Verification:** establish that the build conforms to the approved rules, data contracts, and technical specification.
- **Validation:** establish that the product creates a fair, understandable, motivating competition experience for the intended Vietnamese Grade 8 cohort.

The coding agent may supply evidence and fix defects. It must not be the sole reviewer or approver.

This document does not authorise public release. The Vietnam legal classification, child-data, guardian-consent, and safeguarding gate remains separate and mandatory.

## 2. Scope boundary

### In scope

- Vietnamese-first Grade 8 mathematics question pack.
- Versioned question and event-pack records.
- Question selection with deterministic seed and no in-match duplicates.
- 10-question match state machine.
- Server-authoritative clock and deadlines.
- Single-answer lock, scoring, and match completion.
- Durable match results and recovery after refresh/reconnect.
- Same-paper event leaderboard with explicit tie rules.
- Pseudonymous player profile and privacy-safe event output.
- Append-only audit events, replay, and independent recalculation.
- Mobile-first responsive UI, accessibility, and Vietnamese-language checks.

### Explicitly out of scope

- Audience prediction or viewer points.
- DMs, clubs, teams, public social feed, or public school/class identities.
- Live stream overlay or third-party streaming integration.
- Full tournament/bracket engine.
- Global Glicko/Elo rating across incomparable solo question sets.
- Real-money mechanics, purchases, transfers, redeemable virtual currency, or chip-to-time conversion.
- Casino/card imagery and public wager UI. The existing chip/bankroll specification is not cleared for a public Vietnam pilot. If retained for internal experimentation, it must be isolated behind a non-production feature flag and cannot alter official standings.

## 3. Preconditions — no build until satisfied

| Gate | Required evidence | Failure behaviour |
|---|---|---|
| QA-PRE-01 | Product owner approves the competition format, ranking, tie, and practice/ranked rules. | Stop; resolve ambiguity before implementation. |
| QA-PRE-02 | Independent reviewer approves this test specification and fixtures. | Stop; no implementation handoff. |
| QA-PRE-03 | Grade 8 curriculum series, semester scope, topic blueprint, and language standard are confirmed. | Do not label a question pack as curriculum-complete. |
| QA-PRE-04 | Each question's provenance and copyright/licensing status is recorded. | Exclude uncertain items from ranked packs. |
| QA-PRE-05 | Qualified local adviser records whether Decree 147 applies, the applicable category and release obligations, and how child-data rules apply. | No public pilot or release. |
| QA-PRE-06 | Guardian/child consent, privacy notice, retention, deletion, incident, and moderation policies are approved. | No minor participants in live/pilot data collection. |

## 4. Normative competition rules to test

1. A ranked event round uses one immutable pack ID/version, rules version, question order, and event configuration for all entrants in that leaderboard.
2. Each participant receives one ranked attempt. Practice attempts do not affect ranked standings.
3. Each question is scored as one point for correct and zero for incorrect, blank, or timeout.
4. There is no speed bonus. The timer is a deadline and operational control only.
5. Equal academic scores produce equal rank. Any tiebreak round must be separately configured, disclosed before the event, and use an equivalent question set.
6. A leaderboard must not compare raw scores across different packs, versions, or scoring rules.
7. Optional confidence selection is locked before answer submission and is reported separately. It does not modify academic score, create currency, or redeem into a real-world reward.
8. The server is authoritative for the clock, state transitions, question version, answer acceptance, score, and leaderboard.
9. Every accepted action is auditable and idempotent.
10. Question feedback and answer keys are not exposed until the event rules permit their release.

## 5. Test environment and required fixtures

The test environment must be isolated from production and use deterministic fixtures.

Required fixtures:

- `pack-qa-v1`: at least 10 immutable questions with known answers, topic and difficulty tags, complete worked solutions, and approved Vietnamese wording.
- A second pack version with one corrected question to prove old match immutability.
- Fixed selection seeds: at least three values, documented in the test report.
- Frozen clock implementation supporting exact deadline boundaries.
- Two or more test participant accounts using pseudonyms.
- A test event using one fixed pack/version and one rules version.
- Independent oracle implementation that recalculates question outcomes, total score, accuracy, final state, and leaderboard rank from the audit event log. The oracle must not call production scoring code.

No live AI generation, uncontrolled random values, or wall-clock reads are permitted in the deterministic test path.

## 6. Acceptance test matrix

### A. Question bank and selection

| Test ID | Scenario | Expected result |
|---|---|---|
| Q-BANK-001 | Import a valid question with all mandatory metadata | Item is stored with immutable ID/version and review status. |
| Q-BANK-002 | Missing answer, solution, curriculum tag, source/rights status, Vietnamese wording, required English translation, or either language review | Item is rejected from ranked eligibility with an actionable validation error. |
| Q-BANK-003 | Mathematical reviewer and independent Vietnamese/English language review both approve | Item becomes eligible for the approved pack. |
| Q-BANK-004 | Either reviewer rejects the item | Item cannot enter a ranked pack. |
| Q-BANK-005 | Source or rights status is unknown | Item remains excluded from ranked packs. |
| Q-SEL-001 | Same pack/config/seed/recent-exclusion set is selected repeatedly | Identical ordered question IDs every time. |
| Q-SEL-002 | Generate a 10-question match | Exactly 10 unique IDs; no duplicates. |
| Q-SEL-003 | Pack does not have enough eligible unseen questions | Match creation fails before the match starts; no partial match is created. |
| Q-SEL-004 | A question is edited after a match has started | Existing match continues to reference its original immutable question version. |
| Q-SEL-005 | Same seed with a different pack version or selector version | Output records the new pack/selector version; no false claim of identical inputs. |

### B. Match state machine and clock

| Test ID | Scenario | Expected result |
|---|---|---|
| ENG-STATE-001 | Exercise every permitted transition | Each permitted transition reaches the specified next state exactly once. |
| ENG-STATE-002 | Attempt every illegal transition | Transition is rejected; prior state and audit history remain intact. |
| ENG-STATE-003 | Attempt answer submission before wager/confidence lock or outside ANSWERING | Rejected without score mutation. |
| ENG-CLOCK-001 | Freeze clock before deadline | No timeout occurs. |
| ENG-CLOCK-002 | Advance clock to exactly the deadline | The documented boundary rule is applied consistently and exactly once. |
| ENG-CLOCK-003 | Submit at deadline minus 1 ms | Accepted if the approved boundary rule permits it. |
| ENG-CLOCK-004 | Submit at deadline and after deadline | Timeout path wins; late answer is rejected. |
| ENG-CLOCK-005 | Process the same timeout event twice | One transition and one score outcome only. |
| ENG-CLOCK-006 | Refresh or reconnect during a question | Server returns the same authoritative state and remaining deadline; client cannot reset the clock. |
| ENG-MATCH-001 | Complete all 10 questions | Match enters MATCH_COMPLETED once and stores all question outcomes. |
| ENG-MATCH-002 | Attempt to replay, skip, or revisit a locked question | Rejected; ordered match progression is preserved. |

### C. Scoring and confidence calibration

| Test ID | Scenario | Expected result |
|---|---|---|
| SCORE-001 | Correct answer | Academic score increases by exactly one. |
| SCORE-002 | Incorrect, blank, or timeout | Academic score does not increase. |
| SCORE-003 | Duplicate answer submission with same idempotency key | Original response is returned; score changes once. |
| SCORE-004 | Duplicate submission with a different key for an already locked question | Rejected; no second score write. |
| SCORE-005 | Confidence selected then answer locked | Confidence record is immutable for that question. |
| SCORE-006 | Change confidence after answer lock | Rejected. |
| SCORE-007 | Confidence changes from low to high with same answer | Academic score remains identical; calibration statistic may differ only. |
| SCORE-008 | Attempt to apply chips, wager, bankroll, streaming-time conversion, or external reward to official score | No such public ranked path exists; any internal experiment is isolated and cannot mutate event standings. |

### D. Event leaderboard and fairness

| Test ID | Scenario | Expected result |
|---|---|---|
| BOARD-001 | Two participants complete the same event paper and rules | Both are ranked using the same scoring contract. |
| BOARD-002 | Participants have equal scores | Equal rank is displayed. |
| BOARD-003 | Participants have different accuracy | Higher correct count ranks above lower correct count. |
| BOARD-004 | Participant has a faster completion time but the same score | No speed-based rank advantage. |
| BOARD-005 | Participant result belongs to a different pack/version/rules version | It is excluded from this event board or shown in a separate board. |
| BOARD-006 | Event pack is edited after the first participant starts | Event remains pinned to the original pack/version. |
| BOARD-007 | Event is invalidated by an authorised moderator | Standings become invalid/withdrawn; audit record remains. |
| BOARD-008 | Recalculate all standings from the event log using the independent oracle | Exact equality with the stored official standings. |

### E. Server authority, persistence, and integrity

| Test ID | Scenario | Expected result |
|---|---|---|
| REL-001 | Client tampers with answer, time, score, or question ID | Server rejects tampering; no authoritative record changes. |
| REL-002 | Two submits race for the same question | Exactly one accepted answer and one score result. |
| REL-003 | Network retry after accepted submit | Same idempotent result returned; no duplicate score. |
| REL-004 | Refresh after question settlement | Match resumes from server state with the correct next question. |
| REL-005 | Server interruption during a question | Recovery follows the documented interruption policy; server failure does not silently create a timeout penalty. |
| REL-006 | Database transaction fails during settlement | No partial score/result/leaderboard mutation is visible. |
| AUDIT-001 | Replay a completed match from append-only events | Same ordered questions, outcomes, score, accuracy, and final status are reconstructed. |
| AUDIT-002 | Moderator invalidates or pauses an event | Actor, reason, timestamp, and action are retained in the audit history. |

### F. Privacy, age safety, and release controls

| Test ID | Scenario | Expected result |
|---|---|---|
| PRIV-001 | Public profile or leaderboard is rendered | Only approved pseudonym and approved competition statistics appear. |
| PRIV-002 | Public API is queried for real name, school, class, contact, location, timetable, guardian details, or reward data | No such private data is returned. |
| PRIV-003 | Unauthenticated or unauthorised user attempts to access an event or result | Access is denied according to the event's invite/role policy. |
| PRIV-004 | Participant has not completed the approved guardian/child consent flow | Participation is blocked. |
| PRIV-005 | User requests access, correction, or deletion | The approved privacy workflow is followed and auditable. |
| PRIV-006 | Public event data or logs include a private reward or child-identifying information | Release is blocked; defect severity is Critical. |
| SAFE-001 | User attempts to contact another player through a DM/social feature | No DM feature exists in Stage 1. |
| SAFE-002 | Report/block/moderation event is raised | It is recorded and handled using the approved incident process. |

### G. Vietnamese UX and accessibility

| Test ID | Scenario | Expected result |
|---|---|---|
| UI-VI-001 | Render all Stage 1 screens | Vietnamese is the default language; no placeholder English UI remains. |
| UI-VI-002 | Render Grade 8 mathematics notation and Vietnamese diacritics | Text is correct, legible, and does not clip or corrupt. |
| UI-MOB-001 | Render at 360 CSS px viewport width | No horizontal scroll; question, options, timer, and action flow remain usable. |
| UI-MOB-002 | Use each primary control by touch | Interactive targets meet the 44×44 CSS px design target. |
| A11Y-001 | Check normal/large text contrast for every rendered state | Meets the brand-guide/WCAG 2.2 AA thresholds. |
| A11Y-002 | Navigate all flows by keyboard | Visible focus and logical focus order are present. |
| A11Y-003 | Use screen reader on answer, timer, and confidence controls | Accessible names, values, and state changes are announced. |
| A11Y-004 | Enable reduced motion | No essential state information depends on motion or sound. |
| A11Y-005 | Increase text to 200% | No loss of content or function. |

## 7. Golden scoring and determinism fixtures

The existing Product Spec v0.2.2 bankroll cases G1–G8 remain useful only for an isolated internal test of the legacy bankroll function. They are **not** the scoring contract for the public ranked pilot defined here.

Public ranked score fixtures:

| Case | Correct | Incorrect | Blank/timeout | Expected score |
|---|---:|---:|---:|---:|
| S1 | 10 | 0 | 0 | 10 |
| S2 | 7 | 2 | 1 | 7 |
| S3 | 0 | 5 | 5 | 0 |
| S4 | 4 | 3 | 3 | 4 |

The independent oracle must also verify accuracy = correct answers / 10 and equal rank for equal scores.

## 8. Defect management

Each defect record must contain:

- Defect ID and linked test ID.
- Severity: Blocker, Critical, High, Medium, or Low.
- Build/commit and environment.
- Preconditions and exact reproduction steps.
- Expected result and actual result.
- Evidence: logs, event IDs, screenshots, and/or test output.
- Owner and target fix.
- Fix commit and independent retest result.
- Closure decision by the independent reviewer.

No defect may be closed by the implementer without retest evidence.

## 9. Required evidence package

The coding agent must deliver:

1. Build/run instructions and exact commit SHA.
2. Automated test command and complete test output.
3. Golden fixture results.
4. Question-pack manifest with source/rights status and both reviewer approvals.
5. Event log and independent oracle output for a complete 10-question run.
6. Retry, duplicate-submit, deadline-boundary, refresh, and reconnect evidence.
7. Mobile viewport screenshots and Vietnamese content review record.
8. Privacy/access-control test results.
9. Known limitations and open defects.
10. Deployment rollback and incident procedures.

## 10. Exit criteria and sign-off

Stage 1 can be marked **Verified** only when:

- All mandatory tests pass on the release candidate.
- Deterministic test results are repeatable.
- The independent oracle exactly matches official results.
- The entire ranked question pack has complete content and rights review.
- No open Blocker, Critical, or High defect remains.
- Privacy, access-control, and safeguarding tests pass.
- The independent reviewer signs the verification report.

Stage 1 can be marked **Validated** only after a moderated pilot with the intended cohort shows that participants understand the rules, consider the event fair, can complete the match on their devices, and want to return to improve or challenge their standing. Capture feedback from participants and guardians safely. A technically correct build is not evidence of a successful competition experience.

**Release gate:** Verified + Validated + legal/safeguarding approval. A GitHub merge, passing unit tests, or a successful demo alone does not satisfy this gate.

## 11. Independent review report template

- Review date:
- Reviewer (not the implementer):
- Candidate commit:
- Specification version:
- Test environment:
- Tests passed / failed / blocked:
- Golden fixtures:
- Independent oracle reconciliation:
- Question content and rights review:
- Privacy and safety findings:
- Verification disposition: PASS / PASS WITH CONDITIONS / FAIL
- Validation disposition: PASS / PASS WITH CONDITIONS / FAIL
- Defects requiring correction:
- Evidence links:
- Reviewer signature/approval:
