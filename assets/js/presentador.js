/* Robot presentador de la portada: cara de TRI (dos curvas del ítem) y cuerpo de AFC (un factor con cuatro ítems).
   Entra por la izquierda, saluda, camina por la escala θ hasta la derecha y presenta la web.
   Sin JavaScript, con movimiento reducido o con «Parar animaciones» se ve directamente la escena final. */
(function () {
  "use strict";
  var caja = document.getElementById("presentador");
  if (!caja) return;
  var robot = caja.querySelector(".wb-pres-robot"), dice = caja.querySelector(".wb-pres-dice"), btn = caja.querySelector(".wb-pres-btn"), linea = caja.querySelector(".wb-pres-eje i");
  var doc = document.documentElement, mq = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  // Textos: se pueden cambiar aquí
  var SALUDO = ["¡Hola! Soy el agente de Wilson", "Te enseño su web en un momento."];
  var PARADAS = [
    ["Psicometría", "TRI, análisis factorial y validación de escalas con R."],
    ["Ciencia de datos", "Limpieza, visualización y modelado con R y Python."],
    ["Laboratorios y blog", "Para practicar y entender cada idea paso a paso."]
  ];
  var VEL = 190, T_SALUDO = 2.8, T_PARADA = 3;
  var t = 0, antes = 0, raf = 0, pausa = false, visible = !("IntersectionObserver" in window), modo = "", clave = "";

  function quieto() { return (mq && mq.matches) || doc.hasAttribute("data-wb-quieto"); }
  function fase(m) {
    if (m === modo) return;
    modo = m;
    ["anda", "saluda", "ensena", "fin"].forEach(function (k) { caja.classList.toggle("is-" + k, k === m); });
    btn.textContent = m === "fin" ? "Repetir" : "Pausar";
  }
  function habla(par) {
    if (par[0] === clave) return;
    clave = par[0]; dice.textContent = "";
    var b = document.createElement("b"); b.textContent = par[0];
    dice.appendChild(b); dice.appendChild(document.createTextNode(par[1]));
  }
  function coloca(x, fin) {
    robot.style.setProperty("--x", x.toFixed(1) + "px");
    linea.style.setProperty("--avance", fin > 0 ? Math.max(0, Math.min(1, (x + robot.clientWidth / 2) / (fin + robot.clientWidth / 2))) : 1);
  }
  function escena() {
    var ancho = robot.getBoundingClientRect().width, fin = caja.clientWidth - ancho, ini = -(caja.getBoundingClientRect().left + ancho + 10);
    var t1 = -ini / VEL, t2 = t1 + T_SALUDO, t3 = t2 + fin / VEL, t4 = t3 + PARADAS.length * T_PARADA;
    if (quieto() || t >= t4) { t = Math.max(t, t4); fase("fin"); coloca(fin, fin); return false; }
    if (t < t1) { fase("anda"); coloca(ini + VEL * t, fin); }
    else if (t < t2) { fase("saluda"); habla(SALUDO); coloca(0, fin); }
    else if (t < t3) { fase("anda"); coloca(VEL * (t - t2), fin); }
    else { fase("ensena"); habla(PARADAS[Math.min(PARADAS.length - 1, Math.floor((t - t3) / T_PARADA))]); coloca(fin, fin); }
    return true;
  }
  function bucle(ms) {
    raf = 0;
    t += Math.min(.05, (ms - antes) / 1000); antes = ms;
    if (escena() && !pausa && visible) raf = requestAnimationFrame(bucle);
  }
  function arranca() { if (!raf && !pausa && visible) { antes = performance.now(); raf = requestAnimationFrame(bucle); } }

  btn.addEventListener("click", function () {
    if (modo === "fin") { t = 0; pausa = false; clave = ""; }
    else pausa = !pausa;
    caja.classList.toggle("is-pausa", pausa);
    escena();
    if (pausa) btn.textContent = "Seguir"; else if (modo !== "fin") btn.textContent = "Pausar";
    arranca();
  });
  function ajusta() { btn.hidden = quieto(); if (quieto()) { pausa = false; caja.classList.remove("is-pausa"); } escena(); }
  window.addEventListener("resize", ajusta);
  if (mq && mq.addEventListener) mq.addEventListener("change", ajusta);
  if (window.MutationObserver) new MutationObserver(ajusta).observe(doc, { attributes: true, attributeFilter: ["data-wb-quieto"] });
  caja.classList.add("is-listo");
  ajusta();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; arranca(); }, { threshold: .3 }).observe(caja);
  else arranca();
})();
