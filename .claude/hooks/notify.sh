#!/usr/bin/env bash
# Notification / Stop: macOS desktop notification with a sound.
# Usage: notify.sh "<fallback message>" "<sound name>"
msg=$(jq -r '.message // empty' 2>/dev/null)
msg=${msg:-$1}
msg=${msg//\"/\'}
osascript -e "display notification \"$msg\" with title \"Claude Code\" sound name \"${2:-Glass}\"" >/dev/null 2>&1
exit 0
