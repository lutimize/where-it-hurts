// App-shell cache so the board keeps working with no connection (clinic basements, camps,
// rural posts). Same-origin files only; nothing is sent anywhere.
const CACHE = 'wih-v1';
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'lib/i18n.js',
  'lib/model.js',
  'lib/body.js',
  'lib/icons.js',
  'manifest.webmanifest',
  'icon.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
