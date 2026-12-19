# Phase 3 — Business management and transactions
Status: proposed core business MVP; existing owners in [implementation matrix](implementation-matrix.md); baseline v1.2.25. Requires Phase 2 operations and verified identity.

| Workflow | Reuse | Proof |
|---|---|---|
| Partner onboarding and listings | Fintech onboarding-buddy instructions; existing src/app/host/rentals and src/app/partners | Authorized create/edit/publish; outsider denied |
| Event management | src/mastra/agents/host-event.ts, src/app/app/events | Create/publish real development event |
| Checkout and tickets | Existing MDE commerce and event APIs; Stripe test mode | Verified webhook, one ticket, QR and wallet, reconciliation |
| Lead and booking management | src/mastra/tools/read-broker-workspace.ts, existing booking APIs | Correct assignment and status, retries safe |
| BI reports | Native BI template and canvas; hostops-read-tools.ts, sales-insight-workflow.ts | Figures match authorized aggregate queries |
| Admin | Native management + scoped business operations | Audit, grant/revoke/restore, outsider denied |
| Routines | Native scheduling | Weekly report, rental alert, viewing/event reminder as correct actor |

Use one business assistant initially; separate BI/admin bots only if permissions require. Never expose unrestricted SQL or service keys to models. Reports include source, date range, COP units and definitions; follow-up updates same surface. Payment ledger is canonical, not AI output. Verify signature, event uniqueness, amount/currency and inventory transaction; issue ticket only after confirmed payment. Refund/reconciliation and payouts where applicable use existing supported operations.

```mermaid
flowchart TD
 A[Partner workspace] --> B[Native BI and management tools]
 B --> C[Authorized business operations]
 C --> D[Supabase]
 C --> E[Stripe]
 D --> F[Native reports]
```
```mermaid
sequenceDiagram
 participant U as Buyer
 participant M as MDE
 participant P as Stripe
 U->>M: Select ticket
 M->>P: Create checkout
 P-->>M: Signed payment webhook
 M->>M: Atomic ticket issuance
 M-->>U: Ticket and QR
```
```mermaid
flowchart TD
 A[Webhook] --> B{Signature and amount valid}
 B -- No --> C[Reject and audit]
 B -- Yes --> D{Already processed}
 D -- Yes --> E[Return existing receipt]
 D -- No --> F[Atomic ledger and ticket]
 F --> G[Reconcile and read back]
```

Screens: native BI canvas for ad hoc reports; adapt persistent partner dashboards, event editor, attendees/check-in, bookings and admin. Wireframe: role sidebar | KPI row | chart/table | drill-down; event editor | ticket inventory | publish; checkout | payment status | ticket. Follow screen guide and design-system rules.

Tests: authorized/denied aggregate, exact totals, duplicate webhook, failed checkout, refund, retry, mobile and database readback. BI deterministic command in examples-adaptation.md; live model evaluation opt-in. Exit: actual safe transactions and scoped dashboards, no duplicate payments/tickets, native routine isolation. References: [Stripe webhooks](https://docs.stripe.com/webhooks), [BI example](../../examples/business-intelligence/README.md), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
