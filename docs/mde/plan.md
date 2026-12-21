# MDE V2 — Native OpenBot implementation plan

Status: prelaunch development; proposed execution guide, not runtime acceptance.
Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Linear remains authoritative; existing feature issues own delivery. Work in the V2 repository checkout; inspect existing worktrees first. Inspect existing worktrees and changes before implementation. Preserve old Open-mde, MDE and Fintech deployments.

The current detailed execution sequence is [Phase 1](phase-1.md); the [master roadmap](roadmap.md) defines later phases. The earlier delivery table below is reference scope, not a competing sequence.

## 1. Goal and architecture

Deliver one branded workspace, one Ask MDE assistant and ten planned shared customer skills, with only implemented skills enabled. Start with real rental search, then viewing and broker response. Reuse native OpenBot v1.2.25, managed Mastra, existing Supabase business data, CopilotKit Intelligence (unique V2 deployment ID), Google Maps and Stripe. Verify actual pins in manifests and lockfiles; no second runtime, database rebuild or wholesale legacy UI copy.

```mermaid
flowchart TD
 U[Customer] --> O[Native OpenBot]
 O --> G[Native AG-UI gateway]
 G --> M[Managed Mastra]
 O --> A[Authorized business API]
 M --> B[Shared business operations]
 A --> B
 B --> S[Supabase business data]
 O --> P[Separate operational PostgreSQL]
 G --> I[CopilotKit Intelligence]
```

## 2. Immediate execution — first working rental slice

| Order | Action | Acceptance evidence |
| --- | --- | --- |
| 1 | Inspect current branch, existing worktree, AGENTS.md, relevant skills, native version, dependency pins and existing PRs | Record source revision and actual consumers; preserve concurrent work |
| 2 | Reuse MDE-QA credentials and CA (below) | Restricted TLS-verified read returns real inventory; invalid CA rejected |
| 3 | Register searchRentals and getRentalDetails on native managed Mastra; verify installed AG-UI receiver | Health, authenticated tool calls, role/tool guidance exactly once including continuation |
| 4 | Start isolated V2 using native startup scripts and config/mde tenant; activate managed Mastra mode using verified config | Correct branding, one Ask MDE assistant, only implemented skills enabled (ten planned), no duplicate assistants or skills after two restarts |
| 5 | Real browser chat search and details | Correct listing IDs, price, filters, provenance; refresh and restart preserve history |
| 6 | Review changes, focused tests, affected lint/types, relevant build, commit/push and primary draft PR | Redacted evidence, exact revision, no secrets; update existing Linear task |

Owner-supplied checkpoint reports baseline installed, local schema verified, branding build passed, skills configured and 43 tool tests passed (other sources report 44 and 71 focused tests; none were re-run for this plan). Treat these as reported, not independently verified V2 runtime proof. Hosted connection and browser acceptance require current evidence. A draft PR may document incomplete runtime acceptance; never mark Done on unit tests alone.

### Certificate reuse (P0)

- Use existing MDE_BUSINESS_DATABASE_URL and MDE_PROFILE_CA_PEM in 1Password MDE-QA. Read names/configuration without printing values; inject only into authorized backend process.
- Verify target hostname, project, restricted role and TLS chain/hostname verification using the actual database driver. Ensure URL SSL parameters do not override explicit CA settings. Use verify-full or equivalent with rejectUnauthorized enabled. Reject wrong CA/hostname; fail closed on missing CA.
- If Mastra expects MDE_BUSINESS_CA_PEM, map the existing certificate at runtime rather than duplicate the vault item. Confirm the actual expected name in code. No new certificate or manual vault edits by default.
- Only if incompatible, obtain the correct CA from the target Supabase Database Settings and document why. Never disable verification, use a service-role bypass, print secrets or commit PEM/URL values.
- Run a parameterized, read-only rental query; record redacted count and filter evidence. No hosted DDL, migration or seed.

## 3. Delivery roadmap and existing owners

| Phase | Deliverable | Existing task / acceptance |
| --- | --- | --- |
| P0 | Native baseline, tenant and real read-only chat | SAN-1827 / SAN-1720; above checkpoints |
| P0 | One identity and scoped private access | SAN-1719 / SAN-1780; two-user isolation, logout and stable issuer+subject mapping |
| P1 | Rentals discovery | SAN-1771 / SAN-1725 / SAN-1778; shared manual and AI results, filters, map, details |
| P1 | Viewing and broker response | SAN-1782 / SAN-1728; atomic lead/showing, correct assignment, one receipt on retry |
| P1 | Customer and broker dashboards | SAN-1772; live role-scoped records and status |
| P2 | Events, restaurants, nightlife, explore, trips | Existing discovery feature issues; reuse shared record contract |
| P2 | Payments and reservations | SAN-1731 and existing feature owners; Stripe test checkout, verified webhook, ticket/QR, persisted requests |
| P3 | Remaining dashboards, memory, WhatsApp, routines, reports | Existing owners; scope, recovery and authorization |
| Deployment | Isolated Railway V2 | Owner-authorized rollout, pinned images, exact deployed commit, health, browser and rollback proof |

Read-only non-private inventory proof can proceed alongside identity work; private records and writes require verified identity first. SAN-1827 requires one authoritative identity; prefer existing Supabase Auth where supported. Native Google/Better Auth is a historical source-repo decision, not authorization to switch V2 identity. Resolve under SAN-1719; no email-only linking or second login.

## 4. File placement

| Path | Responsibility |
| --- | --- |
| config/mde/ | Tenant YAML, branding, prompts and skills; same tenant directory at build/runtime |
| agent-mastra/src/mastra/ | Native entry point and scoped domain tools/workflows |
| app/src/routes/_authed/_app/ | Thin discovery and dashboard routes |
| app/src/components/discovery/ and maps/ | Shared cards, filters, selection, details and map |
| app/src/components/mde/workspaces/ | Role dashboards |
| app/src/lib/mde/ | Typed business operations and contracts |
| supabase/ | Declarative schema, immutable applied migrations, probes and generated types |
| services/ and deploy/ | Only necessary private adapters and deployment config |
| docs/mde/ | V2-specific implementation guidance |

These are target locations from Linear, not proof that files already exist. Inspect consumers before moving files. Preserve upstream examples and compatibility. Read upstream API/migration, app and design guides before corresponding changes; update screen guide and docs for new user-facing jobs.

## 5. Real customer acceptance

| Test | Expected |
| --- | --- |
| Find apartments in Laureles | Real canonical listings, truthful availability |
| Under COP 3 million; two bedrooms | Exact filters; no invented matches |
| Show first apartment; does it have a balcony? | Exact selected ID; unknown if unspecified |
| Compare and select map pin | Same validated record and coordinates across UI |
| Refresh and restart | Restored chat; one Ask MDE assistant, only implemented skills enabled (ten planned), no duplicates |
| Request viewing twice | One authorized lead/showing and durable receipt |
| Broker and customer dashboards | Assigned broker sees request; other user denied |
| Desktop and 390px mobile | Usable layout, no overflow; safe empty/error/retry |

Manual filters and AI tools share authorized business operations. Structured search first; pgvector only under existing task SAN-1814. External research supplements discovery, never proves internal availability. No commercial approval, freshness, publication or ownership-paperwork gates during development; retain lawful media, provenance, authorization, RLS, consent, audit and idempotency.

## 6. Parallel work and release

Infrastructure: TLS, managed Mastra, tenant runtime. Frontend: shared typed discovery cards/maps and details. Backend: identity, viewing and dashboards. Use distinct worktrees/write sets, coordinate shared contracts and existing primary PRs; no duplicate tasks. Prefer small independently testable changes. Do not copy historical version/status claims. Deploy the first accepted rental slice to isolated Railway only after authorization; keep old services and volumes intact. Verify two-user threads, files, credentials and computer sessions before private data; disable shared computer tools if isolation is unproven. Rehearse rollback and preserve operational storage. Public launch certification requires separate explicit owner authorization.

## 7. References and source review

Reviewed source documents: [MDE index](https://github.com/amoai-tech/Open-mde/blob/main/docs/mde/README.md), [master plan](https://github.com/amoai-tech/Open-mde/blob/main/docs/mde/plan.md), [Mastra plan](https://github.com/amoai-tech/Open-mde/blob/main/docs/mde/mastra-plan.md), [agent rules](https://github.com/amoai-tech/Open-mde/blob/main/docs/mde/agent-rules.md), [delivery review](https://github.com/amoai-tech/Open-mde/blob/main/docs/mde/platform/delivery-plan-review.md). The source review recommends one agent/two read tools first, small PRs and avoiding stale version duplication. Older source paths and identity decisions are superseded by active V2 Linear direction. Other module documents remain references, not blindly copied.

- [Native v1.2.25 release](https://github.com/CopilotKit/OpenBot/releases/tag/v1.2.25)
- [Native agent frameworks](../agent-frameworks.md)
- [API and migrations](../api-and-migrations.md)
- [App guidelines](../app-guidelines.md)
- [Design system](../design-system.md)
- [Supabase TLS connection](https://supabase.com/docs/guides/database/psql)
- [Linear project](https://linear.app/amo100/view/mde-open-773f4550cec9)

Completion requires actual runtime, browser, security, transaction and deployment evidence appropriate to the scope. This document is not that evidence.
