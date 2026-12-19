/* js/tour.js: guided tour on the real screens, demo mode only (loaded by app.js when the page is app.html?demo).
   It talks to the app through window.PT. The tour styles are injected below, so style.css stays untouched. */
(function () {
  var st = document.createElement('style');
  st.textContent = ':root{--ease:cubic-bezier(.2,.7,.2,1)}/* guided tour */\n.tr{position:fixed;inset:0;z-index:9000;pointer-events:none;transition:opacity .25s}\n.tr.out{opacity:0}\n.tr.out .tr-b{pointer-events:none}\n.tr-b{position:fixed;display:block;pointer-events:auto;touch-action:none}\n.tr-hole{position:fixed;pointer-events:none;box-shadow:0 0 0 9999px rgba(0,0,0,.75);outline:2px solid rgba(255,255,255,.9);transition:outline-color .25s}\n.tr-hole.move{transition:left .35s var(--ease),top .35s var(--ease),width .35s var(--ease),height .35s var(--ease),border-radius .35s,outline-color .25s}\n.tr-hole::before,.tr-hole::after{content:"";display:none;position:absolute;inset:-4px;border-radius:inherit;border:2px solid #fff;opacity:0;animation:trp 1.9s ease-out infinite}\n.tr-hole::before{animation-delay:.95s}\n.tr.ring .tr-hole::before,.tr.ring .tr-hole::after{display:block}\n.tr.press .tr-hole,.tr.idle .tr-hole{outline-color:transparent;transition:none}\n.tr.press .tr-hole::before,.tr.press .tr-hole::after,.tr.idle .tr-hole::before,.tr.idle .tr-hole::after{display:none}\n@keyframes trp{from{inset:-4px;opacity:.8}to{inset:-38px;opacity:0}}\n.tr-card,.tr-wc{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:14px 16px;box-shadow:0 14px 40px var(--shadow)}\n.tr-card{position:fixed;left:12px;right:12px;max-width:440px;margin:0 auto;pointer-events:auto;touch-action:none;transition:opacity .25s}\n.tr-card.mv{transition:opacity .25s,top .35s var(--ease)}\n.tr-card.wait{opacity:0;pointer-events:none;transition:opacity .25s}\n.tr-ctl{display:flex;gap:10px}\n.tr-card.top{top:calc(58px + env(safe-area-inset-top,0px))}\n.tr-card.bot{bottom:calc(14px + env(safe-area-inset-bottom,0px))}\n@keyframes trin{from{opacity:0;transform:translateY(10px)}}\n.tr-card.shake{animation:trs .3s}\n@keyframes trs{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}\n.tr-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}\n.tr-n{font-size:.78rem;color:var(--mute);font-family:var(--numf);font-variant-numeric:tabular-nums}\n.tr-skip{background:none;border:0;color:var(--mute);font-weight:600;font-size:.86rem;padding:6px 4px}\n.tr-title{display:block;font-weight:700;font-size:1.02rem;margin-bottom:3px}\n.tr-msg{margin:0;font-size:.95rem;line-height:1.4;color:var(--mute)}\n.tr-foot{display:flex;justify-content:space-between;align-items:center;margin-top:10px;min-height:30px}.tr-fr{display:flex;align-items:center;gap:6px}.tr-nav{display:none}\n.tr-nav.on{display:block}\n.tr-nav .btn{padding:6px 16px;font-size:.88rem}\n.tr-nav .btn.solid{background:var(--ink)!important}\n.tr-skip.off{display:none}\n.tr-sk{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:12px;pointer-events:auto;touch-action:none;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.35);color:rgba(255,255,255,.85);border-radius:999px;padding:6px 13px;font-size:.8rem;font-weight:600}\n.tr-act{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}\n.tr-wel{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.75);touch-action:none;animation:trf .35s both;transition:opacity .25s}\n.tr-wel.out{opacity:0;pointer-events:none}\n@keyframes trf{from{opacity:0}}\n.tr-wc{width:100%;max-width:380px;padding:20px;animation:trin .4s var(--ease) .1s backwards}\n.tr-wc h2{font-size:1.25rem;margin:0 0 6px;color:var(--ink)}\n.tr-wc p{margin:0;color:var(--mute);font-size:.95rem;line-height:1.45}\n.tr-wc .tr-act{margin-top:18px}\n.tr-wc .btn{flex:none;padding:8px 16px;font-size:.9rem;background:var(--bg)}\n.tr-wc .btn.solid{flex:none;background:var(--ink)!important}\n';
  document.head.appendChild(st);
})();
(function () {
  var PT = window.PT, SEED = window.DEMO_SEED, P = 4, LRDI = SEED.tour.book, TC = SEED.tour.ch;
  var bookName = function () { return PT.BOOKS.filter(function (b) { return b.id === LRDI; })[0].name; };
  var subjIdx = function () { return PT.SUBJ.map(function (s) { return s.id; }).indexOf(SEED.subject); };
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var ag = function (i) { return $$('#main .ag')[i]; };
  var mixEl = function () { var s = $('#main section'); return s && s.querySelector('.mix'); };
  var chOpen = function () { return !!$('.ch.open[data-ci="' + TC + '"]'); };
  var chPrac = function () { return PT.prac.ch[LRDI][TC]; };
  var grp = function (i) { return $$('.ch.open [data-set="0"] .gx')[i]; };
  /* the questions the tour uses; if the open chapter has no such unit, the old first-single / first-box picks are used */
  var single = function () {
    return $$('.ch.open .units>.u[data-k]').filter(function (e) { return e.textContent.trim() === '21'; })[0]
      || $('.ch.open [data-set="0"] .units>.u[data-k]');
  };
  var dashed = function (label, i) {
    return $$('.ch.open .units .gx').filter(function (e) { return e.textContent.replace(/\s/g, '').replace('-', '\u2013') === label; })[0] || grp(i);
  };

  var STEPS = [
    { title: 'Log mixed practice',
      msg: 'Questions from mock tests and mixed sheets are counted under Mixed practice. Tap it, then tap + once for each question you solved. Hold + to add many quickly.',
      page: 'home', el: mixEl,
      settle: true, keep: true,
      snap: function () { return PT.prac.gen.lrdi; },
      ok: function (s) { return PT.prac.gen.lrdi > s.v; } },
    { title: 'Open a book',
      msg: 'Tap ' + bookName() + ' to see its chapters.',
      page: 'home', el: function () { return $('a.card[href="#book-' + LRDI + '"]'); },
      ok: function () { return !!PT.curB && PT.curB.id === LRDI; } },
    { title: 'Open a chapter',
      msg: 'Tap Chapter ' + (TC + 1) + ' to see its questions.',
      page: 'book', el: function () { return $('[data-ch="' + TC + '"]'); },
      ok: chOpen },
    { title: 'Mark a question',
      msg: 'Tap a number to mark that question done.',
      page: 'book', chapter: true,
      el: single,
      ok: function () { var e = single(); return !!e && e.classList.contains('done'); } },
    { title: 'Mark a group',
      msg: 'A dashed box is a puzzle with its questions. Tap it to mark them all at once.',
      page: 'book', chapter: true,
      el: function () { return dashed('19\u201320', 0); },
      ok: function () { var e = dashed('19\u201320', 0); return !!e && e.classList.contains('done'); } },
    { title: 'Long press a dashed box',
      msg: 'Press and hold a dashed box until it opens, then tap a question inside it.',
      page: 'book', chapter: true, hold: true,
      el: function () { return $('.xrow.open .xin') || dashed('22\u201325', 1); },
      ok: function () { return $$('.xrow .xin .u.done').length >= 1; } },
    { title: 'Add practice',
      msg: 'Extra questions you solve on this topic are counted here, apart from the book. Tap + to add one. Hold it to count faster.',
      page: 'book', chapter: true, btnOnly: true,
      el: function () { return $('.ch.open .prow'); },
      settle: true, keep: true,
      snap: chPrac,
      ok: function (s) { return chPrac() >= s.v + 1; } },
    { title: 'See your progress',
      msg: 'Everything you mark is tallied in Analytics. Tap it.',
      dock: true, top: true,
      el: function () { return $('.tab[data-tab="analytics"]'); },
      ok: function () { return PT.page === 'analytics' && !PT.curB; } },
    { title: 'Open a subject',
      msg: 'Tap LRDI to open its chapter list.',
      page: 'analytics', align: 'top', agClosed: true, el: function () { return ag(1); },
      ok: function () { var a = ag(1); return !!a && a.classList.contains('open'); } },
    { title: 'Your numbers',
      msg: 'What you just marked is already counted here.',
      page: 'analytics', agOpen: true, next: true, edge: function () { return ag(1); },
      el: function () {
        var c = $('.ag.open .agr.cols'), r = $$('.ag.open .agr:not(.cols)');
        return c && r.length >= 3 ? [c, r[0], r[1], r[2]] : ag(1);
      } },
    { title: 'You are ready',
      msg: 'That is the tour. The demo data resets when you finish, then you try the edge gesture yourself.',
      next: true, last: true }
  ];

  var step = -1, raf = 0, busy = false, pressed = false, shown = false, timer = 0;
  var navAt = 0, actAt = 0, scrollAt = 0, placed = false, lastEl = null, internal = false;
  var stableN = 0, pt = 0, pb = 0, darkSince = 0;
  var root, H, B, card;

  /* ---- no scrolling while the tour or the welcome card is open ---- */
  function locked() { return !!(root || $('.tr-wel')); }
  function stop(e) { if (locked() && e.cancelable) e.preventDefault(); }
  document.addEventListener('touchmove', stop, { passive: false });
  document.addEventListener('wheel', stop, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (locked() && [' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].indexOf(e.key) > -1) e.preventDefault();
  });

  function build() {
    root = document.createElement('div');
    root.className = 'tr idle';
    root.innerHTML = '<i class="tr-b"></i><i class="tr-b"></i><i class="tr-b"></i><i class="tr-b"></i><i class="tr-hole"></i>' +
      '<div class="tr-card bot wait">' +
      '<b class="tr-title"></b><p class="tr-msg"></p>' +
      '<div class="tr-foot"><span class="tr-n"></span><span class="tr-fr"><button type="button" class="tr-skip tr-back">Back</button><span class="tr-nav"><button type="button" class="btn tr-next"></button></span></span></div></div>' +
      '<button type="button" class="tr-sk">Skip demo</button>';
    document.body.appendChild(root);
    B = $$('.tr-b'); H = $('.tr-hole'); card = $('.tr-card');
    $('.tr-sk').onclick = end;
    card.querySelector('.tr-back').onclick = function () { if (step > 0) leave(step - 1, 260); };
    card.querySelector('.tr-next').onclick = function () { if (STEPS[step].last) end(); else leave(step + 1, 260); };
  }

  function go(i) {
    step = i; busy = false; pressed = false; shown = false; lastEl = null; placed = false; stableN = 0;
    darkSince = performance.now();
    var s = STEPS[i]; s.armed = false; s.pre = false;
    root.classList.remove('press', 'ring'); root.classList.add('idle');
    H.classList.remove('move');
    card.querySelector('.tr-n').textContent = (i + 1) + ' / ' + STEPS.length;
    card.querySelector('.tr-title').textContent = s.title;
    card.querySelector('.tr-msg').textContent = s.msg;
    card.querySelector('.tr-back').classList.toggle('off', i === 0);
    card.querySelector('.tr-next').textContent = s.last ? 'Finish' : 'Next';
    card.querySelector('.tr-next').classList.add('solid');
    card.querySelector('.tr-nav').classList.toggle('on', !!s.next);
    card.classList.toggle('top', !!s.top);   /* the tip card stays in one place; only some steps put it on top */
    card.classList.toggle('bot', !s.top);
  }

  function box(i, x, y, w, h) {
    B[i].style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + Math.max(0, w) + 'px;height:' + Math.max(0, h) + 'px';
  }

  /* tap one of the app's own controls for the user (Back moved us somewhere else) */
  function poke(el) { PT.clearHeld(); internal = true; try { el.click(); } finally { internal = false; } }

  /* put the app where this step needs it; false while it is still getting there */
  function ready(s) {
    var now = performance.now();
    if (now - navAt < 650 || now - actAt < 650 || PT.gliding) return false;
    var cur = PT.curB ? (PT.curB.id === LRDI ? 'book' : 'other') : PT.page;
    var hash = { home: '#home', book: '#book-' + LRDI, analytics: '#analytics' }[s.page];
    if (hash && cur !== s.page && !s.armed) { navAt = now; location.hash = hash; return false; }
    if (s.page === 'home' && cur === 'home' && PT.subject() !== subjIdx()) { navAt = now; PT.setSubject(subjIdx()); return false; }
    if (s.page === 'book' && !$('[data-ci="' + TC + '"]')) return false;
    if (s.chapter && !chOpen()) { var r = $('[data-ch="' + TC + '"]'); if (r) { actAt = now; poke(r); } return false; }
    if (s.agOpen) {
      var a = ag(1); if (!a) return false;
      if (!a.classList.contains('open')) { actAt = now; poke(a); return false; }
    }
    if (s.agClosed && !s.armed) {   /* coming back from a later step: close the box that is still open */
      var o = $('#main .ag.open'); if (o) { actAt = now; poke(o); return false; }
    }
    return true;
  }

  /* bring the target into a comfortable place, once */
  function place(r, s) {
    var h = innerHeight, top = (parseFloat(getComputedStyle(document.documentElement).paddingTop) || 0) + 10, c = (r.t + r.b) / 2, dy = 0;
    if (s.align === 'top') dy = r.t - top;
    else if (r.b - r.t > h * 0.5) dy = r.t - top - 50;
    else if (c < h * 0.16 || c > h * 0.5 || r.b > h * 0.66) dy = c - h * 0.34;
    if (Math.abs(dy) > 6) window.scrollBy({ top: dy, behavior: 'smooth' });
  }

  function frame() {
    var s = STEPS[step];
    if (!s) return;
    if (busy) return;   /* step finished: nothing moves until the next step starts */
    var now = performance.now(), isReady = ready(s);
    if (isReady && !s.armed) {   /* remember what was already true, so only a new tap moves on */
      s.armed = true;
      if (s.snap) { s.v = s.snap(); s.cur = s.v; s.chAt = now; }
      s.pre = s.ok ? !!s.ok(s) : false;
      if (s.pre) card.querySelector('.tr-nav').classList.add('on');   /* already done: allow Next */
    }
    var el = isReady && s.el ? s.el() : null, list = !el ? [] : Array.isArray(el) ? el : [el];
    var l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    list.forEach(function (x) {
      if (!x) return;
      var q = x.getBoundingClientRect();
      if (!q.width || !q.height) return;
      l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
    });
    var has = r > l, raw = { t: t, b: b };
    if (s.dock) document.getElementById('dock').classList.remove('hide');

    if (list[0] !== lastEl) {
      lastEl = list[0]; placed = false; scrollAt = now + (shown ? 300 : 80); stableN = 0;
      if (shown) { H.classList.add('move'); clearTimeout(timer); timer = setTimeout(function () { if (H) H.classList.remove('move'); }, 380); }
    }
    if (has && !placed && !pressed && now >= scrollAt && !PT.gliding) {
      placed = true; stableN = 0;
      if (!s.dock) place(raw, s); else { /* dock never scrolls */ }
    }
    if (has) { if (Math.abs(t - pt) < 0.5 && Math.abs(b - pb) < 0.5) stableN++; else stableN = 0; pt = t; pb = b; } else stableN = 0;

    /* each step starts dark: the page settles first, then the spotlight appears on the target */
    if (!shown && has && placed && (stableN >= 6 || now - darkSince > 2500)) { shown = true; root.classList.remove('idle'); }
    if (shown && !has) { shown = false; root.classList.add('idle'); }

    if (has) { l = Math.max(0, l - P); t = Math.max(0, t - P); r = Math.min(innerWidth, r + P); b = Math.min(innerHeight, b + P);
      if (s.edge) { var eg = s.edge(); if (eg) { var eq = eg.getBoundingClientRect(); l = eq.left; r = eq.right; } }   /* touch the box's left and right edges */
      has = r > l && b > t; }

    if (!pressed || s.keep) {
      if (shown && has) {
        var rad = s.edge ? 10 : Math.min(parseFloat(getComputedStyle(list[0]).borderTopLeftRadius) || 10, (b - t) / 2) + P;
        H.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + (r - l) + 'px;height:' + (b - t) + 'px;border-radius:' + rad + 'px';
      } else {   /* no target: everything dark, no dot */
        H.style.cssText = 'left:0;top:0;width:0;height:0';
      }
      /* everything outside the hole swallows taps; info steps and dark moments swallow all of them */
      if (!shown || !has || s.next) {
        box(0, 0, 0, innerWidth, innerHeight); box(1, 0, 0, 0, 0); box(2, 0, 0, 0, 0); box(3, 0, 0, 0, 0);
      } else {
        box(0, 0, 0, innerWidth, t); box(1, 0, b, innerWidth, innerHeight - b);
        box(2, 0, t, l, b - t); box(3, r, t, innerWidth - r, b - t);
      }
    }
    root.classList.toggle('ring', shown && (!pressed || s.keep) && !s.next && !s.pre);
    /* the tip card sits right next to the spotlight (below it, else above it), so the eyes barely move; no room: the old fixed place */
    var tipTop = null;
    card.classList.toggle('mv', H.classList.contains('move'));
    if (shown && has && s.el) {
      var chh = card.offsetHeight, gp = 14;
      if (innerHeight - b - 12 >= chh + gp) tipTop = b + gp;
      else if (t - 52 >= chh + gp) tipTop = t - gp - chh;
    }
    if (tipTop !== null) { card.style.top = tipTop + 'px'; card.style.bottom = 'auto'; }
    else if (!shown || !s.el) { /* keep where it is */ }
    else { card.style.top = ''; card.style.bottom = ''; }
    /* the tip card fades in together with the spotlight */
    card.classList.toggle('wait', !shown && !!s.el && now - darkSince < 1500);

    if (s.armed && s.ok && !s.pre && s.ok(s)) {
      if (s.settle) {   /* counters: wait until the finger is up and the number has stopped changing */
        var cv = s.snap();
        if (cv !== s.cur) { s.cur = cv; s.chAt = now; }
        if (!pressed && now - s.chAt > 400) finish(0);
      } else finish(500);
    }
  }

  /* the step is done: the spotlight goes away at once, then the next step starts */
  function finish(delay) { leave(step + 1, Math.max(delay, 260)); }
  /* leaving a step: spotlight and hint fade out together, then the next step starts */
  function leave(to, delay) {
    busy = true;
    card.classList.add('wait');
    root.classList.add('idle'); root.classList.remove('ring');
    H.style.cssText = 'left:0;top:0;width:0;height:0';
    box(0, 0, 0, innerWidth, innerHeight); box(1, 0, 0, 0, 0); box(2, 0, 0, 0, 0); box(3, 0, 0, 0, 0);
    var me = step;
    setTimeout(function () { if (root && me === step && to >= 0 && to < STEPS.length) go(to); }, delay);
  }

  function loop() { frame(); raf = requestAnimationFrame(loop); }

  /* what happens after the tour: the edge-gesture practice always follows, whether the tour was finished or skipped.
     A replay that started from the real app then returns there. */
  function afterTour() {
    setTimeout(function () {
      var fin = false;
      /* the whole tutorial is over: show the sign-in card again. The Home page is rendered again too, because the
         card is only built when Home is drawn, so a card that was hidden from the first paint would never come back. */
      function done(redraw) {
        if (fin) return; fin = true;
        document.documentElement.classList.remove('demo-intro');
        if (redraw && !PT.flags.FROM_APP && PT.page === 'home' && !PT.curB) {
          PT.rerender();
          if (window.Gestures && Gestures.sync) Gestures.sync();
        }
      }
      setTimeout(function () { done(false); }, 30000);   /* safety: never keep the card hidden if the gesture demo does not report back */
      window.Gestures.demo({ onClose: function () { done(true); if (PT.flags.FROM_APP) location.href = 'app.html'; } });
    }, 520);
  }

  function end() {
    cancelAnimationFrame(raf);
    var r = root; root = null; step = -1;
    document.documentElement.classList.remove('touring');
    if (r) { r.classList.add('out'); setTimeout(function () { r.remove(); }, 300); }
    PT.reset();   /* back to the sample progress, and back to the start subject */
    if (PT.curB || PT.page !== 'home') location.hash = '#home';   /* the app's own page change animates */
    else window.scrollTo(0, 0);
    afterTour();
  }

  function start() {
    if (root) return;
    var w = $('.tr-wel'); if (w) { w.classList.add('out'); setTimeout(function () { w.remove(); }, 250); }
    PT.reset();
    document.documentElement.classList.add('touring', 'demo-intro');   /* hides the sign-in card until the tour and the gesture demo are over */
    navAt = actAt = 0;
    build(); go(0); loop();
  }

  function welcome() {
    if (root || $('.tr-wel')) return;
    var w = document.createElement('div');
    w.className = 'tr-wel';
    w.innerHTML = '<div class="tr-wc"><h2>Welcome to CAT Tracker</h2>' +
      '<p>Take a one-minute tour? You will use the real app with demo data. Nothing here is saved.</p>' +
      '<div class="tr-act"><button type="button" class="btn" data-a="no">Not now</button>' +
      '<button type="button" class="btn solid" data-a="go">Start tour</button></div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]');
      if (!a) return;
      try { localStorage.setItem('ptd-tour', '1'); } catch (x) {}
      if (a.dataset.a === 'go') start();
      else { w.classList.add('out'); setTimeout(function () { w.remove(); }, 250); afterTour(); }   /* skipping the tour still shows the gesture demo */
    });
    document.body.appendChild(w);
  }

  /* the moment a finger presses the target the spotlight goes away; it comes back if the tap did not finish the step */
  var relT = 0;
  document.addEventListener('pointerdown', function (e) {
    if (!root || step < 0 || !shown || busy) return;
    var t = e.target;
    if (!t.closest || t.closest('.tr')) return;
    clearTimeout(relT);
    if (pressed) return;
    pressed = true;
    if (STEPS[step].keep) return;   /* counters: the spotlight stays put while + is tapped or held */
    root.classList.add('press');
    H.style.cssText = 'left:0;top:0;width:0;height:0';   /* the taps already in progress still reach the page: the blockers stay as they are */
  }, true);
  function release() {
    if (!pressed) return;
    clearTimeout(relT);
    relT = setTimeout(function () { if (pressed && !busy && root) { pressed = false; root.classList.remove('press'); } }, (STEPS[step] && STEPS[step].keep) ? 60 : 250);
  }
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);

  /* taps that land inside the hole but would do the wrong thing */
  document.addEventListener('click', function (e) {
    if (internal || !root || step < 0) return;
    var s = STEPS[step], t = e.target;
    if (!t.closest || t.closest('.tr')) return;
    var wrong = (s.hold && !$('.xrow.open')) || (s.btnOnly && !t.closest('button'));
    if (!wrong) return;
    e.stopPropagation(); e.preventDefault();
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }, true);

  window.startTour = start;
  var seen = false; try { seen = !!localStorage.getItem('ptd-tour'); } catch (x) {}
  if (PT.flags.FROM_APP) setTimeout(start, 500);          /* replay from the real app: straight into the tour */
  else if (window.TOUR_ON && !seen) setTimeout(welcome, 1000);               /* shows until it has been answered once; Settings > Demo > Guided tour still starts it */
  else setTimeout(function () { window.Gestures.maybeDemo(); }, 900);   /* seen the tour before: the gesture demo shows once */
})();
