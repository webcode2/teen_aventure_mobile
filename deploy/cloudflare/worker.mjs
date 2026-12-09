const KEY = 'published/site-content.json';
// Matches applicationId in mobile_/android/app/build.gradle.kts.
const ANDROID_PACKAGE = 'com.tba.askadonai';
const PLAY_STORE = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
const JOIN_LINK = /^\/join\/(church|class)\/([A-Za-z0-9]{4,12})\/?$/;

function joinPage(request, kind, code) {
  const store = new URL(PLAY_STORE);
  store.searchParams.set('referrer', `join=${kind}:${code}`);
  // Android browsers that support intent links resolve the package first.
  const openApp = `intent://join/${kind}/${code}#Intent;scheme=tba;package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(store.href)};end`;
  return new Response(request.method === 'HEAD' ? null : `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Join a group · Teen Bible Adventures</title>
<main>
  <h1>Join a group</h1>
  <p>Open Teen Bible Adventures and scan the group QR code again. You can also enter <strong>${code}</strong> in Groups → Join Group.</p>
  <p><a href="${openApp}">Open the app</a></p>
  <p><a href="${store.href.replaceAll('&', '&amp;')}">Get it on Google Play</a></p>
</main></html>`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}

export function publicRoute(path) {
  return path.replace(/^\/api\/v1\//, '/api/').match(/^\/api\/(content\/(web|mobile)|site-pages(?:\/([^/]+))?)$/);
}
export async function servePublic(request, env) {
  const route = publicRoute(new URL(request.url).pathname);
  if (!route) return null;
  try {
    const object = await env.PUBLIC_CONTENT_BUCKET.get(KEY);
    if (!object) throw new Error('Missing publication');
    const snapshot = await object.json();
    if (snapshot.schemaVersion !== 1 || !snapshot.platforms || !Array.isArray(snapshot.pages) || snapshot.pages.some(page => page.published !== true)) throw new Error('Invalid publication');
    let body;
    if (route[2]) body = snapshot.platforms[route[2]];
    else if (route[3]) body = snapshot.pages.find(page => page.slug === decodeURIComponent(route[3]));
    else body = snapshot.pages.map(({ slug, title, createdAt, updatedAt }) => ({ slug, title, createdAt, updatedAt }));
    if (!body) return Response.json({ message: 'Page not found' }, { status: 404 });
    return new Response(request.method === 'HEAD' ? null : JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=0, must-revalidate', ETag: `"${snapshot.revision}"`, 'X-Content-Source': 'r2' } });
  } catch {
    return Response.json({ message: 'Published content is temporarily unavailable.' }, { status: 503 });
  }
}
const ADMIN_PATH = /^\/app\/(?:login|forgot|reset|dashboard)(?:\/|$)/;
const NOINDEX = 'noindex, nofollow, noarchive';

/** Keep the admin hostname out of search results, whatever served the response. */
function withNoIndex(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', NOINDEX);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env) {
    const response = await this.route(request, env);
    const adminHost = env.ADMIN_HOSTNAME && new URL(request.url).hostname === env.ADMIN_HOSTNAME;
    return adminHost ? withNoIndex(response) : response;
  },
  async route(request, env) {
    const url = new URL(request.url);
    // Keep old cached frontend builds working after the mascot asset rename.
    if (url.pathname === '/zack.png') return Response.redirect(new URL('/zach.png', url), 301);
    if (request.method === 'GET' || request.method === 'HEAD') {
      const join = url.pathname.match(JOIN_LINK);
      if (join) return joinPage(request, join[1], join[2].toUpperCase());
      if (url.pathname === '/.well-known/assetlinks.json') {
        const fingerprint = env.ANDROID_APP_LINK_SHA256;
        if (!fingerprint) return new Response(null, { status: 404 });
        const response = Response.json([{
          relation: ['delegate_permission/common.handle_all_urls'],
          target: { namespace: 'android_app', package_name: ANDROID_PACKAGE, sha256_cert_fingerprints: [fingerprint] },
        }]);
        return request.method === 'HEAD' ? new Response(null, { headers: response.headers }) : response;
      }
    }
    if (env.ADMIN_HOSTNAME) {
      const adminHost = url.hostname === env.ADMIN_HOSTNAME;
      if (adminHost && url.pathname === '/robots.txt') {
        return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
      }
      if (adminHost && url.pathname === '/') return Response.redirect(new URL('/app/dashboard', url), 302);
      // Never point the public at the admin hostname: admin pages simply do not exist here.
      if (!adminHost && ADMIN_PATH.test(url.pathname)) {
        return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': NOINDEX } });
      }
    }
    if (request.method === 'GET' || request.method === 'HEAD') {
      const response = await servePublic(request, env);
      if (response) return response;
    }
    if (url.pathname.startsWith('/api/')) {
      const upstream = new URL(env.API_ORIGIN);
      if (upstream.protocol !== 'https:') return new Response('Invalid upstream', { status: 503 });
      upstream.pathname = url.pathname;
      upstream.search = url.search;
      const response = await fetch(new Request(upstream, request), { redirect: 'manual' });
      const headers = new Headers(response.headers);
      headers.set('Cache-Control', 'private, no-store');
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    return env.ASSETS.fetch(request);
  },
};
