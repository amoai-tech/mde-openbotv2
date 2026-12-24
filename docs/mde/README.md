# MDE V2 documentation

Status: prelaunch development. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827); Linear owns scope, status and live progress. Verified against upstream OpenBot v1.2.25 (`e0fd8e7`) on 19 December 2026.

MDE is a Medellín concierge, marketplace and business workspace built on native OpenBot. The intended experience: a person talks to one assistant, **Ask MDE**, with shared customer skills (ten planned; a skill is enabled only when its tools work), and sees the same real business data in chat, on discovery pages and in role dashboards. None of that is built yet; the first slice is rental search.

These docs distinguish current V2 state from the proposed Phase 1–5 roadmap. History from the original [Open-mde](https://github.com/amoai-tech/Open-mde) repository stays there; link to it by commit instead of copying it. Upstream OpenBot docs in `docs/` stay untouched.

## Phase roadmap

| Document | Purpose |
|---|---|
| [Roadmap](roadmap.md) | Phase dependencies and source mapping |
| [Phase 1](phase-1.md) | Core foundation |
| [Phase 2](phase-2.md) | Customer MVP |
| [Phase 3](phase-3.md) | Business MVP |
| [Phase 4](phase-4.md) | Launch |
| [Phase 5](phase-5.md) | Advanced |
| [Native acceptance](native-feature-acceptance.md) | Building blocks |
| [Examples adaptation](examples-adaptation.md) | Fintech and BI |
| [Implementation matrix](implementation-matrix.md) | Tasks, paths and tests |

## Start here

| If you want to... | Read |
| --- | --- |
| Know the delivery order, owners and acceptance | [plan.md](plan.md) |
| Know what agents may and may not do | [agent-rules.md](agent-rules.md) |
| Know where code and config belong | [file-structure.md](file-structure.md) |
| Understand how identity, tenant, Mastra, tools and data fit together | [architecture.md](architecture.md) |
| Check what must hold for every feature | [acceptance.md](acceptance.md) |
| See open and settled decisions | [decisions/](decisions/) |
| Configure NVIDIA with native OpenBot and managed Mastra | [nvidia-integration-plan.md](nvidia-integration-plan.md) |
| Deploy to Railway | [railway-deployment-plan.md](railway-deployment-plan.md) |

## Status of this folder

| Document | State |
| --- | --- |
| nvidia-integration-plan.md | Proposed; documentation only |
| plan.md, railway-deployment-plan.md | Proposed; no runtime acceptance claimed |
| agent-rules.md, file-structure.md, architecture.md, acceptance.md | Foundation (this change) |
| decisions/0001-identity.md | **Open**: owner decision needed under [SAN-1719](https://linear.app/amo100/issue/SAN-1719) |

## Documents added later, with the feature that needs them

`data.md` (business data ownership, tables, RPCs, RLS, schema gaps), `features/ask-mde.md`, `features/rentals.md`, then one file per feature (discovery, dashboards, events, restaurants, trips, payments, memory and routines). Each feature file is also the passage a Bot reads to explain that feature, so it lands in the same pull request as the feature.

## How to write a doc here

- One topic per file, current state only. No history, dated evidence counts or "as of" version claims in the body.
- Start with: status, Linear owner, and what it was verified against (version and commit).
- Say "reported" for anything not proven in V2. Never present a plan as runtime proof.
- Link to the proof (a file, test or command), not to a claim.
- Never print or commit secrets, connection strings or certificates. Name variables only.

## Initial release API compatibility

MDE V2 has no published release history yet. SAN-1868 extends inherited API sunset dates to 2028-06-30 without shortening support or changing the 365-day rule. Before the first stable release, run the support-window check against the actual release history and extend dates again if needed. Do not fabricate release dates or disable compatibility checks.

The V2 distribution starts with a fresh operational database and no prior MDE V2 releases. Its release policy therefore declares no upgrade sources. The recorded upstream baseline is OpenBot v1.2.25; upstream tags are not MDE releases. Add verified MDE release upgrade sources only after publication and migration testing. Existing V1 data is not upgraded by this policy.

See [official feature and release review](official-feature-review.md) for native capability reuse, release candidates and phase-specific acceptance. The pinned baseline remains unchanged.
