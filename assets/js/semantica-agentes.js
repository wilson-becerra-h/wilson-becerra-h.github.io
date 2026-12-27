/* Portada: psicometría semántica con agentes. Sin librerías.
   Cuatro agentes trabajan sobre los ítems de un cuestionario:
   redactan → sitúan en un espacio semántico → depuran → miden (factores y cargas).
   Es una ilustración: los ítems y sus posiciones son inventados. Las similitudes que se
   muestran sí se calculan, con el coseno entre las posiciones dibujadas. */
(function () {
  "use strict";
  var fig = document.getElementById("semantica-agentes");
  if (!fig) return;
  var cv = fig.querySelector("canvas"), g = cv.getContext("2d");
  if (!g) return;
  var ORO = "#E3B95F", SALVIA = "#8FB8A8", AZUL = "#9AA7C7", MARFIL = "#E8E2D4", ROJO = "#E08A6D", GRIS = "#A1A1AA";
  var FACT = [["Ansiedad", ORO], ["Ánimo bajo", AZUL], ["Afrontamiento", SALVIA]];
  var TXT = [
    [0, "Me cuesta relajarme"], [1, "Me siento sin energía"], [2, "Busco soluciones"], [0, "Le doy vueltas a todo"],
    [1, "Nada me ilusiona"], [2, "Pido ayuda si la necesito"], [0, "Temo lo que pueda pasar"], [1, "Me cuesta empezar el día"],
    [2, "Me adapto a los cambios"], [0, "Me sobresalto con facilidad"], [1, "Todo me parece gris"], [2, "Confío en lo que hago"],
    [-1, "Duermo mal y pido ayuda"]
  ];
  var AG = [["Redactor", "escribe los ítems"], ["Semántico", "los sitúa por significado"], ["Juez", "retira el ítem ambiguo"], ["Psicómetra", "estima factores y cargas"]];
  var DUR = [7.5, 7.5, 5.5, 8.5];

  var s = 7; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
  function dir() { var u = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - u * u); return [r * Math.cos(a), u, r * Math.sin(a)]; }
  function cos(a, b) { var d = 0, x = 0, y = 0; for (var i = 0; i < 3; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return d / Math.sqrt(x * y); }
  var CEN = [[-.95, .42, .2], [.95, .42, .2], [0, -.92, -.15]];
  var K = [[1, .35, .2], [-.8, .75, -.4], [.2, -.9, .55], [-.35, -.35, -.95]], cuenta = [0, 0, 0];
  var items = TXT.map(function (t, i) {
    var f = t[0], c = f < 0 ? [-.05, .05, .5] : CEN[f], k = f < 0 ? [0, 0, 0] : K[cuenta[f]++], d = dir(), r = 1.05 + rnd() * .35;
    return { f: f, t: t[1], i: i, a: [d[0] * r * 1.15, d[1] * r, d[2] * r], b: [c[0] + k[0] * .4, c[1] + k[1] * .4, c[2] + k[2] * .4], p: [0, 0, 0], v: 0 };
  });
  var malo = items[12];
  function carga(it) { return cos(it.b, CEN[it.f]); }
  function vecino(it) { var m = -2, o = null; items.forEach(function (x) { if (x !== it && x.f === it.f) { var c = cos(x.b, it.b); if (c > m) { m = c; o = x; } } }); return { it: o, c: m }; }
  function es(x) { return x.toFixed(2).replace(".", ","); }

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fase = 0, t = 0, giro = -.35, W = 0, H = 0, R = 1, last = 0, raf = 0, activo = !reduce, visible = true, sel = null, arrastre = null;
  if (reduce) { fase = 3; t = 5; }
  function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  function P(p) {
    var c = Math.cos(giro), z0 = Math.sin(giro), x = p[0] * c - p[2] * z0, z = p[0] * z0 + p[2] * c, y = p[1] * .97 + z * .24, d = z * .97 - p[1] * .24, k = 5 / (5 + d);
    return { x: W / 2 + x * k * R, y: H * .5 - y * k * R, k: k, z: d };
  }
  function estado() { // posición y visibilidad de cada ítem según la fase y el tiempo
    items.forEach(function (it, i) {
      var m = fase === 0 ? 0 : fase === 1 ? suave((t - .3 - i * .4) / 1.1) : 1;
      it.v = fase === 0 ? suave((t - .3 - i * .46) / .5) : 1;
      if (it === malo) it.v = fase < 2 ? it.v : fase === 2 ? 1 - suave((t - 3.6) / .9) : 0;
      if (fase === 3 && t > DUR[3] - .8) it.v *= 1 - suave((t - DUR[3] + .8) / .7);
      for (var j = 0; j < 3; j++) it.p[j] = it.a[j] + (it.b[j] - it.a[j]) * m;
      it.m = m;
    });
  }
  function linea(a, b, col, w, al, dash) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  function halo(x, y, r, col, al) { var h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, col); h.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = al; g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }
  function caja(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function rotulo(txt, x, y, col, peso, tam) { g.font = (peso || 600) + " " + (tam || 14) + "px 'Space Grotesk', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 5; g.strokeStyle = "rgba(0,0,0,.85)"; g.lineJoin = "round"; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); }
  function bocadillo(p, l1, l2, col) {
    g.font = "600 14px 'Space Grotesk', sans-serif"; var w = g.measureText(l1).width; g.font = "500 13px 'Space Grotesk', sans-serif"; if (l2) w = Math.max(w, g.measureText(l2).width); w += 24;
    var h = l2 ? 48 : 32, x = Math.max(4, Math.min(W - w - 4, p.x - w / 2)), arriba = p.y - h - 20 > 44, y = arriba ? p.y - h - 18 : p.y + 18;
    caja(x, y, w, h, 9); g.fillStyle = "rgba(15,15,17,.95)"; g.fill(); g.strokeStyle = col; g.lineWidth = 1.5; g.stroke();
    g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = MARFIL; g.font = "600 14px 'Space Grotesk', sans-serif"; g.fillText(l1, x + 12, y + 16.5);
    if (l2) { g.fillStyle = col; g.font = "500 13px 'Space Grotesk', sans-serif"; g.fillText(l2, x + 12, y + 34); }
  }
  function agente(i, x, y, on, reloj) { // cabeza de robot con visor; los ojos miran al centro
    var u = Math.max(13, Math.min(19, W / 28)) * (on ? 1.15 : 1), yy = y + (activo ? Math.sin(reloj * 1.6 + i * 1.7) * 3 : 0), col = on ? ORO : "#6B6B75", dx = Math.sign(W / 2 - x) * u * .1, dy = Math.sign(H / 2 - yy) * u * .06;
    if (on) halo(x, yy, u * 3.2, "rgba(227,185,95,.5)", .8);
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x, yy - u * .8); g.lineTo(x, yy - u * 1.25); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(x, yy - u * 1.35, u * .17, 0, 7); g.fill();
    g.fillRect(x - u * 1.2, yy - u * .28, u * 2.4, u * .56);
    var gr = g.createLinearGradient(x, yy - u, x, yy + u); gr.addColorStop(0, on ? "#F3EBDA" : "#4A4A53"); gr.addColorStop(1, on ? "#BFA878" : "#2A2A30"); caja(x - u, yy - u * .8, u * 2, u * 1.6, u * .5); g.fillStyle = gr; g.fill();
    caja(x - u * .76, yy - u * .48, u * 1.52, u * .92, u * .34); g.fillStyle = "#0F0F11"; g.fill();
    var abre = activo && (reloj + i * 1.3) % 4.1 < .13 ? .03 : .16; g.fillStyle = on ? ORO : GRIS;
    [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(x + k * u * .32 + dx, yy - u * .02 + dy, u * .14, u * abre, 0, 0, 7); g.fill(); });
    rotulo(AG[i][0], x, yy + u * 1.35, on ? ORO : "#B4B4BC", 600, 14);
    return { x: x, y: yy };
  }

  function dibuja(reloj) {
    g.clearRect(0, 0, W, H); estado();
    var pr = items.map(function (it) { var q = P(it.p); q.it = it; return q; }), cen = CEN.map(P), i, j;
    // esfera del espacio semántico
    halo(W / 2, H / 2, R * 1.7, "rgba(227,185,95,.16)", 1);
    g.strokeStyle = MARFIL; g.lineWidth = 1;
    for (i = 0; i < 6; i++) { g.globalAlpha = .1; g.beginPath(); for (j = 0; j <= 48; j++) { var a = j / 48 * 6.2832, e, q; if (i < 3) { e = (i - 1) * .75; q = P([1.5 * Math.cos(e) * Math.cos(a), 1.5 * Math.sin(e), 1.5 * Math.cos(e) * Math.sin(a)]); } else { e = i * Math.PI / 3; q = P([1.5 * Math.cos(a) * Math.cos(e), 1.5 * Math.sin(a), 1.5 * Math.cos(a) * Math.sin(e)]); } g[j ? "lineTo" : "moveTo"](q.x, q.y); } g.stroke(); }
    g.globalAlpha = 1;
    // similitudes entre ítems
    var red = fase === 0 ? 0 : fase === 3 ? 1 - suave((t - .3) / 1.2) * .75 : 1;
    for (i = 0; i < items.length; i++) for (j = i + 1; j < items.length; j++) { var A = items[i], B = items[j], c = cos(A.p, B.p), al = red * Math.min(A.m, B.m) * Math.min(A.v, B.v) * Math.max(0, (c - .55) / .45); if (al > .03) linea(pr[i], pr[j], A.f === B.f && A.f >= 0 ? FACT[A.f][1] : ROJO, .6 + 1.6 * al, al * .6); }
    // factores y cargas
    var fv = fase === 3 ? suave((t - .5) / 1.2) * (1 - suave((t - DUR[3] + .8) / .7)) : 0;
    if (fv > 0) items.forEach(function (it, k) { if (it.f >= 0) linea(cen[it.f], pr[k], FACT[it.f][1], 1 + 3.5 * Math.pow(carga(it), 6), fv * .95); });
    // agentes en las cuatro esquinas
    var mx = Math.max(44, W * .1), my = 42, sit = [[mx, my], [W - mx, my], [W - mx, H - 44], [mx, H - 44]], pos = sit.map(function (q, k) { return agente(k, q[0], q[1], k === fase, reloj); });
    // en qué ítem trabaja el agente activo
    var foco = null, l2 = null, col = ORO, n;
    if (fase === 0) { n = Math.floor((t - .3) / .46); foco = items[Math.max(0, Math.min(12, n))]; }
    if (fase === 1) { n = Math.max(0, Math.min(12, Math.floor((t - .3) / .4))); foco = items[n]; if (foco.f >= 0) { col = FACT[foco.f][1]; l2 = "Similitud con su vecino: " + es(vecino(foco).c); } else { col = ROJO; l2 = "Queda entre dos grupos"; } }
    if (fase === 2) { if (t < .9) foco = items[3]; else if (t < 1.7) foco = items[5]; else if (t < 4.5) { foco = malo; col = ROJO; l2 = "Dos ideas en una frase: fuera"; } }
    if (fase === 3 && t > 1.6 && t < DUR[3] - 1) { foco = items[Math.floor((t - 1.6) / 1.25) * 5 % 12]; col = FACT[foco.f][1]; l2 = "Carga en " + FACT[foco.f][0] + ": " + es(carga(foco)); }
    if (sel && sel.v > .5) { foco = sel; if (sel.f >= 0) { col = FACT[sel.f][1]; l2 = fase === 0 ? null : fase === 3 ? "Carga en " + FACT[sel.f][0] + ": " + es(carga(sel)) : "Similitud con su vecino: " + es(vecino(sel).c); } else { col = ROJO; l2 = fase ? "Queda entre dos grupos" : null; } }
    var fq = foco && foco.v > .05 ? pr[foco.i] : null;
    if (fq) { var o = pos[fase], L = Math.hypot(fq.x - o.x, fq.y - o.y) || 1, q0 = Math.min(1, 34 / L); o = { x: o.x + (fq.x - o.x) * q0, y: o.y + (fq.y - o.y) * q0 }; linea(o, fq, col, 1.5, .8, [3, 6]); if (activo) { var u = (reloj * .9) % 1; halo(o.x + (fq.x - o.x) * u, o.y + (fq.y - o.y) * u, 9, col, .9); } }
    // ítems, del fondo hacia delante
    pr.slice().sort(function (a, b) { return b.z - a.z; }).forEach(function (q) {
      var it = q.it; if (it.v < .02) return; var cc = it.f < 0 ? (fase >= 1 ? ROJO : MARFIL) : fase === 0 ? MARFIL : it.m > .5 ? FACT[it.f][1] : MARFIL, r = (it === foco ? 8 : 5.5) * q.k * (.4 + .6 * it.v);
      halo(q.x, q.y, r * 3, cc, .3 * it.v); g.globalAlpha = it.v; var b = g.createRadialGradient(q.x - r * .35, q.y - r * .4, r * .1, q.x, q.y, r); b.addColorStop(0, "#fff"); b.addColorStop(1, cc); g.fillStyle = b; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill(); g.globalAlpha = 1;
    });
    if (fv > 0) cen.forEach(function (q, k) { g.font = "600 15px 'Space Grotesk', sans-serif"; var w = g.measureText(FACT[k][0]).width / 2 + 14; g.globalAlpha = fv; g.beginPath(); g.ellipse(q.x, q.y, w, 19, 0, 0, 7); g.fillStyle = "#0F0F11"; g.fill(); g.strokeStyle = FACT[k][1]; g.lineWidth = 2; g.stroke(); g.fillStyle = MARFIL; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(FACT[k][0], q.x, q.y + 1); g.globalAlpha = 1; });
    if (fq) bocadillo(fq, "«" + foco.t + "»", l2, col);
    fig._pr = pr;
  }

  var pasos = fig.querySelectorAll("[data-fase]"), btn = fig.querySelector("[data-pausa]"), pie = fig.querySelector("[data-pie]"), dicho = -1;
  function marca() { if (dicho === fase) return; dicho = fase; pasos.forEach(function (b, k) { b.setAttribute("aria-pressed", k === fase); }); pie.textContent = AG[fase][0] + ": " + AG[fase][1] + "."; }
  function mide() { var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; if (!W) return; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); R = Math.min(W * .27, H * .25); dibuja(last / 1000); }
  function bucle(ms) {
    raf = 0; if (!activo || !visible) return; var dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; t += dt; if (!arrastre) giro += dt * .13;
    if (t > DUR[fase]) { fase = (fase + 1) % 4; t = 0; } marca(); dibuja(ms / 1000); raf = requestAnimationFrame(bucle);
  }
  function arranca() { if (!raf && activo && visible) { last = performance.now(); raf = requestAnimationFrame(bucle); } }
  function boton() { btn.textContent = activo ? "Pausar" : "Reproducir"; }
  pasos.forEach(function (b, k) { b.addEventListener("click", function () { fase = k; t = activo ? 0 : [6.5, 7, 3, 5][k]; sel = null; marca(); dibuja(last / 1000); }); });
  btn.addEventListener("click", function () { activo = !activo; boton(); arranca(); });
  function busca(e) { var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, m = 26, o = null; (fig._pr || []).forEach(function (q) { var d = Math.hypot(q.x - x, q.y - y); if (d < m && q.it.v > .5) { m = d; o = q.it; } }); return o; }
  cv.addEventListener("pointerdown", function (e) { arrastre = { x: e.clientX, g: giro }; sel = busca(e); if (!activo) dibuja(last / 1000); });
  cv.addEventListener("pointermove", function (e) { if (arrastre) giro = arrastre.g - (e.clientX - arrastre.x) * .008; else if (e.pointerType === "mouse") sel = busca(e); if (!activo) dibuja(last / 1000); });
  ["pointerup", "pointercancel"].forEach(function (n) { window.addEventListener(n, function () { arrastre = null; }); });
  cv.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !arrastre) sel = null; });
  if ("ResizeObserver" in window) new ResizeObserver(mide).observe(cv); else window.addEventListener("resize", mide);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; arranca(); }).observe(cv);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dibuja(last / 1000); });
  fig._ir = function (f, s) { activo = false; boton(); fase = f; t = s; marca(); dibuja(1); }; // para capturas
  boton(); marca(); mide(); arranca();
})();
