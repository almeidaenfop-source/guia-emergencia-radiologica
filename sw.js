/* Instrutor Almeida — Radioacidentado
   Versão 20261221-audio2: nunca servir index.html velho do cache.
   HTML e demais arquivos: rede primeiro (cache só como reserva offline).
   Áudio (audio/*.mp3) e pedidos com Range: direto da rede, sem interceptar,
   para o player nativo tocar e avançar sem travar. */
var CACHE = 'radio-20261221-audio2';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* Áudio e Range: não interceptar (o navegador cuida do streaming). */
  if (req.headers.has('range') || /\.mp3$/i.test(url.pathname)) return;

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match('index.html');
      });
    })
  );
});
