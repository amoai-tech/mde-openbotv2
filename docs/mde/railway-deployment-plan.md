# MDE V2 — Railway deployment plan

Status: proposed prelaunch deployment; no infrastructure changes or runtime acceptance claimed. Companion to [plan.md](plan.md) and [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Linear owns execution. Preserve V1, Fintech and iPix.

## Evidence and lessons
- V1 Railway development inventory checked 18 December: OpenBot, Mastra, Profile and Ingress all SUCCESS; OpenBot volume mounted at /var/lib/postgresql; detached Fintech volume preserved; Mastra has two replicas across iad and us-west2, others iad. SUCCESS is not user acceptance.
- [SAN-1820](https://linear.app/amo100/issue/SAN-1820) and merged [PR 97](https://github.com/amoai-tech/Open-mde/pull/97): stale branch/commit pins, skipped deployments with failed main CI, release drift, incomplete authenticated acceptance. Reuse verifier; verify actual trigger and active SHA, not latest deployment alone. Null-only patch did not clear old pins. Do not copy V1 configuration blindly.
- [SAN-1764](https://linear.app/amo100/issue/SAN-1764) owns V1; V2 tasks below own only new environment. [SAN-1816](https://linear.app/amo100/issue/SAN-1816) and [PR 87](https://github.com/amoai-tech/Open-mde/pull/87) document private Profile readiness versus public routing 404; avoid unnecessary proxy.
- [SAN-1824](https://linear.app/amo100/issue/SAN-1824) owns Mastra storage repair; [SAN-1826](https://linear.app/amo100/issue/SAN-1826) owns upgrade history. Reuse verified contracts, not stale version claims.
- [iPix docs](https://github.com/amoai-tech/ipix-open/blob/main/docs/README.md) and [IPI-1491](https://linear.app/amo100/issue/IPI-1491) are reference patterns, not MDE acceptance evidence.
- Upstream v1.2.25 deployment docs: embedded DB parent mount avoids lost+found/initdb failure; shared computer is not tenant isolation; native server schedules routines; public single-user deployment is unsafe. Verify signed release digest and actual tenant build.

## Target architecture

```mermaid
flowchart LR
 U[QA customer HTTPS] --> O[OpenBot V2]
 O --> P[Isolated operational PostgreSQL]
 O --> I[CopilotKit Intelligence V2 namespace]
 O --> M[Private managed Mastra]
 M --> S[Existing Supabase business data TLS]
 O -. Optional verified adapter .-> A[Private Profile API]
 A --> S
```

New project mde-openbot-v2, development environment; one region near Supabase, one replica each initially. Public HTTPS only for OpenBot (or one ingress if required); private Mastra, database and optional adapter. Prefer embedded PostgreSQL with new volume at /var/lib/postgresql for initial simplicity; choose separate private PostgreSQL if scaling/recovery requires it, after extension ownership and migration compatibility tests. Never use business Supabase as OpenBot operational DB. Native object storage/artifacts requirements must be checked against pinned version before enabling; no shared V1 bucket or workspace. Disable shared computer tools for untrusted users until per-user isolation proven. No Docker socket workaround.

## Deployment tasks

| Order | Linear | Outcome |
|---|---|---|
| 1 | [SAN-1836](https://linear.app/amo100/issue/SAN-1836) | New project and reproducible infrastructure |
| 2 | [SAN-1837](https://linear.app/amo100/issue/SAN-1837) | TLS Supabase and isolated operational storage |
| 3 | [SAN-1838](https://linear.app/amo100/issue/SAN-1838) | Private managed Mastra |
| 4 | [SAN-1839](https://linear.app/amo100/issue/SAN-1839) | Branded OpenBot and identity |
| 5 | [SAN-1840](https://linear.app/amo100/issue/SAN-1840) | Live acceptance, recovery and automation |

```mermaid
flowchart TD
 A[SAN-1836 Project and IaC] --> B[SAN-1837 DB and TLS]
 B --> C[SAN-1838 Mastra]
 C --> D[SAN-1839 OpenBot]
 D --> E[SAN-1840 Live QA and recovery]
```

## Implementation and configuration
1. Read AGENTS.md and relevant existing skills, inspect clean V2 worktrees and actual source paths. Verify v1.2.25 release manifest, signed image digest, Bun/lockfile, actual Mastra and AG-UI receiver. Use native tenant config/mde and minimal image adaptation; do not assume target paths already exist.
2. Prefer Railway IaC .railway/railway.ts (verify CLI and support; legacy config-as-code is deprecated per current Railway docs). Review infrastructure plan before apply; explicit project/environment, main branch, Dockerfile paths, watch patterns including shared dependencies, Wait for CI, one trigger per service. Docs-only changes must not redeploy. No duplicate deploy workflows. For incompatible changes use controlled order and compatible rollback rather than relying on parallel autodeploy.
3. OpenBot port 3001; Mastra actual port from pinned source (V1 used 4213). Verify native /health and readiness semantics, Railway PORT, private DNS and bind address; no DB connections during image build. Start with upstream OpenBot recommended 4 GB RAM/2 vCPU if budget permits; measure actual usage and adjust. Configure budget alerts, resource limits, log redaction and continuous health monitoring; Railway startup health checks are not ongoing monitoring.
4. Secrets: use existing 1Password MDE-QA restricted business URL and CA; map names to actual consumers. Verify TLS hostname/chain and reject wrong CA; no insecure SSL, service-role bypass or hosted DDL. New stable V2 encryption/session keys, managed agent/model gateway tokens, unique Intelligence DEPLOYMENT_ID; verify entitlement and isolation. Use Railway private reference variables, never commit values. Identity decision remains SAN-1719; no email-only mapping or second login. Read-only public inventory proof can proceed with authorized QA access; private writes require verified identity.
5. Native DB startup migrations only on isolated operational DB; check extension ownership (upstream creates/drops vector). Enable backup schedule and test restore into isolated service with external integrations disabled; preserve encryption keys securely. Volume-backed deployments can briefly interrupt service. No V1 data migration or destructive operations.
6. Mastra first, then compatible OpenBot. Verify role/tool guidance exactly once including tool continuation, model retry ownership, actual versions, private authenticated requests, real inventory and no duplicate agents. Add Profile/Ingress only after proving native integration cannot meet requirement.
7. Use existing V1 verifier and QA harness as reference; adapt to V2 explicit project and expected revision. Commands (verify installed CLI flags): railway status; railway service list; railway deployment list; gh run list -R amoai-tech/mde-openbotv2 --commit "$REVIEWED_SHA" --event push. Verify active SHA/digest and health again after tests. Never rerun all CI for a single transient failure.

## Acceptance checklist
- [ ] New project/environment and source configuration recorded; V1 unchanged.
- [ ] Exact compatible runtime revision, digest, health and logs for each service.
- [ ] Restricted real rental read, wrong CA rejected; no business schema changes.
- [ ] One Ask MDE assistant, ten planned skills with only implemented skills enabled, no duplicate assistants or skills after two restarts.
- [ ] Real Laureles 2BR under COP 3M search, correct listing IDs, details, grounded maps when available; no invented availability.
- [ ] Refresh/restart history; desktop and 390px; two genuine accounts isolated across chats, memory, files, credentials, tools and computer sessions (or computer capability disabled).
- [ ] Private writes only with verified actor; viewing retry yields one receipt when existing feature task is ready.
- [ ] Backup restore and compatible rollback demonstrated, alert delivery verified; docs-only merge does not trigger runtime deployment.
- [ ] Record evidence in Linear, no public launch without explicit owner authorization. No commercial eligibility/ownership/publishing gates during development; retain security and truthful provenance.

## References
- https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/deployment.md
- https://github.com/CopilotKit/OpenBot/blob/main/docs/architecture.md
- https://github.com/CopilotKit/OpenBot/blob/main/docs/configuration.md
- https://docs.railway.com/infrastructure-as-code/reference
- https://docs.railway.com/config-as-code/reference
- https://docs.railway.com/platform/best-practices
- https://docs.railway.com/deployments/healthchecks
- https://docs.railway.com/networking/private-networking/how-it-works
- https://docs.railway.com/volumes/backups
- https://supabase.com/docs/guides/database/psql
