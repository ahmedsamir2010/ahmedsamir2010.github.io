/* Service worker — الموقع يشتغل من غير نت بعد أول زيارة */
var VERSION = 'v2.8.1';
var CACHE = 'ahmed-site-' + VERSION;

var CORE = [
  './',
  './index.html',
  './blog/',
  './blog/index.html',
  './en/',
  './en/index.html',
  './en/blog/',
  './en/blog/index.html',
  './tools.html',
  './en/tools.html',
  './offline.html',
  './assets/css/style.css',
  './assets/js/main.js',
  './assets/data/courses.js',
  './assets/data/tools.js',
  './assets/data/videos.js',
  './assets/fonts/alexandria-arabic.woff2',
  './assets/fonts/plex-400-arabic.woff2',
  './assets/fonts/plex-600-arabic.woff2',
  './assets/fonts/alexandria-latin.woff2',
  './assets/fonts/plex-400-latin.woff2',
  './assets/img/ahmed-portrait-320.webp',
  './assets/img/ahmed-portrait-320.jpg',
  './assets/img/icon-192.png',
  './assets/img/favicon.svg',
  './manifest.webmanifest'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // سيب أي حاجة خارجية زي ما هي

  // الصفحات: من النت الأول (عشان أي مقال جديد يظهر فورًا)، ولو مفيش نت من الكاش
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./offline.html') || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // الملفات الثابتة: من الكاش الأول وبعدين حدّثها في الخلفية
  event.respondWith(
    caches.match(req).then(function (hit) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
