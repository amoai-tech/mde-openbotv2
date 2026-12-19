# MDE V2 architecture

Status: foundation; describes the intended design, not runtime acceptance. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Verified against upstream OpenBot v1.2.25 (`e0fd8e7`), 19 December 2026. Anything marked **open** or **to verify** is not settled.

```mermaid
flowchart TD
 U[Customer or business user] --> O[Native OpenBot app and server]
 O --> G[AG-UI gateway]
 G --> M[Managed Mastra: Ask MDE]
 G --> X[Connected AG-UI Bot]
 M --> B[Shared business operations]
 O --> A[Authorized business API]
 A --> B
 X -. tool access: open .-> B
 B --> S[(Supabase business data)]
 O --> P[(Operational PostgreSQL)]
 G --> I[CopilotKit Intelligence]
```

## Parts and owners

| Part | Choice | Settled? |
| --- | --- | --- |
| Platform | Native OpenBot v1.2.25: workspace, chat, memory, routines, channels, approvals, artifacts | Yes |
| Assistant | One Ask MDE with ten shared skills (rentals, compare, viewing, events, restaurants, explore, trip, investment, venues, bookings); skills for features not yet built stay out of the default list until their tools exist | Yes (skill list to confirm) |
| Tenant | `config/mde/`, selected by `TENANT_PACKAGE_DIR` | To verify: loader, brand and seeding are repeat-safe |
| Agent runtime | Managed Mastra with MDE tools and workflows | Yes; resolved versions to verify from the lockfile |
| Business data | Existing Supabase database: schema, RLS and RPCs reused | Yes |
| Operational data | OpenBot's own PostgreSQL, isolated per environment | Yes |
| Identity | One login, mapped to a business profile | **Open**: [decision 0001](decisions/0001-identity.md) |
| Tool access for connected Bots | See below | **Open** |
| Maps and places | Google Maps; shared discovery record contract | To verify per feature |
| Payments | Stripe, test mode first | Later ([SAN-1731](https://linear.app/amo100/issue/SAN-1731)) |

## Identity

One authoritative login per person. The choice, the options and what has to be proven are in [decisions/0001-identity.md](decisions/0001-identity.md). Until it is decided, read-only inventory search of non-private data can proceed; anything private or any write needs a verified actor.

## Tool access

Upstream rule: anything a built-in Bot can do must also work for a Bot connected over plain AG-UI, with no private channel for a built-in engine. Upstream docs show connected agents loading OpenBot app tools by name (`<app>__<action>`) through `search_tools` and `call_found_tool` ([agent frameworks](../agent-frameworks.md#tools-that-load-by-name)).

MDE risk: tools registered only inside the managed Mastra agent are invisible to a connected Bot. The path to prove: one MDE business operation (rental search) called by Ask MDE and by a stock AG-UI agent that knows nothing about OpenBot, with the same authorization and the same result. How the operation is exposed to connected Bots (as an app tool, an authorized business API, or another supported route) is **open** and decided with the first working rental slice. Do not expose unrestricted database access.

## Business operations and data

- Business operations are typed functions in one place (`app/src/lib/mde/` and the Mastra tools), called by both screens and the assistant. Manual filters and AI search must return the same records.
- The business database stays in Supabase. Use its restricted runtime role with verified TLS; no service-role bypass, no hosted DDL. New tables (events, restaurants, trips, payments) go through `supabase/schemas/` and a reviewed migration.
- Structured search first. Vector search only under [SAN-1814](https://linear.app/amo100/issue/SAN-1814).
- Data is truthful: unknown stays unknown, external results are labeled as external, and availability is never invented.

## Generative UI

Use native CopilotKit and AG-UI generative UI and the shared components in the design system. Results the assistant shows (cards, tables, map) are built from the same records as the screens. Do not generate HTML or Leaflet maps; use the native map only when the tool result supports it.

## Isolation

Two real accounts must never see each other's chats, memory, files, credentials, tools or records. A shared computer is not an isolation boundary: keep computer tools off for untrusted users until per-user isolation is proven.

## Deployment

Isolated Railway project, pinned images, separate operational storage and no change to the original MDE, Fintech or iPix services: see [railway-deployment-plan.md](railway-deployment-plan.md).
