---
description: Run the architecture audit (architecture-auditor subagent) against the current state of the repo
---

Run the architecture audit for david-lewis.com.

Use the Agent tool to spawn the `architecture-auditor` subagent (subagent_type: "architecture-auditor"). Pass any text the user typed after the slash command as the agent's prompt; if the user typed only `/audit-architecture` with no arguments, instruct the agent: "Run a full architecture audit against the current state of the repo. Apply every criterion in `rubrics/architecture-audit.md`."

When the agent returns, output its audit markdown verbatim to the user with no additional commentary.
