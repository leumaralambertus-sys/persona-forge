// Menyimpan kerangka aplikasi saja. Selalu mencoba versi terbaru dari internet lebih dulu.
// Data pribadi (permintaan ke server Apps Script) tidak pernah disimpan di sini.
const CACHE = 'pf-v3';
const BERKAS = ['./','index.html','materi.js','materi2.js','isi.js','fitur.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pf-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(h => { if (h.ok) { const s = h.clone(); caches.open(CACHE).then(c => c.put(r, s)); } return h; })
    .catch(() => caches.match(r, { ignoreSearch: true })));
});
