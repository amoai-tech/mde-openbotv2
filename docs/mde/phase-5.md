# Phase 5 — Advanced intelligence
Status: optional post-core roadmap; baseline v1.2.25, verify current versions before experiments. No advanced work blocks core MVP.

| Capability | Native reuse / existing source | Benefit and acceptance |
|---|---|---|
| Semantic ranking | Existing pgvector, SAN-1814 / SAN-1893 | Improve measured relevance over structured baseline; zero hard-filter violations |
| Personalization and advanced memory | Native memory and learning | Correct recall, correction/deletion, no cross-user leakage |
| Proactive assistance | Native routines | Useful alerts, opt-out and no unauthorized actions |
| Predictive analytics / demand forecasting | BI template and authorized aggregates | Holdout accuracy beats simple baseline; disclose uncertainty |
| Investment analysis | Existing compare-new-projects tool | Reproducible yield assumptions and scenario math |
| Sentiment and market research | Native research and feedback-digest | Source-grounded summaries, privacy and consent |
| Trip optimization | Existing compute-route and trip workflow | Feasible routes and measurable time improvement |
| Multi-agent workflows / additional frameworks | Native AG-UI | Demonstrated capability gap, no duplicate runtime |
| Agent computers | Native computer tools | Per-user isolation proven before enabling; bounded permissions |
| Model routing and fallbacks | Native provider routing | Measured quality, latency and cost; no duplicate retry loops |
| Advanced BI | Native canvas/artifacts | Accurate interactive drill-down, same surface updates |

For each experiment record baseline, metric, cost ceiling approved by owner, security constraints, failure fallback and go/no-go evidence. No new scheduler, vector store or orchestration framework without measured gap.

```mermaid
flowchart TD
 A[Accepted core] --> B[Native capability experiment]
 B --> C[Measured comparison]
 C --> D[Optional rollout]
```
```mermaid
sequenceDiagram
 participant U as Customer
 participant A as Ask MDE
 participant R as Retrieval
 U->>A: Find personalized rentals
 A->>R: Preferences and hard filters
 R-->>A: Ranked canonical records
 A-->>U: Grounded recommendations
```
```mermaid
flowchart TD
 A[Advanced feature] --> B{Quality and security pass}
 B -- No --> C[Disable and use core fallback]
 B -- Yes --> D{Cost benefit proven}
 D -- No --> C
 D -- Yes --> E[Owner review]
```

Screens: native memory/settings, routines and BI canvas; no separate advanced dashboard by default. Wireframe: preference controls | recommendations | source/why; analytics canvas | scenario filters | chart. Tests: deterministic evaluation, adversarial permissions, cost/latency and fallback. References: [pgvector](https://supabase.com/docs/guides/database/extensions/pgvector), [native configuration](../configuration.md), [releases](https://github.com/CopilotKit/OpenBot/releases).

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
