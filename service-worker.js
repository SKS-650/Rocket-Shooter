/* NEXUS BREACH offline application shell. Bump CACHE_VERSION per release. */
const CACHE_VERSION = 'nexus-breach-v10';
const APP_SHELL = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/content.js', './js/audio.js', './js/effects.js', './js/game.js', './js/ui.js',
  './js/main.js', './assets/icon.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key !== CACHE_VERSION).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)
    .then(response => {
      if (!response || !response.ok || response.type !== 'basic') return response;
      const copy = response.clone();
      caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
      return response;
    })
    .catch(() => event.request.mode === 'navigate'
      ? caches.match('./index.html')
      : Response.error())));
});
