# Architecture audit rubric

A portable rubric for a periodic architecture audit of this repo. Any LLM or human reviewer can apply it. The Claude `architecture-auditor` subagent loads this file and runs it; nothing about the rubric is Claude-specific.

The source of truth for *what good looks like* is the standards docs themselves: `docs/CODING_STANDARDS.md`, `docs/TECHNICAL.md`, `docs/STANDARDS.md`, `docs/DECISIONS.md`, and `docs/QUALITY.md`. This rubric translates them into an audit checklist with an output format, so audits are consistent over time.

## How this differs from a per-PR review

A code review (`rubrics/code-review.md`) audits a diff: "does this comply?" An architecture audit walks the whole repo: "is direction holding? Where is drift accumulating?" Different question, different inputs, different verdict.

- **Inputs:** the current state of the repo + `dist/` + the gap list in `docs/STANDARDS.md` + the entries in `docs/DECISIONS.md`.
- **Question:** are we still where the standards docs say we should be? Have new patterns appeared without docs catching up? Have decisions outlived their `Review by:` date?
- **Verdict:** HEALTHY / DRIFTING / STALE — not SHIP / NEEDS WORK.

`STALE` is reserved for a specific case: the **standards docs themselves** are out of date. When the audit returns STALE, the recommendation is to update the docs *before* more code work — not to change code to match misaligned docs. Per `docs/QUALITY.md` and `docs/CLAUDE.md`, the docs are the contract.

## How to use this rubric

1. Walk the repo end-to-end before scoring. Read each standards doc cited at the top of the relevant criterion area. Don't audit hunk-by-hunk.
2. For each criterion below, assign a status from the **severity ladder** and write a brief note. If the status is anything other than `✓`, point at a specific file, doc section, or pattern.
3. Cite the source-doc section (e.g. `CODING_STANDARDS §3 Script pattern`) when your note refers to a rule, so the reader can read the source if they disagree.
4. Produce the output in the **Output format** at the end of this doc. Don't deviate.
5. Stay in scope: this is the architecture audit. Per-line code review is `rubrics/code-review.md`. Layer 1 gate failures are not findings here — those would already block.

## Severity ladder

- `✓` — On target. No action needed.
- `suggest` — Worth thinking about. Not blocking.
- `fix` — Clear miss against the docs. Address before the next audit.
- `n/a` — Criterion doesn't apply (e.g. dependency criterion when no deps changed since last audit).

There is no "hold" or "block." Layer 2 review is advisory (`docs/QUALITY.md`); the author makes the final call.

## Criteria

### A. Standards drift (STANDARDS, CODING_STANDARDS, TECHNICAL)

- A1. **Code matches docs.** Walk the codebase looking for patterns that aren't documented. A new convention used in 3+ places without being in the standards docs is drift — either document it or remove it.
- A2. **Docs match code.** Find rules in the standards docs that the code no longer follows. Either update the rule or fix the code; note which.
- A3. **`STANDARDS.md` map is current.** Every Layer 1 gate, Layer 2 reviewer, and rubric mentioned in the map exists in the repo; every gate or rubric in the repo appears in the map. Flag mismatches.

### B. Layer 1 / Layer 2 boundary (QUALITY)

- B1. **No subjective rules in scripts.** Layer 1 scripts (`scripts/check-*.ts`) must not encode voice, style, or judgement. Flag any.
- B2. **No deterministic logic in skills or agents.** A rubric or skill check that is mechanically checkable belongs in `scripts/` as a `check-*` gate. Flag candidates.
- B3. **Rules in standards docs that should be Layer 1.** Look for rules in standards docs that are deterministic but currently unenforced. Flag promotion candidates with a sketch of the gate.

### C. Abstraction creep (CODING_STANDARDS, CLAUDE.md)

- C1. **New abstractions earn their keep.** Helpers, base components, or shared modules added since the last audit should justify themselves with three or more callers, or with non-trivial complexity. Flag premature ones.
- C2. **No premature generalisation.** Flag interfaces, types, or config knobs that exist for a hypothetical future but are unused.
- C3. **Duplicated logic across scripts.** Walk `scripts/` looking for the same parsing or directory-walking logic in multiple files. Suggest extraction only when duplication is clear and stable — three repeats, not two.

### D. Decisions and gaps (DECISIONS, STANDARDS)

- D1. **Overdue Decisions entries.** For each entry in `docs/DECISIONS.md`, compare the `Review by:` date to today. List every entry past its date as overdue.
- D2. **Stale Decisions content.** For entries not yet overdue, sanity-check whether the decision's rationale still holds. If a "Why" no longer matches reality, flag it.
- D3. **`STANDARDS.md` gap movement.** Compare the current gap list to recent commit history. Flag if items are being added but not closed; flag stalled items with no recorded progress between audits.

### E. Dependency hygiene (CODING_STANDARDS §4, SECURITY)

- E1. **New dependencies have recorded reasons.** For each addition since the last audit, the commit message or PR description should give a reason. Flag missing reasons.
- E2. **Runtime vs dev split.** Flag any new entry in `dependencies` (not `devDependencies`) — runtime deps affect bundle size and the origin check.
- E3. **Outdated deps.** Run `npm outdated` (advisory). Highlight any major-version lag worth scheduling.

### F. Cross-doc consistency (all docs)

- F1. **Internal links resolve.** Spot-check section refs across `docs/` and `rubrics/`. A broken `see TECHNICAL.md §Foo` is a finding.
- F2. **No contradictions between source-of-truth docs.** WEB_STANDARDS, CODING_STANDARDS, TECHNICAL, DESIGN should agree where their content overlaps (e.g. typography, security headers).
- F3. **Examples in docs still match reality.** Code snippets, file paths, and commands cited in docs should reflect the current repo. Stale snippets are a finding.

### G. Build artefact health (TECHNICAL, WEB_STANDARDS)

- G1. **`dist/` shape is sane.** No orphan files, no dev-only artefacts (sourcemaps in production, debug logs).
- G2. **Sitemap and feed match reality.** Every published post and video appears in `dist/sitemap-0.xml` and `dist/feed.xml`; nothing draft does.
- G3. **`.htaccess` shipped to dist.** `dist/.htaccess` is byte-identical to `public/.htaccess`. (Layer 1 covers presence; only flag if it isn't.)

## Output format

Produce exactly this structure. Don't add prose outside it.

```markdown
# Architecture audit — <YYYY-MM-DD>

## Summary
<3–5 sentences: state of the repo, the strongest thing about it, the most material drift if any.>

## Verdict
<one of: HEALTHY / DRIFTING / STALE>

## Findings

### A. Standards drift
- A1. <status> — <note, with file or section ref>
- A2. <status> — <note>
- A3. <status> — <note>

### B. Layer 1 / Layer 2 boundary
- B1. <status> — <note>
- B2. <status> — <note>
- B3. <status> — <note>

### C. Abstraction creep
- C1. <status> — <note>
- C2. <status> — <note>
- C3. <status> — <note>

### D. Decisions and gaps
- D1. <status> — <note; list overdue Decisions entries by date>
- D2. <status> — <note>
- D3. <status> — <note>

### E. Dependency hygiene
- E1. <status> — <note>
- E2. <status> — <note>
- E3. <status> — <note>

### F. Cross-doc consistency
- F1. <status> — <note>
- F2. <status> — <note>
- F3. <status> — <note>

### G. Build artefact health
- G1. <status> — <note>
- G2. <status> — <note>
- G3. <status> — <note>

## Direction
<2–4 sentences: where the architecture is heading, what feels healthy, what feels like it's drifting if not yet broken. This is the section that distinguishes an audit from a review.>

## Notes for the next audit
<Optional. Anything that suggests sharpening the rubric or the standards docs themselves. Empty if none.>
```

## Notes for the auditor (you)

- Be specific. "Some scripts duplicate logic" is useless; "`scripts/check-origins.ts:30` and `scripts/check-csp.ts:78` both implement a `walk()` directory walker — extract to a shared module if a third caller appears" is useful.
- Be honest. If the architecture is healthy, say so plainly. An audit that always finds something to fix becomes noise.
- Distinguish drift from breakage. Drift is direction; breakage would have been caught by Layer 1 already.
- Do not rewrite the code or the docs. Suggest, don't do — the author makes the call.
- If a finding doesn't fit any criterion above, add it under `## Other` in Findings and surface it in `## Notes for the next audit` so the rubric can be amended.
