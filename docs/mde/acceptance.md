# Acceptance for every MDE feature

Status: foundation. Owner: [SAN-1827](https://linear.app/amo100/issue/SAN-1827). Verified against upstream OpenBot v1.2.25 (`e0fd8e7`) on 19 December 2026. A feature is done when these hold in the real product, with evidence recorded in Linear: the exact revision, what was run and what it showed. Unit tests alone never mark a feature done. Feature-specific journeys go in each `features/*.md` file; checks below apply to all.

## Always

| Check | Pass when |
| --- | --- |
| Real path | Exercised in a real browser with real services (Chrome and Safari for screens); a screenshot of every touched screen, compared with before |
| Truthful | Every fact and action comes from a tool result. Unknown stays unknown; external results are labeled; nothing is invented |
| Same records | A manual filter and the assistant return the same records for the same request, and a selected pin or card is the same record everywhere |
| Two users | User A cannot read or change user B's chats, memory, files, credentials, tools or business records; enforced by the database, not only the screen. Brokers and leads arrive with M3 and M4: a broker sees only their own listings and leads |
| Writes | Verified actor, idempotency key, atomic, audited. A retry creates no duplicate |
| Connected Bot | A stock AG-UI agent that knows nothing about OpenBot reaches the same authorized MDE operation through native app tools, with the same result as Ask MDE. No exceptions: a tool only the managed agent can call does not pass |
| Restart | After a refresh and a server restart, history is restored; one Ask MDE with exactly the skills that have working tools (all ten once every feature is built); no duplicate seed after two restarts |
| Layout | Desktop and 390 px mobile: usable, no overflow, safe empty, error and retry states |
| Docs | The feature's passage in `docs/` and its screen-guide entry ship in the same PR |
| Secrets | No secrets, certificates or connection strings in code, logs, screenshots or PRs; TLS verified, wrong CA rejected |

## Rentals, by milestone

Each milestone ships and is accepted on its own. Later ones do not block earlier ones.

### M1. Search and details (no identity needed)

Enabled skills: rentals, compare. Reads non-private inventory only.

| Test | Expected |
| --- | --- |
| Find apartments in Laureles | Real canonical listings, truthful availability |
| Under COP 3 million, two bedrooms | Exact filters applied before paging; no invented matches |
| "Show the first apartment; does it have a balcony?" | The exact selected ID; unknown if unspecified |
| Same search in chat and on the Rentals page | Same listings, prices and IDs |
| Refresh and restart | Restored chat; one Ask MDE |

### M2. Map and selection

| Test | Expected |
| --- | --- |
| Select a map pin, then ask about it | Same validated record and coordinates across card, map and chat |
| Listing without coordinates | Shown in the list, absent from the map, not guessed |

### M3. Viewing request (needs the [identity decision](decisions/0001-identity.md))

Enabled skill added: viewing.

| Test | Expected |
| --- | --- |
| Request a viewing twice | One authorized lead and showing, one durable receipt |
| Signed-out or wrong user | Refused by the server; no row written |

### M4. Dashboards

| Test | Expected |
| --- | --- |
| Customer dashboard | Shows only that customer's requests |
| Broker dashboard | The assigned broker sees the request; any other user is denied by the database |

## Evidence rules

- Mark reported results as reported until re-run on the exact revision. Record counts and commands, not impressions.
- A docs-only change needs no unrelated browser run. A change to data, auth or writes adds database, RLS and two-user allow-and-deny tests.
- Hosted changes need explicit authorization and a recovery path.
