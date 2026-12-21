---
name: 1password
description: "Use when a development task requires credential references, authorized QA login, environment mounts, secret availability checks or secret handling. Not for reading or exposing credential values."
---

# 1Password — secret references only

Use the connected 1Password developer-environment tools when they exist, or an authorized CLI reference flow. Never invent vault or item names, read plaintext env files, or show values. Keep `.env` files out of git.

1. Confirm the target (development, test or production), the real variable names and the authorized account. Use approved integrations first.
2. With the local MCP server, sign in through the user-approved connection, list the environments, pick the right one and list variable **names** only. Look for an existing mount before making another. Mount or change only with explicit scope and approval.
3. With the CLI, resolve verified `op://` references at run time with `op run`. Never run a command that prints secret contents, turn on shell tracing, or commit plaintext.
4. For QA use dedicated user fixtures and scoped provider credentials, never personal profiles. Prove a real sign-in or action by redacted status and a read-back, not by showing a secret.
5. If access fails, name the missing variable or approval. Do not bypass prompts, paste secrets into chat or guess credentials. If one leaks, tell the user to rotate it.

Official docs: [developer environments](https://www.1password.dev/environments) and [secret references](https://developer.1password.com/docs/cli/secret-references/).

**Output:** environment, variable names and availability, safe verification status and any blocker; never a secret.
