# Region plan: keep every service near Nigeria and next to each other

Users are in Nigeria. There is no cloud region in West Africa, and the subsea cables from
Lagos land in Portugal, Spain, France and the UK, so Western Europe is the closest place to
host. `africa-south1` (Johannesburg) is usually slower from Lagos because traffic often routes
through Europe. **London** is the chosen home for everything.

The rule that matters most: **the API and the database must be in the same city.** One app
request runs several queries; each cross-ocean query adds roughly 80–100 ms.

## Current state (test phase, December 2026)

| Service | Where now | Target | Change needed |
|---|---|---|---|
| API functions `teen-api`, `teen-lifecycle` (Cloud Run functions) | **London** `europe-west2` | London | None. Set in `deploy/google/target.json` and `deploy.sh`. |
| Lifecycle scheduler (Cloud Scheduler) | **London** `europe-west2` | London | None |
| Function build images (Artifact Registry, created by the deploy) | London | London | None |
| **PostgreSQL (Neon)** | **Virginia** AWS `us-east-1` | **London** AWS `eu-west-2` (Neon) | **Move**: create a new Neon project in AWS London for production. This is the only service out of place. |
| File storage (Cloudflare R2) | Not created yet | Location hint **Western Europe (WEUR)** | Create both buckets with the WEUR hint. Cloudflare serves files from nearby edges (including Lagos). |
| Email (Resend) | Current account (default region) | EU (Ireland) | Optional: when creating the production sending domain, pick the EU region. Email is not latency-sensitive. |
| Push notifications (Firebase Cloud Messaging) | Global | Global | None |
| Secrets (Secret Manager) | Automatic replication | Automatic | None. Optional: user-managed replication in `europe-west2` for strict data residency. |
| DNS / custom domains (Cloudflare) | Global | Global | None |

## Moving to the production database (when the real data starts)

The test data in the Virginia Neon project is not kept: production starts fresh.

1. In Neon, create a new project in **AWS London (`eu-west-2`)**, Postgres 17 or newer.
2. Store its URLs (the pooled URL gets `pgbouncer=true&connection_limit=5`; the direct URL is the
   same host without `-pooler`):
   `GOOGLE_CLOUD_PROJECT=tbaapplication bash deploy/google/set-secret.sh teen-database-url`
   `... set-secret.sh teen-direct-url`
3. Build the schema on the empty database: `node deploy/google/bootstrap-new-db.mjs`
   (run it from Google Cloud Build: this office network blocks outbound PostgreSQL).
4. Redeploy (`deploy/google/deploy.sh`) so the functions read the new `:latest` secrets.
5. Smoke-test, then delete or archive the Virginia Neon project.

If some test data must be carried over after all: `pg_dump` from Virginia and `pg_restore` into
London, both run from Cloud Build, before step 4.
