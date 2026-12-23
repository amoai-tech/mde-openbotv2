# Native connected Mastra Bot

Reuse the existing managed Mastra HTTP server; do not add another guidance processor or gateway. The managed header uses MANAGED_AGENT_TOKEN. The New Bot Key uses Authorization: Bearer with a separate CONNECTED_BOT_TOKEN. A supplied managed header takes precedence and must validate; unrelated Authorization headers do not affect managed requests. Without a managed header, the distinct Bearer credential must validate. Never enable keyless ingress. Service authentication does not replace signed MDE actor verification or Supabase authorization.

## Development setup

1. Generate a unique random credential securely; store it in the ignored local .env and the development Mastra service variables. Preserve the managed credential. Never commit or log either value.
2. Verify the deployed revision, private hostname, port and endpoint allowlist from OpenBot. Use the existing private Mastra service, not a public endpoint.
3. In Bots → New Bot → Mastra, enter the verified private base URL and Key as Bearer followed by the dedicated credential. Keep the test Bot private and preserve Ask MDE.
4. Verify discovery, capabilities, streaming, guidance once per run and tool continuation. Prove signed actor identity, rental results and two-user isolation before enabling customer actions. Roll back the test Bot and compatible runtime if needed.

References: [iPix authentication](https://github.com/amoai-tech/ipix-open/pull/94), [OpenBot contract](https://github.com/CopilotKit/OpenBot/blob/main/docs/agent-frameworks.md#mastra), [Railway private networking](https://docs.railway.com/guides/private-networking), [SAN-1884](https://linear.app/amo100/issue/SAN-1884). The upstream example guidance environment variables are not the managed harness authentication contract.

Connected requests are restricted to agent discovery, capabilities, generation and streaming. They require a run-specific pass and configured OpenBot gateway; no deployment credential fallback or managed renewal secret is permitted. Customer model selection, connected renewal, streaming continuation and organization isolation still require acceptance before deployment.
