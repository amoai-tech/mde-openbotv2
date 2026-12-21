# MDE business database — development release runbook

This repository preserves the existing MDE business schema. OpenBot operational storage is separate. Merging code does not authorize a hosted schema reset, seed, identity import or public launch.

1. Confirm the intended Supabase project with the authenticated management API and compare the complete hosted migration ledger against `supabase/migrations/`. Do not assume the target is empty. Stop on unexpected drift; never rewrite or replay applied migrations.
2. Use the existing disposable rebuild and read probes in [README](README.md). Confirm grants, RLS, generated types and transaction behavior. For any pending hosted migration, verify a current backup and isolated recovery procedure before applying it.
3. Use the authorized operator connection from the target dashboard, with verified TLS (`sslmode=verify-full` and trusted CA). Keep credentials in the secret store. Check `supabase migration list --help` and `supabase db push --help` for the installed CLI; compare the remote ledger and dry-run before applying only reviewed pending migrations. Never include seeds or use the OpenBot operational connection.
4. For the existing read-only rental integration, verify the restricted runtime role, private RPC grants and real rental reads. Do not grant writer or administrator access to solve read failures. Identity provisioning and viewing writes require their own authenticated runtime tests, not a business approval gate.
5. Record the exact revision, target, migration ledger, test results and recovery evidence. If the ledger already matches, no hosted migration is needed. Keep historical imports and owner bootstrap procedures in the README separate from routine deployment; do not rerun them on populated data.

References: [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations), [database connections](https://supabase.com/docs/guides/database/connecting-to-postgres), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Intentional schema boundaries

- The source registry and private role audit have RLS enabled with no general read policy. Rental search uses the scoped catalog RPC, not the source registry. The disposable catalog probe verifies both successful search and denied direct reads.
- Resolver login, capability and function owner are separate roles. The ACL probe rejects unsafe attributes and unexpected memberships; only the dedicated login may SET the resolver capability (apart from the migration operator).
- Applied lead and partner constraints are preserved. Future large-table changes should assess lock duration and use staged validation where supported. Do not rewrite migration history.
- Generated bigint and text types reflect the database generator; no application consumer of these audit IDs was found in the inspected paths. Preserve exact bigint values as strings at future JSON boundaries. Nullable indexes and generated casts are not changed without evidence. Shared timestamp triggers intentionally reuse the same update function.

- Preserve the existing public schema USAGE grant for compatibility. USAGE permits object lookup, not table reads or function execution; catalog metadata is not a confidentiality boundary. Private schema grants, object ACLs and RLS enforce access. See [PostgreSQL schemas](https://www.postgresql.org/docs/current/ddl-schemas.html).
- Both private runtime_login columns use PostgreSQL name and are generated as unknown by the pinned generator. Neither table has an application TypeScript consumer. Keep generated output reproducible; if a consumer is introduced, narrow the value to a string at its boundary or use a separate typed override ([Supabase type generation](https://supabase.com/docs/guides/api/rest/generating-types)). The audit login is assigned by SESSION_USER, not caller input.
