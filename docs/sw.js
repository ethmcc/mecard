// Bump the version whenever the static card files change.
const home = self.registration.scope;
const prefix = 'ethan-card:' + home + ':';
const cacheName = prefix + 'cd313d57ed9c5156';
const files = ["index.html","card.css","card.js","qrcode.js","portrait.jpg","apple-touch-icon-120.png","apple-touch-icon-152.png","apple-touch-icon-167.png","apple-touch-icon.png","icon-512.png","icon-192.png","manifest.webmanifest"];
const urls = files.map(file => home + file);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(urls.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'verify') return;
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const entries = await cache.keys();
    event.ports[0].postMessage(urls.every(url => entries.some(entry => entry.url === url)));
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Reuse the same HTML for every contact without storing the query in Cache Storage.
  url.search = '';
  const key = url.href === home ? home + 'index.html' : url.href;
  if (urls.includes(key)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(key)) || fetch(event.request)));
  }
});
