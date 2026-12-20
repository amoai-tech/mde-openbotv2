#!/usr/bin/env bash
# Keeps the last 100 lines of a test run, so Claude reads failures, not the whole log.
# shortcut: matches only bun/npm/pnpm/vitest/playwright/pytest test commands; widen when needed.
# A missing jq must not block every Bash call (settings.json uses onFailure: block).
command -v jq >/dev/null 2>&1 || exit 0
cmd=$(jq -r '.tool_input.command // empty')
case "$cmd" in
  *"| tail"*|"") exit 0 ;;
  *"bun test"*|*"bun run test"*|*"npm test"*|*"npm run test"*|*"pnpm test"*|*vitest*|*playwright\ test*|*pytest*)
    # @sh quotes the original command as one bash argument, so ; $() backticks and quotes stay data.
    jq -n --arg c "$cmd" '{hookSpecificOutput:{hookEventName:"PreToolUse",updatedInput:{command:("set -o pipefail; bash -c " + ($c|@sh) + " 2>&1 | tail -n 100")}}}' ;;
esac
exit 0
