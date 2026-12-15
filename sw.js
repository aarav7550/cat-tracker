/* CAT Tracker service worker.
   Normal use: every file is answered from the kept copy at once, and a fresh copy is fetched in the background for the next launch.
   That is what makes the app open quickly online, not only offline. The first time a file is ever needed it comes from the network.
   On localhost (while you are editing) nothing is intercepted, so your edits show up on a normal reload.
   Firebase's own requests are never touched, because they go to another domain.
   Changed the list of files below? Raise the number in V so phones pick up the new list. */
const V = 'pt-v6';
const CORE = [
  'index.html', 'app.html', 'style.css', 'manifest.webmanifest',
  'js/data.js', 'js/demo-data.js', 'js/confetti.js', 'js/confetti-worker.js', 'js/gestures.js', 'js/desktop.js', 'js/tour.js', 'js/app.js', 'js/vendor/firebase.js',
  'fonts/fonts.css', 'fonts/inter-latin-wght-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-192-maskable.png', 'icons/icon-512-maskable.png',
  'icons/apple-touch-icon.png', 'icons/favicon.ico'
];
const DEV = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(self.location.hostname);

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      /* one by one, so a file that does not exist cannot stop the rest */
      .then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => { const old = ks.filter(k => k !== V); return Promise.all(old.map(k => caches.delete(k))).then(() => old.length && tell({ type: 'updated' })); })
      .then(() => self.clients.claim())
  );
});

/* kept under its plain address, so app.html and app.html?demo share one copy */
const keyOf = req => { const u = new URL(req.url); u.search = ''; u.hash = ''; return new Request(u.href); };

function fromNetwork(req, key) {
  return fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(key, copy)).catch(() => {}); }
    return res;
  });
}

/* tell open pages a new version is ready (they show the "Reload" toast) */
const tell = msg => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage(msg)));
const CODE = /\.(html|js|css|webmanifest)$/;
const differs = (a, b) => {
  for (const h of ['etag', 'last-modified']) { const x = a.headers.get(h), y = b.headers.get(h); if (x || y) return x !== y; }
  return a.headers.get('content-length') !== b.headers.get('content-length');
};

function keptThenFresh(e) {
  const req = e.request, key = keyOf(req);
  return caches.match(key, { ignoreSearch: true }).then(hit => {
    const net = fromNetwork(req, key);
    if (hit) {   /* answer now, refresh for next time */
      e.waitUntil(net.then(res => { if (res && res.ok && CODE.test(new URL(req.url).pathname) && differs(hit, res)) return tell({ type: 'updated' }); }).catch(() => {}));
      return hit;
    }
    return net;                                                    /* never kept before: wait for the network */
  });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (DEV || r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(keptThenFresh(e));
});
