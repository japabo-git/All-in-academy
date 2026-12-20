# ALL IN ACADEMY — Brand System Pack

This is the implementation handoff pack for the current brand direction.

## Files

- `brand-guide.md` — brand foundations, naming hierarchy, visual rules, Vietnamese UI glossary, components, accessibility and coding-agent handoff.
- `all-in-academy.tokens.json` — structured tokens using the Design Tokens Community Group 2025.10 JSON format, with semantic aliases pointing to primitives.
- `tokens.css` — CSS custom properties and base implementation helpers.
- `reference-board.webp` — the supplied moodboard, retained as a visual reference only.
- `qa-checks.md` — validation performed and limitations.

## Quick start

1. Load `tokens.css` once at the application root.
2. Use semantic CSS variables in components.
3. Keep Vietnamese as the default interface language.
4. Use Barlow Condensed for display and Be Vietnam Pro for UI/body text; make sure Vietnamese subsets load.
5. Follow `brand-guide.md` for usage and acceptance criteria.

## Source of truth

Edit `all-in-academy.tokens.json` first when changing the system. Update `tokens.css` and `brand-guide.md` in the same change. Do not create one-off brand colours or spacing values inside components without documenting the reason.
