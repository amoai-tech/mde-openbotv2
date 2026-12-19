# MDE native-first roadmap

Status: proposed documentation; Linear [SAN-1870](https://linear.app/amo100/issue/SAN-1870) owns foundation progress. Source baseline v1.2.25; verify deployed digest before implementation. No runtime acceptance claimed.

| Phase | Classification | Exit |
|---|---|---|
| [1](phase-1.md) | Core foundation | Native chat, identity, shared rental operation and grounded card/map |
| [2](phase-2.md) | Core customer MVP | Real discovery and persisted requests |
| [3](phase-3.md) | Core business MVP | Authorized management, payments, tickets and reports |
| [4](phase-4.md) | Launch supporting/blockers | Owner-authorized public certification |
| [5](phase-5.md) | Advanced, optional | Measured benefit without regressions |

```mermaid
flowchart LR
 A[Native foundation] --> B[Customer discovery]
 B --> C[Business transactions]
 C --> D[Launch certification]
 C --> E[Optional advanced experiments]
```

Reuse native workspace, auth, Bots, Skills, Apps, AG-UI, memory, routines and artifacts. One canonical business operation serves screens and every authorized bot. Fintech provides configuration; BI provides template and evaluation patterns; existing MDE provides business logic. See [examples](examples-adaptation.md), [acceptance](native-feature-acceptance.md), [implementation matrix](implementation-matrix.md). Preserve Linear dependencies; optional vector evaluation is not a core exit requirement. Do not begin subsequent implementation without required acceptance and owner direction.

## Source-to-plan mapping

Local notes under docs/mde/phase1 remain unmodified and are not committed as raw chat exports. 02: prior 401 and premature customization → Phase 1; 03: minimum stack → Phase 1; 04: execution and tests → Phase 1 and matrix; 05 and 07: identical SHA256 → acceptance matrix; 06: native-first strategy → roadmap; 08: Fintech/BI, screens and workflows → examples and Phases 2–3; 09: master prompt → all ten roadmap deliverables; 10: iPix roadmap → reusable building-block approach only, not fashion scope. Historical claims are not current proof. Existing plan.md remains historical foundation guidance; phase-1.md governs execution order subject to Linear.

## Common controls

No commercial gates during development. Preserve technical authorization, RLS, consent, lawful media, provenance, idempotency and audit. One identity; no private data or writes before verified actor mapping. Keep operational PostgreSQL separate from Supabase. Preserve upstream examples, production services and existing volumes. No merge/deploy authorized by planning. See [architecture](architecture.md) and [acceptance](acceptance.md).

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
