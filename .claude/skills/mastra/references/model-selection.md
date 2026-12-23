> MDE override: [SKILL.md](../SKILL.md) takes precedence. Examples are reference only; no automatic installs, scaffolding, external feedback, hosted trace transfers, paid inference or deployment. Preserve OpenBot model routing and Railway. Verify installed versions and authorization before commands.

# Model Selection Reference

Use this reference when choosing or validating Mastra model strings.

## MDE model routing

Use the existing authorized OpenBot model route for agent-mastra. Do not query the hosted Mastra Gateway, configure direct provider credentials, or substitute standalone defaults for the authorized route. Verify model access and revocation using the existing runtime.

## Local provider registry

From the repository root, run:

```bash
cd agent-mastra
node ../.claude/skills/mastra/scripts/provider-registry.mjs --list
node ../.claude/skills/mastra/scripts/provider-registry.mjs --provider openai
```

For MDE agent-mastra, ignore the registry output’s Gateway hint and all Recommended default or Recommended defaults lines. These are standalone upstream suggestions, not authorized OpenBot model routes. Never follow the hosted Gateway hint or select a model from those defaults.

The local registry describes installed framework support, not live provider access or customer authorization. Verify the exact configured OpenBot model identifier separately. Do not run discovery from the repository root with multiple installations.

## Standalone scaffolds only

Upstream mastra init defaults apply only to standalone projects, never to agent-mastra. Do not scaffold a new application without explicit authorization. Consult the [pinned upstream model reference](https://github.com/mastra-ai/skills/blob/fc6cd396f9f9eddd4ff2005b63e783868e4c9677/skills/mastra/references/model-selection.md) for standalone examples.

See [native OpenBot integration](native-openbot.md) for MDE acceptance.
