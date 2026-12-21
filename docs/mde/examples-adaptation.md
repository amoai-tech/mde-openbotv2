# Official example adaptation
Status: proposed; baseline v1.2.25; source paths inspected in V2 checkout. Owner SAN-1870. Preserve upstream examples.

| Source | Destination / decision | Acceptance |
|---|---|---|
| examples/fintech/brand.yaml | config/mde/brand.yaml, adapt PR #2 | Brand and native chat |
| agents.yaml, skills.yaml, model.yaml in Fintech | config/mde/ equivalents, adapt | One Ask MDE, tested grants and NVIDIA |
| channels.yaml, knowledge.yaml | config/mde/ equivalents, configure only supported | Scoped channels and sources |
| agents/ and catalog/ | Reference; adapt instructions to shared skills | No unnecessary bots |
| research-desk.yaml, ticket-triage.yaml, meeting-follow-ups.yaml, onboarding-buddy.yaml | Phase 2 research/support/viewing/onboarding skills | Real grounded actions |
| feedback-digest.yaml, expense-review.yaml, vendor-review.yaml, oncall-handover.yaml | Phase 3–5 reporting/operations instructions | Authorized data |
| release-notes.yaml, interview-notes.yaml | Internal reference or skip | No customer scope |
| shared/bot-templates.ts and shared/bot-templates/business-intelligence.ts | Reuse native registration/template | Scoped BI bot |
| app/src/lib/copilot/a2ui.ts, bot-offer.ts, generative-ui.ts | Reuse native catalog and offer | Native UI accepted |
| examples/business-intelligence/eval/capture.ts, harness.ts, cases.ts, score.ts | Adapt tests in proposed tests/mde/ after verifying conventions | Grounding, follow-up, empty/error |
| eval/fixture-app.ts, stand-ins.ts, live.ts | Reference only; fixtures not production | No fake data or test components shipped |

BI README confirms built-in and stock AG-UI evaluation, native middleware and MCP loop. Stand-ins represent missing catalog capabilities; inspect actual catalog before promising components. Native BI uses source notes, canvas, charts/tables where supported. No sample RevOps SQLite or separate Python agent in production. Stock agent is compatibility test only.

Verified documented command (not executed):
```sh
bun test ./examples/business-intelligence/eval/eval.test.ts
```
Deterministic test is network/key free; live evaluation opt-in, never default CI. Adapt scoring for exact listing IDs, COP, Colombia time, maps, permissions, totals, persistence and recovery. Existing MDE source directories verified locally; PR #2 paths and runtime contracts must be rechecked before copying. References: [Fintech](../../examples/fintech), [BI](../../examples/business-intelligence/README.md), [PR #2](https://github.com/amoai-tech/mde-openbotv2/pull/2).

## Detailed adaptation: native BI and optional coworkers

Source inspected in the Phase 1 worktree against the inherited v1.2.25 examples. Planning only; no new runtime code or tasks. Existing Phase 2–5 owners remain authoritative.

### BI: reuse actual native components

The eval README describes fallback stand-ins, but the checked-out `app/src/lib/copilot/a2ui.ts` actually registers KpiCard, FilterBar (including onChange), SourceNote, Chart, Breakdown and Table. Reuse these; do not implement replacements. Verify the deployed catalog and accepted render operations before claiming availability.

| Existing file | Reuse / proposed destination |
|---|---|
| shared/bot-templates/business-intelligence.ts | Reuse BUSINESS_INTELLIGENCE_TEMPLATE and explain-figure skill; configure role-scoped Business Assistant using native template |
| app/src/lib/copilot/a2ui.ts | Reuse catalog registration unchanged |
| app/src/lib/copilot/a2ui-bi.tsx | Reuse KPI, filter and source components |
| app/src/lib/copilot/a2ui-chart.tsx, a2ui-table.tsx, a2ui-breakdown.tsx | Reuse charts, tables and breakdowns |
| examples/business-intelligence/eval/capture.ts, harness.ts, mcp.ts | Reference actual catalog capture, native middleware and tool continuation; adapt MDE tests under proposed tests/mde/bi/ |
| eval/cases.ts, score.ts, eval.test.ts | Adapt rental leads, viewings, ticket revenue, date filters, permissions and exact query totals |
| eval/fixture-app.ts, scripted-model.ts, stand-ins.ts | Test only; fail live acceptance if a required component is a stand-in |
| eval/live.ts, stock-agent/app.py | Opt-in compatibility evaluation, not another production agent; existing live provider defaults are not NVIDIA proof |
| config/mde/agents.yaml, skills.yaml | Proposed tenant role/skill configuration; reuse PR2 where compatible |
| agent-mastra/src/mastra/mde-tools.ts | Reference PR2 existing rental tools; expose same canonical authorized operations to native apps; no duplicate queries |
| app/src/components/mde/workspaces/ | Proposed thin persistent management UI only where canvas cannot manage records |

### Business use cases and metric contracts

| Role | Question / output | Metric and scope |
|---|---|---|
| Broker | Which neighborhoods generated most leads this month? ranked bars + table | Distinct lead IDs assigned to actor, creation period |
| Landlord | How many viewings are scheduled next week? KPI + details | Distinct showing IDs, scheduled time, own listings, valid status |
| Organizer | Which event sold most tickets? chart + drilldown | Paid issued tickets, exclude voids/refunds according to canonical definition |
| Venue | How many reservation requests remain open? table | Own venue requests, explicit status |
| Admin | Revenue by business and month | Reconciled payment ledger; distinguish gross, refunds, net, fees and payout; no mixed currencies |
| Customer | Compare apartment asking rents | Grounded public inventory; not private business analytics |
| Investor | Compare median asking rent by neighborhood | Query-computed median, sample count and period; not achieved rent or guaranteed return |

All date ranges use America/Bogota and explicit inclusive-start/exclusive-end timestamps. COP amounts retain exact precision; never sum currencies together. Define metrics against existing schema before adding RPCs. Do not expose unrestricted run_sql, service keys, or arbitrary tenant IDs. Native tool authorization uses verified actor, not model-supplied role. Query errors, denied access and empty results must be distinct; no stale charts.

Proposed tool contract (illustrative TypeScript, not an implemented API):
```ts
type ReportRequest = {
  metric: "rental_leads" | "scheduled_viewings" | "paid_tickets";
  from: string;
  to: string;
  groupBy: "day" | "month" | "neighborhood";
};
// Server resolves actor from verified identity, validates allowed combinations,
// and executes existing scoped aggregate operation.
// Result carries rows, units, source, exact dates and filters.
```
No client-supplied actor. Metric/grouping combinations must be validated, not interpolated into SQL. Reuse the existing business API/RPC owner before introducing a new endpoint.

### Fintech catalog: adapt instructions, not ten new bots

The catalog README explicitly says these YAML files are inert until copied into a loaded agents directory; naming skills grants no tools. Preserve upstream examples. Use tenant config/mde/skills.yaml and agents.yaml first, optional config/mde/agents/ only after verifying loader behavior. Keep one Ask MDE; introduce separate business/BI assistant only when role boundaries justify it. Adapt role_description for routing and system_prompt for execution; verify the 1,000-character Bot form limit. No automatic grants.

| Source under examples/fintech/catalog/ | MDE adaptation | Phase / decision |
|---|---|---|
| research-desk.yaml | Ask MDE local research and investment comparisons; inventory first, Places and granted web sources, cite read pages | 2; shared skill |
| ticket-triage.yaml | Identify missing ticket, viewing or reservation issue; read actual record, route to authorized owner; never promise refund | 2–3; support skill |
| meeting-follow-ups.yaml | Extract viewing follow-ups from broker notes; only recorded owner/date; use authorized action separately | 2–3; viewing skill |
| onboarding-buddy.yaml | Explain listing setup, event creation and customer onboarding from MDE guides | 3–4; shared help skill |
| feedback-digest.yaml | Group renter and attendee feedback by distinct account; redact private quotes | 3; business reporting skill |
| expense-review.yaml | Compare recorded expenses/fees with documented terms; no invented reimbursements | 3; read-only finance skill |
| vendor-review.yaml | Summarize venue/vendor contracts, renewal dates and actual spend | 5; optional |
| oncall-handover.yaml | Summarize operational incidents and unresolved errors from authorized logs | 4–5; internal only |
| release-notes.yaml | Draft customer-facing notes from verified shipped changes | Internal; optional, not MVP |
| interview-notes.yaml | Recruiting notes, unrelated to marketplace core | Skip |

Do not copy draft-only limitations into legitimate MDE booking workflows: use real authorized, idempotent operations where implemented. Preserve native security/consent, no commercial development gates. A prompt never substitutes for permissions or transaction confirmation.

Illustrative optional role configuration, not a loaded file:
```yaml
id: mde-business
name: MDE Business
title: Business Operations
role_description: Analyze authorized business records and explain results.
type: built-in
system_prompt: >-
  Use granted MDE tools to read business records. Report exact query results,
  dates, units and sources. Never invent revenue or access another partner's data.
  Update the same report when filters change. Explain missing data clearly.
skills:
  - mde-business-reporting
```
The skill slug is proposed, not an existing grant. Reuse native BI instructions instead of replacing them with this abbreviated example.

### Delivery sequence and acceptance

1. Phase 1: prove native chart/table/canvas and tool continuation using existing SAN-1881 and SAN-1885; no business dashboard build.
2. Phase 2: adapt research, support and viewing instructions to existing customer skills and canonical operations.
3. Phase 3: under existing dashboard owner SAN-1772 (confirm current scope before work), start with one read-only broker report; then extend to events/venues/revenue after ledger and identity proof.
4. Phase 4–5: onboarding, scheduled reports, feedback and optional internal workflows only after core acceptance.

```mermaid
sequenceDiagram
 participant B as Broker
 participant A as Native Business Assistant
 participant T as Granted MDE reporting tool
 participant D as Supabase
 participant C as Native canvas
 B->>A: Leads by neighborhood this month
 A->>T: Metric and date filters
 T->>D: Actor-scoped aggregate
 D-->>T: Exact rows and units
 T-->>A: Results and source
 A->>C: KPI, chart, table, source
 B->>A: Only Laureles
 A->>T: Revised filters
 T-->>A: New scoped results
 A->>C: Update same surface
```

Acceptance: deterministic upstream eval; MDE cases assert exact figures, source/date/units, no invented numbers, same-surface follow-up, correct filter event, empty/unreachable/denied behavior, two-partner isolation, native and stock AG-UI parity, 390px and desktop light/dark, refresh persistence. Verify actual runtime catalog and no stand-ins. Run `bun test ./examples/business-intelligence/eval/eval.test.ts` before adapting; run focused MDE tests once created; live NVIDIA evaluation separately with authorized credentials and no committed reports. No tests executed by this documentation update.

References: [native BI template](../../shared/bot-templates/business-intelligence.ts), [catalog registration](../../app/src/lib/copilot/a2ui.ts), [BI eval](../../examples/business-intelligence/README.md), [Fintech catalog](../../examples/fintech/catalog/README.md), [agent frameworks](../agent-frameworks.md), [Phase 3](phase-3.md). Proposed destinations and task ownership require implementation-time verification.


## Detailed adaptation: customer chat, business dashboards and workflows

Source review: both example directories on main, both READMEs, all ten catalog YAMLs, BI cases.ts and score.ts. This is a proposed implementation map, not a claim that the features are deployed. Preserve the original examples. Use existing Phase 1–5 documents and Linear owners; no new dependency or task is authorized here.

### Catalog: adapt instructions, not ten new bots

Each YAML contains id, name, title, role_description, avatar_seed, type and system_prompt; skills are optional. The role description is routing/display text, not the runtime instruction. Keep standalone bot prompts within the documented 1,000-character limit. Catalog files are inert until copied to the tenant agents directory; naming skills does not grant tools. Adapt the job-specific instruction into the existing MDE skill definitions first; only add a separately permissioned coworker when justified. Do not copy Fintech skill IDs or draft-only restrictions blindly into authorized MDE transactions.

| Exact source under examples/fintech/catalog/ | MDE adaptation / real-world request | Phase |
|---|---|---|
| research-desk.yaml | Ask MDE research: compare Laureles and Envigado with inventory first, dated sources and missing facts | 1 research smoke; 2 discovery |
| ticket-triage.yaml | Support: classify missing ticket or viewing cancellation, find existing record and route to responsible team; never invent refund | 2 support; 3 operations |
| meeting-follow-ups.yaml | Viewing follow-up: extract actual agreed time and broker, then use authorized existing booking workflow rather than fabricate commitments | 2 |
| onboarding-buddy.yaml | Customer/partner onboarding: explain actual screen steps and documented policies, resume existing draft | 2–3 |
| expense-review.yaml | Finance: reconcile ticket payment, fees and payout against ledger; flag discrepancy without inventing money | 3 |
| vendor-review.yaml | Partner operations: summarize venue agreement and recorded terms; no development eligibility gate | 3–4 |
| feedback-digest.yaml | Product insights: group authorized feedback by distinct customer, period and evidence; redact personal data | 4–5 |
| oncall-handover.yaml | Admin operations: summarize failed webhooks and unresolved incidents from logs, not inferred causes | 4 |
| release-notes.yaml | Internal release communication from verified shipped changes | 4, optional |
| interview-notes.yaml | Skip hiring scope; optional structured partner interview notes, distinguish observations and facts | 5, optional |

### BI: exact code reuse and proposed destinations

| Source under examples/business-intelligence/ | Action and proposed MDE destination |
|---|---|
| README.md | Reference evaluation contract and commands; keep original |
| eval/capture.ts | Reuse native provider/catalog capture pattern; no second catalog |
| eval/harness.ts | Adapt AG-UI role, grant, middleware and MCP continuation test to MDE test suite |
| eval/cases.ts | Adapt scenarios to rentals, viewings, events and partner reports |
| eval/score.ts | Adapt surface-state and grounded-figure scoring; add COP parsing, entity IDs, exact filters, tenant scope and date semantics |
| eval/eval.test.ts | Adapt deterministic positive and deliberately incorrect response tests |
| eval/fixture-app.ts | Test-only isolated fixture; never production SQLite or sample RevOps figures |
| eval/scripted-model.ts | Reuse deterministic provider simulation in CI |
| eval/stand-ins.ts | Reference only; explicitly identify missing native components; never count stand-ins as shipped UI |
| eval/live.ts | Adapt opt-in live test and report capture; validate NVIDIA compatible endpoint first |
| eval/agents.ts, builtin-agent.ts, from-app.ts, mcp.ts | Inspect and reuse harness integration helpers when compatible; no production duplicate runtime |
| stock-agent/app.py, pyproject.toml, uv.lock | Stock AG-UI compatibility test only; no additional production Python service |

Proposed destination for adapted evaluations: tests/mde/ or the existing test directory selected after checking repository conventions. Production tenant configuration remains config/mde/ (reuse PR #2 slices); business operations remain existing MDE APIs/RPCs and managed Mastra tools. No arbitrary SQL tool for customer or partner. Verify actual native component catalog before promising KpiCard, FilterBar or SourceNote; BI README explicitly identifies these as possible stand-ins. Use supported native text/table/chart components and source text as fallback.

### Screens and agents

| Screen / surface | User and example | Scope |
|---|---|---|
| Native workspace/chat | Customer: find two-bedroom rentals below COP 3M | Phase 1 one read-only result, Phase 2 full discovery |
| Discovery list, map and details | Customer: compare three real listings, select same ID on map and card | Phase 2; reuse existing discovery pages and supported native UI |
| My bookings | Customer: check viewing or ticket status | Phase 2–3, authorized persisted records |
| Partner dashboard | Broker: today's assigned viewings, pending leads, listing performance | Phase 3; existing business pages plus native BI canvas |
| Event dashboard | Organizer: tickets sold, confirmed revenue, remaining inventory | Phase 3; canonical Stripe and ticket data |
| Super Admin dashboard | Admin: users, listings, bookings, grants, incidents | Phase 3–4; audited server actions |
| Conversational BI canvas | Partner: compare this month with last month, then filter by venue | Phase 3 core reports; Phase 5 advanced drill-down |
| Scheduled reports and alerts | Broker: weekly lead summary; customer: matching rental alert | Phase 3 basic, Phase 5 advanced |

One Ask MDE customer bot with existing ten skills. One proposed business assistant for scoped reporting and operations in Phase 3; separate admin bot only if permissions and actual workflows justify it. Native built-in and managed Mastra are alternative execution paths sharing native app operations. Do not add ten catalog bots, another dashboard framework or a separate auth system.

### Real-world journeys

```mermaid
flowchart LR
 A[Customer asks for apartment] --> B[Ask MDE rental skill]
 B --> C[Authorized native app search]
 C --> D[Supabase real rows]
 D --> E[Native cards and map]
 E --> F[Select listing]
 F --> G[Existing viewing workflow]
 G --> H[Persisted lead and showing receipt]
```

Phase 1 ends at the read-only result. Phase 2 adds viewing persistence after identity proof; retry returns the same receipt. No commercial approval gates during development.

```mermaid
sequenceDiagram
 participant P as Partner
 participant B as Business assistant
 participant T as Scoped reporting tool
 participant D as Supabase
 P->>B: Show my bookings this month
 B->>T: Query actor and date range
 T->>D: Authorized aggregate
 D-->>T: Counts and totals
 T-->>B: Figures and source
 B-->>P: Native chart or table
 P->>B: Compare with last month
 B->>T: Same scope new period
 T-->>B: Comparison data
 B-->>P: Update existing canvas
```

```mermaid
flowchart TD
 A[Organizer creates event] --> B[Existing event workflow]
 B --> C[Customer checkout]
 C --> D[Verified Stripe webhook]
 D --> E[Atomic ticket issuance]
 E --> F[QR and booking status]
 E --> G[Authorized organizer report]
```

### Phase acceptance and priority

| Phase | Core / advanced | Proof |
|---|---|---|
| 1 | Core foundation: native chat, role/grants, research, one real rental read and native surface | Exact filters and IDs; built-in and stock AG-UI contract; no fake rows; refresh and isolation |
| 2 | Core customer MVP: discovery, compare, maps, viewing, support and onboarding | One real customer journey per domain; correct persisted request; missing data honest |
| 3 | Core business MVP: scoped dashboard, booking management, ticketing, payment and basic reports | Totals match canonical queries; two partners isolated; idempotent writes; same canvas on follow-up |
| 4 | Launch certification: support triage, handover, feedback, recovery and channel readiness | Actual incident and recovery tests, privacy, mobile, owner-authorized launch only |
| 5 | Advanced: forecasting, personalization, drill-down, proactive insights | Measured improvement over simple baseline; uncertainty, cost and opt-out |

### Required evaluation cases

- Rental exact two bedrooms, COP 3M ceiling; follow-up narrows neighborhood without dropping constraints; selected listing ID remains stable.
- Partner monthly report: compare authorized count and COP totals against direct scoped query; use America/Bogota period boundaries and explicit metric definitions; no cross-partner data.
- Empty result and unavailable app are different states: no invented cards, figures or success; recover on retry.
- Reject hallucinated figures, wrong units, wrong listing ID, duplicate surfaces, unsupported components and unauthorized tool calls.
- Confirm native UI operations are accepted, follow-up updates existing canvas, and history restores after refresh.
- Test authorized transactions separately against real persisted records and safe payment environment; repeated webhook/request never duplicates a ticket or lead.
- Run original deterministic BI command first; adapted deterministic tests in CI, opt-in live NVIDIA/Mastra/stock-agent checks and real desktop/390px browser journeys. No test run is claimed in this planning PR.

References: [catalog README](../../examples/fintech/catalog/README.md), [BI README](../../examples/business-intelligence/README.md), [BI cases](../../examples/business-intelligence/eval/cases.ts), [BI scoring](../../examples/business-intelligence/eval/score.ts), [agent frameworks](../../docs/agent-frameworks.md), [app guidelines](../../docs/app-guidelines.md), [design system](../../docs/design-system.md). Before implementation verify pinned source, actual grants, existing MDE operation contracts, component catalog and current Linear dependencies. No runtime changes, deployments or new business gates.
