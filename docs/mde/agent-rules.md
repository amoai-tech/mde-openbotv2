# Agent rules for MDE V2

Status: foundation. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Verified against upstream OpenBot v1.2.25 (`e0fd8e7`) on 19 December 2026. These add to the upstream rules in the root [AGENTS.md](../../AGENTS.md); they do not replace them. Where an MDE rule seems to conflict with an upstream rule, stop and ask.

## Before you start

1. Read the exact Linear task and the matching page in this folder.
2. Inspect existing PRs, branches and worktrees for the same files. Multiple agents may work on one task; use distinct write sets and separate worktrees, and never overwrite another session's changes.
3. Check the actual source, manifests and lockfile, not remembered versions or old Open-mde docs.

## Rules

- **Reuse before building.** Native OpenBot first (configure the tenant), then CopilotKit/AG-UI, Mastra and Supabase. Look for an open-source library before writing one. No second runtime, chat UI, auth system or database rebuild.
- **One identity, one assistant, one data source.** One login, one Ask MDE with shared skills (ten planned; enable one only when its tools work), one CopilotKit runtime, one canonical business database. The identity choice is [open](decisions/0001-identity.md); do not add a second login or link accounts by email alone.
- **Build now, certify later.** No commercial eligibility, listing-claim, broker-certification, property or photo rights, moderation, publication, freshness or booking-approval gates during development. Keep media lawful and provenance truthful. Public launch needs explicit owner authorization.
- **Security is not optional.** Server-side authentication and authorization, verified roles and ownership, RLS, privacy, two-user isolation, consent, idempotency, atomic writes and audit stay intact. Shared Bots and computers are not isolation boundaries. Never invent facts or send private data to public research.
- **Every Bot gets what a built-in Bot gets.** MDE business tools must not become a private channel for the managed Mastra agent. See [architecture.md](architecture.md#tool-access).
- **Database.** Read [API and migration rules](../api-and-migrations.md) first. Fresh business schema changes use `supabase/schemas/` and reviewed migration PRs. Never run hosted DDL, migrations or seeds by hand. Preserve existing MDE and Fintech data and volumes.
- **Secrets.** Names only. Inject from the vault into the authorized process; never print, log or commit values. Verify TLS fully; never disable verification.
- **Evidence.** Say what was run, on what revision, with what result. Mark anything not re-run as reported. Do not call a feature done on unit tests alone; use the real path in a real browser.
- **No unrequested merge, deploy, force-push, main push, destructive hosted change or cleanup.** Upstream compatibility changes need project-owner direction.
- **Docs travel with features.** A new screen or flow adds its docs passage and screen-guide entry in the same PR.
