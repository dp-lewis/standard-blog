# Standards

The map. For every quality dimension this project cares about, this doc captures: the bar, where the bar is documented, what enforces it deterministically (Layer 1), what reviews it subjectively (Layer 2), and where the gaps are.

This is the index, not the rules. The rules live in the source docs (`VISION.md`, `TECHNICAL.md`, `WEB_STANDARDS.md`, `CONTENT_GUIDE.md`, `SECURITY.md`, future `OBSERVABILITY.md` / `CODING_STANDARDS.md`). Update this map whenever a source doc, gate, or rubric is added or removed — otherwise it lies.

## The map

| Domain | The bar | Source | Layer 1 (deterministic) | Layer 2 (AI review) | Gaps |
|---|---|---|---|---|---|
| Performance | Lighthouse ≥ 95 mobile slow-4G; LCP < 2.5s; INP < 200ms; CLS < 0.1; ≤ 150 KB transferred per page (excl. images) | `WEB_STANDARDS.md` §Performance | `npm run check:lighthouse`; `npm run check:weight`; CI workflow | — | Perf regression alerts |
| Accessibility | WCAG 2.2 AA + AAA contrast for body text; keyboard nav; reduced-motion respected | `WEB_STANDARDS.md` §Accessibility | Lighthouse a11y category; `astro check`; CSS focus-visible patterns | — | Manual screen-reader & keyboard flow audits; deeper `axe-core` rules |
| Security | Strict CSP; no third-party scripts/fonts; security headers (Referrer-Policy, Permissions-Policy, HSTS); no secrets in code | `SECURITY.md`; `WEB_STANDARDS.md` §Security headers | `public/.htaccess` + `npm run check:headers`; `npm run check:csp` (built HTML complies with CSP); `npm run check:audit` (high/critical CVEs); `dependency-review-action` on PRs | — | Secret-scan in CI; HSTS preload submission |
| Privacy | No third-party trackers, no remote fonts, no cookies | `VISION.md`, `WEB_STANDARDS.md`, `CLAUDE.md` non-negotiables | `npm run check:origins` (in `npm run check` and CI) | — | — |
| Analytics | None on the page; if ever used, server-side and aggregated only | `VISION.md`, `WEB_STANDARDS.md` | `npm run check:origins` (same gate as Privacy) | — | — |
| Observability | Build/deploy alerts; uptime monitoring; broken-link sweeps; request analytics stance | — | — | — | Whole domain. Needs `OBSERVABILITY.md` and tooling pick (Dreamhost logs vs. external uptime monitor) |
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

## Gaps, prioritised

Ordered by ratio of value to effort. Smallest valuable moves first.

1. ~~Privacy / Analytics gate.~~ **Done (2026-05-06).** `scripts/check-origins.ts` runs in `npm run check` and CI. Hyperlinks excluded; loaded resources from non-self origins fail the build.
2. ~~`npm audit` in CI.~~ **Done (2026-05-06).** `npm run check:audit` fails on high/critical CVEs (in `npm run check` and CI). PRs additionally run `actions/dependency-review-action@v4` for license + vuln diffs.
3. ~~`SECURITY.md`.~~ **Done (2026-05-09).** Consolidates security policy, technical measures, dependency policy, secret handling, and disclosure.
4. ~~Security headers via Apache.~~ **Done (2026-05-09).** `public/.htaccess` ships strict CSP + Referrer-Policy + Permissions-Policy + HSTS preload + X-Content-Type-Options + force-HTTPS redirect. Astro emits external stylesheets only (`build.inlineStylesheets: 'never'`) so CSP stays strict. Enforced by `npm run check:headers`.
5. ~~First production deploy.~~ **Done (2026-05-09).** Dreamhost shared hosting. CI deploys on every push to `main` via rsync over SSH; one-time setup (deploy key + GitHub secrets) complete. First live-URL Lighthouse run scored 100/100/100/100; security headers all present (`curl -I https://david-lewis.com` confirmed CSP, Referrer-Policy, Permissions-Policy, HSTS preload, X-Content-Type-Options, COOP, CORP).
### Phase 2 — symmetric Layer 2 coverage for code

6. ~~`docs/CODING_STANDARDS.md` + `rubrics/code-review.md` + `.claude/agents/code-reviewer.md`~~ **Done (2026-05-09).** Mirrors the content review system. Standards doc seeded from existing components and scripts; rubric follows same format as `post-review.md`; agent is a thin read-only wrapper.

### Phase 3 — harden existing gates

7. **Lighthouse on every page.** `.lighthouserc.json` currently audits only `/`. Glob to `dist/**/index.html` once a second post lands.
8. ~~**Per-route page weight budget.**~~ **Done (2026-05-09).** `scripts/check-weight.ts` — gzip-compresses each page's HTML + linked CSS/JS, compares to 150 KB; images excluded. Runs in `npm run check` and CI after build.
9. ~~**Test for `rubrics/post-review.md`.**~~ **Done (2026-05-09).** `scripts/check-rubrics.ts` validates both `post-review.md` and `code-review.md` for required sections, criteria identifiers, severity labels, and output-format strings. 7 tests; runs in `npm run check` and CI.
10. ~~**`npm outdated` advisory step.**~~ **Done (2026-05-09).** `npm run check:outdated` runs in CI after the blocking gates. Exits 0 always — output is visible in CI logs, never blocks a merge.

### Phase 4 — observability

11. **`docs/OBSERVABILITY.md`** — what signals matter for a personal blog. Cloudflare-native vs. external uptime monitor decision (now Dreamhost-native vs. external).
12. **Wire up the chosen tooling.** Build/deploy alerts, uptime monitor, broken-link sweep over published posts.

### Phase 5 — drift catchers (time-based, not merge-time)

13. **Monthly site-wide audit agent** via `/schedule`. The auditor agents themselves now exist (Phase 7 below); the remaining work is a `/schedule` cron that runs them monthly together with `post-reviewer` and `code-reviewer`, opening a single PR with findings.
14. **`voice-check` rubric** — wait until the Examples appendix in `CONTENT_GUIDE.md` has seed entries from real posts.
15. **Tag taxonomy lint** — fail the build if a post uses a tag with mixed casing or near-duplicates of existing tags.
16. **Slug stability check** — assert no published slug has been removed across history.

### Phase 6 — close gaps surfaced after deploy

17. ~~**CSP-compliance gate on built HTML.**~~ **Done (2026-05-10).** `scripts/check-csp.ts` scans `dist/**/*.html` for inline content the shipped CSP would block: `style="..."` attrs, `<style>` blocks, executable inline `<script>`, on*= event handlers, `javascript:` URLs. JSON-LD (`<script type="application/ld+json">`) is whitelisted. Complements `check:headers` (which validates the directives) and `check:origins` (which catches cross-origin loads). 12 tests; runs in `npm run check` and CI. Closes the gap that let Shiki's inline `style="..."` attrs reach prod (fixed in commit `8f8a109`).

20. ~~**Open Graph images + social-metadata gate.**~~ **Done (2026-05-11).** `src/layouts/BaseLayout.astro` now emits a complete link-preview card on every page: `og:title`/`og:description`/`og:type`/`og:url`/`og:site_name`/`og:locale`, `og:image` (post cover or video thumbnail, generated at 1200px wide via `astro:assets`; otherwise the site card `public/og-default.png`, generated by `scripts/build-og-default.ts` / `npm run build:og`), `og:image:alt`, and `twitter:card`. `scripts/check-meta.ts` (`npm run check:meta`, in `npm run check` and CI) fails the build if any `dist/**/*.html` page is missing one of those tags or carries a relative `og:url`/`og:image`. Closes the bug a reader hit: posts shared on Slack unfurled with no image and an inconsistent intro because `og:image` was never emitted. See `docs/DECISIONS.md` (2026-05-11).

### Phase 7 — direction auditors

18. ~~**Architecture audit rubric + agent.**~~ **Done (2026-05-10).** `rubrics/architecture-audit.md` + `.claude/agents/architecture-auditor.md` + `.claude/commands/audit-architecture.md`. Audits drift across standards docs, decisions, abstractions, dependencies, cross-doc consistency, and build artefacts. Verdict ladder is HEALTHY / DRIFTING / STALE (distinct from per-PR review's SHIP / NEEDS WORK because an audit asks about direction, not merge readiness). Manual invocation today via `/audit-architecture`; scheduled run is gap #13.

19. ~~**Design audit rubric + agent + screenshot tooling.**~~ **Done (2026-05-10).** `rubrics/design-audit.md` + `.claude/agents/design-auditor.md` + `.claude/commands/audit-design.md` + `npm run audit:screenshots` (Playwright/Chromium captures `/`, `/topics/`, `/about/`, `/design/`, the first post, and the first video at 320 / 768 / 1280 viewports to `.audit/screenshots/`). Audits typography role-table compliance, whitespace, colour, dark-mode parity, and the `DESIGN.md` avoid-list against the rendered output. 5 unit tests for the screenshot tooling; rubric integrity covered by `npm run check:rubrics`. Same verdict ladder as Phase 7 #18.

### Small followups that surfaced at deploy time

- ~~**Bump `actions/checkout` and `actions/setup-node` to v5.**~~ **Done (2026-05-09).**
- **Submit `david-lewis.com` to the [HSTS preload list](https://hstspreload.org/)** after a few weeks of stable HTTPS. Open decision in `docs/SECURITY.md`.

## Open decisions

Dated list. Each entry: what, why deferred, when to revisit.

- **2026-05-06 — Where to draw the line on AI agents per domain.** Some domains might justify a dedicated subagent; others might be better served by a single multi-domain reviewer. Revisit once 2–3 reviewers exist and the patterns are visible.
- **2026-05-06 — Periodic audit cadence.** Monthly is the starting target. Adjust if either too noisy or things rot between runs.
- **2026-05-06 — Observability tooling.** Dreamhost access logs + an external uptime monitor (UptimeRobot, Pingdom, or self-hosted) — TBD. Decide alongside `OBSERVABILITY.md`.
