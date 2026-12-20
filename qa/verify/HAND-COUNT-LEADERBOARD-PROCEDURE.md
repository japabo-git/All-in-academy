# QA Procedure — Hand-count leaderboard check against Fixture F5

Purpose: Outcome owner (and QA) independently hand-counts the leaderboard from match results and compares to engine output. Builder must not supply these numbers.

## Inputs
- Fixture F5: qa/fixtures/F5-leaderboard.json (players A, B, C; known correct/incorrect/timeout, start & final bankroll)
- Engine-produced leaderboards: Accuracy, Bankroll performance, Competitive rating, Risk-adjusted performance

## Procedure (perform by hand, no engine trust)
1. For each player, confirm total questions = 10 and tally correct / incorrect / timeout from match settlement events.
2. Compute accuracy = correct / 10.
   - A: 8/10 = 80%; B: 6/10 = 60%; C: 4/10 = 40%.
3. Confirm final bankroll from settlement ledger (start 12, apply ±stake per question).
   - A: 20; B: 8; C: 2.
4. Confirm rating delta using QA's documented formula (base 1500; delta = correct*25 − incorrect*25 − timeout*15).
   - A: 1500 + 160 = 1660; B: 1500 + 60 = 1560; C: 1500 − 40 = 1460.
5. Build each leaderboard in descending order with the documented tie-break rule.
6. Compare engine output to hand-count. Any mismatch = defect (record id QA-S1-###).

## Expected orders
- Accuracy desc: A (80%) > B (60%) > C (40%)
- Bankroll desc: A (20) > B (8) > C (2)
- Rating desc: A (1660) > B (1560) > C (1460)

## Negative checks
- Streaming-time reward must NOT appear on any leaderboard.
- Conversion rate (1 chip = 5 min) must NOT appear on any leaderboard.
- No real child identity; pseudonyms only.
- Admin-invalidated match excluded from leaderboard but audit retained.

## Sign-off evidence
Outcome owner records: date played, each hand-computed value, engine value shown, match/mismatch, and refresh-mid-match resume result.
