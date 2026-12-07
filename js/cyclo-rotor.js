/* Cyclo.html: schematic of one cycloidal rotor. Blades ride a circle; a link from each blade to an offset point sets its pitch.
   The thrust arrow is a simple estimate: each blade's lift is taken as proportional to its angle to the path and summed over one turn. */
(function () {
  var root = document.getElementById('rotor'); if (!root) return;
  var svg = document.getElementById('rotor-svg'), NS = 'http://www.w3.org/2000/svg';
  var R = 120, D = 34, CH = 62, LL = Math.sqrt(R * R + D * D), EMAX = 14, NB = 4;
  var ex = 0, ey = 9, psi = 0, playing = true, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
  svg.setAttribute('viewBox', '-230 -190 460 380');
  el('circle', { r: R, class: 'path' });
  var trail = el('path', { class: 'trail' });
  var links = [], blades = [], pivots = [];
  for (var i = 0; i < NB; i++) { links.push(el('line', { class: 'link' })); blades.push(el('path', { class: 'blade' })); pivots.push(el('circle', { r: 3.2, class: 'pivot' })); }
  el('circle', { r: 5, class: 'hub' });
  var arrow = el('g', { class: 'thrust' }); var shaft = el('line', {}, arrow), headp = el('path', {}, arrow);
  var handle = el('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': 'Offset point. Drag, or use the arrow keys.' });
  el('circle', { r: 16, class: 'halo' }, handle); el('circle', { r: 7, class: 'dot' }, handle);
  var spin = el('path', { class: 'spin', d: 'M -160 -100 A 189 189 0 0 1 -100 -160' }); el('path', { class: 'spinh', d: 'M -166 -90 L -153 -97 L -167 -104 z' });
  // blade angle from the four-bar: pivot P on the circle, control point C on the blade D behind P, |C - E| = LL
  function bladeAngle(p) {
    var px = R * Math.cos(p), py = R * Math.sin(p), dx = ex - px, dy = ey - py, dist = Math.hypot(dx, dy);
    var a = Math.atan2(dy, dx), c = (D * D + dist * dist - LL * LL) / (2 * D * dist); c = Math.max(-1, Math.min(1, c));
    return a - Math.acos(c); // direction from P to C
  }
  function draw() {
    var out = [];
    for (var i = 0; i < NB; i++) {
      var p = psi + i * 2 * Math.PI / NB, px = R * Math.cos(p), py = R * Math.sin(p), b = bladeAngle(p), cx = px + D * Math.cos(b), cy = py + D * Math.sin(b);
      links[i].setAttribute('x1', ex); links[i].setAttribute('y1', ey); links[i].setAttribute('x2', cx); links[i].setAttribute('y2', cy);
      pivots[i].setAttribute('cx', px); pivots[i].setAttribute('cy', py);
      var ux = Math.cos(b), uy = Math.sin(b), nx = -uy, ny = ux, le = [px - ux * (CH * 0.32), py - uy * (CH * 0.32)], te = [px + ux * (CH * 0.68), py + uy * (CH * 0.68)], t = 6;
      blades[i].setAttribute('d', 'M' + le[0] + ' ' + le[1] + 'Q' + (px + nx * t * 1.5) + ' ' + (py + ny * t * 1.5) + ' ' + te[0] + ' ' + te[1] + 'Q' + (px - nx * t * 1.5) + ' ' + (py - ny * t * 1.5) + ' ' + le[0] + ' ' + le[1] + 'Z');
    }
    handle.setAttribute('transform', 'translate(' + ex + ' ' + ey + ')');
  }
  function thrust() {
    var fx = 0, fy = 0, N = 72, mx = 0;
    for (var k = 0; k < N; k++) { var p = k * 2 * Math.PI / N, b = bladeAngle(p), tang = p + Math.PI / 2, th = Math.atan2(Math.sin(b - tang), Math.cos(b - tang)); fx += th * Math.cos(p); fy += th * Math.sin(p); mx = Math.max(mx, Math.abs(th)); }
    fx /= N; fy /= N; var m = Math.hypot(fx, fy), len = m * 900;
    if (len < 6) { arrow.setAttribute('visibility', 'hidden'); } else {
      arrow.setAttribute('visibility', 'visible'); var ux = fx / m, uy = fy / m, tx = ux * len, ty = uy * len;
      shaft.setAttribute('x1', 0); shaft.setAttribute('y1', 0); shaft.setAttribute('x2', tx - ux * 10); shaft.setAttribute('y2', ty - uy * 10);
      headp.setAttribute('d', 'M' + tx + ' ' + ty + 'L' + (tx - ux * 14 - uy * 7) + ' ' + (ty - uy * 14 + ux * 7) + 'L' + (tx - ux * 14 + uy * 7) + ' ' + (ty - uy * 14 - ux * 7) + 'Z');
    }
    document.getElementById('rotor-pitch').textContent = '±' + (mx * 180 / Math.PI).toFixed(0) + '°';
    document.getElementById('rotor-dir').textContent = len < 6 ? 'none' : (((Math.atan2(-fy, fx) * 180 / Math.PI) + 360) % 360).toFixed(0) + '°';
    handle.setAttribute('aria-valuetext', 'Offset ' + Math.hypot(ex, ey).toFixed(0) + ' units');
  }
  function setE(x, y) { var m = Math.hypot(x, y); if (m > EMAX) { x *= EMAX / m; y *= EMAX / m; } ex = x; ey = y; thrust(); draw(); }
  function pt(e) { var r = svg.getBoundingClientRect(), s = Math.min(r.width / 460, r.height / 380); return [(e.clientX - r.left - r.width / 2) / s, (e.clientY - r.top - r.height / 2) / s]; }
  var drag = false;
  handle.addEventListener('pointerdown', function (e) { drag = true; handle.setPointerCapture(e.pointerId); e.preventDefault(); });
  handle.addEventListener('pointermove', function (e) { if (drag) { var p = pt(e); setE(p[0], p[1]); } });
  handle.addEventListener('pointerup', function () { drag = false; }); handle.addEventListener('pointercancel', function () { drag = false; });
  handle.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (k) { e.preventDefault(); setE(ex + k[0], ey + k[1]); } });
  var btn = document.getElementById('rotor-play'), zero = document.getElementById('rotor-zero');
  function setPlay(on) { playing = on; btn.textContent = on ? 'Pause' : 'Spin'; }
  btn.addEventListener('click', function () { setPlay(!playing); });
  zero.addEventListener('click', function () { setE(0, 0); });
  var last = 0, vis = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(svg);
  function tick(ts) { requestAnimationFrame(tick); if (playing && vis && last) { psi -= (ts - last) / 1000 * 1.1; draw(); } last = ts; }
  setPlay(!reduce); setE(ex, ey); requestAnimationFrame(tick);
  window.__rotor = { setE: setE, set: function (p) { psi = p; draw(); } };
})();
