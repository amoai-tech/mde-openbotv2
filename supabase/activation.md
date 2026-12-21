# MDE business database — development release runbook

This repository preserves the existing MDE business schema. OpenBot operational storage is separate. Merging code does not authorize a hosted schema reset, seed, identity import or public launch.

1. Confirm the intended Supabase project with the authenticated management API and compare the complete hosted migration ledger against `supabase/migrations/`. Do not assume the target is empty. Stop on unexpected drift; never rewrite or replay applied migrations.
2. Use the existing disposable rebuild and read probes in [README](README.md). Confirm grants, RLS, generated types and transaction behavior. For any pending hosted migration, verify a current backup and isolated recovery procedure before applying it.
3. Use the authorized operator connection from the target dashboard, with verified TLS (`sslmode=verify-full` and trusted CA). Keep credentials in the secret store. Check `supabase migration list --help` and `supabase db push --help` for the installed CLI; compare the remote ledger and dry-run before applying only reviewed pending migrations. Never include seeds or use the OpenBot operational connection.
4. For the existing read-only rental integration, verify the restricted runtime role, private RPC grants and real rental reads. Do not grant writer or administrator access to solve read failures. Identity provisioning and viewing writes require their own authenticated runtime tests, not a business approval gate.
5. Record the exact revision, target, migration ledger, test results and recovery evidence. If the ledger already matches, no hosted migration is needed. Keep historical imports and owner bootstrap procedures in the README separate from routine deployment; do not rerun them on populated data.

References: [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations), [database connections](https://supabase.com/docs/guides/database/connecting-to-postgres), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
