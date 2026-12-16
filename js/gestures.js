/* js/gestures.js: edge rail (subjects on Home, chapters inside a book), nav-bar drag and the gesture demo.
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
  var RAILP = 58, RAILG = 1.6, CHDRAG = 260, CHMAX = 40, CHMIN = 14, HOLD = 230, NAVHOLD = 250;
  var H = null, rail, ball, demoS = null;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
html.gd-on .rail{z-index:9100}\
.gd{position:fixed;inset:0;z-index:9000;opacity:0;transition:opacity .3s;touch-action:none;-webkit-user-select:none;user-select:none;pointer-events:none}\
.gd.in{opacity:1}\
.gd svg.gd-dim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\
.gd-mid{position:absolute;top:0;bottom:0;left:56px;right:56px;pointer-events:auto}\
.gd .rl{opacity:0;pointer-events:none;transition:none}\
.gd .rl.sel{transition:none}\
.gd-ball{position:fixed;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;box-sizing:border-box;border:4px solid #fff;background:rgba(255,255,255,.3);box-shadow:0 6px 20px rgba(0,0,0,.45);opacity:0;pointer-events:none}\
.gd-ring{position:fixed;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;box-sizing:border-box;border:3px solid #fff;opacity:0;pointer-events:none}\
.gd.live .gd-ball,.gd.live .gd-ring,.gd.live .rl{opacity:0!important}\
.gd-card{position:absolute;left:50%;bottom:calc(36px + env(safe-area-inset-bottom,0px));width:min(320px,calc(100% - 128px));transform:translateX(-50%);padding:16px 16px 14px;border-radius:16px;background:var(--card);border:1px solid var(--line);box-shadow:0 14px 34px var(--shadow);text-align:center;pointer-events:auto}\
.gd-card b{display:block;font-size:1.02rem}\
.gd-card p{margin:6px 0 0;color:var(--mute);font-size:.9rem;min-height:2.6em}\
.gd-act{display:flex;gap:8px;justify-content:center;margin-top:12px}\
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
    if (demoS) demoS.el.classList.add('live');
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
    if (demoS) demoS.el.classList.remove('live');
    if (!commit) return;
    var L = st.L;
    if (L) {
      if (L.kind === 'chapters') { if (st.sel !== L.current && (st.sel !== st.p0 || st.moved)) H.pick('chapters', st.sel) }   /* open the chapter you let go on */
      else if (st.sel !== L.at) H.pick('subjects', st.sel);
    }
    if (demoS) demoRailUsed();
  }
  function railBind(e, side) {
    var st = null;
    e.addEventListener('touchstart', function (ev) {
      if (ev.touches.length !== 1 || st) return;
      var t = ev.touches[0];
      st = { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, on: false, moved: false, sel: 0 };
      var me = st; st.timer = setTimeout(function () { if (st === me) railOpen(me, side) }, HOLD);
    }, { passive: true });
    e.addEventListener('touchmove', function (ev) {
      if (!st) return; var t = ev.touches[0]; st.x = t.clientX; st.y = t.clientY;
      if (!st.on) { if (Math.hypot(st.x - st.x0, st.y - st.y0) > 10) { clearTimeout(st.timer); st = null } return }
      if (ev.cancelable) ev.preventDefault();
      railMove(st, side);
    }, { passive: false });
    var end = function (ev) {
      if (!st) return; clearTimeout(st.timer); var x = st; st = null;
      if (x.on) { railClose(x, ev.type === 'touchend'); return }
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

  /* ---------------- gesture demo ---------------- */
  var SEEN = 'pt-gdemo';
  function maybeDemo() {
    if (!H || demoS || ls.get(SEEN) || !H.on() || !H.list() || H.list().kind !== 'subjects') return;
    demo({});
  }
  function demo(opts) {
    opts = opts || {};
    if (!H || demoS || !H.on()) { if (opts.onClose) opts.onClose(); return }
    var go = function () { start(opts) };
    var L = H.list();
    if (!L || L.kind !== 'subjects') { H.home(); setTimeout(go, 450) } else go();
  }
  function rr(x, y, w, h, r) {
    return 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
  }
  function drawDim() {
    var W = innerWidth, Hh = innerHeight, svg = demoS.svg, m = 5, w = 56 - m, r = 22;
    var hole1 = rr(m, m, w, Hh - 2 * m, r), hole2 = rr(W - 56, m, w, Hh - 2 * m, r);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
    svg.innerHTML = '<path fill="rgba(6,8,12,.8)" fill-rule="evenodd" d="M0 0H' + W + 'V' + Hh + 'H0Z ' + hole1 + ' ' + hole2 + '"/>' +
      '<path d="' + hole1 + '" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2"/><path d="' + hole2 + '" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2"/>';
  }
  var MSG = [
    'Press and hold the very edge of the screen.',
    'The list opens next to your finger.',
    'Slide up or down to pick.',
    'Let go to open it. Inside a book, the same gesture switches chapters.'
  ];
  function start(opts) {
    var L = H.list(), items = L ? L.items : [{ label: 'Quants' }, { label: 'LRDI' }, { label: 'VARC' }];
    var at = L ? L.at : 0;
    var el = document.createElement('div'); el.className = 'gd';
    el.innerHTML = '<svg class="gd-dim" aria-hidden="true"></svg><div class="gd-mid"></div><i class="gd-ring"></i><i class="gd-ball"></i>' +
      '<div class="gd-card" role="dialog" aria-label="Edge gesture"><b>Switch from the edge</b><p class="gd-m"></p><div class="gd-act"><button class="btn gd-skip" type="button">Skip</button><button class="btn solid gd-ok" type="button">Got it</button></div></div>';
    document.body.append(el);
    var ballEl = el.querySelector('.gd-ball'), ringEl = el.querySelector('.gd-ring'), msg = el.querySelector('.gd-m');
    var pills = items.map(function (it) {
      var p = document.createElement('div'); p.className = 'rl'; if (it.style) p.style.cssText = it.style;
      var sp = document.createElement('span'); sp.textContent = it.label; p.append(sp); el.insertBefore(p, ringEl); return p;
    });
    pills.forEach(function (p) { p.style.width = 'max-content' });
    var PW = Math.min(Math.max.apply(null, pills.map(function (p) { return p.getBoundingClientRect().width })), innerWidth - 150);
    demoS = { el: el, svg: el.querySelector('.gd-dim'), opts: opts, raf: 0, t0: 0, closing: false, msgI: -1 };
    document.documentElement.classList.add('gd-on');
    drawDim();
    requestAnimationFrame(function () { el.classList.add('in') });
    var DUR = 6400, STP = RAILP / RAILG;
    function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2 }
    function frame(now) {
      if (!demoS || demoS.closing) return;
      if (!demoS.t0) demoS.t0 = now;
      var t = RM ? 2400 : (now - demoS.t0) % DUR, loop = RM ? 0 : Math.floor((now - demoS.t0) / DUR);
      var right = loop % 2 === 0;   /* starts on the right edge, then alternates */
      var W = innerWidth, Hh = innerHeight, cy = Hh * .45, ex = right ? W - 28 : 28;
      var dy = 0, bo = 0, bs = 1, ro = 0, rs = 1, po = 0, phase = 0;
      if (t < 900) { phase = 0; var k = t / 900; bo = Math.min(1, k * 4); bs = 1 - .12 * ease(k); ro = (1 - k) * .9; rs = 1 + k * .9 }
      else if (t < 1300) { phase = 1; bo = 1; bs = .88; po = (t - 900) / 400 }
      else if (t < 4300) {
        phase = 2; bo = 1; bs = .88; po = 1;
        var k2 = (t - 1300) / 3000;
        dy = k2 < .33 ? ease(k2 / .33) * STP * 2.2 : k2 < .83 ? STP * 2.2 - ease((k2 - .33) / .5) * STP * 4.4 : -STP * 2.2 + ease((k2 - .83) / .17) * STP * 2.2;
      } else if (t < 5400) { phase = 3; bo = Math.max(0, 1 - (t - 4300) / 700); bs = .88; po = 1 - Math.max(0, (t - 4900) / 500) }
      else { phase = 3; bo = 0; po = 0 }
      var y = cy + dy, n = items.length;
      var pos = Math.max(0, Math.min(n - 1, at + dy / STP)), sel = Math.round(pos);
      ballEl.style.left = ex + 'px'; ballEl.style.top = y + 'px'; ballEl.style.opacity = String(bo); ballEl.style.transform = 'scale(' + bs + ')';
      ringEl.style.left = ex + 'px'; ringEl.style.top = y + 'px'; ringEl.style.opacity = String(ro); ringEl.style.transform = 'scale(' + rs + ')';
      pills.forEach(function (p, i) {
        p.style.top = (y + (i - pos) * RAILP - 24) + 'px';
        p.style.left = (right ? W - 128 - PW : 128) + 'px'; p.style.right = 'auto';
        p.classList.toggle('l', !right); p.classList.toggle('r', right);
        p.style.opacity = String(po);
        p.classList.toggle('sel', i === sel);
      });
      if (demoS.msgI !== phase) { demoS.msgI = phase; msg.textContent = MSG[phase] }
      if (!RM) demoS.raf = requestAnimationFrame(frame);
    }
    demoS.raf = requestAnimationFrame(frame);
    el.querySelector('.gd-ok').addEventListener('click', function () { finish() });
    el.querySelector('.gd-skip').addEventListener('click', function () { finish() });
  }
  function demoRailUsed() {
    if (!demoS || demoS.closing) return;
    demoS.el.querySelector('.gd-m').textContent = 'That is it. You have got it.';
    cancelAnimationFrame(demoS.raf);
    demoS.closing = true;
    setTimeout(finish, 900);
  }
  function finish() {
    var s = demoS; if (!s) return;
    s.closing = true; cancelAnimationFrame(s.raf);
    ls.set(SEEN, '1');
    s.el.classList.remove('in');
    document.documentElement.classList.remove('gd-on');
    demoS = null;
    setTimeout(function () { s.el.remove(); if (s.opts.onClose) s.opts.onClose() }, 320);
  }

  window.Gestures = { init: init, sync: sync, demo: demo, maybeDemo: maybeDemo, active: function () { return !!demoS } };
})();
