# Examples

Sample content from the reference implementation — **illustrative only, not part of the framework**.

- `content/posts/*.mdx` — real published posts, showing the post frontmatter and MDX conventions from `docs/TECHNICAL.md` §Content model and the voice in `docs/CONTENT_GUIDE.md`.
- `content/videos/*.mdx` — video entries, same idea.

When you scaffold the site, content lives under `src/content/posts/` and `src/content/videos/` (per `docs/TECHNICAL.md`), not here. Use these as a reference for shape and tone, or as fixtures while building the editorial gates — then delete this directory, or keep a couple of entries as a smoke-test corpus. Nothing in `npm run check` reads from here.
