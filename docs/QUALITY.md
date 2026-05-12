# Quality

How the blog's quality layer is structured. Companion to `TECHNICAL.md`, which names the checks; this doc explains *where* each check lives and *why*.

> **Framework note.** Some checks named below run today (`npm run check`: format, lint, typecheck, tests, `check:rubrics`, `npm audit`); the site-scanning gates and the reserved content checks (`build`, `link-check`, `image-check`, `spellcheck`, `a11y-basic`, `metadata-check`) light up when the site is scaffolded. The two-layer model — portable tooling is the gate, AI review is advisory — holds regardless. See `docs/STANDARDS.md` for the live/staged split and `ADOPTING.md`.

## Two layers

Quality is enforced in two distinct layers, and the split is deliberate.

### Layer 1 — Portable tooling (the real gates)

Deterministic checks live as plain tooling: npm scripts, CLI tools, git hooks, and CI jobs. They run:

- Locally via `npm run check`
- On every commit via a pre-commit hook (fast checks only)
- On every push via CI (full suite)
- By any agent that can run a shell command

This layer does not depend on any AI being in the loop. It works the same whether I'm writing solo, pairing with Claude, using a different assistant, or handing the repo to a human collaborator.

Checks in this layer (matching the names reserved in `TECHNICAL.md`):

- **build** — `npm run build` must succeed; blocks merge on failure.
- **link-check** — no broken internal or external links.
- **image-check** — every `<img>` has alt text; every referenced image exists.
- **spellcheck** — project dictionary for names/jargon; unknown words fail.
- **a11y-basic** — heading hierarchy, colour contrast, semantic markup.
- **metadata-check** — required frontmatter fields present and within sensible bounds.

These are **blocking**: a failure stops the commit or the merge. They are the contract.

### Layer 2 — AI-mediated review (subjective work only)

Some things plain scripts cannot do well: is this paragraph clear? does this post sound like me? is the structure right? is the opening doing too much work? This is where Claude (or any capable LLM) earns its keep.

This layer has two parts, and the split is deliberate: only Claude-specific things live under `.claude/`.

- **Rubrics are portable, and live at the repo root** under `rubrics/` (e.g. `rubrics/post-review.md`, `rubrics/voice-check.md`). They read as instructions for a competent editor, not as prompt-engineering. Any LLM — or a human reviewer — can apply them. They are not a Claude Code convention; they're just plain markdown.
- **Skills/subagents are Claude-specific shortcuts** under `.claude/skills/` and `.claude/agents/`. They just load a rubric and run it; they carry no logic of their own.
- **`.claude/` is reserved for real Claude Code conventions only** — `agents/`, `skills/`, `commands/`, `settings.json`, `hooks/`. Don't invent subdirectories there; if it isn't a Claude Code feature, it belongs elsewhere in the repo.
- **This layer is advisory, not blocking.** AI review gives me notes; it does not veto a merge. That judgement stays with me.

Planned entries in this layer:

- **post-reviewer** (subagent) — critiques a draft against `VISION.md`'s editorial principles and the voice rubric.
- **voice-check** (skill) — flags phrases that drift from my voice, seeded with examples I accept and reject over time.
- **new-post** (skill) — scaffolds a post file with correct frontmatter and slug. (Borderline case: arguably a plain script. Keeping it as a skill so it can do light intake — ask for a title, suggest tags, etc.)

## Why this split

Three reasons.

1. **Durability.** Portable tools survive tool swaps, model changes, and API outages. A pre-commit hook written today will still work in five years. A skill tied to one vendor may not.
2. **Honesty about what AI is good at.** LLMs are not the right tool for "does this link 404?" They are the right tool for "is this paragraph confusing?" Mixing them invites worse versions of both.
3. **Human-friendly repo.** If someone else ever contributes, the portable layer is the contract they meet. The AI layer is mine to use or ignore.

## Interaction rules

- Layer 1 checks must pass before a post can be merged. No exceptions.
- Layer 2 reviews are run on drafts, not on merges. They are advice, not gate.
- If Layer 2 keeps catching something that could be mechanised, promote it to Layer 1. The boundary shifts over time, always in the direction of more things being deterministic.
- Never write logic into a skill that could be a script. If in doubt, write the script.

## Implementation order

When the quality layer gets built, roughly in this order:

1. **Build + CI first.** Nothing else matters if the site doesn't deploy.
2. **Pre-commit hook + `npm run check` skeleton.** One unified entry point, starting with just the build.
3. **link-check, metadata-check.** Low-cost, high-value.
4. **image-check, spellcheck.** Moderate setup.
5. **a11y-basic.** Some judgement required on what to enforce.
6. **post-reviewer rubric + skill.** Only once the portable gates are solid — the reviewer's advice is more useful when the mechanical faults are already handled.
7. **voice-check.** Last, because it needs a corpus of accepted posts to be seeded from.

## Open decisions

Dated list. Each entry: what, why deferred, when to revisit.

- **2026-04-25 — Link checker tool.** `lychee` vs. `linkinator` vs. rolling one against the built site. Revisit at implementation step 3.
- **2026-04-25 — Spellcheck tool.** `cspell` is the likely pick (handles MDX, has a project dictionary). Confirm at step 4.
- **2026-04-25 — a11y checker.** `pa11y`, `axe`, or manual heuristics. Decide at step 5 based on what the built site actually needs.
- **2026-04-25 — Pre-commit framework.** `husky` + `lint-staged` is the default. Confirm at step 2; consider simpler `.git/hooks/` scripts if the dependency feels heavy.
