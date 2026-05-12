# standard-blog

A reusable **standards framework** for building a content-first blog: the docs, rubrics, review agents, and deterministic gates — without the site itself.

It encodes one opinionated stack (Astro + MDX + TypeScript strict + plain CSS, static-hosted) and a two-layer quality model: portable tooling is the gate, AI review is advisory. You scaffold the actual site *inside* this repo; the standards are already there waiting for it.

## What's here

| Path | What it is |
|---|---|
| `docs/` | The standards. `STANDARDS.md` is the map; the rest are the source-of-truth docs it indexes. Read order is in `CLAUDE.md`. |
| `rubrics/` | Portable review rubrics (post, code, architecture, design) — used by the agents and validated by `scripts/check-rubrics.ts`. |
| `.claude/` | Read-only review/audit agents and slash commands that apply the rubrics. |
| `scripts/` | Layer 1 gate scripts and audit tooling. Some run today (`check-rubrics`); the site-scanning ones (`check-origins/headers/csp/meta/weight`, `audit-screenshots`, `build-og`) are wired and tested but inert until a built `dist/` exists. |
| `examples/content/` | Sample posts and videos from the reference implementation — illustrative only, not part of the framework. A real site puts its content under `src/content/`. |
| `CLAUDE.md` | The contract for any agent (AI or human) working in this repo. |
| `package.json` / `tsconfig.json` / `eslint.config.js` / `.prettierrc.json` / `.lighthouserc.json` | The toolchain. `npm run check` runs format → lint → typecheck → tests → `check:rubrics` → `npm audit`. `.lighthouserc.json` and `check:lighthouse` are present but inert (no `dist/` to audit yet). |

## Using it

`npm install && npm run check` should pass on a clean checkout. To turn it into a site, see [`ADOPTING.md`](ADOPTING.md).

The short version: search-and-replace the identity placeholders (`example.com`, `mail@example.com`), scaffold Astro into `src/`, fill in the host/domain/CI specifics the docs leave as placeholders, then wire the inert site gates and `build` into `npm run check` (the names are already reserved in `docs/TECHNICAL.md` and the map in `docs/STANDARDS.md`).
