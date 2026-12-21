# MDE Mastra implementation plan — Core, MVP and Advanced

Status: proposed, prelaunch development; documentation only. Scope: existing [SAN-1841](https://linear.app/amo100/issue/SAN-1841), [SAN-1870](https://linear.app/amo100/issue/SAN-1870), [SAN-1760](https://linear.app/amo100/issue/SAN-1760) and [PR 16](https://github.com/amoai-tech/mde-openbotv2/pull/16). Task statuses must be checked in Linear before execution. Repository inspected at main revision 506e557e07da4d2a037c87e90a427cb1e05967b3; resolved dependency versions and upstream ancestry must be checked before implementation. This plan supplements [architecture](architecture.md), [roadmap](roadmap.md) and [phase 2](phase-2.md), not a replacement.

## 1. Architecture and ownership

Use the managed OpenBot Mastra HTTP server in `agent-mastra/src/mastra/index.ts`. OpenBot owns AG-UI translation, workspace, history, memory, skills, channels, routines and provider routing. The separate upstream `examples/mastra-bot/src/index.ts` is a protocol example, not the managed runtime: reuse its message/tool-result pairing as a test reference, never copy its server into MDE. Use native app tools for connected Bots and the same server-side business operation for screens and managed Mastra. Verify the extension point; if unavailable, escalate rather than create a private Mastra-only path.

```mermaid
flowchart TD
 U[Customer] --> O[Native OpenBot and Ask MDE]
 O --> G[Native AG-UI gateway]
 G --> M[Managed Mastra agent]
 G --> C[Connected AG-UI Bot]
 M --> T[Native app tools and thin adapters]
 C --> T
 O --> A[Authorized business API]
 A --> B[Canonical business operations]
 T --> B
 B --> S[(Supabase business data)]
 B --> P[Places and Stripe]
 O --> D[(OpenBot operational storage)]
 M --> N[Native model provider]
```

## 2. Core — first working rental loop

| Order | Implement / reuse | Exact starting point | Acceptance |
|---|---|---|---|
| C1 | Stabilize native managed harness | agent-mastra/package.json, bun.lock, src/mastra/index.ts; scripts/model-compat.ts and shared/model-lock.json | Frozen install, strict types, native replay and live provider test |
| C2 | Configure one Ask MDE | config/mde/ tenant and model configuration; preserve upstream examples | Repeat seed, one Bot, only working skills enabled |
| C3 | Canonical rental search and detail | PR 16; inspect existing rental contract and tools; reuse original mdeai src/mastra/tools/search-rentals.ts | Exact IDs, filters, prices, empty and failure responses |
| C4 | Native app tool exposure | docs/agent-frameworks.md tools-that-load-by-name; search_tools and call_found_tool | Stock connected Bot and Ask MDE return same records |
| C5 | Trusted actor and history | decision 0001; SAN-1760; native history and verified request context | Two accounts isolated; refresh and restart restore |
| C6 | Native UI | existing OpenBot card/map contracts; CopilotKit AG-UI | Same records as database, mobile and desktop |

C1–C3 can proceed in separate worktrees where write sets do not overlap; private actions depend on C5. No business eligibility gates during development. Authorization, consent, RLS, lawful media and truthful provenance remain mandatory.

### Implementation instructions

1. Read AGENTS.md, .claude/skills/mastra/SKILL.md, openbot, copilotkit, testing and relevant Linear task. Inspect installed docs/types and lockfiles; do not assume latest documentation matches pinned packages.
2. Preserve native managed authentication and provider helper. NVIDIA uses the existing OpenAI-compatible chat endpoint; inject credential only into the authorized service. Do not add a second provider runtime. Verify model tool selection, actual execution, continuation, streaming and cancellation.
3. Use Mastra createTool from @mastra/core/tools with validated input/output schemas and execute(inputData, context) where supported by the pinned version. Derive actor from trusted server context, not model arguments. Keep tool adapters thin. Return canonical IDs, source, currency, unknown fields and typed errors.
4. Keep one registered managed agent; native skills supply domain instructions. Inspect existing registration before adding any file. Proposed domain modules under agent-mastra/src/mastra/ only where not already present; record canonical operation path in file-structure.md.
5. Use structured output for validated comparisons or itineraries, not as proof of an executed action. Render actual tool data through native UI. Never generate a second chat frontend.
6. Preserve existing run guidance. For external Mastra servers the upstream 2.1+ guidance contract uses mastraRunGuidanceProcessor, withMastraRunGuidanceAuthority and registerMastraRunGuidanceCapabilities; do not install these again into a managed path that already handles guidance. Verify exactly once per run and after continuation.

## 3. MVP — domain skills and business workflows

One customer-facing Ask MDE. The following are proposed logical tool names, not claims of existing registration. Reuse original MDE operations after inspecting actual source, permissions and contracts.

| Skill | Tools / operation | Workflow and outcome |
|---|---|---|
| Find Apartments | search_rentals, get_rental | Filter canonical inventory; cards and map |
| Compare Properties | compare_rentals | Compare selected IDs; unknown stays unknown |
| Schedule a Viewing | request_viewing | Confirm customer intent; atomic lead + showing; broker assignment and receipt |
| Discover Events | search_events, get_event | Real event details and ticket options |
| Find Restaurants | search_restaurants, get_place | Inventory first; Places supplement; supported request |
| Find Venues | search_venues, request_venue | Persist request, not invented confirmation |
| Explore Medellín | search_places | Grounded local discovery and map |
| Plan a Trip | compute_route, save_itinerary | Ordered itinerary, sourced travel legs |
| Property Investment | compare_projects | Transparent assumptions; no invented returns |
| My Bookings | list_my_bookings, get_booking | Actor-scoped status and receipts |

Business MVP after customer loop: role-scoped broker leads, organizer events and tickets, venue bookings, admin record management, Stripe checkout/webhooks and QR issuance. Reuse existing MDE API/RPCs, not duplicated logic. Payments in test mode first. No commercial approval gates; security and transaction confirmation remain.

Use createWorkflow/createStep for multi-step operations that require deterministic ordering, branching or persisted state; use a direct tool for simple reads. Validate step inputs and outputs; persist workflow run state separately from business truth. Use atomic RPCs for transactions, idempotency keys scoped to actor/action, readback and retry. Never replay a payment or booking write blindly. Suspend/resume only for genuine user decisions or external dependencies, not commercial eligibility.

```mermaid
sequenceDiagram
 participant U as Customer
 participant O as Ask MDE
 participant M as Mastra
 participant B as Business operation
 participant S as Supabase
 U->>O: Find Laureles apartments under COP 3M
 O->>M: Native managed run
 M->>B: Search with validated filters
 B->>S: Canonical inventory query
 S-->>B: Matching records
 B-->>M: IDs and facts
 M-->>O: Tool result and answer
 O-->>U: Native cards and map
 U->>O: Request viewing for selected listing
 O->>B: Authorized confirmed action
 B->>S: Atomic idempotent transaction
 S-->>B: Persisted receipt
 B-->>U: Actual request status
```

```mermaid
flowchart TD
 A[Validated request] --> B{Verified actor and permission}
 B -- No --> X[Safe denial]
 B -- Yes --> C{Customer intent confirmed}
 C -- No --> D[Ask customer]
 D --> C
 C -- Yes --> E[Atomic operation with idempotency key]
 E --> F{Committed}
 F -- Yes --> G[Read back receipt]
 F -- Unknown --> H[Look up existing receipt]
 H --> I{Receipt exists}
 I -- Yes --> G
 I -- No --> E
 F -- No --> J[Explain failure or safe retry]
```

## 4. Advanced — only after core and MVP evidence

| Capability | Decision and real-world use |
|---|---|
| Durable agents, background tasks, goals, controller | Evaluate for long trip research or broker reports only if native OpenBot lifecycle cannot meet recovery needs. Durable agents docs currently mark beta; no core dependency. |
| Schedules | Native OpenBot routines own apartment alerts and reports; do not add a parallel scheduler. |
| Observational memory, semantic recall, processors | Evaluate native history/memory first; optional domain preference retrieval with consent and deletion. Never use memory as booking truth. |
| Multi-user threads | Only explicit shared business collaboration with server-verified membership. Private customer threads remain isolated. |
| Knowledge | Native OpenBot knowledge first; Mastra knowledge docs label feature alpha; experiment only in isolated environment for neighborhood guides. |
| Subagents | Internal specialists for complex trip or investment reasoning only when one agent with tools is insufficient. No extra customer Bots. |
| Dynamic workflows, snapshots, time travel | Controlled research and recovery experiments; never rewind external side effects. |
| Browser, MCP, SDK agents, ACP, signals | Reuse native OpenBot integrations, browser isolation and permissions; evaluate gaps before adding adapters. |
| Studio, observability, evals | Private development diagnostics; redact personal data and secrets; no public Studio or new identity provider. |
| Workers | Only for proven long-running workload; use isolated queue and persistent receipts, not a second platform. |

## 5. Source adaptation matrix

Official OpenBot sources are authoritative for runtime. Mastra templates are pattern references, not installation instructions. Before copying any snippet inspect its README, source, license, dependency versions and commit; record exact source file and adaptation in implementation PR. No wholesale scaffolding, no replacement of native app/auth/storage. The template directory names below were confirmed in the official repository listing; individual template implementation has not yet been audited.

| Source | Use / adapt / avoid |
|---|---|
| [OpenBot managed agent](https://github.com/CopilotKit/OpenBot/tree/main/agent-mastra) | USE existing runtime and model handling |
| [OpenBot Mastra Bot example](https://github.com/CopilotKit/OpenBot/tree/main/examples/mastra-bot) | ADAPT protocol test patterns from src/index.ts; preserve example |
| [Mastra agent example](https://github.com/mastra-ai/mastra/tree/main/examples/agent) | ADAPT tool registration and agent patterns |
| [Agent builder example](https://github.com/mastra-ai/mastra/tree/main/examples/agent-builder) / [template](https://github.com/mastra-ai/mastra/tree/main/templates/template-agent-builder) | REFERENCE admin agent configuration; native OpenBot Bot editor wins |
| [Agent harness](https://github.com/mastra-ai/mastra/tree/main/templates/template-agent-harness) / [standalone](https://github.com/mastra-ai/template-agent-harness) | REFERENCE recovery tests only; no second harness |
| [Browser agent](https://github.com/mastra-ai/mastra/tree/main/templates/template-browser-agent) / [browsing agent](https://github.com/mastra-ai/mastra/tree/main/templates/template-browsing-agent) | ADAPT grounded research patterns only; native browser first |
| [Company knowledge](https://github.com/mastra-ai/mastra/tree/main/templates/template-company-knowledge) / [support agent](https://github.com/mastra-ai/mastra/tree/main/templates/template-knowledge-support-agent) | ADAPT retrieval evaluation and source attribution for local guides |
| [Deep search](https://github.com/mastra-ai/mastra/tree/main/templates/template-deep-search) | ADAPT research decomposition for trips; inventory first |
| [GenUI explorer](https://github.com/mastra-ai/mastra/tree/main/templates/template-genui-data-explorer) / [standalone](https://github.com/mastra-ai/template-genui-data-explorer) / [UI Dojo](https://github.com/mastra-ai/ui-dojo) | ADAPT typed results and interactive UI patterns; native OpenBot components only |
| [Customer feedback](https://github.com/mastra-ai/mastra/tree/main/templates/template-customer-feedback-summarization) / [organization intelligence](https://github.com/mastra-ai/template-organization-intelligence) | ADAPT aggregated business reporting; role-scoped data |
| [KYC onboarding](https://github.com/mastra-ai/mastra/tree/main/templates/template-kyc-customer-onboarding) / [vendor risk](https://github.com/mastra-ai/mastra/tree/main/templates/template-vendor-risk-questionnaire) | REFERENCE form/state patterns only; no KYC or commercial gates in development |
| [Workflow approvals](https://github.com/mastra-ai/mastra/tree/main/templates/template-workflow-approvals-resend) | ADAPT suspend/resume for genuine user decisions; no new approval service |
| [Third-party Supabase starter](https://github.com/thedistance/mastra-supabase-starter) | UNVERIFIED reference only; do not copy auth, schema or service credentials |
| [Mastra repository](https://github.com/mastra-ai/mastra), [examples](https://github.com/mastra-ai/mastra/tree/main/examples), [templates](https://github.com/mastra-ai/mastra/tree/main/templates), [organization](https://github.com/orgs/mastra-ai/repositories?type=all) | Discover compatible patterns; pin revision |

## 6. Official documentation implementation index

The links below are a reading queue grouped by decision, not a claim that every page or API has been validated. Tools, agents-and-tools, multi-user threads, durable agents and CopilotKit integration were inspected for this plan. Check all other references and installed types before adopting.

### Core agents
Use tools and schema validation now; reuse native guidance, lifecycle and action confirmation; add processors only for a proven gap.

- [tools](https://mastra.ai/docs/agents/tools)
- [structured-output](https://mastra.ai/docs/agents/structured-output)
- [human-in-the-loop](https://mastra.ai/docs/agents/human-in-the-loop)
- [resumable-streams](https://mastra.ai/docs/agents/resumable-streams)
- [guardrails](https://mastra.ai/docs/agents/guardrails)
- [processors](https://mastra.ai/docs/agents/processors)

### MVP workflows
Use state, control flow and typed steps for transactions; evaluate dynamic and time travel later.

- [workflow-state](https://mastra.ai/docs/workflows/workflow-state)
- [control-flow](https://mastra.ai/docs/workflows/control-flow)
- [agents-and-tools](https://mastra.ai/docs/workflows/agents-and-tools)
- [dynamic-workflows](https://mastra.ai/docs/workflows/dynamic-workflows)
- [snapshots](https://mastra.ai/docs/workflows/snapshots)
- [suspend-and-resume](https://mastra.ai/docs/workflows/suspend-and-resume)
- [human-in-the-loop](https://mastra.ai/docs/workflows/human-in-the-loop)
- [time-travel](https://mastra.ai/docs/workflows/time-travel)

### Advanced harness
Native OpenBot lifecycle and routines first; beta capabilities are experiments.

- [durable-agents](https://mastra.ai/docs/harness/durable-agents)
- [background-tasks](https://mastra.ai/docs/harness/background-tasks)
- [goals](https://mastra.ai/docs/harness/goals)
- [schedules](https://mastra.ai/docs/harness/schedules)
- [agent-controller](https://mastra.ai/docs/harness/agent-controller)

### Memory
Native history first; explicit actor isolation and deletion; shared threads only with membership.

- [message-history](https://mastra.ai/docs/memory/message-history)
- [observational-memory](https://mastra.ai/docs/memory/observational-memory)
- [semantic-recall](https://mastra.ai/docs/memory/semantic-recall)
- [memory-processors](https://mastra.ai/docs/memory/memory-processors)
- [multi-user-threads](https://mastra.ai/docs/memory/multi-user-threads)

### Knowledge
Native knowledge first; alpha evaluation only.

- [scopes-and-access](https://mastra.ai/docs/knowledge/scopes-and-access)
- [agents-and-tools](https://mastra.ai/docs/knowledge/agents-and-tools)
- [pinned-context](https://mastra.ai/docs/knowledge/pinned-context)
- [sequences](https://mastra.ai/docs/knowledge/sequences)
- [search](https://mastra.ai/docs/knowledge/search)
- [load-your-content](https://mastra.ai/docs/knowledge/load-your-content)
- [importers](https://mastra.ai/docs/knowledge/importers)

### Studio
Private development diagnostics, no replacement workspace.

- [knowledge](https://mastra.ai/docs/studio/knowledge)
- [deployment](https://mastra.ai/docs/studio/deployment)
- [editor](https://mastra.ai/docs/studio/editor)
- [auth](https://mastra.ai/docs/studio/auth)
- [observability](https://mastra.ai/docs/studio/observability)

### Connections
Reuse native app tools and authenticated connections.

- [mcp](https://mastra.ai/docs/connections/mcp)
- [sdk-agents](https://mastra.ai/docs/connections/sdk-agents)

### Server
Keep managed HTTP server; inspect compatible client only.

- [server-adapters](https://mastra.ai/docs/server/server-adapters)
- [mastra-client](https://mastra.ai/docs/server/mastra-client)

### Auth
One identity; no second login; worker identity server verified.

- [agent-identity](https://mastra.ai/docs/auth/agent-identity)
- [simple-auth](https://mastra.ai/docs/auth/simple-auth)
- [workers](https://mastra.ai/docs/auth/workers)

### Deployment
Existing Railway service and pinned images; workers only for proven gap.

- [mastra-server](https://mastra.ai/docs/deployment/mastra-server)
- [workers](https://mastra.ai/docs/deployment/workers)

### Guides
Apply security and stateful evaluation; multi-agent only after evidence.

- [multi-agent-systems](https://mastra.ai/docs/guides/multi-agent-systems)
- [context-engineering](https://mastra.ai/docs/guides/context-engineering)
- [authentication-identity](https://mastra.ai/docs/guides/authentication-identity)
- [mcp-authentication-authorization](https://mastra.ai/docs/guides/mcp-authentication-authorization)
- [build-an-eval-loop](https://mastra.ai/docs/guides/build-an-eval-loop)
- [testing-stateful-agents](https://mastra.ai/docs/guides/testing-stateful-agents)

### Other integrations
- [ACP reference](https://mastra.ai/reference?list=acp), [subagents](https://mastra.ai/docs/subagents), [skills](https://mastra.ai/docs/skills), [channels](https://mastra.ai/docs/channels), [thread streams](https://mastra.ai/docs/signals/thread-streams), [browser](https://mastra.ai/docs/browser), [storage](https://mastra.ai/docs/storage): evaluate only against native capability gaps.
- [Mastra CopilotKit](https://mastra.ai/integrations/agentic-ui/copilotkit) and [CopilotKit Mastra](https://docs.copilotkit.ai/mastra): adapt AG-UI contracts and UI patterns, not standalone Next.js runtime.
- OpenBot: [architecture](https://github.com/CopilotKit/OpenBot/blob/main/docs/architecture.md), [configuration](https://github.com/CopilotKit/OpenBot/blob/main/docs/configuration.md), [deployment](https://github.com/CopilotKit/OpenBot/blob/main/docs/deployment.md), [agent frameworks](https://github.com/CopilotKit/OpenBot/blob/main/docs/agent-frameworks.md), [releases](https://github.com/CopilotKit/OpenBot/releases), [upgrades](https://github.com/CopilotKit/OpenBot/blob/main/docs/upstream-upgrades.md). Use pinned revision for implementation.

## 7. Verification and delivery

Use a separate worktree per verified Linear slice under /home/sk/mde-open-wt/. Reuse PR 16 for rental fixes; do not create duplicate tasks. Inspect current scripts before running:

```sh
bun install --frozen-lockfile
bun run typecheck:mastra
bun test scripts/model-lock.test.ts
bun test agent-mastra/src/mastra/index.test.ts
bun scripts/model-compat.ts --harness agent-mastra --tags latest,source --out /tmp/mde-model-compat.json
```

Run rental-specific tests and disposable DB probes from the branch containing them. Replay is not live provider proof; changed client pins require native live compatibility evidence per docs/releasing.md. Use approved secret injection; never log credentials. Run relevant required CI and browser tests (Chromium and WebKit, desktop and 390px). Prove actual tool calls, continuation, Stop/Retry, two-user isolation, native connected Bot parity, refresh/restart, exact database readback, and idempotent writes. Capture revision, environment, test output and redacted receipts. Deploy only with owner authorization, verify Railway health and exact image revision, and repeat live journeys. No public launch until explicitly authorized.

## 8. Immediate next steps

1. Review this plan against existing Linear scope; resolve current managed Mastra dependency/CI failures in their existing PR.
2. Complete read-only rentals using native app tool parity and actual inventory; in parallel resolve identity decision.
3. Complete viewing transaction and native UI acceptance; then reuse the same contract for events, restaurants, venues and trips.
4. Add role dashboards and payments; only then evaluate advanced capabilities.
5. Update the existing implementation matrix and feature docs with actual paths and evidence as each slice lands. No runtime completion is claimed by this document.

## 9. Execution checkpoint — 2026-12-21

- PR #7 and #30 release-note reruns passed after adding the documentation-only changelog. PR #7 remains behind main; reconcile the shared README without overwriting either plan.
- PR #16 revision 03fc6e602: model-lock and rental tool tests 28 passed, 0 failed, 156 assertions. Strict Mastra typecheck output contains no compiler diagnostics. Native compatibility CI passed; live NVIDIA execution is not yet proven. Review the temporary provider type assertion in agent-mastra/src/mastra/index.ts against installed SDK types.
- PR #16 Codacy reports 44 findings; classify against actual code and PostgreSQL execution. Chromium shard 4 and aggregate verify failed; direct log retrieval returned HTTP 404. Obtain original failure before modifying browser code.
- Railway mde-openbot-v2 development: mde-openbot and mde-mastra online, existing persistent PostgreSQL volume attached. Verify exact deployed revisions, private service connectivity and actual user journey before deployment acceptance. No deployment performed.

### Ordered execution gates

| Gate | Existing implementation / test | Required evidence |
|---|---|---|
| 1 | scripts/release-note-check.ts; PR #7 and #30 | Current checks and review threads resolved |
| 2 | agent-mastra/src/mastra/index.ts; scripts/model-lock.test.ts | Strict types, replay and actual NVIDIA tool continuation |
| 3 | agent-mastra/src/mastra/mde-tools.ts; rental-contract.ts; supabase/probes/run_rental_reads_local.sh | Actual inventory matches search and detail |
| 4 | supabase/probes/run_identity_local.sh | Two genuine accounts isolated, including history |
| 5 | Native OpenBot UI and AG-UI; existing browser harness | Cards, maps, mobile, refresh and restart |
| 6 | supabase/schemas/mde_private/functions/request_viewing.sql; supabase/probes/run_viewing_local.sh | Authorized atomic receipt, duplicate retry and denied actor |
| 7 | Existing Railway development services | Exact revision, health, logs, persistent storage and live acceptance |

References: https://mastra.ai/docs/agents/tools ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://github.com/CopilotKit/OpenBot/blob/main/docs/deployment.md ; https://docs.railway.com/deployments/healthchecks .

Proceed in dependency order. Independent read-only checks may run concurrently. Do not mark any gate complete without evidence or weaken required checks.
