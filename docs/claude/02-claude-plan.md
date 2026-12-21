# Claude Code plan: save tokens with Code Mode, and set up the repo

Status: P0 steps 1 to 4 are applied; live permission and hook-blocking checks remain pending (step 1 was already set in the user settings; steps 2 to 4 are in this PR). Steps 5 to 9 are not started and need your decision. Sources: [01-claude-features.md](01-claude-features.md), [Code Mode](https://code.claude.com/docs/en/code-mode), [Costs](https://code.claude.com/docs/en/costs). Checked 2026-12-20 on Claude Code 2.1.353.

## 1. What Code Mode is

Claude writes one block of JavaScript that makes many tool calls (shell, file edits, search, MCP) and returns only the part it needs. Without it, every call and every raw result passes through the model. The docs claim no savings number; 01 says "actual savings depend on the task". Measure it (section 5).

| Fact | Detail |
|---|---|
| Status | Experimental, off by default, may change or be removed |
| Turn on | `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` in the shell, or in **user** `~/.claude/settings.json` under `env`. Project settings ignore it |
| Needs | Claude Code 2.1.323+, native build, Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Fable 5.2, interactive terminal `claude` only |
| Not available in | VS Code panel, Desktop app, cloud sessions, Remote Control, Claude in Chrome, computer use |
| Resume | A Code Mode session resumes only with Code Mode on |
| Long runs | Stop after 10 minutes unless backgrounded (background: up to 2 hours, auto or bypassPermissions mode only) |
| Permissions | Normal modes prompt per call. Auto mode checks the code, not run-time values. `deny`/`ask` rules and hooks use the tools' usual names. Code calls to Grep and Glob skip Bash rules by default |
| Control | `"ask": ["REPL"]` approves each code block. A `PreToolUse` hook on `REPL` can read `tool_input.code` |
| Subagents | Add `REPL` to the subagent's `tools` list |

Who is affected: internal only (developer cost and speed). No customer impact.

## 2. Where it pays off in this repo (and where it does not)

Use it for many-step, output-heavy work:
- Linear reconciliation: read dozens of issues, filter to the stale ones, return a table.
- PR review comments: fetch all, keep the unresolved, open only the files they name.
- Repo-wide changes: one search, one edit pass, one focused test run.
- Log and CI output: run the suite, return only failures.
- Auditing `docs/` and `.claude/skills/` for duplicates in one pass.

Skip it for a single edit, a single read, or anything that needs a screenshot or browser (Chrome tools are unavailable under it).

## 3. Setup, in order

Each step is small and reversible. Do P0 first.

| # | Priority | Step | Why | Undo |
|---|---|---|---|---|
| 1 | P0 ✅ | Add `"env": {"CLAUDE_CODE_EXPERIMENTAL_CODE_MODE": "1"}` to `~/.claude/settings.json` (not the repo) | Only place it is honored. Keeps it out of CI and teammates' setups | Set to `0` |
| 2 | P0 applied; live check pending | Create a project `.claude/settings.json` with `permissions.deny` for `.env*` reads (the repo has `.env`, `.env.raw`, `.env copy.raw`) | Code Mode runs file reads from JS, so a deny rule is the safety net | Delete rule |
| 3 | P0 applied; regression tested | Add a `PreToolUse` hook that trims successful test output to the last 100 lines and preserves failures | Official token tip; cuts output even without Code Mode | Remove hook |
| 4 | P0 ✅ | Add a `# Compact instructions` section to CLAUDE.md: keep API contracts, failing tests, decisions | Keeps decisions across compaction | Delete section |
| 5 | P1 | Run `/context`, then disable unused MCP servers with `/mcp` | This session lists many (Cloudinary, Figma, Supabase, Linear, Railway x2, Firecrawl...); each one's tool list costs tokens every turn | Re-enable |
| 6 | P1 | Keep canonical `.claude/skills/` and `.agents/skills/` links intact, including `errors` and `review`. For a specific task, use local Skill permission rules only for unrelated optional skills; never disable required workflows | Skill descriptions load every session | Remove local rule |
| 7 | P1 | Create 3 subagents in `.claude/agents/` (none exist yet): `explorer` (Haiku, read-only, `REPL`), `tester` (runs focused tests, returns failures only), `reviewer` (read-only, security and RLS) | Verbose work stays out of the main context | Delete files |
| 8 | P2 | Use `/effort` lower for routine edits; `/model` Haiku for subagents | Thinking tokens cost | n/a |
| 9 | P2 | Pilot a dynamic workflow for the MDE audit in the pasted planning prompt | Parallel read-only agents, one report. Keep under 5 agents per the session guideline | n/a |

Already true here (do not redo): CLAUDE.md is short and points to `AGENTS.md` and `docs/`; skills live under `.claude/skills/`.

## 4. Suggested hook sketch (step 3)

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "\"${CLAUDE_PROJECT_DIR:-$PWD}\"/.claude/hooks/trim-test-output.sh", "onFailure": "block" }] }
    ]
  }
}
```

`onFailure: block` matters: per the docs, a hook that fails other than by not finishing can otherwise let the call run. The script is `.claude/hooks/trim-test-output.sh`. It rewrites only a plain test-runner command (starts with `bun test`, `npm test`, `pytest` and so on, no shell operators) to run under `bash -c` with a temporary log, so the exit code is kept, success shows the last 100 lines, and failure shows all output. Anything else passes through unchanged. Regression coverage uses a disposable 300-line runner; success retains 100 lines and failure retains all 300. Live blocking and permission checks remain pending.

## 5. Prove it saves tokens (one small experiment)

Pick one real task, for example "list unresolved review comments on the latest PR and the files they touch". Run it twice in fresh sessions, once with Code Mode off, once on. Compare `/usage` token totals and wall time. Keep Code Mode on only if it wins on real work. Record the numbers below.

| Run | Code Mode | Tokens | Time | Result correct? |
|---|---|---|---|---|
| A | off | | | |
| B | on | | | |

## 6. Risks

- Experimental: can change or vanish in any release. Do not build team workflow around it; keep the normal path working.
- Auto mode judges the code text, not what it computes. Keep `deny` rules for secrets and production (Supabase, Railway, Stripe) in place.
- Malformed hook input or JSON output generation errors exit 2 and block the call. Missing jq intentionally disables trimming without blocking normal Bash commands.
- The `.env` deny rules cover Claude's file reads only. A shell command such as `cat .env` is not blocked by them; the Bash sandbox or a `PreToolUse` check on Bash is the next layer if you want that.
- Terminal only: the VS Code panel cannot use it.
- The 01 file's claim of "98/100" for Code Mode is the author's score, not a benchmark.

## 7. Link to the MDE planning prompt

The long MDE OpenBot V2 planning prompt (7 parallel audits, 11 plan documents) is exactly the kind of read-heavy work Code Mode and read-only subagents suit. Per the repo rule, that work also needs the pre-change reading in `docs/api-and-migrations.md` before anything touches `api/` or the database. This plan does not start it.

## 8. Decision needed

Steps 1 to 4 are applied; live checks for steps 2 and 3 remain pending. Still open: P1 steps 5 to 7 (trim MCP servers, task-specific optional skill selection, add three subagents). Which of them do you want first?
