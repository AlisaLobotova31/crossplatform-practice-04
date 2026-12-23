const CACHE_NAME = 'pwa-note-v5';
const ASSETS = ['./', './manifest.json', './icon.png',
  './icon-512.png', './style.css', './app.js', './function.wasm',
  './desktop.png', './mobile.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(ASSETS))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('pwa-note-') && k !== CACHE_NAME)
      .map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const home = new URL('./', self.location);
  const key = url.href === new URL('index.html', home).href
    ? home.href : event.request;
  event.respondWith(caches.open(CACHE_NAME)
    .then(cache => cache.match(key))
    .then(hit => hit || fetch(event.request)));
});
