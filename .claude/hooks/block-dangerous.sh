#!/usr/bin/env bash
# PreToolUse: block destructive shell commands and edits to secret files.
# Exit 2 = block the tool call; stderr is sent back to Claude as the reason.
input=$(cat)
tool=$(jq -r '.tool_name' <<<"$input")

if [[ "$tool" == "Bash" ]]; then
  cmd=$(jq -r '.tool_input.command // ""' <<<"$input")
  if grep -qE 'rm -[a-zA-Z]*r[a-zA-Z]*f?[[:space:]]+(/|~|\$HOME|\*|\.)([[:space:]]|$)|git push.*[[:space:]](--force|-f)([[:space:]]|$)|git reset --hard|git clean -[a-zA-Z]*f' <<<"$cmd"; then
    echo "Blocked by hook: '$cmd' is destructive. Ask the user to run it themselves if it's really needed." >&2
    exit 2
  fi
else
  path=$(jq -r '.tool_input.file_path // ""' <<<"$input")
  if [[ "$(basename "$path")" =~ ^\.env(\..*)?$ || "$path" =~ \.(pem|key)$ ]]; then
    echo "Blocked by hook: $path holds secrets and is off-limits to Claude." >&2
    exit 2
  fi
fi
exit 0
