// Build the schema on a brand-new, EMPTY PostgreSQL database, then mark every existing
// migration as applied (Prisma "baselining"). Use once per new database; afterwards
// `prisma migrate deploy` applies only newer migrations.
//
// Why: some tables were first created with `prisma db push`, so replaying the migration
// history on an empty database fails ("relation TeenQuest does not exist").
//
// Run in a trusted shell with the direct (non-pooled) URL loaded from Secret Manager,
// never typed on the command line:
//   export DIRECT_URL="$(gcloud.cmd secrets versions access latest --secret=teen-direct-url --project=tbaapplication)"
//   node deploy/google/bootstrap-new-db.mjs
//   unset DIRECT_URL
// It refuses a database that already has tables. No URL or credential is printed.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const backend = path.join(root, 'backend');
const schema = path.join(backend, 'prisma/schema.prisma');
const allowLocal = process.argv.includes('--allow-local');
const fail = (message) => { console.error(message); process.exit(1); };

const url = process.env.DIRECT_URL?.trim();
if (!url) fail('Set DIRECT_URL (direct, non-pooled) in this shell first. Nothing was changed.');
let host;
try { host = new URL(url).hostname; } catch { fail('DIRECT_URL is not a valid URL. Nothing was changed.'); }
if (!allowLocal && ['localhost', '127.0.0.1', '::1'].includes(host)) fail('DIRECT_URL points at this machine. Pass --allow-local only for a local rehearsal.');

// Child processes get the URL through the environment only, never argv, and never fall back to backend/.env.
const env = { ...process.env, DATABASE_URL: url, DIRECT_URL: url };
const prismaBin = path.join(backend, 'node_modules/prisma/build/index.js');
const prisma = (args, { withSchema = true } = {}) => spawnSync(process.execPath,
  [prismaBin, ...args, ...(withSchema ? ['--schema', schema] : [])], { cwd: backend, env, encoding: 'utf8' });

const { PrismaClient } = createRequire(path.join(backend, 'package.json'))('@prisma/client');
const client = new PrismaClient({ datasourceUrl: url });
let tables;
try {
  const rows = await client.$queryRaw`SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = current_schema()`;
  tables = rows[0].n;
} catch {
  fail('Could not connect to the database. Check the URL, TLS and network access. Nothing was changed.');
} finally {
  await client.$disconnect();
}
if (tables > 0) fail(`The database already has ${tables} table(s). Use "prisma migrate deploy" for an existing database. Nothing was changed.`);

console.log(`Database on ${host} is empty. Creating the schema...`);
const diff = prisma(['migrate', 'diff', '--from-empty', '--to-schema-datamodel', schema, '--script'], { withSchema: false });
if (diff.status !== 0) fail('Could not generate the schema SQL.');
// Objects the Prisma schema cannot express, and starter rows that only migrations insert.
// (Scoring rules, quest awards and nudge templates come from `prisma db seed`.)
const migration = (name) => readFileSync(path.join(backend, 'prisma/migrations', name, 'migration.sql'), 'utf8');
const sitePages = migration('20261009200000_site_pages');
const pagesStart = sitePages.indexOf('INSERT INTO "SitePage"');
if (pagesStart < 0) fail('Could not find the default site pages in their migration.');
const extras = [
  '-- One dashboard owner (migration 20261022150000_single_super_admin).',
  `CREATE UNIQUE INDEX "User_single_super_admin" ON "User" ((1)) WHERE "platformRole" = 'SUPER_ADMIN';`,
  '-- Default legal pages (migration 20261009200000_site_pages).',
  `${sitePages.slice(pagesStart).trim().replace(/;\s*$/, '')}\nON CONFLICT ("slug") DO NOTHING;`,
].join('\n');
const dir = mkdtempSync(path.join(os.tmpdir(), 'teen-baseline-'));
const sqlFile = path.join(dir, 'baseline.sql');
try {
  writeFileSync(sqlFile, `${diff.stdout}\n${extras}\n`);
  const run = prisma(['db', 'execute', '--file', sqlFile]);
  if (run.status !== 0) fail('Creating the schema failed. The database may be partly created; drop its tables before retrying.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const migrations = readdirSync(path.join(backend, 'prisma/migrations'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
console.log(`Schema created. Marking ${migrations.length} existing migrations as applied...`);
for (const name of migrations) {
  const result = prisma(['migrate', 'resolve', '--applied', name]);
  if (result.status !== 0) fail(`Could not mark ${name} as applied. Re-run after checking the database; finished ones are skipped by Prisma.`);
}
const status = prisma(['migrate', 'status']);
if (status.status !== 0) fail('Prisma still reports pending or failed migrations.');
console.log('Done. The database matches the schema and its migration history is baselined.');
