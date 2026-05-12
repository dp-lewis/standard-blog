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

