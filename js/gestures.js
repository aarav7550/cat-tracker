/* js/gestures.js: edge rail (subjects on Home, chapters inside a book), nav-bar drag and the gesture practice (hold-and-slide, done by the user).
   The rail is a straight port of the mockup artifact's rail. Loaded by app.html before app.js.
   app.js calls Gestures.init(host) once and Gestures.sync() after every screen change.
   Its own styles are injected here, so style.css does not need to know about it. */
(function () {
  'use strict';
  /* ---- TUNING (edit these, reload the page on your phone) ----
     Subjects rail (Home):
       RAILP  px between two names on screen (looks only; the demo follows it too)
       RAILG  list speed vs finger. Finger travel per subject = RAILP / RAILG.
              LOWER RAILG = less sensitive (more finger travel per subject), HIGHER = more sensitive.
     Chapter wheel (inside a book), travel per chapter = CHDRAG / (chapters - 1), kept between CHMIN and CHMAX:
       CHDRAG  finger travel (px) you want for the WHOLE book. Bigger = less sensitive for every book.
       CHMAX   most finger travel per chapter. Small books stop here, so they never feel twitchy.
       CHMIN   least finger travel per chapter. Big books stop here, so one chapter is always hittable.
     A book with more chapters than CHDRAG / CHMIN + 1 (about 19 now) just needs a longer drag: lower CHMIN or raise CHDRAG.
     Every item stays reachable anyway: near the top or bottom of the screen the travel shrinks (see railOpen). */
  var RAILP = 58, RAILG = 1.6, CHDRAG = 260, CHMAX = 40, CHMIN = 14, HOLD = 230, NAVHOLD = 200;
  var H = null, rail, ball, demoS = null;
  var DESK = matchMedia('(pointer: fine)').matches;   /* mouse: no edge practice, it needs touch */
  var ls = { get: function (k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set: function (k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };

  var CSS = '\
:root{--rail-in:0px}\
.edge{position:fixed;top:0;bottom:0;width:56px;z-index:18;display:none;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\
.edge.l{left:var(--rail-in)}.edge.r{right:var(--rail-in)}\
html.rail-on .edge{display:block}\
.edge::after{content:"";position:absolute;top:50%;width:4px;height:64px;margin-top:-32px;border-radius:3px;background:var(--mute);opacity:.28}\
.edge.l::after{left:6px}.edge.r::after{right:6px}\
.rail{position:fixed;inset:0;z-index:40;pointer-events:none;background:color-mix(in srgb,var(--bg) 60%,transparent);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);visibility:hidden;opacity:0;transition:opacity .15s,visibility 0s .15s}\
.rail.on{visibility:visible;opacity:1;transition-delay:0s}\
.rl{position:fixed;display:flex;align-items:center;height:48px;padding:0 22px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--ink);font-weight:700;font-size:1.05rem;white-space:nowrap;max-width:calc(100vw - 150px);box-shadow:0 8px 24px var(--shadow);transition:transform .15s,background-color .15s,color .15s}\
.rl.l{transform-origin:left center}.rl.r{transform-origin:right center}\
.rl span{min-width:0;overflow:hidden;text-overflow:ellipsis}\
.rl.sel{background:var(--ac);color:var(--on);border-color:transparent;transform:scale(1.12)}\
.ball{position:fixed;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;box-sizing:border-box;border:4px solid var(--ac,var(--ink));background:color-mix(in srgb,var(--ac,var(--ink)) 30%,transparent);box-shadow:0 6px 20px var(--shadow);transform:scale(.3);opacity:0;transition:transform .15s,opacity .15s,background-color .15s}\
.ball.on{transform:scale(1);opacity:1}\
.dock.drag{transform:scale(1.04)}\
html.gd-on{overflow:hidden}\
html.gd-on .rail{z-index:9100;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none}\
.gd{position:fixed;inset:0;z-index:9000;opacity:0;transition:opacity .3s;touch-action:none;-webkit-user-select:none;user-select:none;pointer-events:none}\
.gd.in{opacity:1}\
.gd svg.gd-dim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\
.gd-mid{position:absolute;top:0;bottom:0;left:56px;right:56px;pointer-events:auto}\
.gd-pulse{position:absolute;left:calc(100% - 28px);top:45%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#fff;pointer-events:none;display:none;animation:gdp 1.6s ease-out infinite}\
.gd.ph-hold .gd-pulse{display:block}\
@keyframes gdp{0%{box-shadow:0 0 0 0 rgba(255,255,255,.6)}100%{box-shadow:0 0 0 40px rgba(255,255,255,0)}}\
.gd-skip{position:absolute;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);visibility:hidden;opacity:0;pointer-events:none;transition:opacity .4s;font:inherit;font-size:.95rem;font-weight:600;color:#fff;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:9px 22px}\
.gd-skip.show{visibility:visible;opacity:1;pointer-events:auto}\
.gd-hd{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 15vh);z-index:9200;padding:0 64px;text-align:center;color:#fff;pointer-events:none;opacity:0;transition:opacity .3s}\
.gd-hd.in{opacity:1}\
.gd-b{display:inline-block;max-width:100%;padding:12px 22px;border-radius:18px;background:rgba(6,8,12,.9)}\
.gd-hd.pop .gd-b{animation:gdh .3s ease-out}\
@keyframes gdh{from{opacity:0;transform:translateY(8px)}}\
.gd-t{display:block;font-size:1.7rem;font-weight:800;line-height:1.2}\
.gd-s{display:block;margin-top:8px;font-size:1.05rem;font-weight:600;color:rgba(255,255,255,.88)}\
.gd-s:empty{display:none}\
';

  /* ---------------- setup ---------------- */
  function init(host) {
    H = host;
    var st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    rail = document.createElement('div'); rail.className = 'rail';
    ball = document.createElement('i'); ball.className = 'ball'; rail.append(ball);
    document.body.append(rail);
    ['l', 'r'].forEach(function (sd) {
      var e = document.createElement('div'); e.className = 'edge ' + sd; document.body.append(e); railBind(e, sd);
    });
    bindDock();
    window.addEventListener('resize', function () { if (demoS) drawDim() });
  }
  /* edges exist only where a list exists (Home, inside a book) and only while the Gestures switch is on */
  function sync() {
    if (!H) return;
    document.documentElement.classList.toggle('rail-on', !!(H.on() && H.list()));
    maybeChapters();
  }

  /* ---------------- edge rail (ported from the artifact) ---------------- */
  function stepFor(L) {
    if (L.kind !== 'chapters') return RAILP / RAILG;
    return Math.max(CHMIN, Math.min(CHMAX, CHDRAG / Math.max(1, L.items.length - 1)));
  }
  function railOpen(st, side) {
    var L = H.list(); if (!L) return;
    st.L = L; st.n = L.items.length; st.step = stepFor(L); st.on = true; st.p0 = L.at; st.sel = L.at; st.ya = st.y0;
    rail.style.cssText = L.style || '';
    [].slice.call(rail.querySelectorAll('.rl')).forEach(function (x) { x.remove() });
    L.items.forEach(function (it) {
      var d = document.createElement('div'); d.className = 'rl'; if (it.style) d.style.cssText = it.style;
      var sp = document.createElement('span'); sp.textContent = it.label; d.append(sp);
      rail.insertBefore(d, ball);
    });
    /* pills keep their own width; st.W (the widest) only lines the left edges up on the right side */
    var ps = [].slice.call(rail.querySelectorAll('.rl'));
    ps.forEach(function (x) { x.style.width = 'max-content' });
    st.W = Math.min(Math.max.apply(null, ps.map(function (x) { return x.getBoundingClientRect().width })), innerWidth - 150);
    /* finger travel per item; close to the top or bottom of the screen it shrinks so every item is still reachable */
    var stp = st.step, topY = (parseFloat(getComputedStyle(document.documentElement).paddingTop) || 0) + 24, up = st.p0, dn = st.n - 1 - st.p0;
    st.tUp = up ? Math.min(stp, Math.max(24, st.y0 - topY) * .85 / up) : stp;
    st.tDn = dn ? Math.min(stp, Math.max(24, innerHeight - 24 - st.y0) * .85 / dn) : stp;
    if (demoS) pracSlide();
    rail.classList.add('on'); H.sfx.tab(); railMove(st, side);
  }
  function railMove(st, side) {
    var n = st.n, y = st.y;
    /* the list scrolls under the ball: the highlighted name is always level with the finger, and past either end the list is dragged along */
    var pos = st.p0 + (y >= st.ya ? (y - st.ya) / st.tDn : (y - st.ya) / st.tUp);
    if (pos > n - 1) { st.ya = y - (n - 1 - st.p0) * st.tDn; pos = n - 1 }
    else if (pos < 0) { st.ya = y + st.p0 * st.tUp; pos = 0 }
    var sel = Math.round(pos);
    if (sel !== st.sel) { st.sel = sel; st.moved = true; H.sfx.tick() }
    [].slice.call(rail.querySelectorAll('.rl')).forEach(function (l, k) {
      l.classList.add(side === 'l' ? 'l' : 'r'); l.classList.remove(side === 'l' ? 'r' : 'l');
      l.style.top = (y + (k - pos) * RAILP - 24) + 'px';
      l.style.left = (side === 'l' ? 128 : innerWidth - 128 - st.W) + 'px'; l.style.right = 'auto';
      l.classList.toggle('sel', k === sel);
    });
    ball.style.setProperty('--ac', st.L.accent(sel));
    ball.style.left = st.x + 'px'; ball.style.top = y + 'px'; ball.classList.add('on');
  }
  function railClose(st, commit) {
    rail.classList.remove('on'); ball.classList.remove('on');
    if (commit) {
      var L = st.L;
      if (L) {
        if (L.kind === 'chapters') { if (st.sel !== L.current && (st.sel !== st.p0 || st.moved)) H.pick('chapters', st.sel) }   /* open the chapter you let go on */
        else if (st.sel !== L.at) H.pick('subjects', st.sel);
      }
    }
    if (demoS) pracEnd(commit && st.moved);   /* the practice counts a slide that really moved the highlight */
  }
  function railBind(e, side) {
    var st = null;
    e.addEventListener('touchstart', function (ev) {
      if (ev.touches.length !== 1 || st) return;
      if (demoS && (side !== 'r' || demoS.closing)) return;   /* the practice asks for the right edge only */
      var t = ev.touches[0];
      st = { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, on: false, moved: false, sel: 0 };
      var me = st; st.timer = setTimeout(function () { if (st === me) railOpen(me, side) }, HOLD);
    }, { passive: true });
    e.addEventListener('touchmove', function (ev) {
      if (!st) return; var t = ev.touches[0]; st.x = t.clientX; st.y = t.clientY;
      if (!st.on) { if (Math.hypot(st.x - st.x0, st.y - st.y0) > 10) { clearTimeout(st.timer); st = null; if (demoS) pracMiss() } return }
      if (ev.cancelable) ev.preventDefault();
      railMove(st, side);
    }, { passive: false });
    var end = function (ev) {
      if (!st) return; clearTimeout(st.timer); var x = st; st = null;
      if (x.on) { railClose(x, ev.type === 'touchend'); return }
      if (demoS) { pracMiss(); return }   /* during the practice a quick tap must not open whatever sits under the edge */
      if (ev.type === 'touchend' && document.elementFromPoint) {   /* a quick tap: pass it on to whatever sits under the edge zone */
        e.style.pointerEvents = 'none'; var u = document.elementFromPoint(x.x0, x.y0); e.style.pointerEvents = '';
        if (u && u !== document.body && u !== document.documentElement) { if (ev.cancelable) ev.preventDefault(); u.click() }
      }
    };
    e.addEventListener('touchend', end); e.addEventListener('touchcancel', end);
    e.addEventListener('contextmenu', function (ev) { ev.preventDefault() });
  }

  /* ---------------- nav bar: hold a tab and slide (always on, not tied to the Gestures switch) ---------------- */
  function bindDock() {
    var dock = H.dock, st = null;
    dock.addEventListener('touchstart', function (ev) {
      if (st || ev.touches.length !== 1) return;
      var tab = ev.target.closest('.tab'); if (!tab) return;
      var t = ev.touches[0];
      st = { ox: t.clientX, oy: t.clientY, on: false, key: tab.dataset.tab, from: H.at() };
      var me = st; st.timer = setTimeout(function () { if (st === me) dragStart(st) }, NAVHOLD);
    }, { passive: true });
    dock.addEventListener('touchmove', function (ev) {
      if (!st) return;
      var t = ev.touches[0];
      if (!st.on) { if (Math.hypot(t.clientX - st.ox, t.clientY - st.oy) > 10) { clearTimeout(st.timer); st = null } return }
      if (ev.cancelable) ev.preventDefault();
      dragMove(st, t.clientX);
    }, { passive: false });
    function end(ev) {
      if (!st) return;
      clearTimeout(st.timer);
      var s = st; st = null;
      if (!s.on) return;
      if (ev.cancelable) ev.preventDefault();
      dock.classList.remove('drag');
      if (ev.type !== 'touchend') { H.restore(s.from); H.preview(H.current()); return }   /* interrupted: back to where it started */
      /* the page already followed the finger, so release only has to settle it (and leave a book if Home was never left) */
      if (s.sel !== H.current() || (s.sel === 'home' && H.inBook())) H.go(s.sel);
      H.settle();
      H.preview(s.sel);
    }
    dock.addEventListener('touchend', end);
    dock.addEventListener('touchcancel', end);
    function dragStart(s) {
      s.on = true; s.sel = s.key;
      s.zones = [].slice.call(dock.querySelectorAll('.tab')).map(function (a) { var r = a.getBoundingClientRect(); return { key: a.dataset.tab, cx: r.left + r.width / 2 } });
      dock.classList.add('drag');
      H.preview(s.sel); H.sfx.tick();
    }
    function dragMove(s, x) {
      var best = s.zones[0];
      s.zones.forEach(function (z) { if (Math.abs(x - z.cx) < Math.abs(x - best.cx)) best = z });
      if (best.key !== s.sel) { s.sel = best.key; H.preview(best.key); H.live(best.key); H.sfx.tick() }
    }
  }

  /* ---------------- gesture practice ----------------
     The user does the gesture instead of watching it. The screen goes dark, a short header asks for a hold on the right edge,
     the real rail opens under the finger, and a second header asks for a slide. It is done when the finger lets go after the
     highlight has moved. Two practices, each shown once per device:
       subjects  on Home, after the tour (maybeDemo, or demo from the tour / Replay)
       chapters  the first time a book is opened after that (sync calls maybeChapters)
     demo() (tour end, Replay) makes the chapter practice pending again. */
  var SEEN_S = 'pt-gp-subj', SEEN_C = 'pt-gp-chap';
  var HEAD = { hold: 'Hold the right edge', slide: 'Now slide up or down, then let go', retry: 'Hold, slide up or down, then let go', done: 'Nicely done' };
  var NUDGE = 'Press and keep your finger down';
  var SKIP_AFTER = 6000;   /* the Skip button stays hidden this long (ms), so nobody skips before reading */
  function tutorial() {   /* the tour (or its welcome card) is still on: no practice yet */
    var c = document.documentElement.classList;
    return c.contains('touring') || c.contains('demo-intro') || !!document.querySelector('.tr-wel');
  }
  function maybeDemo() {
    if (DESK || !H || demoS || ls.get(SEEN_S) || !H.on() || tutorial()) return;
    var L = H.list(); if (!L || L.kind !== 'subjects') return;
    start({}, 'subjects');
  }
  function demo(opts) {   /* explicit start (tour finished or skipped, Replay): always shows, and the chapter practice becomes pending again */
    opts = opts || {};
    if (DESK || !H || demoS || !H.on()) { if (opts.onClose) opts.onClose(); return }
    ls.set(SEEN_C, '');
    var go = function () { start(opts, 'subjects') };
    var L = H.list();
    if (!L || L.kind !== 'subjects') { H.home(); setTimeout(go, 450) } else go();
  }
  var chT = 0;
  function maybeChapters() {   /* called by sync(): the first book opened after the subject practice */
    clearTimeout(chT);
    if (DESK || !H || demoS || ls.get(SEEN_C) || !ls.get(SEEN_S) || !H.on()) return;
    var L = H.list(); if (!L || L.kind !== 'chapters') return;
    chT = setTimeout(function () {   /* let the page change settle, then check again */
      var L2 = H.list();
      if (demoS || ls.get(SEEN_C) || !H.on() || tutorial() || !L2 || L2.kind !== 'chapters' || L2.items.length < 2) return;
      start({}, 'chapters');
    }, 700);
  }
  function rr(x, y, w, h, r) {
    return 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
  }
  function drawDim() {   /* dark screen with one lit strip: the right edge */
    var W = innerWidth, Hh = innerHeight, svg = demoS.svg, m = 5, w = 56 - m, r = 22;
    var hole = rr(W - 56, m, w, Hh - 2 * m, r);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
    svg.innerHTML = '<path fill="rgba(6,8,12,.93)" fill-rule="evenodd" d="M0 0H' + W + 'V' + Hh + 'H0Z ' + hole + '"/>' +
      '<path d="' + hole + '" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2"/>';
  }
  function say(t, s) {   /* header text, with an optional second line */
    var d = demoS; if (!d) return;
    d.hd.querySelector('.gd-t').textContent = t;
    d.hd.querySelector('.gd-s').textContent = s || '';
    d.hd.classList.remove('pop'); void d.hd.offsetWidth; d.hd.classList.add('pop');
  }
  function setPhase(p, text) {
    var d = demoS; if (!d) return;
    clearTimeout(d.idle);
    d.phase = p;
    d.el.classList.remove('ph-hold', 'ph-slide', 'ph-done'); d.el.classList.add('ph-' + p);
    say(text || HEAD[p]);
    if (p === 'hold') d.idle = setTimeout(pracMiss, 6000);   /* nothing happening for 6 seconds: a hint */
  }
  function pracMiss() {   /* a quick tap, a move before the hold was long enough, or nothing for a while: say how to hold */
    var d = demoS; if (!d || d.closing || d.phase !== 'hold') return;
    say(d.hd.querySelector('.gd-t').textContent, NUDGE);
  }
  function pracSlide() {   /* the hold worked and the rail is open */
    var d = demoS; if (!d || d.closing) return;
    setPhase('slide');
  }
  function pracEnd(moved) {   /* the finger let go */
    var d = demoS; if (!d || d.closing) return;
    if (moved) { d.closing = true; setPhase('done'); setTimeout(finish, 1100) }
    else setPhase('hold', HEAD.retry);
  }
  function start(opts, kind) {
    var el = document.createElement('div'); el.className = 'gd';
    el.innerHTML = '<svg class="gd-dim" aria-hidden="true"></svg><div class="gd-mid"></div><i class="gd-pulse"></i><button class="gd-skip" type="button">Skip</button>';
    var hd = document.createElement('div'); hd.className = 'gd-hd'; hd.setAttribute('role', 'status');
    hd.innerHTML = '<div class="gd-b"><b class="gd-t"></b><span class="gd-s"></span></div>';
    document.body.append(el, hd);
    demoS = { el: el, hd: hd, svg: el.querySelector('.gd-dim'), opts: opts, kind: kind, phase: '', closing: false, idle: 0 };
    document.documentElement.classList.add('gd-on');
    drawDim();
    setPhase('hold');
    requestAnimationFrame(function () { el.classList.add('in'); hd.classList.add('in') });
    var sk = el.querySelector('.gd-skip');
    sk.addEventListener('click', function () { finish() });
    demoS.skipT = setTimeout(function () { sk.classList.add('show') }, SKIP_AFTER);
  }
  function finish() {
    var s = demoS; if (!s) return;
    s.closing = true; clearTimeout(s.idle); clearTimeout(s.skipT);
    ls.set(s.kind === 'chapters' ? SEEN_C : SEEN_S, '1');
    s.el.classList.remove('in'); s.hd.classList.remove('in');
    document.documentElement.classList.remove('gd-on');
    demoS = null;
    setTimeout(function () { s.el.remove(); s.hd.remove(); if (s.opts.onClose) s.opts.onClose() }, 320);
  }

  window.Gestures = { init: init, sync: sync, demo: demo, maybeDemo: maybeDemo, active: function () { return !!demoS } };
})();
