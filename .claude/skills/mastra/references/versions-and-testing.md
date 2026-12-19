# Versions, tests and common errors

## Reading versions

Read [agent-mastra/package.json](../../../../agent-mastra/package.json) and [bun.lock](../../../../agent-mastra/bun.lock), then [examples/mastra-bot/package.json](../../../../examples/mastra-bot/package.json) and its lockfile. Look at the real package entries and the installed exports and types in the owning folder, not only the manifest range, and compare the deployed image when it matters. A lockfile is not proof of what is installed or deployed. Do not update packages inside a skill-only or unrelated change.

## Upgrades

Read the release notes from the current to the target version, the peer dependencies and the AG-UI receiver contract. Compare the current build with the candidate in the managed server, pin the verified set, keep the lockfiles, and run the tests, the build, health, auth, native transport, Stop and retry. Write down a rollback. Do not force the example onto APIs from the managed package family. Features marked experimental need compatibility proof before anyone relies on them. Updates arrive as reviewed dependency PRs, not agent-initiated package bumps.

## Tests

From the repository root:

```sh
bun install --frozen-lockfile
(cd agent-mastra && bun install --frozen-lockfile)
bun test agent-mastra/src/mastra/index.test.ts
```

Run the harness test from the root (its probes use root-relative paths). `agent-mastra/Dockerfile` builds from the repository root. Check the current commands and the CI workflow. This test shows the receiver works as tested, not a live customer journey. Real proof: signed-in Ask MDE → business tool → typed result → native UI → stored receipt → read-back after refresh or restart, with two users, an unauthorized direct call, a concurrent retry, a provider failure, and desktop plus 390px. Use [testing](../../testing/SKILL.md) and [task-verifier](../../task-verifier/SKILL.md).

## Failure diagnosis

Reproduce the first error and name the boundary: package exports or types, provider config, transport, validation or authorization, retrieval, storage, stream, or the business commit. After two or three equivalent failed attempts, change approach. Never bypass auth, rewrite the runtime, add blind retries or invent success.

| Symptom | First check | Decisive evidence |
| --- | --- | --- |
| Missing export or type | The owning lockfile and installed exports | Compile against the real type, not the newest docs |
| Unsupported model | The provider registry and loaded SDK | Startup rejection or an authorized round trip |
| Tool never chosen | The declared tools and granted tools | The actual tool choice plus a permission test |
| Provider rejects a continuation | The signature and tool-index handlers in `agent-mastra/src/mastra/` | A matching call and result sequence in a fixture |
| Health passes, chat fails | The receiver's auth and run guidance | An authenticated run, not just health |
| Viewing response lost | The operation receipt | Exactly one stored lead and showing |
