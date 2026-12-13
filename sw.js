/* CAT Tracker service worker.
   Online: every file is fetched fresh from the network (so your edits show up) and a copy is kept.
   Offline, or if the network takes longer than 3 s: the kept copy is used.
   Firebase's own requests are never touched, because they go to another domain.
   Changed the list of files below? Raise the number in V so phones pick up the new list. */
const V = 'pt-v3';
const CORE = [
  'index.html', 'app.html', 'demo.html', 'style.css', 'manifest.webmanifest',
  'js/data.js', 'js/confetti.js', 'js/confetti-worker.js', 'js/app.js', 'js/vendor/firebase.js',
  'fonts/fonts.css', 'fonts/inter-latin-wght-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-192-maskable.png', 'icons/icon-512-maskable.png',
  'icons/apple-touch-icon.png', 'icons/favicon.ico'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      /* one by one, so a file that does not exist (say demo.html) cannot stop the rest */
      .then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(req) {
  return new Promise(resolve => {
    let done = false;
    const kept = () => caches.match(req, { ignoreSearch: true });
    const timer = setTimeout(() => {
      kept().then(c => { if (c && !done) { done = true; resolve(c); } });
    }, 3000);
    fetch(req).then(res => {
      clearTimeout(timer);
      if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)).catch(() => {}); }
      if (!done) { done = true; resolve(res); }
    }).catch(() => {
      clearTimeout(timer);
      kept().then(c => { if (!done) { done = true; resolve(c || Response.error()); } });
    });
  });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(networkFirst(r));
});
