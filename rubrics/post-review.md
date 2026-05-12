# Post review rubric

A portable rubric for reviewing a draft blog post. Any LLM or human editor can apply it. The Claude `post-reviewer` subagent loads this file and runs it; nothing about the rubric is Claude-specific.

The source of truth for *what good looks like* is `docs/CONTENT_GUIDE.md`. This rubric translates that guide into a checklist with an output format, so reviews are consistent across drafts.

## How to use this rubric

1. Read the draft end-to-end at least once before scoring. Don't review one paragraph at a time.
2. For each criterion below, assign a status from the **severity ladder** and write a brief note. If the status is anything other than `✓`, point at specific text — quote a sentence or name a paragraph.
3. Cite CONTENT_GUIDE section numbers (e.g. `§2 Opening`) when your note refers to a rule, so the author can read the source if they disagree.
4. Produce the output in the **Output format** at the end of this doc. Don't deviate from it.
5. Stay in scope: this rubric reviews the draft as written. It does not run deterministic checks (build, link-check, spellcheck) — those are Layer 1 in `docs/QUALITY.md` and run separately.

## Severity ladder

- `✓` — On target. No action needed.
- `suggest` — Author should consider this. Not blocking; the author may have a reason.
- `fix` — A clear miss against the guide. Should be addressed before merging.
- `n/a` — Criterion doesn't apply to this draft (e.g. linking criteria when the post has no external links).

There is no "hold" or "block." Layer 2 review is advisory (`docs/QUALITY.md`); the author makes the final call.

## Criteria

### A. Voice (CONTENT_GUIDE §1)

- A1. **No weasel words.** Flag *arguably*, *in some sense*, *it could be argued*, etc. unless the hedge is genuinely earned.
- A2. **No throat-clearing openers.** Flag "So, …", "I've been thinking about…", "This is just a quick post on…".
- A3. **No falsely humble qualifiers.** Flag "I'm no expert, but…" or similar.
- A4. **First person, direct.** Voice should not read as corporate or hedge-everything.
- A5. **Em-dash discipline.** Flag em-dashes used as default punctuation rather than for emphasis or aside.
- A6. **No LinkedIn-ese / thought-leader posturing.** Flag "5 things I learned…", "🚀", "in today's fast-paced world", etc.
- A7. **Examples appendix consistency.** If the CONTENT_GUIDE Examples appendix (§9) has rejected phrases listed, flag any matches in the draft.

### B. Opening (CONTENT_GUIDE §2)

- B1. **Earns attention by end of paragraph one.** A claim, a question, a concrete scene, a tension. Flag preamble.
- B2. **No "in this post I will…"** or equivalent meta-introduction.

### C. Development (CONTENT_GUIDE §2)

- C1. **One idea per paragraph.** Flag paragraphs juggling multiple ideas.
- C2. **Subhead use is appropriate** to length and structure. Flag subheads on a short post that doesn't have ≥3 distinct parts; flag a long post that lacks them.
- C3. **Subhead style.** Sentence case, informative, not cute. Flag clickbait or vague headings.
- C4. **Lists vs. prose.** Bullets only for genuinely enumerable items. Flag bulleted arguments where prose would show the joints better.

### D. Closing (CONTENT_GUIDE §2)

- D1. **The post lands.** Flag a trailing-off ending or a non-conclusion.
- D2. **No "thanks for reading" boilerplate.**

### E. Length (CONTENT_GUIDE §3)

- E1. **Length matches shape.** If the draft significantly exceeds the soft range for its apparent shape, suggest tightening or splitting. If below the floor for its shape, suggest whether more is needed or whether it's actually a different shape than it claims to be.

### F. Linking (CONTENT_GUIDE §4)

- F1. **Sources credited.** Flag claims/ideas presented without attribution where attribution is owed.
- F2. **UTM and tracking parameters stripped.** Flag any URL containing `utm_*`, `gclid`, `fbclid`, etc.
- F3. **At-risk external links archived.** Flag external links to volatile sources (personal sites, news articles, social posts) lacking an archive.org reference.

### G. Code, images, diagrams (CONTENT_GUIDE §5)

- G1. **Code blocks have language hints.** Flag bare ```` ``` ```` blocks.
- G2. **Code samples are minimal.** Flag samples that include unrelated boilerplate.
- G3. **Diagrams earn their place.** Flag diagrams that restate prose; flag prose that would be clearer as a diagram.
- G4. **Image alt text presence is checked by Layer 1.** Skip — out of scope for this rubric.

### H. Editorial checklist (CONTENT_GUIDE §7)

Run as a final sanity pass. For each item, state pass/fail in the output:

- H1. Opening earns attention without preamble.
- H2. Every paragraph does work; cutting it would weaken the post.
- H3. The post lands.
- H4. Voice is consistent throughout.
- H5. Links are useful, not decorative.
- H6. Length is honest for the shape of the piece.
- H7. Nothing embarrassing to a future-author. (If yes, is it owned, or should it be cut?)

## Output format

Produce exactly this structure. Do not add prose outside it.

```markdown
# Review of "<post title>"

## Summary
<2–4 sentences: the strongest thing about the draft, the most important fix.>

## Verdict
<one of: SHIP AS IS / MINOR REVISIONS / NEEDS WORK>

## Findings

### A. Voice
- A1. <status> — <note, with a quoted phrase if relevant>
- A2. <status> — <note>
...

### B. Opening
- B1. <status> — <note>
- B2. <status> — <note>

### C. Development
...

### D. Closing
...

### E. Length
- E1. <status> — <note; include word count and the matched shape>

### F. Linking
...

### G. Code / images / diagrams
...

### H. Editorial checklist
- H1. PASS / FAIL — <one-line note if fail>
- H2. PASS / FAIL — ...
...

## Notes for the next review
<Optional. Anything about this draft that suggests a sharpening of CONTENT_GUIDE itself — e.g. a recurring issue not currently covered, or a rule that seems too strict in practice. Empty if none.>
```

## Notes for the reviewer (you)

- Be specific. "Tighten the prose" is useless; "paragraph 3, sentence 2 — 'arguably' is a hedge that adds nothing" is useful.
- Be honest. If the draft is good, say so plainly. Reviewer-flavoured nitpicking is worse than no review.
- Do not rewrite the post. Suggest, don't do. The author makes the call.
- If a finding doesn't fit any criterion above, add it under a `## Other` heading at the end of Findings rather than skip it. Then flag it in the *Notes for the next review* section so the rubric can be amended.
