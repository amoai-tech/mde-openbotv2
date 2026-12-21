# Where MDE code and config belong

Status: target layout, foundation. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Checked against the V2 tree at upstream OpenBot v1.2.25 (`e0fd8e7`) on 19 December 2026: only the paths marked "exists" are present today; the rest are targets. Inspect consumers before moving or creating anything.

```mermaid
flowchart TD
 T[config/mde: tenant, brand, skills] --> OB
 R[app/src/routes: thin pages] --> C[app/src/components: discovery, maps, mde/workspaces]
 C --> L[app/src/lib/mde: typed client and contracts]
 L --> API[Authorized business API on the OpenBot server]
 API --> BO[One server-side business operation]
 OB[Native OpenBot server] --> M[agent-mastra/src/mastra: MDE tools and workflows]
 M --> BO
 OB --> AT[Native app tools]
 AT --> BO
 BO --> S[supabase: schema, migrations, probes]
 S --> DB[(Existing Supabase business data)]
 OB --> OP[(Separate operational PostgreSQL)]
```

| Path | What goes here | Today |
| --- | --- | --- |
| `config/mde/` | Tenant package: brand, channels, model, knowledge, agents and the skills (ten planned). Loaded through `TENANT_PACKAGE_DIR`; the same directory at build and runtime. | missing |
| `agent-mastra/src/mastra/` | The native entry point plus MDE tools and workflows, each in its own file, registered through one small seam in the entry point. | exists (upstream files only) |
| `app/src/routes/_authed/_app/` | Thin discovery and dashboard routes. Each new route needs an entry in `app/src/routes/-screen-guide.json`. | exists |
| `app/src/components/discovery/`, `maps/` | Shared record cards, filters, selection, details and the map. | missing |
| `app/src/components/mde/workspaces/` | Role dashboards (customer, broker, landlord, organizer, venue, admin). | missing |
| `app/src/lib/mde/` | Typed client calls and shared record contracts for the screens. Holds no business logic; it calls the authorized business API. | missing |
| `supabase/` | Declarative schema (`schemas/`), immutable applied migrations, probes, generated types. | missing |
| `services/`, `deploy/` | Only private adapters or deployment config that native OpenBot cannot cover. Prove the need first. | missing |
| `docs/mde/` | This folder. | exists |
| `.claude/skills/`, `.agents/skills/` | Developer skills for coding agents ([index](../../.claude/skills/INDEX.md)); `.agents/skills/` only links to them for Codex. Not Ask MDE customer skills. | exists |

## Placement rules

- **Keep MDE code in MDE-named folders** and touch shared upstream files only through a listed seam, so upgrading OpenBot stays a small merge. Never edit `examples/`.
- **One business operation, written once, on the server.** Search, details and viewing requests live in a single server-side module. Screens reach it through the authorized business API; the native app tools and the Mastra tools call the same module. Its path is chosen in the first rental PR and recorded here. Never copy the logic into the browser or into a tool.
- **Routes stay thin.** Data loading follows the upstream data-access rules and generated client; screens follow the upstream screen-layout and design-system docs.
- **Operational and business data stay apart.** OpenBot's own PostgreSQL holds conversations, memory and routines. Supabase holds MDE business records. Neither is used for the other.
- **Pin by exact version or digest** in manifests and image references; record the source revision with any evidence.
