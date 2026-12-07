// Implant page: loads the 3D model when it comes near the viewport, and the hover layer of the line charts
(function () {
  // 3D model: about 300 KB gzipped, so it waits until the reader scrolls towards it
  var s = document.getElementById('v3d');
  if (s) {
    var done = false;
    var load = function () {
      if (done) return; done = true;
      ['js/implant-mesh.js', 'js/three-core.js', 'js/implant-viewer.js'].forEach(function (src) {
        var e = document.createElement('script'); e.src = src; e.async = false; document.body.appendChild(e);
      });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '600px 0px' });
      io.observe(s);
    } else { load(); }
  }

  // Line charts: crosshair and tooltip on hover, touch and arrow keys
  document.querySelectorAll('.lc').forEach(function (fig) {
    var pts = JSON.parse(fig.getAttribute('data-pts')), g = fig.getAttribute('data-g').split(',').map(Number);
    var x0 = +fig.getAttribute('data-x0'), x1 = +fig.getAttribute('data-x1'), fmt = fig.getAttribute('data-fmt');
    var ML = g[0], MR = g[1], MT = g[2], MB = g[3], W = g[4], H = g[5], YMAX = g[6], PW = W - ML - MR, PH = H - MT - MB;
    var svg = fig.querySelector('svg'), cross = svg.querySelector('.cross'), hov = svg.querySelector('.hov'), tip = fig.querySelector('.tip');
    var idx = pts.length - 1, focused = false;
    function show(i) {
      idx = Math.max(0, Math.min(pts.length - 1, i));
      var p = pts[idx], X = ML + (p[0] - x0) / (x1 - x0) * PW, Y = MT + PH - Math.min(YMAX, p[1]) / YMAX * PH;
      cross.setAttribute('x1', X); cross.setAttribute('x2', X); cross.setAttribute('visibility', 'visible');
      hov.setAttribute('cx', X); hov.setAttribute('cy', Y); hov.setAttribute('visibility', 'visible');
      var when = fmt === 'ins' ? Math.round(p[0] * 100) + '% of the way in' : p[0].toFixed(1) + ' s after the peak';
      tip.innerHTML = '<b>' + p[1].toFixed(1) + ' N</b> mean, SD ' + p[2].toFixed(1) + '<span>' + when + '</span>';
      tip.hidden = false;
      var r = svg.getBoundingClientRect(), f = fig.getBoundingClientRect(), k = r.width / W, half = tip.offsetWidth / 2;
      var left = Math.max(half, Math.min(f.width - half, r.left - f.left + X * k));
      tip.style.left = left + 'px'; tip.style.top = (r.top - f.top + Y * k - 12) + 'px';
    }
    function hide() { cross.setAttribute('visibility', 'hidden'); hov.setAttribute('visibility', 'hidden'); tip.hidden = true; }
    function fromPointer(e) {
      var r = svg.getBoundingClientRect(), v = x0 + ((e.clientX - r.left) / r.width * W - ML) / PW * (x1 - x0), best = 0, d = Infinity;
      for (var i = 0; i < pts.length; i++) { var q = Math.abs(pts[i][0] - v); if (q < d) { d = q; best = i; } }
      show(best);
    }
    svg.addEventListener('pointermove', fromPointer);
    svg.addEventListener('pointerdown', fromPointer);
    svg.addEventListener('pointerleave', function () { if (!focused) hide(); });
    svg.addEventListener('focus', function () { focused = true; show(idx); });
    svg.addEventListener('blur', function () { focused = false; hide(); });
    svg.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowRight') show(idx + step); else if (e.key === 'ArrowLeft') show(idx - step);
      else if (e.key === 'Home') show(0); else if (e.key === 'End') show(pts.length - 1); else return;
      e.preventDefault();
    });
  });
})();
