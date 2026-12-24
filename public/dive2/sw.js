// Dive Prep 2 offline support. Tries the network first so you always get the latest
// version when you have signal; falls back to the saved copy on the boat.
const CACHE = 'dive2-prep-v3';
const CORE = ['/dive2/', '/dive2/fish/', '/dive2/buoyancy/', '/dive2/manifest.json', '/dive2/icons/icon-192.png', '/dive2/icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dive2-prep-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin && url.pathname.startsWith('/dive2/');
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!mine && !fonts) return;
  const saved = () => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('/dive2/') : undefined));
  const net = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
  // Weak signal can hang for ages, so use the saved copy after 4 seconds.
  const slow = new Promise(r => setTimeout(r, 4000)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(saved));
});
