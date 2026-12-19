/* CAT Tracker service worker.
   Normal use: every file is answered from the kept copy at once, so the app opens quickly. On each launch, all listed files are checked
   together in the background. If any changed, the whole set is saved first and only then is the page told, once.
   On localhost (while you are editing) nothing is intercepted, so your edits show up on a normal reload.
   Firebase's own requests are never touched, because they go to another domain.
   Changed the list of files below? Raise the number in V so phones pick up the new list. */
const V = 'pt-v12';
const CORE = [
  'index.html', 'app.html', 'style.css', 'manifest.webmanifest',
  'js/data.js', 'js/demo-data.js', 'js/confetti.js', 'js/confetti-worker.js', 'js/gestures.js', 'js/desktop.js', 'js/tour.js', 'js/app.js', 'js/vendor/firebase.js', 'js/hint.js'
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
      .then(ks => { const old = ks.filter(k => k !== V); return Promise.all(old.map(k => caches.delete(k))).then(() => self.clients.claim()).then(() => old.length && tell({ type: 'updated' })); })
  );
});

/* kept under its plain address, so app.html and app.html?demo share one copy; a folder address means index.html */
const keyOf = url => { const u = new URL(url, self.location.href); u.search = ''; u.hash = ''; if (u.pathname.endsWith('/')) u.pathname += 'index.html'; return u.href; };
const LISTED = new Set(CORE.map(keyOf));

/* tell open pages a new version is saved and ready (they show the "Reload" card) */
const tell = msg => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage(msg)));

const same = async (a, b) => {
  const [x, y] = (await Promise.all([a.arrayBuffer(), b.arrayBuffer()])).map(v => new Uint8Array(v));
  return x.length === y.length && x.every((v, i) => v === y[i]);
};

/* all or nothing: if any download fails, nothing is saved and the next launch tries again */
async function checkAll() {
  await self.registration.update().catch(() => {});
  if (self.registration.installing || self.registration.waiting) return;   /* a new sw.js is taking over and will report it */
  const c = await caches.open(V);
  const got = await Promise.all([...LISTED].map(async key => {
    const res = await fetch(key, { cache: 'no-cache' });                  /* ask the server, not the browser's 10 minute cache */
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(key);
    const old = await c.match(key);
    if (old && await same(old, res.clone())) return null;
    return { key, res, changed: !!old };
  }));
  const fresh = got.filter(Boolean);
  await Promise.all(fresh.map(f => c.put(f.key, f.res)));
  if (fresh.some(f => f.changed)) await tell({ type: 'updated' });
}
let running = null;
const check = () => running || (running = checkAll().catch(() => {}).finally(() => { running = null; }));

async function answer(e) {
  const key = keyOf(e.request.url), c = await caches.open(V), hit = await c.match(key);
  const get = () => fetch(e.request, { cache: 'no-cache' }).then(async res => { if (res.ok) await c.put(key, res.clone()); return res; });
  if (!hit) return get();                                    /* never kept before: wait for the network */
  if (!LISTED.has(key)) e.waitUntil(get().catch(() => {}));  /* unlisted files refresh quietly */
  return hit;
}

self.addEventListener('message', e => { if (!DEV && e.data && e.data.type === 'check') e.waitUntil(check()); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (DEV || r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const res = answer(e);
  e.respondWith(res);
  if (r.mode === 'navigate') e.waitUntil(res.catch(() => {}).then(check));
});
