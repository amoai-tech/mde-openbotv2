# MDE — NVIDIA AI integration plan

Status: proposed, documentation only. Owner: [SAN-1870](https://linear.app/amo100/issue/SAN-1870). Historical architecture baseline: OpenBot v1.2.25 (e0fd8e7); v1.3.1 has since been reported deployed in development. Verify actual deployed image, commit and installed versions before execution. Linear owns live progress.

## 1. Objective and review

Get NVIDIA Nemotron working reliably with native OpenBot and managed Mastra before advanced features. Reuse the official provider system, managed agent template and existing MDE business operations. Read AGENTS.md, the openbot skill, [architecture](architecture.md), [acceptance](acceptance.md) and [deployment](railway-deployment-plan.md). Review GitHub PRs #2 and #6, local checkout, lockfile, Railway development configuration, previous NVIDIA tests and existing Linear tasks. Identify working paths, missing dependencies, authentication failures, provider conflicts and reusable code. Native chat and direct NVIDIA inference are reported working; streaming, managed chat authentication and complete acceptance need evidence. Do not treat direct provider success as proof of integrated chat.

## 2. Core implementation (P0)

Use separate feature-sized worktrees under an operator-configured writable directory, following the local MDE worktree policy. Inspect actual code and pinned documentation before changing anything. Keep General Assistant as a control. Use the existing private Mastra service, not another runtime.

| Step | Existing task | Depends on | Implementation and acceptance |
| --- | --- | --- | --- |
| 1 | [SAN-1871](https://linear.app/amo100/issue/SAN-1871) | None | Verify NVIDIA_API_KEY via 1Password, model catalogue and real chat completion; no secret output. |
| 2 | [SAN-1871](https://linear.app/amo100/issue/SAN-1871) | 1 | Configure native OpenBot provider using supported settings below; real General Assistant response and streaming, no provider error. |
| 3 | [SAN-1883](https://linear.app/amo100/issue/SAN-1883) | 1 | Verify standalone official managed Mastra template, resolved SDK versions and NVIDIA inference; deterministic tool call and continuation. |
| 4 | [SAN-1884](https://linear.app/amo100/issue/SAN-1884) | 2,3 | Connect managed Mastra through native configuration; valid token succeeds, absent/wrong token denied; actual OpenBot chat succeeds without 401. |
| 5 | [SAN-1885](https://linear.app/amo100/issue/SAN-1885) | 4 | Verify AG-UI guidance exactly once per run, tool-result continuation, streaming, Stop/Retry and native renderer. |
| 6 | [SAN-1886](https://linear.app/amo100/issue/SAN-1886), [SAN-1887](https://linear.app/amo100/issue/SAN-1887), [SAN-1888](https://linear.app/amo100/issue/SAN-1888) | 5 | Reuse restricted TLS Supabase connection and canonical rental operation. Verify structured search and details; no unrestricted DB role. |
| 7 | [SAN-1889](https://linear.app/amo100/issue/SAN-1889), [SAN-1890](https://linear.app/amo100/issue/SAN-1890), [SAN-1891](https://linear.app/amo100/issue/SAN-1891) | 6 | Real Ask MDE rental chat, grounded cards and maps; same operation available to stock connected AG-UI bot via native app tools. |
| 8 | [SAN-1872](https://linear.app/amo100/issue/SAN-1872), [SAN-1873](https://linear.app/amo100/issue/SAN-1873), [SAN-1892](https://linear.app/amo100/issue/SAN-1892) | 2; identity before private access | Verify two genuine accounts, history, restart persistence and authoritative identity before private data or writes. |

### P0 — User-selectable models in Ask MDE (SAN-1895)

[Linear implementation task](https://linear.app/amo100/issue/SAN-1895). Reuse the native OpenBot picker (All models, Simplified, Auto) visible on [Railway development](https://mde-openbot-development-0423d063.up.railway.app/). Picker visibility is not proof that managed Mastra honors the choice.

1. In parallel with SAN-1871, review [IPI-1557](https://linear.app/amo100/issue/IPI-1557), [IPI-1535](https://linear.app/amo100/issue/IPI-1535), [IPI-1558](https://linear.app/amo100/issue/IPI-1558) and iPix PRs [48](https://github.com/amoai-tech/ipix-open/pull/48), [65](https://github.com/amoai-tech/ipix-open/pull/65), [62](https://github.com/amoai-tech/ipix-open/pull/62). Verify actual diffs and pinned compatibility before reuse; provider access remains unresolved in iPix.
2. Retrieve authenticated NVIDIA catalog and verify real chat, streaming, tools and structured UI for exact provider IDs. Start with nvidia/nemotron-3.5-super-vl-120b-a12b and nvidia/nemotron-3.5-lightning-30b-a3b as candidates, not certified models. Exclude specialist non-chat models from Ask MDE choices.
3. After managed authentication (SAN-1884), trace native selection through supported gateway/run context into Mastra and the actual provider request. Prefer configuration and existing native extension points. Explicit valid selection overrides BOT_MODEL for that run; Auto uses configured routing/default. Never mutate shared environment variables per user. Preserve the current default until separately authorized.
4. Validate selection server-side against supported models, use trusted endpoints and server-only credentials. No silent substitution for explicit selection. Show clear unavailable/error/retry states; preserve Stop and tool continuation. Persist preferences using native facilities and isolate concurrent users. If native support is insufficient, document the gap before minimal compatible extension; follow API/server-first rules and screen-guide requirements.
5. Coordinate SAN-1885 and rental acceptance SAN-1889–1891: search canonical Supabase records, then render native cards using valid A2UI (Agent-to-UI) surface operations transported over AG-UI; do not fabricate maps or block cards for missing coordinates/photos. No business gates during development.

```mermaid
flowchart LR
 U[Native model picker] --> G[Validated run selection]
 G --> M[Existing managed Mastra]
 M --> N[NVIDIA selected model]
 M --> T[Existing MDE tools]
 T --> S[Supabase]
 M --> C[Native cards and chat]
```

**Acceptance (implementation, not documentation merge):**
- [ ] Two supported chat models switch both ways without redeployment; redacted provider request proves exact model.
- [ ] Auto/default precedence, follow-up and refresh persistence, concurrent two-user isolation.
- [ ] Invalid/unavailable models rejected clearly; no secret exposure or silent fallback.
- [ ] Real rental search, cards, tool continuation, streaming, Stop/Retry and desktop/390px browser checks; record latency and rendering validity.
- [ ] Focused tests and required CI pass; verify exact Railway development revision and health. Production unchanged.

### Provider configuration

Candidate configuration from previous MDE tests, not an assertion about current Railway settings. Verify against the installed release and native AI provider settings before applying.

| Variable | Candidate value or purpose |
| --- | --- |
| NVIDIA_API_KEY | Existing 1Password secret, server only |
| OPENAI_API_KEY | Reference NVIDIA_API_KEY for compatible provider |
| OPENAI_BASE_URL | https://integrate.api.nvidia.com/v1 |
| BOT_PROVIDER | openai (compatible path) |
| BOT_MODEL | Server default only; Lightning is a historical candidate, not a restriction on explicit supported user selection |
| ROUTER_MODEL | Same model initially, if supported |
| COPILOTKIT_OPENAI_API | chat, if supported by pinned OpenBot |
| MANAGED_AGENT_TOKEN | Shared server-side managed-agent credential |
| MANAGED_AGENT_AG_UI_URL | Private managed endpoint, only where documented for selected bot |
| TENANT_PACKAGE_DIR | Existing native tenant configuration |

Compare Mastra's documented NVIDIA model-router provider with the existing OpenAI-compatible provider in agent-mastra/src/mastra/index.ts. Prefer the existing supported compatible path for the first integrated proof; use native NVIDIA routing only if the installed Mastra version supports the exact model and preserves OpenBot's guidance, authentication and model-call policy. Do not install a second SDK or invent a provider identifier. Verify package.json, bun.lock, agent-mastra/package.json, config/mde/agents.yaml (tracked on main after PR #16), and upstream examples/fintech. Preserve upstream examples. Do not blindly configure PICKED_HARNESS_URL or substitute a Bearer bot key for the managed x-openbot-agent-token contract.

Direct inference example, run inside an authorized 1Password-injected environment with shell tracing off; never print credentials:

```bash
python3 - <<'PY'
import http.client, json, os, urllib.error, urllib.request
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

opener = urllib.request.build_opener(NoRedirect())
req = urllib.request.Request(
    "https://integrate.api.nvidia.com/v1/chat/completions",
    data=json.dumps({"model":"nvidia/nemotron-3.5-lightning-30b-a3b",
                     "messages":[{"role":"user","content":"Reply with OK"}],
                     "max_tokens":256}).encode(),
    headers={"Authorization":"Bearer "+os.environ["NVIDIA_API_KEY"],
             "Content-Type":"application/json"})
try:
    with opener.open(req, timeout=60) as response:
        result = json.load(response)
        content = result["choices"][0]["message"]["content"]
        if not isinstance(content, str) or not content.strip():
            raise ValueError("Empty completion")
        print("HTTP", response.status, "completion received")
except urllib.error.HTTPError as exc:
    status = exc.code
    exc.close()
    if 300 <= status < 400:
        raise SystemExit(f"HTTP {status}: redirect refused; verify endpoint") from None
    raise SystemExit(f"HTTP {status}: provider request failed") from None
except (urllib.error.URLError, OSError, http.client.HTTPException):
    raise SystemExit("Provider connection or response read failed") from None
except (ValueError, KeyError, IndexError, TypeError):
    raise SystemExit("Invalid or empty provider completion") from None
PY
```

The probe deliberately refuses redirects and reports only sanitized status or failure categories. See [Python redirect handling](https://docs.python.org/3/library/urllib.request.html#urllib.request.HTTPRedirectHandler). Do not log response bodies, redirect destinations or credentials. Validate with a local HTTP fixture before using a live key.

Repeat with streaming enabled and assert real incremental events and completion. Test tool calling with a deterministic typed tool, validate arguments, return a tool result with matching call ID, and assert the final answer uses that result. Check actual model support for reasoning and structured output; do not assume all optional parameters work. Verify managed endpoint authentication separately from provider authentication; trace redacted status and header presence, never values.

### Deployment and tests

Read official deployment docs and existing Railway plan. Verify exact source/image, resolved versions, health, private endpoint and operational volume. Preserve existing storage and credentials. Run focused repository tests, lint/typecheck, frozen install and Docker build using commands verified in package scripts; use `git diff --check` and `bun install --frozen-lockfile` in the approved implementation worktree. Record exact commands, exit codes and expected assertions. Run required CI once after focused checks; deploy only with owner approval. Test live browser at desktop and 390px, including refresh, Stop/Retry and approved restart. No production changes.

## 3. Core safety and advanced features (P0–P2)

| Feature | Priority | Implementation and proof | MDE example |
| --- | --- | --- | --- |
| Routing/fallback | P1 | Native provider settings; verify fallback model tool compatibility and bounded retries | Rental search survives provider outage |
| Reasoning/token budgets | P1 | Verify model parameters, usage and truncation; cap output and context | Compare apartments without exhausting budget |
| Structured output | P1 | Typed schema validation; test invalid payloads | Canonical rental cards |
| Parallel tools | P2 | Verify model/runtime support; only independent reads in parallel | Compare neighborhoods |
| Context/memory | P1 | Native conversation memory; verify recall and user scope | Remember Laureles preference |
| Cancellation/recovery | P0 core, P1 hardening | Native abort and retry; verify no duplicate writes | Stop a long search |
| Limits/timeouts/concurrency | P1 | Bounded retries with backoff for transient errors; no retry on invalid credentials | Handle peak traffic |
| Usage/latency/cost | P1 | Existing telemetry, redacted per-run metrics | Compare model performance |
| Observability | P1 | Correlation IDs, provider/agent error categories, no private payloads | Diagnose a 401 |
| Embeddings/reranking | P2 | SAN-1893 / SAN-1814; verify separate NVIDIA model, vector dimensions and ranking quality; structured fallback | Semantic apartment search |
| Security/isolation | P0 core, P1 hardening | Server-side roles, RLS, separate sessions and negative tests | No cross-user saved places |

Cancellation/recovery and security/isolation are mandatory core acceptance checks; their additional hardening follows core. All advanced capabilities are candidates until verified against the exact model and runtime. No business approval gates during development; security and truthful records remain mandatory.

## 4. Architecture

```mermaid
flowchart TD
 U[Customer] --> O[Native OpenBot]
 O --> N[Native assistant]
 O --> M[Managed Mastra over AG-UI]
 N --> P[NVIDIA inference]
 M --> P
 M --> T[Native shared app tools]
 T --> S[Canonical Supabase operations]
 O --> D[Operational PostgreSQL]
 O --> C[Native CopilotKit UI]
```

```mermaid
sequenceDiagram
 participant U as Customer
 participant O as OpenBot
 participant M as Mastra
 participant N as NVIDIA
 participant T as Shared rental tool
 U->>O: Two bedrooms in Laureles under COP 3M
 O->>M: Authorized AG-UI run
 M->>N: Model request
 N-->>M: Tool call
 M->>T: Validated search
 T-->>M: Canonical records
 M->>N: Tool result continuation
 N-->>M: Grounded response
 M-->>O: Stream and structured results
 O-->>U: Cards and map
```

```mermaid
flowchart TD
 A[Run fails] --> B{Failure category}
 B -->|401 or 403| C[Check provider or managed auth boundary]
 B -->|429 or timeout| D[Bounded retry or Auto-only supported fallback]
 B -->|Invalid tool result| E[Validate schema and call ID]
 B -->|Cancelled| F[Abort run and preserve history]
 C --> G[Retest failing boundary]
 D --> G
 E --> G
 G --> H[Repeat real chat acceptance]
```

## 5. Acceptance and progress

Use the numbered steps above as the progress tracker. Linear remains authoritative for status and percentage; do not copy changing percentages into this document. PR #6 is the phase plan and PR #2 is implementation reference only, not proof. For each step record status, passed/total checks, percentage, PR, dependencies, exact revision and redacted evidence in its existing Linear task.

- [ ] Real NVIDIA inference and native General Assistant streaming.
- [ ] Standalone Mastra inference, typed tool and continuation.
- [ ] Managed OpenBot chat without 401; missing/wrong credentials rejected.
- [ ] AG-UI guidance, reasoning where supported, cancellation and retry.
- [ ] Ask MDE finds real two-bedroom Laureles listings under COP 3 million; compare against canonical DB results, including zero-result case.
- [ ] Grounded cards, details and maps; same search via stock connected AG-UI bot.
- [ ] Independent follow-up recalls a preference without repeating it in the prompt.
- [ ] Refresh and approved restart preserve history.
- [ ] Two genuine accounts isolated; restricted business access and idempotency verified.
- [ ] Exact deployed revision, health, logs and required CI verified; existing native functionality intact.

## 6. Official references

Use pinned release documentation first; main/latest links are discovery references and must be checked for compatibility. Verify all external links before implementation.

- [NVIDIA model](https://build.nvidia.com/nvidia/nemotron-3.5-lightning-30b-a3b)
- [NVIDIA API docs](https://docs.api.nvidia.com/)
- [NVIDIA NeMo](https://github.com/NVIDIA-NeMo)
- [OpenBot repository](https://github.com/CopilotKit/OpenBot)
- [Pinned configuration](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/configuration.md)
- [Current provider configuration](https://github.com/CopilotKit/OpenBot/blob/main/docs/configuration.md)
- [Pinned agent frameworks](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/agent-frameworks.md)
- [Pinned deployment](https://github.com/CopilotKit/OpenBot/blob/v1.2.25/docs/deployment.md)
- [Managed Mastra template](https://github.com/CopilotKit/OpenBot/tree/v1.2.25/agent-mastra)
- [Fintech tenant template](https://github.com/CopilotKit/OpenBot/tree/v1.2.25/examples/fintech)
- [OpenBot releases](https://github.com/CopilotKit/OpenBot/releases)
- [Mastra NVIDIA provider](https://mastra.ai/models/providers/nvidia)
- [Mastra docs](https://mastra.ai/docs)
- [Mastra repository](https://github.com/mastra-ai/mastra)
- [AG-UI](https://github.com/ag-ui-protocol/ag-ui)
- [CopilotKit docs](https://docs.copilotkit.ai/)
- [MDE repository](https://github.com/amoai-tech/mde-openbotv2)
- [Linear roadmap](https://linear.app/amo100/view/mde-open-773f4550cec9)

## 7. Execution rules

Deliver the plan first. Do not change code, credentials, Railway or database configuration until approved. Reuse existing tasks and native functionality. Verify each dependency before proceeding. Record blockers and smallest next action. Core first; advanced second.
