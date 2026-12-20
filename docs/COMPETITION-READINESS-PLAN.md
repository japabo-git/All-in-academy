# Competition-readiness plan

**Project:** ALL IN ACADEMY  
**Plan version:** 1.0  
**Reviewed:** 21 December 2026  
**Product baseline:** `docs/PRODUCT-SPEC.md` v0.2.2  
**Status:** Proposed product decisions and coding-agent plan; not evidence of a built or deployed application.

## 1. Executive decision

Advance ALL IN ACADEMY as a **Vietnamese-first, skill-led mathematics competition**, not as a collection of quiz mini-games.

The next milestone is a **closed, invite-only Grade 8 mathematics pilot** with a reliable match engine, independently checked questions, defensible event rankings, and safe pseudonymous participation. Do not expand into audience prediction, clubs, seasons, streaming overlays, or a multi-format tournament engine until this milestone passes independent QA.

Five decisions govern the work:

1. **Keep Stage 1 narrow.** Build only the 10-question match, governed question bank, player results, and event/pack leaderboard.
2. **Use a shared server as the authority from the first ranked pilot.** Browser storage may cache presentation state; it must not own ranked answers, deadlines, results, or leaderboard records.
3. **Rank like with like.** Stage 1 standings compare participants who completed the same locked paper version under the same rules. Do not publish a global skill rating across different question sets. Defer Glicko/Elo until there are genuine comparable head-to-head outcomes or a validated performance model.
4. **Remove casino-coded mechanics from the public Vietnam pilot pending legal classification.** The current card/chip/wager concept and chip-to-streaming-time conversion are not cleared for release. The preferred replacement is a non-redeemable confidence selection recorded for calibration, not a stake that changes an academic score.
5. **Make legal, privacy, and safeguarding clearance a release gate.** A product used by minors in Vietnam cannot be treated as competition-ready solely because the software tests pass.

This plan supplements Product Spec v0.2.2. It does not silently rewrite that baseline. Approve the proposed changes, then consolidate them into a versioned v0.2.3 specification before coding.

## 2. Repository audit — verified state

At the review date, the default branch contains:

- Product specification v0.2.2.
- Brand guide, CSS tokens, token JSON, and brand QA checklist.
- Concept/reference images and agent instructions.
- No application source, database schema/migrations, question-bank data, automated test suite, CI workflow, or deployment configuration.

The product specification says an independent QA acceptance specification must exist before implementation, but one was not present in the repository at audit time. The brand QA checklist covers the token package and written guide only; it is not product or game-engine QA.

Documentation drift: `PRODUCT-SPEC.md` is v0.2.2, while `AGENTS.md` and `README.md` still said v0.2.1. This planning branch corrects those references.

**Consequence:** the repository is a product/brand handoff workspace, not a playable application. No software behaviour has been verified.

## 3. Competitive model research

Reviewed product documentation on 21 December 2026. These are feature-pattern comparisons, not claims that one platform produces better learning outcomes.

| Approach and reference | What it does well | What ALL IN ACADEMY should borrow | What not to copy |
|---|---|---|---|
| Live host-led quiz — [Kahoot!](https://kahoot.com/schools/how-it-works/) | Synchronous group energy, shared-screen hosting, student devices, self-paced assignments, and reports. | Host flow, visible event progress, post-round reports. | Do not let speed bonuses or shared-screen constraints decide mathematical mastery. |
| Flexible assessment/practice — [Wayground, formerly Quizizz](https://help.wayground.com/support/solutions/articles/158000403991-what-is-wayground-) | Live and homework modes, varied resources, differentiated practice, and performance reports. | Question-bank governance and topic-level diagnostics. | Do not become a general worksheet/AI-content platform. |
| Game-mode library — [Blooket](https://help.blooket.com/hc/en-us/articles/21408591795351-Blooket-Game-Mode-Previews) | Many live, solo, and homework modes make the same question set reusable. | Keep the content pack independent from the game shell. | Do not multiply modes before the core competitive loop is fair. |
| Configurable game mechanics — [Gimkit](https://help.gimkit.com/en/article/game-options-explained-16312ua/) | Hosts can tune goals and the balance between answering questions and gameplay. | Keep host configuration limited, explicit, and testable. | Do not allow economy/progression mechanics to dominate the learning objective. |
| Rated ladder and arena — [Chess.com ratings](https://support.chess.com/en/articles/8566476-how-do-ratings-work-on-chess-com) and [Arena tournaments](https://support.chess.com/en/articles/8562889-what-are-arena-tournaments) | Rating confidence, opponent strength, persistent progression, and repeat competition. | Separate provisional skill estimates from established ratings; make rivalries and event standings persistent. | Do not apply Glicko/Elo to unrelated solo quiz scores without a defensible comparable outcome model. |
| Standardised mathematics contest — [AMC8 Vietnam](https://www.amcvietnam.edu.vn/8) | Clear candidate cohort, fixed paper, transparent marking, declared time, broad mathematical coverage, and a formal event lifecycle. | A published blueprint, fixed paper version, clear rules, no hidden scoring, and an independently reviewed answer key. | Do not copy protected exam questions or imply affiliation. Use original/licensed content. |
| **Non-obvious: fixed-paper asynchronous qualifier** | A cohort completes one common paper during a defined window; no continuous live pairing is needed. | Use this for a low-cost pilot when participants cannot be online simultaneously. | Keep answers/explanations hidden until the window closes; disclose that it is less resistant to collusion than a supervised simultaneous final. |

**Selected synthesis:** combine the fairness of a standardised contest, the event presentation of a live quiz, the repeat motivation of a rated ladder, and the diagnostic reporting of an assessment product. The differentiator is trustworthy competition built around a carefully validated Vietnamese curriculum pack—not the number of game modes.

### What the current references establish

- Kahoot documents both live-hosted and self-paced quiz use, plus reporting: [Kahoot! for schools](https://kahoot.com/schools/how-it-works/).
- Wayground identifies itself as the successor to Quizizz and documents live sessions, homework, differentiated resources, and reporting: [What is Wayground?](https://help.wayground.com/support/solutions/articles/158000403991-what-is-wayground-).
- Blooket documents more than 25 modes across live, solo, and homework use: [Game Mode Previews](https://help.blooket.com/hc/en-us/articles/21408591795351-Blooket-Game-Mode-Previews).
- Chess.com describes Glicko rating changes as dependent on opponent rating and confidence in both ratings: [How ratings work](https://support.chess.com/en/articles/8566476-how-do-ratings-work-on-chess-com).
- AMC8 Vietnam describes a 25-question, 40-minute Grade 4–8 contest, with one point per correct answer and zero for wrong/blank answers: [AMC8 Vietnam](https://www.amcvietnam.edu.vn/8).

## 4. Competition format v1

### 4.1 Modes

- **Practice:** unlimited or configured practice, feedback available, never affects official standings.
- **Ranked event round:** one locked event paper, one attempt per participant, fixed start/end window, no hints or external help, no feedback until the round closes.
- **Final:** supervised or simultaneous round using a separate locked paper. Only introduce this after the qualifier workflow is proven.

The first pilot can use the existing 10-question match length. A longer 25-question championship format may be evaluated later; it is not required to prove Stage 1.

### 4.2 Scoring and standings

For the public ranked pilot:

- Award one academic point for each correct answer and zero for an incorrect, blank, or timed-out answer.
- Do not award speed bonuses. The clock is an eligibility/deadline control, not a proxy for mathematical ability.
- Rank only participants using the same pack ID, immutable pack version, rules version, and event configuration.
- Equal scores receive equal rank. If the event requires a sole winner, use a separate, pre-announced tiebreak round with equivalent questions—not hidden time-based scoring.
- Report accuracy and topic breakdown separately from any confidence/calibration metric.
- Never combine academic score with bankroll, wager size, or risk appetite.

A common fixed paper makes a Stage 1 event board defensible. It does **not** justify a permanent global rating across different papers. Keep any global competitive rating provisional/hidden until a validated comparison model exists. When Stage 2 introduces true head-to-head outcomes, evaluate a versioned Glicko-2 implementation.

### 4.3 Strategic layer without wagering

The product can preserve strategic judgement without a virtual betting economy:

- Before answering, optionally record a confidence level (for example: unsure / likely / certain).
- Lock the confidence selection before answer submission.
- Use it only for post-match calibration feedback and a separately labelled strategy statistic.
- It must not create, transfer, redeem, or deduct currency; alter academic score; or convert into screen time, streaming time, gifts, or other real-world benefits.

The current chip/bankroll model may be kept as a private research experiment, but it must be disabled in the public Vietnam competition until legal review clears the full mechanic and presentation.

## 5. Vietnam legal, privacy, and safeguarding gate

This is a **risk flag requiring qualified local advice**, not a legal classification.

The official GamePortal summary of Decree 147/2024/ND-CP describes G1–G4 online-game categories, different licensing/certification paths, account and playtime controls for minors, and content restrictions that include casino simulation, card-image games, and gambling. It states that players under 16 must have accounts registered by a parent/legal guardian and that players under 18 are subject to stated per-game and daily playtime limits. See [GamePortal — Decree 147 online-game guidance](https://game.gov.vn/tin-tuc/current-regulations-on-online-video-games-government-decree-1472024nd-cp-on-the-management-provision-and-use-of-internet-services-and-cyber-information-decree-147-38n3).

The current brand direction includes an Ace-style card, chips, and all-in wagering language. The product spec also links player chips to additional streaming time. If the product is within Decree 147's scope, those choices require careful review and may be incompatible with the stated content restrictions. Do not assume that educational purpose automatically exempts the product.

Vietnam's Personal Data Protection Law 91/2025/QH15 took effect on 1 January 2026. Article 24's child-data provisions include a requirement for both the child (age seven or older) and legal representative to consent to processing for publication/disclosure of information about the child's private life or personal secrets. Confirm applicable obligations with local counsel and the full Vietnamese text. Sources: [official Government legal-record entry](https://chinhphu.vn/?classid=1&docid=214590&pageid=27160) and [English translation excerpt](https://english.luatvietnam.vn/dan-su/law-on-personal-data-protection-law-no-91-2025-qh15-405135-d1.html).

**Required pre-release actions:**

1. Obtain a Vietnamese legal opinion on whether the product is an online game under Decree 147 and, if so, its category and required licences/certificates/release notices.
2. Review the card/chip/wager visual and gameplay system, the ALL IN naming, virtual points, and streaming-time conversion with that adviser. Do not ship the current design to public users pending the decision.
3. Produce a child-data map, lawful basis/consent flow, guardian controls, privacy notice, retention/deletion policy, incident process, and processor/vendor inventory.
4. Confirm the age-classification, account registration, playtime, and content requirements that apply to the chosen service category.
5. Default to pseudonyms, private/invite-only events, minimal data, no DMs, no public school/class/location/timetable/contact details, and no public reward balance.
6. Keep the product independent of any third-party streaming account. Do not use a minor's public broadcast as the growth loop.

**No-go:** public launch or paid/monetised event promotion before the legal classification and child-safeguarding review are signed off.

## 6. Product and architecture decisions required before code

| ID | Decision | Proposed default | Gate |
|---|---|---|---|
| D-01 | Ranked scoring | Common-paper accuracy; no speed bonus; equal scores tie. | Product owner approves competition rules. |
| D-02 | Rating | No public global Elo/Glicko in Stage 1. Add Glicko-2 only when a comparable head-to-head model exists. | Independent reviewer approves rating contract. |
| D-03 | Persistence | One server application plus one shared transactional database. No local-only source of truth for ranked play. | Architecture review demonstrates multi-user authority and recovery. |
| D-04 | Chip/wager model | Disabled in public Vietnam pilot pending legal review; confidence calibration is the proposed replacement. | Local legal opinion and product decision. |
| D-05 | Player reward | Remove chip-to-streaming-time conversion from official competition. Any family reward is separate, private, guardian-controlled, and outside the ranked system. | Product owner and safeguarding review. |
| D-06 | Question curriculum | Do not assume textbook series. Obtain the actual Grade 8 series and term coverage before authoring the official pack. | Curriculum map approved by a qualified reviewer. |
| D-07 | Tournament mode | Fixed-paper qualifier first; supervised/simultaneous final later. | Pilot results justify final format. |
| D-08 | Audience game | Defer. If later enabled, use a separate non-staked knowledge/prediction score and separate leaderboard. | Stages 1–2 independently accepted. |

### Minimum technical shape

- One PWA-capable application, one authoritative server, one shared transactional datastore.
- Server owns match state, question versions, deadlines, answers, scoring, and event standings.
- Immutable question and event-pack versions; append-only match/audit events.
- Injected clock and seeded question selection; pure scoring functions.
- Idempotency keys and transactional result writes.
- Server-side rehydration after refresh/reconnect.
- Start with ordinary polling; do not add realtime infrastructure until reconnect and consistency tests pass.
- Client-side state is presentation only. Never trust the browser for answers, deadlines, scoring, or rank.

This is a monolith-first design. No microservices are justified for the pilot.

## 7. Deterministic delivery pipeline

| Step | Input contract | Required output | Gate / owner |
|---|---|---|---|
| 0. Legal/safeguarding review | Product flows, player age range, reward model, data map, deployment territory | Written classification and child-safety decision | **No-go** until approved by qualified local adviser and product owner |
| 1. Rules freeze | Competition format, scoring, timing, tie rules, ranked/practice split | Versioned rules contract | Owner approval; QA reviewer checks ambiguity |
| 2. QA specification | Rules contract, product spec, data and security requirements | Test IDs, fixtures, independent oracle, pass/fail criteria | Independent reviewer approves before implementation |
| 3. Question-pack build | Approved curriculum map, item schema, rights/source register | Versioned pack with solutions and independent reviews | Every ranked item passes every content check |
| 4. Engine implementation | Approved rules and QA contract | Pure selection/scoring/state functions plus server integration | Deterministic test suite passes |
| 5. Competition UI | Brand tokens, Vietnamese copy, user journeys | Mobile-first playable PWA | 360px, accessibility, language, and locked-state checks pass |
| 6. Independent verification | Build, test evidence, event logs, question pack | Defect report and signed verification | No open blocker/critical/high defects |
| 7. User validation | Safe test cohort, consent, pilot script | Usability, fairness, trust, and return-intent findings | Product owner decides iterate / proceed |
| 8. Closed competition pilot | Approved event pack, rules, host/moderator runbook | Auditable standings and incident record | All event, data, and safeguarding gates pass |

Every step must produce a named artifact. A screen being present is not completion.

## 8. Competition operations SOP

**Before the event**

1. Confirm legal/safeguarding release gate, event eligibility, guardian consent, and pseudonymous participant list.
2. Freeze the rules version, event window, pack ID/version, question order, answer key, scoring, and tie policy.
3. Confirm every ranked question has an independent mathematical and language review, source provenance, and rights status.
4. Run the full test fixture suite and an end-to-end rehearsal on representative mobile devices and network conditions.
5. Assign a host, moderator, technical operator, content reviewer, and independent QA reviewer. One person may hold multiple operational roles, but the builder must not independently approve their own work.
6. Prepare a pause/cancel procedure, incident log, reconnect instructions, and a fallback if the authoritative service becomes unavailable.

**During the event**

1. Admit only the approved pseudonymous participants.
2. Start the event using the frozen pack and server clock.
3. Do not reveal answers, explanations, or audience predictions before the round closes.
4. Pause on a suspected content error, privacy leak, or server-integrity incident. Do not silently edit a live question.
5. Record moderator actions as audit events. If an event is invalidated, retain its audit record and mark the standings invalid.

**After the event**

1. Recompute standings independently from the event log.
2. Reconcile the published board with the oracle output before publication.
3. Publish only approved pseudonyms and permitted performance data.
4. Collect participant/guardian feedback without publicising private responses.
5. Record incidents, defects, item-quality findings, and the next corrective actions.

## 9. Pilot scorecard

Hard release criteria:

- 100% of required deterministic tests pass.
- Zero duplicate settlement, duplicate result, or rating writes under retry tests.
- Zero ranked question duplicates within a match.
- 100% of ranked items have a documented source/right status and independent content review.
- 100% of event standings can be recomputed from the append-only event log.
- Zero unauthorised personal-data or answer-key disclosures in security tests.
- Zero open blocker, critical, or high-severity QA defects.
- Legal/safeguarding sign-off is recorded.

Learning hypotheses to measure in the pilot (not established facts): match completion, perceived fairness, question clarity, willingness to play again, and whether the competition makes students want to improve at mathematics. Set numerical thresholds only after the first moderated pilot baseline.

## 10. Backlog and ownership

**P0 — before implementation**

- Approve this plan and the proposed product decisions.
- Obtain Vietnam game-service and child-data legal classification.
- Resolve chip/card/wager and streaming-time reward treatment.
- Approve Stage 1 rules and leaderboard comparability.
- Approve the independent QA acceptance specification.
- Confirm the Grade 8 textbook series and semester coverage.

**P1 — Stage 1 build (coding agent)**

- Shared server/database contract.
- Versioned question-bank import and review workflow.
- Deterministic 10-question match engine.
- Server-authoritative timer, submit, scoring, idempotency, and recovery.
- Same-paper event standings and audit/replay.
- Vietnamese mobile-first player and host views.
- Automated tests and CI.

**P2 — after Stage 1 acceptance**

- Head-to-head challenges and a justified rating algorithm.
- Formal final/tournament format and host controls.
- Audience mode, only after a separate legal/safeguarding review.
- Clubs, seasons, overlays, and advanced analytics.

**Current handoff status:** planning artifacts are being prepared on a review branch. No coding or deployment is authorised by this plan. The next coding-agent handoff occurs only after the P0 gates and independent QA-spec review are complete.
