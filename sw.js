/* AtoZ Billing — app shell offline cache. Sirf pos.html aur uske icons ko cache karta hai. */
const CACHE = 'atoz-pos-v1';
const SHELL = ['pos.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const sameShell = url.origin === location.origin && /\/(pos\.html|manifest\.webmanifest|icon-[\w-]+\.png)$/.test(url.pathname);
  const fbModule = url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  if (sameShell) { // network-first, offline me cache
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(m => m || caches.match('pos.html'))));
  } else if (fbModule) { // Firebase JS: cache-first
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })));
  }
});
