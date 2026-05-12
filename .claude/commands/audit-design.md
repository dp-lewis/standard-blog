---
description: Run the design audit (design-auditor subagent) against the current rendered site
---

Run the design audit for david-lewis.com.

Use the Agent tool to spawn the `design-auditor` subagent (subagent_type: "design-auditor"). Pass any text the user typed after the slash command as the agent's prompt; if the user typed only `/audit-design` with no arguments, instruct the agent: "Run a full design audit against the current rendered site. Generate fresh screenshots if `.audit/screenshots/` is missing or stale. Apply every criterion in `rubrics/design-audit.md`."

When the agent returns, output its audit markdown verbatim to the user with no additional commentary.
