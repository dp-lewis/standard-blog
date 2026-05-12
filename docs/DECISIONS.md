# Decisions

A dated log of non-obvious decisions — things that might look wrong to a future reader, or that we might want to revisit. Each entry records what was decided, why, the tradeoff, the trigger condition for reconsideration, and a hard review-by date.

Each entry uses these fields:

- **Decision** — what was decided.
- **Why** — the rationale, in enough detail that the future reader can judge whether it still holds.
- **Tradeoff** — what was given up. Decisions without tradeoffs are usually under-examined.
- **Revisit when** — the trigger condition. Subjective; reads as prose.
- **Review by** — an ISO month (e.g. `2027-05`). The architecture audit flags any entry past this date as overdue. Pick the latest plausible point at which the decision still feels current — not a deadline, a smoke alarm.

For domain-specific open decisions (performance targets, tooling choices, etc.), see the open-decisions sections at the bottom of each standards doc.

This file is reset for the framework: it carries only the standing decisions baked into the framework itself. The reference implementation made further decisions — a privacy-preserving YouTube facade, Open Graph link previews, cross-collection tag pages, Medium-canonical for cross-posts, an optional full-bleed post-header colour band — which were illustrative; re-make them (or don't) when the site is scaffolded, and log them here with a real date.

---

## Framework — Stack: Astro + MDX + TypeScript strict + plain CSS

**Decision:** The site is built with [Astro](https://astro.build), posts and videos as MDX, all code in TypeScript strict mode, styling in plain CSS (tokens + BEM, mobile-first) — no Tailwind, no CSS-in-JS, no alternative framework. This is fixed: it's the substance of the framework, not a default to revisit lightly. See `docs/TECHNICAL.md` §Stack.

**Why:** The blog is content-first, mostly static, occasionally wants a component for an interactive demo, and needs to be quick to publish. Astro hits that middle ground — Hugo builds faster but is harder to extend with components; Next.js is more powerful but its server/runtime features are baggage for a static blog. First-class MDX matters for the mixed-format approach in `docs/VISION.md`. TypeScript strict everywhere (including build scripts) and plain CSS keep the dependency surface — and the third-party-origin surface — small, which several gates depend on.

**Tradeoff:** Anyone adopting the framework inherits this stack; it's not a menu. A future project that genuinely wants a different framework should fork the *standards* (the docs and rubrics are largely portable) rather than bend this repo. Plain CSS means no utility-class ergonomics; that's deliberate (`docs/DESIGN.md`, `CLAUDE.md` "What NOT to do").

**Revisit when:** Astro stops being maintained, or a hard requirement appears that it can't meet without significant workarounds. A passing preference for a different tool is not a trigger.

**Review by:** 2028-05.
