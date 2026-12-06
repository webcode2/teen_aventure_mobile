#!/usr/bin/env bash
# Add a new version of one deploy secret without it touching shell history, command
# arguments, logs or files.
#
#   GOOGLE_CLOUD_PROJECT=tbaapplication bash deploy/google/set-secret.sh teen-database-url
#     -> prompts with hidden input
#   GOOGLE_CLOUD_PROJECT=tbaapplication bash deploy/google/set-secret.sh teen-jwt-secret --generate
#     -> stores 48 random bytes (base64url) that nobody ever sees
#
# Redeploy after changing a runtime secret: functions read ":latest" at deploy time.
set +x
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
source ./gcloud-cli.sh
project="${GOOGLE_CLOUD_PROJECT:?Set GOOGLE_CLOUD_PROJECT}"
name="${1:?Usage: set-secret.sh <secret-name> [--generate]}"
allowed=" ${RUNTIME_SECRETS[*]} ${OPERATOR_SECRETS[*]} "
[[ "$allowed" == *" $name "* ]] || { echo "Unknown secret '$name'. Allowed:$allowed" >&2; exit 1; }

if [[ "${2:-}" == "--generate" ]]; then
  value="$(node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))")"
elif [[ -t 0 ]]; then
  read -r -s -p "Value for $name (hidden): " value; printf '\n'
else
  value="$(cat)"
fi
trap 'unset value' EXIT
[[ -n "$value" ]] || { echo "Empty value; nothing stored." >&2; exit 1; }
if [[ "$name" == teen-jwt-secret && ${#value} -lt 32 ]]; then
  echo "JWT secret must be at least 32 characters; nothing stored." >&2; exit 1
fi
if [[ "$name" == teen-database-url || "$name" == teen-direct-url ]]; then
  [[ "$value" == postgres://* || "$value" == postgresql://* ]] || { echo "Not a PostgreSQL URL; nothing stored." >&2; exit 1; }
  [[ "$value" != *@localhost* && "$value" != *@127.0.0.1* ]] || { echo "Local database URL; nothing stored." >&2; exit 1; }
  [[ "$value" == *sslmode=require* || "$value" == *sslmode=verify-full* ]] || echo "Warning: URL has no sslmode=require; production must use TLS." >&2
fi

printf '%s' "$value" | gcloud secrets versions add "$name" --project="$project" --data-file=- --quiet >/dev/null
echo "Stored a new version of $name (value not shown)."
