# Coding standards

Conventions for all code in this repo: scripts, components, config, and build tooling. TypeScript strict is the baseline everywhere.

> **Framework note.** Today the repo holds gate scripts under `scripts/` but no site code. §7 (Astro-specific conventions) and §8 (CSS conventions) apply once the site is scaffolded; §1's "`tsconfig.json` extends `astro/tsconfigs/strict`" becomes true at that point — until then `tsconfig.json` is a standalone strict config. Everything else (§2–§6) applies now.

## §1 Language and tooling

- **TypeScript everywhere.** `tsconfig.json` extends `astro/tsconfigs/strict`. This applies to all scripts under `scripts/`, Astro components, page routes, and our own config (e.g. `astro.config.ts`). No `// @ts-ignore`. The single tolerated exception is `eslint.config.js` — ESLint's flat config supports TypeScript only via the `jiti` peer, which would add a runtime dependency for one file. The cost outweighs the consistency gain; document it as the exception, don't introduce the dep.
- **Prettier** for formatting. Run `npm run check:format` to verify, `npm run format` to fix. The config is authoritative; don't override it inline.
- **ESLint** for linting. Flat config (`eslint.config.js`): `@eslint/js` + `typescript-eslint` + `eslint-plugin-astro`. Run `npm run check:lint` to verify, `npm run lint` to fix.
- **`astro check`** for Astro-specific type checking (`npm run check:typecheck`). Runs in addition to, not instead of, the TypeScript compiler.

## §2 File placement and naming

- `scripts/` — Layer 1 gate scripts and Layer 2 audit support tools. One concern per file; `kebab-case.ts`. Tests live alongside: `check-origins.ts` / `check-origins.test.ts`. Gates start `check-` (run by `npm run check`); audit tools that produce non-blocking artefacts for an auditor start `audit-` (e.g. `audit-screenshots.ts`).
- `scripts/lib/` — shared utilities imported by scripts (e.g. `walk.ts`). Not directly runnable; no CLI guard; tests live alongside.
- `src/layouts/` — Astro layout components. `PascalCase.astro`.
- `src/pages/` — Astro page routes. `kebab-case` directories and files, matching the URL slug.
- `src/content/posts/` — MDX posts. Filename is the slug; immutable once published.
- `src/styles/` — Global CSS only. Component-scoped styles live in the `.astro` file.
- `docs/` — Standards and policy docs. No code.
- `rubrics/` — Portable review rubrics. No code.

## §3 Script pattern (Layer 1 gates)

Layer 1 scripts follow a consistent pattern so they are both runnable from the CLI and importable in tests:

```ts
// Exported pure function — the testable core
export function check(distDir: string): CheckResult { … }

// CLI guard — only runs when this file is the entry point
const isCLI =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const result = check('dist');
  if (result.violations.length > 0) {
    console.error('check:name — <description of failure>');
    // … list violations …
    process.exit(1);
  }
  console.log(`✓ check:name — <summary of what passed>.`);
}
```

- Export the core logic; keep it pure and testable.
- Use the `isCLI` guard, not `if (require.main === module)` (ESM).
- Exit with code `1` on failure, `2` on usage/environment error (e.g. missing `dist/`).
- Error messages cite the relevant doc: `see docs/VISION.md`.
- Node built-ins use the protocol form: `node:fs`, `node:path`, `node:url`, `node:process`.

## §4 Dependencies

- Every new dependency needs a recorded reason (PR description or commit body). "It was useful" is not a reason.
- Prefer Node built-ins over npm packages for scripts. Check `node:fs`, `node:path`, `node:url` before reaching for a library.
- Dev dependencies for code quality tooling are fine. Runtime dependencies for the generated site are scrutinised hard — they affect bundle size and the third-party origin check.
- `npm audit --audit-level=high` runs in CI. High and critical CVEs block the build.

## §5 Comments

Default: no comments. Add one only when the **why** is non-obvious — a hidden constraint, a workaround for a specific bug, a subtle invariant. If removing the comment wouldn't confuse a future reader, don't write it.

What not to write:
- What the code does (the code already says that).
- Who wrote it or when (that's git blame).
- References to the current task or PR (those belong in the commit message).
- Multi-line block comments explaining a function's behaviour.

The single-line comment at the top of `check-origins.ts` is the right model: it names the invariant, the exceptions, and where to read more — all things that aren't obvious from the code.

## §6 Logic placement

- If a check can be expressed as a deterministic script, it goes in `scripts/` as a Layer 1 gate.
- If a check requires human-language judgement (is this clear? does this sound right?), it belongs in a rubric under `rubrics/` and optionally a skill/agent under `.claude/`.
- Never write logic into a Claude skill that could be a script. The boundary shifts over time, always toward more things being deterministic.

## §8 CSS conventions

- **Design tokens for all non-contextual values.** Spacing, colour, type scale, line height, border radius, and font family all have tokens in `src/styles/tokens.css`. Use them. Raw `rem` values in component styles are a defect unless they are clamp floors/midpoints with no matching token.
- **`em` values are intentionally contextual** — they scale relative to the element's font size and should stay as raw `em`. Do not replace them with tokens.
- **Typeface assignments follow `docs/DESIGN.md`.** The table of roles (post title, lead paragraph, body copy, etc.) is the source of truth. If a CSS rule assigns `font-family` to a role not listed, or assigns the wrong typeface to a role that is listed, that is a defect. Changing a role requires updating `docs/DESIGN.md` first.
- **Mobile-first CSS.** All base styles target the smallest viewport; `min-width` media queries add enhancement. `max-width` queries are disallowed (Stylelint enforces this).
- **BEM naming.** Block, element, modifier pattern enforced by Stylelint. No utility classes; no scoped overrides of global classes.

## §7 Astro-specific conventions

- Layout props use TypeScript interfaces, not inline types: `interface Props { … }`.
- `BaseLayout.astro` is the single layout wrapper. All pages import it.
- Content schema lives in `src/content.config.ts` and uses Zod. Schema changes need a reason.
- `build.inlineStylesheets: 'never'` is set in `astro.config.ts` to keep the CSP strict. Don't override it.
- No JavaScript in layouts or pages unless it's strictly enhancement (progressive enhancement rule from `WEB_STANDARDS.md`). Core reading — posts, navigation, feed — must work with JS disabled.
