# Sourced by the deploy scripts. Picks the gcloud entry point for this shell.
# On Windows (Git Bash) the plain `gcloud` script needs Python on PATH, so use gcloud.cmd.
if [[ -z "${GCLOUD:-}" ]]; then
  if command -v gcloud.cmd >/dev/null 2>&1; then
    # cmd.exe misparses a batch path with spaces ("Cloud SDK") when an argument also has spaces,
    # so call it through its short 8.3 path.
    GCLOUD="$(cygpath -d "$(command -v gcloud.cmd)" 2>/dev/null || echo gcloud.cmd)"
  elif command -v gcloud >/dev/null 2>&1; then GCLOUD=gcloud
  else echo "Install the Google Cloud CLI and sign in first." >&2; exit 1
  fi
fi
gcloud() { "$GCLOUD" "$@"; }

# Secrets the functions read at runtime. Names only; values live in Secret Manager.
RUNTIME_SECRETS=(teen-database-url teen-jwt-secret teen-r2-access-key teen-r2-secret-key teen-resend-api-key teen-mail-from teen-turnstile-secret)
# Operator-only secrets. Never mounted into a function.
OPERATOR_SECRETS=(teen-direct-url)
