# Project status — ALL IN ACADEMY

**Last reviewed:** 21 December 2026  
**Repository:** japabo-git/All-in-academy  
**Default branch:** `main`  
**Product baseline:** `docs/PRODUCT-SPEC.md` v0.2.2  
**Current phase:** Pre-build product definition and independent QA preparation.  
**Review branch:** `planning/competition-readiness-v1`  
**Draft PR:** https://github.com/japabo-git/All-in-academy/pull/1 (open, not merged; documentation-only).

## Verified facts

- The repository is a public specification/brand workspace.
- It contains a product specification, brand guide, CSS and JSON tokens, brand QA checks, concept/reference images, README, and AGENTS.md.
- It contains no application source, database migrations, question-bank records, automated product tests, CI workflow, or deployment configuration at this review.
- The product spec requires an independent QA acceptance specification before implementation; it was absent at the start of this review.
- The product spec is v0.2.2. README.md and AGENTS.md had stale v0.2.1 references.
- The product is intended for a Vietnamese Grade 8 mathematics cohort and includes requirements affecting minors.
- Decree 147 classification and the applicable child-data requirements have not been legally determined for this product.

## Decisions proposed in the competition-readiness plan

1. Keep the next build to Stage 1 only.
2. Use one authoritative server and shared transactional persistence for ranked results.
3. Rank only participants completing the same locked pack/version/rules; defer global Glicko/Elo until a valid comparison model exists.
4. Do not use speed bonuses for academic ranking.
5. Disable card/chip/wager and chip-to-streaming-time mechanics in the public Vietnam pilot pending local legal review; evaluate confidence calibration as a non-redeemable alternative.
6. Treat legal classification, minor safeguarding, guardian consent, and privacy controls as release gates.
7. Do not build audience prediction, clubs, overlays, or complex tournament formats before Stage 1 acceptance.

These are proposals for owner approval, not evidence that the product specification has already been amended or that legal advice has been obtained.

## Current artifacts

The competition-readiness changes are submitted as draft PR #1. `main` has not been changed. The PR is intentionally unmerged pending product-owner decisions, independent QA-spec review, and legal/safeguarding clearance.

- Product baseline: `docs/PRODUCT-SPEC.md`
- Brand baseline: `brand/brand-guide.md`
- Brand package QA: `brand/qa-checks.md`
- Competition plan: `docs/COMPETITION-READINESS-PLAN.md`
- Stage 1 test contract: `docs/QA-ACCEPTANCE-SPEC.md`

## P0 backlog

| ID | Item | Owner | Exit evidence |
|---|---|---|---|
| P0-01 | Approve the competition format, scoring, tie rules, and proposed rating boundary | Product owner | Versioned rules decision |
| P0-02 | Obtain Vietnamese legal classification under Decree 147 and confirm child-data obligations | Qualified local adviser | Written legal/release decision |
| P0-03 | Resolve card/chip/wager presentation and player reward conversion | Product owner + adviser | Approved public-pilot rule |
| P0-04 | Confirm textbook series and Grade 8 semester/topic map | Product owner + curriculum reviewer | Approved curriculum blueprint |
| P0-05 | Independently review and approve the Stage 1 QA acceptance specification | Independent QA reviewer | Signed QA-spec approval |
| P0-06 | Decide shared backend/database approach consistent with server authority | Product owner + coding agent | Architecture decision record |

## P1 backlog — after P0

- Build the versioned question bank and two-person review workflow.
- Implement deterministic question selection, match state machine, scoring, deadlines, idempotency, and audit replay.
- Build server-backed PWA play and event standings.
- Add CI and repeatable test evidence.
- Run independent verification and a moderated pilot.

## P2 backlog — only after Stage 1 acceptance

- Head-to-head challenges and defensible rating model.
- Formal final and tournament operations.
- Audience participation, clubs, seasons, and overlays after separate product, legal, and safety reviews.

## Working constraints

- The GitHub repository remains the single source of truth.
- Do not create a second clone/remote workspace.
- Do not commit real child names, schools, parent contacts, private reward notes, secrets, or API keys.
- Coding agents implement only after the P0 gates; they do not approve their own work.
