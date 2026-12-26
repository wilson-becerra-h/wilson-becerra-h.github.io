// Pide nombre y correo (sin cuenta ni contraseña) para abrir laboratorios y descargar archivos de /recursos/.
// Las respuestas van a un formulario de Google (Drive de Wilson). Sin "formulario", no se pide nada.
// Es una puerta de cortesía: la web es estática y el repositorio es público, así que no protege los archivos.
(function () {
  "use strict";
  var C = window.WB_REGISTRO || {
    formulario: "",          // https://docs.google.com/forms/d/e/XXXX/formResponse
    nombre: "", correo: "", novedades: "", recurso: "",   // entry.123456 de cada pregunta
    privacidad: "/privacidad.html"
  };
  if (!C.formulario || !/\/recursos\/[^/]+\//.test(location.pathname)) return;

  var CLAVE = "wb-registro";
  var hecho = false;
  try { hecho = localStorage.getItem(CLAVE) === "1"; } catch (e) {}
  if (hecho) return;

  var base = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  var titulo = (document.querySelector("h1.title") || {}).textContent || document.title;
  function esRecurso(a) {
    var u = a.href.replace(/[?#].*$/, "");
    return u.indexOf(base) === 0 && u !== base && u !== base + "index.html" && !/\.(png|jpe?g|svg|webp)$/i.test(u);
  }

  var d = document.createElement("dialog");
  d.className = "wb-registro";
  d.setAttribute("aria-labelledby", "wb-reg-t");
  d.innerHTML =
    '<button type="button" class="wb-reg-x" aria-label="Cerrar">✕</button>' +
    '<form><h2 id="wb-reg-t">Pon tu nombre y tu correo para entrar</h2>' +
    '<p>Es gratis, sin contraseña ni cuenta. Solo una vez en este navegador.</p>' +
    '<label for="wb-reg-n">Nombre</label><input id="wb-reg-n" name="n" autocomplete="name" required maxlength="120">' +
    '<label for="wb-reg-c">Correo</label><input id="wb-reg-c" name="c" type="email" autocomplete="email" required maxlength="160">' +
    '<input class="wb-reg-trampa" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<label class="wb-reg-ok"><input type="checkbox" name="nov"><span>Sí, quiero que Wilson me avise de recursos nuevos (opcional).</span></label>' +
    '<button type="submit" class="wb-btn wb-btn-primary">Entrar</button>' +
    '<p class="wb-reg-error" role="alert"></p>' +
    '<p class="wb-reg-nota">Responsable: Wilson Alexis Becerra Herrera. Uso tus datos para darte acceso y, si marcas la casilla, para avisarte de novedades. Puedes acceder a ellos o borrarlos escribiéndome. <a target="_blank" rel="noopener">Política de privacidad</a></p></form>' +
    '<div class="wb-reg-gracias" hidden><h2 tabindex="-1">Gracias, ya tienes acceso</h2><p>Puedes usar todos los recursos de la web desde este navegador.</p><a class="wb-btn wb-btn-primary">Abrir el recurso</a></div>';
  document.body.appendChild(d);
  d.querySelector(".wb-reg-nota a").href = C.privacidad;

  var pendiente = null, form = d.querySelector("form"), boton = form.querySelector("[type=submit]"), error = d.querySelector(".wb-reg-error");
  function abrir(a) { pendiente = a; error.textContent = ""; d.showModal(); }
  d.querySelector(".wb-reg-x").addEventListener("click", function () { d.close(); });

  document.addEventListener("click", function (e) {
    if (hecho) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || d.contains(a) || !esRecurso(a)) return;
    e.preventDefault(); e.stopImmediatePropagation(); abrir(a);
  }, true);

  // Laboratorios incrustados: no se cargan hasta dejar nombre y correo
  var marcos = [];
  document.querySelectorAll("main iframe[src]").forEach(function (f) {
    if (!esRecurso({ href: f.src })) return;
    var caja = document.createElement("div");
    caja.className = "wb-reg-puerta";
    caja.innerHTML = '<p>Pon tu nombre y tu correo y empieza a usarlo. Es gratis.</p><button type="button" class="wb-btn wb-btn-primary">Entrar</button>';
    caja.querySelector("button").addEventListener("click", function () { abrir(null); });
    marcos.push([f, f.getAttribute("src"), caja]);
    f.removeAttribute("src"); f.hidden = true; f.style.display = "none"; f.before(caja);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.web.value) { d.close(); return; }
    var q = new URLSearchParams();
    q.set(C.nombre, form.elements.n.value.trim());
    q.set(C.correo, form.elements.c.value.trim());
    q.set(C.novedades, form.elements.nov.checked ? "Sí" : "No");
    q.set(C.recurso, titulo.trim());
    boton.disabled = true; error.textContent = "";
    fetch(C.formulario, { method: "POST", mode: "no-cors", body: q }).then(function () {
      hecho = true;
      try { localStorage.setItem(CLAVE, "1"); } catch (x) {}
      if (typeof window.gtag === "function") window.gtag("event", "acceso_recurso", { pagina: location.pathname });
      marcos.forEach(function (m) { m[2].remove(); m[0].hidden = false; m[0].style.display = ""; m[0].setAttribute("src", m[1]); });
      if (!pendiente) { d.close(); return; }
      var g = d.querySelector(".wb-reg-gracias"), b = g.querySelector("a");
      b.href = pendiente.href;
      if (pendiente.hasAttribute("download")) { b.setAttribute("download", pendiente.getAttribute("download")); b.textContent = "Descargar"; }
      b.addEventListener("click", function () { setTimeout(function () { d.close(); }, 200); });
      form.hidden = true; g.hidden = false; g.querySelector("h2").focus();
    }).catch(function () {
      error.textContent = "No se ha podido enviar. Comprueba tu conexión e inténtalo otra vez.";
    }).then(function () { boton.disabled = false; });
  });
})();
