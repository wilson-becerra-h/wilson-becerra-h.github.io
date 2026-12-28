/* Banner de la portada, a todo el ancho: el robot presentador (cara de TRI, cuerpo de AFC) recorre la escala θ
   y detrás se dibuja un modelo AFC sobre curvas normales. La curva se rellena hasta el robot (o hasta el puntero).
   Sin JavaScript se ve el robot; con movimiento reducido o «Parar animaciones», la escena final quieta. */
(function () {
  "use strict";
  var caja = document.getElementById("presentador");
  if (!caja) return;
  function el(s) { return caja.querySelector(s); }
  var robot = el(".wb-pres-robot"), dice = el(".wb-pres-dice"), btn = el(".wb-pres-btn"), otra = el(".wb-pres-otra"), linea = el(".wb-pres-eje i"),
    lienzo = el(".wb-pres-fondo"), c = lienzo.getContext("2d");
  var doc = document.documentElement, mq = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  // Textos: se pueden cambiar aquí
  var SALUDO = ["¡Hola! Soy el agente de Wilson", "Te enseño su web en un momento."];
  var PARADAS = [
    ["Psicometría", "TRI, análisis factorial y validación de escalas con R."],
    ["Ciencia de datos", "Limpieza, visualización y modelado con R y Python."],
    ["Laboratorios y blog", "Para practicar y entender cada idea paso a paso."]
  ];
  // Modelo de ejemplo: cargas estandarizadas por factor y correlaciones entre factores
  var CARGAS = [[.82, .74, .79], [.71, .85, .68], [.77, .80, .66]], PHI = [.46, .38];
  var EJE = [.07, .93], T_SALUDO = 2.8, T_PARADA = 3;
  var t = 0, vida = 0, antes = 0, raf = 0, pausa = false, visible = !("IntersectionObserver" in window), modo = "", clave = "";
  var W = 0, H = 0, wRobot = 0, hRobot = 0, margen = 0, suelo = 0, col = {}, xRobot = 0, foco = 0, puntero = null;

  function quieto() { return (mq && mq.matches) || doc.hasAttribute("data-wb-quieto"); }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function suave(v) { v = lim(v, 0, 1); return 1 - Math.pow(1 - v, 3); }
  function num(v, d) { return v.toFixed(d).replace(".", ",").replace("-", "−"); }

  // ---------- Robot ----------
  function fase(m) {
    if (m === modo) return;
    modo = m;
    ["anda", "saluda", "ensena", "fin"].forEach(function (k) { caja.classList.toggle("is-" + k, k === m); });
    otra.hidden = m !== "fin" || quieto();
  }
  function habla(par) {
    if (par[0] === clave) return;
    clave = par[0]; dice.textContent = "";
    var b = document.createElement("b"); b.textContent = par[0];
    dice.appendChild(b); dice.appendChild(document.createTextNode(par[1]));
  }
  function coloca(x) {
    robot.style.setProperty("--x", x.toFixed(1) + "px");
    xRobot = margen + x + wRobot / 2;
    linea.style.setProperty("--avance", lim(xRobot / W, 0, 1).toFixed(4));
  }
  function escena() {
    var fin = W - 2 * margen - wRobot, ini = -(margen + wRobot + 10), vel = Math.max(190, W / 5.5);
    var t1 = -ini / vel, t2 = t1 + T_SALUDO, t3 = t2 + fin / vel, t4 = t3 + PARADAS.length * T_PARADA;
    if (quieto() || t >= t4) { t = Math.max(t, t4); fase("fin"); coloca(fin); }
    else if (t < t1) { fase("anda"); coloca(ini + vel * t); }
    else if (t < t2) { fase("saluda"); habla(SALUDO); coloca(0); }
    else if (t < t3) { fase("anda"); coloca(vel * (t - t2)); }
    else { fase("ensena"); habla(PARADAS[Math.min(PARADAS.length - 1, Math.floor((t - t3) / T_PARADA))]); coloca(fin); }
  }

  // ---------- Fondo: curvas normales y modelo AFC ----------
  function mide() {
    var r = caja.getBoundingClientRect(), e = getComputedStyle(caja), d = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = caja.clientHeight;
    wRobot = robot.getBoundingClientRect().width; hRobot = wRobot * 300 / 212;
    margen = parseFloat(getComputedStyle(robot).left) || 16;
    suelo = H - el(".wb-pres-eje").offsetHeight;
    lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d);
    c.setTransform(d, 0, 0, d, 0, 0);
    ["gold", "sage", "ivory", "text", "soft", "muted", "card", "black"].forEach(function (k) { col[k] = e.getPropertyValue("--wb-" + k).trim(); });
  }
  function aX(z) { return W * (EJE[0] + (EJE[1] - EJE[0]) * (z + 3) / 6); }
  function aZ(x) { return ((x / W - EJE[0]) / (EJE[1] - EJE[0])) * 6 - 3; }
  function dens(z, m, s) { var u = (z - m) / s; return Math.exp(-u * u / 2) / s; }   // 1 = altura máxima de N(0, 1)
  function acumulada(z) {   // aproximación de Zelen y Severo
    var k = 1 / (1 + .2316419 * Math.abs(z)), p = .3989423 * Math.exp(-z * z / 2) * k * (.3193815 + k * (-.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  function curva(m, s, alto, x0, x1) {
    c.beginPath();
    for (var x = x0; x < x1; x += 4) c.lineTo(x, suelo - alto * dens(aZ(x), m, s));
    c.lineTo(x1, suelo - alto * dens(aZ(x1), m, s));
  }
  function texto(s, x, y, tam, color, alfa, mono, sub) {
    c.globalAlpha = alfa; c.fillStyle = color; c.textBaseline = "middle"; c.textAlign = "center";
    var fam = mono ? '"JetBrains Mono", monospace' : '"Space Grotesk", sans-serif';
    c.font = "500 " + tam + "px " + fam;
    if (sub == null) { c.fillText(s, x, y); return; }
    var a = c.measureText(s).width; c.fillText(s, x - tam * .18, y);
    c.font = "500 " + tam * .66 + "px " + fam; c.fillText(sub, x - tam * .18 + a / 2 + tam * .22, y + tam * .34);
  }
  function punta(x, y, ang, r) {
    c.beginPath(); c.moveTo(x, y);
    c.lineTo(x - r * Math.cos(ang - .42), y - r * Math.sin(ang - .42));
    c.lineTo(x - r * Math.cos(ang + .42), y - r * Math.sin(ang + .42)); c.fill();
  }
  function halo(x, y, r, color, alfa) {
    c.fillStyle = color;
    c.globalAlpha = alfa * .22; c.beginPath(); c.arc(x, y, r * 2.6, 0, 7); c.fill();
    c.globalAlpha = alfa; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function pinta(reloj) {
    var mov = quieto() ? 0 : reloj, ancho = W >= 768, alto = Math.min(hRobot * .98, (suelo - 44) * .42), z = aZ(foco), i, g;
    c.clearRect(0, 0, W, H);

    // Dos curvas de grupo que se desplazan y cambian de dispersión
    [["sage", -1.25 + .35 * Math.sin(mov * .37), .72 + .1 * Math.sin(mov * .5)], ["ivory", 1.3 + .35 * Math.sin(mov * .31 + 2), .8 + .12 * Math.sin(mov * .43 + 1)]].forEach(function (k) {
      curva(k[1], k[2], alto * .6, 0, W);
      c.globalAlpha = .55; c.strokeStyle = col[k[0]]; c.lineWidth = 1.5; c.stroke();
      c.lineTo(W, suelo); c.lineTo(0, suelo); c.closePath();
      g = c.createLinearGradient(0, suelo - alto * .85, 0, suelo); g.addColorStop(0, col[k[0]]); g.addColorStop(1, "transparent");
      c.globalAlpha = .13; c.fillStyle = g; c.fill();
    });
    // N(0, 1): contorno completo y área acumulada hasta el foco
    var xf = lim(foco, 0, W);
    if (xf > 1) {
      curva(0, 1, alto, 0, xf); c.lineTo(xf, suelo); c.lineTo(0, suelo); c.closePath();
      g = c.createLinearGradient(0, suelo - alto, 0, suelo); g.addColorStop(0, col.gold); g.addColorStop(1, "transparent");
      c.globalAlpha = .34; c.fillStyle = g; c.fill();
    }
    curva(0, 1, alto, 0, W); c.globalAlpha = 1; c.strokeStyle = col.gold; c.lineWidth = 2.5; c.stroke();

    // Modelo AFC
    var nF = ancho ? 3 : 2, xs = [], total = Math.min(W * (ancho ? .86 : .92), 1500), paso = total / (nF * 3), izq = (W - total) / 2;
    var rF = ancho ? 27 : 21, bw = Math.min(paso * .62, 58), bh = ancho ? 32 : 26, rE = ancho ? 11 : 9;
    var yF = ancho ? 92 : 100, yE = suelo - Math.max(alto, hRobot) - (ancho ? 54 : 50), yI = yE - bh / 2 - rE - (ancho ? 24 : 18), color = ["gold", "sage", "ivory"];
    if (yI - yF > 175) yI = yF + 175, yE = yI + bh / 2 + rE + 24;
    for (i = 0; i < nF; i++) xs.push(izq + paso * (i * 3 + 1.5));
    var bal = function (f) { return 3 * Math.sin(mov * .9 + f * 1.7); };
    // Correlaciones entre factores
    for (i = 0; i < nF - 1; i++) {
      var pr = suave((vida - .5 - i * .2) / 1), x0 = xs[i] + rF * .8, x1 = xs[i + 1] - rF * .8, y0 = yF + bal(i) - rF * .72, y1 = yF + bal(i + 1) - rF * .72, sube = ancho ? 50 : 40;
      c.globalAlpha = .75 * pr; c.strokeStyle = c.fillStyle = col.muted; c.lineWidth = 1.3; c.setLineDash([4, 5]); c.lineDashOffset = -mov * 9;
      c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + (x1 - x0) * .25, y0 - sube, x1 - (x1 - x0) * .25, y1 - sube, x1, y1); c.stroke(); c.setLineDash([]);
      var inc = Math.atan2(sube, (x1 - x0) * .25);
      punta(x0, y0, Math.PI - inc, 8); punta(x1, y1, inc, 8);
      texto(num(PHI[i], 2), (x0 + x1) / 2, (y0 + y1) / 2 - sube * .75 + 14, 12, col.soft, pr, true);
    }
    for (i = 0; i < nF; i++) for (var j = 0; j < 3; j++) {
      var n = i * 3 + j, l = CARGAS[i][j], xi = izq + paso * (n + .5), yf = yF + bal(i), k = col[color[i]];
      var cerca = Math.exp(-Math.pow((xi - foco) / (paso * .85), 2)), p = suave((vida - .5 - n * .09) / .9), pi = suave((vida - 1.1 - n * .09) / .6);
      var ang = Math.atan2(yI - bh / 2 - yf, xi - xs[i]), ax = xs[i] + rF * Math.cos(ang), ay = yf + rF * Math.sin(ang), by = yI - bh / 2 - 2, dx = xi - ax, dy = by - ay;
      // Carga factorial: el grosor crece con λ
      c.globalAlpha = (.5 + .5 * cerca) * (p > 0 ? 1 : 0); c.strokeStyle = c.fillStyle = k; c.lineWidth = .6 + 1.7 * l + 1.2 * cerca;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + dx * p * .97, ay + dy * p * .97); c.stroke();
      if (p > .98) punta(xi, by, ang, 9);
      if (pi > 0 && mov) { var u = (mov * .42 + n * .37) % 1; halo(ax + dx * u, ay + dy * u, 2.4, k, Math.sin(u * Math.PI) * pi); }
      // Error de medida
      c.globalAlpha = .8 * pi; c.strokeStyle = c.fillStyle = col.muted; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(xi, yE - rE); c.lineTo(xi, yI + bh / 2 + 3); c.stroke(); punta(xi, yI + bh / 2 + 1, -Math.PI / 2, 6);
      c.fillStyle = col.black; c.beginPath(); c.arc(xi, yE, rE, 0, 7); c.fill(); c.stroke();
      texto("δ", xi, yE, rE * 1.15, col.soft, pi, true);
      // Ítem
      c.globalAlpha = pi; c.fillStyle = col.card; c.fillRect(xi - bw / 2, yI - bh / 2, bw, bh);
      c.globalAlpha = .2 * cerca * pi; c.fillStyle = k; c.fillRect(xi - bw / 2, yI - bh / 2, bw, bh);
      c.globalAlpha = (.6 + .4 * cerca) * pi; c.strokeStyle = k; c.lineWidth = 1.4 + cerca; c.strokeRect(xi - bw / 2, yI - bh / 2, bw, bh);
      texto("x", xi, yI, ancho ? 15 : 13, col.text, pi, true, n + 1);
      // Valor de λ sobre la flecha
      if (ancho) {
        var lx = ax + dx * .56, ly = ay + dy * .56;
        c.globalAlpha = pi; c.fillStyle = col.black; c.fillRect(lx - 18, ly - 9, 36, 18);
        texto(num(l, 2), lx, ly, 12, cerca > .5 ? col.text : col.soft, pi, true);
      }
    }
    for (i = 0; i < nF; i++) {
      var q = suave((vida - i * .15) / .7), yy = yF + bal(i), kk = col[color[i]];
      c.fillStyle = kk; c.globalAlpha = .1 * q; c.beginPath(); c.arc(xs[i], yy, rF * q * (1.32 + .07 * Math.sin(mov * 1.6 + i)), 0, 7); c.fill();
      c.globalAlpha = q; c.fillStyle = col.card; c.beginPath(); c.arc(xs[i], yy, rF * q, 0, 7); c.fill();
      c.strokeStyle = kk; c.lineWidth = 2.2; c.stroke();
      texto("ξ", xs[i], yy, ancho ? 21 : 17, col.text, q, true, i + 1);
    }

    // Lectura de la escala: θ y percentil
    if (foco > 0 && foco < W) {
      var ys = suelo - alto * dens(z, 0, 1), arriba = suelo - Math.max(hRobot, alto) - 12, s = "θ = " + num(z, 2) + " · percentil " + lim(Math.round(acumulada(z) * 100), 1, 99);
      c.globalAlpha = .7; c.strokeStyle = col.text; c.lineWidth = 1; c.setLineDash([3, 4]);
      c.beginPath(); c.moveTo(foco, suelo); c.lineTo(foco, arriba + 8); c.stroke(); c.setLineDash([]);
      halo(foco, ys, 4.5, col.gold, 1);
      c.font = '500 13px "JetBrains Mono", monospace'; var m = c.measureText(s).width / 2 + 8, xt = lim(foco, m + 6, W - m - 6);
      c.globalAlpha = .85; c.fillStyle = col.black; c.fillRect(xt - m, arriba - 13, 2 * m, 22);
      texto(s, xt, arriba - 2, 13, col.text, 1, true);
    }
    c.globalAlpha = 1;
  }

  // ---------- Bucle y controles ----------
  function dibuja(dt) {
    escena();
    var meta = puntero == null ? xRobot : puntero;
    foco = !dt || (puntero == null && Math.abs(meta - foco) < 6) ? meta : foco + (meta - foco) * (1 - Math.exp(-dt * 9));
    if (quieto()) vida = 99;
    pinta(vida);
  }
  function bucle(ms) {
    raf = 0;
    var dt = Math.min(.05, Math.max(0, ms - antes) / 1000); antes = ms; t += dt; vida += dt;
    dibuja(dt);
    if (!pausa && visible && !quieto()) raf = requestAnimationFrame(bucle);
  }
  function arranca() { if (!raf && !pausa && visible && !quieto()) { antes = performance.now(); raf = requestAnimationFrame(bucle); } }
  function pon(p) { pausa = p; caja.classList.toggle("is-pausa", p); btn.textContent = p ? "Seguir" : "Pausar"; }
  btn.addEventListener("click", function () { pon(!pausa); arranca(); });
  otra.addEventListener("click", function () { t = vida = 0; clave = ""; puntero = null; pon(false); dibuja(0); btn.focus({ preventScroll: true }); arranca(); });
  function apunta(e) { puntero = e.clientX - caja.getBoundingClientRect().left; if (!raf) dibuja(0); }
  function suelta() { puntero = null; if (!raf) dibuja(0); }
  lienzo.addEventListener("pointermove", apunta);
  lienzo.addEventListener("pointerdown", apunta);
  lienzo.addEventListener("pointerleave", suelta);
  lienzo.addEventListener("pointercancel", suelta);
  function ajusta() {
    btn.hidden = quieto(); otra.hidden = modo !== "fin" || quieto();
    if (quieto()) pon(false);
    mide(); dibuja(0); arranca();
  }
  window.addEventListener("resize", ajusta);
  if (mq && mq.addEventListener) mq.addEventListener("change", ajusta);
  if (window.MutationObserver) new MutationObserver(ajusta).observe(doc, { attributes: true, attributeFilter: ["data-wb-quieto", "data-wb-tema", "data-wb-texto"] });
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('500 14px "JetBrains Mono"'), document.fonts.load('500 14px "JetBrains Mono"', "ξθδ")]).then(function () { if (!raf) dibuja(0); }, function () {});
  caja.classList.add("is-listo");
  ajusta();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; arranca(); }, { threshold: .15 }).observe(caja);
  else arranca();
})();
