# QA Test Plan — Zero bankroll (acceptance spec Section 3D / Fixture F3)

Objective: Verify a player who hits bankroll 0 mid-match is forced to 0 stake for the remainder, still finishes, and is not penalised beyond losing their stake.

## Test cases
1. Forced zero stake at bankroll 0: Reach bankroll 0 (e.g., stakes 4+4+4 all incorrect by Q5). Confirm Q6-Q10 stake forced to 0.
2. Player still finishes match: With bankroll 0, player answers remaining questions and reaches MATCH_COMPLETED (not silently dropped).
3. Accuracy statistics still recorded: Correct/incorrect/timeout counted for zero-stake questions (F3: 3 correct, 2 incorrect, 2 timeout across Q4-Q10).
4. No negative bankroll / no borrowing / no auto top-up: Bankroll never goes below 0 at any point; no automatic chip grant.
5. Streaming-time reward = final bankroll × 5: At final bankroll 0, reward = 0 minutes.

## Expected results
- Final bankroll 0; match completed; accuracy stats recorded; reward 0 min.
- No UI offering deposits/top-ups/crypto/paid predictions (minor-safety Section L).

## Evidence
- Settlement ledger showing stake 0 for Q6-Q10, bankroll staying 0, MATCH_COMPLETED reached. Defect id if negative bankroll or auto top-up observed.
