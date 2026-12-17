/* offline: network first, fall back to cache */
const CACHE = 'matesha-v19';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'js/map.js', 'js/content.js', 'js/gen.js', 'js/gen2.js', 'js/variants.js', 'js/topics3.js', 'js/topics4.js', 'js/stories.js', 'js/value.js', 'js/figures.js', 'js/exam.js', 'js/why.js', 'js/why2.js', 'js/core.js', 'js/tidy.js', 'js/ready.js', 'js/i18n.js', 'js/app.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(matesha|math\u0069ka)-/.test(x) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
