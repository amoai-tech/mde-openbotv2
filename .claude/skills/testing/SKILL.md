---
name: testing
description: "Use when designing and executing focused regression, Bun, real browser, integration or CI tests; including test-first fixes. Not for unknown root-cause diagnosis or independent release certification."
---

# Testing — prove behavior

Read [CONTRIBUTING](../../../CONTRIBUTING.md) and the [development guide](../../../docs/development.md). Find existing tests and the pinned Bun and browser versions in the current workflows; assume nothing from memory.

1. Define the observable behavior and the smallest public interface that shows it. Prefer existing tests and fixtures. For a defect, see it fail before you fix it.
2. Test the useful happy, empty, denied, retry and recovery paths. Assert what carries the state (role, name, URL, stored record), not incidental wording. For writes, read the record back from storage.
3. Run focused tests first, then the checks the change affects, using the [delivery risk levels](../tasks/references/delivery.md). Reuse evidence only for the same inputs, contracts and environment. Required CI is the remote proof. Never weaken a timing or authorization assertion to turn CI green.
4. For browser proof use the existing harness, Chromium and WebKit when asked, at desktop and 390px width. Test clicks, selection state, refresh, Stop/Retry and error recovery as they apply.
5. Say which kind of evidence you have: mocked fixture, local real, hosted CI or deployed journey. Smoke tests need an authorized target and safe fixtures; never mutate with production accounts.
6. Report the exact command, revision, environment, pass/fail/skip counts and why any check could not run.

See [test commands and browser proof](references/test-commands.md). An unknown failure belongs to [errors](../errors/SKILL.md); independent completion belongs to [task-verifier](../task-verifier/SKILL.md).

**Output:** test matrix → commands → actual results → coverage gaps.
