// Esquemas animados: las mismas seis piezas, vistas desde cinco perspectivas.
(() => {
"use strict";
const $ = i => document.getElementById(i), NS = "http://www.w3.org/2000/svg";
const N = {
  ds: ["#C08A3E", "Ciencia de datos", "Sacar conocimiento útil de los datos: preguntar, limpiar, analizar, modelar y comunicar. Usa estadística y, cuando conviene, IA."],
  ia: ["#C8C8CE", "Inteligencia artificial", "El campo que construye sistemas capaces de hacer tareas que asociamos con la inteligencia."],
  ml: ["#8FB8A8", "Machine learning", "Aprendizaje automático: métodos que encuentran patrones en los datos o aprenden de la experiencia."],
  dl: ["#7d9dea", "Deep learning", "Aprendizaje profundo: machine learning con redes neuronales de muchas capas."],
  gen: ["#ea8aa0", "IA generativa", "Sistemas que crean contenido nuevo. El nombre indica para qué sirven, no con qué técnica están hechos."],
  llm: ["#f3c3ce", "LLM", "Modelos grandes de lenguaje. Los actuales son redes profundas y casi siempre se usan para generar texto."]
};
const K = Object.keys(N);
// Por vista: [cx, cy, rx, ry, etiqueta x, etiqueta y, líneas]. Una pieza que falta se desvanece.
const V = [
  { n: "Una dentro de otra", t: "La vista más repetida", p: "Cada círculo es una parte del anterior. Es el dibujo que verás en casi todas partes y sirve para empezar.",
    si: "Todo deep learning es machine learning, y todo machine learning es IA.", no: "Hace creer que el deep learning solo sirve para generar, o que todo lo generativo es profundo. Tampoco dice dónde va la ciencia de datos.",
    g: { ia: [200, 205, 192, 192, 200, 38, ["IA"]], ml: [200, 237, 156, 156, 200, 106, ["Machine learning"]], dl: [200, 266, 122, 122, 200, 170, ["Deep learning"]], gen: [200, 294, 88, 88, 200, 236, ["IA generativa"]], llm: [200, 322, 50, 50, 200, 327, ["LLM"]] } },
  { n: "Con ciencia de datos", t: "La ciencia de datos se cruza con la IA", p: "Comparten el machine learning, pero ninguna contiene a la otra. Un informe con medias y gráficos es ciencia de datos sin IA. Un robot que sigue reglas es IA sin ciencia de datos.",
    si: "Por qué un científico de datos usa machine learning sin que todo su trabajo sea IA.", no: "Las fronteras son borrosas y cambian según quién las dibuje. Además, aquí no aparece la parte generativa.",
    g: { ds: [138, 200, 130, 150, 66, 196, ["Ciencia", "de datos"]], ia: [252, 200, 140, 150, 290, 84, ["IA"]], ml: [232, 216, 100, 98, 232, 150, ["Machine", "learning"]], dl: [248, 246, 56, 54, 248, 242, ["Deep", "learning"]] } },
  { n: "Técnica y objetivo", t: "Deep learning y generativa se cruzan", p: "El deep learning es una técnica: cómo se hace. La IA generativa es un objetivo: para qué se usa. Por eso ninguna está entera dentro de la otra. En el cruce están los LLM y los creadores de imágenes.",
    si: "La duda más común. Prueba los ejemplos de abajo: cada punto cae en su sitio.", no: "El tamaño de las zonas no indica cantidad. Hoy casi toda la IA generativa que usamos está en el cruce.",
    g: { ia: [200, 200, 194, 194, 200, 36, ["IA"]], ml: [185, 222, 150, 130, 185, 122, ["Machine learning"]], dl: [135, 235, 82, 82, 97, 212, ["Deep", "learning"]], gen: [250, 235, 108, 72, 278, 206, ["IA generativa"]], llm: [180, 235, 30, 30, 180, 237, ["LLM"]] } },
  { n: "Qué es cada cosa", t: "No son palabras del mismo tipo", p: "Se discute qué va dentro de qué porque se mezclan campos, técnicas, objetivos y modelos. Es como preguntar si «cocinar al horno» está dentro de «postre»: unas veces coinciden y otras no.",
    si: "De dónde viene la confusión.", no: "No enseña los solapamientos, solo qué se apoya en qué.",
    cap: [[200, 18, "Campos: de qué se ocupan"], [200, 151, "Técnicas: cómo se hace"], [112, 284, "Objetivo: para qué"], [288, 284, "Tipo de modelo"]],
    l: [["ia", "ml"], ["ds", "ml"], ["ml", "dl"], ["dl", "gen"], ["dl", "llm"], ["llm", "gen"]],
    g: { ia: [112, 76, 46, 46, 112, 81, ["IA"]], ds: [288, 76, 46, 46, 288, 73, ["Ciencia", "de datos"]], ml: [112, 209, 46, 46, 112, 206, ["Machine", "learning"]], dl: [288, 209, 46, 46, 288, 206, ["Deep", "learning"]], gen: [112, 342, 46, 46, 112, 339, ["IA gene-", "rativa"]], llm: [288, 342, 46, 46, 288, 347, ["LLM"]] } },
  { n: "En el tiempo", t: "Fueron llegando una tras otra", p: "Cada nombre se hizo popular en un momento distinto. Las fechas son hitos orientativos: las ideas suelen ser anteriores.",
    si: "Por qué hoy «IA» suena a ChatGPT, aunque el campo tenga más de medio siglo.", no: "Lo nuevo no sustituye a lo anterior. Todo sigue en uso.",
    l: [["ia", "ml"], ["ml", "ds"], ["ds", "dl"], ["dl", "gen"], ["gen", "llm"]], izq: 1,
    g: { ia: [48, 36, 27, 27, 92, 32, ["1956 · IA", "Encuentro de Dartmouth"]], ml: [48, 102, 27, 27, 92, 98, ["1959 · Machine learning", "Samuel y su juego de damas"]], ds: [48, 168, 27, 27, 92, 164, ["2001 · Ciencia de datos", "Cleveland la propone como disciplina"]], dl: [48, 234, 27, 27, 92, 230, ["2006 · Deep learning", "Hinton reaviva las redes profundas"]], gen: [48, 300, 27, 27, 92, 296, ["2014 · IA generativa", "Redes GAN, de Goodfellow y otros"]], llm: [48, 366, 27, 27, 92, 362, ["2018 · LLM", "Primer GPT y BERT"]] } }
];
// Ejemplos para la vista «Técnica y objetivo»: posición, piezas a las que pertenece y motivo
const E = [
  ["Reconocer una cara", 92, 268, ["ia", "ml", "dl"], "Es deep learning y no genera nada: solo identifica."],
  ["Un asistente como ChatGPT", 180, 252, ["ia", "ml", "dl", "gen", "llm"], "Está en todos los círculos a la vez."],
  ["Crear una imagen", 180, 286, ["ia", "ml", "dl", "gen"], "Es profundo y generativo, pero no es un modelo de lenguaje."],
  ["Cadena de Markov que escribe", 290, 252, ["ia", "ml", "gen"], "Genera texto contando qué palabra sigue a otra, sin redes profundas."],
  ["Plantilla que redacta avisos", 346, 237, ["ia", "gen"], "Genera texto con reglas escritas a mano. No aprende."],
  ["Filtro de spam sencillo", 215, 322, ["ia", "ml"], "Aprende de correos, pero ni es profundo ni genera."],
  ["Deep Blue, de ajedrez", 200, 374, ["ia"], "Ganó a Kaspárov en 1997 sobre todo con búsqueda y reglas de evaluación."]
];

const svg = $("rel"), mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
const gL = mk("g", {}, svg), gC = mk("g", {}, svg), gP = mk("g", { "pointer-events": "none" }, svg), gT = mk("g", { "pointer-events": "none" }, svg), caps = mk("g", { "pointer-events": "none" }, svg);
const orden = ["ia", "ds", "ml", "dl", "gen", "llm"], P = {};
orden.forEach((k, i) => {
  const e = mk("ellipse", { fill: N[k][0], stroke: N[k][0], "stroke-width": 2 }, gC); e.style.cursor = "pointer"; e.addEventListener("click", () => elige(k));
  P[k] = { e, t: mk("text", {}, gT), now: [200, 200, 0, 0, 200, 200, 0], from: null, to: null, f: i * 1.3 };
});
const lin = Array.from({ length: 6 }, () => mk("line", { stroke: "#A9A9B2", "stroke-width": 2, "stroke-dasharray": "5 7", opacity: 0 }, gL));
const puntos = Array.from({ length: 30 }, (_, i) => ({ k: K[i % 6], a: i * 2.4, r: .3 + .6 * ((i * 37 % 100) / 100), v: (i % 2 ? 1 : -1) * (.12 + (i % 5) * .03), e: mk("circle", { r: 2, fill: N[K[i % 6]][0] }, gP) }));
const caso = mk("circle", { r: 8, fill: "#fff", stroke: "#000", "stroke-width": 2, opacity: 0 }, gP), pc = { now: [200, -12], from: [200, -12], to: [200, -12] };

let v = 0, sel = null, ej = null, t0 = 0, tj = 0, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, visible = true, raf = 0, reloj = 0, gira = 0, ult = 0;
const DUR = 1100, suave = x => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
let fs = 15;
const letra = () => { const w = svg.clientWidth || 360; fs = Math.min(15.5, Math.max(11, 16.5 * 400 / w)); [gT, caps].forEach(g => g.setAttribute("font-size", fs)); rotulos(); };
const rotulos = () => orden.forEach(k => {
  const g = V[v].g[k]; if (!g) return;
  P[k].t.setAttribute("text-anchor", V[v].izq ? "start" : "middle");
  P[k].t.innerHTML = g[6].map((s, i) => `<tspan x="0" dy="${i ? fs * 1.15 : 0}"${V[v].izq && i ? ` font-weight="400" font-size="${fs * .86}" fill="#C0C0C8"` : ""}>${s}</tspan>`).join("");
});
const activo = k => ej !== null ? E[ej][3].includes(k) : sel ? sel === k : null;
const dibuja = ms => {
  const q = suave((ms - t0) / DUR), flota = quieto ? 0 : 1, pos = {};
  orden.forEach(k => {
    const p = P[k]; p.now = p.to.map((x, i) => p.from[i] + (x - p.from[i]) * q);
    const [cx, cy, rx, ry, lx, ly, o] = p.now, s = gira / 1000 + p.f, m = flota * Math.min(1, rx / 60), dx = Math.sin(s * .8) * 1.6 * m, dy = Math.cos(s * .65) * 1.6 * m, a = activo(k);
    pos[k] = [cx + dx, cy + dy, rx, ry, o];
    p.e.setAttribute("cx", cx + dx); p.e.setAttribute("cy", cy + dy); p.e.setAttribute("rx", Math.max(0, rx)); p.e.setAttribute("ry", Math.max(0, ry));
    p.e.setAttribute("opacity", o); p.e.setAttribute("fill-opacity", a ? .34 : a === null ? .13 : .04); p.e.setAttribute("stroke-opacity", a === false ? .4 : 1); p.e.setAttribute("stroke-width", a ? 3.5 : 2);
    p.e.style.pointerEvents = o < .5 ? "none" : "auto";
    p.t.setAttribute("transform", `translate(${lx + dx},${ly + dy})`); p.t.setAttribute("opacity", o * Math.max(0, q * 2 - 1) * (a === false ? .65 : 1));
  });
  puntos.forEach(d => {
    const [cx, cy, rx, ry, o] = pos[d.k], a = d.a + gira / 1000 * d.v;
    d.e.setAttribute("cx", cx + Math.cos(a) * rx * d.r); d.e.setAttribute("cy", cy + Math.sin(a) * ry * d.r); d.e.setAttribute("opacity", o * .55);
  });
  const L = V[v].l || [];
  lin.forEach((e, i) => {
    const c = L[i]; if (!c) return e.setAttribute("opacity", 0);
    const A = pos[c[0]], B = pos[c[1]], h = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / h, uy = (B[1] - A[1]) / h;
    e.setAttribute("x1", A[0] + ux * A[2]); e.setAttribute("y1", A[1] + uy * A[3]); e.setAttribute("x2", B[0] - ux * B[2]); e.setAttribute("y2", B[1] - uy * B[3]);
    e.setAttribute("stroke-dashoffset", -gira / 60); e.setAttribute("opacity", Math.max(0, q * 2 - 1) * .8);
  });
  caps.setAttribute("opacity", Math.max(0, q * 2 - 1));
  const r = suave((ms - tj) / 900); pc.now = pc.to.map((x, i) => pc.from[i] + (x - pc.from[i]) * r);
  caso.setAttribute("cx", pc.now[0]); caso.setAttribute("cy", pc.now[1]); caso.setAttribute("opacity", ej === null ? 0 : 1);
};
const bucle = ms => {
  raf = 0; if (!quieto) gira += Math.min(50, ms - ult); ult = ms; dibuja(ms);
  if (visible && (!quieto || ms - t0 < DUR || ms - tj < 900)) raf = requestAnimationFrame(bucle);
};
const anda = () => { if (!raf) { ult = performance.now(); raf = requestAnimationFrame(bucle); } };
const ahora = () => quieto ? performance.now() - 5000 : performance.now();

const texto = () => {
  const d = V[v];
  $("relT").textContent = d.t; $("relP").textContent = d.p; $("relSi").textContent = d.si; $("relNo").textContent = d.no;
  document.querySelectorAll("#vistas button").forEach((b, i) => b.setAttribute("aria-pressed", i === v));
  svg.setAttribute("aria-label", `Esquema animado. ${d.t}. ${d.p}`);
};
const pinta = () => {
  document.querySelectorAll("#piezas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === sel));
  document.querySelectorAll("#casos button").forEach((b, i) => b.setAttribute("aria-pressed", i === ej));
  $("relDef").innerHTML = ej !== null ? `<b>${E[ej][0]}:</b> ${E[ej][4]}` : sel ? `<b>${N[sel][1]}.</b> ${N[sel][2]}` + (V[v].g[sel] ? "" : " <i>No aparece en esta vista.</i>") : "Toca un círculo o un nombre para ver qué es.";
  anda();
};
const vista = i => {
  v = i; if (i !== 2) ej = null;
  orden.forEach(k => { const g = V[v].g[k], n = P[k].now; P[k].from = n.slice(); P[k].to = g ? [...g.slice(0, 6), 1] : [n[0], n[1], n[2] * .6, n[3] * .6, n[4], n[5], 0]; });
  caps.innerHTML = (V[v].cap || []).map(c => `<text x="${c[0]}" y="${c[1]}" text-anchor="middle" style="fill:#C0C0C8;font-weight:500;stroke-width:10px">${c[2]}</text>`).join("");
  t0 = ahora(); rotulos(); texto(); pinta();
};
const elige = k => { sel = sel === k ? null : k; ej = null; pinta(); };
const para = () => { clearInterval(reloj); reloj = 0; $("recorrido").textContent = "Ver las cinco seguidas"; };

$("vistas").innerHTML = V.map(d => `<button>${d.n}</button>`).join("");
$("piezas").innerHTML = K.map(k => `<button data-k="${k}" style="--c:${N[k][0]}">${N[k][1]}</button>`).join("");
$("casos").innerHTML = E.map(e => `<button>${e[0]}</button>`).join("");
const idx = e => { const b = e.target.closest("button"); return b ? [...b.parentNode.children].indexOf(b) : -1; };
$("vistas").addEventListener("click", e => { const i = idx(e); if (i >= 0) { para(); vista(i); } });
$("piezas").addEventListener("click", e => { const i = idx(e); if (i >= 0) { para(); elige(K[i]); } });
$("casos").addEventListener("click", e => {
  const i = idx(e); if (i < 0) return; para(); sel = null; if (v !== 2) vista(2);
  pc.from = ej === null ? [E[i][1], -12] : pc.now.slice(); pc.to = [E[i][1], E[i][2]]; ej = i; tj = ahora(); pinta();
  const r = svg.getBoundingClientRect(); if (r.bottom < 120 || r.top > innerHeight - 120) svg.scrollIntoView({ block: "center", behavior: quieto ? "auto" : "smooth" });
});
$("recorrido").onclick = () => {
  if (reloj) return para();
  sel = null; vista(0); $("recorrido").textContent = "Detener";
  reloj = setInterval(() => { if (v >= V.length - 1) return para(); vista(v + 1); }, 6000);
};
const bm = $("mover"), rot = () => bm.textContent = quieto ? "Activar movimiento" : "Parar movimiento";
bm.onclick = () => { quieto = !quieto; rot(); anda(); }; rot();
new ResizeObserver(letra).observe(svg);
new IntersectionObserver(x => { visible = x[0].isIntersecting; if (visible) anda(); }).observe(svg);
vista(0); letra();
})();
