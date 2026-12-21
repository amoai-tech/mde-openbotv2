# Native OpenBot acceptance matrix and MVP roadmap

Owner-approved planning, 2026-12-19. Linear [SAN-1870](https://linear.app/amo100/issue/SAN-1870) owns progress. Baseline v1.2.25; upstream latest observed v1.3.0. Upgrade separately. Native capability is not evidence of deployment acceptance. Intelligence is separately licensed; verify entitlement.

## Phase 1 audit and acceptance

All 23 existing acceptance tasks retained. Scope audit based on task titles and available scope excerpts; not a full code duplication audit. No confirmed redundant task requiring deletion. Prefer configuration and verification over implementation.

| Existing task | Native building block / reuse decision | Real-world acceptance |
|---|---|---|
| SAN-1871 | Provider, chat, run lifecycle; no custom adapter | Real NVIDIA stream, Stop/Retry; last recorded 8/11 |
| SAN-1872 | Native sign-in and roles | Two genuine accounts cannot access each other's chats |
| SAN-1873 | Intelligence threads and operational storage | Recall, refresh and approved restart preserve history |
| SAN-1874 | Official pinned image | Isolated local health and chat |
| SAN-1875 | Official Bun scripts and tests | Frozen install and focused regression pass |
| SAN-1876 | Fintech tenant configuration | MDE brand without new shell |
| SAN-1877 | Native tenant build | Branded runtime and no duplicate seeds |
| SAN-1878 | Native Bots | One Ask MDE, General Assistant control |
| SAN-1879 | Native Skills and grants | Only working skills exposed; no admin escalation |
| SAN-1880 | Native research Apps | Real sources for neighborhood research |
| SAN-1881 | Native generative UI | Interactive card survives refresh |
| SAN-1882 | Native Memory and Routines | Recall/correct preference and user-specific reminder; no new worker |
| SAN-1883 | Official managed Mastra | NVIDIA inference and deterministic tool |
| SAN-1884 | Native AG-UI and managed token | Actual chat succeeds; invalid token denied |
| SAN-1885 | Official guidance adapter | Role/tool guidance once, continuation and cancellation |
| SAN-1886 | Existing Supabase schema | Migration and effective grants audit |
| SAN-1887 | Existing restricted TLS connection | Authorized read; bad certificate and writes denied |
| SAN-1888 | Shared canonical business operation | Exact bedroom/budget filters, empty/error cases |
| SAN-1889 | Native Apps/MCP + Mastra | Same real search through built-in and stock connected bot |
| SAN-1890 | Native renderer first | Correct listing card/details and durable replay |
| SAN-1891 | Native UI extension if needed | Google Maps marker matches canonical coordinates |
| SAN-1892 | Native auth + verified business identity | Stable issuer/subject and private access isolation |
| SAN-1893 | Existing pgvector, optional | Measured ranking improvement with structured fallback |

All acceptance remains subject to current Linear evidence; do not infer completion from upstream availability. No new tasks or dependency changes. Phase 1A: platform, native features and restricted DB. Phase 1B: one rental vertical slice, maps and identity decision. Identity must precede private reads/writes; optional vector work cannot block core.

## Phases 2–5

| Phase | Reuse native | MDE-specific work | Exit proof |
|---|---|---|---|
| 2 Discovery | Skills, Apps, research, memory, cards | Rentals, viewing, events, restaurants, venues, trips, Maps | Grounded discovery and persisted viewing request |
| 3 Transactions/business | Artifacts, dashboards, routines, permissions | Stripe checkout/webhooks, ticket QR, booking and partner records | Idempotent payments/tickets and authorized reports |
| 4 Launch/growth | Admin, audit, supported channels, native onboarding | Launch certification, supported messaging integration, operational monitoring | Owner-authorized launch, rights and availability certification, isolation and recovery |
| 5 Optional advanced | Agent computers, additional agents, learning, proactive tools | Measured semantic ranking and specialized automation | Demonstrated benefit, isolated computers, bounded costs |

Native reports do not replace canonical transaction ledgers. WhatsApp is not assumed native; verify supported channel and reuse existing integration. Shared computers are disabled for customers until isolation is proven. No commercial approval gates during development; security, consent, truthful provenance and audit remain mandatory.

## Implementation rule

For every task record upstream feature and pinned reference, configuration, existing MDE code, demonstrated gap (if any), focused positive/negative tests and exact runtime evidence. Use native run lifecycle and centralized retries; do not stack retry loops. No duplicate provider, chat runtime, scheduler, memory database, vault, app manager or generic dashboard builder. Preserve existing work and dependencies. No implementation, merge or deploy authorized by this document.

## Official references

- [Pinned README](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/README.md)
- [Configuration](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/configuration.md)
- [Agent frameworks](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/agent-frameworks.md)
- [Research](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/web-research.md)
- [Releases](https://github.com/CopilotKit/OpenBot/releases)
- [v1.3.0](https://github.com/CopilotKit/OpenBot/releases/tag/v1.3.0)

Pinned README/configuration and framework/research documents reviewed; release notes show v1.3.0 busy-run recovery and database cleanup, v1.2.25 artifact and conversation cache improvements, v1.2.24 centralized Mastra retries and tenant stylesheet fix. Verify each exact configuration against deployed version before enabling.

## Additional native capability checks

| Capability | Phase | Acceptance |
|---|---|---|
| Vault | 1 | Credentials remain server-side and scoped; unauthorized access denied |
| Knowledge | 2 | Authorized source retrieval, no private leakage |
| Artifacts/canvas | 3 | Grounded report and same-surface follow-up |
| Channels | 4 | Supported channel, identity, opt-out and retry |
| Computers | 5 | Per-user isolation before enabling |

Rental cards: [how Ask MDE draws them](rental-cards.md). See [examples adaptation](examples-adaptation.md) and [roadmap](roadmap.md). Verify licensing, actual pinned configuration and runtime support for every enabled capability.

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
