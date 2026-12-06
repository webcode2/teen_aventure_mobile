#!/usr/bin/env bash
# One-time, repeatable project setup for the Cloud Run functions deploy.
# Creates service accounts, IAM grants and EMPTY secret containers. It never reads or
# writes a secret value: add values afterwards with set-secret.sh.
#
#   GOOGLE_CLOUD_PROJECT=tbaapplication bash deploy/google/provision.sh
set +x
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
source ./gcloud-cli.sh
project="${GOOGLE_CLOUD_PROJECT:?Set GOOGLE_CLOUD_PROJECT}"
runtime_sa="teen-runtime@${project}.iam.gserviceaccount.com"
scheduler_sa="teen-scheduler@${project}.iam.gserviceaccount.com"
build_sa="teen-build@${project}.iam.gserviceaccount.com"

billing="$(gcloud billing projects describe "$project" --format='value(billingEnabled)')"
[[ "$billing" == "True" ]] || { echo "Billing is not enabled on $project." >&2; exit 1; }

echo "==> Enabling APIs"
gcloud services enable --project="$project" \
  cloudfunctions.googleapis.com run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com cloudscheduler.googleapis.com \
  logging.googleapis.com iam.googleapis.com fcm.googleapis.com

ensure_sa() {
  local name="$1" display="$2"
  if ! gcloud iam service-accounts describe "${name}@${project}.iam.gserviceaccount.com" --project="$project" >/dev/null 2>&1; then
    gcloud iam service-accounts create "$name" --project="$project" --display-name="$display"
  fi
}
echo "==> Service accounts (no keys are created)"
ensure_sa teen-runtime "Teen API runtime"
ensure_sa teen-scheduler "Teen lifecycle scheduler"
ensure_sa teen-build "Teen function builds"

grant_project() {
  gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$1" --role="$2" \
    --condition=None --quiet >/dev/null
}
echo "==> Project roles"
# Runtime: send push with its own identity (Application Default Credentials), write logs.
grant_project "$runtime_sa" roles/firebasecloudmessaging.admin
grant_project "$runtime_sa" roles/logging.logWriter
# Build: what Cloud Build needs to turn the source into a function image, nothing more.
grant_project "$build_sa" roles/logging.logWriter
grant_project "$build_sa" roles/artifactregistry.writer
grant_project "$build_sa" roles/storage.objectViewer

echo "==> Secret containers (values are added separately)"
for name in "${RUNTIME_SECRETS[@]}" "${OPERATOR_SECRETS[@]}"; do
  if ! gcloud secrets describe "$name" --project="$project" >/dev/null 2>&1; then
    gcloud secrets create "$name" --project="$project" --replication-policy=automatic --quiet
  fi
done
# Runtime reads only its own secrets, granted one by one (no project-wide accessor role).
for name in "${RUNTIME_SECRETS[@]}"; do
  gcloud secrets add-iam-policy-binding "$name" --project="$project" \
    --member="serviceAccount:$runtime_sa" --role=roles/secretmanager.secretAccessor --quiet >/dev/null
done

cat <<EOF
Provisioned $project.
  RUNTIME_SERVICE_ACCOUNT=$runtime_sa
  SCHEDULER_SERVICE_ACCOUNT=$scheduler_sa
  BUILD_SERVICE_ACCOUNT=$build_sa
Next: add each secret value with
  GOOGLE_CLOUD_PROJECT=$project bash deploy/google/set-secret.sh <name>
for: ${RUNTIME_SECRETS[*]} ${OPERATOR_SECRETS[*]}
EOF
