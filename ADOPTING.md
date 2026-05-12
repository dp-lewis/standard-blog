# Adopting this framework

This repo is the standards — docs, rubrics, review agents, deterministic gates — without the site. Here's how to turn it into a running blog. The authoritative version of this list (kept current) is `docs/STANDARDS.md` §Gaps → "Adoption".

## 0. Decide whether to fork or build in place

- **Build in place:** this repo *becomes* the site. Simplest. Do everything below.
- **Fork the standards into a new repo:** if you want the framework left clean. Copy `docs/`, `rubrics/`, `.claude/`, `scripts/`, `CLAUDE.md`, and the toolchain files; leave `examples/` behind; then do everything below in the new repo.

The stack is **fixed**: Astro + MDX + TypeScript strict + plain CSS, static-hosted (`docs/DECISIONS.md` → "Stack"). A project that wants a different stack should fork the *docs and rubrics* (largely portable) rather than this repo.

## 1. Replace the identity placeholders

Search and replace across `docs/`, `CLAUDE.md`, `README.md`, `.claude/`:

- `example.com` → your domain
- `mail@example.com` → your contact / security-disclosure address

Then rewrite `docs/VISION.md` (it's the one doc that's genuinely yours — who the blog is for, the bar, the non-goals) and adapt `docs/DESIGN.md` (personality, typography roles, colour, avoid-list). Keep the section headings in both — other docs and the `headerAccent` enum / `design-auditor` rubric cite them.

## 2. Scaffold the site into `src/`

Match `docs/TECHNICAL.md` (content model, URL conventions, repo layout) and `docs/DESIGN.md`. You'll need at least:

- An Astro project with the `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss` integrations; `astro.config.ts` with `build.inlineStylesheets: 'never'`.
- `src/content.config.ts` — Zod schemas for the `posts` and `videos` collections (frontmatter fields in `docs/TECHNICAL.md` §Content model), including the `headerAccent` enum.
- `src/layouts/BaseLayout.astro` — emits the full Open Graph + Twitter card on every page (`docs/WEB_STANDARDS.md` §SEO hygiene).
- `src/styles/tokens.css` + base/component CSS; mobile-first, BEM.
- A `404` page; sitemap + RSS generated at build.
- Move some `examples/content/*` entries into `src/content/` if you want a starting corpus; otherwise start empty.
- Switch `tsconfig.json` to extend `astro/tsconfigs/strict` (and add `astro check` as the typecheck — see step 5).

## 3. Add the CSS toolchain

Stylelint config (`stylelint.config.js`) enforcing: mobile-first (`max-width` media queries disallowed), BEM (`selector-class-pattern`). See `docs/TECHNICAL.md` §Conventions and §8 of `docs/CODING_STANDARDS.md`.

## 4. Pick a host and ship the security headers

Static host. Put the headers from `docs/SECURITY.md` / `docs/WEB_STANDARDS.md` §Security headers in `public/.htaccess` (Apache/Dreamhost) or the host's equivalent: strict CSP (`default-src 'self'`, `frame-ancestors 'none'`, no `unsafe-inline`), Referrer-Policy, Permissions-Policy (deny-all), HSTS preload, X-Content-Type-Options, force-HTTPS, `ErrorDocument 404 /404.html`.

## 5. Wire the inert gates into `npm run check`

The scripts already exist in `scripts/` and are tested. Add to `package.json` (mirroring the reference order):

```
check = check:format && check:lint && check:style && check:typecheck && test && check:audit && build && check:origins && check:headers && check:csp && check:meta && check:weight && check:rubrics && check:lighthouse
check:style     = stylelint 'src/**/*.css'   # new
check:typecheck = astro check                # replaces the standalone `tsc --noEmit`
build           = astro build                # new
```

`check:origins`, `check:headers`, `check:csp`, `check:meta`, `check:weight`, `check:lighthouse`, `audit:screenshots`, and `build:og` are already defined in `package.json` — they just aren't in the `check` chain yet. `.lighthouserc.json` already exists too; expand its `collect.url` list from the single placeholder (`/index.html`) to a representative set of pages once they're built. Add the `astro` ESLint plugin back to `eslint.config.js`.

## 6. CI + deploy

`.github/workflows/ci.yml`: run `npm run check` and Lighthouse on every push/PR; on `main`, deploy `dist/` to the host after `check` passes. One-time deploy-key + secrets setup is in `docs/TECHNICAL.md` §First-time CI deploy setup. Add `actions/dependency-review-action` on PRs.

## 7. Generate the default OG card

`npm run build:og` → commit `public/og-default.png` (1200×630). Edit the template in `scripts/build-og-default.ts` first (it currently says "David Lewis" / "david-lewis.com").

## 8. Build the reserved content gates

Names reserved in `docs/TECHNICAL.md` §Quality gates: `link-check`, `image-check`, `spellcheck`, `a11y-basic`, `metadata-check`. Build them as Layer 1 scripts under `scripts/` following the pattern in `docs/CODING_STANDARDS.md` §3; add them to `npm run check` and CI.

---

After step 5 the bulk of `docs/STANDARDS.md`'s map is live. Update that doc's §Gaps as you close items — delete the line, don't leave a changelog (that's `docs/DECISIONS.md`). Log non-obvious choices you make along the way in `docs/DECISIONS.md` with a real date.
