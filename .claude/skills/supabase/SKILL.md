---
name: supabase
description: "Use for Supabase and PostgreSQL schema, SQL, migrations, auth and identity mapping, RLS, grants, RPCs, indexes, pooling, pgvector, Storage, Realtime, Edge Functions, Cron, queues, CLI/MCP, logs and database failures. Supplement the primary execution owner; simple conceptual questions need no workflow."
---

# Supabase — MDE business data

Read [AGENTS](../../../AGENTS.md), the [API and migration rules](../../../docs/api-and-migrations.md), the [MDE architecture](../../../docs/mde/architecture.md), the [identity decision](../../../docs/mde/decisions/0001-identity.md) and the Linear task. Look at the current `supabase/` folder and open PRs first: it was planned but not present when this skill was written ([file structure](../../../docs/mde/file-structure.md)), and other agents may be adding it. Follow its README and the declarative workflow below. Check the real schema, installed versions, target and permissions before acting, and read the current [Supabase changelog](https://supabase.com/changelog) and docs.

## Boundaries

- Supabase holds the canonical MDE business data. OpenBot's own PostgreSQL holds operational data. Never run OpenBot's migrations on the business database, and never mix the two.
- The identity choice is [open](../../../docs/mde/decisions/0001-identity.md). Until it is made, do not assume the signed-in user is a Supabase Auth user or that `auth.uid()` returns the actor. Use a verified server-side actor mapped to one stable profile. A service key, a model argument or editable metadata is never user authorization.
- Check API exposure, table, column, sequence and function grants, RLS and the actual runtime roles separately. Deny unauthorized direct reads and writes. Never fix a permission by switching to a blanket service role.
- Build real workflows in development without commercial approval gates (listing-claim, property-ownership or broker verification, rights, moderation, booking approval). Record ownership and access checks are different and stay: who owns a row and who may act on it is enforced by the database, along with membership, consent, isolation, provenance and audit. Public launch needs explicit owner authorization.
- Use SQL or RPC functions that are atomic, with actor-scoped idempotency and a stored receipt. A retry with the same key returns the committed result; a changed payload or partial failure never silently duplicates data.
- Declarative workflow: edit `supabase/schemas/` first and generate the migration with the Supabase CLI version the repository pins. Do not author schema through direct database edits or `db diff`. Applied migrations stay immutable; data changes go in guarded seeds or reviewed migrations. Never run hosted DDL, migrations or seeds by hand.
- Add indexes or change pooling only from real query plans, role tests and measured load.

## References

| Work | Read |
| --- | --- |
| Identity, grants, RLS, transactions | [Security and identity](references/security-and-identity.md) |
| Migrations, CLI, MCP, testing, debugging | [Migrations and testing](references/migrations-and-testing.md) |
| Performance, search and vectors, Storage and jobs | [Performance, search and storage](references/performance-search-storage.md) |

Use project-scoped read-only Supabase MCP for inspection, GitHub and Linear for ownership, Context7 or the official docs for API contracts, [railway](../railway/SKILL.md) for runtime, [1password](../1password/SKILL.md) for secrets, and Playwright for real user journeys. Use [task-verifier](../task-verifier/SKILL.md) for high-risk proof.

**Output:** target and source evidence → minimal change → real allow, deny, retry and performance proof → remaining gaps and recovery.
