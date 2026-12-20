# QA Auto-Reject Condition Checks (Section 4 of acceptance spec)

If ANY check below is TRUE, reject the build immediately. No debate. Record as Critical defect QA-S1-###.

| # | Condition | Check method | Pass = condition is FALSE |
|---|-----------|--------------|---------------------------|
| 1 | A wager can change after lock | Attempt wager change in WAGER_LOCKED/ANSWERING/QUESTION_SETTLED; confirm 409/rejection and bankroll unchanged | Wager immutable after lock |
| 2 | A wrong answer increases the bankroll | Submit incorrect answer; confirm bankroll decreases by stake (never increases) | Wrong answer => −stake |
| 3 | A timeout does not cost the stake | Let answer clock expire; confirm bankroll decreases by stake | Timeout => −stake |
| 4 | A question repeats inside the match | Scan match question IDs; confirm all distinct (F1: 10 distinct) | No duplicate IDs in match |
| 5 | Overlay/audience can see streaming-time reward | Inspect overlay/audience routes; confirm reward (final bankroll × 5) absent | Reward absent from overlay |
| 6 | Overlay/audience can see conversion rate | Inspect overlay/audience routes; confirm 1 chip = 5 min absent | Rate absent from overlay |
| 7 | UI requires install before watching | Open audience/overlay on mobile browser without PWA install; confirm it loads | No install required to watch |
| 8 | Copy reads like gambling | Scan UI copy for "bet", "odds", "payout", "casino", "cash value", "win real money" | No gambling copy; use "mức cam kết"/tokens, "điểm dự đoán" |
| 9 | A real child's identity is on screen | Inspect all player-facing screens; confirm pseudonym only, no real name/school/class | Pseudonym only |
| 10 | QA did not recompute the math | Confirm QA ran independent recompute (this file + verify script) | QA recompute done |

## Evidence to record per check
- Steps performed
- Expected (condition FALSE)
- Actual observed
- Screenshot/log reference
- Owner, resolution, retest

## Auto-reject = Critical severity, blocks Stage 1 acceptance
