# Agent access

This repository is the only workspace for ALL IN ACADEMY. Do not clone a second copy and do not add another remote.

- Clone: https://github.com/japabo-git/All-in-academy.git
- Branch: `main`
- Checkout on the shared computer: `~/all-in-academy`

## Read these before writing product code

1. `docs/PROJECT-STATUS.md` — current verified state, decisions, blockers, and backlog.
2. `docs/PRODUCT-SPEC.md` — product and implementation specification v0.2.2 (baseline).
3. `docs/COMPETITION-READINESS-PLAN.md` — competition rules, proposed product decisions, Vietnam legal/safeguarding gates, delivery pipeline, and event SOP.
4. `docs/QA-ACCEPTANCE-SPEC.md` — Stage 1 test contract; must be independently approved before implementation.
5. `brand/brand-guide.md`
6. `brand/tokens.css`
7. `brand/all-in-academy.tokens.json`
8. `brand/qa-checks.md`
9. `brand/reference-board.webp`
10. `inspiration/concept-board.jpg`

The unpacked brand system v0.1 is in `brand/`. The original zip is `brand/ALL-IN-Academy-Brand-System-v0.1.zip`.

## Stage 1 only

Implement only the 10-question Grade 8 mathematics match, checked/versioned question bank, player results, and same-paper event leaderboard. No audience mode, live overlay, clubs, DMs, or multi-format tournament engine until Stage 1 is independently accepted.

Follow the Competition Readiness Plan and QA Acceptance Specification. In particular:

- Ranked results must use one authoritative server and shared durable persistence.
- Stage 1 leaderboards compare only the same locked pack/version/rules. Do not publish a global Elo/Glicko rating across incomparable solo matches.
- Do not add speed bonuses to academic ranking.
- Keep card/chip/wager and chip-to-streaming-time mechanics out of the public Vietnam pilot pending legal classification and safeguarding approval.
- No real child identity or personal data in public UI, fixtures, screenshots, logs, or commits.

The coding agent must not be the sole QA approver. Produce test evidence and hand over to an independent reviewer.

## Public repository safeguards

Do not commit secrets, a real child's name, school, class, parent contact, precise location, timetable, private reward details, or API keys. The repository is public.
