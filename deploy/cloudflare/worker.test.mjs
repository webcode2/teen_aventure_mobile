import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicRoute, servePublic } from './worker.mjs';
const snapshot = { schemaVersion: 1, revision: 'one', platforms: { web: { title: 'Hello' }, mobile: {} }, pages: [{ slug: 'privacy', title: 'Privacy', html: '<p>Public</p>', published: true }] };
function env(value = snapshot) { return { PUBLIC_CONTENT_BUCKET: { get: async key => { assert.equal(key, 'published/site-content.json'); return value ? { json: async () => value } : null; } } }; }
test('only exact public content paths use snapshots', () => {
  for (const path of ['/api/content/web', '/api/v1/content/mobile', '/api/site-pages/privacy']) assert.ok(publicRoute(path));
  for (const path of ['/api/admin/content/web', '/api/auth/dashboard-session', '/api/site-pages/privacy/edit', '/api/content/files/a']) assert.equal(publicRoute(path), null);
});
test('serves both aliases and published page without an API binding', async () => {
  for (const prefix of ['/api', '/api/v1']) {
    const response = await servePublic(new Request(`https://example.com${prefix}/content/web`), env());
    assert.equal(response.status, 200); assert.deepEqual(await response.json(), { title: 'Hello' });
  }
  assert.equal((await servePublic(new Request('https://example.com/api/site-pages/missing'), env())).status, 404);
});
test('fails closed for missing and draft-contaminated snapshots', async () => {
  const request = new Request('https://example.com/api/site-pages');
  assert.equal((await servePublic(request, env(null))).status, 503);
  assert.equal((await servePublic(request, env({ ...snapshot, pages: [{ published: false }] }))).status, 503);
});

test('private API proxy preserves cookies and never caches responses', async () => {
  const { default: worker } = await import('./worker.mjs');
  const original = globalThis.fetch;
  globalThis.fetch = async (request, options) => {
    assert.equal(new URL(request.url).origin, 'https://api.example.com');
    assert.equal(request.headers.get('cookie'), '__Host-session=opaque');
    assert.equal(options.redirect, 'manual');
    return new Response('{}', { headers: { 'Set-Cookie': '__Host-session=new; Secure; HttpOnly; Path=/; SameSite=Strict' } });
  };
  try {
    const response = await worker.fetch(new Request('https://site.example.com/api/auth/dashboard-session', { headers: { cookie: '__Host-session=opaque' } }), { API_ORIGIN: 'https://api.example.com' });
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.match(response.headers.get('set-cookie'), /Secure; HttpOnly/);
  } finally { globalThis.fetch = original; }
});

test('public CMS reads never contact the API, including when R2 is unavailable', async () => {
  const { default: worker } = await import('./worker.mjs');
  const original = globalThis.fetch;
  let upstreamCalls = 0;
  globalThis.fetch = async () => { upstreamCalls++; throw new Error('API must not be contacted'); };
  try {
    for (const prefix of ['/api', '/api/v1']) {
      for (const path of ['/content/web', '/content/mobile', '/site-pages', '/site-pages/privacy']) {
        const response = await worker.fetch(new Request(`https://example.com${prefix}${path}`), { ...env(), API_ORIGIN: 'https://unreachable.invalid' });
        assert.equal(response.status, 200);
      }
    }
    const unavailable = await worker.fetch(new Request('https://example.com/api/content/web'), { ...env(null), API_ORIGIN: 'https://unreachable.invalid' });
    assert.equal(unavailable.status, 503);
    assert.equal(upstreamCalls, 0);
  } finally { globalThis.fetch = original; }
});

test('admin pages do not exist on the public and workers.dev hostnames', async () => {
  const { default: worker } = await import('./worker.mjs');
  const bindings = { ADMIN_HOSTNAME: 'admin.tba.elastrocloud.com', ASSETS: { fetch: async () => new Response('frontend') } };
  for (const hostname of ['tba.elastrocloud.com', 'teen-adventures-web.saviorisrael.workers.dev']) {
    for (const path of ['/app/login', '/app/forgot', '/app/reset?token=non-secret-test', '/app/dashboard', '/app/dashboard/content-web']) {
      const response = await worker.fetch(new Request(`https://${hostname}${path}`), bindings);
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('location'), null);
      assert.ok(!(await response.text()).includes('admin.'), 'must not reveal the admin hostname');
    }
    const home = await worker.fetch(new Request(`https://${hostname}/`), bindings);
    assert.equal(home.status, 200);
    assert.equal(home.headers.get('x-robots-tag'), null);
    assert.equal((await worker.fetch(new Request(`https://${hostname}/ministry`), bindings)).status, 200);
  }
});

test('the admin hostname is kept out of search engines', async () => {
  const { default: worker } = await import('./worker.mjs');
  const bindings = { ADMIN_HOSTNAME: 'admin.tba.elastrocloud.com', ASSETS: { fetch: async () => new Response('frontend') } };
  const root = await worker.fetch(new Request('https://admin.tba.elastrocloud.com/'), bindings);
  assert.equal(root.status, 302);
  assert.equal(root.headers.get('location'), 'https://admin.tba.elastrocloud.com/app/dashboard');
  assert.equal(root.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  const login = await worker.fetch(new Request('https://admin.tba.elastrocloud.com/app/login'), bindings);
  assert.equal(login.status, 200);
  assert.equal(login.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  const robots = await worker.fetch(new Request('https://admin.tba.elastrocloud.com/robots.txt'), bindings);
  assert.equal(await robots.text(), 'User-agent: *\nDisallow: /\n');
});

test('join fallback opens the Android package and offers Google Play', async () => {
  const { default: worker } = await import('./worker.mjs');
  const response = await worker.fetch(new Request('https://tba.example.com/join/church/m10ghy'), {});
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.match(body, /intent:\/\/join\/church\/M10GHY#Intent;scheme=tba;package=com.tba.askadonai;/);
  const location = new URL(decodeURIComponent(body.match(/S\.browser_fallback_url=([^;]+);/)[1]));
  assert.equal(location.origin + location.pathname, 'https://play.google.com/store/apps/details');
  assert.equal(location.searchParams.get('id'), 'com.tba.askadonai');
  assert.equal(location.searchParams.get('referrer'), 'join=church:M10GHY');
  let served = false;
  await worker.fetch(new Request('https://tba.example.com/join/church/<script>'), { ASSETS: { fetch: async () => { served = true; return new Response('spa'); } } });
  assert.ok(served, 'malformed join links fall through to the site');
});

test('Android link verification uses the configured certificate', async () => {
  const { default: worker } = await import('./worker.mjs');
  const request = new Request('https://tba.example.com/.well-known/assetlinks.json');
  const fingerprint = Array(32).fill('AB').join(':');
  const response = await worker.fetch(request, { ANDROID_APP_LINK_SHA256: fingerprint });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json())[0].target, {
    namespace: 'android_app',
    package_name: 'com.tba.askadonai',
    sha256_cert_fingerprints: [fingerprint],
  });
  assert.equal((await worker.fetch(request, {})).status, 404);
});
