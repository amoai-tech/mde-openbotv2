# Implementation matrix
Status: proposed planning; Linear is authoritative. Baseline v1.2.25. All destinations below are targets unless already present. No task status/dependency changes.

| Existing task reference | Source → target / action | Dependency and proof |
|---|---|---|
| SAN-1871–1873 | Native runtime, run API and auth; configure only | Real stream/Stop/Retry, two accounts, recall and restart |
| SAN-1874–1875 | Official image and package.json scripts | Isolated local build and tests |
| SAN-1876–1879 | Fintech YAML → config/mde/; adapt PR #2 | Repeat-safe brand, one bot, grants |
| SAN-1880–1882 | Native research, app/src/lib/copilot/, memory/routines | Sources, native card replay, user-specific routine |
| SAN-1883–1885 | agent-mastra/src/mastra/index.ts; official managed integration | Private token, guidance once, continuation |
| SAN-1886–1888 | Existing Supabase and PR #2 rental tools → canonical server module | TLS negative checks, exact filters, no writes |
| SAN-1889–1891 | Native Apps + renderer → proposed discovery/maps components | Built-in and stock agent same records, details/map |
| SAN-1892 | decisions/0001-identity.md | Verified issuer/subject before private reads/writes |
| SAN-1893 / SAN-1814 | Existing vector indexes | Optional measured ranking |
| SAN-1771 / SAN-1778 / SAN-1782 | Legacy src/components/rentals and rental APIs → shared operations and thin routes | Phase 1, identity; atomic viewing and map |
| SAN-1729 / SAN-1730 / SAN-1745 | Legacy events/restaurants/trips and Mastra tools → shared operations | Phase 2 discovery, real records |
| SAN-1772 / SAN-1731 | Legacy dashboards and commerce → native BI and authorized operations | Phase 3, identity, idempotent payment |
| SAN-1733 | Existing WhatsApp integration → supported native channel if compatible | Phase 4, device proof and opt-out |

Task ranges are mapping references, not newly verified exact titles or dependency changes. Before implementation retrieve each exact issue and confirm scope/status/relations. No new issue without checking existing owner.

## Common commands and evidence
```sh
git status --short
git diff --check
bun install --frozen-lockfile
bun run generate:app-config
bun run lint
bun run typecheck
bun run test:ci
bun test ./examples/business-intelligence/eval/eval.test.ts
```
Use focused existing tests first; smoke only isolated target. API changes follow server-first and api:lint/api:generate. Legacy MDE npm run floor only for affected legacy changes. Record exact revision, command, expected/actual, redacted UI/API/DB proof, pass/fail/skip and blocker. Browser desktop/390px, real user isolation, retry and persistence. No runtime tests claimed for this docs PR.

## Screen inventory
Native: chat, login, Bots, Skills, Apps, settings, memory, routines, artifacts. Configure tenant navigation. Adapt legacy discovery, details, saved/bookings, event checkout, trip planner, partner/admin management. Extend native UI only for missing typed cards/maps. BI canvas native where supported. See phase documents for wireframes and journeys. New routes require screen guide, docs and tools; no private built-in-only path.
