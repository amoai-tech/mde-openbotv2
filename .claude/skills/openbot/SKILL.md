---
name: openbot
description: "Use when designing MDE architecture, configuring OpenBot tenants, evaluating a new subsystem, or planning a pinned upstream upgrade. Not for scoped implementation, UI copy, or routine CI fixes."
---

# OpenBot — native platform first

Read the [MDE docs](../../../docs/mde/README.md), especially [architecture](../../../docs/mde/architecture.md), [file structure](../../../docs/mde/file-structure.md) and the [identity decision](../../../docs/mde/decisions/0001-identity.md). Also read [architecture](../../../docs/architecture.md), [configuration](../../../docs/configuration.md) and [AGENTS](../../../AGENTS.md), and look at the actual checkout. The released server image is not editable source here: confirm a real extension point before proposing a patch.

- OpenBot owns the workspace, conversations, Bots, skills, apps, channels, memory and routines.
- Configure the tenant in `config/mde/` (loaded through `TENANT_PACKAGE_DIR`) before changing shared code. Never edit upstream `examples/`.
- One Ask MDE with shared customer skills (ten planned; enable one only when its tools work). The coding skills in `.claude/skills/` are never customer tools.
- Supabase holds MDE business data. OpenBot's own database holds operational data. Keep them apart.
- Identity is an open decision. Do not add a second login or assume an auth provider until it is decided.
- Use the native CopilotKit/AG-UI renderer and one Mastra agent. Never add a second chat runtime to close a local gap.

## Workflow

1. State the outcome and the canonical owner. Read the existing contracts, modules and callers.
2. Compare configure/reuse, a small adapter and custom code. Pick the smallest compatible option.
3. Define verified identity, data ownership, failure and retry behavior at each boundary.
4. Record a decision in `docs/mde/decisions/` only when it changes a contract. Keep the public API and its compatibility window.
5. For an upgrade, read [upstream upgrades](../../../docs/upstream-upgrades.md) and the [API and migration rules](../../../docs/api-and-migrations.md). Pin the source or image digest, test an upgrade and restore on separate storage, and keep the Fintech volumes.
6. Hand a bounded plan to the skill that will execute it. A diagram alone does not prove compatibility.

See [boundary checks](references/architecture-decisions.md).

**Output:** owner → reuse decision → affected contracts → risks → proof required.
