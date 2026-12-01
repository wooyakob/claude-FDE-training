#!/usr/bin/env bash
# UserPromptSubmit: block prompts that contain something that looks like a secret.
# Exit 2 = block the prompt; stderr is shown to the user.
prompt=$(jq -r '.prompt // ""')
if printf '%s' "$prompt" | grep -qE 'sk-ant-[A-Za-z0-9_-]{10,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----'; then
  echo "Blocked: your prompt looks like it contains an API key or private key. Remove it and use an env var instead." >&2
  exit 2
fi
exit 0
