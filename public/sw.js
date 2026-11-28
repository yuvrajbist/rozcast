const shellCache = 'rozcast-shell-v1';
const shellFiles = ['/pwa/offline.html', '/pwa/offline.js', '/pwa/offline.css'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellCache);
    await cache.addAll(shellFiles.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('rozcast-shell-') && name !== shellCache)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (shellFiles.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(shellCache);
      return (await cache.match(url.pathname)) ?? fetch(request);
    })());
  } else if (request.mode === 'navigate') {
    // Authenticated HTML, server component data, and media requests stay on the network.
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(shellCache);
      return (await cache.match('/pwa/offline.html')) ?? Response.error();
    }));
  }
});
