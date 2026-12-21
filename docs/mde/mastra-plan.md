# MDE Mastra implementation plan — Core, MVP and Advanced

Status: proposed, prelaunch development; documentation only. Scope: existing [SAN-1841](https://linear.app/amo100/issue/SAN-1841), [SAN-1870](https://linear.app/amo100/issue/SAN-1870), [SAN-1760](https://linear.app/amo100/issue/SAN-1760) and [PR 16](https://github.com/amoai-tech/mde-openbotv2/pull/16). Linear ownership and current task deltas are in §8; recheck before execution. Repository inspected at main revision 506e557e07da4d2a037c87e90a427cb1e05967b3; resolved dependency versions and upstream ancestry must be checked before implementation. This plan supplements [architecture](architecture.md), [roadmap](roadmap.md) and [phase 2](phase-2.md), not a replacement.

## 1. Architecture and ownership

Use the managed OpenBot Mastra HTTP server in `agent-mastra/src/mastra/index.ts`. OpenBot owns AG-UI translation, workspace, history, memory, skills, channels, routines and provider routing. The separate upstream `examples/mastra-bot/src/index.ts` is a protocol example, not the managed runtime: reuse its message/tool-result pairing as a test reference, never copy its server into MDE. Use native app tools for connected Bots and the same server-side business operation for screens and managed Mastra. Verify the extension point; if unavailable, escalate rather than create a private Mastra-only path.

**Three official examples, three distinct jobs:** Fintech supplies the tenant/skill configuration pattern (already used in `config/mde/`); OpenBot Business Intelligence supplies native visual selection and evaluation; Mastra GenUI Data Explorer supplies verified result schemas, calculation/provenance and compatibility checks. Mastra chooses supported reads and views; Supabase computes facts; native OpenBot draws the result. Do not install the Explorer app, its Next.js runtime, SQLite sales dataset, single-user workspace/memory/auth, ECharts stack or separate `compose` runtime by default. No second bot, chat, analytics database or provider. The Explorer catalog is application-owned, not A2UI; adapt its contract to OpenBot's actual catalog rather than mixing wire formats.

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
| C2 | Configure one Ask MDE (Fintech pattern) | config/mde/agents.yaml and skills.yaml; retain native grants, existing rental/compare instructions and tenant loader | Repeat seed, one Bot, only working skills enabled; a skill declaration never grants a tool |
| C3 | Canonical rental search and detail; verified result contract | Merged PR 16; inspect agent-mastra/src/mastra/mde-tools.ts and rental-contract.ts, reuse existing SQL reads; model Explorer result provenance | Exact IDs, filters, prices, currency, coverage/pagination, unknown fields, empty vs failure; no duplicate search |
| C4 | Native app tool exposure | docs/agent-frameworks.md tools-that-load-by-name; search_tools and call_found_tool | Stock connected Bot and Ask MDE return same records |
| C5 | Trusted actor and history | decision 0001; SAN-1760; native history and verified request context | Two accounts isolated; refresh and restart restore |
| C6 | Native UI and verified data rendering | config/mde/skills.yaml rentals/compare; app/src/lib/copilot/provider.tsx, native catalog and gallery-registry.ts; existing BI evaluation | Same records as database; supported native EntityCard/Table/map; update same surface on refinement; no hallucinated numbers or stale pins; mobile and desktop |

C1–C3 can proceed in separate worktrees where write sets do not overlap; private actions depend on C5. No business eligibility gates during development. Authorization, consent, RLS, lawful media and truthful provenance remain mandatory.

### Implementation instructions

1. Read AGENTS.md, .claude/skills/mastra/SKILL.md, openbot, copilotkit, testing and relevant Linear task. Inspect installed docs/types and lockfiles; do not assume latest documentation matches pinned packages.
2. Preserve native managed authentication and provider helper. NVIDIA uses the existing OpenAI-compatible chat endpoint; inject credential only into the authorized service. Do not add a second provider runtime. Verify model tool selection, actual execution, continuation, streaming and cancellation.
3. Use Mastra createTool from @mastra/core/tools with validated input/output schemas and execute(inputData, context) where supported by the pinned version. Derive actor from trusted server context, not model arguments. Keep tool adapters thin. Return canonical IDs, source, currency, unknown fields and typed errors.
4. Keep one registered managed agent; native skills supply domain instructions. Inspect existing registration before adding any file. Proposed domain modules under agent-mastra/src/mastra/ only where not already present; record canonical operation path in file-structure.md.
5. Use structured output for validated comparisons or itineraries, not as proof of an executed action. Render actual tool data through native UI. Never generate a second chat frontend.
6. Before drawing, validate the server-returned result and its allowed presentation. Model the Explorer's `analyze → validate → compose` sequence using existing reads and native `render_ui`, not a new mandatory tool pair. For rentals reuse IDs, exact filters, monthly COP, source and pagination/completeness already in the contract; for later analytics add metric ID/definition, exact date range and timezone, grouping, filters, values/units, source, completeness and calculation operands as needed. No model-supplied actor, arbitrary SQL, model-calculated totals or percentages. A valid zero is distinct from missing data, failure or denial. On failure never present stale data as a new result. Existing native cards/tables/map first; use canvas for analytical answers only if offered by the pinned runtime, otherwise native chat. A filter or drill must reauthorize and query again; a view-only change must not mutate source records. Use native accepted surface ID; handle rejected operations without replaying transactions. No new persistence or renderer unless a verified gap warrants it.
7. Preserve existing run guidance. For external Mastra servers the upstream 2.1+ guidance contract uses mastraRunGuidanceProcessor, withMastraRunGuidanceAuthority and registerMastraRunGuidanceCapabilities; do not install these again into a managed path that already handles guidance. Verify exactly once per run and after continuation.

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

Business MVP after customer loop: role-scoped broker leads, organizer events and tickets, venue bookings, admin record management, Stripe checkout/webhooks and QR issuance. Start with a single read-only broker viewing report (requested viewings by status or month, only the broker's authorized business; exact date range, source and count). Then add ticket sales/venue booking metrics only after their canonical tables and workflows exist. Do not infer revenue from listing prices, count requests as completed viewings, or manufacture occupancy. Use deterministic scoped SQL/RPC for calculations, a native KPI when available, bars for comparisons, ordered line for time trends, Table for exact rows, and source/date/unit notes. Use existing business workspaces and native canvas/chat; no unrestricted SQL tool. Private reports, exports and sharing are separately permission-checked under SAN-1774, not a prerequisite for the rental loop. Reuse existing MDE API/RPCs, not duplicated logic. Payments in test mode first. No commercial approval gates; security and transaction confirmation remain.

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

### Read-only data exploration journey (proposed; existing native UI)

```mermaid
flowchart LR
 A[Ask MDE: compare rentals or broker viewing report] --> B[Trusted actor and supported filters]
 B --> C[Canonical scoped Supabase read]
 C --> D{Verified result and supported view}
 D -->|Yes| E[Native cards table or chart]
 D -->|Empty denied or unavailable| F[Explain status without invented figures]
 E --> G[Refine or drill]
 G --> B
```

A customer asks for two-bedroom Laureles apartments under COP 3M; then compares two returned IDs and refines to furnished. The same result surface updates, and its exact filters and records match a manual search. Separately, an authorized broker asks for last month's viewing requests by status; the report shows the database totals, date range, filters and units. Changing the period reruns the scoped query and updates the same canvas if supported. Neither journey creates a transaction until the customer explicitly confirms a real viewing action.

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
| [GenUI explorer](https://github.com/mastra-ai/mastra/tree/main/templates/template-genui-data-explorer) / [standalone](https://github.com/mastra-ai/template-genui-data-explorer) / [UI Dojo](https://github.com/mastra-ai/ui-dojo) | ADAPT validated data and UI patterns as detailed below; no standalone app |
| [Fintech](https://github.com/CopilotKit/OpenBot/tree/main/examples/fintech) | MODEL tenant configuration and grant intersection; retain existing MDE tenant |
| [Business Intelligence](https://github.com/CopilotKit/OpenBot/tree/main/examples/business-intelligence) | REUSE existing native evaluation harness; MODEL visual guidance and evidence; not a deployed data app |
| [Customer feedback](https://github.com/mastra-ai/mastra/tree/main/templates/template-customer-feedback-summarization) / [organization intelligence](https://github.com/mastra-ai/template-organization-intelligence) | ADAPT aggregated business reporting; role-scoped data |
| [KYC onboarding](https://github.com/mastra-ai/mastra/tree/main/templates/template-kyc-customer-onboarding) / [vendor risk](https://github.com/mastra-ai/mastra/tree/main/templates/template-vendor-risk-questionnaire) | REFERENCE form/state patterns only; no KYC or commercial gates in development |
| [Workflow approvals](https://github.com/mastra-ai/mastra/tree/main/templates/template-workflow-approvals-resend) | ADAPT suspend/resume for genuine user decisions; no new approval service |
| [Third-party Supabase starter](https://github.com/thedistance/mastra-supabase-starter) | UNVERIFIED reference only; do not copy auth, schema or service credentials |
| [Mastra repository](https://github.com/mastra-ai/mastra), [examples](https://github.com/mastra-ai/mastra/tree/main/examples), [templates](https://github.com/mastra-ai/mastra/tree/main/templates), [organization](https://github.com/orgs/mastra-ai/repositories?type=all) | Discover compatible patterns; pin revision |

### Data Explorer + native BI: exact implementation references

The following source docs and V2 main files were read on 2026-12-21. Recheck lockfiles, source commit, license and current branch before implementation; no latest-version upgrade is implied. The upstream BI README and eval test are also present on V2 main.

- **C2 / SAN-1842 — MODEL** [Fintech agents.yaml](https://github.com/CopilotKit/OpenBot/blob/main/examples/fintech/agents.yaml) and [skills.yaml](https://github.com/CopilotKit/OpenBot/blob/main/examples/fintech/skills.yaml). Retain the existing `config/mde/agents.yaml` Ask MDE row with environment interpolation; improve the existing `config/mde/skills.yaml` rental/compare instructions only for supported operations. Match actual grants and tool names; do not copy risk/knowledge bots or fintech workflows. Verify repeat seed, no duplicates, missing endpoint behavior and unauthorized tool denial.
- **C3 / SAN-1843 and SAN-1844 — ADAPT** [Explorer data-source guide](https://github.com/mastra-ai/mastra/blob/main/templates/template-genui-data-explorer/docs/data-sources.md) → `data-sources/source.ts`, `data-sources/sales/source.ts`, `src/analysis/verification.ts`. Model its supported capability descriptor, typed request/result shape and read completeness in existing `agent-mastra/src/mastra/rental-contract.ts` and `mde-tools.ts`; compute aggregates only in existing canonical authorized Supabase operation (new reviewed RPC only if no existing operation). Do not copy SQLite, sample sales metric IDs or unrestricted query access. Verify against SQL fixtures, exact filters and currency, invalid inputs, incomplete data, denied scope and unknown availability.
- **C4 / SAN-1844 — REFERENCE ONLY** [Explorer architecture](https://github.com/mastra-ai/mastra/blob/main/templates/template-genui-data-explorer/docs/architecture.md) → `src/mastra/agent.ts`, `src/analysis/`, `src/workspace/runtime.ts`; [OpenBot agent frameworks](https://github.com/CopilotKit/OpenBot/blob/main/docs/agent-frameworks.md). Retain `agent-mastra/src/mastra/index.ts`, native transport and request authorization. Model bounded reads, cancellation, validated result before drawing and continuation; don't copy separate runtime, auth, proxy, workspace store or model defaults. Verify stock AG-UI and managed Ask MDE use same operation, one role/tool guidance injection, same IDs and actual provider continuation.
- **C6 / SAN-1846 — ADAPT** [Explorer UI guide](https://github.com/mastra-ai/mastra/blob/main/templates/template-genui-data-explorer/docs/ui-components.md) → `src/components/catalog.ts`, `src/analysis/composition.ts`, `src/ui/renderers.tsx`, `src/workspace/contracts.ts`. Map supported shapes/units/actions to the native catalog via `app/src/lib/copilot/provider.tsx` and `gallery-registry.ts`, not a copy of the Explorer renderer or a second catalog. Keep actual visual instructions in existing `config/mde/skills.yaml`; extend only a proven missing native contract, respecting server-first API rules. Verify valid/rejected props, exact result binding, comparison, refinement on same surface, mobile and accessible controls.
- **MVP / SAN-1801 — MODEL** [V2 native Business Intelligence prompt](https://github.com/amoai-tech/mde-openbotv2/blob/main/shared/bot-templates/business-intelligence.ts) (exported via `shared/bot-templates.ts`): source-first metrics, exact time windows, canvas, chart selection and in-place update. Adapt guidance within the existing authorized business workspace/skills under `config/mde/` and existing `app/src/components/mde/workspaces/` target (verify actual path before creating). Do not create another customer bot or copy its sample `run_sql` tool. Confirm actual catalog support for KpiCard, FilterBar and SourceNote; the eval can use stand-ins, which are not proof of shipping renderers. Use native Table/text with source metadata if unavailable. Verify broker-only figures and safe denial, including filters and drill-down.
- **C6 and MVP / SAN-1846, SAN-1766 — MODEL** [Business Intelligence README](https://github.com/CopilotKit/OpenBot/blob/main/examples/business-intelligence/README.md), [score.ts](https://github.com/CopilotKit/OpenBot/blob/main/examples/business-intelligence/eval/score.ts), [eval.test.ts](https://github.com/CopilotKit/OpenBot/blob/main/examples/business-intelligence/eval/eval.test.ts). Reuse unchanged native baseline; adapt scoring/cases in the existing MDE testing area under `tests/`, not upstream examples. Score actual accepted surfaces against exact fixture/DB values, source metadata, right visual, same surface, no made-up figure or empty chart, and transport parity. Run `bun test ./examples/business-intelligence/eval/eval.test.ts`; record engine/stand-in skips and separately prove real MDE managed Mastra and deployed browser path. No paid live model eval without authorization.
- **C5 / SAN-1845 and SAN-1760; reports / SAN-1774 — REFERENCE ONLY** [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [V2 identity decision](https://github.com/amoai-tech/mde-openbotv2/blob/main/docs/mde/decisions/0001-identity.md). Reuse restricted actor-resolving service and SQL policies; verify merged PR #33 before treating identity as accepted. Reauthorize every read, filter, drill, private report and export; no model/user-supplied actor or broad grants. Two genuine users/businesses, revoked membership, direct report/version/export denial and refresh required. No new auth, business gates or hosted DDL.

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

Use a separate worktree per verified Linear slice under /home/sk/mde-open-wt/. PR #16 is merged: reuse its code, do not reopen it or duplicate tasks; any remaining runtime fixes need a focused follow-up under the existing owning task. Inspect current scripts before running:

```sh
bun install --frozen-lockfile
bun run typecheck:mastra
bun test scripts/model-lock.test.ts
bun test agent-mastra/src/mastra/index.test.ts
bun test ./examples/business-intelligence/eval/eval.test.ts
bun scripts/model-compat.ts --harness agent-mastra --tags latest,source --out /tmp/mde-model-compat.json
```

Run rental-specific tests and disposable DB probes from the branch containing them. Replay is not live provider proof; changed client pins require native live compatibility evidence per docs/releasing.md. Use approved secret injection; never log credentials. Run relevant required CI and browser tests (Chromium and WebKit, desktop and 390px). Prove actual tool calls, continuation, Stop/Retry, two-user isolation, native connected Bot parity, refresh/restart, exact database readback, and idempotent writes. Capture revision, environment, test output and redacted receipts. Deploy only with owner authorization, verify Railway health and exact image revision, and repeat live journeys. No public launch until explicitly authorized.

## 8. Linear execution order — improve the current steps, not create new issues

Verified Linear titles/statuses on 2026-12-21. Parent trackers [SAN-1841 · EPIC · MDE-OpenBot V2 — Migrate Mastra, Supabase and MDE business features](https://linear.app/amo100/issue/SAN-1841) (Backlog) and [SAN-1870 · MDE-V3 Phase 1 — Native OpenBot foundation and incremental MDE integration](https://linear.app/amo100/issue/SAN-1870) (In Progress) should reference these deltas in their existing checkpoints; no new roadmap or dependency changes. Status is workflow metadata, not live proof. Proposed ticket edits below; Linear itself is unchanged by this documentation PR.

| Order / existing task | Change to current steps; success criterion |
|---|---|
| 1. [SAN-1842 · V2 01 — Port native MDE tenant and preserve upstream baseline](https://linear.app/amo100/issue/SAN-1842) — Done | Retain Step 1.1–1.3 historical evidence; verify Fintech-derived agent/skill declarations still load twice and grant intersection works. No reopen or new tenant project solely for this strategy. |
| 2. [SAN-1843 · V2 02 — Port Supabase schema, secure TLS and exact rental search](https://linear.app/amo100/issue/SAN-1843) — Backlog | Extend 2.3 to preserve filters, currency, source, completeness and exact IDs in canonical reads; add deterministic scoped metric reads only when the broker report is needed. Explorer data-source reference in §5. Verify SQL equality/negative TLS/filter/role tests. |
| 3. [SAN-1844 · V2 03 — Port managed Mastra and prove real rental chat](https://linear.app/amo100/issue/SAN-1844) — Backlog | Steps 3.1–3.3: reuse merged PR #16; validate results before native render_ui, preserve native guidance and tool parity, bound reads/cancellation. Explorer architecture/verification in §5. Test real provider, stock connected Bot and matching DB records, no duplicate compose runtime. |
| 4. [SAN-1845 · V2 04 — Port identity, persistence and viewing transactions](https://linear.app/amo100/issue/SAN-1845) — Backlog | Steps 4.1–4.3: reconcile merged PR #33 and [SAN-1760 · New Supabase 03 — One MDE login for customers, brokers and businesses](https://linear.app/amo100/issue/SAN-1760) (Done, not V2 hosted proof). Verify decision 0001, two users, revoked scope, private filters/drills and atomic viewing receipt; no repeated write to fix visuals. Can prepare in parallel with Steps 2–3; private reports/writes wait for identity. |
| 5. [SAN-1846 · V2 05 — Port discovery UI, maps and shared business features](https://linear.app/amo100/issue/SAN-1846) — Backlog | Step 5.2: adapt Explorer catalog rules to native cards, table, maps and supported BI visuals. Step 5.3: prove two-ID comparison, refine in place, preserve actual IDs and map coordinates. Use BI eval baseline in §5; real browser at desktop/390px, refresh and empty/error. |
| 6. [SAN-1801 · EPIC · MDE Open UI — Business workspaces (broker, organizer, partner, admin)](https://linear.app/amo100/issue/SAN-1801) — Backlog | Existing Steps 1.1–2.2: after rental loop, select broker workspace owner and add one read-only viewing report with native BI guidance. Role filter, dates, source, units and drill-down match canonical SQL. Extend organizer/venue only after their data exists. Coordinate [SAN-1774 · Enable Native OpenBot Artifacts, Reports and Sharing](https://linear.app/amo100/issue/SAN-1774) (Backlog) for private export/revoke proof; not a core dependency. |
| 7. [SAN-1847 · V2 06 — Verify isolated Railway deployment and migration acceptance](https://linear.app/amo100/issue/SAN-1847) — In Progress | Steps 6.1–6.3: deploy only with authorization; reuse existing services and probe suite. Coordinate existing [SAN-1766 · Mastra 07 — Test real Ask MDE searches, viewings and customer privacy](https://linear.app/amo100/issue/SAN-1766) (In Review) harness patterns, without assuming V1 evidence or changing V1 code. Exact revision, actual domain, two accounts, native UI/DB, restart and rollback. |

### Acceptance matrix — additions to the existing gates

All entries pending runtime implementation/verification; these are requirements, not results.

| Test | Evidence |
|---|---|
| GEN-01 Rental facts and comparison (C3/C6) | Actual DB rows vs rendered IDs, prices in COP, exact two bedrooms, no invented coordinates; compare exact two IDs, refine furnished on the same surface. |
| GEN-02 Data truth and compatibility (MVP) | Authorized broker asks last month's viewing totals by status, then by month; counts equal scoped SQL, period/timezone/unit/source clear; chronological line and ranked bar only if supported; invalid result shape/unknown metric denied, zero distinguished from missing. |
| GEN-03 Native render lifecycle (C4/C6) | BI baseline positive and negative scores; managed plus stock AG-UI parity; accepted component response, follow-up same surface, unsupported props rejected, no new chart on empty/denied/unreachable; Stop/Retry and refresh preserve correct state. |
| GEN-04 Private data isolation (C5/MVP) | Two businesses; direct filter, drill, replay, private report and export attempts cannot cross business scope; role revocation denies future access; no source writes caused by visual refinement. |
| GEN-05 Runtime acceptance (gate 7) | Browser desktop/390px, real tool calls, persisted viewing receipt and idempotency, exact Railway revision/health and restart; separate fixture/CI/live evidence. |

Highest-value next action: verify merged rental read path with the native comparison and refinement journey, then complete identity and viewing proof. No runtime completion is claimed by this document.

## 9. Execution checkpoint — 2026-12-21

- PR #7 and #30 release-note reruns passed after adding the documentation-only changelog. PR #7 remains behind main; reconcile the shared README without overwriting either plan.
- PR #16 revision 03fc6e602: model-lock and rental tool tests 28 passed, 0 failed, 156 assertions. Strict Mastra typecheck output contains no compiler diagnostics. Native compatibility CI passed; live NVIDIA execution is not yet proven. Review the temporary provider type assertion in agent-mastra/src/mastra/index.ts against installed SDK types.
- PR #16 Codacy reports 44 findings; classify against actual code and PostgreSQL execution. Chromium shard 4 and aggregate verify failed; direct log retrieval returned HTTP 404. Obtain original failure before modifying browser code.
- Railway mde-openbot-v2 development: mde-openbot and mde-mastra online, existing persistent PostgreSQL volume attached. Verify exact deployed revisions, private service connectivity and actual user journey before deployment acceptance. No deployment performed.

**Later same-day GitHub/Linear recheck:** PR #16 and PR #33 are now merged. SAN-1760 and SAN-1842 are Done in Linear; V2 hosted acceptance remains independent. The above PR #16 failures are historical head observations, not a claim about current main. Recheck current CI and actual runtime before fixing anything.

### Ordered execution gates

| Gate | Existing implementation / test | Required evidence |
|---|---|---|
| 1 | scripts/release-note-check.ts; PR #7 and #30 | Current checks and review threads resolved |
| 2 | agent-mastra/src/mastra/index.ts; scripts/model-lock.test.ts | Strict types, replay and actual NVIDIA tool continuation |
| 3 | agent-mastra/src/mastra/mde-tools.ts; rental-contract.ts; supabase/probes/run_rental_reads_local.sh | Actual inventory matches search and detail |
| 4 | supabase/probes/run_identity_local.sh | Two genuine accounts isolated, including history |
| 5 | Native OpenBot UI and AG-UI; existing BI eval and browser harness | Cards, maps, grounded comparison, accepted native surface update, mobile, refresh and restart; GEN-01/03 |
| 6 | supabase/schemas/mde_private/functions/request_viewing.sql; supabase/probes/run_viewing_local.sh | Authorized atomic receipt, duplicate retry and denied actor |
| 7 | Existing Railway development services | Exact revision, health, logs, persistent storage and live acceptance; GEN-05 |
| 8 | Existing business workspace and authorized scoped reads (after rental loop) | GEN-02/04; native report and role denial without new runtime |

References: https://mastra.ai/docs/agents/tools ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://github.com/CopilotKit/OpenBot/blob/main/docs/deployment.md ; https://docs.railway.com/deployments/healthchecks .

Proceed in dependency order. Independent read-only checks may run concurrently. Do not mark any gate complete without evidence or weaken required checks.
