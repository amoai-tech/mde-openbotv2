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
