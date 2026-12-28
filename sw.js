// Keeps the app working without a signal. Asks the network first so updates show straight away,
// and uses the saved copy when there is no signal or it takes over 3 seconds.
const CACHE = 'meal-plan-v2';
const FILES = ['./', 'index.html', 'app.css', 'data.js', 'weeks.js', 'plan.js', 'plate.js', 'app.js', 'manifest.webmanifest', 'fonts/figtree.woff2', 'fonts/gabarito-700.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('meal-plan-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.then(r => r.ok ? r : hit, () => hit), new Promise(r => setTimeout(r, 3000, hit))]);
  }));
});
