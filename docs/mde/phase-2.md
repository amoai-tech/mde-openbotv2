# Phase 2 — Customer marketplace
Status: proposed core MVP; existing discovery and viewing owners in [implementation matrix](implementation-matrix.md); baseline v1.2.25. Depends on required Phase 1 acceptance and verified actor for private reads/writes.

| Journey / skill | Native reuse and existing MDE source | Acceptance |
|---|---|---|
| Find Apartments / Compare Properties | Native cards; src/mastra/tools/search-rentals.ts, show-comparison-table.ts | Exact filters, selected ID and unknown attributes truthful |
| Schedule a Viewing | Native action UI; existing src/app/api/rentals/bookings/ | One atomic lead/showing, assigned broker, retry returns same receipt |
| Discover Events | Native cards; search-events.ts, event-discovery-workflow.ts | Real event and ticket options; no invented availability |
| Find Restaurants | Research Apps; search-restaurants.ts | Places IDs, source and supported request status |
| Find Venues | search-venue-anchors.ts, request-venue-booking.ts | Real venue request and persisted status |
| Explore Medellín | search-attractions.ts, search-grounded-places.ts | Grounded local results and map |
| Plan a Trip | compute-route.ts, src/lib/trips/ | Ordered itinerary and sourced routes |
| Property Investment | compare-new-projects.ts | Grounded assumptions; advanced yield analysis deferred |
| My Bookings | Native chat + authorized business API | Only actor's records, durable status |

Concierge routes intent through one Ask MDE, not another customer bot. Saved places are canonical business records; memory is preferences, not booking truth. Nightlife uses restaurant/local discovery. External research supplements inventory, never proves availability. Enable only tested skills.

```mermaid
flowchart TD
 A[Ask MDE or discovery page] --> B[Native Apps and shared operations]
 B --> C[Mastra workflow]
 C --> D[Supabase and Places]
 D --> E[Native cards and map]
```
```mermaid
sequenceDiagram
 participant U as Customer
 participant A as Ask MDE
 participant S as Business operation
 U->>A: Find apartment and request viewing
 A->>S: Search and select canonical ID
 S-->>A: Real records
 U->>A: Confirm request
 A->>S: Authorized idempotent write
 S-->>U: Durable receipt
```
```mermaid
flowchart TD
 A[Request] --> B{Actor and input valid}
 B -- No --> C[Explain denial]
 B -- Yes --> D[Atomic operation]
 D --> E{Committed}
 E -- Yes --> F[Read back status]
 E -- No --> G[Safe retry same key]
 G --> D
```

Screens: native workspace and chat; adapt existing src/components/rentals, events, restaurants, venues, trips; proposed shared discovery/maps components and thin routes per file-structure.md. Wireframe: sidebar | filters + results | selected detail/map; mobile uses single column and accessible detail sheet. My bookings: list | status | detail. Trip: day tabs | itinerary | route map. No new chat runtime.

Tests: focused existing Bun and legacy MDE tests selected by actual changed files; run repository lint/typecheck and applicable CI, browser desktop/390px, denied/empty/retry, database readback. No business approval gates. Exit: six customer journeys work with persisted supported requests, no cross-user access. Payments belong to Phase 3. References: [architecture](architecture.md), [official agent frameworks](../agent-frameworks.md), [Google Maps](https://developers.google.com/maps/documentation).

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
