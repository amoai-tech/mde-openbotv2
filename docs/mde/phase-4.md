# Phase 4 — Launch readiness and growth
Status: proposed launch certification; owner SAN-1827, exact launch task mapping to verify in Linear. Baseline v1.2.25; certify actual release revision. No public launch without explicit owner authorization.

| Checkpoint | Reuse | Acceptance |
|---|---|---|
| Security | Native roles, Vault, auth, RLS | Two users and two partners isolated; admin denied to outsiders |
| Reliability | Native run recovery, Railway health and logs | Exact digest, load/latency baseline, no unexplained errors |
| Recovery | Existing backup and isolated restore | Verified data/history restoration, rollback rehearsal |
| UX | Native onboarding and responsive design | Desktop/390px, keyboard, accessibility |
| Transactions | Existing Stripe reconciliation | Ledger matches payments, tickets and refunds |
| Channels | Native supported channels, existing WhatsApp integration | Actual device delivery, retry, opt-out, correct identity |
| Public supply | Canonical server-controlled launch policy | Ownership/agency, media/viewing rights, freshness, availability, publication and approvals certified |
| Operations | Native admin and routines | Incident response, support ownership, monitoring and escalation |

Development-only data isolated or removed with approval. A live URL or production environment variable is not launch authorization. No commercial gates in earlier development. Keep existing Fintech/MDE volumes. Verify Intelligence entitlement and provider cost limits.

```mermaid
flowchart TD
 A[Accepted MVP] --> B[Security and recovery]
 B --> C[Business certification]
 C --> D[Owner authorization]
 D --> E[Public rollout]
```
```mermaid
sequenceDiagram
 participant U as Customer
 participant O as OpenBot
 participant S as Support
 U->>O: Sign in and complete booking
 O-->>U: Confirmed receipt
 U->>S: Request support
 S-->>U: Authorized resolution
```
```mermaid
flowchart TD
 A[Incident] --> B[Capture redacted evidence]
 B --> C{Safe recovery}
 C -- Yes --> D[Recover and verify]
 C -- No --> E[Owner approved rollback]
 E --> D
```

Screens: native onboarding/settings/support; adapt existing admin certification and monitoring views only as needed. Wireframe: release checklist | evidence | owner decision; support queue | incident details. Tests: real browser and device, two-user isolation, safe payment reconciliation, backup restore and rollback, current-head CI. Exit: independent acceptance and explicit launch approval. References: [Railway deployment plan](railway-deployment-plan.md), [official deployment](../deployment.md), [acceptance](acceptance.md).

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
