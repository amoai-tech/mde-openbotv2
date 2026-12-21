# Official OpenBot review and release adoption

Status: proposed roadmap extension; owner [SAN-1870](https://linear.app/amo100/issue/SAN-1870). Baseline v1.2.25; latest release reviewed v1.3.0. Main documentation is discovery evidence, not a contract for the pinned runtime. No upgrade authorized.

## Official sources and decisions

| Source | Reuse decision |
|---|---|
| [README](https://github.com/CopilotKit/OpenBot/tree/main) | Native workspace, Bots, Apps, skills, memory, Learning and channels; verify entitlement |
| [Architecture](https://github.com/CopilotKit/OpenBot/blob/main/docs/architecture.md) | Operational PostgreSQL, Intelligence, governed tools, audit, optional artifact object storage; no shared computer for customers |
| [Configuration](https://github.com/CopilotKit/OpenBot/blob/main/docs/configuration.md) | Tenant YAML, compatible model endpoint, model policy, grants and provider configuration |
| [Development](https://github.com/CopilotKit/OpenBot/blob/main/docs/development.md) | Official local stack, migration and API compatibility checks |
| [Deployment](https://github.com/CopilotKit/OpenBot/blob/main/docs/deployment.md) | Pinned image, persistent storage, native server schedules; no extra worker |
| [Mastra](https://github.com/CopilotKit/OpenBot/tree/main/agent-mastra) | Existing managed agent; verify actual package versions and private ingress |
| [Agent frameworks](https://github.com/CopilotKit/OpenBot/blob/main/docs/agent-frameworks.md) | Native tool discovery, run guidance exactly once, central retries; stock AG-UI parity |
| [iPix docs](https://github.com/amoai-tech/ipix-open/blob/main/docs/README.md) and [PR64](https://github.com/amoai-tech/ipix-open/pull/64) | Reuse staged acceptance, source mapping and release evaluation; not fashion-specific workflows |

Main docs headings and relevant passages reviewed; iPix PR patch inspected. Before implementation inspect exact pinned source, symbols and installed versions. See [pinned docs](https://github.com/CopilotKit/OpenBot/tree/v1.2.25/docs).

## Release adoption matrix

Source: [v1.3.0 release](https://github.com/CopilotKit/OpenBot/releases/tag/v1.3.0). Candidate behavior, not installed proof.

| Change | MDE example / existing owner | Acceptance |
|---|---|---|
| Midstream recovery and terminal failure reporting | Rental answer interrupted / SAN-1871 | No duplicate text or incomplete tool execution; failure not success |
| Busy-run backoff, engine memory protection | Concurrent searches / SAN-1871 | Bounded retry and recovery under load |
| Database cleanup and migration 0320 | Long-lived workspace / SAN-1873 | Restore rehearsal, history intact, cleanup verified |
| Missing parts event and deployment notSetUp | Search app unavailable / SAN-1880 | Distinguish missing setup, permission denial and empty results |
| Source citation correction | Restaurant research / SAN-1880 | Unread pages not cited |
| Tool discovery restrictions | Customer vs admin / SAN-1879, SAN-1889 | Ungranted tools absent and denied |
| Parallel tool argument fixes | Compare multiple apartments / SAN-1885 | Correct complete arguments; no partial calls |
| Helper cancellation | Stop trip research / SAN-1871 | No later side effects, reload preserves stopped state |
| Organization-scoped queues and app removal | Separate partner organizations / SAN-1892 | No leaked notices or cross-org app disruption |
| allowedDecisions | Sensitive authorized transaction / SAN-1782 | UI and server agree; no commercial development gate |
| Bot deep links and name routing | Open Ask MDE with a rental prompt / SAN-1878 | Correct bot, no automatic send |
| Time zone normalization | Medellín event time / SAN-1729 | Original timestamp preserved, correct local display |
| Routine cost accounting | Weekly business report / SAN-1772 | Bounded spend, correct owner |
| Object storage reasoning and version deletion | Report artifacts / SAN-1772 | If configured, scoped deletion permissions, retention policy and isolated deletion test |
| Provider quota diagnosis | NVIDIA failure / SAN-1871 | Correct error classification verified on actual provider |
| Context compaction and cache | Long itinerary / SAN-1873 | Earlier facts preserved; measure cost, no assumed NVIDIA savings |
| GPT/Claude harness changes and Gemini Helium | Optional model experiments / Phase 5 | Separate benchmark and entitlement; no model switch |

Earlier release references: [v1.2.25](https://github.com/CopilotKit/OpenBot/releases/tag/v1.2.25) artifact/cache improvements; [v1.2.24](https://github.com/CopilotKit/OpenBot/releases/tag/v1.2.24) centralized retries and tenant stylesheet; [v1.2.23](https://github.com/CopilotKit/OpenBot/releases/tag/v1.2.23) connection limits and recovery; [v1.2.22](https://github.com/CopilotKit/OpenBot/releases/tag/v1.2.22) watched/unattended limits. No release-note claim substitutes for testing.

## Core and advanced product workflows

| Phase | Native surface | Journey / acceptance |
|---|---|---|
| 1 | Workspace, chat, Bots, Skills, Apps, memory | Sign in, Ask MDE, search real rentals, select card, refresh; two accounts isolated |
| 2 | Research, knowledge, native cards, artifacts | Find restaurants/events, compare rentals, request viewing, save itinerary; canonical IDs and durable receipts |
| 3 | BI canvas, tables, charts, routines, scoped management | Partner asks for weekly revenue, drills down to authorized bookings, schedules report; totals reconcile |
| 4 | Onboarding, activity, supported channels | Customer receives supported notification and opens correct booking; opt-out and identity verified |
| 5 | Learning, subagents, handoffs, isolated computers, advanced research | Optional market analysis and forecasting; measure benefit, no new framework by default |

One customer chatbot, Ask MDE; business assistant only when needed and role-scoped. Native Chief of Staff/check-ins are optional patterns for business follow-up, not a replacement for the booking ledger. Native web research uses Parallel, Exa or Firecrawl where configured; internal inventory first, Google Places for grounded local identity, never claim external availability. No automatic WhatsApp support assumed. Native BI is for grounded conversational analysis; persistent transactional management screens may need thin domain UI. Native artifacts need configured storage. All native capabilities require installed-version proof.

## Target architecture

```mermaid
flowchart LR
 U[Customer or partner] --> O[Native OpenBot]
 O --> B[Built-in Bot]
 O --> M[Managed Mastra or connected AG-UI]
 B --> T[Native Apps and shared operations]
 M --> T
 T --> S[Supabase business data]
 T --> G[Maps and Stripe]
 O --> I[Intelligence and operational storage]
```

```mermaid
sequenceDiagram
 participant U as Customer
 participant A as Ask MDE
 participant T as Native tools
 participant D as Canonical data
 U->>A: Find two-bedroom rentals
 A->>T: Exact filters
 T->>D: Authorized query
 D-->>A: Canonical records
 A-->>U: Cards and map
 U->>A: Request viewing
 A->>T: Confirmed actor and listing
 T->>D: Idempotent transaction
 D-->>U: Durable receipt
```

```mermaid
flowchart TD
 A[New upstream feature] --> B[Check pinned support]
 B --> C{Already native}
 C -- Yes --> D[Configure and test]
 C -- No --> E[Evaluate separate upgrade or minimal adapter]
 D --> F[Record real acceptance]
 E --> F
```

## Execution boundary

Keep existing Phase 1–5 documents and Linear owners. Task references are proposed mappings, not verified changes to dependencies. No new issue, provider, framework, migration, deployment or launch authorization. Transport token is not human identity; verify actor mapping and RLS before private reads/writes. Keep native security/consent controls without commercial development gates. Use the existing upgrade process, exact digest, isolated storage and rollback proof before adopting v1.3.0. Full pinned source comparison, Mermaid rendering and runtime acceptance remain outstanding.
