# ALL IN ACADEMY — Product & Implementation Specification

**Version:** 0.2.3  
**Status:** Ready for coding-agent handoff  
**Baseline:** Competitive knowledge game with player rankings, social challenges, and live audience prediction  
**Initial launch:** Grade 8 mathematics, Vietnam  
**Initial featured player:** A 14-year-old student (pseudonymous in product)  
**Future direction:** Subject-agnostic, multilingual competitive platform  

**Brand**  
- Name: ALL IN ACADEMY  
- Vietnamese tagline: *Kiến thức là sức mạnh. Chiến thuật là lợi thế.*  
- Competition series: ĐẠI CHIẾN HỌC KỲ  
- Event: ĐẠI CHIẾN HỌC KỲ I  

**Visual baseline:** Brand system pack in `brand/` and concept board in `inspiration/concept-board.jpg`. Do not invent alternate brand systems.

**Revision notes**  
- **v0.2.3:** Small learning-quality patch: preserve question visibility, interleave topic order, add structured misconception tags, and improve the existing post-match review. No new product module or match phase.
- **v0.2.2:** Added deterministic testing contract (frozen clock, seeds, golden fixtures, pure settlement, independent oracle, replay).  
- **v0.2.1:** Bankroll arithmetic, server authority, idempotency, Glicko-2/Elo guidance, independent validation, terminology, Stage 1 gate, open-decision defaults.

---

## 1. Product objective

Build a competitive knowledge game in which demonstrating knowledge, beating rivals, and climbing rankings is more compelling than conventional educational gamification.

The product should feel closer to Chess.com, high-integrity quiz formats, and live gaming events than a conventional learning app.

**Core loop**

1. A player enters a match.  
2. A question is revealed.  
3. The player assesses difficulty and stakes virtual chips (commitment level).  
4. The player answers against a server-authoritative clock.  
5. Settlement changes bankroll and competitive statistics.  
6. Performance updates the relevant rankings.  
7. Friends can challenge them or compete in the same event.  
8. Live viewers independently predict the player’s performance and compete for audience ranking points.

The product must reward **actual knowledge**. Risk-taking is a strategic layer, not a substitute for answering correctly.

---

## 2. Product principles

1. **Competition first** — rankings, rivalries, challenges, and tournaments are core, not cosmetics.  
2. **Skill before chance** — questions and scoring must be fair, validated, and reproducible.  
3. **Meaningful consequences** — player stakes affect virtual bankroll and a *private* streaming-time reward.  
4. **Independent audience competition** — viewers have their own prediction points and rankings.  
5. **No real-money betting** — no deposits, withdrawals, cash stakes, crypto, paid predictions, or gambling-style prizes.  
6. **Integrity** — no changing answers, wagers, or question sets after the relevant stage has locked.  
7. **Privacy by default** — pseudonyms, minimal personal information, private or invite-only groups.  
8. **Extensible architecture** — mathematics is the first content pack, not the permanent product boundary.

---

## 3. Product modules and priorities

| Priority | Module | Required outcome |
|----------|--------|------------------|
| P0 | Game engine | Reliable, deterministic player matches |
| P0 | Question bank | Validated, tagged, non-repeating questions |
| P0 | Player profiles and statistics | Persistent performance records |
| P0 | Leaderboards | Rankings by match performance and bankroll (separate views) |
| P1 | Challenge system | Invite friends under identical conditions |
| P1 | Audience prediction | Viewers predict or solve along |
| P1 | Live event mode | Host scheduled competitive events |
| P2 | Clubs and teams | Persistent groups and team rankings |
| P2 | Leagues and seasons | Recurring progression |
| P2 | Stream overlay | Browser-source display of safe public state |
| P3 | Advanced analytics | Trends, topic strengths, calibration |
| P3 | Shareable result cards | Optional; not the growth loop |

Do not spend significant development time on decorative badges, profile cosmetics, or result-card design before the competitive loop works.

---

## 4. Player match engine

### 4.1 Standard match

A standard match contains **10 questions**.

Each match must:

- Have a **fixed question set** selected and locked before play begins.  
- Avoid duplicate questions inside the match.  
- Use a balanced topic and difficulty distribution.  
- Record exact question IDs, **version numbers**, and answer keys.  
- Run as one uninterrupted ranked session (practice is a separate mode).  
- Prevent changes to a locked answer or wager.  
- Reveal detailed feedback **after** the match, not during it.

Store full match configuration with the match record so results are auditable and reproducible.

### 4.2 Match state machine

Implement these states:

1. `CREATED`  
2. `READY`  
3. `QUESTION_REVEALED`  
4. `WAGER_SELECTION`  
5. `WAGER_LOCKED`  
6. `ANSWERING`  
7. `ANSWER_LOCKED`  
8. `QUESTION_SETTLED`  
9. `MATCH_COMPLETED`  
10. `CANCELLED`

**Permitted transitions**

- `CREATED` → `READY`  
- `READY` → `QUESTION_REVEALED`  
- `QUESTION_REVEALED` → `WAGER_SELECTION`  
- `WAGER_SELECTION` → `WAGER_LOCKED`  
- `WAGER_LOCKED` → `ANSWERING`  
- `ANSWERING` → `ANSWER_LOCKED`  
- `ANSWER_LOCKED` → `QUESTION_SETTLED`  
- `QUESTION_SETTLED` → `QUESTION_REVEALED` (next question)  
- Final question settlement → `MATCH_COMPLETED`  
- Any non-terminal state → `CANCELLED` only under defined host/admin rules

**Technique:** Treat the match as a finite-state machine with server-owned deadlines. Timeouts must trigger deterministic transitions. The client is never the authority for the clock, wager, or result. Persist state transitions as append-only audit events.

### 4.3 Question reveal and wager window

The player sees the question **before** choosing a wager (informed stake, not blind bet).

**Visibility rule:** Keep the full question visible throughout wager selection and answering. Do not introduce a disappearing-question or memory-only wager mechanic in Stage 1. The player may use the wager window to assess difficulty, but must not be required to retain a hidden question in working memory.

**Recommended initial timing**

- Wager assessment window: **8 seconds**  
- Answer time by difficulty band: **30 / 45 / 60 seconds**

The wager locks before the answer clock starts.

The player cannot:

- Change a wager after lock  
- Pause the timer  
- Return to an earlier question  
- Change an answer after submission  
- Use hints, external calculators, AI, or textbooks in ranked matches  

Practice mode may offer hints and explanations but **must not** affect competitive ratings.

### 4.4 Bankroll rules

**Starting bankroll:** 12 chips (whole tokens only).

The player may stake any integer from **1** to **entire available bankroll**.

| Outcome | Bankroll effect |
|---------|-----------------|
| Correct | Stake returned **plus equal winnings** (even money: net +stake) |
| Incorrect | Stake lost (net −stake) |
| Timeout | Stake lost (net −stake) |
| All-in correct | Bankroll **doubles** (equivalent to staking full bankroll at even money) |
| All-in incorrect | Bankroll becomes **zero** |

**Formulas (even money)**

```
new_bankroll = current_bankroll + stake   # correct
new_bankroll = current_bankroll - stake   # incorrect or timeout
```

Constraints:

- No negative bankroll; no borrowing.  
- Clamp stake to `min(requested, current_bankroll)`.  
- At zero bankroll: player **still finishes** the match for accuracy statistics with stake forced to 0 on remaining questions. Do not silently drop them from the academic result.

**Tip:** Unit-test settlement as a pure function against golden fixtures (see §16.1) for all-in, last-chip, zero-bankroll remainder, stake clamp, and duplicate submit.

### 4.5 Streaming-time reward (private)

Default conversion (configurable, not hard-coded in the engine):

```
1 chip = 5 minutes additional streaming time
final_reward_minutes = final_bankroll × conversion_rate
```

There is no artificial in-game bankroll or reward cap.

This is a **private, parent-controlled** reward. It must **never** appear on public profiles, leaderboards, stream overlays, or audience screens.

Support a configurable conversion rate and optional parent-controlled redemption schedule.

### 4.6 Separate mastery from bankroll

Do **not** rank academic ability solely by final bankroll.

Track at least:

- Accuracy, questions attempted, correct answers  
- Topic-level accuracy  
- Average answer time  
- Starting / final bankroll, net chip change  
- Largest winning and losing stakes  
- All-in attempts and outcomes  
- Wager size relative to bankroll (risk profile)  
- Confidence calibration (stake vs outcome)

**Leaderboard views (separate, never merged into one score):**

- Accuracy  
- Competitive rating  
- Bankroll performance  
- Risk-adjusted performance  

This prevents a lucky high-risk run from being presented as superior mathematical ability.

**Technique (risk-adjusted):** Prefer a simple, documented metric first (e.g. accuracy × log-scale bankroll growth, or Brier-style calibration on stake sizes). Version the formula (`risk-adj-v1`).

---

### 4.7 Post-match learning review (Stage 1; no new subsystem)

The existing post-match feedback screen must provide a concise learning review using only the match record and question-bank metadata. This is a presentation and content-quality improvement, not an AI tutor or a new learning module.

For each question, show:
- The player's submitted answer and whether it was correct.
- The correct answer.
- The existing worked solution, formatted as readable steps where available.
- A concise explanation of the relevant method or concept.
- A common mistake / misconception note when the question has a validated applicable tag.

At match level, show:
- Overall accuracy.
- Strongest topic **in this match**.
- One topic to review **from this match**.
- A short learning takeaway based on validated question metadata.

Do not label a topic as mastered or weak from a single match or a tiny sample. Show topic counts alongside percentages and suppress topic comparisons where fewer than two questions were attempted in that topic. Use descriptive wording (e.g. “Strongest in this match” / “Worth reviewing”) rather than durable ability claims.

Do not add a conversational coach, adaptive lesson generator, hint-card inventory, new currency, extra match phases, or additional pre-match steps in this patch.

### 4.8 Question ordering (small selector adjustment)

Retain the existing topic weights and difficulty distribution. Within those constraints, avoid presenting long consecutive blocks of the same topic when the question pool permits. Prefer interleaving different topics across the 10-question match. Do not sacrifice curriculum coverage, difficulty balance, or reproducibility to force alternation. The selected ordered question IDs remain locked and deterministic under the existing seed contract.

## 5. Question bank

### 5.1 Content structure

Questions are stored independently of the game engine.

Each question record must include:

- Unique question ID  
- Subject, curriculum, country, grade/level  
- Topic, subtopic, learning objective  
- Difficulty  
- Question text (Vietnamese), English translation  
- Answer type and options (where applicable)  
- Correct answer  
- Full worked solution  
- Common mistakes  
- Optional structured `misconception_tags[]` identifying specific error patterns a wrong answer may indicate (e.g. sign error, incorrect identity selection, distribution error). Tags must be reviewed against the worked solution; do not infer a misconception where multiple causes are plausible.  
- Expected answer time  
- Source classification  
- Source reference or URL (where applicable)  
- Validation status  
- Version number  
- Tags  
- Date added and last reviewed  

### 5.2 Source classification

Label every item as one of:

- `PAST_EXAM_ADAPTED`  
- `CURRICULUM_DERIVED`  
- `GENERATED_PRACTICE`  

Never present generated items as authentic past-exam questions. Past-exam adaptations must retain source metadata and pass mathematical review.

### 5.3 Initial mathematics content

Base the Grade 8 pack on the student’s actual textbook series and examination coverage. Vietnamese series include *Kết nối tri thức với cuộc sống*, *Chân trời sáng tạo*, and *Cánh Diều*.

**Do not assume** the student’s series. Keep curriculum configuration editable.

**Provisional topic areas** (starting research, not a locked exam map):

- Polynomials  
- Algebraic identities  
- Quadrilaterals  
- Thales’ theorem  
- Data and charts  

### 5.4 Question validation

Every ranked question must pass:

1. Mathematical correctness  
2. Answer-key correctness  
3. Solution correctness  
4. Curriculum suitability  
5. Vietnamese language clarity  
6. English translation review  
7. Difficulty classification  
8. Timing suitability  

A failed item must not enter a ranked match.

**Independent second check is mandatory.** The author (human or model) must not be the sole validator. Prefer recomputation of the answer from the solution path.

### 5.5 Match selection

The selector must:

- Respect topic weights and difficulty distribution  
- Prevent duplicates within a match  
- Avoid excessive recent-match repetition  
- Ensure pool size is sufficient before match creation  
- Lock the selected set at match start  
- Accept an optional **selection seed**; if omitted, generate one and store it  
- Store **selection seed**, algorithm id, pack id, and ordered question IDs on the match record  

**Determinism contract:** Given the same pack version, seed, algorithm id, and recent-exclusion set, selection must produce the **identical ordered list** of question IDs. Unit tests must assert this with at least three fixed seeds.

**Tip:** Prefer a pure function `selectQuestions(pack, seed, config, recentIds) → { questionIds, seed }` with no wall-clock or entropy inside the pure path.

---

## 6. Player ratings and leaderboards

Leaderboards are a primary product feature, not a later cosmetic.

### 6.1 Separate leaderboard categories

At minimum:

1. Global player rating  
2. Friends  
3. Club  
4. Event  
5. Weekly  
6. Seasonal  
7. Accuracy  
8. Bankroll  
9. Risk-adjusted performance  

Do not collapse these into one ranking.

### 6.2 Rating system

**Default recommendation for v1:** a **versioned Glicko-2-style** (or Elo with provisional K and uncertainty) rating that accounts for:

- Opponent strength (for head-to-head)  
- Match outcome and question-set difficulty (for solo ranked)  
- Match completion  
- Sufficient sample size  
- Rating uncertainty for new players (**rating deviation / RD**)  

Do **not** treat raw quiz accuracy as an Elo score.

Initial implementation should support:

- Provisional ratings until a minimum match threshold (recommend **3** eligible matches before public ranking)  
- Versioned algorithm id (start at `elo-v1` or `glicko2-v1`)  
- Separate ratings per subject/mode  
- Mathematics rating must not bleed into other subjects  

**Workflow tip:** Ship a simple, well-tested Elo-with-provisional first if Glicko-2 implementation risk is high; keep the interface identical so the algorithm can be swapped without rewriting leaderboards.

### 6.3 Leaderboard filters

Users should switch between global, friends, club, event, and time windows (daily / weekly / monthly / season). Region/country only where privacy and population justify it.

**Default for new users:** friends or event, not a sparse global board.

### 6.4 Leaderboard integrity

Protect ranked matches against:

- Repeated-question exploitation  
- Multi-accounting  
- Answer sharing during a match  
- Client-side result manipulation  
- Clock manipulation  
- Duplicate result submissions  
- Suspicious ultra-fast answer patterns  

Admins must be able to **invalidate** a match without deleting its audit record.

---

## 7. Challenges and rivalries

Primary growth mechanism.

### 7.1 Direct challenge

A player challenges another under identical conditions:

- Standard 10-question match  
- Same question set (async) or simultaneous reveal (sync)  
- Same time limits, starting bankroll, wager rules, topic/difficulty distribution  

### 7.2 Challenge lifecycle

`CREATED` → `SENT` → `ACCEPTED` → `IN_PROGRESS` → `COMPLETED`

Also: `DECLINED`, `EXPIRED`, `CANCELLED`, `DISPUTED`, `INVALIDATED`.

Every challenge has a unique ID and expiry.

### 7.3 Rematches

After completion: immediate rematch, different set, rivalry history, head-to-head record, rating deltas.

Do **not** make users share result images to create competition. Challenge link + ranking + rivalry record is the loop.

### 7.4 Challenge chains

Allow invites into the same competition. User-initiated and rate-limited; no auto-spam.

---

## 8. Audience prediction system

A **distinct game** for viewers while a player competes.

### 8.1 Core audience experience

1. Question appears on stream / audience UI  
2. Short prediction window  
3. Viewer locks a prediction  
4. Player answers  
5. System settles predictions once  
6. Audience points and rankings update  
7. Next round  

Audience participation must work from a **mobile browser without installing** the player PWA.

### 8.2 Prediction modes

- **Mode A — Predict the player:** will the player be correct or incorrect?  
- **Mode B — Solve along:** viewer answers independently; scored on correctness  

Record and rank modes **separately**. Do not mix into one score.

**Stage-3 default if scope slips:** ship Mode A first; document the cut.

### 8.3 Virtual prediction stakes

Separate virtual **prediction-point** balance.

- Correct: stake returned plus equal winnings  
- Incorrect: stake lost  
- No prediction: no change  
- No negatives, purchases, transfers, cash value, withdrawal, paid entry, or real-world rewards  

Audience points must **never** convert into the player’s streaming-time reward.

UI language: “điểm dự đoán”. Avoid casino/odds/payout language.

### 8.4 Prediction window

Host/event-configurable: 10 / 20 / 30 seconds. Lock before player answer is public. Late predictions rejected by the server. No changes after lock.

### 8.5 Audience leaderboards

Stream, event, friends, weekly, seasonal — with accuracy and points metrics. High-stake alone must not define the best predictor.

### 8.6 Audience integrity

Audience must not see the player’s selected answer, the correct answer before settlement, or private reward data. The player must not see audience predictions before answering.

Host can pause/cancel a prediction round with a documented settlement rule.

---

## 9. Live event mode

Scheduled competitive events (example: Hanoi Grade 8 Maths Showdown).

Host configures: name, start time, subject/curriculum, pack, format, registration, audience on/off, leaderboard, rules, moderator permissions.

### 9.1 Initial formats

- **Single-player broadcast** — featured player + audience prediction  
- **Multi-player tournament** — same paper, rankings as results land  
- **Head-to-head** — two players, same set  
- **Arena** — repeated matches in a fixed window  

Do not build a complex tournament engine before standard match + leaderboard are solid.

### 9.2 Live interfaces

Host sees operational state (player, Q#, timers, audience counts, boards). Public stream overlay shows **only** information safe for public display. Never private reward balance or conversion rate.

### 9.3 Stream overlay

Browser-source overlay driven by authoritative event state: title, pseudonym, Q#, countdowns, progress, audience prompt, safe leaderboards. Defined fallback on connection loss.

**Transport default for prototype:** poll authoritative state. Introduce websockets only after full match, refresh, and reconnect all pass.

---

## 10. Clubs, teams, and seasons

Build only after Stages 1–4 pass independent QA.

Clubs: name, description, members, roles, club board, challenges, history; private/invite-only by default.

Team scoring methods must be explicit before the event starts.

Leagues/seasons: performance over a period, not activity spam; define start/end, eligible matches, promotion/relegation, ties, inactivity, reset vs carry-over.

---

## 11. Social and safety requirements

The featured player is a **minor**. Safety is a product requirement.

Required:

- Pseudonymous public identity  
- No public school, class, address, timetable, or contact  
- No DMs in the initial release  
- Invite-only events as default  
- Host/moderator, report, and block controls  
- Rate limits on invitations  
- No public private-reward display  
- No viewer→player financial transfers  
- No paid prediction stakes or gambling mechanics  

Do not implement mechanisms that bypass platform age rules. For external streaming platforms, verify current age/account rules before public broadcast. The app must work independent of any one streaming platform.

---

## 12. Data model (logical)

| Entity | Purpose |
|--------|---------|
| User | Account and preferences |
| PlayerProfile | Public pseudonym and stats |
| Question | Canonical question |
| QuestionVersion | Immutable revision |
| QuestionPack | Curated collection |
| Match | Match + configuration |
| MatchQuestion | Assignment and order |
| PlayerAnswer | Answer, timing, outcome |
| PlayerWager | Locked wager and settlement |
| PlayerRating | Versioned rating |
| Challenge | Direct invitation |
| Club / ClubMembership | Groups and roles |
| Event / EventParticipant | Scheduled competition |
| AudienceSession | Viewer session |
| AudiencePrediction / AudienceWager | Locked prediction and stake |
| AudienceScore | Settled points |
| LeaderboardSnapshot | Auditable ranking point-in-time |
| AuditEvent | State changes and moderation |

Physical schema is an implementation choice. **Logical separation of player competition and audience competition is mandatory.**

---

## 13. Technical and integrity requirements

### 13.1 Server authority

Server is authoritative for match state, timers, question selection, wager lock, answer submit, scoring, ratings, prediction settlement, and leaderboards. No competitive result depends on client-side calculation alone.

### 13.2 Idempotency

Every answer submission and settlement must be idempotent (idempotency key per submit). Retries must not double-credit, double-deduct, double-rate, or settle twice.

### 13.3 Auditability

Record state transitions, question IDs/versions, configuration, wagers, submissions, server timestamps, settlements, rating deltas, and admin interventions. Users cannot edit completed match records.

### 13.4 Reconnection

Resume from server state. Define timeouts for player, viewer, host, and server interruption. Do not automatically penalise the player for server-side failure.

### 13.5 Initial architecture

Keep v1 simple — modules in one application:

1. Game engine  
2. Question bank  
3. Player and rating  
4. Leaderboard  
5. Challenge and event  
6. Audience prediction  
7. Live event and overlay  

No unnecessary microservices.

**Prototype shape:** installable **PWA** for the player shell; ordinary web routes for audience and overlay (no install required). One codebase, one dev server.

---

## 14. Analytics and product measurement

Instrument from day one.

- **Player:** matches started/completed, rematches, challenges, acceptance rate, WAU, return rate  
- **Competitive:** active rivalries, friends, event participation, leaderboard visits  
- **Audience:** join rate, predictions per viewer, completion, board return, multi-event participation  
- **Educational:** accuracy by topic, improvement over time, error patterns, time per question  

Do not optimise solely for time-in-app. The educational objective is demonstrated learning and improvement.

---

## 15. MVP delivery sequence

### Stage 1 — Competitive core (first playable milestone)

Question bank + validation workflow, match state machine, wager system, settlement, player stats/profiles, basic leaderboards.

**Acceptance gate (all must pass under deterministic fixtures):**

- A complete 10-question match plays end-to-end.  
- No in-match question repeats.  
- Same seed + pack + config → same ordered question IDs.  
- Wagers cannot change after lock.  
- Settlement arithmetic matches golden tables (including all-in and zero-bankroll).  
- Timeouts settle correctly under a **frozen clock**.  
- Results survive refresh and reconnect from server state.  
- Leaderboards and ratings match an **independent oracle** recalculation on the same event log.  
- Duplicate submits are idempotent (no double credit/charge/rate).

### Stage 2 — Challenges

Friend invites, identical conditions, rematches, H2H history, friends board.

### Stage 3 — Audience prediction

Sessions, modes, points, lock, single settlement, audience boards.

### Stage 4 — Live events and overlay

Event creation, host controls, browser overlay, sync + recovery, no private-reward leakage.

### Stage 5 — Clubs, leagues, seasons

Only after prior stages pass independent QA.

---

## 16. Independent QA and acceptance

The coding agent must **not** be the sole approver of its own work.

**Before implementation:** produce a separate **QA acceptance specification**.

### 16.1 Deterministic testing contract (mandatory for Stage 1)

Competitive logic must be testable **without flaky wall-clock or network timing**. Adopt these practices:

| Concern | Requirement |
|---------|-------------|
| **Clock** | Inject a controllable clock (`now()`). Production uses real time; tests freeze or advance time explicitly. Never call system time inside pure settlement or state-transition functions. |
| **Selection seed** | Match creation records `selectionSeed`, `packId`, `selectorAlgorithmId`, ordered `questionIds[]`. Re-running selection with the same inputs must yield the same IDs. |
| **Pure settlement** | `settleQuestion({ bankroll, stake, outcome }) → { newBankroll, delta }` is a pure function. Same inputs → same outputs. No I/O. |
| **State machine** | Transitions are a pure function of `(state, event, now)`. Illegal transitions reject; legal ones return the next state and any side-effect commands. |
| **Idempotency** | Submits carry an idempotency key. Replaying the same key returns the original result; bankroll and rating change once. |
| **Golden fixtures** | Commit tables of input → expected output for bankroll, zero-bankroll remainder, all-in, timeout, and illegal stake clamp. |
| **Independent oracle** | QA (or a second module) recomputes accuracy, bankroll end-state, and ratings from the append-only event log and asserts equality with the product’s stored results. |
| **Frozen question pack** | Tests use a versioned fixture pack (e.g. `pack-qa-v1`) with fixed IDs and answers — not live generation. |
| **Replay** | Given a recorded match event log, the engine can rebuild the final match snapshot bit-for-bit (same bankroll, accuracy, ordered outcomes). |
| **No hidden RNG** | Ranked paths must not call unseeded random. If randomness is required, it goes through a seeded PRNG whose seed is stored on the match. |

**Recommended golden bankroll cases (minimum):**

| Case | Start | Stake | Outcome | Expected end |
|------|-------|-------|---------|--------------|
| G1 | 12 | 3 | correct | 15 |
| G2 | 12 | 3 | incorrect | 9 |
| G3 | 12 | 3 | timeout | 9 |
| G4 | 12 | 12 | correct (all-in) | 24 |
| G5 | 12 | 12 | incorrect (all-in) | 0 |
| G6 | 1 | 1 | incorrect | 0 |
| G7 | 0 | 0 | correct | 0 (stake forced 0) |
| G8 | 5 | 9 (over) | — | stake clamped to 5 before lock |

**State-machine minimum coverage:** every permitted transition once; every illegal transition rejected; wager lock before answer clock; timeout from `WAGER_SELECTION` and from `ANSWERING`; full 10-question path to `MATCH_COMPLETED`.

**Timer edge cases (frozen clock):**

- Advance exactly to deadline → timeout transition fires once.  
- Advance past deadline → still a single settlement.  
- Submit at `deadline - 1ms` → accepted; at `deadline` or after → timeout path wins (document the inclusive boundary and test it).

### 16.2 Scope of QA review

QA must cover: state transitions, timer edges, wager arithmetic, zero-bankroll, uniqueness, version locking, ratings, leaderboard consistency, challenge fairness, prediction settlement, reconnect/duplicates, privacy/roles, minor safety, overlay leakage.

Defects require: ID, severity, repro steps, expected, actual, evidence, owner, resolution, retest outcome.

**Verification:** built correctly against the specification?  
**Validation:** does the product create the intended competitive experience and motivate genuine learning?

Both must pass independently.

---

## 17. Required coding-agent deliverables

1. Working application  
2. Source and setup instructions  
3. Schema and migrations (if DB used)  
4. Question-bank import format  
5. Initial validated mathematics pack  
6. Game-engine tests  
7. Audience prediction tests  
8. Leaderboard tests  
9. Independent QA acceptance specification  
10. QA report with evidence  
11. Known limitations and unresolved decisions  
12. Deployment and operating instructions  

Do not mark a feature complete because a screen exists. Behaviour must pass acceptance tests.

---

## 18. Explicit exclusions (first release)

Do not build: real-money betting, crypto, cash prizes on predictions, paid entry, DMs, public identifying profiles, complex recommenders, unnecessary microservices, elaborate cosmetics, or share-cards as the main growth feature.

---

## 19. Open decisions (with reversible defaults)

| # | Decision | Recommended default until falsified |
|---|----------|-------------------------------------|
| 1 | Textbook series / exact exam topics | Curriculum-derived shared Grade 8 topics; series is a setting; label `CURRICULUM_DERIVED` |
| 2 | Hosting / DB | Shared real computer for prototype; local persistence until multi-device results are required |
| 3 | Rating algorithm | Versioned Elo or Glicko-2 with provisional period; start `elo-v1` if simpler |
| 4 | First audience mode | Both modes designed; ship **Predict the player** first if timeboxed |
| 5 | Live transport | Poll authoritative state until match + reconnect pass; then consider websockets |
| 6 | Public access controls | Not public yet; pseudonym only; invite-style events; local report/block audit |

Document rationale on the decision log when changing any default.

---

## 20. Definition of success

The first release succeeds when:

- A student can play a complete, fair, reliable competitive match  
- Performance is recorded and ranked  
- They can challenge a friend under identical conditions  
- Viewers can run a separate prediction competition  
- A host can run a live event with synchronised audience rankings  
- The question bank is accurate, traceable, and extensible  
- Repeat competition does not depend on public personal information or financial gambling  

**Central product test:** people return to beat someone, defend a ranking, settle a rivalry, or prove they are better — not to collect badges.

---

## Handoff

This document is the product baseline. Agents must produce the **independent QA acceptance specification before implementation**. Stage 1 is the complete player match, question bank, and leaderboard. Audience prediction is the next major milestone after Stage 1 is accepted.

Cloud workspace: [japabo-git/All-in-academy](https://github.com/japabo-git/All-in-academy) — branch `main`. Brand assets live under `brand/`; concept board under `inspiration/`.
