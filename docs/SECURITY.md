# Security

The security stance for the site. This doc is the policy; the specific values (CSP directives, header strings, package thresholds) live in the docs they rightly belong to and are cross-referenced here.

GitHub auto-detects `docs/SECURITY.md` and surfaces it in the repo's Security tab.

> **Framework note.** Cross-references to `public/.htaccess`, `astro.config.ts`, and the `check:*` gates describe the site once scaffolded — the gate scripts already exist in `scripts/`; the site config they check does not yet. The policy itself (no third-party JS/fonts/cookies, strict CSP, no secrets in the repo) applies from day one. Replace the disclosure email below.

## Stance

The blog is a static, content-only site with **no third-party JavaScript, no remote fonts, no cookies, no analytics on the page**. The attack surface is therefore narrow:

- The deployed HTML/CSS/JS itself.
- Dependencies used to build that output.
- The deploy pipeline (the static host, GitHub Actions).
- Secrets that might leak into any of the above.

Most "web app" classes of risk (XSS via user input, CSRF, session hijacking, SSRF) don't apply because the site has no server logic and no user input. The remaining classes — supply-chain compromise, accidental third-party inclusion, header drift, and secret leakage — drive the policy below.

## Technical measures

Cross-references go to the source-of-truth docs.

| Concern | Measure | Source / enforcement |
|---|---|---|
| Third-party scripts/fonts/origins | None permitted on the page | `docs/VISION.md` (Non-goals); `docs/WEB_STANDARDS.md` (Analytics and privacy); enforced by `npm run check:origins` against `dist/` |
| Content Security Policy | Strict CSP, `default-src 'self'`, `frame-ancestors 'none'`, no `'unsafe-inline'` | `docs/WEB_STANDARDS.md` (Security headers); served via `public/.htaccess` (or host equivalent); enforced by `npm run check:headers` |
| Other security headers | Referrer-Policy, Permissions-Policy (deny-all), HSTS preload, X-Content-Type-Options | Same — `public/.htaccess` + `check:headers` |
| Dependency vulnerabilities | No high/critical CVEs | `npm run check:audit`; `dependency-review-action` on PRs; both fail the build |
| Inline styles | Forbidden by CSP; Astro emits external stylesheets only | `astro.config.ts` sets `build.inlineStylesheets: 'never'`; `npm run check:csp` scans built HTML for `style="..."` attrs and `<style>` blocks |
| Inline scripts | Forbidden by CSP; the scaffold ships zero JS by default | `npm run check:csp` flags executable inline `<script>`, on*= event handlers, and `javascript:` URLs (JSON-LD is whitelisted) |
| Framing / clickjacking | `frame-ancestors 'none'` | CSP — see above |
| Mixed content | `upgrade-insecure-requests` directive in CSP | `public/.htaccess` |

## Dependency policy

- **Minimal.** Every new dependency is a decision with a recorded reason in the PR/commit (`CLAUDE.md` working style).
- **Direct deps only when necessary.** Prefer Astro built-ins or platform features over npm packages for one-off needs.
- **Audited.** `npm audit --audit-level=high` is part of `npm run check`. High or critical CVEs fail the build.
- **PR-time review.** GitHub's `dependency-review-action` runs on every PR — surfaces license issues and vuln diffs before merge.
- **Not yet automated:** scheduled dep updates. `npm outdated` runs as an advisory step (`npm run check:outdated`); a managed updater (Renovate/Dependabot) is a future call (see `docs/STANDARDS.md` gaps).

## Secret handling

- **No secrets in the repo.** No API keys, no tokens, no `.env` files committed. `.env` is gitignored.
- **CI secrets** (e.g. `LHCI_GITHUB_APP_TOKEN`, the deploy SSH key) live in GitHub Actions secrets, not in the repo.
- **No third-party services that require keys** are integrated. If one is added, the key handling is decided in the PR introducing it, not retrofitted.

## Vulnerability disclosure

If you find a security issue:

- **Email:** [mail@example.com](mailto:mail@example.com) _(replace with the site owner's address)_.
- Please do not open a public issue for security-relevant bugs until they're fixed.
- A response is best-effort — this is a personal site, not a managed service. Expect within a week.

## What's deliberately out of scope

- **No bug bounty.** Personal site, no programme.
- **No SLAs.** Best-effort response and patching.
- **No formal incident response plan.** A static blog with no user data has a small blast radius. If something goes wrong, the recovery is "rebuild and redeploy."

## Open decisions

Each entry: what, why deferred, when to revisit. (Add dates once the site is live.)

- **Secret-scan in CI.** Currently relying on the absence of secrets-by-policy. A pre-commit or CI scan (e.g. `gitleaks`) would catch accidents. Revisit if any future feature adds a credential.
- **Scheduled dep updates.** Renovate or Dependabot. Decide once the dependency tree settles after the first content phase.
- **HSTS preload submission.** The host config should include `preload`, but the domain still needs to be submitted to the [HSTS preload list](https://hstspreload.org/). Do this after the first production deploy is stable for a few weeks.
