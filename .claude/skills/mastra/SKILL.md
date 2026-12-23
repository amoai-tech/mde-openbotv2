---
name: mastra
description: "Use for the native OpenBot Mastra agent (agent-mastra), agent tools, workflows, request context, memory and storage, models, streaming, recovery and Mastra-specific errors. Supplement the execution owner; conceptual questions need no workflow."
---

# Mastra — the native agent backend

Read [AGENTS](../../../AGENTS.md), the [agent framework contract](../../../docs/agent-frameworks.md#mastra), the [MDE architecture](../../../docs/mde/architecture.md) and the Linear scope. Before implementing, read the owning manifest and lockfile and the installed docs and types. When asked to verify something, read the source or lockfile and give the result; if you cannot, label the evidence gap instead of repeating a remembered snapshot.

## Official Mastra framework guidance

Read [official framework guide](official-framework.md) for Mastra primitives, embedded documentation, model registry, CLI, tracing, evaluations and migration patterns. The imported guide and supporting files are pinned to [Mastra skills v2.6.0 source](https://github.com/mastra-ai/skills/tree/fc6cd396f9f9eddd4ff2005b63e783868e4c9677/skills/mastra). MDE rules in this entry point take precedence over generic upstream guidance. Do not automatically submit feedback, install packages, create projects, invoke paid providers, upload traces or deploy to Mastra Platform. External reporting or data transfer requires explicit authorization. Verify installed APIs before using examples. Use the existing OpenBot model routing and Railway deployment rather than introducing another gateway or hosting platform.

## Versions

Never copy a Mastra version into a skill, doc or answer from memory. `agent-mastra/package.json` and `examples/mastra-bot/package.json` declare their own ranges, and each `bun.lock` decides what resolves (the two can resolve different versions, and one lockfile can hold more than one core version). Report what you read, with the source revision. Version changes go through reviewed dependency PRs ([versions and testing](references/versions-and-testing.md)).

## Boundaries

- Reuse [agent-mastra](../../../agent-mastra/src/mastra/index.ts), the managed Mastra HTTP server. OpenBot translates to AG-UI itself. [examples/mastra-bot](../../../examples/mastra-bot/src/index.ts) is a separate protocol example, not the managed runtime.
- One Ask MDE with shared customer skills. Developer skills are never customer instructions. Do not add a second chat route, gateway, history store, scheduler or skill registry.
- Business tools must reach connected Bots too, not only the managed Mastra agent ([tool access](../../../docs/mde/architecture.md#tool-access)). Put the operation in the one server-side business module; keep the Mastra tool a thin caller.
- Identity is an [open decision](../../../docs/mde/decisions/0001-identity.md). A service token proves which service called, not which customer is acting. Never take actor, role or organization from the client or the model.
- Search the canonical inventory first, keep returned IDs and sources, and never invent availability or actions. A tool declared in config is not an executed action; the stored receipt is.
- Writes are atomic, idempotent per actor and action, and leave a stored receipt. Handle Stop, retry and resume. Prove denial and two-user isolation. No commercial gates in development.
- Do not turn on hosted Mastra platform features or send private data to external services without explicit authorization.

## References

| Work | Read |
| --- | --- |
| Native OpenBot integration | [OpenBot integration](references/native-openbot.md) |
| Official framework APIs and patterns | [Official framework guide](official-framework.md) |
| Surfaces, tools, workflows, idempotency | [Tools and workflows](references/tools-and-workflows.md) |
| Actor, request context, streaming | [Identity and streaming](references/identity-and-streaming.md) |
| Native connected Bot setup | [OpenBot integration](references/openbot-integration.md) |
| Versions, upgrades, tests, errors | [Versions and testing](references/versions-and-testing.md) |

Use [supabase](../supabase/SKILL.md) for business SQL and RLS, [copilotkit](../copilotkit/SKILL.md) for rendering, [railway](../railway/SKILL.md) for deployment and [task-verifier](../task-verifier/SKILL.md) for independent proof. Official docs index: <https://mastra.ai/llms.txt>.

**Output:** version and owner (as read) → minimal change → verified tool, run and receipt → remaining gap.
