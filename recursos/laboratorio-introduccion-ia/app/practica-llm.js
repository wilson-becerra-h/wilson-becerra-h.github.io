// LLM en la práctica, agentes y skills: constructor de prompts, agente simulado y comparación con y sin skill.
(() => {
"use strict";
const $ = i => document.getElementById(i);
const copia = (b, s, texto) => $(b).onclick = () => {
  const mal = () => $(s).textContent = "No se ha podido copiar.";
  if (!navigator.clipboard) return mal();
  navigator.clipboard.writeText(texto()).then(() => $(s).textContent = "Copiado", mal);
};

/* ---------- prompt por piezas ---------- */
const PZ = [
  ["Papel", "Actúa como profesor de estadística para principiantes.", 0],
  ["Tarea", "Explícame qué es la correlación.", 1],
  ["Contexto", "Estudio primero de Psicología y me cuestan las fórmulas.", 1],
  ["Formato", "Usa un ejemplo cotidiano y no pases de 150 palabras.", 0],
  ["Comprobación", "Si no estás seguro de algo, dilo. Al final, hazme una pregunta para ver si lo he entendido.", 0]
];
$("piezasPrompt").innerHTML = PZ.map((p, i) => `<label for="pz${i}"><input type="checkbox" id="pz${i}"${p[2] ? " checked" : ""}>${p[0]}</label>`).join("");
const prompt = () => PZ.filter((_, i) => $("pz" + i).checked).map(p => p[1]).join("\n");
const pinta = () => { $("prompt").textContent = prompt() || "Sin piezas no hay petición. Marca al menos la tarea."; $("copiarPrompt").disabled = !prompt(); $("copiadoP").textContent = ""; };
$("piezasPrompt").addEventListener("change", pinta); pinta(); copia("copiarPrompt", "copiadoP", prompt);

/* ---------- qué es cada cosa ---------- */
const LT = [
  ["#ea8aa0", "LLM", "Archivos enormes llenos de números", "En los servidores de la empresa. Si es abierto, también puede estar en tu ordenador.", "modelo/\n├ config.json      (cómo es)\n├ tokenizer.json   (sus tokens)\n└ model.safetensors\n   0.0132  -0.2170  0.0841 …\n   miles de millones de números", "No es una base de datos con frases que puedas consultar. Guarda los números que ajustó al aprender."],
  ["#C8C8CE", "Asistente", "Una aplicación", "En una página web o en el móvil: ChatGPT, Claude, Gemini.", "┌ Asistente ─────────────┐\n│ Tú:  Resume este texto │\n│ IA:  Claro. El texto…  │\n│ [ Escribe aquí       ] │\n└────────────────────────┘", "Es la ventana y los botones. El LLM trabaja detrás."],
  ["#E3B95F", "Prompt", "Un texto que escribes tú", "En el cuadro del chat. No hay que guardarlo en ningún sitio.", "Explícame la correlación\ncon un ejemplo cotidiano.", "Puede ser una línea o varias páginas, y llevar archivos adjuntos."],
  ["#8FB8A8", "Skill", "Una carpeta con un archivo de texto", "En tu cuenta del asistente o en una carpeta de tu ordenador.", "resumen-de-articulo/\n├ SKILL.md      (obligatorio)\n├ plantilla.docx   (opcional)\n└ ejemplo.md       (opcional)", "SKILL.md se abre con el Bloc de notas. Dentro pone el nombre, cuándo usarla y los pasos."],
  ["#7d9dea", "Herramienta", "Un programa pequeño que hace una sola cosa", "Dentro de la aplicación o en un servicio conectado, como tu calendario.", "buscar_web(\"sueño y memoria\")\n→ 10 resultados\n\nleer_calendario(\"martes\")\n→ libre a las 10:00", "El LLM pide usarla. Quien la ejecuta es la aplicación."],
  ["#E3B95F", "Agente", "Un programa que une todo lo anterior", "Dentro del asistente o en un código propio. No es un archivo suelto.", "objetivo = \"reunir al grupo\"\nrepite hasta cumplirlo:\n   pregunta al LLM qué hacer\n   usa la herramienta\n   apunta el resultado", "Es un LLM con instrucciones, herramientas y un ciclo que se repite."]
];
$("literal").innerHTML = LT.map(x => `<article class="pan" style="--c:${x[0]}"><h3>${x[1]}</h3><p><b>${x[2]}.</b></p><pre>${x[4]}</pre><dl><div><dt>Dónde está</dt><dd>${x[3]}</dd></div><div><dt>Para no confundirse</dt><dd>${x[5]}</dd></div></dl></article>`).join("");
const cj = (x, y, w, t, s, c) => `<rect x="${x}" y="${y}" width="${w}" height="56" rx="9" fill="#17171A" stroke="${c}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 25}" style="font-weight:700">${t}</text><text x="${x + w / 2}" y="${y + 43}" style="font-size:12.5px;fill:#C0C0C8">${s}</text>`;
const fe = (x1, y1, x2, y2, t, tx, ty) => { const g = Math.atan2(y2 - y1, x2 - x1), q = d => `${x2 - 9 * Math.cos(g + d)},${y2 - 9 * Math.sin(g + d)}`; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#A9A9B2" stroke-width="2"/><polygon points="${x2},${y2} ${q(.45)} ${q(-.45)}" fill="#A9A9B2"/><text x="${tx}" y="${ty}" style="font-size:12.5px;fill:#C0C0C8">${t}</text>`; };
$("encaje").innerHTML = cj(4, 90, 64, "Tú", "persona", "#C8C8CE") + cj(128, 90, 104, "Asistente", "aplicación", "#E3B95F") + cj(258, 6, 98, "LLM", "números", "#ea8aa0") + cj(258, 90, 98, "Skill", "carpeta", "#8FB8A8") + cj(246, 174, 110, "Herramienta", "programa", "#7d9dea") +
  fe(70, 118, 126, 118, "prompt", 98, 109) + fe(205, 88, 256, 46, "consulta", 200, 60) + fe(234, 118, 256, 118, "lee", 245, 109) + fe(205, 148, 244, 192, "ejecuta", 196, 184);

/* ---------- agente ---------- */
const P = [["Piensa", 160, 50, "#7d9dea"], ["Actúa", 258, 190, "#E3B95F"], ["Observa", 62, 190, "#8FB8A8"]];
const A = [
  [0, "Primero necesito saber cuándo está libre cada uno."], [1, "Abre los calendarios del grupo."], [2, "Todos pueden el martes a las 10 y el jueves a las 12."],
  [0, "Hay dos opciones. Falta saber si hay sala."], [1, "Consulta las reservas de la sala."], [2, "El jueves está ocupada. El martes está libre."],
  [0, "El martes a las 10 encaja. Avisar afecta a otras personas: pregunto antes."], [1, "Te pide permiso para enviar el aviso."], [2, "Dices que sí."],
  [0, "Tengo permiso. Solo queda avisar."], [1, "Envía la convocatoria."], [2, "Enviada. Objetivo cumplido."]
];
const R = 42, arco = (a, b) => {
  const [, x1, y1] = P[a], [, x2, y2] = P[b], h = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / h, uy = (y2 - y1) / h;
  const x = x2 - ux * (R + 5), y = y2 - uy * (R + 5), g = Math.atan2(uy, ux), q = d => `${x - 12 * Math.cos(g + d)},${y - 12 * Math.sin(g + d)}`;
  return `<line x1="${x1 + ux * (R + 4)}" y1="${y1 + uy * (R + 4)}" x2="${x - ux * 8}" y2="${y - uy * 8}" stroke="#A9A9B2" stroke-width="2"/><polygon points="${x},${y} ${q(.45)} ${q(-.45)}" fill="#A9A9B2"/>`;
};
$("ciclo").innerHTML = arco(0, 1) + arco(1, 2) + arco(2, 0) +
  P.map(p => `<g class="nodo"><circle cx="${p[1]}" cy="${p[2]}" r="${R}" fill="#17171A" stroke="${p[3]}" stroke-width="2.5"/><text x="${p[1]}" y="${p[2] + 5}">${p[0]}</text></g>`).join("") +
  `<text x="160" y="140" id="vuelta"></text>`;
const nodos = [...document.querySelectorAll("#ciclo .nodo")];
let n = 1;
const agente = () => {
  const act = A[n - 1][0];
  nodos.forEach((g, i) => { g.firstChild.setAttribute("fill", i === act ? P[i][3] : "#17171A"); g.lastChild.style.fill = i === act ? "#0F0F11" : ""; });
  $("vuelta").textContent = `vuelta ${Math.ceil(n / 3)} de 4`;
  $("diario").innerHTML = A.slice(0, n).map(a => `<li style="--c:${P[a[0]][3]}"><b>${P[a[0]][0]}.</b> ${a[1]}</li>`).join("");
  $("diario").scrollTop = $("diario").scrollHeight; $("agSig").disabled = n >= A.length;
};
$("agSig").onclick = () => { if (n < A.length) n++; agente(); }; $("agCero").onclick = () => { n = 1; agente(); }; agente();

/* ---------- skill ---------- */
const SK = `---
name: resumen-de-articulo
description: Resume artículos científicos con la plantilla del grupo. Úsala cuando se pida resumir un artículo o un estudio.
---

# Cómo resumir
1. Di la pregunta del estudio en una frase.
2. Indica cuántas personas participaron y cómo.
3. Da el resultado principal con su cifra.
4. Señala una limitación.
5. Si falta un dato, escribe «no consta».

No pases de 100 palabras.`;
const SB = [
  "El artículo trata sobre el sueño y la memoria. Los autores explican que dormir es importante y presentan un estudio interesante con resultados positivos. En conclusión, dormir bien ayuda a recordar mejor.",
  "Pregunta: ¿dormir tras estudiar mejora el recuerdo?\nParticipantes: 60 estudiantes, repartidos al azar en dos grupos.\nResultado: quienes durmieron recordaron 14 palabras de 20, frente a 11.\nLimitación: solo se midió al día siguiente."
];
const bs = [...$("conSkill").children];
const skill = i => {
  bs.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  $("skA").textContent = i ? SK : "Resúmeme este artículo.\n\n(Nada más: no sabe qué te importa\nni qué formato quieres.)"; $("skB").textContent = SB[i];
};
bs.forEach((b, i) => b.onclick = () => skill(i)); skill(0);
copia("copiarSkill", "copiadoS", () => SK);
})();
