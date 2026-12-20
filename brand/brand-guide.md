# ALL IN ACADEMY — Brand & Design System

**Version:** 0.1 · Working system for prototype implementation  
**Product language:** Vietnamese first  
**Brand name:** ALL IN ACADEMY  
**Competition series:** ĐẠI CHIẾN HỌC KỲ  
**Status:** Design direction and implementation baseline; not a final trademark or finished logo package.

---

## 1. Brand in one sentence

**ALL IN ACADEMY is a Vietnamese-first competitive learning game where students demonstrate knowledge, make strategic decisions, challenge friends and climb the rankings.**

The identity combines the authority of an esports championship with the focus and clarity of a modern learning product. Its card-and-chip language represents commitment, calculated risk and strategic choice—not cash gambling.

### Brand architecture

| Layer | Approved working name | Usage |
|---|---|---|
| Master brand | **ALL IN ACADEMY** | App, account, profile, persistent brand mark |
| Vietnamese competition series | **ĐẠI CHIẾN HỌC KỲ** | Main event and promotional identity |
| Event edition | **ĐẠI CHIẾN HỌC KỲ I** / **ĐẠI CHIẾN HỌC KỲ II** | Semester-specific event titles |
| Final event | **CHUNG KẾT** | Final round / championship |
| English descriptor | Semester Showdown | Optional international-facing supporting copy only; not the default Vietnamese UI title |

### Working brand line

**Đấu trí bằng kiến thức. Bứt phá bằng chiến thuật.**

Alternative campaign lines:
- Kiến thức vững vàng. Chiến thuật thông minh.
- Không chỉ biết — phải chứng minh.
- Thách đấu. Leo hạng. Chinh phục đỉnh cao.

The first line is the preferred default; treat it as working copy until tested with Vietnamese students.

## 2. Brand principles

1. **Competitive, not childish.** The product should feel like a real game with serious rankings and rivalries, not a worksheet wrapped in stickers.
2. **Strategic, not casino-like.** Cards and chips are controlled visual metaphors for decisions and virtual game points. No cash, odds, roulette, slot machines, casino tables or real-world betting language.
3. **Knowledge remains central.** Questions and answers must dominate the play surface. Branding must never make the task harder to read.
4. **Vietnamese first.** Vietnamese is the default language for navigation, instructions, questions, feedback, leaderboards, event announcements and accessibility labels. English is reserved for the master brand and familiar, deliberately selected gaming terms.
5. **Confident and fair.** The tone celebrates skill, improvement and sportsmanship. It does not shame beginners or glorify reckless risk-taking.
6. **Expandable.** Subject, grade and event are content labels—not part of the master logo—so the identity can extend beyond mathematics.

## 3. Visual direction

### The visual blend

Use the uploaded concept board as a mood reference for:
- Midnight stadium atmosphere and dark navy surfaces.
- Metallic silver wordmark treatment and angular A emblem.
- Championship red and electric blue lighting.
- A custom A-shaped card face and round ALL IN token/chip.
- Trophy, laurel, ranking, chess/strategy and rising-chart cues.
- Stylised student competitors and broadcast-ready event graphics.

Do not copy the AI-generated lettering as a final logo. It contains illustrative approximations and inconsistent small text. Commission or draw a clean vector identity from the direction below.

### Motif system

| Motif | Meaning | Use |
|---|---|---|
| Angular A / lightning cut | Decision, speed, identity | Core emblem, app icon, avatar marker |
| Single Ace-style A card | Confidence, taking a position | Hero artwork, event poster, selected mode |
| Circular ALL IN chip | Virtual points, commitment, strategy | Wager/point control and score summaries |
| Rising line / chart | Improvement and progress | Statistics, trend views, season summaries |
| Chess knight / target | Planning and skill | Strategic prompts and challenge graphics |
| Trophy / laurel | Achievement through performance | Event winners and championship moments |

**Use one or two motifs at a time.** Do not place playing cards, chip stacks, charts, chess pieces, trophy, laurel and lightning on every screen.

### Visual balance

For the actual app interface, use this approximate distribution:
- 70–80% dark neutral surfaces.
- 10–15% blue accents and interactive states.
- 5–10% red emphasis.
- 2–5% gold achievement accents.

Marketing posters and event broadcasts may be more cinematic. The live question screen must remain quieter and more legible.

## 4. Colour system

The primary colours preserve the reference board's palette:

| Token | Hex | Role |
|---|---|---|
| Midnight Navy | `#0B0F16` | Main canvas |
| Championship Red | `#E10600` | Primary action, decisive emphasis |
| Electric Blue | `#00B2FF` | Interaction, focus, active selection |
| Silver | `#E6E8ED` | Main bright neutral / metallic expression |
| Victory Gold | `#F5B700` | Champion, top rank, premium achievement |

Supporting colours are added for hierarchy, legibility and status communication. They do not replace the core palette.

### Semantic colour rules

- **Primary text:** `#F8FAFC` on dark surfaces.
- **Secondary text:** `#BCC5D1` on dark surfaces.
- **Primary button:** `#E10600` with white text.
- **Interactive/focus:** `#00B2FF` on dark surfaces.
- **Correct/success:** `#35D07F` with a check icon and text label.
- **Incorrect/error:** `#FF5B57` with an error icon and text label.
- **Achievement:** `#FFC247` or `#F5B700`, primarily with dark text.

**Important contrast correction:** `#E10600` as text on `#0B0F16` has only about 3.86:1 contrast and must not be used for normal-size text. Use `#FF5B57` for red text on dark surfaces. White text on a solid `#E10600` button is approximately 4.97:1. Contrast figures are calculated for the listed sRGB pairs; gradient overlays and opacity can change the result.

Never communicate correctness, failure, rank movement or selected state by colour alone. Pair colour with a label, icon, shape or position.

## 5. Typography

### Font pairing

**Display / competitive headings:** Barlow Condensed, weights 600–800.  
**Vietnamese UI / body / questions:** Be Vietnam Pro, weights 400–700.

Both font families have Vietnamese character subsets in the Google Fonts source metadata. Be Vietnam Pro is designed by Vietnamese type designers and is the preferred body face for Vietnamese copy. Keep the Vietnamese subset enabled; do not serve Latin-only font files.

Suggested CSS stack:

```css
--font-display: "Barlow Condensed", "Arial Narrow", sans-serif;
--font-body: "Be Vietnam Pro", system-ui, sans-serif;
```

### Type scale

| Token | Size | Weight | Usage |
|---|---:|---:|---|
| Display XL | 48px / 3rem | 800 | Event hero / championship title only |
| Display L | 40px / 2.5rem | 800 | Main feature headline |
| H1 | 32px / 2rem | 700 | Page title |
| H2 | 24px / 1.5rem | 700 | Section heading |
| H3 | 20px / 1.25rem | 700 | Card heading |
| Body L | 18px / 1.125rem | 400–500 | Question prompt / important description |
| Body M | 16px / 1rem | 400 | Default interface and question text |
| Body S | 14px / .875rem | 400–500 | Secondary UI |
| Caption | 12px / .75rem | 500–600 | Metadata only; never critical instructions |

Vietnamese tone marks need vertical room. Avoid overly tight line-height or clipping text boxes. Use 1.45–1.6 line-height for body copy and test real strings such as “ĐẠI CHIẾN HỌC KỲ”, “Thách đấu bạn bè” and “Bảng xếp hạng”.

Do not use condensed display type for maths questions, long explanations, forms or dense leaderboard data.

## 6. Layout, spacing and shape

- Base spacing unit: 4px.
- Use the spacing scale in `all-in-academy.tokens.json`; do not invent arbitrary padding values without a reason.
- Default mobile content gutter: 16px; larger screens: 24px or 32px.
- Default panel radius: 14px; large hero/event container: 18–24px.
- Buttons and chips may be pill-shaped where the control meaning supports it.
- Keep question panels and answer options visually calmer than the surrounding event shell.
- Prefer clear card hierarchy over many nested borders and neon outlines.

### Responsive guidance

Design mobile-first. The primary play surface must work on a 360px-wide viewport without horizontal scrolling. Keep question text, answer options, countdown and chip choice visible in a clear sequence. On wider layouts, use additional space for leaderboard and audience activity—not larger question text containers that become hard to scan.

## 7. Core UI patterns

### Question panel

- Subject and grade appear as compact metadata: e.g. `TOÁN · LỚP 8`.
- Question number and timer are visible but secondary to the question.
- The question uses Be Vietnam Pro at 16–18px or larger where practical.
- Answer choices are large, full-surface tap targets. Show a clear selected state before submission.
- Do not put decorative glow behind mathematical notation.

### Chip / strategic-risk control

Use a custom ALL IN circular token with a clear `A` emblem. The chip is a virtual game point, never currency.

Preferred Vietnamese labels:
- `CHIP HIỆN CÓ`
- `CHỌN MỨC CHIP`
- `NẾU ĐÚNG: +12 CHIP`
- `NẾU SAI: −12 CHIP`
- `ALL IN` (with helper text: `Dùng toàn bộ chip hiện có`)

Avoid using `ĐẶT CƯỢC`, dollar signs, cash imagery, odds, payout multipliers or language that suggests real-world gambling. Do not imply that chips can be bought, sold or withdrawn.

### Leaderboard

Use Vietnamese tab labels:
- `Tất cả`
- `Bạn bè`
- `Câu lạc bộ`
- `Sự kiện`

Highlight the current user with a clear row background and explicit `Bạn` marker. Use medal/placement icons for the top three, but do not depend on gold/silver/bronze colour alone. Show ranking movement with arrows and signed numeric change.

### Challenge and tournament

Preferred labels:
- `Thách đấu`
- `Chấp nhận thách đấu`
- `Đấu lại`
- `Giải đấu`
- `Vòng chung kết`
- `Mời bạn bè`

### Audience participation

Use `Dự đoán` and `Điểm dự đoán`. Predictions are a separate virtual-points game, not a financial wager. The audience must not see the player's answer before it is locked and revealed.

## 8. Iconography and illustration

### Icons

- Use a consistent outline icon family.
- Default icon size: 20px or 24px.
- Default stroke: 1.75–2px.
- Prefer simple silhouettes that remain legible at mobile scale.
- Do not mix emoji, filled cartoon icons and detailed 3D icons in the same interface.

### Illustration and photography

- Use diverse Vietnamese student characters in a stylised esports context.
- Characters should feel confident, focused and age-appropriate—not militarised, aggressive or sexualised.
- Do not use identifiable school uniforms, school crests, addresses or real student likenesses without appropriate permission.
- Keep character illustration in onboarding, event promotion and profile decoration; do not crowd the active question screen.

## 9. Motion, sound and feedback

Motion should communicate state, not decorate every interaction.

- Button press: 100–140ms.
- Selection / wager lock: 140–200ms.
- Panel transition: 180–240ms.
- Match result / champion moment: 300–500ms, used sparingly.
- Respect `prefers-reduced-motion` and provide non-animated state changes.
- Countdown must remain readable without animation or sound.
- Sound is optional, user-controlled and off by default in quiet environments.

Success, failure and locked states must be communicated through text and icons, not just colour or sound.

## 10. Brand voice and Vietnamese terminology

### Voice

- Confident, concise, competitive and respectful.
- Address performance, choices and improvement—not personal worth.
- Avoid insults, humiliation, “dumb”/“stupid” language and public shaming.
- Avoid exaggerated financial or casino language.

### UI glossary

| English concept | Preferred Vietnamese UI |
|---|---|
| Play | Chơi ngay |
| Match | Trận đấu |
| Challenge | Thách đấu |
| Rematch | Đấu lại |
| Leaderboard | Bảng xếp hạng |
| Tournament | Giải đấu |
| Season | Mùa giải |
| Friends | Bạn bè |
| Club | Câu lạc bộ |
| Score | Điểm |
| Chips | Chip |
| Current chips | Chip hiện có |
| Choose stake | Chọn mức chip |
| All-in | ALL IN — Dùng toàn bộ chip hiện có |
| Prediction | Dự đoán |
| Audience | Khán giả |
| Correct | Chính xác |
| Incorrect | Chưa chính xác |
| Time's up | Hết giờ |
| Rank movement | Thay đổi thứ hạng |

Have a native Vietnamese editor review all final UI copy. This guide is a language baseline, not a substitute for in-context user testing.

## 11. Accessibility and usability rules

Target WCAG 2.2 AA for the interface.

- Normal text contrast: at least 4.5:1.
- Large text contrast: at least 3:1.
- Provide visible keyboard focus.
- Do not use colour as the only means of conveying status.
- Support 200% text resizing without loss of content or function.
- Use mobile touch targets of at least 44×44 CSS px as the design target; larger for primary actions where space permits.
- Keep important instructions out of 12px caption text.
- Ensure timers have text alternatives and do not rely only on a shrinking ring.
- Check focus order and screen-reader labels for chip sliders, answer options and ranking tables.

Contrast pairs verified by calculation for this palette:

| Foreground | Background | Ratio | Use |
|---|---|---:|---|
| `#F8FAFC` | `#0B0F16` | 18.34:1 | Primary text on canvas |
| `#BCC5D1` | `#101827` | 10.19:1 | Secondary text on panel |
| `#00B2FF` | `#162235` | 6.70:1 | Interactive accent text/icon |
| `#FF5B57` | `#162235` | 5.24:1 | Error text/icon |
| `#35D07F` | `#162235` | 7.97:1 | Success text/icon |
| `#FFC247` | `#162235` | 9.94:1 | Achievement text/icon |
| `#FFFFFF` | `#E10600` | 4.97:1 | Primary button label |

Re-test contrast after opacity, gradients, image overlays or theme changes. The figures above do not prove the full product is WCAG-conformant.

## 12. Do / don't

| Do | Don't |
|---|---|
| Make the question the visual focus | Put heavy glow behind question text |
| Use one clear A-card or token motif | Fill every screen with casino references |
| Use Vietnamese labels by default | Leave English placeholder labels in a Vietnamese release |
| Use red as a button/accent and bright red for dark-surface text | Use `#E10600` as small text on navy |
| Use gold for champions and achievements | Make every chip, card and button gold |
| Make score/rank changes explicit | Communicate status by colour alone |
| Use a consistent icon family | Mix emoji and multiple illustration styles |
| Keep the game competitive but welcoming | Shame users for mistakes or low rankings |

## 13. Logo system — implementation brief

The current board suggests an angular A built from a metallic card-like form, a subtle lightning cut and a championship frame.

Required vector outputs before production:
1. Primary horizontal lockup: emblem + `ALL IN ACADEMY`.
2. Stacked lockup: emblem above wordmark.
3. Emblem-only app icon.
4. One-colour white and one-colour dark variants.
5. Competition lockup: master brand + `ĐẠI CHIẾN HỌC KỲ`.

Rules:
- Keep the master wordmark in English.
- Use the Vietnamese series name as the competition descriptor.
- Define clear space using at least the height of the A-emblem's inner counter (final measurement after vector master is drawn).
- Do not stretch, skew, bevel with arbitrary effects or recreate the wordmark using body fonts.
- Do not put the full event descriptor inside tiny app icons.

The precise logo geometry, trademark clearance and final font licensing must be checked before public release.

## 14. Handoff to the coding agent

Use these files as the initial source of truth:
- `all-in-academy.tokens.json`: structured design tokens in the Design Tokens Community Group JSON format.
- `tokens.css`: CSS custom properties for implementation.
- `brand-guide.md`: human-readable usage and content guide.
- `reference-board.webp`: original concept board for visual reference only.

Implementation requirements:
1. Import `tokens.css` centrally; do not hard-code alternate palette values in components.
2. Use semantic tokens in components (`--color-text-primary`, `--color-surface-panel`) rather than primitive values wherever possible.
3. Keep the interface Vietnamese-first and use the approved glossary.
4. Use Barlow Condensed for display and Be Vietnam Pro for UI/body; ensure Vietnamese font subsets are loaded.
5. Implement the contrast, touch-target, focus and reduced-motion requirements.
6. Build one reference screen for question + chip choice + leaderboard and have it independently reviewed before creating additional screens.
7. Record any token changes in the token file and update the guide in the same change.

### Acceptance gate

A design implementation is ready for wider rollout only when:
- Every UI string in the first flow is Vietnamese and has been reviewed by a native speaker.
- The question screen is legible at 360px viewport width.
- All text/background pairs meet the stated contrast target.
- Success, error, selected and locked states remain understandable without colour.
- Keyboard focus, touch target size and reduced-motion behaviour are checked.
- No public interface suggests real-money wagering or cash value for chips.
- The logo and typography render Vietnamese diacritics correctly.

## 15. References

- W3C Design Tokens Community Group, *Design Tokens Format Module 2025.10* (published 28 October 2025; Community Group specification, not a W3C Standard): https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/
- W3C, *Web Content Accessibility Guidelines (WCAG) 2.2*: https://www.w3.org/TR/WCAG22/
- Google Fonts repository metadata for Be Vietnam Pro (Vietnamese subset, OFL): https://github.com/google/fonts/tree/main/ofl/bevietnampro
- Google Fonts repository metadata for Barlow Condensed (Vietnamese subset): https://github.com/google/fonts/tree/main/ofl/barlowcondensed
