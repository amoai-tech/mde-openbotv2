# Tools, workflows and idempotency

## Which surface is which

| Surface | What it is |
| --- | --- |
| `agent-mastra/` | The managed Mastra HTTP server. Check `PORT` and the service-token check in its entry point. OpenBot's bridge translates to AG-UI. |
| `examples/mastra-bot/` | A separate protocol demo with its own POST route. Not a business endpoint. |
| `config/mde/` (planned) | The MDE tenant: one Ask MDE and its skills ([file structure](../../../../docs/mde/file-structure.md)). |

Read the receiver's real capabilities on each change. Run guidance is per run, not static instructions; keep credentials and machine-only context out of prompts.

## Typed, grounded tools

- Use the installed `createTool` types and stable tool keys. Resolve the actor on the server, validate input, and authorize at the data owner. No arbitrary SQL and no generic privileged proxy.
- Return canonical IDs, currency and period, coordinates, source and known availability. Keep unknowns explicit (`null`), never guessed.
- Query the canonical database first. A structured fallback covers a missing vector index, never an authorization denial. Public search (web, maps) supplements and keeps its source.
- A viewing needs a selected listing, a valid slot and a stable operation key. The actor comes from verified server context, not from model input. If the binding is missing, say so; never invent a receipt.

Checklist: (1) input schema and a bounded typed result and error; (2) trusted actor and grant re-checked; (3) hand off to the canonical data owner, with an actor-scoped operation key for writes; (4) return real rows or the stored receipt; (5) test invalid input, a missing binding, denial, a committed retry and the native UI result.

## Workflows

Use a workflow for bounded steps with validated input and output. It calls the canonical transaction; it never creates leads, bookings, payments or tickets itself. Prefer one transaction when one invariant spans several records. On partial failure, record durable state and retry the same logical request.

Recovery example: a customer requests a viewing, the network drops after the database commits, and the retry arrives with the same actor and operation key. The read-back shows the original receipt and exactly one lead and one showing. Also test two simultaneous requests, a lost response and a restart.

## Exactly one business effect

Every consequential action has an operation ID scoped to actor and action, a payload fingerprint and a stored receipt. The data owner enforces uniqueness and atomic writes. The same key with the same payload returns the original result; a different payload is rejected. Never check-then-insert, and never report success because the model accepted a tool call. Test failure before commit, timeout after commit, simultaneous identical requests, a changed payload and the wrong actor. For tickets, replay the same webhook and different event types for one payment, and check one order and one ticket set in test mode.
