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
