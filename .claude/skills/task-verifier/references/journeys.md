# Real journey verification

Journeys not built yet stay "planned" until their feature lands; see the [plan](../../../../docs/mde/plan.md) and [acceptance checklist](../../../../docs/mde/acceptance.md).

| Journey | Decisive proof |
| --- | --- |
| Sign-in and private workspace | Two authorized QA users each read their own records; direct cross-user reads and writes are denied. Refresh and restart keep the right identity and history. |
| Rentals | Canonical inventory → grounded cards and map → details → viewing request → exactly one lead and showing → correct broker and renter status. An external listing link is not an internal booking. |
| Events | Discovery → event creation → test checkout → verified webhook → ticket → read-back. A duplicate webhook cannot issue a second ticket. |
| AI tool | Typed real IDs and results → authorized action → stored receipt. Stop, retry and replay cannot duplicate the action. |
| Deploy | Exact source or image digest → healthy service → authenticated tenant journey → stored history across restart → restore proof on separate storage. |

For each check record the revision, target, fixture type, exact command or URL, observed result and any gap. Use read-only evidence or isolated synthetic QA for destructive paths. Public launch certification is authorized separately; development is not blocked by deferred business gates.
