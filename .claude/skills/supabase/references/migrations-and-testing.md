# Migrations, CLI and testing

Follow the [API and migration rules](../../../../docs/api-and-migrations.md). Read the [declarative schemas guide](https://supabase.com/docs/guides/local-development/declarative-database-schemas), [local migrations](https://supabase.com/docs/guides/local-development/database-migrations) and [CLI reference](https://supabase.com/docs/reference/cli/introduction). Confirm the real CLI version and flags from the repository and `--help`; do not rely on a remembered version.

## Migration workflow

1. Read the source system's schema and ledger read-only. Decide for each module: reuse, adapt, supersede, or drop. Do not replay old files blindly, and do not lose required behavior.
2. Pick one dependency-safe module at a time. Trace the real foreign keys, defaults, types, extensions, views and their ACLs, grants, RLS, functions and their callees, triggers, and application, Edge Function, Cron and Storage callers. Catalog dependency views miss dependencies hidden in function bodies and app code. Defer optional dependencies explicitly, never required integrity.
3. Edit the desired state under `supabase/schemas/`, then generate the migration with the repository's pinned CLI without applying it. Review the generated SQL. Never edit an applied migration. Keep data changes in guarded seeds or reviewed migrations, and make changes compatible (expand, backfill, contract; fix forward).
4. Seed synthetic fixtures first. Authorized imports keep stable IDs, provenance, counts and checksums, with resumable batches. Reconcile orphans, foreign keys and Storage bytes.
5. Prove each module on a clean local database: strict no-drift, reset, scoped role and seed probes, generated types and advisors. Test an upgrade from the previous version and a restore separately. Local proof is not hosted activation.
6. One protected writer applies only the reviewed change to the authorized target, then reads back schema, grants and data and runs the real workflow. A merged draft is not an activation.

Do not add another ORM or migration engine, and never touch Fintech or existing MDE data volumes.

## Tools

| Tool | Use |
| --- | --- |
| Supabase MCP | Project-scoped read-only schema, logs and advisors. No broad hosted writes. Check the endpoint, project scope and read-only mode; a 401 or reachability check is not project access. |
| GitHub and Linear | Migration history, owners, dependencies, PR evidence |
| Context7 or official docs | Version-specific API contracts; compare with the installed types |
| Railway | Connection limits, health, logs, recovery |
| Playwright | Real two-user sign-in, UI to API to database receipt, isolation, retry |

## Debugging

Start from the real first error, code and log ([monitoring](https://supabase.com/docs/guides/monitoring-and-debugging)). Check authentication, effective grants, the policy, the schema cache, types and extensions, the pool, locks and timeouts. An empty result can be valid or a denial, so check as the intended actor. Never reset or repair a hosted ledger, or auto-confirm remote writes. After two or three equivalent failed attempts, rethink instead of looping or weakening security. Record command, revision, target class, test actor aliases, results and read-back, and separate mocked, local, CI and hosted evidence. See [testing](../../testing/SKILL.md) and [database testing](https://supabase.com/docs/guides/database/testing).
