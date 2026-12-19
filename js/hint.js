/* js/hint.js: the one hint the app forces, once per device: hold a dashed group to mark its questions one by one.
   It starts when a chapter with groups is open (LRDI now, VARC as soon as it has groups), uses the same spotlight look
   as the tour, and ends when a group is opened by holding. Skip appears after 6 seconds and also ends it for good.
   To see it again: localStorage.removeItem('pt-hint-grp') */
(function () {
  var KEY = 'pt-hint-grp', LOCK = 6000, P = 4, EDGE = 64, GRACE = 900;   /* the edge rails own the outer 56px on each side */
  var main = document.getElementById('main'), html = document.documentElement;
  if (!main) return;
  var done = false;
  try { done = !!localStorage.getItem(KEY); } catch (e) {}
  if (done) return;

  var st = document.createElement('style');
  st.textContent =
    '.gh{position:fixed;inset:0;z-index:9000;pointer-events:none;transition:opacity .25s}' +
    '.gh.out{opacity:0}.gh.out .gh-b,.gh.out .gh-card,.gh.out .gh-sk{pointer-events:none}' +
    '.gh-b{position:fixed;display:block;pointer-events:auto;touch-action:none}' +
    '.gh-hole{position:fixed;pointer-events:none;box-shadow:0 0 0 9999px rgba(0,0,0,.75);outline:2px solid rgba(255,255,255,.9)}' +
    '.gh-hole::before,.gh-hole::after{content:"";position:absolute;inset:-4px;border-radius:inherit;border:2px solid #fff;opacity:0;animation:ghp 1.9s ease-out infinite}' +
    '.gh-hole::after{animation-delay:.95s}' +
    '@keyframes ghp{from{inset:-4px;border-radius:calc(var(--gr,10px) + 4px);opacity:.8}to{inset:-38px;border-radius:calc(var(--gr,10px) + 38px);opacity:0}}' +
    '.gh-card{position:fixed;left:12px;right:12px;max-width:440px;margin:0 auto;pointer-events:auto;touch-action:none;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:14px 16px;box-shadow:0 14px 40px var(--shadow);opacity:0;transition:opacity .25s}' +
    '.gh-card.on{opacity:1}' +
    '.gh-card p{margin:0;font-size:.98rem;line-height:1.4}' +
    '.gh-card.shake{animation:ghs .3s}' +
    '@keyframes ghs{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
    '.gh-sk{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:12px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.35);color:rgba(255,255,255,.85);border-radius:999px;padding:6px 13px;font-size:.8rem;font-weight:600;touch-action:none;opacity:0;pointer-events:none;transition:opacity .4s}' +
    '.gh-sk.on{opacity:1;pointer-events:auto}';
  document.head.appendChild(st);

  var root = null, cur = null, since = 0, freeAt = 0, H, B, card, sk, raf = 0, shown = false, placed = false, stable = 0, pt = 0, pl = 0, skT = 0;

  /* first group of the open chapter that can really be seen (not clipped by a folding panel or a closed set) */
  function visible(el) {
    var q = el.getBoundingClientRect();
    if (!q.width || !q.height) return false;
    for (var p = el.parentElement; p && p !== main; p = p.parentElement) {
      if (getComputedStyle(p).overflowY !== 'visible') {
        var r = p.getBoundingClientRect();
        if (q.top < r.top - 1 || q.bottom > r.bottom + 1) return false;
      }
    }
    return true;
  }
  /* which group to point at: clear of both screen edges (holding it cannot open the edge rail) and, if possible,
     already in a comfortable place on screen so the page does not have to scroll first. Fallbacks: any group clear
     of the edges, then the first visible one. */
  function target() {
    var l = main.querySelectorAll('.ch.open .gx'), ok = null, first = null, h = innerHeight;
    for (var i = 0; i < l.length; i++) {
      if (!visible(l[i])) continue;
      var q = l[i].getBoundingClientRect();
      if (!first) first = l[i];
      if (q.left < EDGE || q.right > innerWidth - EDGE) continue;
      var c = (q.top + q.bottom) / 2;
      if (c >= h * 0.16 && c <= h * 0.5 && q.bottom <= h * 0.66) return l[i];
      if (!ok) ok = l[i];
    }
    return ok || first;
  }

  /* no scrolling and no stray taps while the hint is up; these listeners only exist while it is showing */
  function stop(e) { if (e.cancelable) e.preventDefault(); }
  function key(e) { if ([' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].indexOf(e.key) > -1) e.preventDefault(); }
  function tap(e) {   /* a quick tap on the group would mark it all: not what this hint teaches */
    if (!root || e.target.closest('.gh')) return;
    e.stopPropagation(); e.preventDefault();
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }
  function lock(on) {
    var m = on ? 'addEventListener' : 'removeEventListener';
    document[m]('touchmove', stop, { passive: false });
    document[m]('wheel', stop, { passive: false });
    document[m]('keydown', key);
    document[m]('click', tap, true);
  }

  function box(i, x, y, w, h) {
    B[i].style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + Math.max(0, w) + 'px;height:' + Math.max(0, h) + 'px';
  }

  function show() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'gh';
    root.innerHTML = '<i class="gh-b"></i><i class="gh-b"></i><i class="gh-b"></i><i class="gh-b"></i><i class="gh-hole"></i>' +
      '<div class="gh-card"><p>Hold a dashed group to mark its questions one by one.</p></div>' +
      '<button type="button" class="gh-sk">Skip</button>';
    document.body.appendChild(root);
    B = root.querySelectorAll('.gh-b'); H = root.querySelector('.gh-hole'); card = root.querySelector('.gh-card'); sk = root.querySelector('.gh-sk');
    sk.onclick = finish;
    lock(true);
    shown = true;
    skT = setTimeout(function () { if (sk) sk.classList.add('on'); }, LOCK);   /* forced for 6 seconds, then Skip */
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (card) card.classList.add('on'); }); });
  }

  function paint(el, q) {
    var l = Math.max(0, q.left - P), t = Math.max(0, q.top - P), r = Math.min(innerWidth, q.right + P), b = Math.min(innerHeight, q.bottom + P);
    var rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 10, (b - t) / 2) + P;
    H.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + (r - l) + 'px;height:' + (b - t) + 'px;border-radius:' + rad + 'px;--gr:' + rad + 'px';
    box(0, 0, 0, innerWidth, t); box(1, 0, b, innerWidth, innerHeight - b); box(2, 0, t, l, b - t); box(3, r, t, innerWidth - r, b - t);
    var ch = card.offsetHeight, gp = 14;   /* the card sits next to the group: below it, else above it */
    card.style.bottom = 'auto';
    card.style.top = (innerHeight - b - 12 >= ch + gp ? b + gp : Math.max(60, t - gp - ch)) + 'px';
  }

  function shift(q) {   /* how far to scroll so the group sits in a comfortable place; 0 = leave it */
    var h = innerHeight, c = (q.top + q.bottom) / 2;
    return (c < h * 0.16 || c > h * 0.5 || q.bottom > h * 0.66) ? c - h * 0.34 : 0;
  }

  /* something else (the edge practice, a toast, any overlay) is on top of the middle of the screen */
  function covered() {
    var c = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return !c || !c.closest('#main,.wrap');
  }

  function tick() {
    raf = 0;
    if (done) return;
    var el = (shown && cur && cur.isConnected && visible(cur)) ? cur : target();   /* once shown, stay on the same group */
    cur = el;
    if (html.classList.contains('touring') || document.querySelector('.tr,.tr-wel')) {
      teardown(); return;   /* the tour took over: wait quietly, the hint is still owed */
    }
    var now = performance.now();
    if (!shown) {   /* never start under another layer: wait until it is gone, then a short grace so the two do not blur together */
      if (!main.querySelector('.ch.open .gx')) { teardown(); return; }
      if (covered()) { freeAt = 0; since = now; stable = 0; raf = requestAnimationFrame(tick); return; }
      if (!freeAt) freeAt = now;
    }
    if (!el) {
      teardown();
      /* a chapter is open but its group is not visible yet (the panel is still opening): keep looking for a few
         seconds instead of giving up on the first frame; a closed chapter stops the loop */
      if (main.querySelector('.ch.open .gx') && now - since < 4000) raf = requestAnimationFrame(tick);
      return;
    }
    var q = el.getBoundingClientRect();
    if (Math.abs(q.top - pt) < 0.5 && Math.abs(q.left - pl) < 0.5) stable++; else stable = 0;
    pt = q.top; pl = q.left;
    if (!shown && stable >= 5 && now - freeAt >= GRACE) {   /* the chapter has finished opening and scrolling */
      if (!placed) {
        placed = true;
        var dy = shift(q);
        if (dy) { window.scrollBy({ top: dy, behavior: 'smooth' }); stable = 0; } else show();
      } else show();
    }
    if (shown) paint(el, q);
    raf = requestAnimationFrame(tick);
  }

  function teardown() {
    clearTimeout(skT); lock(false);
    if (root) { root.remove(); root = null; }
    shown = false; placed = false; stable = 0; cur = null; freeAt = 0;
  }

  /* done for good: group opened by holding, or Skip */
  function finish() {
    if (done) return;
    done = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    clearTimeout(skT); lock(false); cancelAnimationFrame(raf); raf = 0; mo.disconnect();
    if (root) { var r = root; root = null; shown = false; r.classList.add('out'); setTimeout(function () { r.remove(); }, 300); }
  }

  var mo = new MutationObserver(function () {
    if (done) return;
    if (main.querySelector('.xrow')) { finish(); return; }   /* a group was opened by holding: that is the whole lesson */
    if (!raf && !html.classList.contains('touring') && main.querySelector('.ch.open .gx')) { since = performance.now(); raf = requestAnimationFrame(tick); }
  });
  mo.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
})();
