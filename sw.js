/* AtoZ Billing — app shell offline cache. Ek file na mile to bhi service worker install ho jata hai. */
const CACHE = 'atoz-pos-v2';
const SHELL = ['/pos.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const shell = url.origin === location.origin && /\/(pos\.html|manifest\.webmanifest|icon-[\w-]+\.png)$/.test(url.pathname);
  const fb = url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  if (shell) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('/pos.html'))));
  } else if (fb) {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })));
  }
});
