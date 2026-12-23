# Native OpenBot and Mastra integration

## Sources and ownership

- [OpenBot agent framework contract](https://github.com/CopilotKit/OpenBot/blob/main/docs/agent-frameworks.md#mastra)
- [MDE native Mastra implementation](https://github.com/amoai-tech/mde-openbotv2/tree/main/agent-mastra)
- [AG-UI Mastra adapter](https://github.com/ag-ui-protocol/ag-ui/tree/main/integrations/mastra/typescript)
- [Official Mastra skills](https://github.com/mastra-ai/skills/tree/fc6cd396f9f9eddd4ff2005b63e783868e4c9677/skills/mastra)
- [SAN-1884 connected Bot work](https://github.com/amoai-tech/mde-openbotv2/pull/40)

Read the local agent-mastra manifest, bun.lock, src/mastra/index.ts and tests, plus the OpenBot server adapter and its lockfile. The managed runtime is native Mastra HTTP; OpenBot handles AG-UI translation. Do not replace it with the separate protocol example.

## Integration checklist

1. Verify the installed adapter and framework versions. Check embedded docs and types before using the official guide.
2. Preserve the existing buildOpenBotInstructions receiver and capabilities declaration. Verify standing role and granted-tool guidance exactly once per run and continuation; do not add a duplicate processor.
3. Keep managed service authentication and signed customer identity separate. The managed header uses MANAGED_AGENT_TOKEN with x-openbot-agent-token; a new native connected Bot uses its separate CONNECTED_BOT_TOKEN as Authorization: Bearer. A supplied managed header takes precedence and must validate; unrelated Authorization headers do not affect managed requests. Without a managed header the distinct Bearer credential must validate. Connected requests are restricted to agent discovery, capabilities, generation and streaming. Never enable keyless ingress or expose private Mastra routes publicly.
4. Verify trusted model routing and revocation. A connected run uses only the run route's trusted OpenBot model gateway URL, token and refresh bearer; it never uses deployment provider credentials or the managed renewal secret. Customer model selection, connected renewal and streaming continuation are covered by `agent-mastra/src/mastra/index.test.ts`.
5. Reuse canonical MDE tools and Supabase actor authorization. No commercial gates during development. Keep secrets and private traces out of external services.
6. Run focused native HTTP and streaming tests, then Railway development acceptance with the exact approved revision: discovery, guidance, model selection, rental cards, refresh, viewing idempotency and two-user isolation. Record evidence in Linear. No production deployment without approval.

Example: Ask MDE searches Laureles apartments using canonical inventory, returns grounded cards, and saves a viewing once for the verified renter. A successful stream alone does not prove the database write.

## Local provider registry verification

From the repository root, run `cd agent-mastra && node ../.claude/skills/mastra/scripts/provider-registry.mjs --list` against installed dependencies. Do not run discovery from the repository root with multiple Mastra installations. Run `node --test .claude/skills/mastra/scripts/provider-registry.test.mjs` from the repository root for fixture tests. This Node suite is a manual check, not CI-enforced.

For MDE agent-mastra, ignore the registry output’s Gateway hint and all Recommended default or Recommended defaults lines. These are standalone upstream suggestions, not authorized OpenBot model routes. Never follow the hosted Gateway hint or select a model from those defaults.
