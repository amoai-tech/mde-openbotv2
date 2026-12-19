# Performance, search and storage

## Performance: measure first

Start from the [Supabase Postgres best practices](https://github.com/supabase/agent-skills) and apply only what the workload shows. Do not promise example speedups.

- Query: index the real filters and sort (for example a composite for neighborhood, furnishing, bedrooms and budget), and avoid duplicate indexes. Check foreign-key prefixes and the membership or actor predicates RLS uses. Never weaken authorization for speed.
- Connections: one bounded pool per process, a budget summed across replicas, timeouts for connect, acquire, query and transaction, and TLS. Choose direct, session or transaction mode by the driver and session features. Shared transaction pooling does not support prepared statements; `LISTEN`/`NOTIFY` and session locks need a direct or session connection. See [connecting to Postgres](https://supabase.com/docs/guides/database/connecting-to-postgres).
- Locks and access: short transactions, consistent lock order, `SKIP LOCKED` for work queues only (never for user search), bounded stable pagination, selected columns, batching against N+1, and upserts with the right conflict key and actor scope.
- Start with plain `EXPLAIN` and read-only catalog metrics. `EXPLAIN ANALYZE` runs the query, so use it on disposable QA for writes. Compare the same fixtures, filters and role, warm and cold, with plan, buffers, p50 and p95. A sequential scan can be right for a small table. No blanket indexing, pool formulas or live setting changes without authorization and evidence.

## Search and vectors

Structured SQL must work without embeddings. Apply actor scope and hard filters (neighborhood, currency, budget, furnishing) before `LIMIT` and ranking. An unknown amenity is not a match. Return stable IDs and true provenance, never invented coordinates, prices or availability. Search current business inventory first; an external source does not prove availability or a booking.

If you add embeddings, record the model, version, dimension and document hash, and never mix models even at equal dimensions. Check the pgvector extension, grants and distance metric. Compare exact search first on a small corpus, and add an ANN index only after a benchmark; approximate search can return too few rows after filtering, so test filtered distractors. A stale job must not overwrite a newer version or a deleted record. If the provider fails, fall back to structured search with the same filters and scope, never on a denial. Proof: English and Spanish golden queries, filter boundaries, recall and latency, deleted or changed records, concurrent retries, an outage and cross-user denial. Embeddings never block the first rental slice. See [pgvector](https://github.com/pgvector/pgvector) and [hybrid search](https://supabase.com/docs/guides/ai/hybrid-search).

## Storage, queues and jobs

- Check bucket and object policies, metadata, byte availability, provenance, authorized upload, read and remove, and signed-URL expiry. Storage upsert needs INSERT, SELECT and UPDATE access. Private files are never public by default. Reconcile bytes and checksums apart from database backups.
- Read the real handler auth, secrets (names only), schedule, timezone, retries and logs of any Edge Function, Cron job or queue. Use one scheduler; do not duplicate OpenBot routines or run two writers. Re-authorize the actor on scheduled sensitive actions; a service credential identifies a worker, not a user.
- Queues: atomic claim, short locks, leases, bounded retries, stale-lease recovery, dedupe and failure visibility. Never hold a transaction open across a provider call. Test a crash after claim, a timeout after commit and a duplicate delivery.
- Payment webhooks (test mode): verify the signature and write through the canonical transaction and receipt. Stock and capacity checks stay integrity rules. Never create a charge or ticket from a model response.

Docs: [Storage access control](https://supabase.com/docs/guides/storage/security/access-control), [Cron](https://supabase.com/docs/guides/cron), [Queues](https://supabase.com/docs/guides/queues), [Edge Functions](https://supabase.com/docs/guides/functions), [Stripe webhooks](https://docs.stripe.com/webhooks).
