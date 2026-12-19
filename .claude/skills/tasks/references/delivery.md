# Delivery and worktrees

Local layout: this repository, with worktrees in a sibling `mde-open-wt/` folder named `san-NNNN-short-name` after a verified Linear issue. On a hosted checkout use the real workspace root; never assume a local absolute path.

- At start and resume run `git status --short --branch`, `git worktree list` and check the remote base, head and open PRs. Reuse an existing worktree. Never reset, force-push or overwrite another session's files.
- One primary PR per deliverable. Distinct slices use distinct branches (for example `san-NNNN/<workstream>`); open a draft PR only when none exists and publishing is authorized. Follow `.github/pull_request_template.md`.
- This repository is public: PR titles, bodies and tracked files must pass `scripts/public-text.ts`, and `## Changelog` is `none` or bold-headed notes.
- After an authorized merge, check that main has the change and run the relevant regression on it. Remove only your own clean worktree after the merge, and only with cleanup authorization.

Risk levels (the highest affected one wins; required CI always applies):

| Level | Example | Focused evidence |
| --- | --- | --- |
| S0 | Explain an issue | Direct answer, no change |
| S1 | Fix rental price formatting | Reproduce, focused regression, affected lint and types |
| S2 | Add comparison cards | Vertical slice, interaction, mobile and regression proof |
| S3 | Connect an agent tool to the business database | Typed contract, real agent/API/database run, failure and retry proof |
| S4 | Auth, RLS, payments, migrations, destructive actions | Independent verification; real allow and deny, isolation, transaction, retry and recovery proof |

A missing dependency allows labeled fixture work, never a claim of integrated completion.

Handoff note: task and primary PR, slice, exact base and head, worktree, changed paths, acceptance criteria, commands and results, blockers, dependency order. The person integrating checks the current head, combines the intended commits once and tests the combined result before a normal (non-force) push.

Routine Linear progress: outcome, PR link, focused evidence, blocker and next action. Use the full plan template only for a new or materially changed plan.
