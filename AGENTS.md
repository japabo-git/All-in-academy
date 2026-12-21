# Agent access

This repository is the only workspace for ALL IN ACADEMY. Do not clone a second copy and do not add another remote.

- Clone: https://github.com/japabo-git/All-in-academy.git
- Branch: `main`
- Checkout on the shared computer: `~/all-in-academy`

## Read these before writing product code

1. `docs/PRODUCT-SPEC.md` — product and implementation specification v0.2.4; authoritative game rules and stage boundaries
2. `docs/EXPERIENCE-DESIGN-SPEC-v0.2.md` — mobile correction design, match states, leaderboard progression and screen requirements
3. `docs/EXPERIENCE-DESIGN-REVIEW-REGISTER-v0.2.md` — decision status, screenshot findings, feature traceability and open points
4. `docs/IMPLEMENTATION-AUDIT-2026-12-21.md` — specification audit findings and runtime-audit limitations; not runtime QA
5. `brand/brand-guide.md`
6. `brand/tokens.css`
7. `brand/all-in-academy.tokens.json`
8. `brand/qa-checks.md`
9. `brand/reference-board.webp`
10. `inspiration/concept-board.jpg`

The unpacked brand system v0.1 is in `brand/`. The original zip is `brand/ALL-IN-Academy-Brand-System-v0.1.zip`. The concept board is `inspiration/concept-board.jpg`.

## Stage boundaries

Stage 1 is the first playable milestone: a fair 10-question Grade 8 mathematics match, validated question bank, player statistics and separate academic/game leaderboards.

Do not implement audience mode, live overlay, clubs, teams, leagues or seasons as part of Stage 1. Later-stage design requirements are recorded in the experience-design spec; they do not waive the stage gates in the product spec.

The experience-design documents are specification-only. They do not prove that the deployed app has been corrected or that runtime acceptance has passed. The actual application source and build identifier must be confirmed before implementation or runtime QA.

Do not change game rules, introduce a composite academic/bankroll score, or promote an unprioritised brainstorm idea into scope without an explicit product-owner decision.

Do not commit secrets, a real child's name, a school, a parent contact, reward balance, or API keys. This remote is public.
