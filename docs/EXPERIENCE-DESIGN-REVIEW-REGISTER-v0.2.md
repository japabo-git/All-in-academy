# ALL IN ACADEMY — Experience Design Review Register

**Document ID:** AIA-XD-REGISTER-001  
**Version:** 0.2  
**Status:** Working design record; correction specification submitted for review  
**Repository:** japabo-git/All-in-academy  
**Product baseline:** docs/PRODUCT-SPEC.md v0.2.4  
**Brand baseline:** brand/brand-guide.md v0.1  
**Linked handoff:** docs/EXPERIENCE-DESIGN-SPEC-v0.2.md

## 1. Purpose

Preserve product-owner decisions, observed test evidence, proposed corrections and later-stage feature design without allowing brainstorming ideas to become implementation requirements by accident.

This register is the decision history. The Experience Design Specification is the implementation-facing design handoff.

## 2. Decision status

- **AGREED** — explicitly approved direction or an existing requirement in the product specification.
- **PROPOSED** — expert design recommendation awaiting product-owner acceptance.
- **OPEN** — needs evidence or a specific decision.
- **DEFERRED** — belongs to a later product stage or release.
- **REJECTED** — considered and ruled out; do not reintroduce without a reasoned change.

A proposal must never be silently relabelled as agreed.

## 3. Preserved product decisions

### D-001 — Holistic experience review
**Status: AGREED**

Review the actual experience, not only the visual skin: responsive layout, hierarchy, gameplay states, commitment comprehension, messaging, personality, motion/sound, learning value and the existing feature roadmap.

### D-002 — Preserve product concept and roadmap
**Status: AGREED**

Keep ALL IN ACADEMY as a competitive knowledge game. Preserve the five-stage roadmap:

1. Competitive match core and Stage 1 leaderboards.
2. Friend challenges, rematches and rivalries.
3. Audience prediction and independent solve-along.
4. Live events and broadcast overlay.
5. Clubs, teams, leagues and seasons.

Do not create a parallel product or implement all stages in one release.

### D-003 — Brand voice
**Status: AGREED**

Confident, sharp, challenging and poker-table-inspired, without insulting, humiliating or shaming a young player. Earlier sample lines were considered too cheesy and remain inspiration only. Final Vietnamese copy requires native editorial review.

### D-004 — Personality and narrative remain subordinate
**Status: AGREED**

A commentator/personality layer, recurring reactions and player archetypes may support the competition. They must not displace mobile usability, gameplay clarity or create a sprawling story system.

### D-005 — Learning within competition
**Status: AGREED**

Consider retrieval, spacing, interleaving, diagnostic feedback and social learning throughout the product. Do not treat time-in-app, streaks, points or rewards as learning outcomes.

### D-006 — Preserve game rules
**Status: AGREED**

The design review must preserve Product Spec v0.2.4 unless a rule change is separately proposed and approved:

- 10-question standard match.
- 12-chip starting bankroll.
- Full question visible during commitment and answering.
- 8-second commitment window; timeout records 0-chip/no-wager and proceeds to answering.
- 30 / 45 / 60-second answer times by difficulty.
- Whole-chip commitment from 1 to available balance; all-in option.
- Separate academic result and final bankroll.
- Detailed answer feedback after the match, not during it.

### D-007 — Micro-spec and handoff process
**Status: AGREED**

Capture requirements as versioned micro-specs, preserve decision history and consolidate when coherent. The implementation handoff requires product-owner review. Independent verification and validation must be done by someone other than the builder.

## 4. Current correction-round findings

### D-008 — Use the post-test screenshots as design evidence
**Status: AGREED**

The six supplied iPhone Safari captures IMG_3181–IMG_3186 are part of this review. They show:

- The large brand header and tagline consume significant mobile height.
- The wordmark and language pill wrap inconsistently.
- The question and answer option cards create a tall vertical stack.
- The commitment panel sits separately below the question.
- The action/phase display is inconsistent across captures: “Start answering”, a zero-chip commitment during an answer timer, and a separate commitment selector with a countdown.
- iPhone Safari toolbar changes materially affect the usable viewport.

These are observed interface symptoms. They do not establish the underlying code cause or prove which runtime state was active.

### D-009 — Mobile match composition is the first design priority
**Status: PROPOSED**

Use a compact in-match header, concise HUD, dominant question, tighter answer options and a clearly integrated commitment panel. Reduce redundant card padding and vertical gaps before reducing question legibility or tap-target size.

Test both 360px and 390px CSS widths with Safari chrome expanded and collapsed.

### D-010 — Visible controls must match the match state machine
**Status: PROPOSED**

Map every screenshot and component to QUESTION_REVEALED, WAGER_SELECTION, WAGER_LOCKED, ANSWERING, ANSWER_LOCKED, QUESTION_SETTLED or MATCH_COMPLETED. Do not display “Start answering” while a valid commitment is still required. Distinguish available, selected and locked chip amounts.

No UI-only shortcut may bypass the existing product rules.

### D-011 — Consistent commitment language
**Status: PROPOSED**

Use “chip/chips” consistently rather than mixing “token” and “chip”. Vietnamese labels should distinguish:

- CHIP HIỆN CÓ — available balance.
- CHIP ĐANG CHỌN — current selection.
- CHIP ĐÃ CAM KẾT — locked amount.

Retain whole-chip controls, half-balance shortcut and ALL IN only with deterministic bounds and clear consequences. The half-balance shortcut is a UI preset, not a scoring rule.

### D-012 — Leaderboard progression across five stages
**Status: AGREED AS ROADMAP; SCREEN DETAILS PROPOSED**

Stage 1 has two separate boards: academic result and game/bankroll result. Stages 2–5 add the already-defined friend, audience, event and club/season contexts. Do not create a composite academic-plus-bankroll score.

Stage 5 must be designed as clubs, teams, leagues and seasons, but it is not part of the current match-screen correction implementation.

### D-013 — Feature inventory is not an approved backlog
**Status: AGREED**

The 82-item Feature Ideation Database v0.1 is deliberately unprioritised. Evidence confidence relates to the underlying mechanism, not proof that the exact feature works. Use the inventory to trace ideas to existing stages; do not silently promote every idea into scope.

## 5. Micro-spec register

| ID | Micro-spec | Status | Current direction |
|---|---|---|---|
| MS-01 | Mobile layout and responsive composition | PROPOSED | Compact header; question-first hierarchy; 360/390px and Safari viewport checks |
| MS-02 | Match HUD and gameplay state architecture | PROPOSED | Map controls to actual state machine; clear active phase and timer |
| MS-03 | Commitment / chip decision | PROPOSED | Available vs selected vs locked balance; outcome preview; irreversible lock |
| MS-04 | Academy voice and messaging | OPEN | Sharp, concise bilingual copy; native Vietnamese review |
| MS-05 | Personality and narrative | DEFERRED | Light commentator/character layer only after core gameplay clarity |
| MS-06 | Motion and sound | OPEN | State-driven cues; optional sound; reduced-motion support |
| MS-07 | Learning-through-engagement | AGREED PRINCIPLE | Use only mechanisms supported by the existing match/feature roadmap |
| MS-08 | Feature ecosystem and leaderboard stages | PROPOSED | Stage 1–5 experience map; later stages stay gated |
| MS-09 | Post-match learning review | AGREED BASELINE; PRESENTATION REVIEW | Preserve existing v0.2.4 content requirements; no AI tutor subsystem |
| MS-10 | Experience QA protocol | PROPOSED | Independent verification and validation; mobile, bilingual and state tests |

## 6. Feature traceability

| Idea / feature | Current disposition |
|---|---|
| Interleaved topic ordering (L02) | Already reflected in Product Spec v0.2.4; preserve selector constraints |
| Personal best (M07) | Candidate companion to rankings; not another ranked score in this patch |
| Private friend ladder (C02) | Stage 2 design; invite-only and pseudonymous |
| Identical-set duel (C04) | Stage 2 design; identical questions and rules |
| Cooperative boss raid / rotating roles (C03/C06) | Stage 5 candidates; score rules and participation balance need separate design |
| Multiple leaderboard win conditions (C07) | Candidate only; avoid proliferating metrics |
| Predict-the-player / solve-along (V01/V02) | Stage 3; separate modes and scoreboards |
| Viewer question/replay (V05/V08) | Stage 3/4 candidates, not current patch |
| Clear session stop (E02) | Cross-stage principle |
| Transparent reward rules (E03) | Cross-stage principle |
| No absence penalty (E04) | Stage 5 season design principle |
| Private weakness detail (E06) | Private learning review/profile only; never public weakness ranking |

## 7. Open questions and evidence gaps

1. The screenshots do not identify the exact underlying application state or code path. Builder must map each capture to the actual runtime state machine.
2. The current application source was not present in the GitHub repository during this review. Obtain the correct source repository/workspace and deployed build ID before implementation.
3. Confirm whether the current live leaderboard is backed by shared server persistence or local browser storage.
4. Vietnamese copy needs native editorial review in context.
5. Stage 5 team/league scoring, tie-breaking, promotion and season carry-over remain to be specified before Stage 5 is implemented.

## 8. Handoff and acceptance

The correction specification is located at docs/EXPERIENCE-DESIGN-SPEC-v0.2.md.

This version is a design handoff, not an implementation acceptance. The builder must not mark the deployed experience corrected based on this document alone.

A separate reviewer must:
- Verify implementation against the state, layout and leaderboard contracts.
- Validate that a player understands the active question, available balance, selected commitment, consequences and next action.
- Check the app at the target mobile widths in both languages and Safari toolbar states.
- Record defects and retests with evidence.
- Keep Stage 2–5 implementation out of Stage 1 acceptance.

## 9. Change log

- **v0.1:** Initial decision capture and working micro-spec index from the December 2026 experience-design review.
- **v0.2:** Added the post-test screenshot findings, mobile correction direction, phase/commitment clarity, five-stage leaderboard design map, feature-inventory traceability and design QA handoff.
