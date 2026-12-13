import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRuntime } from './preflight.mjs';
const valid = { TURNSTILE_SITE_KEY:'0x4AAAAAAATestSiteKey00',NODE_ENV:'production',DATABASE:'postgres',PRIVATE_UPLOAD_DRIVER:'r2',ALLOW_PUZZLE_STAGING_HEADER:'false',FIREBASE_PROJECT_ID:'tbaapplication',R2_ACCOUNT_ID:'configured-account',R2_BUCKET:'private-bucket',R2_PUBLIC_BUCKET:'public-bucket',R2_PUBLIC_BASE_URL:'https://media.example.com',ADMIN_PUBLIC_URL:'https://app.example.com',CORS_ORIGINS:'https://app.example.com,https://admin.example.com' };
test('accepts explicit PostgreSQL with private R2 and HTTPS origins',() => assert.deepEqual(validateRuntime(valid),[]));
test('rejects leftover Cloudflare Access settings now that Access is gone',() => {
  for (const extra of [{ CF_ACCESS_TEAM_DOMAIN:'tba-admin.cloudflareaccess.com' },{ CF_ACCESS_AUD:'a'.repeat(64) },{ CF_ACCESS_DISABLED:'true' }]) {
    const errors = validateRuntime({ ...valid,...extra });
    assert.equal(errors.length,1);
    assert.ok(errors[0].includes('no longer used'));
  }
});
test('requires the Turnstile site key for the staff human check',() => {
  const { TURNSTILE_SITE_KEY, ...withoutKey } = valid;
  assert.ok(validateRuntime(withoutKey).some(error => error.includes('TURNSTILE_SITE_KEY')));
  assert.ok(validateRuntime({ ...valid,TURNSTILE_SITE_KEY:'YOUR-TURNSTILE-SITE-KEY' }).some(error => error.includes('TURNSTILE_SITE_KEY')));
});
test('blocks accidental Firestore selection, open origins and staging headers',() => {
  const errors = validateRuntime({ ...valid,DATABASE:'firestore',CORS_ORIGINS:'*',ALLOW_PUZZLE_STAGING_HEADER:true });
  assert.equal(errors.length,3);
});
test('rejects secret values without including them in diagnostics',() => {
  const errors = validateRuntime({ ...valid,DATABASE_URL:'must-never-appear',JWT_SECRET:'must-never-appear' });
  assert.equal(errors.length,2);assert.ok(!errors.join('').includes('must-never-appear'));
});
test('rejects key files and credential-looking values under innocent names, without echoing them',() => {
  const errors = validateRuntime({ ...valid,GOOGLE_APPLICATION_CREDENTIALS:'/keys/sa.json',NOTES:'postgresql://u:hunter2@db.example.com/x',ADMIN_TOKEN:'x' });
  assert.equal(errors.length,3);assert.ok(!errors.join('').includes('hunter2'));
});
test('rejects local endpoints, placeholders and local private storage',() => {
  const errors = validateRuntime({ ...valid,ADMIN_PUBLIC_URL:'http://localhost:5173',R2_ACCOUNT_ID:'YOUR-R2-ACCOUNT',PRIVATE_UPLOAD_DRIVER:'local' });
  assert.equal(errors.length,3);
});

test('rejects exposing the private identity bucket as the public asset bucket',() => assert.ok(validateRuntime({ ...valid,R2_PUBLIC_BUCKET:valid.R2_BUCKET }).some(error => error.includes('different buckets'))));

test('rejects using the authenticated R2 S3 endpoint as the public asset origin', () => assert.ok(validateRuntime({ ...valid,R2_PUBLIC_BASE_URL:'https://account.r2.cloudflarestorage.com' }).some(error => error.includes('authenticated R2 S3 endpoint'))));
