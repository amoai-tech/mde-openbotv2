# Acceptance for every MDE feature

Status: foundation. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). A feature is done when these hold in the real product, with evidence recorded in Linear: the exact revision, what was run and what it showed. Unit tests alone never mark a feature done. Feature-specific journeys go in each `features/*.md` file; checks below apply to all.

## Always

| Check | Pass when |
| --- | --- |
| Real path | Exercised in a real browser with real services (Chrome and Safari for screens); a screenshot of every touched screen, compared with before |
| Truthful | Every fact and action comes from a tool result. Unknown stays unknown; external results are labeled; nothing is invented |
| Same records | A manual filter and the assistant return the same records for the same request, and a selected pin or card is the same record everywhere |
| Two users | User A cannot read or change user B's chats, memory, files, credentials, tools or business records; a broker sees only their own listings and leads. Enforced by the database, not only the screen |
| Writes | Verified actor, idempotency key, atomic, audited. A retry creates no duplicate |
| Connected Bot | A stock AG-UI agent that knows nothing about OpenBot reaches the same authorized MDE operation with the same result, or the exception is recorded in [architecture.md](architecture.md#tool-access) |
| Restart | After a refresh and a server restart, history is restored; one Ask MDE and ten skills; no duplicate seed after two restarts |
| Layout | Desktop and 390 px mobile: usable, no overflow, safe empty, error and retry states |
| Docs | The feature's passage in `docs/` and its screen-guide entry ship in the same PR |
| Secrets | No secrets, certificates or connection strings in code, logs, screenshots or PRs; TLS verified, wrong CA rejected |

## First rental slice

| Test | Expected |
| --- | --- |
| Find apartments in Laureles | Real canonical listings, truthful availability |
| Under COP 3 million, two bedrooms | Exact filters; no invented matches |
| "Show the first apartment; does it have a balcony?" | The exact selected ID; unknown if unspecified |
| Compare, then select a map pin | Same validated record and coordinates across the UI |
| Refresh and restart | Restored chat; one bot, ten skills |
| Request a viewing twice | One authorized lead and showing, one durable receipt |
| Broker and customer dashboards | The assigned broker sees the request; any other user is denied |

## Evidence rules

- Mark reported results as reported until re-run on the exact revision. Record counts and commands, not impressions.
- A docs-only change needs no unrelated browser run. A change to data, auth or writes adds database, RLS and two-user allow-and-deny tests.
- Hosted changes need explicit authorization and a recovery path.
