# Pre-deployment checklist (client project `tbaapplication`)

Tick each item as it is done. **You** = needs the project owner (dashboards, keys, decisions).
**Claude** = can be done from this repo once its inputs exist.

Admin dashboard address: **`admin.tba.askadonai.com`**.

## A. Google Cloud

- [x] Signed in as the project owner; billing on (`tbaapplication`)
- [x] Services enabled, `teen-runtime` / `teen-scheduler` / `teen-build` created, no key files
- [x] Region set to London (`europe-west2`) for the API, the worker and the scheduler
- [x] Secrets stored: `teen-jwt-secret`, `teen-database-url`, `teen-direct-url`, `teen-resend-api-key`, `teen-mail-from`
- [x] **You:** store `teen-r2-access-key` and `teen-r2-secret-key` (or ask Claude to copy them from `backend/.env` once the token can write)

## B. Database (Neon)

- [x] Reachable from Google Cloud (this office network blocks PostgreSQL; run DB jobs from Cloud Build)
- [x] Migration `20261208000000_remove_jurisdiction_record_consent` applied; schema matches
- [x] **Claude:** apply `20261209000000_storage_cleanup_queue` (adds the purge file-cleanup queue)
- [x] **Claude:** after the new R2 token: test presigned upload with the signed size, verification and delete against real R2
- [ ] Later, for real production: new Neon project in AWS London — see `docs/ops/region-plan.md`

## C. Cloudflare R2 storage

- [x] Private bucket `tbapplication` exists, refuses anonymous reads
- [x] **You:** recreate the R2 API token with **Object Read & Write** + **Apply to specific buckets only** (current one is read-only: uploads get 403). Do **not** use Admin Read & Write: it can delete buckets and change CORS/public access. Object Read & Write already deletes files, which purge needs.
- [x] **You:** public bucket `tbapublic` with r2.dev public URL; R2 token covers both buckets (secret rolled 2026-12-10)
- [ ] **You:** CORS on `tbapplication` so browser uploads work:
      `[{ "AllowedOrigins": ["https://admin.tba.askadonai.com", "https://<public site>"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["Content-Type"], "MaxAgeSeconds": 3600 }]`
      (include the public site because pastors apply from it)
- [x] **Claude:** rerun the R2 test (upload, read back, presigned upload, private, delete)

## D. Domains

- [x] Admin dashboard: `admin.tba.askadonai.com`
- [x] **You:** confirm the public site / API address `tba.askadonai.com` — pastors' portal, join links, emails
- [x] `askadonai.com` is on Cloudflare nameservers
- [ ] **Claude:** switch every `elastrocloud.com` address to the new domains (~35 files: deploy config, emails, join QR links, Android deep links, legal pages)

## E. Hide the admin login (items 1–4)

- [x] 1. "App Manager login" link removed from the pastor sign-in and church application pages
- [x] 2. Public site returns 404 for admin pages (no redirect revealing the admin address); admin address sends `noindex` and a blocking `robots.txt`
- [x] 3–4. **Decision (2026-12-12): no Cloudflare Access.** The Access code was removed from the API and deploy scripts, and the Zero Trust application was switched off. `admin.tba.askadonai.com` opens the staff login directly: email + password + Cloudflare Turnstile human check, with role checks and login rate limits. Preflight rejects any leftover `CF_ACCESS_*` setting.

## F. Runtime config (`C:/Users/DELL/Developer/tba-deploy/runtime.yaml`)

- [x] **Claude:** fill `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_PUBLIC_BUCKET`, `R2_PUBLIC_BASE_URL`
- [x] **Claude:** fill `ADMIN_PUBLIC_URL`, `DASHBOARD_PUBLIC_URL`, `CORS_ORIGINS`
- [x] `TURNSTILE_SITE_KEY` set; secret in Secret Manager as `teen-turnstile-secret`. No `CF_ACCESS_*` settings (Access removed, see E)
- [x] **Claude:** preflight passes

## G. Code

- [x] Jurisdiction and consent packs removed; consent recorded at signup
- [x] Score read leak fixed
- [x] Private files readable only by admins; purge deletes a user's whole private folder
- [x] Pastors submit credentials; a Super Admin reads them and deletes them with a password-confirmed **Delete document** button
- [x] Upload hardening: 10 upload links per applicant per hour; 10 MB limit signed into the link; every upload verified (exists, size, real JPEG/PNG/WebP/PDF) and deleted if not
- [x] Worker deletes unsubmitted identity uploads after 7 days
- [x] Backend tests, deletion suite, roles suite, admin tests, worker and preflight tests
- [x] **Claude:** commit the latest changes (file access, purge cleanup, hidden admin login)
- [ ] Mobile release: confirm the upload keystore is the one registered for `com.tba.askadonai`

## H. Deploy and verify

- [ ] **Claude:** `prepare.mjs`, then `deploy.sh` (API + worker + scheduler in London)
- [ ] **Claude:** deploy the Cloudflare Worker with `ADMIN_HOSTNAME=admin.tba.askadonai.com`
- [ ] **Claude:** smoke test: health, sign-up with terms, sign-in, a church application upload, admin sign-in with the Turnstile check, admin sign-in refused without it
- [ ] Confirm the API sleeps when idle (min instances 0)
- [ ] Delete the two never-expiring Firebase admin keys once push works from `teen-runtime`
- [ ] Restrict the Firebase API keys to the app package / bundle ID / domains
