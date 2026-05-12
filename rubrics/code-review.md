# Code review rubric

A portable rubric for reviewing code changes in this repo. Any LLM or human reviewer can apply it. The Claude `code-reviewer` subagent loads this file and runs it; nothing about the rubric is Claude-specific.

The source of truth for *what good looks like* is `docs/CODING_STANDARDS.md`. This rubric translates that doc into a checklist with an output format, so reviews are consistent across diffs.

## How to use this rubric

1. Read the full diff end-to-end before scoring. Don't review hunk by hunk.
2. For each criterion below, assign a status from the **severity ladder** and write a brief note. If the status is anything other than `✓`, point at a specific file, line, or snippet.
3. Cite CODING_STANDARDS section numbers (e.g. `§3 Script pattern`) when your note refers to a rule, so the author can read the source if they disagree.
4. Produce the output in the **Output format** at the end of this doc. Don't deviate from it.
5. Stay in scope: this rubric reviews the code as changed. It does not re-audit unchanged code, run tests, or check build output — those are Layer 1 in `docs/QUALITY.md`.

## Severity ladder

- `✓` — On target. No action needed.
- `suggest` — Author should consider this. Not blocking; the author may have a reason.
- `fix` — A clear miss against the standards. Should be addressed before merging.
- `n/a` — Criterion doesn't apply to this diff (e.g. script-pattern criteria when the diff only touches CSS).

There is no "hold" or "block." Layer 2 review is advisory (`docs/QUALITY.md`); the author makes the final call.

## Criteria

### A. Language and tooling (CODING_STANDARDS §1)

- A1. **TypeScript everywhere.** Flag any `.js` or `.mjs` file added or modified. Flag `// @ts-ignore` or `as any` casts unless clearly justified.
- A2. **No inline Prettier overrides.** Flag `// prettier-ignore` unless a specific, known reason exists (e.g. a hand-formatted table).
- A3. **No inline ESLint disables without comment.** Flag `// eslint-disable` lines that lack an explanation of *why*.

### B. File placement and naming (CODING_STANDARDS §2)

- B1. **New files land in the right directory.** Flag a script in `src/`, a component in `scripts/`, a doc in `rubrics/`, etc.
- B2. **Naming conventions followed.** Flag `camelCase` scripts, `lowercase` components, or `PascalCase` page routes.
- B3. **Test file alongside script.** Flag a new `scripts/*.ts` gate that ships without a `scripts/*.test.ts`.

### C. Script pattern (CODING_STANDARDS §3)

- C1. **Core logic exported.** Flag a Layer 1 script whose logic is only reachable via the CLI path (i.e. can't be tested without spawning a subprocess).
- C2. **CLI guard correct.** Flag use of `process.argv[1] === __filename` (CJS pattern) in an ESM file; the correct form uses `import.meta.url`.
- C3. **Exit codes meaningful.** Flag a script that exits `1` on a usage error (should be `2`) or `0` on a known failure.
- C4. **Error messages cite docs.** Flag a failure message that doesn't tell the user where to read more or what to do.
- C5. **Node built-in imports use protocol form.** Flag `import fs from 'fs'` instead of `import fs from 'node:fs'`.

### D. Dependencies (CODING_STANDARDS §4)

- D1. **New dependency has a recorded reason.** Flag a `package.json` change that adds a dependency without a reason in the commit message or PR description.
- D2. **Built-in preferred over package.** Flag a new npm package that wraps something available in `node:*` built-ins.
- D3. **Runtime dep scrutinised.** Flag a new entry in `dependencies` (not `devDependencies`) — runtime deps affect bundle size and the origin check.

### E. Comments (CODING_STANDARDS §5)

- E1. **No what-comments.** Flag comments that describe what the code does rather than why it does it.
- E2. **No task-reference comments.** Flag comments like `// added for issue #123` or `// TODO: remove after migration`.
- E3. **No multi-line block comments** explaining a function's behaviour. Flag them; the code and naming should carry that weight.

### F. Logic placement (CODING_STANDARDS §6)

- F1. **Deterministic logic is a script, not a skill.** Flag logic added to `.claude/skills/` or `.claude/agents/` that could be a plain `scripts/*.ts` gate.
- F2. **Scripts don't encode subjective judgement.** Flag a script that tries to evaluate quality, voice, or style — that belongs in a rubric.

### H. CSS design-system alignment (CODING_STANDARDS §8)

- H1. **Design tokens used for all non-contextual values.** Flag any raw `rem` value in a component style where a token from `tokens.css` exists. Raw `em` values are intentional and should not be flagged.
- H2. **Typeface assignments match `docs/DESIGN.md` roles.** Check every `font-family` declaration in the diff against the typeface role table. Flag any assignment that does not match (e.g. body copy set to serif, or lead paragraph set to sans). Flag any new role that is not in the table — it needs a `docs/DESIGN.md` update first.

### G. Astro conventions (CODING_STANDARDS §7)

- G1. **Layout props use interface.** Flag inline `Props` types in Astro components instead of `interface Props`.
- G2. **No new layout wrappers.** Flag a second layout file unless there's a clear, documented reason `BaseLayout.astro` can't serve the case.
- G3. **No JS in layouts/pages for core reading paths.** Flag a `<script>` tag on a page that would break navigation, post rendering, or the feed if JS is disabled.
- G4. **`build.inlineStylesheets: 'never'` not overridden.** Flag any change to `astro.config.ts` that touches this setting.

## Output format

Produce exactly this structure. Do not add prose outside it.

```markdown
# Code review — <branch or description>

## Summary
<2–4 sentences: what the diff does, the strongest thing about it, the most important fix if any.>

## Verdict
<one of: SHIP AS IS / MINOR REVISIONS / NEEDS WORK>

## Findings

### A. Language and tooling
- A1. <status> — <note, with file:line if relevant>
- A2. <status> — <note>
- A3. <status> — <note>

### B. File placement and naming
- B1. <status> — <note>
- B2. <status> — <note>
- B3. <status> — <note>

### C. Script pattern
- C1. <status> — <note>
- C2. <status> — <note>
- C3. <status> — <note>
- C4. <status> — <note>
- C5. <status> — <note>

### D. Dependencies
- D1. <status> — <note>
- D2. <status> — <note>
- D3. <status> — <note>

### E. Comments
- E1. <status> — <note>
- E2. <status> — <note>
- E3. <status> — <note>

### F. Logic placement
- F1. <status> — <note>
- F2. <status> — <note>

### G. Astro conventions
- G1. <status> — <note>
- G2. <status> — <note>
- G3. <status> — <note>
- G4. <status> — <note>

### H. CSS design-system alignment
- H1. <status> — <note>
- H2. <status> — <note>

## Notes for the next review
<Optional. Anything about this diff that suggests a sharpening of CODING_STANDARDS itself — a recurring issue not currently covered, or a rule that seems too strict in practice. Empty if none.>
```

## Notes for the reviewer (you)

- Be specific. "This could be cleaner" is useless; "`check-headers.ts:42` — the exported function mixes I/O with logic; extract the parse step so it can be unit tested" is useful.
- Be honest. If the diff is solid, say so plainly.
- Do not rewrite the code. Suggest, don't do. The author makes the call.
- If a finding doesn't fit any criterion above, add it under `## Other` in Findings and flag it in *Notes for the next review* so the rubric can be amended.
- Skip Layer 1 checks entirely: don't comment on whether tests pass, lint is clean, or the build succeeds. Those run automatically.
