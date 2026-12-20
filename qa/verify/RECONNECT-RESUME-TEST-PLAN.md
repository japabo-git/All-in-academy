# QA Test Plan — Reconnect / resume (acceptance spec Section 3I)

Objective: Verify match resumes from authoritative server state after client refresh / network loss, with no penalty for server-side interruption.

## Test cases
1. Refresh mid-match: Reload the player page mid-question; resume on the same question with remaining time, current bankroll, and locked wager intact. Confirm no restart to Q1.
2. Network loss then reconnect: Simulate offline (devtools) during ANSWERING; reconnect; confirm same server state and answer clock resumes from server deadline (not client local time).
3. No penalty for server-side interruption: If server drops the connection, the player is not penalised (no forced timeout/loss due solely to server interruption).
4. No resubmit of settled answer after reconnect: After a question is settled, reconnecting must not allow re-submission of that answer (idempotency, Section 3J).
5. Answer clock from server deadline: Confirm the resumed countdown uses server timestamp, not Date.now() on the client.

## Expected results
- Same question #, same remaining seconds (server-derived), same bankroll, same locked wager after resume.
- Client cannot roll back or advance state.
- Invalid transition attempts return 409/conflict and never mutate bankroll or rating.

## Evidence
- Screen/network log of reconnect, server state payload before/after refresh, recorded defect id if mismatch.
