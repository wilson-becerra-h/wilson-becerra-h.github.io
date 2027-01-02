(() => {
"use strict";
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

/* ---------- mapa ---------- */
const F = {
  ia: ["#C8C8CE", "Inteligencia artificial", "El campo completo. Incluye sistemas con reglas y sistemas que aprenden.", "el GPS, un filtro de spam o un asistente de texto."],
  sim: ["var(--sim)", "IA simbólica", "Una persona escribe los conocimientos como reglas y la máquina razona con ellas. Se entiende bien por qué decide.", "un programa que comprueba si cumples los requisitos de una beca."],
  ml: ["var(--ml)", "Aprendizaje automático", "En lugar de escribir las reglas, se dan datos o experiencia y el sistema encuentra el patrón.", "estimar el precio de un piso a partir de otros vendidos."],
  sup: ["var(--ml)", "Aprendizaje supervisado", "Aprende con ejemplos que ya llevan la respuesta correcta, como un cuaderno con soluciones.", "correos marcados como «spam» o «normal»."],
  nos: ["var(--ml)", "Aprendizaje no supervisado", "Recibe datos sin respuestas y busca parecidos o grupos.", "descubrir perfiles de clientes que nadie había definido."],
  ref: ["var(--ref)", "Aprendizaje por refuerzo", "Actúa, recibe premios o castigos y ajusta lo que hace para ganar más a largo plazo.", "AlphaGo, que mejoró jugando contra sí mismo."],
  dl: ["var(--dl)", "Aprendizaje profundo", "Usa redes neuronales con muchas capas. Destaca con imágenes, sonido y texto.", "desbloquear el móvil con la cara."],
  gen: ["var(--gen)", "IA generativa", "Aprende cómo son los datos y crea otros nuevos que se les parecen.", "una imagen creada a partir de una descripción."],
  llm: ["var(--gen)", "LLM, modelo grande de lenguaje", "IA generativa especializada en texto. Predice, fragmento a fragmento, cómo sigue lo que lee.", "los modelos que usan ChatGPT, Claude o Gemini."]
};
const ver = k => {
  const f = F[k];
  $("ficha").style.setProperty("--c", f[0]);
  $("ficha").innerHTML = `<h3>${f[1]}</h3><p>${f[2]}</p><p><b>Ejemplo:</b> ${f[3]}</p>`;
  document.querySelectorAll("#cajas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
};
$("cajas").addEventListener("click", e => { const b = e.target.closest("button"); if (b) ver(b.dataset.k); });
ver("llm");

/* ---------- esquemas ---------- */
const C = { sim: "#E8E2D4", ml: "#8FB8A8", ref: "#E3B95F", dl: "#7d9dea", gen: "#ea8aa0" };
const caja = (x, y, w, t, c, lleno, h = 50) => {
  const l = t.split("|");
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${lleno ? c : "#17171A"}" stroke="${c}" stroke-width="1.5"/>` +
    l.map((s, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 5 + (i - (l.length - 1) / 2) * 17}"${lleno ? ' style="fill:#0F0F11;font-weight:700"' : ""}>${s}</text>`).join("");
};
const fl = (x1, y1, x2, y2) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${x2 - 9 * Math.cos(a + d)},${y2 - 9 * Math.sin(a + d)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#A9A9B2" stroke-width="1.5"/><polygon points="${x2},${y2} ${p(.45)} ${p(-.45)}" fill="#A9A9B2"/>`;
};
const punto = (x, y, c, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const txt = (x, y, t, c = "#C8C8CE") => `<text x="${x}" y="${y}" style="fill:${c}">${t}</text>`;
const red = (() => {
  const capas = [[50, 3], [115, 4], [180, 4], [245, 2]], pos = capas.map(([x, n]) => Array.from({ length: n }, (_, i) => [x, 62 + (i - (n - 1) / 2) * 27]));
  let s = "";
  for (let i = 0; i < 3; i++) for (const a of pos[i]) for (const b of pos[i + 1]) s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#4a5a85"/>`;
  return s + pos.flat().map(p => punto(p[0], p[1], C.dl, 8)).join("") + txt(50, 140, "entrada") + txt(148, 140, "capas") + txt(245, 140, "salida");
})();
const tipos = [
  ["sim", "IA simbólica", caja(8, 20, 84, "Hechos", C.sim) + caja(8, 84, 84, "Reglas", C.sim) + fl(94, 45, 116, 68) + fl(94, 109, 116, 88) + caja(118, 52, 82, "Razona", C.sim, 1) + fl(202, 77, 220, 77) + caja(222, 52, 90, "Conclusión", C.sim),
    "Si pasa esto, entonces haz aquello.", "Trámites, horarios, rutas y todo lo que tenga normas claras.", "Explica bien sus decisiones, pero no sabe qué hacer con lo que nadie previó."],
  ["ml", "Aprendizaje supervisado", caja(8, 20, 92, "Ejemplos +|respuestas", C.ml) + fl(102, 45, 122, 45) + caja(124, 20, 80, "Modelo", C.ml, 1) + caja(8, 90, 92, "Caso nuevo", C.ml) + fl(102, 108, 140, 73) + fl(190, 73, 218, 105) + caja(220, 90, 92, "Respuesta", C.ml),
    "Aprende de ejemplos resueltos.", "Clasificar (¿spam o no?) y estimar números (¿cuánto costará?).", "Necesita muchos ejemplos bien etiquetados."],
  ["ml", "Aprendizaje no supervisado", [[30, 40], [62, 92], [88, 50], [40, 72], [100, 98], [72, 34], [26, 104], [106, 72]].map(p => punto(p[0], p[1], "#A9A9B2")).join("") + fl(130, 72, 172, 72) +
    `<circle cx="215" cy="46" r="27" fill="none" stroke="${C.ml}" stroke-dasharray="4 4"/><circle cx="278" cy="84" r="30" fill="none" stroke="${C.ref}" stroke-dasharray="4 4"/>` +
    [[206, 38], [224, 42], [212, 58]].map(p => punto(p[0], p[1], C.ml)).join("") + [[266, 74], [288, 72], [270, 96], [292, 94], [280, 84]].map(p => punto(p[0], p[1], C.ref)).join("") + txt(66, 140, "datos sin nombre") + txt(246, 140, "grupos"),
    "Busca grupos sin que nadie los nombre.", "Segmentar clientes, ordenar temas, detectar lo raro.", "Los grupos hay que interpretarlos: pueden no significar nada."],
  ["ref", "Aprendizaje por refuerzo", caja(12, 50, 92, "Agente", C.ref, 1) + caja(216, 50, 92, "Entorno", C.ref) + `<path d="M58 48V26H262V40" fill="none" stroke="#A9A9B2" stroke-width="1.5"/>` + fl(262, 38, 262, 48) + `<path d="M262 102V124H58V110" fill="none" stroke="#A9A9B2" stroke-width="1.5"/>` + fl(58, 112, 58, 102) + txt(160, 20, "acción") + txt(160, 142, "premio y nueva situación"),
    "Prueba, recibe un premio y mejora.", "Juegos, robots y control de sistemas.", "Exige muchísimos intentos y un premio bien pensado."],
  ["dl", "Aprendizaje profundo", red,
    "Capas que pasan de lo simple a lo complejo.", "Reconocer imágenes, voz y texto.", "Pide muchos datos y cálculo, y cuesta explicar por qué decide."],
  ["gen", "IA generativa", caja(8, 50, 88, "Petición", C.gen) + fl(98, 75, 116, 75) + caja(118, 50, 84, "Modelo", C.gen, 1) + [["Texto", 8], ["Imagen", 56], ["Audio", 104]].map(([t, y]) => fl(204, 75, 228, y + 19) + caja(230, y, 80, t, C.gen, 0, 38)).join(""),
    "Crea contenido nuevo a partir de lo aprendido.", "Borradores, imágenes, voz, código e ideas.", "Puede inventar. Hay dudas abiertas sobre autoría y engaño."],
  ["gen", "LLM", txt(160, 26, "«El gato duerme en el…»", "#EDEDEF") + [["sofá", 150, "62 %"], ["suelo", 60, "25 %"], ["tejado", 31, "13 %"]].map(([t, w, p], i) => `<text x="62" y="${62 + i * 32}" style="text-anchor:end">${t}</text><rect x="74" y="${48 + i * 32}" width="${w}" height="18" rx="4" fill="${i ? "#7a4a57" : C.gen}"/><text x="${84 + w}" y="${62 + i * 32}" style="text-anchor:start">${p}</text>`).join(""),
    "Predice cómo sigue un texto. Los porcentajes son inventados.", "Conversar, resumir, traducir y programar.", "Suena seguro incluso cuando se equivoca."]
];
$("familias").innerHTML = tipos.map(t => `<article class="pan" style="--c:${C[t[0]]}"><h3>${t[1]}</h3><svg viewBox="0 0 320 156" role="img" aria-label="Esquema: ${t[1]}. ${t[3]}">${t[2]}</svg><p><b>${t[3]}</b></p><dl><div><dt>Para qué se usa</dt><dd>${t[4]}</dd></div><div><dt>Su límite</dt><dd>${t[5]}</dd></div></dl></article>`).join("");

/* ---------- cuestionarios ---------- */
const quiz = (id, nota, qs) => {
  let ok = 0, n = 0;
  $(id).innerHTML = qs.map((q, i) => `<div class="q" data-i="${i}"><p>${q[0]}</p><div class="op">${q[1].map((o, j) => `<button data-j="${j}">${o}</button>`).join("")}</div><p class="por" aria-live="polite"></p></div>`).join("");
  $(id).addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.closest(".q"), q = qs[d.dataset.i], bs = d.querySelectorAll("button"), bien = +b.dataset.j === q[2];
    bs.forEach(x => x.disabled = true); bs[q[2]].classList.add("si"); if (!bien) b.classList.add("no");
    d.querySelector(".por").textContent = (bien ? "Correcto. " : "No del todo. ") + q[3];
    n++; ok += bien; $(nota).innerHTML = `<b>${ok}</b> de ${n} ${n === 1 ? "respuesta" : "respuestas"}` + (n === qs.length ? ". Has terminado." : "");
  });
};
const T = ["Simbólica", "Supervisado", "No supervisado", "Por refuerzo", "Generativa"];
quiz("quiz1", "nota1", [
  ["Un programa calcula tu impuesto aplicando los artículos de la ley.", T, 0, "Las normas están escritas de antemano. El programa no aprende de ejemplos."],
  ["Un banco estima si un préstamo se devolverá, a partir de miles de préstamos antiguos con su resultado.", T, 1, "Cada ejemplo trae la respuesta: se devolvió o no."],
  ["Una tienda descubre que sus clientes forman cuatro grupos que nadie había definido.", T, 2, "No había etiquetas. El sistema ha buscado parecidos."],
  ["Un robot aprende a caminar cayéndose y recibiendo puntos cuando avanza.", T, 3, "Prueba, recibe una recompensa y ajusta su conducta."],
  ["Escribes «un faro al atardecer» y aparece una ilustración.", T, 4, "Crea contenido nuevo. Por dentro, además, es aprendizaje profundo."]
]);
quiz("quiz2", "nota2", [
  ["¿Qué frase es correcta?", ["Toda la IA es aprendizaje automático", "Todo LLM es IA", "Toda la IA es generativa"], 1, "Las cajas van de dentro afuera: el LLM está dentro de la IA, pero la IA contiene mucho más."],
  ["¿En qué se diferencian la IA simbólica y el aprendizaje automático?", ["En el idioma", "En quién pone las reglas", "En la velocidad"], 1, "En la simbólica las escribe una persona. En el aprendizaje automático, el patrón sale de los datos o de la experiencia."],
  ["¿Por qué un LLM puede inventar una cita?", ["Porque predice texto probable", "Porque quiere engañar", "Porque no tiene conexión"], 0, "Produce lo que suele seguir a un texto. Que suene bien no garantiza que sea cierto."],
  ["¿Qué necesita el aprendizaje supervisado?", ["Premios", "Reglas escritas", "Ejemplos con respuesta"], 2, "Los premios son del refuerzo y las reglas, de la IA simbólica."],
  ["¿Quién propuso en 1950 el juego de la imitación, hoy llamado test de Turing?", ["Alan Turing", "Geoffrey Hinton", "John McCarthy"], 0, "McCarthy puso nombre al campo y Hinton impulsó las redes neuronales."],
  ["Empiezas de cero. ¿Qué conviene hacer primero?", ["Leer Deep Learning entero", "Entender el mapa y trastear sin programar", "Entrenar tu propio LLM"], 1, "Primero la idea general y después los detalles. El código llega mejor cuando sabes para qué lo quieres."]
]);

/* ---------- prueba 1: reglas ---------- */
const rasgos = ["tiene plumas", "vuela", "nada", "da leche", "ladra"];
const reglas = [
  ["Si tiene plumas y vuela, es un pájaro volador", r => r[0] && r[1], "un pájaro volador"],
  ["Si tiene plumas y nada, es un pingüino", r => r[0] && r[2], "un pingüino"],
  ["Si da leche y ladra, es un perro", r => r[3] && r[4], "un perro"],
  ["Si da leche y nada, es un delfín", r => r[3] && r[2], "un delfín"],
  ["Si da leche y vuela, es un murciélago", r => r[3] && r[1], "un murciélago"]
];
$("rasgos").innerHTML = rasgos.map((t, i) => `<label for="ras${i}"><input type="checkbox" id="ras${i}"${i === 0 || i === 2 ? " checked" : ""}>${t}</label>`).join("");
const razona = () => {
  const r = rasgos.map((_, i) => $("ras" + i).checked), k = reglas.findIndex(x => x[1](r));
  $("reglas").innerHTML = reglas.map((x, i) => `<li class="${i === k ? "on" : ""}">${x[0]}</li>`).join("");
  $("rSim").innerHTML = k < 0 ? "Ninguna regla se cumple: <b>no lo sé</b>" : `Conclusión: <b>${reglas[k][2]}</b>`;
};
$("rasgos").addEventListener("change", razona); razona();

/* ---------- prueba 2: palabras y etiquetas (Bayes ingenuo) ---------- */
const ej = [["gana dinero gratis hoy", 1], ["premio gratis pulsa aquí", 1], ["oferta única gana un premio", 1], ["nos vemos mañana en clase", 0], ["te mando el informe mañana", 0], ["quedamos hoy para comer", 0]];
const pal = s => s.toLowerCase().match(/[a-záéíóúüñ]+/g) || [];
const clasifica = s => {
  const n = [{}, {}], tot = [0, 0], doc = [0, 0], voc = new Set();
  ej.forEach(([t, y]) => { doc[y]++; pal(t).forEach(p => { n[y][p] = (n[y][p] || 0) + 1; tot[y]++; voc.add(p); }); });
  if (!doc[0] || !doc[1]) return null;
  const con = pal(s).filter(p => voc.has(p)); if (!con.length) return { con };
  let d = Math.log(doc[1] / doc[0]);
  con.forEach(p => d += Math.log(((n[1][p] || 0) + 1) / (tot[1] + voc.size)) - Math.log(((n[0][p] || 0) + 1) / (tot[0] + voc.size)));
  return { p: 1 / (1 + Math.exp(-d)), con };
};
const pinta2 = () => {
  const r = clasifica($("nuevo").value);
  $("rSup").innerHTML = !r ? "Necesita ejemplos de los dos tipos para comparar." : r.p === undefined ? "No conoce ninguna de esas palabras: <b>no puede decidir</b>" :
    `Parece <b>${r.p >= .5 ? "spam" : "normal"}</b> (${Math.round(100 * Math.max(r.p, 1 - r.p))} % según lo aprendido)`;
};
const listaEj = () => $("ejemplos").innerHTML = ej.map(([t, y], i) => `<div class="msg"><span>${t}</span><button data-i="${i}" class="${y ? "spam" : ""}" aria-label="${t}: ${y ? "spam" : "normal"}. Cambiar etiqueta">${y ? "spam" : "normal"}</button></div>`).join("");
$("ejemplos").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const i = b.dataset.i; ej[i][1] = 1 - ej[i][1]; listaEj(); pinta2(); $("ejemplos").querySelector(`[data-i="${i}"]`).focus();
});
$("nuevo").addEventListener("input", pinta2); listaEj(); pinta2();

/* ---------- prueba 3: Q-learning ---------- */
const AN = 5, AL = 4, INI = 15, META = 4, HOYOS = [7, 8, 11], D = [[0, -1, "↑"], [1, 0, "→"], [0, 1, "↓"], [-1, 0, "←"]];
let Q, intentos, ult;
const mueve = (s, a) => { const x = s % AN + D[a][0], y = (s / AN | 0) + D[a][1]; return x < 0 || y < 0 || x >= AN || y >= AL ? s : y * AN + x; };
const mejor = s => { const m = Math.max(...Q[s]), c = [0, 1, 2, 3].filter(a => Q[s][a] === m); return c[Math.random() * c.length | 0]; };
const olvida = () => { Q = Array.from({ length: AN * AL }, () => [0, 0, 0, 0]); intentos = 0; ult = ""; };
const intento = () => {
  let s = INI, k = 0; intentos++;
  for (; k < 80; k++) {
    const a = Math.random() < .2 ? Math.random() * 4 | 0 : mejor(s), t = mueve(s, a), fin = t === META || HOYOS.includes(t);
    const r = t === META ? 10 : fin ? -10 : -.2;
    Q[s][a] += .5 * (r + (fin ? 0 : .9 * Math.max(...Q[t])) - Q[s][a]);
    s = t; if (fin) { k++; break; }
  }
  ult = s === META ? `llegó a la meta en ${k} pasos` : HOYOS.includes(s) ? "cayó en un hoyo" : "se perdió";
};
const camino = () => { const v = [INI]; let s = INI; while (v.length < 20) { if (Q[s].every(q => q === 0)) return [v, false]; s = mueve(s, Q[s].indexOf(Math.max(...Q[s]))); if (v.includes(s) || HOYOS.includes(s)) return [v, false]; v.push(s); if (s === META) return [v, true]; } return [v, false]; };
const pinta3 = () => {
  const [v, ok] = camino();
  $("mundo").innerHTML = Q.map((q, s) => {
    const sabe = q.some(x => x !== 0), f = sabe ? D[q.indexOf(Math.max(...q))][2] : "·";
    return s === META ? '<div class="meta">meta</div>' : HOYOS.includes(s) ? '<div class="hoyo">hoyo</div>' : `<div class="${ok && v.includes(s) ? "ruta " : ""}${s === INI ? "ini" : ""}">${f}</div>`;
  }).join("");
  $("rRef").innerHTML = !intentos ? "Aún no ha hecho ningún intento." : `Intentos: <b>${intentos}</b>. El último ${ult}. ` + (ok ? `Ya sabe un camino de <b>${v.length - 1} pasos</b>.` : "Todavía no conoce el camino.");
};
$("e1").onclick = () => { intento(); pinta3(); };
$("e50").onclick = () => { for (let i = 0; i < 50; i++) intento(); pinta3(); };
$("e0").onclick = () => { olvida(); pinta3(); };
olvida(); pinta3();

/* ---------- prueba 4: siguiente palabra ---------- */
const corpus = ["el gato duerme en el sofá", "el gato come pescado", "el gato duerme en la cama", "el perro duerme en el suelo", "el perro come carne", "el perro corre en el parque", "la niña lee un libro", "la niña juega en el parque", "la niña come pan", "un gato juega en la cama", "un perro corre en la playa", "la playa tiene arena"];
const B = {};
corpus.forEach(f => { const w = [...f.split(" "), "."]; for (let i = 0; i < w.length - 1; i++) { const m = B[w[i]] ||= {}; m[w[i + 1]] = (m[w[i + 1]] || 0) + 1; } });
let fr;
const cand = () => { const m = B[fr[fr.length - 1]], t = Object.values(m).reduce((a, b) => a + b, 0); return Object.entries(m).map(([w, n]) => [w, n / t]).sort((a, b) => b[1] - a[1]); };
const fin = () => fr[fr.length - 1] === "." || fr.length > 16;
const pinta4 = () => {
  const s = fr.filter(w => w !== ".").join(" ");
  $("frase").textContent = s[0].toUpperCase() + s.slice(1) + (fin() ? "." : " …");
  $("azar").disabled = fin();
  $("sig").innerHTML = fin() ? `<p>${corpus.includes(s) ? "Esa frase estaba entre las que leyó." : "Frase nueva: no estaba entre las 12 que leyó."}</p>` : cand().map(([w, p]) => `<button class="barra" data-w="${w}"><span>${w === "." ? "(fin de la frase)" : w}</span><span>${Math.round(p * 100)} %</span><i><b style="width:${p * 100}%"></b></i></button>`).join("");
};
$("sig").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { fr.push(b.dataset.w); pinta4(); } });
$("azar").onclick = () => { if (fin()) return; let r = Math.random(); const c = cand(); fr.push((c.find(x => (r -= x[1]) < 0) || c[0])[0]); pinta4(); };
$("otra").onclick = () => { fr = [["el", "la", "un"][Math.random() * 3 | 0]]; pinta4(); };
fr = ["el", "gato"]; pinta4();

/* ---------- autores ---------- */
const H = [
  ["1950", "#C8C8CE", "Alan Turing", "Pregunta si las máquinas pueden pensar y propone el juego de la imitación, el actual test de Turing."],
  ["1956", "sim", "John McCarthy, Marvin Minsky, Nathaniel Rochester y Claude Shannon", "Convocan el encuentro de Dartmouth, donde la «inteligencia artificial» arranca como campo."],
  ["1958", "dl", "Frank Rosenblatt", "Presenta el perceptrón, antepasado de las redes neuronales."],
  ["1966", "sim", "Joseph Weizenbaum", "Publica ELIZA, un programa que conversa con reglas sencillas y sorprende a quien lo usa."],
  ["Años 70", "sim", "Edward Feigenbaum, Edward Shortliffe y otros", "Durante esa década crecen los sistemas expertos, como MYCIN, que recogen en reglas lo que sabe un especialista."],
  ["1986", "dl", "David Rumelhart, Geoffrey Hinton y Ronald Williams", "Popularizan la retropropagación, el método con el que aprenden las redes de varias capas."],
  ["1988", "ml", "Judea Pearl", "Lleva la probabilidad al centro de la IA con las redes bayesianas."],
  ["1998", "ref", "Richard Sutton y Andrew Barto", "Publican el libro de referencia del aprendizaje por refuerzo. Recibieron el Premio Turing de 2024."],
  ["2012", "dl", "Alex Krizhevsky, Ilya Sutskever y Geoffrey Hinton", "AlexNet gana con claridad el concurso ImageNet, la gran colección de imágenes impulsada por Fei-Fei Li. Despega el aprendizaje profundo."],
  ["2016", "ref", "David Silver, Demis Hassabis y su equipo", "AlphaGo vence a Lee Sedol, uno de los mejores jugadores de go."],
  ["2017", "gen", "Ashish Vaswani y otros siete autores", "Publican «Attention is all you need» y presentan el Transformer, la base de los LLM actuales."],
  ["2018", "dl", "Yoshua Bengio, Geoffrey Hinton y Yann LeCun", "Reciben el Premio Turing de ese año por su trabajo en aprendizaje profundo."],
  ["2022", "gen", "OpenAI", "Lanza ChatGPT en noviembre y la IA generativa llega al gran público."]
];
$("linea").innerHTML = H.map(h => `<li style="--c:${C[h[1]] || h[1]}"><time>${h[0]}</time><div><b>${h[2]}</b><p>${h[3]}</p></div></li>`).join("");

/* ---------- máster ---------- */
$("oblig").innerHTML = [
  ["sim", "IA Simbólica", "Representar conocimiento y razonar con reglas."],
  ["ref", "Aprendizaje por Refuerzo", "Aprender a decidir con premios y castigos."],
  ["dl", "Aprendizaje Profundo", "Redes neuronales de muchas capas."],
  ["gen", "IA Generativa", "Crear texto, imágenes y otros contenidos."],
  ["gen", "Procesamiento de Lenguaje Natural", "Que la máquina trabaje con el lenguaje humano."],
  ["dl", "Visión Artificial", "Interpretar imágenes y vídeo."],
  ["ml", "IA Explicable", "Entender por qué un modelo decide lo que decide."],
  ["ml", "Ética y Regulación de la IA", "Usarla de forma justa, segura y legal."],
  ["ml", "Optimización, Simulación y Control", "Buscar la mejor solución y gobernar sistemas."],
  ["ml", "Investigación, Desarrollo e Innovación en IA", "Convertir una idea en un estudio o un proyecto."]
].map(a => `<div class="asig" style="--c:${["ml"].includes(a[0]) ? "#77777f" : C[a[0]]}"><b>${a[1]}</b><span>${a[2]}</span></div>`).join("");

/* ---------- ruta ---------- */
const S = [
  ["El mapa", "El mapa y los tipos de este laboratorio", "Clasifica cinco aplicaciones que uses a diario", "distingues IA, aprendizaje automático y LLM"],
  ["Historia y autores", "Los primeros capítulos de Mitchell o de Boden", "Haz tu propia línea del tiempo con seis fechas", "cuentas la historia de la IA en dos minutos"],
  ["Reglas y búsqueda", "Los primeros temas de Elements of AI", "Escribe diez reglas para recomendar una película", "sabes cuándo bastan unas reglas"],
  ["Aprender con datos", "El tema de aprendizaje automático de Elements of AI", "Teachable Machine, con pocas y con muchas fotos", "explicas por qué se prueba con datos nuevos"],
  ["Redes neuronales", "El primer vídeo de DotCSV o de 3Blue1Brown", "TensorFlow Playground, cambiando una cosa cada vez", "dices qué hace una capa sin usar fórmulas"],
  ["Aprender con premios", "La introducción del libro de Sutton y Barto", "El robot de este laboratorio: compara 1, 10 y 50 intentos", "das un ejemplo propio de agente, acción y premio"],
  ["IA generativa y LLM", "Los capítulos de lenguaje de Mitchell", "Pide lo mismo de tres formas a un asistente y comprueba los datos", "explicas por qué un LLM puede inventar"],
  ["Ética y explicarlo", "Un capítulo de Coeckelbergh", "Presenta el mapa a alguien en cinco minutos", "te entiende una persona que no sabe del tema"]
];
let hechas = []; try { hechas = JSON.parse(localStorage.getItem("intro-ia-ruta")) || []; } catch (e) { hechas = []; }
if (!Array.isArray(hechas)) hechas = [];
$("semanas").innerHTML = S.map((s, i) => `<li><label for="sem${i}"><input type="checkbox" id="sem${i}"${hechas.includes(i) ? " checked" : ""}>Semana ${i + 1}: ${s[0]}</label><dl><div><dt>Lee o mira</dt><dd>${s[1]}</dd></div><div><dt>Practica</dt><dd>${s[2]}</dd></div><div><dt>Vas bien si…</dt><dd>${s[3]}</dd></div></dl></li>`).join("");
const avance = () => {
  hechas = S.map((_, i) => i).filter(i => $("sem" + i).checked);
  S.forEach((_, i) => $("sem" + i).closest("li").classList.toggle("ok", hechas.includes(i)));
  $("barra").style.width = 100 * hechas.length / S.length + "%"; $("hecho").textContent = `${hechas.length} de ${S.length} semanas completadas`;
};
$("semanas").addEventListener("change", () => { avance(); try { localStorage.setItem("intro-ia-ruta", JSON.stringify(hechas)); } catch (e) { /* sin almacenamiento */ } });
avance();

/* ---------- guion y glosario ---------- */
$("copiar").onclick = () => {
  const mal = () => $("copiado").textContent = "No se ha podido copiar. Selecciona el texto a mano.";
  if (!navigator.clipboard) return mal();
  navigator.clipboard.writeText($("guion").textContent).then(() => $("copiado").textContent = "Copiado", mal);
};
$("glosario").innerHTML = [
  ["Algoritmo", "Pasos ordenados para resolver un problema."], ["Modelo", "Lo que queda después de aprender: la pieza que responde."],
  ["Datos de entrenamiento", "Los ejemplos con los que aprende."], ["Etiqueta", "La respuesta correcta que acompaña a un ejemplo."],
  ["Red neuronal", "Muchas operaciones sencillas conectadas por capas."], ["Parámetro", "Cada número que el modelo ajusta al aprender."],
  ["Sobreajuste", "Memorizar los ejemplos y fallar con casos nuevos."], ["Token", "El trozo de texto que lee un LLM: una palabra o parte de ella."],
  ["Prompt", "Lo que le pides a un modelo generativo."], ["Alucinación", "Una respuesta falsa que suena convincente."]
].map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd></div>`).join("");

/* ---------- sección actual en el menú ---------- */
const enl = [...document.querySelectorAll("#nav a")];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  enl.forEach(a => { const s = a.hash === "#" + e.target.id; s ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); if (s) a.parentNode.scrollLeft = a.offsetLeft - 60; });
}), { rootMargin: "-20% 0px -75% 0px" });
document.querySelectorAll("section").forEach(s => io.observe(s));
})();
