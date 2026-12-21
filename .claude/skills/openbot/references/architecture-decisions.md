# Boundary checks

Use current code and the decisions in [docs/mde/decisions](../../../../docs/mde/decisions/), not remembered instructions. Read the tenant, API and native harness before adding a dependency.

| Boundary | Canonical owner | Proof |
| --- | --- | --- |
| Workspace, chats, Bots, routines | OpenBot | A reload or restart keeps the same conversation and tenant |
| Accounts, roles, business records | MDE Supabase (identity path per the open decision) | Authorized read and write; direct cross-user access denied |
| Business tools and agent execution | Native OpenBot app tools and Mastra, one server-side operation | Typed real result and a stored receipt |
| Conversation rendering | Native CopilotKit/AG-UI | Cards and map show the same returned IDs |
| Deployment and operational storage | Railway and OpenBot | Pinned revision and a restorable volume |

Use the database's real terms. A viewing request is not a confirmed viewing, a lead is not a booking, and a provider result is not proof of availability. Keep released clients working: move callers before removing an old interface.

For larger work, check caller contracts, failure and retry states, and whether deleting an abstraction would remove complexity instead of moving it. Do not add a duplicate engine or switch providers as a shortcut.
