// Botones «Regresar» y «Página principal».
// Se carga en las páginas de Quarto (assets/site.html) y en los laboratorios, que no llevan el menú de la web.
(function () {
  "use strict";
  if (window.top !== window.self || document.querySelector(".wb-volver")) return;
  var ruta = location.pathname, cuarto = document.getElementById("quarto-content"), destino, texto;
  if (cuarto) {
    // Solo en fichas, entradas y novedades; los listados y páginas generales ya están en el menú
    var m = ruta.match(/\/(recursos|blog\/posts|novedades)\/([^/]+)/);
    if (!m || /^index(\.html)?$/.test(m[2])) return;
    if (m[1] === "blog/posts") { destino = "/blog/"; texto = "el blog"; }
    else if (m[1] === "novedades") { destino = "/novedades/"; texto = "las novedades"; }
    else if (document.body.classList.contains("wb-datos")) { destino = "/ciencia-datos/"; texto = "los recursos de ciencia de datos"; }
    else { destino = "/recursos/"; texto = "los recursos de psicometría"; }
  } else {
    // Laboratorio: a la ficha del recurso, /recursos/<nombre>/
    var r = ruta.match(/^(.*\/recursos\/[^/]+\/)/);
    destino = r ? r[1] : "/"; texto = "la ficha del recurso";
  }
  var css = document.createElement("style");
  css.textContent =
    ".wb-volver{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:10px 16px;box-sizing:border-box;flex:none;background:#0F0F11;border-bottom:1px solid #34343B;font:600 15px/1.2 'Space Grotesk','Hanken Grotesk',system-ui,sans-serif}" +
    ".wb-volver.en-ficha{background:none;border:0;padding:0;margin:0 0 1.4rem}" +
    ".wb-volver a,.wb-volver a:visited{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;box-sizing:border-box;border:1px solid #5A5A64;border-radius:10px;background:#0F0F11;color:#E8E2D4!important;text-decoration:none!important}" +
    ".wb-volver a:hover{border-color:#E3B95F;color:#E3B95F!important}" +
    ".wb-volver a:focus-visible{outline:3px solid #E3B95F;outline-offset:2px}" +
    "@media print{.wb-volver{display:none}}";
  document.head.appendChild(css);
  var nav = document.createElement("div");
  nav.className = "wb-volver" + (cuarto ? " en-ficha" : "");
  nav.setAttribute("role", "navigation"); // es un div porque algunos laboratorios dan estilo a todos los <nav>
  nav.setAttribute("aria-label", "Volver");
  [["← Regresar", destino, "Regresar a " + texto], ["Página principal", "/", "Ir a la página principal"]].forEach(function (b) {
    var a = document.createElement("a");
    a.textContent = b[0]; a.href = b[1]; a.title = b[2];
    nav.appendChild(a);
  });
  var sitio = cuarto ? document.querySelector("main") || cuarto : document.body;
  sitio.insertBefore(nav, sitio.firstChild);
})();
