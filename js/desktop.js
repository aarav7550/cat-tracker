/* "Made for phones" note. Shown on desktop-type devices (the main pointer is a mouse), and again every 7 days.
   Both index.html and app.html load this file; the shared timestamp means whichever page opens first shows it.
   To test on a phone or in a mobile emulator, add ?desktop to the address. */
(function () {
  var KEY = 'pt-desk', WEEK = 7 * 24 * 3600 * 1000;
  var force = /[?&]desktop(&|=|$)/.test(location.search);
  var fine = false; try { fine = matchMedia('(pointer: fine)').matches; } catch (e) {}
  if (!fine && !force) return;
  var last = 0; try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
  if (!force && Date.now() - last < WEEK) return;

  var css = document.createElement('style');
  css.textContent =
    '.dk{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.5);opacity:0;transition:opacity .25s}' +
    '.dk.on{opacity:1}' +
    '.dk-c{width:min(420px,100%);padding:22px;border-radius:16px;background:var(--bg,#fff);color:var(--ink,#14181d);border:1px solid var(--line,#e1e5ea);box-shadow:0 20px 60px rgba(0,0,0,.35);transform:translateY(12px);transition:transform .25s}' +
    '.dk.on .dk-c{transform:none}' +
    '.dk-c h2{margin:0 0 8px;font-size:1.15rem}' +
    '.dk-c p{margin:0 0 18px;color:var(--mute,#5d6875);line-height:1.5}' +
    '.dk-c button{float:right;padding:9px 18px;border:0;border-radius:10px;background:var(--ink,#14181d);color:var(--bg,#fff);font:600 .95rem/1 inherit;font-family:inherit;cursor:pointer}';
  document.head.appendChild(css);

  function show() {
    /* index.html hides itself while it redirects a returning user to the app: do not count the week on a page nobody sees */
    if (getComputedStyle(document.documentElement).display === 'none') return;
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    var d = document.createElement('div');
    d.className = 'dk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Best on a phone');
    d.innerHTML = '<div class="dk-c"><h2>Best on your phone</h2>' +
      '<p>CAT Tracker is made mainly for mobile and has not been tested on desktop, so expect some bugs here.</p>' +
      '<button type="button">Got it</button></div>';
    function close() { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 300); }
    d.querySelector('button').onclick = close;
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
    document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('on'); d.querySelector('button').focus(); }); });
  }
  if (document.body) show(); else addEventListener('DOMContentLoaded', show);
})();
