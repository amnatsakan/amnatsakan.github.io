/* Bistable.html: lazy-loads the 3D model, and draws the specimen picker from window.__facadeData */
(function () {
  var f3d = document.getElementById('f3d');
  if (f3d) {
    var loaded = false, load = function () {
      if (loaded) return; loaded = true;
      ['js/facade-mesh.js', 'js/three-core.js', 'js/facade-viewer.js'].forEach(function (src) {
        var s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s);
      });
    };
    /* the mesh is 2.2 MB: fetch it only once the 3D section is actually on screen (the poster shows until then) */
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '0px', threshold: 0.15 }); io.observe(f3d); } else load();
  }

  var D = window.__facadeData, root = document.getElementById('spec');
  if (!D || !root) return;
  var base = D.filter(function (s) { return s.n === 10; })[0];
  var P = [['h', 'Beam height', 'mm'], ['t', 'Beam thickness', 'mm'], ['L', 'Beam length', 'mm'], ['w', 'Hinge width', 'mm'], ['R', 'Hinge radius', 'mm'], ['tr', 'Hinge thickness', 'mm']];
  var tabs = document.getElementById('spec-tabs'), svg = document.getElementById('spec-chart'), list = document.getElementById('spec-params'), note = document.getElementById('spec-note');
  var W = 720, H = 370, L = 48, R = 16, T = 30, B = 40, XM = 40;
  function draw(s) {
    var ym = Math.max.apply(null, s.test.concat(s.sim).map(function (q) { return q[1]; })); ym = Math.ceil(ym / 4) * 4; var step = ym > 24 ? 8 : 4;
    var sx = function (d) { return L + d / XM * (W - L - R); }, sy = function (f) { return H - B - f / ym * (H - T - B); };
    var path = function (pts) { return pts.map(function (q, i) { return (i ? 'L' : 'M') + sx(q[0]).toFixed(1) + ' ' + sy(q[1]).toFixed(1); }).join(''); };
    var g = '';
    for (var f = 0; f <= ym; f += step) g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(f) + '" y2="' + sy(f) + '"/><text class="tick" x="' + (L - 8) + '" y="' + (sy(f) + 4) + '" text-anchor="end">' + f + '</text>';
    for (var d = 0; d <= XM; d += 10) g += '<text class="tick" x="' + sx(d) + '" y="' + (H - B + 18) + '" text-anchor="middle">' + d + '</text>';
    g += '<text class="axis" x="' + (L + W - R) / 2 + '" y="' + (H - 4) + '" text-anchor="middle">Pull distance, mm</text><text class="axis" x="10" y="12">Force, N</text>';
    g += '<path class="test" d="' + path(s.test) + '"/><path class="sim" d="' + path(s.sim) + '"/>';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = g;
    svg.setAttribute('aria-label', 'Specimen ' + s.n + ': force against pull distance, tested specimen and simulation');
    list.innerHTML = P.map(function (p) { var ch = s[p[0]] !== base[p[0]]; return '<div' + (ch ? ' class="chg"' : '') + '><dt>' + p[1] + '</dt><dd>' + s[p[0]] + ' ' + p[2] + '</dd></div>'; }).join('');
    var changed = P.filter(function (p) { return s[p[0]] !== base[p[0]]; }).map(function (p) { return p[1].toLowerCase(); });
    note.textContent = (s.n === 10 ? 'The baseline geometry.' : 'Differs from the baseline (specimen 10) in ' + changed.join(' and ') + '.');
  }
  D.forEach(function (s, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = s.n; b.setAttribute('aria-label', 'Specimen ' + s.n); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { [].forEach.call(tabs.children, function (c) { c.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); draw(s); });
    tabs.appendChild(b); if (s.n === 11) { b.setAttribute('aria-pressed', 'true'); draw(s); }
  });
})();
