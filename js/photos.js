// Photography page: full-screen viewer (previous/next within the open view, arrow keys, swipe, Escape),
// a jump back to the top whenever a panel or tile opens another view, and the panel video's play/pause.
(function () {
  window.addEventListener('hashchange', function () { close(); window.scrollTo(0, 0); syncVideo(); });
  if (location.hash) window.scrollTo(0, 0);

  // a panel video plays only while the panels are on screen, and stays a still for people who ask for less motion
  // the open view, from the address (on first load :target only matches after the scripts have run)
  function openView() { var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); return el && el.classList.contains('gal-view') ? el : null; }
  var vids = document.querySelectorAll('.gal-home video');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function syncVideo() {
    var home = !openView();
    Array.prototype.forEach.call(vids, function (v) {
      if (!v.parentNode) return;   // already swapped for the moving picture
      if (home && !still) {
        var p = v.play();
        if (p && p.catch) p.catch(function (e) { if (e && (e.name === 'NotAllowedError' || e.name === 'NotSupportedError')) movingPicture(v); });
      } else v.pause();
    });
  }
  // Phones can refuse to start any video by themselves (iPhones do it to save power or when hot). An animated picture is not held back,
  // so the same loop takes the video's place: the still first, then the moving one once it has loaded. The panel stays a plain link.
  // The video tag has no autoplay attribute on purpose: with it, iPhones draw a play button over a video they refuse to start.
  function movingPicture(v) {
    var src = v.getAttribute('data-moving'); if (!src || !v.parentNode) return;
    var pic = document.createElement('img'); pic.alt = ''; pic.src = v.poster;
    v.parentNode.replaceChild(pic, v);
    v.removeAttribute('src'); v.load();   // stop fetching the video
    var full = new Image(); full.onload = function () { pic.src = src; }; full.src = src;
  }
  syncVideo();

  // justified rows: a short last row may not stand taller than the row above it (wider screens only; phones keep it full width)
  function balance() {
    var v = openView(); if (!v) return;
    Array.prototype.forEach.call(v.querySelectorAll('.photos'), function (g) {
      var ph = Array.prototype.slice.call(g.children), rows = [];
      ph.forEach(function (f) { f.style.maxWidth = ''; });
      if (window.innerWidth <= 560) return;
      ph.forEach(function (f) { var r = rows[rows.length - 1]; if (!r || r.t !== f.offsetTop) rows.push(r = { t: f.offsetTop, els: [] }); r.els.push(f); });
      if (rows.length < 2) return;
      var last = rows[rows.length - 1].els, h = rows[rows.length - 2].els[0].offsetHeight;
      if (last[0].offsetHeight > h) last.forEach(function (f) { f.style.maxWidth = (parseFloat(f.style.getPropertyValue('--r')) * h) + 'px'; });
    });
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(balance, 120); });
  window.addEventListener('hashchange', balance);
  window.addEventListener('load', balance);
  balance();

  var icon = function (d) { return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var pv = document.createElement('div');
  pv.className = 'pv'; pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-modal', 'true'); pv.setAttribute('aria-label', 'Photo viewer');
  pv.innerHTML = '<span class="pv-count"></span><img alt="">' +
    '<button type="button" class="pv-prev" aria-label="Previous photo">' + icon('M10 3L5 8l5 5') + '</button>' +
    '<button type="button" class="pv-next" aria-label="Next photo">' + icon('M6 3l5 5-5 5') + '</button>' +
    '<button type="button" class="pv-close" aria-label="Close">' + icon('M4 4l8 8M12 4l-8 8') + '</button>';
  document.body.appendChild(pv);
  var img = pv.querySelector('img'), count = pv.querySelector('.pv-count');
  var prev = pv.querySelector('.pv-prev'), next = pv.querySelector('.pv-next');
  var links = [], cur = 0, lastFocus = null, inerted = [];

  function show(i) {
    cur = (i + links.length) % links.length;
    var a = links[cur], t = a.querySelector('img');
    img.src = a.href; img.alt = t ? t.alt : '';
    count.textContent = (cur + 1) + ' / ' + links.length;
    if (links.length > 1) (new Image()).src = links[(cur + 1) % links.length].href;   // preload the next one
  }
  function open(a) {
    links = Array.prototype.slice.call(a.closest('.photos').querySelectorAll('.ph a'));
    prev.hidden = next.hidden = links.length < 2;
    lastFocus = a; show(links.indexOf(a));
    pv.classList.add('open'); document.body.style.overflow = 'hidden';
    Array.prototype.forEach.call(document.body.children, function (el) { if (el !== pv && !el.inert && el.tagName !== 'SCRIPT') { el.inert = true; el.setAttribute('aria-hidden', 'true'); inerted.push(el); } });
    pv.querySelector('.pv-close').focus();
  }
  function close() {
    if (!pv.classList.contains('open')) return;
    pv.classList.remove('open'); img.removeAttribute('src'); document.body.style.overflow = '';
    inerted.forEach(function (el) { el.inert = false; el.removeAttribute('aria-hidden'); }); inerted = [];
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.photos .ph a');
    if (a) { e.preventDefault(); open(a); }
  });
  prev.addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
  next.addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
  pv.querySelector('.pv-close').addEventListener('click', close);
  pv.addEventListener('click', function (e) { if (e.target === pv) close(); });
  document.addEventListener('keydown', function (e) {
    if (!pv.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && links.length > 1) show(cur - 1);
    else if (e.key === 'ArrowRight' && links.length > 1) show(cur + 1);
    else if (e.key === 'Tab') {   // keep focus on the viewer's buttons
      var b = Array.prototype.filter.call(pv.querySelectorAll('button'), function (el) { return !el.hidden; });
      var k = b.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); b[b.length - 1].focus(); } else if (!e.shiftKey && k === b.length - 1) { e.preventDefault(); b[0].focus(); }
    }
  });
  var x0 = null;
  pv.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  pv.addEventListener('touchend', function (e) {
    if (x0 === null || links.length < 2) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  });
})();
