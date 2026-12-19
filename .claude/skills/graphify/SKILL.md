---
name: graphify
description: Use for explicit Graphify requests and multi-file architecture, caller, dependency or change-impact investigation. Supplement the primary implementation or review skill.
---

# Graphify — structural code questions

Graphify is an optional local tool. This repository ships no Graphify script or config, so follow the installed CLI's own help and install it only when the developer asks.

1. For a single lookup use `rg` and read the source instead of building a graph.
2. For a structural question (callers, dependencies, change impact), build or reuse a graph for this worktree only. Keep its output out of tracked files and check `git status` before committing. Start with the narrowest scope and widen only if needed.
3. Query exact symbols first. Check every edge you rely on against the source and the tests. A missing or stale edge is not proof.
4. Never index secrets, customer data, live databases, other worktrees or other repositories. Do not turn on semantic backends, watch hooks, cloud sync or MCP unless asked.
5. If the CLI is unavailable, say so and use direct source. A graph is not a substitute for CI, authorization checks or runtime proof.

**Output:** graph evidence or the direct-source fallback → verified edges → what remains unproven.
