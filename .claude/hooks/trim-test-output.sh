#!/usr/bin/env bash
# Keeps the last 100 lines on success; preserves all failure diagnostics.
# A missing jq must not block every Bash call (settings.json uses onFailure: block).
command -v jq >/dev/null 2>&1 || exit 0
input=$(cat)
cmd=$(jq -er '.tool_input.command | strings' <<<"$input") || { echo 'Cannot parse Bash hook input' >&2; exit 2; }
# Trim only a plain test-runner invocation: it must start with the runner and contain no shell
# operators, so "git commit -m 'bun test'", "cat pytest.ini" and compound commands are left alone.
# shortcut: misses "cd x && bun test" and env-prefixed runs; add them if they come up.
runner='^[[:space:]]*((bun|npm|pnpm|yarn)([[:space:]]+run)?[[:space:]]+test|bunx[[:space:]]+vitest|vitest|pytest|playwright[[:space:]]+test|bunx[[:space:]]+playwright[[:space:]]+test)([[:space:]]|$)'
[[ "$cmd" =~ $runner ]] || exit 0
shell_ops='[;&|<>`$()]'
[[ "$cmd" =~ $shell_ops || "$cmd" == *$'\n'* || "$cmd" == *$'\r'* ]] && exit 0
# @sh quotes the command as one bash argument, so quotes and a trailing # comment stay inside it.
prefix=$(cat <<'EOF'
log=$(mktemp) || exit 1; trap 'rm -f -- "$log"' EXIT; bash -c
EOF
)
suffix=$(cat <<'EOF'
 >"$log" 2>&1; status=$?; if [ "$status" -eq 0 ]; then tail -n 100 "$log"; else cat "$log"; fi; exit "$status"
EOF
)
jq --arg c "$cmd" --arg prefix "$prefix" --arg suffix "$suffix" '{hookSpecificOutput:{hookEventName:"PreToolUse",updatedInput:(.tool_input + {command:($prefix + " " + ($c|@sh) + $suffix)})}}' <<<"$input" || { echo 'Cannot generate Bash hook output' >&2; exit 2; }
