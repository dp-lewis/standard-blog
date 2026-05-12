# Standards

The map. For every quality dimension this framework prescribes, this doc captures: the bar, where the bar is documented, what enforces it deterministically (Layer 1), what reviews it subjectively (Layer 2), and where the gaps are.

This is the index, not the rules. The rules live in the source docs (`VISION.md`, `TECHNICAL.md`, `WEB_STANDARDS.md`, `CONTENT_GUIDE.md`, `SECURITY.md`, `CODING_STANDARDS.md`, `DESIGN.md`, future `OBSERVABILITY.md`). Update this map whenever a source doc, gate, or rubric is added or removed — otherwise it lies.

> **Live vs. staged.** Before the site is scaffolded, the Layer 1 gates that run are: `npm run check` (format, lint, typecheck, tests, `check:rubrics`, `npm audit`). The site-scanning gates named below — `check:origins`, `check:headers`, `check:csp`, `check:meta`, `check:weight`, `check:lighthouse`, `astro check`, `build`, and the `audit:*` tooling — are written and tested but inert until a built `dist/` exists; wiring them into `npm run check` is part of adoption (`ADOPTING.md`). Until then, treat their rows as the spec.

## The map

| Domain | The bar | Source | Layer 1 (deterministic) | Layer 2 (AI review) | Gaps |
|---|---|---|---|---|---|
| Performance | Lighthouse ≥ 95 mobile slow-4G; LCP < 2.5s; INP < 200ms; CLS < 0.1; ≤ 150 KB transferred per page (excl. images) | `WEB_STANDARDS.md` §Performance | `npm run check:lighthouse`; `npm run check:weight`; CI workflow | — | Perf regression alerts |
| Accessibility | WCAG 2.2 AA + AAA contrast for body text; keyboard nav; reduced-motion respected | `WEB_STANDARDS.md` §Accessibility | Lighthouse a11y category; `astro check`; CSS focus-visible patterns | — | Manual screen-reader & keyboard flow audits; deeper `axe-core` rules |
| Security | Strict CSP; no third-party scripts/fonts; security headers (Referrer-Policy, Permissions-Policy, HSTS); no secrets in code | `SECURITY.md`; `WEB_STANDARDS.md` §Security headers | `public/.htaccess` + `npm run check:headers`; `npm run check:csp` (built HTML complies with CSP); `npm run check:audit` (high/critical CVEs); `dependency-review-action` on PRs | — | Secret-scan in CI; HSTS preload submission |
| Privacy | No third-party trackers, no remote fonts, no cookies | `VISION.md`, `WEB_STANDARDS.md`, `CLAUDE.md` non-negotiables | `npm run check:origins` (in `npm run check` and CI) | — | — |
| Analytics | None on the page; if ever used, server-side and aggregated only | `VISION.md`, `WEB_STANDARDS.md` | `npm run check:origins` (same gate as Privacy) | — | — |
| Observability | Build/deploy alerts; uptime monitoring; broken-link sweeps; request analytics stance | — | — | — | Whole domain. Needs `OBSERVABILITY.md` and a tooling pick (host access logs vs. external uptime monitor) |
| Content | Editorial rubric: voice, structure, length, linking, corrections | `CONTENT_GUIDE.md`, `rubrics/post-review.md` | spellcheck (planned in `QUALITY.md`) | `post-reviewer` subagent | `voice-check` rubric; spellcheck implementation |
| Code | TS strict; Prettier; ESLint; Stylelint; mobile-first CSS; BEM naming | `TECHNICAL.md` §Conventions, `CODING_STANDARDS.md`, `DESIGN.md` | `npm run check` (format + lint + style + typecheck + build) | `code-reviewer` subagent (`rubrics/code-review.md`) | — |
| Dependencies | Minimal; audited; license-compatible | `TECHNICAL.md` ("Kept deliberately minimal") | `npm run check:audit`; `dependency-review-action` on PRs (catches license issues + vuln diffs) | — | — |
| SEO | Semantic HTML; clean meta; OG + Twitter card; canonical; sitemap; RSS | `WEB_STANDARDS.md` §SEO hygiene | Lighthouse SEO category; `npm run check:meta` (every built page has `<title>` + the OpenGraph tags + `twitter:card`, image URLs absolute); sitemap + RSS generated at build | — | (none) |
| Resilience | External-link archiving; graceful degradation; no service worker | `WEB_STANDARDS.md` §Resilience, `CONTENT_GUIDE.md` §4 | — | partial — covered in `rubrics/post-review.md` (F3) | Automated rot-check across published posts |
| Architecture | Code matches docs; standards docs current; decisions reviewed on schedule; no accumulating drift | `STANDARDS.md`, `CODING_STANDARDS.md`, `TECHNICAL.md`, `DECISIONS.md`, `QUALITY.md` | `npm run check:rubrics` (rubric-integrity gate covers all four rubrics); architecture-audit's deterministic prerequisites are existing gates | `architecture-auditor` subagent (`rubrics/architecture-audit.md`); invoked via `/audit-architecture` | Scheduled run (currently manual) |
| Design | Rendered site matches `docs/DESIGN.md` (typography role table, whitespace, colour incl. the curated post-header accent set, dark-mode parity); no drift toward avoided patterns | `DESIGN.md`; `WEB_STANDARDS.md` §Typography | `astro check` (incl. the `headerAccent` enum in `content.config.ts`, which gates the accent set), Lighthouse a11y/contrast (related but not design-specific) | `design-auditor` subagent (`rubrics/design-audit.md`); invoked via `/audit-design`; input from `npm run audit:screenshots` (Playwright/Chromium captures at 320/768/1280) | Visual regression diffs (manual today); scheduled run |

## Patterns for using AI

Five modes, each useful at a different moment. None of them replace thinking — they catch the things that get skipped.

### 1. Plan-mode review (before code)

Drop me into `/plan` with the relevant standards docs in context. I check the proposed change against the bar before any code is written. Conflicts surface as questions, not as defects in the diff. Best for: anything spanning multiple files, anything that changes the contract.

### 2. Pre-merge advisory review (during PR)

Subagents scoped to one domain each. Currently: `post-reviewer`, `code-reviewer`. Planned: `a11y-reviewer`, `security-reviewer`. Each loads its rubric, applies it to the diff or rendered HTML, returns advisory notes citing rubric sections. Never blocks merge — that's Layer 1's job.

### 3. Periodic site-wide audits

Different shape from Mode 2: an audit walks the *whole repo* or *whole rendered site* and asks "is direction holding? Where is drift accumulating?" Verdict ladder is HEALTHY / DRIFTING / STALE, not SHIP / NEEDS WORK. Currently: `architecture-auditor` (`/audit-architecture`) and `design-auditor` (`/audit-design`), invoked manually. Planned: a `/schedule` cron that runs both alongside `post-reviewer` and `code-reviewer` monthly and opens a single PR with findings (gap #13). Catches what one-off PR review can't see — drift over time.

### 4. Standards drift check (during ad-hoc requests)

When asked to add a feature, AI cross-references the standards docs first. If the request would violate a non-negotiable, AI flags it before doing anything. The work to add this isn't tooling; it's tightening the working-style rules in `CLAUDE.md` so the behaviour is explicit.

### 5. Spec-first authoring (for new domains)

When a domain (e.g. observability) lacks a standard at all, the path is: write the doc → write the rubric → write the agent. Doc first, always. The rubric without a doc is unmoored. The agent without a rubric is improvising.

## Gaps

Two kinds of gap: **adoption work** (turning the framework into a running site) and **standing backlog** (things the reference design intends but hasn't built). Keep this list current — when a gap is closed, delete the line; don't leave a changelog here (that's what `docs/DECISIONS.md` is for).

### Adoption — bring the framework up as a site

In rough order. Detail in `ADOPTING.md`.

1. **Replace identity placeholders.** `example.com`, `mail@example.com` throughout `docs/`, `CLAUDE.md`, `README.md`, `.claude/`.
2. **Scaffold the site into `src/`.** Astro + MDX + TS strict + plain CSS, matching `docs/TECHNICAL.md` (content model, URL conventions) and `docs/DESIGN.md`. Add `src/content.config.ts` (Zod schemas, incl. the `headerAccent` enum), `src/layouts/BaseLayout.astro` (emitting the full OG/Twitter card per `docs/WEB_STANDARDS.md` §SEO hygiene), `src/styles/tokens.css`, sitemap + RSS at build, a `404` page.
3. **Add the CSS toolchain.** Stylelint config enforcing mobile-first (`max-width` queries disallowed) and BEM, per `docs/TECHNICAL.md` §Conventions and `docs/DESIGN.md`.
4. **Pick a host and ship the headers.** Static host; `public/.htaccess` (or host equivalent) with the security headers from `docs/SECURITY.md` / `docs/WEB_STANDARDS.md`; `build.inlineStylesheets: 'never'` so the strict CSP holds.
5. **Wire the site gates into `npm run check`.** `build`, then `check:origins`, `check:headers`, `check:csp`, `check:meta`, `check:weight`, `check:lighthouse`, plus `astro check` for typecheck. Add `.lighthouserc.json` (audit `dist/**/index.html`). They're already written and tested in `scripts/`.
6. **Set up CI + deploy.** `.github/workflows/ci.yml` running `npm run check` and Lighthouse on every push/PR, deploying `dist/` to the host on `main` (see `docs/TECHNICAL.md` §First-time CI deploy setup).
7. **Generate the default OG card.** `npm run build:og` → committed `public/og-default.png`.
8. **Build the reserved content gates.** `link-check`, `image-check`, `spellcheck`, `a11y-basic`, `metadata-check` — names reserved in `docs/TECHNICAL.md` §Quality gates.

### Standing backlog — the reference design intends but hasn't built

- **`docs/OBSERVABILITY.md`** + tooling: build/deploy alerts, uptime monitor, broken-link sweep over published posts. Whole domain currently empty.
- **`a11y-reviewer` / `security-reviewer` subagents** — symmetric Layer 2 coverage alongside `post-reviewer` / `code-reviewer`.
- **Scheduled site-wide audit** — a cron that runs `architecture-auditor` + `design-auditor` (and the reviewers) on a cadence and opens one PR with findings. The agents exist; the schedule doesn't.
- **`voice-check` rubric** — once `CONTENT_GUIDE.md`'s Examples appendix has seed entries from real posts.
- **Tag taxonomy lint** — fail the build on a tag with mixed casing or a near-duplicate of an existing tag.
- **Slug stability check** — assert no published slug has been removed across git history.
- **Visual regression diffs** — currently the design audit is eyeballed against screenshots.
- **Secret-scan in CI**; **HSTS preload submission** once HTTPS is stable.
- **Perf regression alerts**; deeper `axe-core` rules; automated link-rot check across published posts.

## Open decisions

Each entry: what, why deferred, when to revisit. (Date entries once the site is live; the framework defaults are noted inline.)

- **Where to draw the line on AI agents per domain.** Some domains might justify a dedicated subagent; others might be better served by a single multi-domain reviewer. Revisit once 2–3 reviewers exist and the patterns are visible.
- **Periodic audit cadence.** Monthly is the starting target. Adjust if either too noisy or things rot between runs.
- **Observability tooling.** Host access logs + an external uptime monitor (UptimeRobot, Pingdom, or self-hosted) — TBD. Decide alongside `OBSERVABILITY.md`.
