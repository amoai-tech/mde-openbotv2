#!/usr/bin/env bash
# Keeps the last 100 lines of a test run, so Claude reads failures, not the whole log.
# shortcut: matches only bun/npm/pnpm/vitest/playwright/pytest test commands; widen when needed.
cmd=$(jq -r '.tool_input.command // empty')
case "$cmd" in
  *"| tail"*|"") exit 0 ;;
  *"bun test"*|*"bun run test"*|*"npm test"*|*"npm run test"*|*"pnpm test"*|*vitest*|*playwright\ test*|*pytest*)
    jq -n --arg c "set -o pipefail; ($cmd) 2>&1 | tail -n 100" '{hookSpecificOutput:{hookEventName:"PreToolUse",updatedInput:{command:$c}}}' ;;
esac
exit 0
