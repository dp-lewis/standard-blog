# Design

> **Adopting this:** like `VISION.md`, this is a worked example you should make your own — the personality, typography roles, colour, and avoid-list below are the reference implementation's choices. Keep the *structure* (a role table, mobile-first, an explicit avoid-list, contrast targets that the a11y gate can check); swap the specifics. The `headerAccent` enum in `src/content.config.ts`, the `design-auditor` rubric, and `docs/TECHNICAL.md` all key off this doc, so keep the section headings.

The visual direction for the site. This doc captures intent, not implementation. CSS, specific measurements, and font choices belong in the code; this doc explains what the code should feel like and why.

## Personality

The site should feel like its author: direct, a bit dry, confident without being flashy. Polished but not precious. Professional without the corporate gloss.

What it isn't: a portfolio trying to impress, a personal brand machine, a tech blog with gradient hero sections. It's a small, carefully authored publication.

The tone in the writing is unsentimental and self-aware. The design should match — lean and classic, not warm and decorative. It should look right in ten years.

## Typography

Typography is the primary design tool. The writing is the product; the type makes the writing worth reading.

- **Headlines are the centrepiece.** Large, tight, confident. The scale should feel editorial — closer to a magazine than a blog. The current post title treatment (large serif, near-1.0 line height, negative tracking) is in the right direction.
- **Serif for display, sans for everything else.** The typeface roles are fixed and authoritative. Any CSS change that assigns a different typeface to a role must update this table first — the doc is the source of truth, not the implementation.

  | Role | Typeface | CSS |
  |---|---|---|
  | Post title | Serif (Playfair Display) | `.post__title` |
  | Lead paragraph | Serif (Playfair Display) | `.post__content > p:first-of-type` |
  | Post body copy | Sans (Inter) | `.post__content` (all paragraphs except lead) |
  | Post summary | Sans (Inter) | `.post__summary` |
  | In-post headings (h2–h4) | Sans (Inter) | `.post__content h2, h3, h4` |
  | Navigation, labels, metadata, captions | Sans (Inter) | `.site-nav`, `.heading-label`, `.post__meta`, `figcaption` |
  | Code | Monospace | `pre`, `code` |

  "Post body copy" means the prose paragraphs inside `.post__content` (excluding the lead). "Body" alone refers to the `<body>` element and its inherited font size — don't conflate the two.
- **Drop cap on the opening paragraph.** A quiet editorial signal that this is a considered piece. Simple CSS `::first-letter`; test on mobile before shipping.
- **Heading label variant (`.heading-label`).** Small, uppercase, tracked, muted — for section and subsection markers where a heading is structurally correct but should read as a label rather than a headline. Applied to `h2` and `h3` alike; the semantic level is preserved, the visual weight is reduced.
- **Restraint everywhere else.** One body size, clear heading hierarchy, no decorative weight-switching.

Webfonts: Inter (sans) and Playfair Display (serif) are self-hosted as variable WOFF2 files in `public/fonts/`. Both are loaded via `src/styles/fonts.css` with `font-display: swap`. No remote font requests; the CSP enforces `font-src 'self'`.

## Whitespace

Whitespace is confidence. The site should breathe.

- The content column is deliberately narrow — around 60ch (`--width-prose`). Don't fight it with sidebars or competing elements.
- Vertical rhythm is generous. Sections have room to be distinct.
- The homepage does not need to fill the screen. A short, well-spaced list of posts is better than a cramped grid.

## Colour

Minimal palette. Near-black on white; one link colour; one surface grey for secondary elements. Dark mode via `prefers-color-scheme`.

- Colour is structural, not decorative. It marks links, borders and surfaces — and, in one controlled place, the header band of a post (below). It is never ambient highlighting or mood applied paragraph by paragraph.
- The link colour should feel natural, not like a call-to-action. Underline rather than colour alone for accessibility.
- Surfaces (code blocks, metadata) are a light step off white — distinct, not loud.
- **Optional post header accents.** A post may carry one accent from a small, curated, named set (currently `slate`, `sand`, `moss`), set via the `headerAccent` frontmatter field. The accent fills the header band — title, summary, meta, tags — full-bleed to the viewport edges, with its own paired text and muted colours so the band reads as a deliberate editorial flag, not a tinted box; the site nav directly above it takes the same colour, so the whole top of the page reads as one coloured zone. It is opt-in per post; most posts have none. Rules: solid colour only (no gradients — see *What to avoid*); each accent must clear AA contrast for the summary and meta and aim for AAA on the title, in *both* light and dark mode, before it joins the set; the set stays small (past ~4 it's a theme picker, which this isn't); the colour stays in the band and the nav — it never reaches the article body. New accents are added as `--accent-<name>-*` tokens in `src/styles/tokens.css`, shown on `/design`, and gated by the `headerAccent` enum in `src/content.config.ts`. Rationale and tradeoffs: `docs/DECISIONS.md` (2026-05-12).
- **Dark mode parity.** Dark mode is not a fallback or afterthought. Every component, every page, every interactive state should look as considered in dark mode as in light: contrast meets the same AAA target for body text, surface relationships are preserved (a "light step off the background" reads as a step in either mode), and link colour remains natural rather than glowing. If a component has only been tested in light mode, it isn't done.

## Photography

Cover images are editorial features, not decorations.

- One image per post, chosen with care. Not stock; something that earns its place.
- Large, at the top of the post, before the body. It sets the tone before the words do.
- No image thumbnails on the post list — at least initially. The writing should stand without them.
- No image carousels, lightboxes, or galleries. One image, well placed.

## Mobile-first

Design for the smallest screen first. Larger screens are progressive enhancement, not the baseline.

- Start with the 320px viewport. If it works there, it works everywhere.
- Every layout decision is made for mobile first, then relaxed or enhanced with `min-width` media queries.
- Touch targets, font sizes, line lengths, and spacing are all sized for a phone held in one hand.
- The reading experience on a phone should feel as considered as on a desktop — not an afterthought.

## What to avoid

- Gradients, drop shadows, glassmorphism — anything that dates in two years.
- Sidebar content, related posts widgets, view counts, reaction buttons, social share buttons.
- Animations beyond the subtlest transitions. This is a reading experience, not a UI demo.
- Layout tricks that break without CSS. Core structure should be legible in plain HTML.
- Trying to look like a product or a brand. This is a personal site.

## Open decisions

- **Drop cap.** Implementation is trivial. Whether it fits the tone — leaning yes, but test on mobile first.
- **Homepage layout.** Currently a bare post list. Needs a decision: simple list with generous spacing, or a featured-post treatment for the latest piece?
