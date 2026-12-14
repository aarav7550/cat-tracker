/* js/gestures.js: edge rail (subjects on Home, chapters inside a book), nav-bar drag and the gesture demo.
   Loaded by app.html before app.js. app.js calls Gestures.init(host) once and Gestures.sync() after every screen change.
   Its own styles are injected here, so style.css does not need to know about it. */
(function () {
  'use strict';
  var RAILP = 58, RAILG = 2.1, CHSTEP = 31, CHMIN = 14, HOLD = 230, NAVHOLD = 260;
  var H = null, rail, ball, edges = [], railSt = null, railLive = false, demoS = null;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ls = { get: function (k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set: function (k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };

  var CSS = '\
:root{--rail-in:0px}\
.edge{position:fixed;top:0;bottom:0;width:56px;z-index:18;display:none;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}\
.edge.l{left:var(--rail-in)}.edge.r{right:var(--rail-in)}\
html.rail-on .edge{display:block}\
.edge::after{content:"";position:absolute;top:50%;width:4px;height:44px;margin-top:-22px;border-radius:2px;background:var(--ink);opacity:.14}\
.edge.l::after{left:6px}.edge.r::after{right:6px}\
.rail{position:fixed;inset:0;z-index:40;pointer-events:none;opacity:0;visibility:hidden;background:color-mix(in srgb,var(--bg) 62%,transparent);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);transition:opacity .16s,visibility 0s .16s}\
.rail.on{opacity:1;visibility:visible;transition:opacity .16s}\
.rl{position:absolute;left:0;max-width:calc(100vw - 150px);padding:11px 18px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--mute);font-weight:700;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 18px var(--shadow);transition:transform .12s,background-color .12s,color .12s,opacity .12s}\
.rl.sel{background:var(--ac,var(--ink));border-color:var(--ac,var(--ink));color:var(--on,var(--bg))}\
.ball{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:var(--ac,var(--ink));box-shadow:0 0 0 6px color-mix(in srgb,var(--ac,var(--ink)) 25%,transparent),0 8px 22px var(--shadow)}\
.dock.drag{transform:scale(1.04)}\
html.gd-on{overflow:hidden}\
html.gd-on .rail{z-index:9100}\
.gd{position:fixed;inset:0;z-index:9000;opacity:0;transition:opacity .3s;touch-action:none;-webkit-user-select:none;user-select:none;pointer-events:none}\
.gd.in{opacity:1}\
.gd svg.gd-dim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\
.gd-mid{position:absolute;top:0;bottom:0;left:56px;right:56px;pointer-events:auto}\
.gd-pill{position:absolute;max-width:calc(100vw - 170px);padding:11px 18px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--mute);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none}\
.gd-pill.sel{background:var(--ink);border-color:var(--ink);color:var(--bg)}\
.gd-ball{position:absolute;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;background:#fff;opacity:0;box-shadow:0 0 0 0 rgba(255,255,255,.5),0 8px 26px rgba(0,0,0,.45);pointer-events:none}\
.gd-ring{position:absolute;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:3px solid #fff;opacity:0;pointer-events:none}\
.gd.live .gd-ball,.gd.live .gd-ring,.gd.live .gd-pill{opacity:0!important}\
.gd-card{position:absolute;left:50%;bottom:calc(36px + env(safe-area-inset-bottom,0px));width:min(320px,calc(100% - 128px));transform:translateX(-50%);padding:16px 16px 14px;border-radius:16px;background:var(--card);border:1px solid var(--line);box-shadow:0 14px 34px var(--shadow);text-align:center;pointer-events:auto}\
.gd-card b{display:block;font-size:1.02rem}\
.gd-card p{margin:6px 0 0;color:var(--mute);font-size:.9rem;min-height:2.6em}\
.gd-act{display:flex;gap:8px;justify-content:center;margin-top:12px}\
';

  /* ---------------- setup ---------------- */
  function init(host) {
    H = host;
    var st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    rail = document.createElement('div'); rail.className = 'rail'; rail.setAttribute('aria-hidden', 'true');
    ball = document.createElement('i'); ball.className = 'ball'; rail.append(ball);
    document.body.append(rail);
    ['l', 'r'].forEach(function (side) {
      var e = document.createElement('div'); e.className = 'edge ' + side; e.setAttribute('aria-hidden', 'true');
      bindEdge(e, side); document.body.append(e); edges.push(e);
    });
    bindDock();
    window.addEventListener('resize', function () { if (demoS) drawDim() });
  }
  /* show the edges only where a list exists (Home, inside a book) and only while the switch is on */
  function sync() {
    if (!H) return;
    document.documentElement.classList.toggle('rail-on', !!(H.on() && H.list()));
  }

  /* ---------------- edge rail ---------------- */
  function bindEdge(el, side) {
    var st = null;
    el.addEventListener('touchstart', function (ev) {
      if (st || ev.touches.length !== 1 || !H.on() || !H.list()) return;
      var t = ev.touches[0];
      st = { side: side, x: t.clientX, y: t.clientY, y0: t.clientY, open: false, sel: 0, p0: 0, moved: false, ox: t.clientX, oy: t.clientY };
      var me = st;
      st.timer = setTimeout(function () { if (st === me) railOpen(st) }, HOLD);
    }, { passive: true });
    el.addEventListener('touchmove', function (ev) {
      if (!st) return;
      var t = ev.touches[0];
      if (!st.open) { if (Math.hypot(t.clientX - st.ox, t.clientY - st.oy) > 10) { clearTimeout(st.timer); st = null } return }
      ev.preventDefault(); railMove(st, t.clientY);
    }, { passive: false });
    function end(ev) {
      if (!st) return;
      clearTimeout(st.timer);
      var s = st; st = null;
      if (s.open) {
        if (ev.cancelable) ev.preventDefault();
        railClose(s, ev.type === 'touchend');
      } else if (ev.type === 'touchend') {
        /* a quick tap: hand it to whatever sits under the edge */
        var t = ev.changedTouches[0];
        el.style.pointerEvents = 'none';
        var u = document.elementFromPoint(t.clientX, t.clientY);
        el.style.pointerEvents = '';
        if (u && u.click) { if (ev.cancelable) ev.preventDefault(); u.click() }
      }
    }
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    el.addEventListener('contextmenu', function (e) { e.preventDefault() });
  }
  function railList() { return H.list() }
  function stepFor(L) {
    if (L.kind !== 'chapters') return RAILP / RAILG;
    var n = L.items.length;
    return Math.max(CHMIN, Math.min(CHSTEP, CHSTEP * Math.pow(4 / Math.max(1, n - 1), .65)));
  }
  function railOpen(st) {
    var L = railList(); if (!L) { railSt = null; return }
    st.L = L; st.step = stepFor(L);
    st.p0 = L.at; st.sel = L.at; st.open = true; railLive = true; railSt = st;
    rail.style.cssText = L.style || '';
    rail.innerHTML = '';
    st.els = L.items.map(function (it) {
      var d = document.createElement('div'); d.className = 'rl'; d.textContent = it.label;
      if (it.style) d.style.cssText = it.style;
      rail.append(d); return d;
    });
    rail.append(ball);
    ball.style.setProperty('--ac', L.color(L.at));
    if (demoS) demoS.el.classList.add('live');
    railPaint(st, st.y0, true);
    rail.classList.add('on');
    if (navigator.vibrate) navigator.vibrate(15);
    H.sfx.open();
  }
  function railPaint(st, y, first) {
    var L = st.L, n = L.items.length, off = (y - st.y0) / st.step;
    var pos = Math.max(0, Math.min(n - 1, st.p0 + off));
    var sel = Math.round(pos);
    var edgeX = st.side === 'l' ? 28 : innerWidth - 28;
    ball.style.left = edgeX + 'px'; ball.style.top = y + 'px';
    var x = st.side === 'l' ? 88 : innerWidth - 88;
    st.els.forEach(function (d, k) {
      var top = y + (k - pos) * RAILP - 24;
      d.style.top = top + 'px';
      if (st.side === 'l') { d.style.left = x + 'px'; d.style.right = ''; d.style.transformOrigin = 'left center' }
      else { d.style.right = (innerWidth - x) + 'px'; d.style.left = ''; d.style.transformOrigin = 'right center' }
      var dist = Math.abs(k - pos), sc = Math.max(.7, 1 - dist * .14);
      d.style.transform = 'scale(' + sc + ')';
      d.style.opacity = String(Math.max(.15, 1 - dist * .38));
      d.classList.toggle('sel', k === sel);
    });
    if (sel !== st.sel) {
      st.sel = sel; st.moved = true;
      ball.style.setProperty('--ac', L.color(sel));
      if (navigator.vibrate) navigator.vibrate(8);
      H.sfx.tick();
    }
  }
  function railMove(st, y) { st.y = y; railPaint(st, y) }
  function railClose(st, commit) {
    rail.classList.remove('on'); railLive = false; railSt = null;
    if (demoS) demoS.el.classList.remove('live');
    var L = st.L, picked = false;
    if (commit && L) {
      if (L.kind === 'chapters') { if (st.sel !== L.current && (st.sel !== st.p0 || st.moved)) { H.pick('chapters', st.sel); picked = true } }
      else if (st.sel !== L.at) { H.pick('subjects', st.sel); picked = true }
    }
    if (commit && demoS) demoRailUsed();
  }

  /* ---------------- nav bar: hold a tab and slide ---------------- */
  function bindDock() {
    var dock = H.dock, st = null;
    dock.addEventListener('touchstart', function (ev) {
      if (st || !H.on() || ev.touches.length !== 1) return;
      var tab = ev.target.closest('.tab'); if (!tab) return;
      var t = ev.touches[0];
      st = { ox: t.clientX, oy: t.clientY, on: false, key: tab.dataset.tab };
      var me = st;
      st.timer = setTimeout(function () { if (st === me) dragStart(st) }, NAVHOLD);
    }, { passive: true });
    dock.addEventListener('touchmove', function (ev) {
      if (!st) return;
      var t = ev.touches[0];
      if (!st.on) { if (Math.hypot(t.clientX - st.ox, t.clientY - st.oy) > 10) { clearTimeout(st.timer); st = null } return }
      ev.preventDefault(); dragMove(st, t.clientX);
    }, { passive: false });
    function end(ev) {
      if (!st) return;
      clearTimeout(st.timer);
      var s = st; st = null;
      if (!s.on) return;
      if (ev.cancelable) ev.preventDefault();
      dock.classList.remove('drag');
      var commit = ev.type === 'touchend';
      var go = commit && (s.sel !== H.current() || (s.sel === 'home' && H.inBook()));
      if (go) H.go(s.sel); else H.preview(H.current());
    }
    dock.addEventListener('touchend', end);
    dock.addEventListener('touchcancel', end);
    function dragStart(s) {
      s.on = true; s.sel = s.key;
      s.zones = [].slice.call(dock.querySelectorAll('.tab')).map(function (a) { var r = a.getBoundingClientRect(); return { key: a.dataset.tab, cx: r.left + r.width / 2 } });
      dock.classList.add('drag');
      H.preview(s.sel);
      if (navigator.vibrate) navigator.vibrate(12);
      H.sfx.tick();
    }
    function dragMove(s, x) {
      var best = s.zones[0];
      s.zones.forEach(function (z) { if (Math.abs(x - z.cx) < Math.abs(x - best.cx)) best = z });
      if (best.key !== s.sel) {
        s.sel = best.key; H.preview(best.key);
        if (navigator.vibrate) navigator.vibrate(8);
        H.sfx.tick();
      }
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
    if (!H || demoS) { if (opts.onClose) opts.onClose(); return }
    if (!H.on()) { if (opts.onClose) opts.onClose(); return }
    var go = function () { start(opts) };
    if (H.list && (!H.list() || H.list().kind !== 'subjects')) { H.home(); setTimeout(go, 450) } else go();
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
    var items = (H.list() && H.list().items.map(function (i) { return i.label })) || ['Quants', 'LRDI', 'VARC'];
    var at = H.list() ? H.list().at : 0;
    var el = document.createElement('div'); el.className = 'gd';
    el.innerHTML = '<svg class="gd-dim" aria-hidden="true"></svg><div class="gd-mid"></div><div class="gd-pills"></div><i class="gd-ring"></i><i class="gd-ball"></i>' +
      '<div class="gd-card" role="dialog" aria-label="Edge gesture"><b>Switch from the edge</b><p class="gd-m"></p><div class="gd-act"><button class="btn gd-skip" type="button">Skip</button><button class="btn solid gd-ok" type="button">Got it</button></div></div>';
    document.body.append(el);
    var pills = items.map(function (t) { var p = document.createElement('div'); p.className = 'gd-pill'; p.textContent = t; el.querySelector('.gd-pills').append(p); return p });
    demoS = { el: el, svg: el.querySelector('.gd-dim'), opts: opts, raf: 0, t0: 0, closing: false, loop: -1 };
    document.documentElement.classList.add('gd-on');
    drawDim();
    requestAnimationFrame(function () { el.classList.add('in') });
    var ballEl = el.querySelector('.gd-ball'), ringEl = el.querySelector('.gd-ring'), msg = el.querySelector('.gd-m');
    var DUR = 6400;
    function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2 }
    function frame(now) {
      if (!demoS || demoS.closing) return;
      if (!demoS.t0) demoS.t0 = now;
      var t = RM ? 2400 : (now - demoS.t0) % DUR, loop = RM ? 0 : Math.floor((now - demoS.t0) / DUR);
      var left = loop % 2 === 0, W = innerWidth, Hh = innerHeight, cy = Hh * .45, ex = left ? 28 : W - 28;
      var dy = 0, bo = 0, bs = 1, ro = 0, rs = 1, po = 0, phase = 0;
      if (t < 900) { phase = 0; var k = t / 900; bo = Math.min(1, k * 4); bs = 1 - .12 * ease(k); ro = (1 - k) * .9; rs = 1 + k * .9 }
      else if (t < 1300) { phase = 1; bo = 1; bs = .88; po = (t - 900) / 400 }
      else if (t < 4300) {
        phase = 2; bo = 1; bs = .88; po = 1;
        var k2 = (t - 1300) / 3000;
        dy = k2 < .33 ? -ease(k2 / .33) * 78 : k2 < .83 ? -78 + ease((k2 - .33) / .5) * 156 : 78 - ease((k2 - .83) / .17) * 78;
      } else if (t < 5400) { phase = 3; bo = Math.max(0, 1 - (t - 4300) / 700); bs = .88; po = 1 - Math.max(0, (t - 4900) / 500) }
      else { phase = 3; bo = 0; po = 0 }
      var y = cy + dy, n = items.length, step = 28;
      var pos = Math.max(0, Math.min(n - 1, at + dy / step)), sel = Math.round(pos);
      ballEl.style.left = ex + 'px'; ballEl.style.top = y + 'px'; ballEl.style.opacity = String(bo); ballEl.style.transform = 'scale(' + bs + ')';
      ringEl.style.left = ex + 'px'; ringEl.style.top = y + 'px'; ringEl.style.opacity = String(ro); ringEl.style.transform = 'scale(' + rs + ')';
      pills.forEach(function (p, i) {
        p.style.top = (y + (i - pos) * RAILP - 24) + 'px';
        if (left) { p.style.left = '88px'; p.style.right = '' } else { p.style.right = '88px'; p.style.left = '' }
        var dist = Math.abs(i - pos);
        p.style.opacity = String(po * Math.max(.15, 1 - dist * .38));
        p.style.transform = 'scale(' + Math.max(.7, 1 - dist * .14) + ')';
        p.style.transformOrigin = left ? 'left center' : 'right center';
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
    demoS.msgI = -1; var m = demoS.el.querySelector('.gd-m'); m.textContent = 'That is it. You have got it.';
    cancelAnimationFrame(demoS.raf);
    demoS.closing = true;
    setTimeout(function () { finish(true) }, 900);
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
