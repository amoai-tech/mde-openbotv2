---
name: railway
description: "Use when deploying, inspecting or troubleshooting the OpenBot Railway service, container health, logs, persistent volumes, runtime version or recovery."
---

# Railway — verify the actual deployment

Read the [Railway plan](../../../docs/mde/railway-deployment-plan.md), [deployment](../../../docs/deployment.md), [configuration](../../../docs/configuration.md) and the current Linear scope. Before changing anything, inspect the connected Railway project, environment, services, current deployment, image or source, health, logs, capacity and volume mounts. Read the current Railway docs before editing any configuration-as-code.

1. Name the exact authorized target and the source SHA or image digest. A merged PR is not a deployment.
2. Keep the existing Fintech reference and its volumes. Use an isolated MDE QA service and storage. Never reuse production credentials or expose a single-user QA service publicly. Check capacity; do not delete or buy upgrades to get around limits.
3. Check secret variable names through an authorized provider, never values ([1password](../1password/SKILL.md)). Pin the image and record a reversible route back.
4. Deploy only when asked and permitted. Confirm health, the running revision, startup logs and the right tenant. Check authenticated and unauthorized requests and a real journey; history must survive a restart.
5. Before changing stateful runtime, prove a backup and a restore on separate storage. An image rollback does not undo a database migration.
6. Use the [Railway docs](https://docs.railway.com/) and the real CLI or MCP behavior. Report a specific capacity, access or provider blocker and keep existing services.

See [deployment and observability](references/deployment-proof.md).

**Output:** target → exact revision → health and logs → journey and persistence → rollback or blocker.
