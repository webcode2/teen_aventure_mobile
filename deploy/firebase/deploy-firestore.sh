#!/usr/bin/env bash
# Sets up Cloud Firestore for the API and deploys what this folder defines. Repeatable: it creates
# only what is missing and never deletes an index, a field setting or data.
#
#   1. Enables the Firestore and Security Rules APIs.
#   2. Creates the (default) database in native mode at target.json's firestoreLocation (London),
#      or checks that the existing one is native mode in that location.
#   3. Creates the composite indexes in firestore.indexes.json that are missing (builds run async).
#   4. Applies the field settings: index exemptions and TTL policies.
#   5. Publishes firestore.rules (deny-all for apps; the API uses the Admin SDK).
#
#   GOOGLE_CLOUD_PROJECT=tbaapplication bash deploy/firebase/deploy-firestore.sh
#
# This does not switch the API to Firestore: that is DATABASE=firestore in the runtime YAML.
set +x
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
source deploy/google/gcloud-cli.sh
project="${GOOGLE_CLOUD_PROJECT:?Set GOOGLE_CLOUD_PROJECT}"
location="$(node -p "require('./deploy/google/target.json').firestoreLocation || ''")"
[[ -n "$location" ]] || { echo 'deploy/google/target.json needs firestoreLocation.' >&2; exit 1; }

billing="$(gcloud billing projects describe "$project" --format='value(billingEnabled)')"
[[ "$billing" == "True" ]] || { echo "Billing is not enabled on $project." >&2; exit 1; }

echo "==> APIs"
gcloud services enable firestore.googleapis.com firebaserules.googleapis.com --project="$project"

echo "==> Database (default) in $location"
current="$(gcloud firestore databases list --project="$project" --format=json)"
state="$(node -e '
  const list = JSON.parse(process.argv[1] || "[]");
  const db = list.find(item => item.name.endsWith("/databases/(default)"));
  if (!db) console.log("missing");
  else if (db.type !== "FIRESTORE_NATIVE") console.log(`wrong-type ${db.type}`);
  else if (db.locationId !== process.argv[2]) console.log(`wrong-location ${db.locationId}`);
  else console.log("ok");
' "$current" "$location")"
case "$state" in
  missing) gcloud firestore databases create --database='(default)' --location="$location" --type=firestore-native --project="$project" ;;
  ok) echo "Already there." ;;
  *) echo "The (default) database exists but does not match ($state). Fix it by hand; nothing was changed." >&2; exit 1 ;;
esac

echo "==> Composite indexes"
existing="$(gcloud firestore indexes composite list --project="$project" --format=json)"
# One line per missing index: the gcloud arguments, space-separated (no value holds a space).
missing="$(node -e '
  const wanted = require("./deploy/firebase/firestore.indexes.json").indexes;
  const have = JSON.parse(process.argv[1] || "[]");
  const key = (group, scope, fields) => JSON.stringify([group, scope, fields.filter(f => f.fieldPath !== "__name__").map(f => [f.fieldPath, f.order || "", f.arrayConfig || ""])]);
  const present = new Set(have.map(index => key(index.name.split("/collectionGroups/")[1].split("/")[0], index.queryScope, index.fields)));
  for (const index of wanted) {
    if (present.has(key(index.collectionGroup, index.queryScope, index.fields))) continue;
    const fields = index.fields.map(f => `--field-config=field-path=${f.fieldPath},${f.arrayConfig ? "array-config=" + f.arrayConfig.toLowerCase() : "order=" + f.order.toLowerCase()}`);
    console.log([`--collection-group=${index.collectionGroup}`, `--query-scope=${index.queryScope.toLowerCase().replace("_", "-")}`, ...fields].join(" "));
  }
' "$existing")"
created=0
while IFS= read -r line; do
  [[ -n "$line" ]] || continue
  read -ra args <<<"$line"
  gcloud firestore indexes composite create "${args[@]}" --project="$project" --async --quiet
  created=$((created + 1))
done <<<"$missing"
echo "Started $created index build(s)."

echo "==> Field settings (index exemptions, TTL)"
overrides="$(node -e '
  for (const o of require("./deploy/firebase/firestore.indexes.json").fieldOverrides ?? []) {
    if (Array.isArray(o.indexes) && o.indexes.length === 0) console.log(`exempt ${o.collectionGroup} ${o.fieldPath}`);
    if (o.ttl) console.log(`ttl ${o.collectionGroup} ${o.fieldPath}`);
  }
')"
failed=0
while read -r kind group field; do
  [[ -n "$kind" ]] || continue
  if [[ "$kind" == exempt ]]; then
    gcloud firestore indexes fields update "$field" --collection-group="$group" --disable-indexes --project="$project" --async --quiet || { echo "  ! could not exempt $group.$field" >&2; failed=$((failed + 1)); }
  else
    gcloud firestore fields ttls update "$field" --collection-group="$group" --enable-ttl --project="$project" --async --quiet || { echo "  ! could not set TTL on $group.$field" >&2; failed=$((failed + 1)); }
  fi
done <<<"$overrides"

echo "==> Security rules"
token="$(gcloud auth print-access-token)"
api="https://firebaserules.googleapis.com/v1/projects/$project"
body="$(node -e 'console.log(JSON.stringify({ source: { files: [{ name: "firestore.rules", content: require("fs").readFileSync("deploy/firebase/firestore.rules", "utf8") }] } }))')"
ruleset="$(curl -sS --fail-with-body -X POST "$api/rulesets" -H "Authorization: Bearer $token" -H "x-goog-user-project: $project" -H 'Content-Type: application/json' --data-binary "$body" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).name))')"
release="projects/$project/releases/cloud.firestore"
if curl -sS -o /dev/null -w '%{http_code}' "$api/releases/cloud.firestore" -H "Authorization: Bearer $token" -H "x-goog-user-project: $project" | grep -q '^200$'; then
  curl -sS --fail-with-body -o /dev/null -X PATCH "$api/releases/cloud.firestore" -H "Authorization: Bearer $token" -H "x-goog-user-project: $project" -H 'Content-Type: application/json' \
    --data-binary "{\"release\":{\"name\":\"$release\",\"rulesetName\":\"$ruleset\"}}"
else
  curl -sS --fail-with-body -o /dev/null -X POST "$api/releases" -H "Authorization: Bearer $token" -H "x-goog-user-project: $project" -H 'Content-Type: application/json' \
    --data-binary "{\"name\":\"$release\",\"rulesetName\":\"$ruleset\"}"
fi
echo "Rules published ($ruleset)."

if (( failed )); then echo "$failed field setting(s) failed; see above." >&2; exit 1; fi
echo "Done. Index builds continue in the background: gcloud firestore indexes composite list --project=$project"
