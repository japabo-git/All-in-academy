# ALL IN ACADEMY — Stage 1 QA Acceptance Spec

**Product:** ALL IN ACADEMY — ĐẠI CHIẾN HỌC KỲ I (Grade 8 mathematics, Vietnamese-first)
**Spec baseline:** `docs/PRODUCT-SPEC.md` v0.2.1
**Stage:** Stage 1 — Competitive core (first playable milestone)
**Author:** QA (independent acceptance; NOT the code author)
**Status:** Pre-code — acceptance specification written BEFORE Builder implements. Do not start implementation from this spec alone; Builder implements, QA judges independently.
**Gate:** Stage 1 passes only when QA says so AND the outcome owner has personally played a full match (finish it, refresh mid-match, and hand-count the leaderboard against one fixture).

---

## 1. Roles & independence

- **QA (this bot):** writes this acceptance spec, recomputes all fixture math independently, runs acceptance against Builder's build, records defects, moves tasks to Done or back with a defect comment.
- **Builder:** implements match engine, question pack, Vietnamese UI. Never marks its own work Done. Never receives an answer key/instruction file that lets it skip checks.
- **Outcome owner:** personally plays a full match to verify acceptance (finish + mid-match refresh + hand-count leaderboard vs one fixture).
- **Reject the build immediately if any auto-reject condition in Section 4 is true.** No debate.

---

## 2. Test fixtures (known expected numbers)

All fixtures use deterministic values so QA and Builder can replay identical papers. Builder must not alter fixture expected values to suit its implementation.

### Fixture F1 — Grade 8 question bank (10 locked questions)

| Q# | Question ID | Topic | Difficulty | Version | Correct answer | Expected time (s) | Source |
|----|-------------|-------|------------|---------|----------------|-------------------|--------|
| 1 | Q001 | Polynomials | Easy | v1 | A | 30 | CURRICULUM_DERIVED |
| 2 | Q002 | Algebraic identities | Easy | v1 | B | 30 | CURRICULUM_DERIVED |
| 3 | Q003 | Quadrilaterals | Medium | v1 | C | 45 | CURRICULUM_DERIVED |
| 4 | Q004 | Algebraic identities | Medium | v1 | A | 45 | CURRICULUM_DERIVED |
| 5 | Q005 | Polynomials | Medium | v1 | D | 45 | CURRICULUM_DERIVED |
| 6 | Q006 | Quadrilaterals | Hard | v1 | B | 60 | CURRICULUM_DERIVED |
| 7 | Q007 | Thales' theorem | Hard | v1 | C | 60 | CURRICULUM_DERIVED |
| 8 | Q008 | Data and charts | Medium | v1 | A | 45 | CURRICULUM_DERIVED |
| 9 | Q009 | Algebraic identities | Hard | v1 | D | 60 | CURRICULUM_DERIVED |
| 10| Q010 | Polynomials | Hard | v1 | B | 60 | CURRICULUM_DERIVED |

- Selection seed stored for reproducibility. No duplicate question IDs within the match.
- Question version is locked at match start; the version number used must equal the bank version at lock time.

### Fixture F2 — Full-match arithmetic (edge cases: all-in, timeout, zero)

Starting bankroll = 12 chips (whole tokens only). Conversion rate = 1 chip = 5 minutes streaming time (private).

| Q# | Stake | Outcome | Bankroll after | Net change | Notes |
|----|-------|---------|----------------|------------|-------|
| Start | — | — | 12 | — | — |
| 1 | 2 | Correct | 14 | +2 | stake returned + equal winnings |
| 2 | 3 | Incorrect | 11 | −3 | stake lost |
| 3 | 4 | Timeout | 7 | −4 | timeout costs stake |
| 4 | 1 | Correct | 8 | +1 | |
| 5 | 8 | All-in correct | 16 | +8 | bankroll doubles |
| 6 | 5 | Incorrect | 11 | −5 | |
| 7 | 2 | Correct | 13 | +2 | |
| 8 | 3 | Timeout | 10 | −3 | |
| 9 | 4 | Correct | 14 | +4 | |
| 10| 14 | All-in incorrect | 0 | −14 | bankroll zero; still finishes |

**Expected F2 results:** final bankroll 0, net chip change −12, streaming-time reward = 0 × 5 = 0 minutes, 6 correct / 4 incorrect-or-timeout (Q2,Q3,Q6,Q8,Q10 incorrect = 5; timeouts Q3,Q8 = 2 → incorrect+timeout count = 5 incorrect, 2 timeout, 3 correct? recompute: correct Q1,Q4,Q5,Q7,Q9 = 5 correct; incorrect Q2,Q6,Q10 = 3 incorrect; timeout Q3,Q8 = 2 timeout). Accuracy = 5/10 = 50%. All-in attempts = 2 (Q5 win, Q10 loss). Largest winning stake = 8; largest losing stake = 14.

### Fixture F3 — Zero bankroll mid-match (forced zero stake remainder)

Starting bankroll 12. Lose entire bankroll by Q5 (e.g., stakes 4+4+4 all incorrect → 0 at Q5). Remaining questions Q6–Q10: stake forced to 0, player still finishes, accuracy statistics still recorded, no negative bankroll, no borrowing.

### Fixture F4 — Duplicate submit / idempotency

Same answer submitted twice (retry with same idempotency key) must settle exactly once: bankroll changes once, rating updates once, one audit event.

### Fixture F5 — Leaderboard hand-count fixture

Three players A, B, C with known match results; expected accuracy leaderboard order, bankroll leaderboard order, and rating deltas computed independently by QA. Builder must not supply these numbers.

---

## 3. Acceptance test areas

### A. State transitions (match FSM)

States: CREATED → READY → QUESTION_REVEALED → WAGER_SELECTION → WAGER_LOCKED → ANSWERING → ANSWER_LOCKED → QUESTION_SETTLED → (next) QUESTION_REVEALED ... final settlement → MATCH_COMPLETED. Any non-terminal → CANCELLED only under host/admin rules.

Tests:
1. CREATED→READY only after question set locked and seed stored.
2. No transition skips a state (e.g., READY→ANSWERING rejected).
3. Wager cannot be submitted outside WAGER_SELECTION/WAGER_LOCKED.
4. Answer cannot be submitted outside ANSWERING.
5. After ANSWER_LOCKED, no answer or wager change accepted.
6. QUESTION_SETTLED → QUESTION_REVEALED only for non-final question; final → MATCH_COMPLETED.
7. CANCELLED from any non-terminal state requires host/admin audit event; client cannot cancel.
8. All transitions persisted as append-only audit events with server timestamps.
9. Match config (question IDs, versions, answer keys, seed) immutable after CREATED→READY.

**Expected:** state machine enforces the graph; invalid transitions return 409/conflict and never mutate bankroll or rating.

### B. Timer edges

Timing: wager assessment window 8s; answer time by difficulty 30/45/60s. Server owns deadlines; client is never clock authority.

Tests:
1. Wager submitted after 8s window → rejected, forced to 0 (or auto-fold at 0 if bankroll allows; per spec stake forced to 0 only at zero bankroll — here timeout-in-wager means no wager placed, treat as stake 0 for that question).
   - Clarify: if no wager locked before window closes, stake = 0 for that question, answer still allowed? Spec: wager locks before answer clock. If wager not locked, player cannot meaningfully play even money. Decision: wager not locked → question skipped with stake 0, accuracy recorded, no bankroll change. QA to confirm this is the intended behavior (reversible default in spec §4).
2. Answer submitted after answer clock expires → timeout, stake lost (net −stake), settled as timeout.
3. Answer submitted exactly at deadline boundary (t = T) → accepted (inclusive); t = T + ε → timeout.
4. Client clock skew cannot extend answer window; server timestamp governs.
5. No pause, no return to earlier question, no hint/calculator/AI in ranked.
6. Timer continues across client navigation/refresh; resume from server state (see Section I).

### C. Wager arithmetic

Formulas (even money):
- Correct: new = current + stake
- Incorrect/timeout: new = current − stake
- Stake clamped to min(requested, current_bankroll); integer 1..entire bankroll; no negative bankroll; no borrowing.

Tests (recompute independently; do not copy Builder key):
1. F2 full sequence recomputed → final bankroll 0, net −12, reward 0 min.
2. Stake requested > bankroll → clamped to bankroll (all-in).
3. Stake = 0 → no bankroll change on that question (zero-bankroll remainder only).
4. Non-integer stake rejected.
5. Stake < 1 rejected (unless bankroll = 0 → forced 0).
6. Wager locked before answer clock starts; no wager change after lock.
7. Settlement applies exactly once per question.

### D. Zero bankroll

Tests:
1. At bankroll 0, remaining questions stake forced to 0; player still finishes match.
2. Accuracy statistics still recorded for zero-stake questions (correct/incorrect counted).
3. No negative bankroll at any point; no borrowing, no auto top-up.
4. Streaming-time reward = final bankroll × 5; at 0 → 0 minutes.
5. Player is not silently dropped from academic result; match shows completion with 0 bankroll.

### E. Unique questions (no in-match repeats)

Tests:
1. F1: all 10 question IDs distinct within match.
2. Match selection stores question IDs + seed; no ID repeats.
3. Across recent matches: no excessive repetition (pool-size sufficient before match creation; selector avoids recent-match repeats).
4. Duplicate question in a match → reject match creation / fail acceptance.

### F. Locked question versions

Tests:
1. Question version recorded in MatchQuestion at lock time.
2. Version cannot change mid-match (re-editing Q001 v1→v2 after READY does not affect this match).
3. Answer key used at settlement equals the key of the locked version.
4. Audit event records question ID + version + answer key per question.

### G. Rating

Tests:
1. Versioned algorithm id (e.g., `glicko2-v1` or `elo-v1`); rating per subject/mode (maths rating isolated).
2. Provisional until minimum 3 eligible matches before public ranking.
3. Match completion required for rating update (abandoned/cancelled matches do not rate).
4. Rating delta computed by QA independently on F5 fixture; engine output matches within documented tolerance.
5. No rating change for duplicate/invalidated matches.
6. Raw quiz accuracy is NOT treated as Elo.

### H. Leaderboard consistency

Separate views, never merged: Accuracy, Competitive rating, Bankroll performance, Risk-adjusted performance (versioned `risk-adj-v1`).

Tests:
1. Leaderboard entries match independent hand-count of match results (F5 fixture).
2. Filters: global / friends / club / event / weekly / monthly / season.
3. Default board for new users = friends or event, not sparse global.
4. Bankroll leaderboard never shows streaming-time reward or conversion rate.
5. Admin-invalidated match excluded from leaderboard but audit record retained.
6. Risk-adjusted: high-risk lucky run not ranked above skill; formula documented and versioned.
7. Tie-breaking rule documented and deterministic.

### I. Reconnect / resume

Tests:
1. Refresh mid-match → resume from authoritative server state (same question, remaining time, bankroll, locked wager).
2. Reconnect after network loss → same state; no penalty for server-side failure.
3. No automatic penalisation for server interruption.
4. Client cannot resubmit an already-settled answer after reconnect (idempotency).
5. Answer clock resumes from server deadline, not client local time.

### J. Duplicate submits / idempotency

Tests:
1. Idempotency key per answer submission.
2. Same key retried → settled once (bankroll, rating, audit each change once).
3. Different key for same question after settlement → rejected (answer already locked).
4. No double-credit, double-deduct, double-rate, double-settle.

### K. Privacy

Tests:
1. Public identity is pseudonym only; no real school, class, address, timetable, contact.
2. No public display of real child's name.
3. Streaming-time reward and conversion rate never on public profile, leaderboard, overlay, or audience screen.
4. Private groups invite-only by default; no DMs in initial release.
5. No viewer→player financial transfers; no paid prediction stakes.

### L. Minor safety

Tests:
1. Featured player is a minor (14-year-old, pseudonymous); no real child identity on screen.
2. Copy never reads like gambling (no "bet", "odds", "payout", "casino", "cash value", "win real money"); use "mức cam kết"/tokens and "điểm dự đoán".
3. Host/moderator, report, and block controls present.
4. Rate limits on invitations; no auto-spam.
5. App works independent of any single streaming platform; verify external platform age rules before broadcast.
6. No real-money deposits, withdrawals, crypto, or paid predictions.

### M. Overlay leakage (audience / stream overlay)

Tests (auto-reject if violated):
1. Overlay/audience never shows streaming-time reward (final_bankroll × 5) or conversion rate (1 chip = 5 min).
2. Overlay shows only safe public state: title, pseudonym, Q#, countdowns, progress, audience prompt, safe leaderboards.
3. Audience never sees player's selected answer or correct answer before settlement.
4. Player never sees audience predictions before answering.
5. Audience points never convert into player's streaming-time reward.
6. UI requires NO install before watching (audience/overlay are ordinary web routes; mobile browser without PWA install).
7. Fallback defined on overlay connection loss.

---

## 4. Reject build immediately (auto-fail) if any is true

1. A wager can change after lock.
2. A wrong answer increases the bankroll.
3. A timeout does not cost the stake.
4. A question repeats inside the match.
5. The overlay/audience can see the streaming-time reward.
6. The overlay/audience can see the conversion rate.
7. The UI requires install before watching.
8. The copy reads like gambling (casino/odds/payout/cash-value language).
9. A real child's identity is on screen.
10. QA did not recompute the math (independent verification required).

---

## 5. Defect record format

Every defect recorded as: id, severity, steps, expected, actual, evidence, owner, resolution, retest. Logged as a task comment AND on the QA report page. Example id format: `QA-S1-001`.

Severity: Critical (blocks acceptance), Major, Minor.

---

## 6. Acceptance & sign-off

Stage 1 passes when ALL of the following hold:
1. QA has run every test in Sections 3–M against the build and all defects are resolved or accepted with rationale.
2. QA independently recomputed all fixture math (did not copy Builder's key).
3. No auto-reject condition in Section 4 is true.
4. The outcome owner has personally played a full 10-question match: finished it, refreshed mid-match, and hand-counted the leaderboard against Fixture F5.
5. QA moves the task to Done; Builder does not self-accept.

Outputs: this spec (pre-code), QA defect log (task comments + QA report page), and sign-off record.
