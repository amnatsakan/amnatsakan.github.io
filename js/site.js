// amnats.me: nav shadow, scroll reveal, lightbox, reduced-motion video handling
(function () {
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    // Homepage: the nav name only appears once the big name in the hero has scrolled away
    var heroName = document.querySelector('.hero-name');
    if (heroName && 'IntersectionObserver' in window) {
      nav.classList.add('brand-off');
      new IntersectionObserver(function (e) { nav.classList.toggle('brand-off', e[0].isIntersecting); }, { rootMargin: '-64px 0px 0px 0px' }).observe(heroName);
    }
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal on scroll
  var items = document.querySelectorAll('.rv');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // Autoplay videos only while visible; never for reduced motion (data-loop marks a decorative loop: it stays on its poster, without controls)
  var vids = document.querySelectorAll('video[data-auto],video[data-loop]');
  vids.forEach(function (v) { v.muted = true; v.playsInline = true; });
  if (reduce) { vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = v.hasAttribute('data-auto'); }); }
  else if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function(){}); } else { e.target.pause(); } });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vo.observe(v); });
  }

  // Homepage tiles (data-hover): a still until the pointer is over the tile, then the loop plays; back to the still on leave.
  // Touch screens and reduced motion keep the still.
  var hov = document.querySelectorAll('video[data-hover]');
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  hov.forEach(function (v) {
    v.muted = true; v.playsInline = true;
    if (reduce || !canHover) return;
    var box = v.closest('a') || v;
    var on = function () { var p = v.play(); if (p && p.catch) p.catch(function(){}); };
    var off = function () { v.pause(); try { v.currentTime = 0; } catch (e) {} };
    box.addEventListener('mouseenter', on); box.addEventListener('focus', on);
    box.addEventListener('mouseleave', off); box.addEventListener('blur', off);
  });
  if (!reduce && canHover && hov.length) {   // fetch the loops once the page has settled, so hovering starts at once
    window.addEventListener('load', function () { setTimeout(function () { hov.forEach(function (v) { v.preload = 'auto'; v.load(); }); }, 1200); });
  }

  // Lightbox for figures marked data-zoom
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button type="button" aria-label="Close">&times;</button><div class="lb-media"></div><p></p>';
  document.body.appendChild(lb);
  var slot = lb.querySelector('.lb-media'), cap = lb.querySelector('p');
  var closeBtn = lb.querySelector('button'), lastFocus = null, inerted = [];
  lb.setAttribute('aria-label', 'Enlarged figure');
  function close() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open'); slot.innerHTML = ''; document.body.style.overflow = '';
    inerted.forEach(function (el) { el.inert = false; el.removeAttribute('aria-hidden'); }); inerted = [];
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  lb.addEventListener('click', function (e) { if (e.target.tagName !== 'VIDEO') close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {   // keep focus inside the lightbox (backup for browsers without inert)
      var f = Array.prototype.filter.call(lb.querySelectorAll('button,video[controls]'), function (el) { return el.offsetParent !== null; });
      if (!f.length) return; var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } else if (i < 0) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.querySelectorAll('[data-zoom]').forEach(function (fig) {
    fig.setAttribute('tabindex', '0');
    var open = function () {
      var img = fig.querySelector('img'), vid = fig.querySelector('video');
      slot.innerHTML = '';
      if (vid) {
        var v = document.createElement('video');
        v.src = vid.currentSrc || vid.querySelector('source').src; v.controls = true; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
        slot.appendChild(v);
      } else if (img) {
        var i = document.createElement('img'); i.src = img.currentSrc || img.src; i.alt = img.alt; slot.appendChild(i);
      }
      var fc = fig.querySelector('figcaption');
      cap.textContent = fc ? fc.textContent : '';
      lastFocus = document.activeElement;
      lb.classList.add('open'); document.body.style.overflow = 'hidden';
      Array.prototype.forEach.call(document.body.children, function (el) { if (el !== lb && !el.inert && el.tagName !== 'SCRIPT') { el.inert = true; el.setAttribute('aria-hidden', 'true'); inerted.push(el); } });
      closeBtn.focus();
    };
    fig.addEventListener('click', open);
    fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
})();
