---
name: praudit
description: "Use when asked whether a specific PR is safe or ready to merge, including checking exact-head CI, reviews, task scope and regressions. Read-only by default; not for implementing review comments."
---

# PR audit — exact-head merge readiness

1. Confirm the repository, task title, PR base and head SHA, the full diff, branch freshness, open review threads and the current required checks. A verdict or CI result from an earlier commit is not proof.
2. Trace the changed user or system path: compatibility, authorization and stored effects. Use [review](../review/SKILL.md) for finding-level checks.
3. Confirm the applicable checks ran on this revision, and that any skipped check matches the real scope. A red or pending required check is not a pass.
4. Check branch protection, required approvals, unresolved threads, conflicts and any deployment or migration prerequisite. Never invent a task key or relax protection to make a PR look ready.
5. For consequential changes, require independent [task-verifier](../task-verifier/SKILL.md) evidence, and separate local proof, hosted CI and deployed journeys.
6. Give a verdict: ready, ready after fixes, or not ready. Stay read-only unless asked to change something. A readiness verdict is not permission to merge.

Example: a browser test is green locally but the hosted required job is pending. Report local pass and hosted pending: not ready.

**Output:** verdict → exact-head evidence → blockers → smallest next action.
