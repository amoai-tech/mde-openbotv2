# Debugging feedback loops

Pick the cheapest signal that catches this failure and nothing else: an existing regression, a safe request replay, a browser test, a fixture, a captured trace, a differential comparison or a bisection. Get a failing result before changing code when practical. For nondeterminism, repeat under controlled conditions and compare state, order and timing.

Example: a required CI job failed. Read the first failing job and tell a formatter error from a browser timing failure. Keep the coverage and the real performance requirement. Test the fix in the same pinned environment and read the new run.

Example: a viewing request was lost or duplicated. Follow the same authorized actor and request ID through the UI, the agent tool, the server operation and the stored record, then read the record back. Never log raw tokens or user payloads.

If a hypothesis is false, revise it. If proof is unavailable, record the exact blocker. A plausible explanation is not a result.
