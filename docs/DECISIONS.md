# Decisions

A dated log of non-obvious decisions — things that might look wrong to a future reader, or that we might want to revisit. Each entry records what was decided, why, the tradeoff, the trigger condition for reconsideration, and a hard review-by date.

Each entry uses these fields:

- **Decision** — what was decided.
- **Why** — the rationale, in enough detail that the future reader can judge whether it still holds.
- **Tradeoff** — what was given up. Decisions without tradeoffs are usually under-examined.
- **Revisit when** — the trigger condition. Subjective; reads as prose.
- **Review by** — an ISO month (e.g. `2027-05`). The architecture audit flags any entry past this date as overdue. Pick the latest plausible point at which the decision still feels current — not a deadline, a smoke alarm.

For domain-specific open decisions (performance targets, tooling choices, etc.), see the open-decisions sections at the bottom of each standards doc.

---

## 2026-05-12 — Optional full-bleed colour band on post headers

**Decision:** A post may set `headerAccent` in its frontmatter to one of a small curated set (`slate`, `sand`, `moss`). When set, the post header — title, summary, meta block, tags — renders on a solid colour band that runs full-bleed to the viewport edges while its text stays aligned to the article column. Each accent is defined in `src/styles/tokens.css` as a primitive pair plus a `--accent-<name>-bg` semantic token, with a shared `--accent-fg`, carrying light- and dark-mode values; the header CSS consumes generic `--post-banner-*` custom properties that a `.post__header--accent-<name>` class wires up, and derives the muted/border tones from those via `color-mix`. The full bleed is done by turning the article shell into a CSS grid with `[full]`/`[content]` column tracks (no `100vw`, so no scrollbar-rounding artefacts) — posts and videos now use `mainClass="main--article"`; `/design` keeps the old `main--post` width container. The accent set is enforced by a `z.enum` in `src/content.config.ts` (Layer 1 — an unknown value fails the build) and shown on `/design`. The site nav adopts the accent colour too: a `:has()` rule on `<body>` maps the accent class (deep inside `<main>`) onto `--page-accent-*` custom properties the `.site-nav` rules consume, so the chrome above the band reads as continuous with it. Posts only for now; videos are structurally unchanged (they share the new grid shell but never carry a banner).

**Why:** Long-form posts here are visually uniform — a wall of the same header treatment. A small, curated accent gives the occasional post a distinct editorial identity (a series, a themed piece) without a per-post free-for-all. `docs/DESIGN.md` previously forbade background colour outright; it's been amended to carve out exactly this — one controlled surface, a named set, contrast-verified in both modes — rather than a general licence for colour. Doing the bleed with grid tracks rather than the common `margin-inline: calc(50% - 50vw)` trick keeps the band's inner content pixel-aligned with the rest of the article on every platform, scrollbar or not.

**Tradeoff:** Every accent is now a standing obligation: it must keep clearing AA contrast (summary, meta) and aiming for AAA (title) in light *and* dark mode, or it gets pulled. The article shell is a grid container now, not a plain max-width box — a structural change to the most-used template. `.post__hero`'s bleed got more involved along the way: edge to edge on mobile, half a gutter from `768px`, a matching top inset when it hugs a band, dropped again past `80rem` — a handful of interlocking `--post-*` custom properties to keep straight. The nav tinting leans on `:has()` (a parent selector reaching into page content) — fine in current browsers, and it degrades to the default nav rather than failing, but it's the unusual bit. `/design` and the article templates no longer share a `mainClass`, so a future width change to both has to be made in two places (acceptable — `/design` is a kitchen sink, not a real page). The Lighthouse a11y gate only crawls one post, so an accent's contrast (and the tinted nav) is only continuously checked while that crawled post carries an accent — it currently does.

**Revisit when:** The set wants to grow past ~4 accents (at which point it's a theming feature and needs rethinking, not another token block); or a post wants a colour outside the set (resist — add it to the set with contrast checks, or don't); or the grid shell causes a layout regression on a viewport we didn't test; or videos end up wanting the same treatment.

**Review by:** 2027-05.

---

## 2026-05-11 — Open Graph link previews

**Decision:** Every page emits a full Open Graph + Twitter card (`og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:locale`, `og:image` + `og:image:alt`, `twitter:card: summary_large_image`). The preview image is the post cover or video thumbnail, resized to 1200px wide by `astro:assets`; pages without one fall back to a static site card at `public/og-default.png` (1200×630), generated from an SVG by `scripts/build-og-default.ts` (`npm run build:og`). A Layer 1 gate, `scripts/check-meta.ts`, fails the build if any page in `dist/` is missing one of those tags or ships a relative `og:url`/`og:image`.

**Why:** A reader reported that posts shared to Slack unfurled with no image and an inconsistent intro. The cause: `BaseLayout.astro` emitted `og:title`/`og:description`/`og:type`/`og:url` but never `og:image` — so platforms fell back to a degraded card. `docs/WEB_STANDARDS.md` already required `og:image` on every page; the scaffold just didn't deliver it, and nothing caught the gap. Adding the tags fixes the symptom; the `check:meta` gate stops it regressing (same pattern as `check:origins` / `check:headers` / `check:csp`). The default card is raster, not SVG, because Slack/Twitter/Facebook/LinkedIn don't render SVG previews; it's committed as a source artefact (like `public/favicon.ico`) rather than built in CI, because it changes ~never and the build only needs to *consume* it.

**Tradeoff:** `sharp` is now an explicit `devDependency` (it was already in the tree as Astro's image backend) so the OG-card generator can rasterise the SVG — one more declared dep, used only by `npm run build:og`. The generated PNG depends on whatever serif font the generating machine has installed; acceptable for a card that's rarely seen and trivially regenerated. Post covers are re-encoded to JPEG at 1200px for the preview, adding a handful of build-time image transforms. Twitter title/description aren't emitted explicitly — they fall back to the OG tags, which is Twitter's documented behaviour.

**Revisit when:** A reason emerges to want per-post generated cards (title text rendered onto an image, à la many blogs) — that's a bigger piece (a font-embedding renderer or an `@vercel/og`-style dependency) and would replace the static fallback. Or if a platform starts requiring tags we don't emit.

**Review by:** 2027-05.

---

## 2026-05-09 — YouTube embeds via privacy-enhanced facade

**Decision:** YouTube videos are embedded using a facade pattern with `youtube-nocookie.com`. The page renders a self-hosted thumbnail and a play button; the `<iframe>` is only injected when the user explicitly clicks play.

**Why:** The "no third-party origins loading on render" rule exists to protect reader privacy and keep page load clean. The facade satisfies the spirit of that rule: no request leaves the domain until the user actively opts in. `youtube-nocookie.com` doesn't set cookies before interaction.

**Tradeoff:** Requires a small amount of JavaScript for the click handler. `frame-src https://www.youtube-nocookie.com` has been added to the CSP, and `www.youtube-nocookie.com` is allowlisted in `scripts/check-origins.ts` (the URL appears in bundled JS, not static HTML). Videos without a self-hosted thumbnail fall back to a styled placeholder.

**Revisit when:** A self-hosted or privacy-respecting alternative (e.g. Mux, Bunny.net) becomes worth the cost. Or if YouTube removes the nocookie domain.

**Review by:** 2027-05.

---

## 2026-05-10 — Tag pages include both posts and videos

**Decision:** `/tags/<tag>/` shows all content carrying that tag — posts and videos together, date-sorted — rather than filtering posts only.

**Why:** Tags are the one cross-collection navigation surface on the site. A reader filtering by e.g. `agile` should see the talks on that topic alongside the written posts. Separating them would require either two listings per tag page or two separate tag namespaces, both of which add complexity without reader benefit.

**Tradeoff:** The "Video" badge on each item in the listing carries the load of distinguishing types. If the collections diverge significantly in volume, a reader might want to filter by type within a tag — but that's a future problem.

**Revisit when:** The video collection grows large enough that mixed listings become unwieldy, or a reader need for type-filtering becomes clear.

**Review by:** 2027-05.

---

## 2026-05-09 — Cross-post canonical: Medium over blog

**Decision:** For posts published on Medium before this blog launched, set `canonical` in the post frontmatter to the Medium URL rather than the blog URL.

**Why:** The blog has no domain authority at launch. The Medium post already has whatever SEO value it has accumulated. Pointing canonical at Medium avoids diluting that, and avoids Google treating the blog version as a duplicate.

**Tradeoff:** The blog does not accrue SEO value for this content until we flip the canonical. Any inbound links to the blog version will not consolidate with the Medium version.

**Revisit when:** The blog is established — roughly 6–12 months of consistent publishing, or whenever Medium's handling of canonical becomes a friction point.

**Review by:** 2027-05.
