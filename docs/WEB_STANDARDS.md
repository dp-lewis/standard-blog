# Web standards

Targets the rendered site must meet. Companion to `QUALITY.md` (which explains how quality is enforced); this doc sets the bar.

All targets are intended as gates, not aspirations. If a change breaks one of them, either the change doesn't ship or the target is consciously revised here first.

## Performance

- **Lighthouse scores:** ≥ 95 in Performance, Accessibility, Best Practices, and SEO on every published page. Measured on a slow-4G throttled mobile profile, not desktop.
- **Core Web Vitals:**
  - LCP (Largest Contentful Paint) < 2.5s
  - INP (Interaction to Next Paint) < 200ms
  - CLS (Cumulative Layout Shift) < 0.1
- **Page weight budget:** ≤ 150 KB transferred (gzipped/brotli) for a typical post without images. Images excluded from the budget but must use modern formats (AVIF/WebP with JPEG fallback) and be responsive.
- **No render-blocking third-party requests.** None at all, ideally. The site is self-hosted end to end.
- **Fonts:** System fonts by default. If a webfont is introduced, self-host, subset, preload, and use `font-display: swap`.

## Accessibility

- **WCAG 2.2 AA is the baseline** for every published page.
- **AAA targets where they're cheap:**
  - Contrast ratio ≥ 7:1 for body text (AAA).
  - Text can be resized to 200% without loss of content or function.
  - No content flashes more than three times per second (automatic, trivially met on a blog).
- **Keyboard navigation works everywhere.** Every interactive element is reachable and usable with keyboard alone. Visible focus indicator on every focusable element.
- **Skip link** at the top of every page, visible on focus.
- **Semantic landmarks:** `<header>`, `<nav>`, `<main>`, `<footer>` used correctly; `<article>` for post bodies.
- **Images** have alt text (empty `alt=""` for purely decorative images).
- **`prefers-reduced-motion`** is respected. No animation runs when the user has requested reduced motion — including hover transitions heavier than opacity.
- **ARIA only when HTML semantics don't suffice.** Prefer a `<button>` over `role="button"`, always.

## Progressive enhancement

- **Core reading experience requires no JavaScript.** Post text, navigation, and feed all work with JS disabled. A reader with a broken JS runtime, a text browser, or a conservative security profile sees the same content.
- **JS enhancements must degrade gracefully.** Features that require JS (theme toggle, code-copy button, any future search) must simply not appear — or appear in their no-JS fallback form — when JS is unavailable. No "this site requires JS" warnings.
- **Example — theme toggle:** Without JS, the page uses `prefers-color-scheme` and no toggle is shown. With JS, the toggle is rendered and can override the system preference, persisted via `localStorage`.
- **Example — code-copy button:** Without JS, the code block is selectable and copyable manually, no button shown. With JS, a copy button appears.

## Browser and device support

- **Evergreen browsers:** Last 2 major versions of Chrome, Firefox, Safari, and Edge.
- **Mobile Safari in particular** — not an afterthought. Test real Mobile Safari on every meaningful layout change, because emulators lie about quirks.
- **Minimum viewport:** 320px wide. The site must be usable, not merely visible, on a small phone in portrait.
- **No IE support.** Not a goal; explicitly out of scope.

## SEO hygiene

Clean metadata because it's good hygiene, not because we're chasing rank.

- **Semantic HTML**, as in the Accessibility section. Good HTML is most of SEO.
- **`<title>` and `<meta name="description">`** on every page. Title ≤ 60 chars, description ≤ 160 chars. Pages that don't set a description fall back to a site-wide one.
- **OpenGraph + Twitter card** on every page for link previews — `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:locale`, `og:image` (with `og:image:alt`), and `twitter:card: summary_large_image`. The preview image is the post's cover or the video's thumbnail; pages without one fall back to a site card (`public/og-default.png`, 1200×630). Social platforms don't render SVG previews, so the image is always raster (PNG/JPEG). Emitted by `src/layouts/BaseLayout.astro`; enforced by `npm run check:meta` (see `docs/STANDARDS.md`).
- **Canonical URL** on every page. Cross-posted content points its canonical at the original source (per `TECHNICAL.md`'s content model).
- **`sitemap.xml` and `robots.txt`** generated at build time.
- **RSS/Atom feed** at `/feed.xml`. Feed is a first-class artefact, not an afterthought.
- **Structured data (JSON-LD)** only where it earns its keep — `BlogPosting` schema on posts is fine; avoid schema spam.

## Typography and readability

- **Body font size floor:** 18px on mobile, 20px on desktop. Never smaller.
- **Line length:** 60–75 characters per line for prose. Enforced via `max-width` on the content column, not per-paragraph.
- **Line height:** 1.5–1.7 for body text.
- **Contrast ≥ 7:1** for body text (see Accessibility).
- **Dark mode:** respects `prefers-color-scheme` by default; a manual toggle can override, persisted via `localStorage`. Toggle only appears when JS is available.
- **No text animation, scroll-jacking, or parallax.** Reading is a foreground task.

## Security headers

Served by the host — the reference setup uses Apache and ships `public/.htaccess`, copied to `dist/` at build and applied to every response. A host with a different headers mechanism is fine as long as it can set the directives below; `npm run check:headers` validates whatever file/config holds them.

- **Content-Security-Policy:** strict. `default-src 'self'`; no `unsafe-inline` script; styles from `'self'` (with a hash for any inline style we genuinely need). `frame-ancestors 'none'`. No third-party origins unless explicitly listed and justified here.
- **Referrer-Policy:** `strict-origin-when-cross-origin`.
- **Permissions-Policy:** deny all by default (`camera=(), microphone=(), geolocation=(), interest-cohort=()`, etc.). Turn features on only if a page needs them.
- **X-Content-Type-Options:** `nosniff`.
- **Strict-Transport-Security:** `max-age=63072000; includeSubDomains; preload`.
- **No `X-Frame-Options` needed** — covered by CSP `frame-ancestors`.

## Resilience

- **External links:** `rel="noopener noreferrer"` on any `target="_blank"`.
- **Link rot is handled, not prevented.** The link-check gate (QUALITY.md) flags dead links; the policy is to either fix, remove, or annotate them — not to quietly ignore.
- **No service worker / offline mode.** Simplicity wins; readers offline can just reload later. Revisit only if there's a specific use case.

## Open decisions

Dated list. Each entry: what, why deferred, when to revisit.

- ~~**2026-04-25 — Exact page weight budget.**~~ **Resolved 2026-05-09.** 150 KB confirmed. `scripts/check-weight.ts` enforces it. Baseline: current homepage is 2.2 KB gzipped — well under budget.
- **2026-04-25 → 2026-05-09 — CSP strictness for inline styles.** Resolved by setting `build.inlineStylesheets: 'never'` in `astro.config.ts`. All CSS is external; CSP stays strict with no `'unsafe-inline'`. Tradeoff: one extra request per page for the stylesheet, negligible against the perf budget.
- **2026-04-25 — Webfont vs system fonts.** Defaulting to system fonts. Revisit only if the design pass identifies a genuine need.
- **2026-04-25 → 2026-04-28 — Lighthouse measurement in CI.** Resolved. `@lhci/cli` runs locally via `npm run check:lighthouse` and in GitHub Actions on every push/PR, asserting Performance/Accessibility/Best Practices/SEO ≥ 95 (mobile, slow-4G — Lighthouse defaults). Configured in `.lighthouserc.json`.
