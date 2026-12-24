// Knowledge Hub — Service Worker (cache-first with network fallback)
const CACHE_NAME = 'knowledge-v4';
const ASSETS = [
  './',
  'index.html',
  'hub.html',
  'story.html',
  'assets/index.css',
  'assets/hub.css',
  'assets/hub.js',
  'assets/story.css',
  'assets/story.js',
  'assets/icon.png',
  'assets/fonts/inter-400.ttf',
  'assets/fonts/inter-500.ttf',
  'assets/fonts/inter-600.ttf',
  'assets/fonts/jetbrains-mono-400.ttf',
  'assets/fonts/jetbrains-mono-500.ttf',
  'assets/fonts/jetbrains-mono-700.ttf',
  'assets/fonts/space-grotesk-400.ttf',
  'assets/fonts/space-grotesk-500.ttf',
  'assets/fonts/space-grotesk-600.ttf',
  'assets/fonts/space-grotesk-700.ttf',
  'data/index.json',
  'data/ml.json',
  'data/ai-eng.json',
  'data/system-design.json',
  'data/stories/index.json',
  'data/stories/system-design.json',
  'manifest.webmanifest'
];

// Pre-cache shell assets on install
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Clean old caches on activate
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

// Cache-first for immutable static assets (fonts/icons); network-first with offline cache fallback for HTML/CSS/JS/JSON
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Immutable assets (fonts & icons): cache-first
  if (url.pathname.match(/\/assets\/(fonts\/|icon\.png$)/)) {
    event.respondWith(
      caches.match(event.request).then(function (cached) {
        return cached || fetch(event.request).then(function (response) {
          if (response.ok) {
            var clone = response.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, clone); });
          }
          return response;
        });
      })
    );
    return;
  }

  // App shell (HTML/CSS/JS) & data JSON: network-first so updates show immediately, falling back to cache offline
  event.respondWith(
    fetch(event.request).then(function (response) {
      if (response.ok) {
        var clone = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, clone); });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request);
    })
  );
});
