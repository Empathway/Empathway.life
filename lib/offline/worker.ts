/**
 * The service worker (DESIGN.md 19.1), as text: app/sw.js/route.ts serves it at
 * /sw.js. It keeps one fixed list of our own pages, with their files, so that
 * Reset and Help work with no network. Nothing else is ever stored: no address
 * the visitor made, nothing they typed, nothing from /api.
 *
 * The rules, tested in tests/unit/offline.test.ts:
 *  - Pages come from the network. A stored copy is used only when the network
 *    cannot be reached, or, if that copy is under a day old, when the server
 *    answers with an error or takes longer than SLOW_MS.
 *  - /help and /offline are fetched again when the copy is over an hour old and
 *    a page is opened, brought back or left open.
 *  - Each build has its own cache. The new worker stores everything before it
 *    takes over, and keeps one older cache for pages still open.
 */
export const OFFLINE_PAGES = [
  '/offline',
  '/help',
  '/reset',
  '/reset/breathe',
  '/reset/ground',
  '/reset/timer',
  '/reset/body-scan',
  '/reset/write',
]

export const CACHE_PREFIX = 'empathway-'
export const STORED_AT = 'x-stored-at'
export const DAY_MS = 24 * 60 * 60 * 1000
export const REFRESH_AFTER_MS = 60 * 60 * 1000
export const SLOW_MS = 4000

export function workerSource(build: string): string {
  return `'use strict';
var CACHE = ${JSON.stringify(CACHE_PREFIX + build)};
var PREFIX = ${JSON.stringify(CACHE_PREFIX)};
var PAGES = ${JSON.stringify(OFFLINE_PAGES)};
var FRESH = ['/offline', '/help'];
var STAMP = ${JSON.stringify(STORED_AT)};
var DAY = ${DAY_MS}, OLD = ${REFRESH_AFTER_MS}, SLOW = ${SLOW_MS};
var OURS = /^\\/(_next\\/static|fonts|logo|icons)\\//;
var IN_PAGE = /\\/(?:_next\\/static|fonts|logo|icons)\\/[^"'()\\s\\\\<>?#&]+\\.(?:js|css|woff2|webp|avif|png|svg|jpg|ico)/g;
var IN_STYLE = /url\\(\\s*['"]?([^'")\\s]+\\.(?:woff2|webp|avif|png|svg|jpg))['"]?\\s*\\)/g;

async function fromServer(path) {
  var response = await fetch(path, { cache: 'no-cache', credentials: 'same-origin', redirect: 'error' });
  if (!response.ok) throw new Error('not stored: ' + response.status);
  return response;
}

async function keepFile(cache, path) {
  if (await cache.match(path, { ignoreVary: true })) return;
  // Build files are named by their content, so an older copy is the same file.
  var response = (path.indexOf('/_next/static/') === 0 && await caches.match(path, { ignoreVary: true })) || await fetch(path);
  if (!response.ok) throw new Error('not stored: ' + path);
  if (/\\.css$/.test(path)) {
    var style = await response.clone().text();
    var inside = Array.from(style.matchAll(IN_STYLE), function (m) { return new URL(m[1], new URL(path, self.location.origin)) })
      .filter(function (url) { return url.origin === self.location.origin && OURS.test(url.pathname) });
    await Promise.all(inside.map(function (url) { return keepFile(cache, url.pathname) }));
  }
  await cache.put(path, response);
}

// The files first, so that a stored page never lacks one.
async function keepPage(cache, path, response) {
  var html = await response.text();
  var files = Array.from(new Set(html.match(IN_PAGE) || []));
  await Promise.all(files.map(function (file) { return keepFile(cache, file) }));
  var headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  headers.set(STAMP, String(Date.now()));
  await cache.put(path, new Response(html, { status: 200, headers: headers }));
}

function age(response) {
  var at = response ? Number(response.headers.get(STAMP)) : 0;
  return at ? Date.now() - at : Infinity;
}

var freshening = null;
function freshen() {
  freshening = freshening || (async function () {
    var cache = await caches.open(CACHE);
    await Promise.all(FRESH.map(async function (path) {
      var stored = await cache.match(path, { ignoreVary: true });
      // Only a finished install has a copy to renew.
      if (stored && age(stored) >= OLD) await keepPage(cache, path, await fromServer(path));
    }));
  })().catch(function () {}).then(function () { freshening = null });
  return freshening;
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    try {
      var cache = await caches.open(CACHE);
      await Promise.all(PAGES.map(async function (path) { await keepPage(cache, path, await fromServer(path)) }));
    } catch (error) {
      // All or nothing: the old worker carries on, and the next visit tries again.
      await caches.delete(CACHE);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var older = (await caches.keys()).filter(function (name) { return name.indexOf(PREFIX) === 0 && name !== CACHE });
    await Promise.all(older.slice(0, -1).map(function (name) { return caches.delete(name) }));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener('message', function (event) {
  if (event.data === 'freshen') event.waitUntil(freshen());
});

function within(promise, ms) {
  return new Promise(function (resolve, reject) {
    var timer = setTimeout(function () { reject(new Error('slow')) }, ms);
    promise.then(function (value) { clearTimeout(timer); resolve(value) }, function (error) { clearTimeout(timer); reject(error) });
  });
}

async function page(event, path) {
  var cache = await caches.open(CACHE);
  var listed = PAGES.indexOf(path) !== -1;
  var stored = listed ? await cache.match(path, { ignoreVary: true }) : undefined;
  var recent = age(stored) < DAY;
  var network = (async function () {
    var response = (await event.preloadResponse) || (await fetch(event.request, { cache: 'no-cache' }));
    // Only our own page replaces the stored one: a sign-in page for a public network does not.
    if (listed && response.status === 200 && response.headers.get('content-security-policy')) {
      var copy = response.clone();
      event.waitUntil(keepPage(cache, path, copy).catch(function () {}));
    }
    return response;
  })();
  event.waitUntil(network.then(function () {}, function () {}));
  try {
    var response = await (recent ? within(network, SLOW) : network);
    if (recent && response.status >= 500) return stored;
    // Not while chatting: opening Talk must be the last request made there.
    if (path.indexOf('/chat') !== 0) event.waitUntil(network.then(freshen));
    return response;
  } catch (error) {
    return stored || (await cache.match(path, { ignoreVary: true })) || (await cache.match('/offline', { ignoreVary: true })) || Response.error();
  }
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.indexOf('/api/') === 0) return;
  if (request.mode === 'navigate') {
    event.respondWith(page(event, url.pathname.replace(/(.)\\/$/, '$1')));
  } else if (OURS.test(url.pathname)) {
    event.respondWith((async function () {
      var cache = await caches.open(CACHE);
      return (await cache.match(request, { ignoreVary: true })) || (await caches.match(request, { ignoreVary: true })) || fetch(request);
    })());
  }
});
`
}
