// Offline support. Pages come from the network first, so you always get the latest version when
// there's signal. The saved copy is used when the network fails or is too slow.
// Trip data isn't handled here: Firestore keeps its own copy on the phone. Backoffice data is never saved.
const CACHE = 'trip-app-v1';
const SDK = 'https://www.gstatic.com/firebasejs/11.0.2'; // keep in step with SDK in index.html
const CORE = ['/', '/__/firebase/init.json', `${SDK}/firebase-app.js`, `${SDK}/firebase-firestore.js`, `${SDK}/firebase-auth.js`];
const EXTRA = ['/places.json', '/manifest.json', '/icons/icon-192.png', '/icons/apple-touch-icon.png', '/dive/', '/dive2/', '/dive2/fish/', '/dive2/buoyancy/', '/routines/', '/routines/calisthenics/',
  'https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Karla:wght@400;500;700&display=swap'];
const SLOW = 4000;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(CORE);
  await Promise.allSettled(EXTRA.map(u => c.add(u)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('trip-app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const find = (req, opts) => caches.match(req, { ignoreVary: true, ...opts });
async function save(req, res) { if (res.ok) { const copy = res.clone(); await (await caches.open(CACHE)).put(req, copy); } }

async function networkFirst(e) {
  const req = e.request;
  const net = fetch(req).then(res => { const done = save(req.mode === 'navigate' ? new URL(req.url).pathname : req, res.clone()); e.waitUntil(done.catch(() => {})); return res; });
  const saved = () => find(req, { ignoreSearch: true });
  try {
    const slow = new Promise(r => setTimeout(r, SLOW));
    const first = await Promise.race([net, slow]);
    if (first) return first;
    net.catch(() => {});
    return (await saved()) || await net;
  } catch (err) {
    const hit = await saved();
    if (hit) return hit;
    throw err;
  }
}
async function cacheFirst(e) {
  const hit = await find(e.request);
  if (hit) return hit;
  const res = await fetch(e.request);
  e.waitUntil(save(e.request, res.clone()).catch(() => {}));
  return res;
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) e.respondWith(networkFirst(e));
  else if (url.href.startsWith(SDK) || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(cacheFirst(e));
});
