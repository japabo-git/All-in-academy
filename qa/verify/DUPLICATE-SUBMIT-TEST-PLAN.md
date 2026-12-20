# QA Test Plan — Duplicate submit / idempotency (acceptance spec Section 3J / Fixture F4)

Objective: Verify an answer settles exactly once regardless of retries; no double-credit/deduct/rate/settle.

## Test cases
1. Same idempotency key, same answer, retried: Submit answer Q007="C" with key ans-Q007-device-abc twice. Confirm bankroll changes once, rating updates once, one audit event. (F4: bankroll 10 -> 7 once, not 4.)
2. Different idempotency key after settlement: Submit Q007 again with a different key after it is already locked/settled; must be rejected (answer already locked).
3. Concurrent duplicate submits: Fire two identical submissions simultaneously; exactly one settles.
4. No double settlement across reconnect: After reconnect, resubmitting an already-settled answer is rejected.

## Expected results
- Bankroll, rating, audit each mutate exactly once per question-answer.
- Duplicate returns settled result without side effects; rejected duplicate returns conflict/already-locked.
- No negative bankroll from double-deduct.

## Evidence
- API response bodies for call 1 (settled) and call 2 (duplicate-ignored) and call 3 (rejected).
- Audit event count for the question = 1. Defect id if double-mutation observed.
