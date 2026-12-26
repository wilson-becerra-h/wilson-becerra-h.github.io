// Panel de accesibilidad: color, tamaño, letra y ayudas de lectura.
// Se carga en <head> para aplicar lo guardado antes de pintar la página.
(function () {
  "use strict";
  var KEY = "wb-accesibilidad", doc = document.documentElement;
  var BASE = { tema: "original", texto: "100", letra: "original", espacio: false, enlaces: false, quieto: false, regla: false };
  var GRUPOS = [
    ["tema", "Colores", [["original", "Oscuro"], ["claro", "Claro crema"], ["contraste", "Alto contraste"]]],
    ["texto", "Tamaño del texto", [["100", "Normal"], ["120", "Grande"], ["140", "Muy grande"]]],
    ["letra", "Tipo de letra", [["original", "Original"], ["legible", "Muy legible"], ["dislexia", "Dislexia"]]]
  ];
  var AYUDAS = [["espacio", "Más espacio entre letras y líneas"], ["enlaces", "Subrayar los enlaces"],
    ["quieto", "Parar animaciones"], ["regla", "Guía de lectura"]];
  var est = {}, regla = null;

  function leer() {
    var g = {};
    try { g = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    Object.keys(BASE).forEach(function (k) { est[k] = k in g ? g[k] : BASE[k]; });
    // Sin elección propia, se respeta la preferencia de contraste del sistema
    if (!("tema" in g) && window.matchMedia && matchMedia("(prefers-contrast: more)").matches) est.tema = "contraste";
  }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(est)); } catch (e) {} }

  function aplicar() {
    Object.keys(BASE).forEach(function (k) {
      if (est[k] === BASE[k]) doc.removeAttribute("data-wb-" + k);
      else doc.setAttribute("data-wb-" + k, est[k] === true ? "si" : est[k]);
    });
    if (!document.body) return;
    if (est.quieto) {
      var b = document.querySelector(".wb-tds-ctrl button");
      if (b && /pausar/i.test(b.textContent)) b.click();
    }
    if (est.regla && !regla) {
      regla = document.createElement("div");
      regla.id = "wb-regla"; regla.setAttribute("aria-hidden", "true");
      document.body.appendChild(regla);
    } else if (!est.regla && regla) { regla.remove(); regla = null; }
  }
  function mover(e) { if (regla) regla.style.top = e.clientY + "px"; }

  function montar() {
    // Enlace para saltar el menú con el teclado (las versiones nuevas de Quarto ya traen uno)
    var main = document.querySelector("main") || document.getElementById("quarto-content");
    if (main) {
      if (!main.id) main.id = "contenido";
      main.setAttribute("tabindex", "-1");
      if (!document.querySelector('a[href$="#' + main.id + '"]')) {
        var salto = document.createElement("a");
        salto.className = "wb-salto"; salto.href = "#" + main.id; salto.textContent = "Saltar al contenido";
        document.body.insertBefore(salto, document.body.firstChild);
      }
    }

    var caja = document.createElement("div");
    caja.id = "wb-acc";
    caja.innerHTML =
      '<button type="button" id="wb-acc-btn" aria-expanded="false" aria-controls="wb-acc-panel" aria-label="Accesibilidad" title="Accesibilidad">' +
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.6" r="1.7"/><path d="M4.5 8.6l7.5 1.6 7.5-1.6M12 10.2v4.6M12 14.8l-3 6M12 14.8l3 6"/></svg></button>' +
      '<div id="wb-acc-panel" role="dialog" aria-labelledby="wb-acc-t" hidden><div class="wb-acc-cab"><p id="wb-acc-t">Accesibilidad</p>' +
      '<button type="button" class="wb-acc-x" aria-label="Cerrar">✕</button></div>' +
      GRUPOS.map(function (g) {
        return "<fieldset><legend>" + g[1] + '</legend><div class="wb-acc-ops">' + g[2].map(function (o) {
          return '<label><input type="radio" name="wb-' + g[0] + '" data-k="' + g[0] + '" value="' + o[0] + '"><span>' + o[1] + "</span></label>";
        }).join("") + "</div></fieldset>";
      }).join("") +
      "<fieldset><legend>Ayudas de lectura</legend>" + AYUDAS.map(function (a) {
        return '<label class="wb-acc-chk"><input type="checkbox" data-k="' + a[0] + '"><span>' + a[1] + "</span></label>";
      }).join("") + '</fieldset><button type="button" class="wb-acc-reset">Restablecer</button></div>';
    document.body.appendChild(caja);

    var btn = caja.querySelector("#wb-acc-btn"), panel = caja.querySelector("#wb-acc-panel");
    function pintar() {
      caja.querySelectorAll("input").forEach(function (i) {
        var k = i.getAttribute("data-k");
        i.checked = i.type === "radio" ? est[k] === i.value : !!est[k];
      });
    }
    function abrir(si) {
      if (si && caja !== document.body.lastElementChild) document.body.appendChild(caja); // por encima del aviso de cookies
      panel.hidden = !si; btn.setAttribute("aria-expanded", String(si));
      if (si) panel.querySelector("input:checked").focus(); else btn.focus();
    }
    btn.addEventListener("click", function () { abrir(panel.hidden); });
    caja.querySelector(".wb-acc-x").addEventListener("click", function () { abrir(false); });
    caja.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) abrir(false); });
    document.addEventListener("pointerdown", function (e) {
      if (!panel.hidden && !caja.contains(e.target)) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    });
    caja.addEventListener("change", function (e) {
      var k = e.target.getAttribute("data-k");
      est[k] = e.target.type === "radio" ? e.target.value : e.target.checked;
      guardar(); aplicar();
    });
    caja.querySelector(".wb-acc-reset").addEventListener("click", function () {
      Object.keys(BASE).forEach(function (k) { est[k] = BASE[k]; });
      guardar(); aplicar(); pintar();
    });
    document.addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("pointerdown", mover, { passive: true });
    pintar(); aplicar();
  }

  leer(); aplicar();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
