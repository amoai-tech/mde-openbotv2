---
name: task-verifier
description: "Use when independently challenging a Done claim, verifying a consequential user journey, certifying a deployed revision, or checking high-risk security, payments, migrations and isolation. Not for routine implementation."
---

# Task verifier — independent evidence

Read [AGENTS](../../../AGENTS.md) and the [acceptance checklist](../../../docs/mde/acceptance.md). Verify the exact current revision, independent of the implementer's summary.

1. State the outcome, scope, environment and acceptance criteria. Name the evidence that would disprove completion.
2. Inspect the current source, the real CI run and, when relevant, the deployed revision. A merged PR, a clean typecheck or a healthy endpoint is not a user journey.
3. Prove the real path: authorized UI or API → tool or provider → stored state → read-back after refresh or restart. Prove that unauthorized direct requests fail and that a repeated action creates no duplicate record.
4. For high-risk work (auth, RLS, payments, migrations, destructive actions) use a separate read-only verifier when one is available. Keep actor and data isolation, audit, atomicity, rollback and recovery evidence explicit. If independent execution is unavailable, label the gap instead of self-certifying.
5. Use synthetic, authorized development records and safe test payments. Public launch certification needs explicit owner authorization.
6. Compare what you saw with each criterion: pass, fail, blocked or not run. Never claim done, merged, deployed or launch-ready without evidence.

Read [journey proof](references/journeys.md) for decisive checks by journey.

**Output:** verdict → exact revision and environment → independent evidence → defects, risks, unknowns → next action.
