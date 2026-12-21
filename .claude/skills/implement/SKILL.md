---
name: implement
description: "Use when making a scoped code change with a known outcome, such as a rental filter or small UI fix. Not for unknown root cause, review feedback, merge audits or multi-PR orchestration."
---

# Implement — smallest working change

1. Read [AGENTS](../../../AGENTS.md), the Linear task and the nearest working code. Check existing PRs, branches and worktrees for the same files, and keep other people's changes ([agent rules](../../../docs/mde/agent-rules.md)).
2. Find the canonical route, tool, RPC or component. Prefer reuse → configuration → adapter → new code, and say why the existing option cannot close the gap.
3. For an unfamiliar or version-sensitive API, read the manifest, lockfile and installed types first, then the official docs for that version. Load only the specialist skill you need.
4. Build one observable behavior at a time. For a consequential write: validate the input, authorize the verified actor on the server, write atomically, then read the result back. No business-approval gates during development.
5. Run the focused regression first, then format, lint and types, and a browser check when a screen changed ([testing](../testing/SKILL.md)). A failure you do not understand goes to [errors](../errors/SKILL.md).
6. Reread your diff for scope, failure handling, retries and compatibility. For security, money, isolation or migrations, hand the exact evidence to [task-verifier](../task-verifier/SKILL.md).

Example: add an authorized rental filter at the existing search owner. Assert the returned IDs satisfy it, the map and list agree, and empty or invalid input is handled. Do not add a second search pipeline.

Commit and push only your slice. Branches, PRs and handoffs belong to [tasks](../tasks/SKILL.md).

**Output:** change → test result → evidence gap if any.
