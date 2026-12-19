# Actor context and streaming

## Trusted actor

The managed server reads AG-UI context entries from the request context and builds per-run guidance. Standing role and granted-tool guidance must reach every continuation. Machine-only entries and signed assertions are not model instructions. Read how the trusted OpenBot boundary validates reserved entries before relying on them.

The managed server rejects calls without the service token on every route except health, and fails closed when the token is unset. Keep that check and private networking. Do not expose Studio or the run and capability routes publicly, put the token in a browser or print it.

Which identity maps to the business profile is an [open decision](../../../../docs/mde/decisions/0001-identity.md). Until it is made, treat private data and every write as needing a verified actor from the trusted server path, and do not link accounts by email alone. Re-check the actor and current grant on every private read, write and resume. Test a forged reserved entry, another user or thread, an expired session and a grant changed between turns: the second actor must be denied with no state change. The harness test proves the receiver, not business authorization.

## Streaming and Stop

The managed server uses native Mastra HTTP and OpenBot's bridge; the example hand-encodes AG-UI events, so do not paste its stream code into the managed server. Check the installed receiver and SDK events: matching call and result IDs, arguments, terminal status and no empty assistant bubble. Keep tool results across continuations.

Test a slow tool, a provider error, Stop before and after the commit, reconnect or refresh, and two users. A finished stream is not a finished transaction, and a disconnect cannot undo a committed action. Check the installed versions and the real bridge before promising resumable streams, including after an upgrade.
