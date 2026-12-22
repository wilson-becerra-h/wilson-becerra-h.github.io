/* Portada: teoría de detección de señales (TDS) y curva ROC en 3D.
   Modelo gaussiano de igual varianza: ruido ~ N(0,1), señal ~ N(d′,1).
   Aciertos = Φ(d′ − λ), falsas alarmas = Φ(−λ), AUC = Φ(d′/√2). Sin librerías. */
(function () {
  "use strict";
  var fig = document.getElementById("tds-roc");
  if (!fig) return;
  var cv = fig.querySelector("canvas"), g = cv.getContext("2d");
  if (!g) return;
  var inD = fig.querySelector("[data-d]"), inC = fig.querySelector("[data-c]"), btn = fig.querySelector("button");
  var out = {};
  fig.querySelectorAll("[data-out]").forEach(function (e) { out[e.getAttribute("data-out")] = e; });

  var ORO = [227, 185, 95], MARFIL = [232, 226, 212], SALVIA = [143, 184, 168], GRIS = "#A1A1AA";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var playing = !reduce, visible = true, raf = 0, last = 0, T = 0.9;
  var d = 1.6, c = 1.5, yaw = 0.5, pitch = 0.36, W = 0, H = 0;

  function rgba(k, a) { return "rgba(" + (k[0] | 0) + "," + (k[1] | 0) + "," + (k[2] | 0) + "," + a + ")"; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function pdf(x) { return Math.exp(-x * x / 2) / 2.5066282746; }
  function cdf(x) { // Abramowitz y Stegun, 26.2.17 (error < 7.5e-8)
    var t = 1 / (1 + 0.2316419 * Math.abs(x));
    var q = pdf(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? 1 - q : q;
  }

  // Proyección en perspectiva; cada escena tiene su centro
  var ox = 0, oy = 0, sc = 1, cy, sy, cp, sp;
  function P(x, y, z) {
    var X = x * cy - z * sy, Z = x * sy + z * cy;
    var Y = y * cp + Z * sp, D = Z * cp - y * sp, k = 5.2 / (5.2 + D);
    return [ox + X * k * sc, oy - Y * k * sc];
  }
  function path(pts, close) {
    g.beginPath();
    for (var i = 0; i < pts.length; i++) g[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]);
    if (close) g.closePath();
  }
  function poly(pts, fill) { path(pts, true); g.fillStyle = fill; g.fill(); }
  function line(pts, col, w, dash) {
    path(pts); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]);
  }
  function text(s, p, dx, dy, col, al) {
    g.font = "500 12px 'JetBrains Mono', monospace"; g.textAlign = al || "center"; g.textBaseline = "middle";
    g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,.75)"; g.strokeText(s, p[0] + dx, p[1] + dy);
    g.fillStyle = col; g.fillText(s, p[0] + dx, p[1] + dy);
  }
  function dot(p, r, col) {
    var h = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 4);
    h.addColorStop(0, rgba(col, .55)); h.addColorStop(1, rgba(col, 0));
    g.fillStyle = h; g.beginPath(); g.arc(p[0], p[1], r * 4, 0, 7); g.fill();
    var b = g.createRadialGradient(p[0] - r * .35, p[1] - r * .4, r * .1, p[0], p[1], r);
    b.addColorStop(0, "#fff"); b.addColorStop(1, rgba(col, 1));
    g.fillStyle = b; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill();
  }

  // ---------- Escena 1: distribuciones y criterio ----------
  var X0 = -3.2, X1 = 6.2;
  function ex(v) { return (v - (X0 + X1) / 2) * 0.31; }
  function bell(mu, z, col) {
    var hw = 0.13, n = 72, i, x, a, b;
    function top(v, zz) { return P(ex(v), pdf(v - mu) * 2.35, zz); }
    function area(from, to, al) {
      if (to <= from) return;
      var pts = [P(ex(from), 0, z - hw)];
      for (var j = 0; j <= 40; j++) pts.push(top(from + (to - from) * j / 40, z - hw));
      pts.push(P(ex(to), 0, z - hw)); poly(pts, rgba(col, al));
    }
    for (i = 0; i < n; i++) { // lomo de la campana, sombreado según la pendiente
      a = X0 + (X1 - X0) * i / n; b = X0 + (X1 - X0) * (i + 1) / n; x = (a + b) / 2;
      var s = 0.5 - 1.6 * (x - mu) * -pdf(x - mu), on = x > c ? 1 : .42;
      poly([top(a, z - hw), top(b, z - hw), top(b, z + hw), top(a, z + hw)],
        rgba(mix([20, 20, 22], col, Math.max(.2, Math.min(1, s))), .85 * on));
    }
    area(X0, Math.min(c, X1), .10); area(Math.max(c, X0), X1, .62);
    var o = []; for (i = 0; i <= n; i++) o.push(top(X0 + (X1 - X0) * i / n, z - hw));
    line(o, rgba(col, 1), 2);
  }
  function sceneA() {
    var i, x = ex(c), zc = .78;
    for (i = -3; i <= 6; i++) line([P(ex(i), 0, -zc), P(ex(i), 0, zc)], "rgba(255,255,255,.07)", 1);
    [-zc, 0, zc].forEach(function (z) { line([P(ex(X0), 0, z), P(ex(X1), 0, z)], "rgba(255,255,255,.10)", 1); });
    bell(0, .42, SALVIA);
    poly([P(x, 0, 0), P(x, 1.12, 0), P(x, 1.12, zc), P(x, 0, zc)], rgba(MARFIL, .16));
    bell(d, -.42, ORO);
    poly([P(x, 0, -zc), P(x, 1.12, -zc), P(x, 1.12, 0), P(x, 0, 0)], rgba(MARFIL, .16));
    line([P(x, 0, -zc), P(x, 1.12, -zc), P(x, 1.12, zc)], rgba(MARFIL, .9), 1.5);
    text("Ruido", P(ex(-1.2), .55, .42), -8, -6, rgba(SALVIA, 1), "right");
    text("Señal", P(ex(d + 1.1), .6, -.42), 10, -4, rgba(ORO, 1), "left");
    text("Criterio", P(x, 1.12, 0), 0, -14, rgba(MARFIL, 1));
    text("Evidencia →", P(ex(1.5), 0, -zc), 0, 15, GRIS);
  }

  // ---------- Escena 2: superficie ROC (una curva por cada d′) ----------
  var DM = 3, NS = 16, NT = 30, TM = 3.4;
  function rx(fa) { return (fa - .5) * 1.75; }
  function rz(dd) { return (dd / DM - .5) * 1.7; }
  function R(dd, t) { return P(rx(cdf(-dd / 2 - t)), cdf(dd / 2 - t) * 1.2, rz(dd)); }
  function curve(dd) { var o = []; for (var j = 0; j <= 60; j++) o.push(R(dd, TM - 2 * TM * j / 60)); return o; }
  function sheet(from, to) { // de atrás hacia delante
    var n = Math.max(1, Math.ceil((to - from) / DM * NS));
    for (var i = n - 1; i >= 0; i--) {
      var a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n;
      for (var j = 0; j < NT; j++) {
        var t0 = TM - 2 * TM * j / NT, t1 = TM - 2 * TM * (j + 1) / NT, q = [R(a, t0), R(a, t1), R(b, t1), R(b, t0)];
        var k = mix([48, 72, 66], ORO, (a + b) / 2 / DM);
        path(q, true); g.fillStyle = rgba(k, .30); g.fill();
        g.strokeStyle = rgba(mix(SALVIA, ORO, a / DM), .26); g.lineWidth = .7; g.stroke();
      }
    }
  }
  function sceneB(h, f) {
    var i, a = rx(0), b = rx(1), z0 = rz(0), z1 = rz(DM), z = rz(d), v;
    for (i = 0; i <= 4; i++) {
      v = i / 4;
      line([P(rx(v), 0, z0), P(rx(v), 0, z1), P(rx(v), 1.2, z1)], "rgba(255,255,255,.08)", 1);
      line([P(a, v * 1.2, z1), P(b, v * 1.2, z1)], "rgba(255,255,255,.08)", 1);
      line([P(a, 0, z0 + (z1 - z0) * v), P(b, 0, z0 + (z1 - z0) * v)], "rgba(255,255,255,.08)", 1);
    }
    sheet(d, DM);
    var cu = curve(d), p = P(rx(f), h * 1.2, z);
    poly(cu.concat([P(b, 0, z), P(a, 0, z)]), rgba(ORO, .16)); // área bajo la curva
    line([P(a, 0, z), P(b, 1.2, z)], rgba(MARFIL, .45), 1, [4, 5]);
    sheet(0, d);
    line(cu, rgba(ORO, 1), 3);
    line([p, P(rx(f), 0, z)], rgba(SALVIA, 1), 1.5, [3, 4]);
    line([p, P(a, h * 1.2, z)], rgba(ORO, 1), 1.5, [3, 4]);
    line([P(a, 0, z), P(rx(f), 0, z)], rgba(SALVIA, 1), 4);
    line([P(a, 0, z), P(a, h * 1.2, z)], rgba(ORO, 1), 4);
    dot(p, 6.5, MARFIL);
    text("Falsas alarmas →", P(0, 0, z0), 0, 16, rgba(SALVIA, 1));
    text("Aciertos ↑", P(a, 1.2, z), 4, -14, rgba(ORO, 1));
    text("d′", P(b, 0, (z0 + z1) / 2), 16, 8, GRIS);
  }

  function num(v, n) { return v.toFixed(n).replace(".", ","); }
  function draw() {
    var h = cdf(d - c), f = cdf(-c);
    g.clearRect(0, 0, W, H);
    cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
    ox = W / 2; sc = W * .285; oy = H * .315; sceneA();
    sc = W * .27; oy = H * .81; sceneB(h, f);
    out.h.textContent = num(h, 2); out.f.textContent = num(f, 2); out.auc.textContent = num(cdf(d / Math.SQRT2), 2);
    out.d.textContent = num(d, 1); out.c.textContent = num(c, 1);
  }
  function auto() {
    d = 1.6 + .9 * Math.sin(T * .23); c = d / 2 + 1.9 * Math.sin(T * .7);
    if (!drag) yaw = base + .16 * Math.sin(T * .31);
    inD.value = d; inC.value = c;
  }
  function tick(t) {
    raf = 0;
    if (!playing || !visible) { last = 0; return; }
    T += last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    auto(); draw(); raf = requestAnimationFrame(tick);
  }
  function run() { if (!raf && playing && visible) raf = requestAnimationFrame(tick); }
  function setPlay(p) { playing = p; btn.textContent = p ? "Pausar" : "Animar"; run(); }
  function size() {
    var w = cv.clientWidth, hh = cv.clientHeight, r = Math.min(2, window.devicePixelRatio || 1);
    if (!w || (w === W && hh === H)) return;
    W = w; H = hh; cv.width = Math.round(w * r); cv.height = Math.round(hh * r); g.setTransform(r, 0, 0, r, 0, 0); draw();
  }

  var base = .5, drag = null;
  cv.addEventListener("pointerdown", function (e) { drag = [e.clientX, yaw]; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener("pointermove", function (e) {
    if (!drag) return;
    yaw = Math.max(-.15, Math.min(1.05, drag[1] - (e.clientX - drag[0]) * .006)); if (!playing) draw();
  });
  function end() { if (drag) { base = yaw - .16 * Math.sin(T * .31) * (playing ? 1 : 0); drag = null; } }
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  function manual() { if (playing) setPlay(false); d = +inD.value; c = +inC.value; draw(); }
  inD.addEventListener("input", manual); inC.addEventListener("input", manual);
  btn.addEventListener("click", function () { setPlay(!playing); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; run(); }).observe(cv);
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(cv); else window.addEventListener("resize", size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (W) draw(); });
  auto(); size(); setPlay(playing);
})();
