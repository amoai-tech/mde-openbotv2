---
name: tasks
description: "Use when executing a substantial MDE Linear task, coordinating dependencies or worktrees, creating a PR, or resuming multi-step delivery. Not for a focused code fix or read-only status question."
---

# Tasks — complete a real outcome

Read [AGENTS](../../../AGENTS.md), [CONTRIBUTING](../../../CONTRIBUTING.md) and the [agent rules](../../../docs/mde/agent-rules.md). Linear states the scope; it is not proof that anything is built.

1. At start and on resume, check the exact Linear key and title, status, dependencies, existing PRs, base and head, and your worktree. Reuse that evidence until ownership, head or dependencies change.
2. Use the existing plan and acceptance criteria. Pick a testable outcome and the smallest delivery slice. Fix only an ambiguity that blocks implementation, with [linear-task](../linear-task/SKILL.md); do not rewrite a usable issue before coding. Use the risk levels in [delivery](references/delivery.md): S1 goes to [implement](../implement/SKILL.md).
3. For S2–S4, order dependency-safe vertical slices. Several agents may share one task: give each slice its own write set, branch and worktree, and note your scope on the existing PR (or Linear if none) first. Read one specialist skill per affected contract, not the whole library.
4. For version-sensitive work, read the manifests, lockfiles and installed types, then the official docs for that version. Do not install "latest" to match a stale example.
5. For authenticated QA read [1password](../1password/SKILL.md). Implement → focused test → read the real result back → continue. Stop widening scope once the requirement is proven. Suggest simpler reuse in the existing task instead of adding a second plan.
6. Run the applicable [testing](../testing/SKILL.md); use [review](../review/SKILL.md) for feedback and [praudit](../praudit/SKILL.md) for merge readiness. High-risk work needs independent [task-verifier](../task-verifier/SKILL.md) evidence.
7. Publish tested commits to the primary PR, batching related fixes (each push cancels in-flight CI). Record short Linear progress. Only combined acceptance evidence supports "Done". Merging stays with the owner.

Read [delivery and worktrees](references/delivery.md) for commands and the handoff format.

**Stop** on an unsafe destructive action, an unresolved security or data invariant, or missing decisive evidence. Report the specific blocker; never manufacture success.

**Output:** outcome → changes → verified checks → remaining risks → next action.
