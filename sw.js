// Fresh files when online, saved copies when offline or the connection is slow.
const PREFIX = 'phonics-search-';
const CACHE = PREFIX + 'v1';
const FILES = ['./', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/generator.js', 'js/words.js',
  'fonts/andika-latin-400-normal.woff2', 'fonts/andika-latin-700-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Other apps on the same github.io address share this storage, so only tidy our own.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fresh = fetch(e.request).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    fresh.catch(() => {});
    const stored = await cache.match(e.request, { ignoreSearch: true });
    if (!stored) return fresh;
    const slow = new Promise(resolve => setTimeout(resolve, 2500, stored.clone()));
    return Promise.race([fresh.catch(() => stored), slow]);
  })());
});
