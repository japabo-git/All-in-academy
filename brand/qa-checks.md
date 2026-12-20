# Brand system QA checks

**Validation date:** 20 December 2026  
**Scope:** Design-token package and written usage guide, not a built application.

## Checks completed

- `all-in-academy.tokens.json` parses as valid JSON.
- Token objects use explicit `$type` and `$value` fields.
- Token groups separate primitive palette values from semantic UI roles.
- CSS custom properties include the semantic palette, typography, spacing, radii, touch-target size and motion values.
- Contrast calculations were performed for the combinations listed in `brand-guide.md`.
- Google Fonts source metadata confirms Vietnamese subsets for Barlow Condensed and Be Vietnam Pro.
- Guide includes Vietnamese-first UI terminology, small-screen rules, status cues beyond colour, and reduced-motion guidance.

## Known limitations / work still required

- The moodboard is an AI-generated concept image, not an approved vector logo. Final logo geometry, clear space and minimum sizes must be set after a proper vector master is created.
- This package does not include font files; the CSS uses Google Fonts. For production, decide whether to self-host fonts or load them from Google Fonts and test on the target devices.
- The token file has not been run through a third-party DTCG validator or design-tool import pipeline. It is structured for the 2025.10 format but still needs integration validation in the chosen toolchain.
- Contrast checks apply only to the explicit flat colour pairs listed. Glows, gradients, opacity, image backgrounds and component states need separate checks in the rendered product.
- Native Vietnamese editorial review and testing with actual Grade 8 students remain required.
- No trademark, domain or app-store name clearance has been performed.

## Acceptance gate for implementation

Do not approve the visual implementation until the coding agent has rendered the question, chip-selection and leaderboard screens at 360px width; tested real Vietnamese text with diacritics; checked focus states and touch targets; and verified that no chip or prediction UI implies cash value.
