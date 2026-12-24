// Keeps a copy of the planner so it opens without internet. Fresh files win when online.
const CACHE = 'moonlit-24';
const FILES = ['./', 'index.html', 'style.css', 'worlds.css', 'scene.js', 'life.js', 'nook.js', 'pals.js', 'studio.js', 'worlds.js', 'pages.js', 'daily.js', 'board.js', 'shelves.js', 'watch.js', 'rest.js', 'crafts.js', 'wishes.js', 'asks.js', 'bingo.js', 'deco.js', 'stars.js', 'special.js', 'flip.js', 'book.js', 'views.js', 'grow.js', 'glow.js', 'flow.js', 'tidy.js', 'fill.js', 'keep.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', ...['book', 'coast', 'alpine', 'garden', 'ink', 'dear', 'd-book', 'd-side', 'd-flower', 'd-violet', 'd-cup', ...['pink', 'red', 'purple', 'olive', 'teal', 'green', 'blue', 'mono', 'dear'].map(c => 'lantern-' + c)].map(n => `art/${n}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('moonlit-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
