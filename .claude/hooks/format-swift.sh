#!/usr/bin/env bash
# PostToolUse: auto-format Swift files after Claude edits or writes them.
path=$(jq -r '.tool_input.file_path // ""')
[[ "$path" == *.swift && -f "$path" ]] || exit 0
swift format --in-place "$path" 2>/dev/null || true
exit 0
