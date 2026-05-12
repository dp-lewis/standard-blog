# Claude (and other agents)

Instructions for any agent — AI or human — working in this repo.

## Orientation

This repo is a **standards framework** for building a content-first blog — the docs, rubrics, review agents, and deterministic gates, without the site itself. The eventual site is scaffolded *inside* this repo (Astro + MDX + TypeScript strict + plain CSS, static-hosted). Until then, parts of these docs describe a stack and a deployment that don't exist yet; treat those as the spec the site must meet, written in the present tense on purpose. Identity is left as placeholders (`example.com`, `mail@example.com`); host/domain/CI specifics are flagged as decisions to make at adoption time. See [`ADOPTING.md`](ADOPTING.md).

The repo-level docs are the contract; read them before making non-trivial changes. All standards docs live in [`docs/`](docs/). **Read in this order:**

1. [`docs/VISION.md`](docs/VISION.md) — what the blog is, who it's for, the editorial bar.
2. [`docs/TECHNICAL.md`](docs/TECHNICAL.md) — stack, layout, content model, conventions.
3. [`docs/QUALITY.md`](docs/QUALITY.md) — how quality is enforced: portable tooling is the gate, AI review is advisory.
4. [`docs/STANDARDS.md`](docs/STANDARDS.md) — the map: every quality dimension, the bar, what enforces it, where the gaps are.
5. [`docs/WEB_STANDARDS.md`](docs/WEB_STANDARDS.md) — targets the rendered site must meet: performance, a11y, SEO, security headers.
6. [`docs/SECURITY.md`](docs/SECURITY.md) — security policy: stance, technical measures, dependency policy, secret handling, disclosure.
7. [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) — editorial rubric: voice, structure, corrections policy, pre-publish checklist.
8. [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md) — code conventions: TypeScript strict, file placement, script patterns, comments, logic placement.
9. [`docs/DESIGN.md`](docs/DESIGN.md) — visual direction: personality, typography, whitespace, colour, photography, what to avoid.
10. [`docs/DECISIONS.md`](docs/DECISIONS.md) — dated log of non-obvious decisions and their rationale.

If a change contradicts one of those docs, update the doc first (with the change's rationale) before making the change. The docs are load-bearing.

## Non-negotiables

These are hard rules, pulled together for convenience. Original source in parentheses.

- **No third-party trackers or remote fonts.** Ever. (TECHNICAL: Analytics and privacy)
- **Slugs are immutable** once a post is published. URL changes are done via redirects, not slug edits. (TECHNICAL: Content model)
- **No engagement surfaces** on the page — no comment counts, view counts, reaction widgets. (VISION: Non-goals)
- **Portable tooling before Claude-specific tooling** wherever a portable option exists. Skills are for subjective work only. (QUALITY: Two layers)
- **Layer 1 checks block merges; Layer 2 AI review is advisory, never blocking.** (QUALITY: Interaction rules)
- **Drafts are fine.** Posts stay `draft: true` until they clear the bar. No pressure to ship. (VISION: Cadence and bar)
- **Core reading requires no JavaScript.** Posts, navigation, and feed all work with JS disabled. JS is for enhancement only. (WEB_STANDARDS: Progressive enhancement)
- **WCAG 2.2 AA is the accessibility baseline** on every published page, with AAA contrast targets for body text. (WEB_STANDARDS: Accessibility)
- **Lighthouse ≥ 95** on Performance, Accessibility, Best Practices, and SEO, measured on slow-4G mobile. (WEB_STANDARDS: Performance)

## Working style

- **Plan before implementing non-trivial changes.** Use `/plan` mode or equivalent; get agreement on approach before editing.
- **Ask before destructive or shared-state actions.** Force-pushes, rewriting history, dropping files, anything that affects the deployed site.
- **Prefer editing existing files to creating new ones.** Don't add docs, helpers, or abstractions that aren't earning their keep.
- **Keep dependencies minimal.** Every new dependency is a decision with a reason, recorded in the PR or commit.
- **Logic belongs in scripts unless it needs human-language judgement.** If a skill is doing something a deterministic check could do, promote it to Layer 1.

## Definition of done

A file isn't done — and shouldn't be committed — until each of these has been actively considered. Treat the standards docs as a contract to audit against, not input to weigh.

- **Does it match the project's stated standards?**
  - Code: TS strict (`docs/TECHNICAL.md`). Applies to *all* code, including build scripts.
  - Posts: `docs/CONTENT_GUIDE.md`.
  - Docs: no contradictions with `docs/VISION.md` / `docs/TECHNICAL.md` / `docs/STANDARDS.md` / `docs/WEB_STANDARDS.md`.
- **Is it tested?** Any Layer 1 gate, and any logic where silent breakage would be costly, needs a regression test — not just a manual check. Manual check verifies *now*; tests survive *the refactor*.
- **Did `docs/STANDARDS.md` change?** New gate, new rubric, gap closed → update the map. Otherwise the map lies.
- **Did any other standards doc change?** If the work moves the bar (new convention, new gate, new exemption), update the source-of-truth doc, not just the new file.
- **Are dependencies minimal?** Every new dep is a decision with a recorded reason.

The absence of friction is not the absence of obligation. If a project says "TypeScript strict" and you're tempted to write JS because "scripts are usually JS," the answer is always TS — stop and convert.

## Commits

- Run `npm run check` before every commit. Fix all failures first; never commit with a failing suite. (Today `check` covers format, lint, typecheck, the test suite, `check:rubrics`, and `npm audit`. The site-scanning gates and `build` join it once the site is scaffolded — see `docs/STANDARDS.md`.)
- One logical change per commit.
- Imperative subject, under ~70 chars.
- Body explains *why* when it's not obvious from the diff.
- No co-author lines for human contributors; AI-assisted commits may include a `Co-Authored-By` trailer.
- Never skip hooks (`--no-verify`) without explicit reason recorded in the body.

## Quality checklist for a post

Before merging a post to `main` (the gate names below are reserved in `docs/TECHNICAL.md`; some don't exist until the site is built):

- [ ] `npm run check` passes (once built: build, link-check, image-check, spellcheck, a11y-basic, metadata-check).
- [ ] Frontmatter has: `title`, `date`, `summary`, `tags`, `draft: false`.
- [ ] Filename (= slug) is kebab-case and final. (It can never change.)
- [ ] Images have alt text; external images are mirrored locally if at risk of rot.
- [ ] Links are live and point to the canonical source where possible.
- [ ] Post has been read out loud once, or scanned via the `post-reviewer` rubric, before merge.
- [ ] Post has been reviewed against `docs/CONTENT_GUIDE.md`'s editorial checklist.

Layer 2 review (`post-reviewer`, `voice-check`) is recommended but not required. See `docs/QUALITY.md`.

## What NOT to do

- Don't add analytics, fonts, or scripts hosted by third parties.
- Don't rename a published slug. Add a redirect if the URL needs to change.
- Don't introduce a CSS framework (Tailwind, etc.) without first updating `docs/TECHNICAL.md` with the reason.
- Don't silently rewrite a post after publication. Use a visible correction note for substantive changes; bump the `updated` field for material revisions.
- Don't write logic into a Claude skill that could be a plain script.
- Don't commit drafts with `draft: false` unless they actually pass the editorial bar.
