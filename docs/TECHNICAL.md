# Technical guidelines

Conventions and decisions for the blog. This document is load-bearing: when Claude or I make a change, it should either match what's here or update the doc first.

> **Framework note.** Until the site is scaffolded into this repo, the §Stack choices below are fixed (that's the whole point of the framework) but anything in §Hosting and domain, §Build and deploy, and §First-time CI deploy setup is a placeholder — fill it in at adoption time. See `ADOPTING.md`.

## Stack

- **Framework:** [Astro](https://astro.build) with MDX for posts.
- **Language:** TypeScript, strict mode.
- **Styling:** Plain CSS (or a minimal design system decided at scaffold time). No Tailwind, no CSS-in-JS.
- **Dependencies:** Kept deliberately minimal. Every new dependency is a small decision with a reason.

**Why Astro.** The blog is content-first, mostly static, occasionally wants a React component for an interactive demo, and needs to be quick to publish. Astro hits that middle ground: Hugo is faster to build but harder to extend with components; Next.js is more powerful but its server/runtime features are unused baggage for a static blog. MDX support is first-class, which matters for the mixed-format approach in `VISION.md`.

## Hosting and domain

Placeholders — set these at adoption time. The framework assumes a **static host** (no server-side logic) and, for the security-header gate (`check-headers`), one that honours an Apache-style `.htaccess` (Dreamhost, most shared hosts) or has an equivalent way to set response headers. Adjust the gate if you pick a host with a different headers mechanism.

- **Host:** _(your static host — the reference deployment used Dreamhost shared hosting over Apache)_
- **Domain:** `example.com` _(replace throughout the docs)_
- **DNS:** _(record registrar and nameservers once the domain points at the host)_
- **Deploy trigger:** Push to `main` runs `npm run check`, then ships `dist/` to the host (the reference setup `rsync`s over SSH). Other branches don't auto-deploy — preview via `npm run dev` locally.

## Repo layout

```
/
├── src/                  # (added when the site is scaffolded)
│   ├── content/
│   │   ├── posts/        # MDX post files, one per post
│   │   ├── videos/       # MDX video entries, one per talk/recording
│   │   └── pages/        # Standalone pages: about, now, etc.
│   ├── components/       # Shared Astro/React components
│   ├── layouts/          # Page and post layouts
│   └── styles/           # Global CSS (tokens, base, components)
├── public/               # Static assets served as-is (added with the site)
├── docs/                 # Standards docs (this file lives here)
├── rubrics/              # Portable review rubrics
├── scripts/              # Layer 1 gate scripts + audit tooling
├── .claude/              # Review/audit agents and slash commands
├── examples/             # Sample content from the reference implementation
├── CLAUDE.md
└── README.md
```

`CLAUDE.md` and `README.md` stay at the root so they're the first thing a visitor (human or agent) sees; the standards docs live under `docs/`.

## Content model

The site has two content collections: **posts** and **videos**. They are distinct types with different schemas and different page templates — use the right one. The rule of thumb: if the primary content is a recording of a talk or presentation, it's a video entry. If the primary content is written prose (even if it includes an embedded video), it's a post.

### Posts (`src/content/posts/`)

Every post is an MDX file. Required frontmatter:

- `title` — string, sentence case
- `date` — ISO date of first publication
- `summary` — one or two sentences, used in listings and meta descriptions
- `tags` — array of lowercase strings
- `draft` — boolean; drafts are excluded from builds and feeds

Optional frontmatter:

- `updated` — ISO date of last material revision. Set when the change is substantive enough that a returning reader would want to know.
- `canonical` — external URL if the post is cross-posted; defaults to the blog URL.
- `cover` — local path to a cover image. Resolved through Astro's `image()` helper, which generates responsive variants at build time.
- `coverAlt` — alt text for the cover image. **Required when `cover` is set** (enforced by the schema). Use a description; reserve `alt=""` for purely decorative images, which a hero image isn't.
- `coverCaption` — optional caption rendered below the cover image.
- `headerAccent` — one of `slate`, `sand`, `moss`. When set, the post header (title, summary, meta, tags) renders on a full-bleed colour band keyed to that accent. Optional; most posts omit it. The set is curated and contrast-verified — see `docs/DESIGN.md` §Colour. Adding a new accent means adding `--accent-<name>-*` tokens in `src/styles/tokens.css`, the `/design` showcase, and the schema enum.

### Videos (`src/content/videos/`)

A video entry is an MDX file whose primary content is a YouTube recording (a talk, presentation, or interview). The page template renders the video player first, then any MDX body content below it. Required frontmatter:

- `title` — string, sentence case
- `date` — ISO date of the original recording or event (not when the video was uploaded)
- `summary` — one or two sentences, used in listings and the video page
- `youtubeId` — the YouTube video ID (the `v=` value from the watch URL)
- `tags` — array of lowercase strings
- `draft` — boolean

Optional frontmatter:

- `updated` — ISO date of last material revision.
- `featured` — boolean; used to surface the entry in the videos index.
- `thumbnail` — local path to a thumbnail image shown in the video facade before the user clicks play. Without this, the facade renders a styled placeholder.
- `thumbnailAlt` — alt text for the thumbnail. **Required when `thumbnail` is set** (enforced by the schema).

**Video facade.** Videos are embedded via `VideoFacade.astro`. No `<iframe>` loads on render — only when the user clicks play. This satisfies the no-third-party-origins-on-render rule (see `DECISIONS.md`). The `youtubeId` goes in frontmatter; the template wires it up. Do not import or manually use `VideoFacade` in a video entry's MDX body — the page template handles it.

**Body content.** MDX body in a video entry renders below the video and summary. Use it for context that isn't captured in the summary: what the talk covers, what was cut from the recording, links to related resources, or a retrospective note written after the fact.

### Slugs (both collections)

**Slug comes from the filename.** A post at `src/content/posts/why-i-write.mdx` has slug `why-i-write` and URL `/posts/why-i-write/`. A video at `src/content/videos/my-talk.mdx` has URL `/videos/my-talk/`. Filenames are kebab-case and stable forever. Renames go through a redirect, never a slug change. (Slug isn't a frontmatter field — Astro derives it from the file path.)

**Slugs are immutable.** Once an entry is published, the filename never changes. If the title changes enough to want a new URL, the old slug redirects to the new one. This is a hard rule — link rot is cheap to avoid up front and expensive to fix later.

## URL conventions

- `/` — landing page
- `/posts/<slug>/` — individual post
- `/videos/<slug>/` — individual video entry
- `/tags/` — tag index: all tags with entry counts, plus the 10 most recent entries across both collections (with tags shown inline on each item)
- `/tags/<tag>/` — filtered listing of all posts and videos carrying that tag, date-sorted
- `/about/`, `/now/`, etc. — standalone pages
- Unmatched URLs — served `src/pages/404.astro` (built to `dist/404.html`), wired up by `ErrorDocument 404 /404.html` in `public/.htaccess`. The page is `noindex` and excluded from the sitemap.

**Tags span both collections.** Tag pages (`/tags/<tag>/`) include entries from both `posts` and `videos`. Tags are the one cross-collection navigation surface; keep them that way.

**Tags shown on listing items — tags index only.** The home page and video index do not show tags on list items. The tags index does, because the context makes tag browsing the primary intent. Don't "fix" this as an inconsistency.

**No dates in URLs.** A post from 2020 isn't less relevant just because its URL says so, and date-based URLs force decisions about whether republishing "resets the clock" that I don't want to make.

Trailing slashes are included.

## Conventions

- **TypeScript:** strict mode on.
- **Formatter:** Prettier, with defaults unless there's a specific reason otherwise.
- **Linter:** ESLint (`eslint.config.js`) for TypeScript and Astro. Stylelint (`stylelint.config.js`) for CSS — added with the CSS layer when the site is scaffolded.
- **CSS — mobile-first:** Write base styles for the smallest screen (320px), then enhance with `min-width` media queries. `max-width` queries are disallowed — Stylelint enforces this. See `docs/DESIGN.md §Mobile-first`.
- **CSS — naming:** BEM (`block__element--modifier`). Enforced by Stylelint's `selector-class-pattern`.
- **Commits:** Conventional-ish, but not strictly enforced. Imperative mood, one-line subject, body explains *why* if non-obvious.

## Build and deploy

> Scaffolded at adoption time — see `ADOPTING.md`. The shape below is the reference setup; adapt it to the host you pick.

- **Local:** `npm run dev` for a preview, `npm run build` to produce `dist/`.
- **CI:** GitHub Actions runs `npm run check` and Lighthouse on every push and PR. On push to `main`, the workflow ships `dist/` to the host after the check passes. A failed check blocks the deploy.
- **Preview:** No automated preview deploys. Use `npm run dev` locally; review against `docs/CONTENT_GUIDE.md` before merging.

### First-time CI deploy setup

One-time configuration to enable the `deploy` job in `.github/workflows/ci.yml`. The reference deployment ships over `rsync`/SSH to a shared host (Dreamhost); a different host means a different recipe, but the key-handling discipline carries over.

1. **Generate a deploy key pair locally** (don't reuse a personal SSH key):

   ```sh
   ssh-keygen -t ed25519 -C "github-actions-deploy" -f deploy_key -N ""
   ```

   This produces `deploy_key` (private) and `deploy_key.pub` (public).

2. **Add the public key to the host** — paste the contents of `deploy_key.pub` into the host's allowed-SSH-keys list for the deploy user.

3. **Add the deploy secrets to the GitHub repo** (Settings → Secrets and variables → Actions → New repository secret):

   - `DEPLOY_SSH_KEY` — the full contents of `deploy_key` (including the `-----BEGIN`/`-----END` lines).
   - `DEPLOY_HOST` — the SSH hostname.
   - `DEPLOY_USER` — the SSH username.
   - `DEPLOY_PATH` — the absolute path of the document root on the host.

4. **Delete the local copy** of the private key once it's in GitHub secrets (`shred -u deploy_key` or equivalent). The public key on the host is the only persistent copy needed.

5. **Trigger the workflow**: push any commit to `main`. The deploy job runs after `check` succeeds.

If the workflow uses `ssh-keyscan` at run time rather than a pinned host fingerprint, that's a deliberate tradeoff — fine for a personal blog; revisit if the threat model changes.

## Quality gates

These are the gates every post must pass before merging to `main`. Most will be implemented as Claude skills/agents in a follow-up; this section reserves the names so later work has concrete targets to hit:

- **link-check** — no broken internal or external links
- **image-check** — every `<img>` has alt text; every referenced image exists
- **spellcheck** — project dictionary for names/jargon; no unknown words pass silently
- **a11y-basic** — heading hierarchy sensible, colour contrast passes, no `<div>`-as-button patterns
- **metadata-check** — required frontmatter fields present and sensible (title length, summary length, etc.)

None of these are blocking today because they don't exist yet. They become blocking when they're built.

## Analytics and privacy

- **No third-party trackers.** No Google Analytics, no Plausible widget embedded in the page, no Cloudflare Web Analytics beacons.
- If analytics are ever added, they must be privacy-respecting and server-side only (e.g. the host's access logs, aggregated). Nothing that places a cookie or beacon in the reader's browser.
- **No fonts hosted by third parties.** Self-host or use system fonts.

This is a hard rule. It's easier to enforce by never adding the first tracker than by auditing a growing pile.

## Open decisions

Dated list of choices deferred. Each entry: what, why deferred, when to revisit.

- **Fonts.** Deferred until the first design pass. System fonts by default; only add a webfont (self-hosted — see §Analytics and privacy) if the design genuinely needs one.
- **Analytics.** Starting with none. Revisit only if there's a specific question worth answering (e.g., "is anyone reading this?") that no other signal can answer.
- **DNS registrar.** Record the registrar and nameserver setup once the domain is pointed at the host.
- **Host.** Pick a static host at adoption time; the framework only assumes "static, with a way to set response headers" (see §Hosting and domain).
