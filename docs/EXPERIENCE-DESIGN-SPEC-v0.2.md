# ALL IN ACADEMY — Experience Design & Correction Specification

**Document ID:** AIA-XD-SPEC-001  
**Version:** 0.2  
**Status:** Design handoff for product-owner review  
**Product baseline:** Product & Implementation Specification v0.2.4  
**Brand baseline:** Brand & Design System v0.1  
**Target:** Vietnamese-first Grade 8 mathematics competition; mobile-first; bilingual English toggle  
**Scope:** Experience design, interaction rules, leaderboard progression and the already-defined five-stage product roadmap. This document does not implement application code or change game rules.

## 1. Intent and scope

Improve the existing ALL IN ACADEMY experience without changing its core concept. The product remains a competitive knowledge game: the player demonstrates knowledge, makes a virtual-chip commitment, answers under time pressure, reviews performance and competes through transparent rankings.

This correction pass addresses the mobile experience observed in the supplied iPhone Safari screenshots and completes the design handoff for the leaderboard and the existing five-stage feature roadmap.

### In scope for this design pass

1. Compact mobile match header and information hierarchy.
2. Responsive question, answer and commitment composition.
3. Clear mapping between the visible interface and the existing match state machine.
4. Distinct available-chip, selected-commitment and locked-commitment states.
5. Vietnamese-first terminology and a stable language toggle.
6. Stage 1 academic and game leaderboards, with design continuity through Stages 2–5.
7. Screen and interaction specifications for the existing roadmap, including Stage 5 clubs, teams, leagues and seasons.
8. A practical visual and interaction acceptance checklist for a separate reviewer.

### Out of scope for this correction pass

- Replacing or redesigning the ALL IN ACADEMY brand.
- Changing the 10-question match, 12-chip starting balance, 8-second commitment window, 30/45/60-second answer limits or even-money settlement rules.
- Adding new currencies, extra match phases, pre-match chores or a separate AI tutor.
- Building all five roadmap stages in one release.
- Treating the 82-item feature-ideation inventory as an approved implementation backlog.
- Implementing the app. The public GitHub repository is currently the specification/brand workspace; the deployed app source was not present in the repository during this review.

## 2. Source hierarchy

Resolve conflicts in this order:

1. Product & Implementation Specification v0.2.4 — authoritative product rules and stage boundaries.
2. Brand & Design System v0.1 — visual identity, typography, colour and Vietnamese terminology.
3. This document — experience-level decisions and proposed screen behaviour within those rules.
4. Experience Design Review Register — decision history and open design questions.
5. Supplied screenshots IMG_3181–IMG_3186 — evidence of the tested interface, not proof of underlying code behaviour.
6. Feature Ideation Database v0.1 — idea inventory and evidence notes; not an approved feature list.

Do not use a screenshot to override a product rule. Where a screenshot cannot establish which match state was active, verify the actual state mapping in the implementation before changing the UI.

## 3. What the test screenshots show

The supplied screenshots show the same match flow at different scroll positions and interface states. They support the following observations:

| Observation | Visible evidence | Design implication |
|---|---|---|
| Brand header consumes substantial vertical space | Large ALL IN ACADEMY lockup, tagline and event line occupy the top of the match screen | Use a compact in-match identity treatment; reserve the full brand hero for entry/event screens |
| Header and language toggle compete for width | The wordmark and language pill wrap differently between screenshots; the Vietnamese language label itself wraps | Give the toggle a stable non-wrapping width and use a compact responsive wordmark |
| Question and answer choices use tall cards | Large vertical padding and gaps increase the height of the question panel | Reduce redundant padding while preserving legibility and tap targets |
| Commitment is a separate, tall card below the question | Player must scroll to reach commitment controls on the phone | Integrate commitment into the same clear play sequence and reduce card nesting |
| The commitment/action label is inconsistent between captures | One screen shows “Start answering”; another shows a zero commitment while the answer timer is running; another shows the stake selector and “Lock commitment” | Map each screen to the actual state machine; do not show an answer-start action while a valid commitment is still required |
| Balance and commitment can be confused | Screens use “token”, “Mức cam kết” and a separate “Mức cam kết: 0 token” summary | Use one product term and always distinguish available chips from selected/locked chips |
| iPhone Safari chrome changes the usable viewport | Browser controls are expanded in some captures and collapsed in others | Use dynamic viewport and safe-area handling; do not assume a fixed 100vh layout |

The screenshots do **not** establish the root cause of the state inconsistency. The builder must compare the real application state with the intended state machine before changing transitions.

## 4. Core match-screen design

### 4.1 Mobile information hierarchy

Use this order of importance:

1. Active question.
2. Current match phase and remaining time.
3. Answer choices or commitment control, depending on phase.
4. Available chips and locked commitment.
5. Match progress and event identity.
6. Secondary brand details.

The question must remain the dominant visual element. The brand shell must not push the active question and decision controls unnecessarily far down the viewport.

### 4.2 Compact in-match header

On the active match screen:

- Keep the ALL IN ACADEMY wordmark recognisable but compact.
- Show the event edition as a short secondary label, for example “ĐẠI CHIẾN HỌC KỲ I”.
- Remove the long marketing tagline from the persistent match header; retain it on the entry or event screen.
- Keep the language toggle on one line. Its label should identify the language the user can switch to, matching the observed behaviour: “English” on the Vietnamese screen and “Tiếng Việt” on the English screen.
- Prevent the wordmark and toggle from overlapping or creating accidental two-line toggle labels.
- On narrow screens, allow a compact emblem plus wordmark or a smaller single-line lockup. Do not enlarge the logo to fill unused vertical space.

### 4.3 Match HUD

Show compact, persistent context:

- Question number, for example “CÂU HỎI 1/10”.
- A 10-step progress indicator.
- Current available chip balance.

Avoid displaying the same information in multiple large cards. Progress dots must not be mistaken for answer status. Include text or accessible labels so progress is not conveyed by colour alone.

### 4.4 Question and answer panel

- Keep the full question visible throughout commitment selection and answering.
- Use Be Vietnam Pro for question text and answer content; use Barlow Condensed for compact section headings.
- Preserve clear mathematical notation and Vietnamese diacritics.
- Keep answer options as large, full-width tap targets. Target at least 44×44 CSS px.
- Distinguish selected, keyboard-focused, submitted and correct/incorrect states using more than colour alone.
- Reduce excessive vertical gaps and internal padding before shrinking question text.
- The answer submission action must be visually associated with the answer options.
- Do not reveal the correct answer or detailed worked explanation during a ranked match; the detailed review remains post-match.

### 4.5 Commitment panel

The panel must communicate three different values without ambiguity:

- **CHIP HIỆN CÓ** — available balance before settlement.
- **CHIP ĐANG CHỌN** — the amount currently selected during commitment selection.
- **CHIP ĐÃ CAM KẾT** — the immutable amount after the commitment is locked.

Use “chip/chips” consistently in English and “chip” in Vietnamese. Do not alternate between “token” and “chip” in the same flow.

Controls:

- Minus and plus change the selected commitment by one whole chip.
- Disable minus at the minimum valid stake and plus at the available balance.
- “Nửa số chip” selects half the available balance, rounded down, with a minimum of one when the balance is greater than zero.
- “ALL IN” selects the entire available balance.
- The selected amount must be prominent and must not be visually confused with the available balance.
- While selecting, show the outcome preview using the existing even-money rules: “ĐÚNG: +N CHIP” and “SAI / HẾT GIỜ: −N CHIP”.
- The primary action in this phase is “KHOÁ MỨC CHIP” / “LOCK COMMITMENT”, not “Start answering”.
- After lock, show the confirmed commitment and make the controls visibly unavailable. A locked commitment cannot be edited.
- At zero balance, explain that the player has no chips remaining, set the commitment to zero and allow the player to continue answering for academic statistics.

The half-balance control is a convenience shortcut only; it must not create a new scoring or settlement rule.

### 4.6 Phase-specific actions and timers

The label and action must always describe the current phase:

| Match state | Visible action / message | Timer |
|---|---|---|
| QUESTION_REVEALED / WAGER_SELECTION | Choose a chip amount and lock it | 8-second commitment window |
| WAGER_LOCKED | Show the locked commitment; no edit control | Commitment timer ends; answer phase begins |
| ANSWERING | Select an answer and submit it | 30 / 45 / 60 seconds by difficulty |
| ANSWER_LOCKED | Show that the answer is locked and awaiting settlement | No editable answer action |
| QUESTION_SETTLED | Show neutral settlement/progress feedback and updated available chips | No detailed solution reveal |
| MATCH_COMPLETED | Show final result and post-match review | No match timer |

Timeout behaviour must match Product Spec v0.2.4:

- If the commitment window expires without a valid locked stake, record a zero-chip/no-wager and proceed to answering. Do not stake chips automatically and do not count this as an incorrect answer.
- If the answer timer expires after a valid stake is locked, settle the question as a timeout and apply the existing loss rule.
- At zero bankroll, force the commitment to zero but continue to record answers for the academic result.
- Client-side display countdowns must reflect the authoritative match deadline; they must not define or extend the deadline.

A “Start answering” button may be used only in the zero-bankroll continuation state or another state explicitly allowed by the product rules. It must not bypass commitment selection when the player still has chips and the commitment window is active.

### 4.7 Mobile viewport and scrolling

Design and test at 360px and 390px CSS widths, with iPhone Safari toolbar expanded and collapsed.

- Use dynamic viewport units where appropriate and respect top/bottom safe-area insets.
- Do not set the whole match screen to a rigid fixed height that clips content.
- Keep normal document scrolling available.
- Avoid a fixed/sticky bottom action bar unless its height, keyboard behaviour and safe-area clearance are tested; it must never obscure an answer or commitment control.
- Do not make the entire screen one oversized card or stack multiple unnecessary bordered cards.
- Keep horizontal overflow at zero and ensure long Vietnamese labels wrap intentionally without clipping.

The design goal is not to force every screen state into the first viewport at all costs. It is to make the active decision clear, reduce unnecessary scrolling and ensure the next action is discoverable without hunting through oversized panels.

## 5. Interaction flow

The visible interface must follow the product match state machine, not invent a parallel UI-only flow.

1. Reveal the question and keep it visible.
2. Enter commitment selection; show the 8-second timer and available balance.
3. Player adjusts a valid whole-chip amount and locks it.
4. Lock the amount; remove or disable commitment controls.
5. Start the answer timer and show answer choices.
6. Player selects and submits one answer.
7. Lock the answer; settle once.
8. Update available chips and progress.
9. Repeat until the tenth question.
10. Show the result and existing post-match learning review.

Zero-chip path: when the bankroll is zero, show a clear zero-balance state and permit the player to answer with a forced zero commitment. No borrowing or automatic top-up.

## 6. Post-match experience

Preserve the post-match review already required by Product Spec v0.2.4. Do not turn this patch into a separate tutoring product.

For each question show:

- Submitted answer and correctness.
- Correct answer.
- Existing worked solution, formatted into readable steps.
- Concise method/concept explanation.
- Misconception note only when the selected wrong answer maps to validated feedback.

At match level show:

- Number correct and accuracy.
- Strongest topic in this match.
- One topic worth reviewing from this match.
- Counts alongside percentages; suppress topic comparisons where fewer than two questions were attempted in a topic.

Use modest, earned feedback. Praise a specific observable strategy or improvement rather than an innate trait. Do not label a learner as “weak”, “gifted” or “mastered” based on one small match sample.

## 7. Leaderboard experience — all five stages

Leaderboards are a core product feature. Their design must progress through the already-defined product stages while keeping distinct measures separate.

### Stage 1 — Competition cohort

Ship two separate leaderboard views:

**Academic result**
- Rank by number of correct answers and accuracy.
- Equal results share a rank.
- Show correct answers out of ten and accuracy.
- Do not infer an Elo/Glicko rating, confidence score or risk-adjusted academic score from one solo match.

**Game result**
- Rank by final chip balance.
- Label it as game performance, not knowledge or academic ability.
- Never combine it with the academic result.

Stage 1 display rules:

- One configured cohort and comparable question set, pack version, time limits and scoring rules.
- One eligible ranked attempt per pseudonymous player per cohort/question-set version.
- Highlight the current player’s row with an explicit “Bạn” marker.
- Use compact rows with rank, pseudonym and the metric for that specific board.
- Make ties explicit; do not invent hidden tie-break scores.
- Avoid filters for global, friends, clubs or seasons in Stage 1.
- Do not show private streaming-time rewards or the chip-to-time conversion.
- If the deployed experience has only local browser storage, do not present its results as a shared multi-device leaderboard. Label a local demonstration honestly until shared persistence exists.

### Stage 2 — Friends, challenges and rivalries

Design additions when Stage 2 is implemented:

- Private friend leaderboard.
- Head-to-head record and recent rivalry results.
- Challenge and rematch entry points.
- Identical-set asynchronous or simultaneous challenges under the same timing and scoring rules.
- Optional comparable matchmaking only after enough valid results exist.

Do not use Elo/Glicko for the solo Stage 1 leaderboard. Specify any rating only with the head-to-head competition design and comparable results.

### Stage 3 — Audience competition

Keep audience rankings separate from player rankings:

- Predict-the-player score and prediction points.
- Solve-along accuracy and results.
- Do not combine prediction accuracy and points into a single unexplained measure.
- Do not let audience participants see the player's answer or the correct answer before the permitted reveal.
- Do not reveal the player's private reward balance.

### Stage 4 — Live events and broadcast

Design event-specific standings and a public-safe overlay:

- Event leaderboard and standings.
- Player/event progress and question number.
- Audience ranking, clearly separated from player results.
- Host view for operational event status.
- Public overlay with pseudonymous identity and safe event data only.

The overlay must not expose private rewards, conversion rates, private topic weaknesses or unrevealed answers.

### Stage 5 — Clubs, teams, leagues and seasons

Stage 5 is part of the product roadmap and must be represented in the experience design, but it is not part of the current match-screen correction implementation.

Design the following surfaces:

1. **Club home:** club identity, description, member count, current season and next event.
2. **Member list:** pseudonyms, member roles, invite status and clear leave/mute/report controls.
3. **Club leaderboard:** club members ranked by a declared metric; personal academic and game performance remain separate.
4. **Team challenge:** objective, eligible members, team composition, scoring rule, start/end and result.
5. **League table:** team/club standings, points, played matches, wins/draws/losses where applicable, and tie-break explanation.
6. **Season page:** start/end dates, eligible matches, current standings, past champions and season rules.
7. **Season result:** final standings, promotion/relegation where explicitly enabled, awards and carry-over summary.

Stage 5 rules:

- Clubs are private/invite-only by default.
- Team scoring must be explicit before an event starts. Never silently change whether a team is ranked by aggregate correct answers, individual contribution, or another rule.
- Use transparent, reproducible scoring. Do not reward activity volume or spam.
- Define season start/end, eligible matches, tie handling, inactivity, promotion/relegation and reset-versus-carry-over before a season opens.
- A missed day or absence must not decay a learner's previously earned academic progress.
- Do not expose an individual member's private weaknesses in a public club board.
- Do not create a composite academic-plus-bankroll score.

## 8. Feature roadmap and brainstorm traceability

The 82-item Feature Ideation Database is an opportunity inventory. Its own README states that it is deliberately unprioritised and that mechanism-level evidence does not prove a specific feature will work. Use the following classification:

| Feature / idea | Roadmap relationship | Treatment |
|---|---|---|
| Interleaved topic/method ordering (L02) | Already reflected in Stage 1 question ordering | Keep within existing 10-question match and selector constraints |
| Post-match answer review and actionable explanation | Stage 1 existing product requirement | Retain; improve presentation only |
| Personal best / improvement alongside rank (M07) | Potential companion to Stage 1/2 | Candidate only; do not add another ranked metric in this patch |
| Private friend ladder (C02) | Stage 2 | Design with friend challenges; later implementation |
| Identical-set duel and rematch (C04) | Stage 2 | Existing challenge direction; retain comparable conditions |
| Cooperative boss raid and rotating team roles (C03/C06) | Possible Stage 5 team formats | Candidate for Stage 5 exploration, not a new Stage 1 requirement |
| Multiple leaderboard win conditions (C07) | Possible later-stage progression | Do not multiply boards without a clear user need and distinct valid measures |
| Predict-the-player and solve-along (V01/V02) | Stage 3 | Keep separate audience modes and scores |
| Viewer question-of-the-day / replay with reasoning (V05/V08) | Possible Stage 3/4 follow-on | Candidate; not in current correction patch |
| Clear session stop state (E02) | Cross-stage experience principle | Include clear completion and exit; no endless feed/autoplay |
| Transparent reward rules (E03) | Stage 1 and all later stages | Explain chips, lock and settlement before play |
| No penalty for missed days (E04) | Stage 5 season design | Preserve progress; no absence decay |
| Private weakness detail (E06) | Post-match/profile experience | Keep detailed topic review private; no public weakness board |

Do not implement every feature in the table simply because it appears in the brainstorm. Any feature without a clear stage, owner, acceptance criteria and product-owner decision remains a candidate.

## 9. Brand, copy, motion and sound

- Keep the existing ALL IN ACADEMY identity, dark navy surfaces, championship red and electric blue accents.
- Use Barlow Condensed for competitive headings and Be Vietnam Pro for questions and body copy.
- Keep Vietnamese as the default interface language.
- Use the existing glossary. Prefer “chip”, “mức chip”, “thách đấu”, “đấu lại” and “bảng xếp hạng”.
- Do not use casino, cash, odds, payout or real-money language.
- Brand voice is confident, sharp and challenging, but must not shame or humiliate a young player.
- Treat the sample taunts in the working register as inspiration, not approved copy. Vietnamese copy requires native editorial review.
- Motion communicates a state transition: selection, lock, timer urgency, settlement and final result. Avoid decorative animation on every control.
- Sound remains optional and cannot be the sole signal for a state. Respect reduced-motion preferences.

## 10. Screen inventory and handoff outputs

The design handoff should contain these states/screens, using the same component and visual language:

| ID | Screen/state | Required content |
|---|---|---|
| XD-01 | Match / commitment selection | Compact header, HUD, persistent question, answer choices, chip selector, commitment timer, outcome preview and lock action |
| XD-02 | Match / committed | Locked amount, no edit controls, answer timer and answer choices |
| XD-03 | Match / answering | Persistent question, answer selection, answer timer and submit action |
| XD-04 | Match / zero balance | Clear zero-balance explanation, forced zero commitment and continue-to-answer path |
| XD-05 | Match / answer locked and settlement | Locked-answer feedback, neutral settlement, updated chips and progress |
| XD-06 | Match complete and review | Academic result, game result, question-by-question review and next action |
| XD-07 | Stage 1 leaderboard | Separate academic and game boards; cohort scope and explicit current-player row |
| XD-08 | Stage 2 rivalry | Friend challenge, same-set rules, head-to-head history and rematch |
| XD-09 | Stage 3 audience | Prediction and solve-along modes with separate rankings |
| XD-10 | Stage 4 live event | Host view, event standings and public-safe overlay |
| XD-11 | Stage 5 clubs/seasons | Club home, members, team challenge, league table and season result |

For each delivered screen, provide: annotated layout, component hierarchy, state/interaction table, EN/VI strings, empty/loading/error states where relevant, and acceptance criteria.

## 11. Design verification and validation SOP

**Purpose:** Confirm both that the interface is built to this specification (verification) and that it solves the observed player problem (validation).

### Inputs
- Exact application build and commit/version.
- These design specifications and the product/brand baselines.
- iPhone Safari captures at 360px and 390px CSS widths, both toolbar states.
- English and Vietnamese strings.

### Steps
1. Confirm the tested build/commit and device/browser conditions.
2. Reproduce the six observed screen states and map each to the real match state.
3. Compare layout, labels, timer and available/selected/locked chip amounts with this specification.
4. Verify all five match states: commitment selection, commitment locked, answering, answer locked, settlement.
5. Check the zero-bankroll path and commitment-timeout path separately.
6. Check Vietnamese and English for wrapping, missing glyphs, clipped diacritics and inconsistent terminology.
7. Check horizontal overflow, safe-area insets, Safari toolbar changes, touch target size and content clipping.
8. Independently inspect the Stage 1 leaderboard against hand-calculated fixtures; confirm no blended academic/bankroll score.
9. Review Stage 2–5 screens only when those stages are built; do not block Stage 1 acceptance on later-stage functionality.
10. Record each defect with ID, severity, steps, expected, actual, screenshot/build evidence, owner and retest result.

### Verification gate — built right
- Correct phase-specific controls and timers.
- Correct available/selected/locked chip distinction.
- No edits after commitment or answer lock.
- No clipping or horizontal overflow at the target widths.
- Clear bilingual labels and mathematical notation.
- Leaderboard rows and ties match the specified calculation and fixture.

### Validation gate — right experience
- Player can identify the active question and next action without explanation.
- Player can state the available balance, selected commitment and consequence before locking.
- Player can tell when the answer timer begins.
- Player understands that the academic board and chip board measure different things.
- The question remains readable while making the commitment decision.
- A separate reviewer, not the builder, performs the review and records the outcome.

**Acceptance rule:** A design or implementation task passes only when both gates pass. A document-only PR does not prove that the deployed application has been corrected.

## 12. Open points that must not be guessed

1. Map the supplied screenshots to actual runtime states; the captures alone do not identify the code path.
2. Confirm whether the deployed interface has shared, server-backed leaderboard data or only local browser data.
3. Confirm the app's current source repository/workspace and exact deployed build before a coding worker starts.
4. Confirm final Vietnamese microcopy with a native reviewer.
5. Specify Stage 5 scoring and season rules before Stage 5 implementation; this document provides the screen requirements, not an invented points formula.

## 13. Handoff status

This is a design-only specification. It preserves Product Spec v0.2.4 and Brand System v0.1. It is ready for product-owner review and for a coding agent to estimate the mobile correction work once the actual application source is supplied.

No app code, deployed environment, question data or leaderboard persistence was changed by this document.
