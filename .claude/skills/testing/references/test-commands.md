# Test commands and browser proof

Read [package.json](../../../../package.json), [CONTRIBUTING](../../../../CONTRIBUTING.md) and the [CI workflow](../../../../.github/workflows/ci.yml) first; they are the source of truth for commands and versions. The root scripts are:

```sh
bun install --frozen-lockfile
bun test <focused-test-path>
bun run format:check
bun run lint
bun run typecheck
bun run test:ci
```

Use the Bun version in `package.json` (`packageManager`) and the workflow's browser image, not whatever is installed. Read a command's help before using flags. A fresh checkout needs `bun install --frozen-lockfile` before app tests run.

Smoke tests (`bun run test:smoke`, files under `tests/smoke/`) are opt-in. Read the [development guide](../../../../docs/development.md) and the fixture first, and run them only against private, authorized QA.

For browser tests, use the existing fixtures or Playwright with an isolated profile. Keep only redacted evidence. Check desktop and 390px, keyboard access, refresh, loading and error states, the network response and the stored result. Wait for an observable condition, never a sleep. Never skip a required suite silently.
