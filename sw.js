// Praca offline: najpierw sieć, a bez internetu kopia z pamięci.
// Podbij CACHE przy każdej zmianie plików.
var CACHE = 'bezusterek-v15';
var FILES = ['./', 'index.html', 'app.html', 'manifest.webmanifest', 'kask-32.png', 'kask-180.png', 'kask-192.png', 'kask-512.png', 'qr-bezusterek.svg', 'ekran-odbior.jpg', 'ekran-usterki.jpg', 'ekran-plan.jpg', 'ekran-cegla.jpg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('app.html'); });
    })
  );
});
