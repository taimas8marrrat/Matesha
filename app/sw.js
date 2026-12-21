/* offline: network first, fall back to cache (also when the network is slower than TIMEOUT) */
const CACHE = 'matesha-v51';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'js/map.js', 'js/content.js', 'js/gen.js', 'js/gen2.js', 'js/variants.js', 'js/drill.js', 'js/traps.js', 'js/topics3.js', 'js/topics4.js', 'js/topics5.js', 'js/stories.js', 'js/value.js', 'js/figures.js', 'js/exam.js', 'js/why.js', 'js/why2.js', 'js/core.js', 'js/tidy.js', 'js/ready.js', 'js/i18n.js', 'js/sketch.js', 'js/lessons.js', 'js/lessons2.js', 'js/lessons3.js', 'fonts/pangolin.woff2', 'js/intro.js', 'js/app.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(matesha|math\u0069ka)-/.test(x) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* a slow network must not freeze the app: after 4 s answer from the cache if it has the file, and keep the download going to refresh the cache */
const TIMEOUT = 4000;
const fromCache = req => caches.match(req, { ignoreSearch: true });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; });
  const slow = new Promise(ok => setTimeout(ok, TIMEOUT)).then(() => fromCache(e.request)).then(r => r || net);
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, slow]).catch(() => fromCache(e.request).then(r => r || caches.match('index.html'))));
});
