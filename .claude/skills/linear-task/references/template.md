# MDE Linear task template

Copy the structure you need into the issue description. The title is a separate Linear field: a clear outcome, with the verified key when it names an existing issue. Small fixes drop phases and criteria that do not apply.

## Objective

Measurable outcome and why it matters.

## Real-world scenario

Who does what, what they should get, and the failure and recovery that matter.

## Current state and scope

What was observed (with source, version and date), what can be reused, the real blocking links and owner, what is in and out of scope, risks and unknowns. Separate technical prerequisites from launch-only certification. Name independent work and the point where it joins.

## Implementation plan

### Step 1 — Research and preparation

**1.1** Verify the issue, dependencies, existing PRs and worktree against [AGENTS.md](../../../../AGENTS.md).

**1.2** Read the source and relevant skills. Check the official docs for the pinned versions. Pick the smallest reuse-first approach.

**1.3** Audit the plan for duplication, stale instructions, avoidable dependencies and existing tests. Record the simpler option, its owner, tradeoff and proof inside these steps, not as a second plan.

**References:** exact source paths, official links, the skill and MCP to use.

**Expected output:** the verified approach and the technical prerequisites.

### Step 2 — Foundation and implementation

**2.1** Prepare an authorized development target and synthetic fixtures. Never expose secrets ([1password](../../1password/SKILL.md)).

**2.2** Configure the native capability or make the first dependency-safe change.

**2.3** Make the next required change, enforce actor scope and integrity, run focused checks.

**Expected output:** working foundation.

### Step 3 — Real-world integration

**3.1** Connect the real workflow or UI.

**3.2** Define the journey: actor, starting state, real prompt or UI action, expected tool, typed grounded results, authorized action, stored receipt and read-back.

**3.3** Handle errors, denial, empty results and safe retry.

**Expected output:** an observable outcome.

### Step 4 — Testing and verification

**4.1** Run focused tests and real agent or tool checks. Label mocks.

**4.2** Run signed-in browser journeys with dedicated QA users, allowed and denied requests, desktop and 390px, refresh and retry.

**4.3** Run the repository checks, plus independent verification for high-risk work. Fix the cause; never weaken a check.

**Expected output:** measured acceptance evidence.

```mermaid
flowchart TD
 A["4.1 Focused and agent tests"] --> B["4.2 Authenticated journeys"]
 B --> V["4.3 Verify results"]
 V --> C{"Acceptance passes?"}
 C -->|No| D["Diagnose and fix"]
 D --> A
 C -->|Yes| E["Hand off"]
```

Replace this example with a diagram of a real decision or dependency. Match numbered nodes to steps; do not number actors or states.

### Step 5 — Completion and handoff

**5.1** Update the linked PR with the exact change and test evidence. Record merge and deployment only when authorized and verified.

**5.2** Update the acceptance matrix and delivery status, with remaining blockers and the next command. Do not mark Done early.

**Expected output:** evidence-backed handoff.

## Acceptance criteria

One matrix. Use real requirement IDs and named tests, and keep existing IDs when normalizing.

| Requirement | Step | Expected outcome | Named test or evidence | Actual result |
| --- | --- | --- | --- | --- |
| REQ-01 | 2.2, 3.1 | Required behavior | Test name and command | Pending |
| SEC-01 | 2.3, 4.2 | Unauthorized action denied | Allow and deny test | Pending |
| REC-01 | 3.3, 4.3 | Safe failure and retry | Recovery test | Pending |

## Delivery status and evidence

| Milestone | Status and evidence |
| --- | --- |
| Implementation | Pending |
| PR and CI | Pending |
| Merge | Pending or not applicable (reason) |
| Deployment | Pending or not applicable (reason) |
| Live verification | Pending or not applicable (reason) |

Record the commit or deployed revision, environment, fixture alias (never credentials), test or command, expected versus actual, and where the evidence lives. Separate mocked, local, hosted CI and hosted journey evidence. Never invent results or delete evidence.
