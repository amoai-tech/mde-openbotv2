---
name: linear-task
description: "Use when creating, rewriting, auditing, normalizing or reporting Linear issues and dependencies, including numbered implementation plans, Mermaid diagrams, step-specific official references and acceptance evidence. Not for direct code implementation, PR review or routine explanations."
---

# Linear task — one authoritative plan

Read [AGENTS](../../../AGENTS.md) and the [task template](references/template.md). These are developer instructions, not customer skills for Ask MDE.

1. Fetch the whole issue, not a list preview. Check the key, title, status, parent, blocking links, PRs and existing code. Search for duplicates before creating anything. A draft or audit request does not authorize changes.
2. Keep the issue's identity, scope, priority, labels, assignee, comments and evidence. You may update in-scope steps, status and progress with evidence. Dependency, scope and priority changes need recorded owner direction; check both directions and cycles.
3. Routine progress is one short update: outcome, evidence, PR, blocker, next action. Then stop. Steps 4–9 are for substantial plan work.
4. Merge conflicting plans into one sequence. Use the template for major work; small fixes use fewer phases. Never append a second plan or duplicate checklist. Keep unique historical evidence as a link or a short dated note.
5. Review the plan before execution: defects, risks, unknowns, native capability, duplicate work, existing tests. Recommend reuse → configure → adapt → build, with the tradeoff and how to verify it. Do not widen scope without authorization.
6. Number each action **1.1**, **1.2**, **2.1**… with one output per phase, ordered by real prerequisites. Mark unconfirmed paths and commands as investigation, not fact.
7. Put the official docs, skill, MCP choice and what to read inside the phase that uses them. Verify docs and versions against the manifests. Use Context7 for library docs, Firecrawl for official public pages, GitHub and Linear for source and task. No secrets or private data in public queries.
8. Put real fenced `mermaid` blocks in the phase they explain. Validate the syntax if a renderer is available and say so if you could only read the source.
9. Give every requirement an ID mapped to substeps and a named test (positive, denied and recovery). Keep one acceptance matrix with expected and actual results; mark pending, skipped and failed honestly. For affected journeys, define the actor, fixture, prompt or UI action, expected tool, stored receipt and read-back ([testing](../testing/SKILL.md), [journey proof](../task-verifier/references/journeys.md)).
10. Before saving, re-read the live issue, merge concurrent edits and keep user-written requirements. Replace the description as one coherent whole, then re-fetch to check headings, numbering, fences and unchanged metadata.
11. Link the existing PR, the evidence, the blocker and the next action. For authenticated QA see [1password](../1password/SKILL.md). Execution belongs to [tasks](../tasks/SKILL.md).

**Output:** key and title → outcome → one numbered plan → measurable acceptance → evidence and status → next action.
