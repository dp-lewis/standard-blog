# Content guide

The editorial rubric for the blog. Companion to `VISION.md` (which sets the editorial principles) and `QUALITY.md` (which enforces them). This doc is the source of truth for what "good" means on this blog.

The Layer 2 skills named in `QUALITY.md` — `post-reviewer`, `voice-check` — derive their rubrics from sections here. When the reviewer flags something, it should cite the section of this doc it's citing.

This guide *expands* on VISION's editorial principles. It does not duplicate them. Read VISION first.

## 1. Voice

Voice is described by principle because no published posts exist yet to seed examples from. The **Examples appendix** (section 10) grows as posts accumulate; over time the appendix does more work than the principles.

**What the voice is:**

- Direct. Say the thing. If a sentence is hedging, cut the hedge or cut the sentence.
- Concrete over abstract. One real example beats three hypotheticals.
- First person. It's a personal blog.
- Dated and specific over evergreen. "In April 2026 I thought X" ages better than "One might argue X."
- Willing to be wrong. Record predictions; note when they were wrong.
- Short sentences when short works. Longer when the idea genuinely is.

**What the voice isn't:**

- Corporate prose. No "in today's fast-paced world," no "at the end of the day."
- Thought-leader posturing. No "here are 5 lessons I learned."
- Emoji-laden. None on the blog body. If one turns up, it's load-bearing.
- LinkedIn-ese. No "🚀 Excited to share…" — not even ironically.
- Padded. Nothing exists to hit a word count.

**Common traps:**

- Weasel words — *arguably*, *in some sense*, *it could be said that*. Usually a hedge you don't need.
- Throat-clearing openers — "So, …", "I've been thinking about…", "This is just a quick post about…". Cut.
- Falsely humble qualifiers — "I'm no expert, but…". Either you're writing it or you aren't.
- Em-dashes as crutch punctuation. They're fine; don't use one every paragraph.

See the [Examples appendix](#10-examples-appendix) for concrete samples as they accumulate.

## 2. Structure

**Opening.** One sentence earns attention. A claim, a question, a concrete scene, or a tension. Never "In this post I will…" — the reader can see what the post does by reading it.

**Development.** One idea per paragraph. Signpost with subheads only if the post has three or more clearly separate parts; shorter pieces should move through prose transitions. Subheads are navigation aids, not scaffolding.

**Closing.** Land. Don't trail off. If the ending reads like a sigh, the post isn't done. No "thanks for reading" boilerplate.

**Lists vs. prose.** Bullets for genuinely enumerable items. Prose when the items are connected by reasoning — a bulleted argument is an argument with the joints hidden.

**Subheads.** Sentence case. Informative, not clever. A reader scanning only the headings should get the shape of the argument.

## 3. Length

A post is as long as it needs to be. These are calibration ranges, not rules:

- **Short note / learning log:** 200–500 words.
- **Essay / reflection:** 800–2000 words.
- **Technical deep-dive:** 1500+ words.
- **>3000 words:** consider whether it should split into two posts.

If a post clears its range by a lot, that's a signal to cut — or a signal that it's actually a different kind of post than you thought.

## 4. Linking

- Credit sources generously. If an idea came from someone else, link them.
- Strip UTM and tracking parameters from outbound URLs before committing.
- For external links at rot risk, archive via `web.archive.org` and link the archive as a secondary reference. Update the primary link if the original dies.
- `rel="noopener noreferrer"` is handled by the template; author doesn't need to think about it. See `WEB_STANDARDS.md`.

## 5. Code, images, diagrams

- **Code blocks:** hint the language. Keep samples minimal — the smallest thing that demonstrates the point. Use inline `code` for less than three lines.
- **Images:** every image has alt text; decorative images use `alt=""`. Self-host — no hotlinking. See WEB_STANDARDS for format and size rules.
- **Diagrams:** include only when they reduce reader effort more than they add friction. Prose is the default.
- **Cover image:** optional. If used, set `cover` (local path) and `coverAlt` (description) — `coverAlt` is required by the schema when `cover` is set. The cover doubles as the Open Graph preview image (resized to 1200px wide); a post with no cover shares with the default site card. Verify the preview renders correctly before merge — e.g. with [opengraph.xyz](https://www.opengraph.xyz/) or Slack's link unfurl.

## 6. Corrections and updates

Aligns with VISION's "be willing to be wrong in public." The rules:

- **Typo or minor polish:** edit in place silently.
- **Substantive change to content or argument:** bump `updated` in frontmatter; add a dated note at the top or bottom explaining what changed.
- **Fundamentally wrong take:** don't delete or quietly rewrite. Add a correction note. Optionally strike through the original passage so a returning reader can see both.
- **Broken external links:** fix, replace, or annotate. Never silently remove without a note.

## 7. Pre-publish editorial checklist

Subjective checks the author runs before setting `draft: false`. Complements the deterministic gates in `CLAUDE.md`:

- [ ] Opening earns attention without preamble.
- [ ] Every paragraph does work; cutting it would weaken the post.
- [ ] The post lands. It doesn't trail off.
- [ ] Voice is consistent. No passages that sound unlike me.
- [ ] Links are useful, not decorative.
- [ ] Length is honest for the shape of the piece.
- [ ] Nothing embarrassing to a future-me. (If yes — own it or cut it.)

## 8. Using this guide with AI review

The `post-reviewer` subagent loads this doc as its rubric and produces notes citing specific section numbers. Reviewer advice is advisory — the author makes final calls (see `QUALITY.md` on Layer 2).

When the reviewer keeps catching the same kind of issue, that's a signal to tighten the relevant section here. The guide evolves with use.

The `voice-check` skill uses section 1 plus the Examples appendix. It will be most useful once the appendix has accumulated a real corpus.

## 9. Examples appendix

Empty for now. Seeded as posts are published and reviewed.

### 9.1 Accepted — on-voice

Lines from published posts that the reviewer should treat as canonical voice.

*(None yet.)*

### 9.2 Rejected — off-voice

Lines the reviewer should flag. Include a brief note on why.

*(None yet.)*

## 10. Open decisions

Dated list. Each entry: what, why deferred, when to revisit.

- **2026-04-25 — Voice examples.** Appendix empty. Seed after ~3 published posts clear the editorial bar; re-seed the voice-check rubric at that point.
- **2026-04-25 — Post types.** All post types share one rubric. Revisit only if a specific type (e.g. technical tutorials) starts needing its own sub-rubric.
