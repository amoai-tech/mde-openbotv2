---
name: errors
description: "Use when a concrete failure, failed CI job, runtime error, flake, or unexpected behavior has an unknown root cause. Not for generic explanations or review-only findings."
---

# Errors — root-cause debugging

1. Name the exact environment, revision, workflow and the first meaningful failure. Read the real error, log or test output, not a wrapper failure or an earlier summary. Redact tokens and private payloads.
2. Build the tightest repeatable signal: a failing test, a safe request replay, a CLI fixture or a browser trace. Use existing harnesses; never mutate production to reproduce.
3. State one falsifiable hypothesis and run the cheapest check that could disprove it. Drop disproven hypotheses; do not stack speculative fixes.
4. Trace only the boundary that matters: UI → API or tool → verified actor → data or provider → actual response. When a library is involved, check the installed version and its source.
5. Fix the responsible owner, with authorization. No retry-only mask, blanket timeout increase, disabled test, invented availability or extra business restriction.
6. Re-run the original signal and the affected regressions, including the denied path, retry and persistence where relevant. Use [testing](../testing/SKILL.md) to run them and [task-verifier](../task-verifier/SKILL.md) for high-risk proof.

Read [debugging feedback loops](references/debugging.md) for flaky CI, concurrency and differential checks.

**Output:** observed failure → cause (or hypothesis if unproven) → exact fix → measured result → unresolved evidence.
