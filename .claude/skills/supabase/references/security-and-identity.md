# Security, identity and transactions

Read the [RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security), [securing your API](https://supabase.com/docs/guides/api/securing-your-api) and [database functions](https://supabase.com/docs/guides/database/functions).

## Identity

Map one verified login (issuer and subject, per the [open decision](../../../../docs/mde/decisions/0001-identity.md)) and the current membership to one stable business UUID. Never link accounts by email alone or trust identity sent by the browser or the model. Check session validity, revocation, role and membership on every sensitive action and resume. For browser writes use same-origin server calls and check Origin and CSRF. Test two real authorized QA users and one signed-out caller: list, direct-by-ID read, write and delete must be denied across users, and a membership switch or revocation must take effect, not just hide the UI.

## Grants and RLS

- Default deny. Turn RLS on for every exposed table. Check schema exposure, table, column, sequence and EXECUTE grants, default privileges and role inheritance separately. Automatic RLS is not per-user isolation.
- Policies use the verified actor and real membership, not just `TO authenticated`. Use `auth.uid()` only on a proven trusted JWT path. Never take roles from user-editable metadata. An UPDATE usually needs SELECT visibility plus `USING` and `WITH CHECK` so ownership cannot be transferred. Test reads, writes, deletes, zero-row results, revoked roles and cross-business access.
- Prefer invoker functions. `SECURITY DEFINER` runs with the owner's rights, and RLS behavior depends on ownership, `FORCE RLS` and `BYPASSRLS`. If you need it, use a least-privilege non-login owner, a private schema, a fixed `search_path`, qualified names and an explicit actor check; revoke PUBLIC EXECUTE and grant only intended callers.
- Check a view's owner, definition and ACL; use `security_invoker` where supported. Test the base table and the view with real roles.
- No service-role or secret keys in the client, and no browser-controlled admin roles. Use a restricted runtime login, server-only config and sanitized logs ([1password](../../1password/SKILL.md)).
- Run the advisors and direct allow and deny probes as each role, including a foreign user and an escalation attempt. Zero advisor findings do not prove security.

## Writes

Typed input → verified actor and current permission → consent when needed → one SQL transaction → actor, operation and request key with a payload fingerprint → stored receipt and audit. Use constraints, atomic claim or upsert, short transactions and a consistent lock order. Same key and payload returns the original receipt; a changed payload conflicts. Simulate a failure between steps, concurrent calls and a lost response, and check there is no partial state or duplicate. Never say booked, paid or published without a committed read-back.

Example: a viewing links a real apartment, the customer and the assigned broker, and creates one lead and one showing that roll back together. Manual and AI paths call the same server operation. A broker may create a development listing, but another broker's direct update or delete fails and the data stays unchanged.
