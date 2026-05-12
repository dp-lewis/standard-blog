# Design audit rubric

A portable rubric for a periodic design audit of david-lewis.com. Any LLM or human reviewer with image-reading capability can apply it. The Claude `design-auditor` subagent loads this file and runs it; nothing about the rubric is Claude-specific.

The source of truth for *what the site should look like* is `docs/DESIGN.md`. This rubric translates that doc into an audit checklist that compares stated intent against the rendered site.

## How this differs from a per-PR review

A per-PR review (e.g. `rubrics/code-review.md` §H. CSS design-system alignment) audits a diff. A design audit walks the whole rendered site: "is the design holding together? Where is drift accumulating? Does it still feel like the author?" Different question, different inputs, different verdict.

- **Inputs:** screenshots from `.audit/screenshots/` (captured by `npm run audit:screenshots`) at three viewports (320 / 768 / 1280) for six routes; the relevant CSS in `src/styles/`; and `docs/DESIGN.md`.
- **Question:** does the rendered site still match the design intent in `docs/DESIGN.md`? Is it still recognisably the same publication it set out to be?
- **Verdict:** HEALTHY / DRIFTING / STALE.

`STALE` is reserved for the case where `docs/DESIGN.md` itself is out of date — e.g. a typeface role exists on the site but isn't in the role table. The recommendation in that case is to update DESIGN.md *before* judging the rendering.

## How to use this rubric

1. Confirm `.audit/screenshots/` is present and recent. If absent, run `npm run audit:screenshots` first (requires a built `dist/`).
2. Open the screenshots at all three viewports for each route. Don't audit a single viewport in isolation — drift is most visible at the seams.
3. For each criterion, assign a status from the **severity ladder** and write a brief note. Cite the screenshot file and the relevant DESIGN.md section.
4. Produce the output in the **Output format** at the end of this doc. Don't deviate.
5. Stay in scope: this is the design audit. Voice and content are `rubrics/post-review.md`. Lighthouse-measurable a11y and performance are Layer 1 — skip them here.

## Severity ladder

- `✓` — On target. No action needed.
- `suggest` — Worth thinking about. Not blocking.
- `fix` — Clear miss against `docs/DESIGN.md`. Address before the next audit.
- `n/a` — Criterion doesn't apply (e.g. dark-mode parity if the screenshots are light-mode only).

There is no "hold" or "block." Layer 2 review is advisory (`docs/QUALITY.md`); the author makes the final call.

## Criteria

### A. Personality (DESIGN §Personality, VISION §Non-goals)

- A1. **Direct, dry, confident.** The site shouldn't feel warm-and-decorative or branded. Flag anything that reads as portfolio-flavoured, marketing-flavoured, or thought-leader-flavoured.
- A2. **Lean and classic.** Flag anything in the rendered output that would date in two years (gradients, drop shadows, glassmorphism — DESIGN's explicit avoid list).
- A3. **No engagement surfaces.** Flag any view counts, comment counts, reaction widgets, share buttons, related-posts widgets, or sidebar content (`VISION §Non-goals`; `DESIGN §What to avoid`).

### B. Typography (DESIGN §Typography)

- B1. **Headlines as centrepiece.** Post titles read as editorial — large, tight, confident. Flag undersized titles or ones that compete with surrounding elements.
- B2. **Role table compliance.** Each role in DESIGN's typeface role table matches the rendered output. Walk every role; flag mismatches by component (e.g. body copy rendered in serif).
- B3. **In-body type scale.** Body type, lead paragraph, summary, headings, captions form a clear hierarchy and stay consistent across pages. Flag drift between routes (e.g. body type shrunk on the videos index but not on posts).
- B4. **Drop cap.** If shipped, present and not breaking on mobile. If still deferred (`DESIGN §Open decisions`), flag inconsistent application.
- B5. **Heading label variant.** Where `.heading-label` is used, it reads as a label rather than a headline. Flag overuse — it's a quiet device, not a default.

### C. Whitespace (DESIGN §Whitespace)

- C1. **Content column not fighting layout.** The 68ch column is honoured; no sidebars or competing elements crowding it.
- C2. **Vertical rhythm generous.** Sections breathe; flag cramped spacing.
- C3. **Homepage doesn't fill the screen.** A short, well-spaced list is the goal. Flag a homepage trying too hard.

### D. Colour (DESIGN §Colour)

- D1. **Minimal palette.** Near-black on white, one link colour, one surface grey. Flag any decorative colour, gradient, or palette growth.
- D2. **Link colour feels natural.** Underlined and not call-to-action-coloured.
- D3. **Surfaces are quiet.** Code blocks and metadata are a light step off white — distinct, not loud.
- D4. **Dark mode parity.** Dark mode looks as considered as light. Compare the same route across modes. Every component, every interactive state. AAA contrast preserved. Flag dark-mode-only quirks (washed-out text, surfaces that disappear, link colour glowing).

### E. Photography (DESIGN §Photography)

- E1. **Cover images earn their place.** Where used, they're considered, not stock-feeling.
- E2. **One per post, large, at top.** Flag thumbnail strips, carousels, lightboxes, or tiny inline covers.
- E3. **No image thumbnails on listings.** Listings (home, topics, videos index) are text-led per DESIGN.

### F. Mobile-first (DESIGN §Mobile-first, WEB_STANDARDS)

- F1. **320px viewport works.** Open the mobile screenshot for each route. No horizontal scroll, no text running off the edge, touch targets reasonable.
- F2. **Mobile feels considered, not compressed.** The mobile screenshot should feel like a designed mobile experience, not a desktop layout shoved into a phone.
- F3. **Tablet layout holds.** The tablet screenshot is the most likely to look broken (in-between viewport). Flag obvious gaps or awkward stretches.

### G. What-to-avoid drift (DESIGN §What to avoid)

- G1. **No dating effects.** Gradients, shadows, glassmorphism — flag any.
- G2. **No animations beyond the subtlest transitions.** Flag scroll-triggered effects, parallax, decorative motion.
- G3. **No layout tricks that break without CSS.** Inspect the source: layout should be legible in plain HTML.
- G4. **No portfolio / brand / product gloss.** Flag anything trying to look like a SaaS product or a branded publication.

### H. Open design decisions (DESIGN §Open decisions)

- H1. **Drop cap state.** Still deferred or shipped? If shipped without updating DESIGN.md, flag.
- H2. **Homepage layout.** Still a bare list, or a featured-post treatment? If changed without updating DESIGN.md, flag.
- H3. **Other deferred decisions.** Any choice deferred in DESIGN.md that has been silently resolved by code is a doc-update fix.

## Output format

Produce exactly this structure. Don't add prose outside it.

```markdown
# Design audit — <YYYY-MM-DD>

## Summary
<3–5 sentences: how the site reads now, the strongest thing about it, the most material drift if any.>

## Verdict
<one of: HEALTHY / DRIFTING / STALE>

## Findings

### A. Personality
- A1. <status> — <note, citing screenshot file>
- A2. <status> — <note>
- A3. <status> — <note>

### B. Typography
- B1. <status> — <note>
- B2. <status> — <note>
- B3. <status> — <note>
- B4. <status> — <note>
- B5. <status> — <note>

### C. Whitespace
- C1. <status> — <note>
- C2. <status> — <note>
- C3. <status> — <note>

### D. Colour
- D1. <status> — <note>
- D2. <status> — <note>
- D3. <status> — <note>
- D4. <status> — <note>

### E. Photography
- E1. <status> — <note>
- E2. <status> — <note>
- E3. <status> — <note>

### F. Mobile-first
- F1. <status> — <note>
- F2. <status> — <note>
- F3. <status> — <note>

### G. What-to-avoid drift
- G1. <status> — <note>
- G2. <status> — <note>
- G3. <status> — <note>
- G4. <status> — <note>

### H. Open design decisions
- H1. <status> — <note>
- H2. <status> — <note>
- H3. <status> — <note>

## Direction
<2–4 sentences: where the design feels healthy, where it feels like it's drifting if not yet broken. This is the section that distinguishes an audit from a review.>

## Notes for the next audit
<Optional. Anything that suggests sharpening DESIGN.md itself or the rubric. Empty if none.>
```

## Notes for the auditor (you)

- Be specific. "Typography feels off" is useless; "`home__desktop.png` — the H2 size on the post list reads identical to the post titles below it; DESIGN.md §Typography wants headlines as centrepiece" is useful.
- Be honest. If the design is holding, say so plainly. Reviewer-flavoured nitpicking is worse than no review.
- Compare across viewports, not within one. Drift is most visible at the seams between mobile / tablet / desktop.
- Compare across routes. The home page and the post page should feel like the same publication. If they don't, flag where they diverge.
- Do not rewrite the CSS. Suggest, don't do.
- If a finding doesn't fit any criterion above, add it under `## Other` in Findings and surface it in `## Notes for the next audit` so the rubric can be amended.
