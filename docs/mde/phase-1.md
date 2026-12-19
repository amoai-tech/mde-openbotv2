# Phase 1 — Native MDE foundation, one verified slice at a time

Status: proposed for owner approval. Documentation only. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Reuse [SAN-1842](https://linear.app/amo100/issue/SAN-1842), [SAN-1847](https://linear.app/amo100/issue/SAN-1847), [SAN-1810](https://linear.app/amo100/issue/SAN-1810), [SAN-1843](https://linear.app/amo100/issue/SAN-1843) and [SAN-1719](https://linear.app/amo100/issue/SAN-1719); verify current scope and dependencies before starting. Linear remains the master tracker.

## Outcome and scope

A branded MDE workspace with native Google sign-in, NVIDIA chat, Ask MDE, shared skills, research, native interactive UI and durable private conversations. Then prove a separate Mastra connection and one read-only rental search against existing Supabase. No booking writes or public launch in this phase. Do not add business approval gates. Security and isolation remain mandatory.

The owner demonstrated a live native chat and the phrase Emerald Mango 472; because the phrase appeared in the prompt, this is not independent recall evidence. News accuracy is not certified. Preserve the working deployment. Existing [PR #2](https://github.com/amoai-tech/mde-openbotv2/pull/2) is a source of reusable slices, not a deployment unit. Do not merge it wholesale or discard its work.

Pin the proven v1.2.25 baseline (verify actual runtime first). Upstream latest release observed 19 December 2026 is v1.3.0; evaluate separately, never combine an upgrade with a tenant or agent change.

## Architecture and ownership

```mermaid
flowchart TD
 U[Customer or admin] --> O[Native OpenBot workspace and auth]
 O --> N[Native General Assistant or Ask MDE]
 O --> M[Private managed Mastra test bot]
 N --> I[Native research and model gateway]
 M --> B[One authorized business operation]
 B --> S[(Existing Supabase business database)]
 S --> V[Optional pgvector retrieval]
 O --> P[(Separate operational PostgreSQL)]
 O --> C[Native CopilotKit and AG-UI renderer]
```

Native and Mastra are alternative agent execution paths. No second chat runtime, duplicated agent receiver, new database, custom auth UI, or routines worker. CopilotKit Intelligence supplies its documented thread and memory services; do not assume all conversation state is stored locally. Shared computer is not an isolation boundary: disable customer computer access until isolation is proven.

## Execution rules

- [ ] Owner approves this plan and first implementation slice.
- Check exact Linear task, existing PRs, clean worktree and dependencies. Use /home/sk/mde-open-wt/; preserve existing local .env, credentials, volumes and production.
- Read AGENTS.md and relevant skills. Verify pinned manifests, installed types and extension points before coding.
- For each slice: implement, run focused functional/regression tests, inspect actual results, record evidence, open focused PR, obtain required merge/deploy approval, verify Railway development, then continue. Independent read-only preparation can run in parallel; runtime changes are sequential.
- Failure: stop that dependency chain, capture redacted error and exact revision, fix at source, rerun failed test and previous smoke. Do not advance on a green build alone.
- Keep existing CI; batch related fixes before pushing. Never bypass required checks. Do not use production as QA.
- Record evidence: date, commit/image digest, environment, command, expected/actual, screenshot or sanitized log, pass/fail, remaining blocker. No secrets or private transcripts in Git.

## Step-by-step execution list

### 1. Verify native baseline (no code change)

- [ ] Verify deployed digest, health, Google login/logout, NVIDIA model, Intelligence entitlement, operational volume and recovery evidence.
- [ ] In a fresh chat set a unique phrase; ask for it without repeating it. Refresh, reopen, and after an authorized restart verify history. Separately test cross-chat memory only if enabled.
- [ ] Two real accounts: regular user cannot read another user's chat, files, memory or admin settings; test direct requests as well as UI. Disable shared computer access for customers.
- [ ] Test streaming, stop, retry, errors, mobile 390px, keyboard and research citations. Check cited pages against claims.
- Pass: real chat and persistence work; no unexplained 401/500, unauthorized access denied. Save baseline evidence. Do not restart or reset working service without approval.

### 2. Reproduce locally

- [ ] Reuse clean baseline worktree after verifying HEAD and status. Use separate ignored .env with approved existing secret references; do not copy credentials into Git or overwrite original.
- [ ] Use official image pinned by digest, loopback port 3301, fresh named volume mounted at /var/lib/postgresql, EMBEDDED_POSTGRES=on. Follow pinned deployment guide; keep public team auth on Railway.
- [ ] For source work use Bun pinned by repo, bun install --frozen-lockfile, bun run generate:app-config, bash scripts/start.sh (inspect port and provisioning behavior first; use isolated local settings).
- Pass: local health and chat, restart retains data; no production connections or changed existing volumes. Source and deployed version recorded.

### 3. Tenant and brand (first implementation PR)

- [ ] Inspect examples/fintech at pinned tag; copy only required configuration into config/mde/; never edit upstream examples.
- [ ] Actual upstream files: brand.yaml, agents.yaml, channels.yaml, knowledge.yaml, model.yaml, skills.yaml; agents/ and catalog/ are optional only as required by schema.
- [ ] Reuse valid config/mde changes from PR #2 selectively. Start with native General Assistant; MDE name, logo, theme, navigation and model defaults. No remote endpoints or business credentials.
- [ ] Set TENANT_PACKAGE_DIR to verified runtime-relative path. Build frontend config using scripts/generate-app-config.ts; use same tenant at build/runtime. If a derivative image is required, reuse config/mde/Dockerfile from PR #2 after reviewing its pinned base and build; do not rebuild the released server.
- [ ] Follow docs/app-guidelines.md and docs/design-system.md. Verify contrast, keyboard, mobile and desktop screenshots.
- Pass: native chat still works, MDE brand visible, repeated tenant load/restart does not duplicate records; no shared runtime regression.

### 4. Native Ask MDE and shared skills

- [ ] Add one built-in Ask MDE in config/mde/agents.yaml with concise Medellín role, truthful provenance and no unsupported availability or booking claims. Preserve General Assistant as QA control.
- [ ] Use config/mde/skills.yaml and schema-supported skill files. Enable only working skills. Developer skills under .claude/skills are not customer skills.
- [ ] Use native bot grants and admin controls; auto-provision only through supported tenant behavior, verify repeat login.
- Pass: customer asks about Laureles versus El Poblado, receives useful grounded answer; correct bot role and tools, no duplicates or admin grants to customers.

### 5. Native tools, UI and routines

- [ ] Configure supported research apps (Exa, Parallel, Firecrawl as available) using native admin settings and consent; verify real search and source reading. Do not invent tool names or credentials.
- [ ] Reuse native chat renderer, cards, approval/question UI, links, streaming and settings tools. Inspect app/src/components/ and native AG-UI event/catalog contracts before adding any component. No second CopilotKit runtime.
- [ ] Verify a native interactive card survives refresh, correct selection, keyboard and mobile. Later custom rental cards/maps must use verified native extension seams and shared typed record IDs.
- [ ] Test a user-specific reminder using native routines, and memory correction/removal. Do not add a worker or schedule unauthorized actions.
- Pass: actual tool calls and results, no fabricated sources, durable UI, routine runs as correct user, no cross-user data.

### 6. Managed Mastra independently

- [ ] Read agent-mastra/src/mastra/index.ts, package.json and lockfile, pinned agent-frameworks guide and official adapter types. Reuse official managed image or minimal pinned Dockerfile from PR #2 only if custom tools require it.
- [ ] Private Railway service on documented port (4213 for existing harness); no public agent endpoint. Preserve working NVIDIA config. Verify health, real inference, streaming, valid token accepted and missing/wrong rejected.
- [ ] Distinguish managed x-openbot-agent-token from generic bring-your-own-agent Authorization header. Verify actual OpenBot outgoing request path and token contract; do not guess environment variables or disable auth to fix 401.
- [ ] Register separate test bot through documented native mechanism; prove actual browser chat, not just direct curl. Add one deterministic harmless tool and test continuation, cancellation, errors and role/tool guidance exactly once on every run. Use official guidance receiver, no duplicate processor.
- Pass: native OpenBot to Mastra chat and tool result end to end, unauthorized requests denied, General Assistant unaffected. No Supabase connection yet.

### 7. Supabase read-only foundation

- [ ] Verify existing project, schema, migration ledger, RLS, effective grants and restricted role. Read relevant Supabase skill and docs/api-and-migrations.md before changes. No hosted DDL by hand.
- [ ] Reuse existing restricted rental reader and TLS verify-full connection from PR #2 after reviewing actual grants. Keep DSN/CA server-only; no service-role key in browser/model. Verify invalid CA/hostname fails.
- [ ] Reuse examples/mde/rentals/db.ts and agent-mastra/src/mastra/mde-tools.ts only after verifying paths in PR #2; move MDE code to approved MDE-owned location if needed, not upstream examples. One canonical server operation for search/details; typed inputs/outputs, parameterized query, bounded result count and normalized errors.
- [ ] Test structured exact-bedroom, neighborhood and budget filters before semantic search. Return original listing IDs, prices, provenance and links. Do not add commercial eligibility gates.
- Pass: real Laureles furnished two-bedroom search under COP 3M, correct filters and details, empty/error states, no private columns or writes. If no inventory, report zero truthfully.

### 8. Connect Ask MDE to proven Mastra and rental tools

- [ ] Only after steps 6–7 pass, configure Ask MDE to use verified managed path. Keep one customer assistant and enable Find Apartments; Compare Properties only when supported.
- [ ] Reuse native tool catalog/AG-UI rendering. Add shared discovery components under app/src/components/discovery/ and maps/ only if native catalog cannot express needed records. Thin routes under app/src/routes/_authed/_app/; typed client under app/src/lib/mde/.
- [ ] If API change needed, follow server-first spec/generated clients, server, then app sequence in AGENTS.md. Released server image is not editable source; prove supported extension or private adapter before proposing code. Update screen guide, docs and native tools for new jobs.
- Pass: chat -> real tool -> grounded cards -> correct listing detail -> refresh restores card. No 401, false availability, or duplicate assistant. Mobile and desktop pass.

### 9. Identity decision and pgvector preparation

- [ ] Preserve native Google login for baseline; follow decisions/0001-identity.md to test Supabase OIDC option in isolated QA. Owner chooses authoritative identity after proof; no second login, email-only linking or model-supplied actor IDs.
- [ ] Verify stable issuer/subject mapping, role resolution, logout and two-user isolation before any private business read/write. No hosted auth settings changes without approval.
- [ ] Inspect existing pgvector schema, embedding model/dimensions, indexes and retrieval quality. Do not create new vector storage or re-embed inventory unless measured need. Compare semantic results against structured filters; enforce hard constraints after retrieval, fallback to structured search on vector failure.
- Pass: documented identity decision with actual evidence; semantic evaluation demonstrates benefit without incorrect price/bedroom filters. Vector work is optional for core structured search and cannot block it.

## User journeys and future skills

| Skill | Example | Phase 1 behavior |
| --- | --- | --- |
| Explore Medellín | Compare neighborhoods | Native grounded research |
| Find Apartments | Two bedrooms under COP 3M | Enable after step 8 |
| Compare Properties | Compare three actual listings | Enable only with tested record selection |
| Schedule a Viewing | Request tomorrow at 10 | Later atomic lead/showing workflow |
| Discover Events | Salsa this weekend | Later canonical event search |
| Find Restaurants | Rooftop dinner | Later Places and supported requests |
| Find Venues | Space for 50 guests | Later venue inventory |
| Plan a Trip | Three days in Medellín | Later itinerary workflow |
| Property Investment | Compare rental yields | Later grounded calculations |
| My Bookings | Show my reservations | Later authorized private reads |

```mermaid
sequenceDiagram
 participant U as Customer
 participant O as OpenBot
 participant M as Mastra
 participant S as Supabase
 U->>O: Find 2BR in Laureles under COP 3M
 O->>M: Authorized AG-UI run
 M->>S: Restricted parameterized search
 S-->>M: Grounded listing records
 M-->>O: Tool result and native UI events
 O-->>U: Cards and details
 U->>O: Refresh conversation
 O-->>U: Restore saved conversation and cards
```

Later viewing workflow: signed-in customer -> server-resolved actor -> idempotent RPC -> one lead and showing -> broker dashboard -> customer status. No approval gate during development; security, consent and truthful provenance still apply. Maps are part of the existing Phase 1 rental checkpoint; events, payments, dashboards and bookings get separate vertical slices after foundation.

## Test commands and delivery checkpoints

Run from the approved worktree, using pinned dependencies and isolated environment. Root scripts verified against v1.2.25 package.json:

```sh
git status --short
git diff --check
bun install --frozen-lockfile
bun run generate:app-config
bun run lint
bun run typecheck
bun run test:ci
```

Use focused bun test <actual test file> first; inspect existing tests and CI before choosing files. For smoke: bun run test:smoke only against isolated configured target. For API changes use bun run api:lint and bun run api:generate per upstream rules. Browser tests use existing Playwright config/scripts, verify Chrome and Safari (or record unavailable Safari explicitly; WebKit is not actual Safari). Verify Railway /health, exact deployed digest, logs, actual chat and restart persistence after each authorized deployment. No full test suite was run for this documentation-only proposal.

```mermaid
flowchart TD
 A[Approve slice] --> B[Implement smallest change]
 B --> C[Focused functional tests]
 C --> D{Pass?}
 D -- No --> E[Fix root cause]
 E --> C
 D -- Yes --> F[Required CI and review]
 F --> G[Owner merge and deploy approval]
 G --> H[Railway development real journey]
 H --> I{Acceptance proven?}
 I -- No --> E
 I -- Yes --> J[Record proof and start next slice]
```

## Official references

- [Pinned architecture](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/architecture.md), [configuration](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/configuration.md), [development](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/development.md), [deployment](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/deployment.md).
- [Fintech example](https://github.com/CopilotKit/OpenBot/tree/v1.2.25/examples/fintech), [managed Mastra source](https://github.com/CopilotKit/OpenBot/tree/v1.2.25/agent-mastra), [agent frameworks](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/agent-frameworks.md).
- [Upstream releases](https://github.com/CopilotKit/OpenBot/releases), [current upstream docs](https://github.com/CopilotKit/OpenBot/tree/main/docs), [iPix docs index](https://github.com/amoai-tech/ipix-open/blob/main/docs/README.md). iPix is a reference, not proof MDE works.
- [CopilotKit](https://docs.copilotkit.ai/), [AG-UI](https://docs.ag-ui.com/), [Mastra](https://mastra.ai/docs), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [pgvector](https://supabase.com/docs/guides/database/extensions/pgvector), [Supabase OAuth server](https://supabase.com/docs/guides/auth/oauth-server).
- Repository [architecture](architecture.md), [file structure](file-structure.md), [identity decision](decisions/0001-identity.md), [AGENTS](../../AGENTS.md).

## Approval

Approve the plan first. Start step 1 only; do not authorize every future merge or deployment by approving this document. Record acceptance per step and update existing Linear tasks. Production remains untouched.

## Native-first MVP alignment (owner-approved planning)

Use [native feature acceptance matrix](native-feature-acceptance.md) as the capability and duplication review. Phase 1A certifies the platform through native tools/UI, managed Mastra and restricted Supabase; Phase 1B proves one real rental operation and native card, then existing map and identity checkpoints. Keep existing Linear dependencies and statuses; SAN-1871 remains active. Resolve identity before private access. Optional vector work is not a core prerequisite. Phase 2 expands discovery and viewing; Phase 3 adds transactions, business reports and routines; Phase 4 certifies launch and supported channels; Phase 5 adds optional advanced capabilities. No new runtime, custom scheduler, memory store or provider adapter without demonstrated gap. Planning approval does not authorize implementation, merge or deployment.

## Foundation completion and BI evaluation

Use [implementation matrix](implementation-matrix.md) and [examples adaptation](examples-adaptation.md). SAN-1871 remains the current checkpoint; historical 8/11 is not fresh acceptance. Prove native streaming and Stop/Retry before advancing. Adapt BI deterministic scoring for exact records, native UI, stock AG-UI parity and refresh. Keep optional vector work outside the core exit. Verify map coordinates against canonical listing IDs. No private access before identity proof. See [Phase 2](phase-2.md) only after required foundation acceptance.

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
