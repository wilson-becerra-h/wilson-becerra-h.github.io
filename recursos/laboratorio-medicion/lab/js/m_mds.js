/* Módulo MDS */
LAB.reg('mds', async function () {
const L = LAB, M = L.M, $ = L.$, f = L.f, f3 = L.f3, C = L.C;
$('mds_datos').innerHTML = '<p>Cargando datos…</p>';
const DB = await L.load('mds');
const NAMES = { ciudades: 'Ciudades: km por carretera (diap. 66)', deportes: 'Deportes: preferencias de 16 personas (diap. 68)', politicos: 'Políticos: preferencias de 32 personas (diap. 70)' };
const DIMS = { ciudades: ['¿Este–oeste?', '¿Norte–sur?'], deportes: ['¿Competitivo frente a no competitivo?', '¿Individual frente a colectivo?'], politicos: ['¿Espectro ideológico?', '¿Gobernabilidad?'] };
const st = { ds: 'ciudades', step: '1', src: 'iso', fx: 1, fy: 1, ang: 0 };
const sel = id => `<label for="${id}">Datos</label><select id="${id}">${Object.entries(NAMES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>`;
const short = s => s.length > 10 ? s.slice(0, 9) + '.' : s;

/* ---------- datos ---------- */
$('mds_datos').innerHTML = `<h3>Los datos: siempre una matriz de distancias</h3>
<p>El input del MDS debe ser una matriz de distancias simétrica. Las ciudades ya vienen en km. En deportes y políticos se parte de rangos de preferencia (1 = el preferido) y se calculan distancias euclídeas entre objetos con <code>dist()</code>, después de trasponer la matriz para que los objetos sean las filas.</p>
<div class="grid"><div class="ctl">${sel('md_ds')}<p class="note" id="md_n" style="margin-top:10px"></p></div><div>
<div class="scroll" id="md_heat"></div>
<details style="margin-top:8px"><summary style="cursor:pointer;color:var(--sky)">Ver los datos originales y el código</summary><div id="md_raw"></div></details>
</div></div>`;
function datos() {
  const o = DB[st.ds], D = o.D, n = D.length, mx = Math.max(...D.flat());
  const cell = v => { const t = v / mx; return `background:rgba(143,211,255,${(0.08 + 0.75 * t).toFixed(2)});color:${t > .55 ? '#06213b' : '#fff'}`; };
  $('md_heat').innerHTML = `<table class="n" style="font-size:13px"><thead><tr><th></th>${o.labels.map(l => `<th>${short(l)}</th>`).join('')}</tr></thead><tbody>${D.map((r, i) => `<tr><td><b>${o.labels[i]}</b></td>${r.map((v, j) => `<td style="${j < i ? cell(v) : ''}">${j < i ? (st.ds === 'ciudades' ? Math.round(v) : f(v, 1)) : j === i ? '0' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('md_n').textContent = st.ds === 'ciudades' ? `Dimensionalidad de partida 7 × 7. Es como el mapa de calor de image() del script: más oscuro, más lejos.` : `Dimensionalidad de partida ${o.labels.length} × ${DB.raw[st.ds].rows.length} (objetos × personas). La distancia euclídea resume en qué medida dos objetos reciben rangos parecidos de todas las personas.`;
  if (st.ds === 'ciudades') $('md_raw').innerHTML = `<pre class="codigo"><code>dCIUDADES &lt;- as.dist(read.table("CIUDADES_MDS.dat", header = TRUE, fill = TRUE))
dst &lt;- data.matrix(dCIUDADES)
image(1:ncol(dst), 1:ncol(dst), dst, axes = FALSE, xlab = "", ylab = "")
qgraph::qgraph(dCIUDADES, layout = 'spring', vsize = 10)</code></pre>`;
  else { const r = DB.raw[st.ds]; $('md_raw').innerHTML = `<div class="scroll">${L.table(r.cols, r.rows.map(x => x.map(v => v)), 'n')}</div><pre class="codigo"><code>${st.ds.toUpperCase()} &lt;- as.data.frame(read.table("${st.ds.toUpperCase()}_MDS.dat", header = TRUE, sep = "\\t"))
${st.ds.toUpperCase()} &lt;- t(${st.ds.toUpperCase()})          # objetos en filas
${st.ds.toUpperCase()} &lt;- ${st.ds.toUpperCase()}[-1, ]       # fuera la variable sujeto
d${st.ds.toUpperCase()} &lt;- dist(${st.ds.toUpperCase()}, method = "euclidean")</code></pre>`; }
}
$('md_ds').onchange = e => { st.ds = e.target.value; syncSel(); all(); };
function syncSel() { ['md_ds', 'mp_ds', 'mm_ds', 'ms_ds'].forEach(id => { if ($(id)) $(id).value = st.ds; }); }

/* ---------- paso a paso ---------- */
$('mds_paso').innerHTML = `<h3>MDS métrico paso a paso (diap. 85–93)</h3>
<p>Es lo que hace <code>cmdscale()</code> por dentro, como en el código de la diapositiva 93.</p>
<div class="grid"><div class="ctl">${sel('mp_ds')}
${L.seg('mp_s', [['1', '1 · D²'], ['2', '2 · B = −½·JD²J'], ['3', '3 · autovalores'], ['4', '4 · C = V·√L'], ['5', '5 · Stress']], '1')}
<p class="note" style="margin-top:10px">J centra filas y columnas: B tiene filas y columnas que suman 0. El −0.5 es una convención.</p></div><div>
<div class="f" id="mp_f"></div><div class="scroll" id="mp_t"></div>${L.svg('mp_g', 240, 'Autovalores de B')}<div class="say" id="mp_say"></div></div></div>`;
L.onSeg('mp_s', v => { st.step = v; paso(); });
$('mp_ds').onchange = e => { st.ds = e.target.value; syncSel(); all(); };
function paso() {
  const o = DB[st.ds], D = o.D, lab = o.labels, n = D.length, R = M.cmdscale(D, 2), s = st.step;
  const dec = st.ds === 'ciudades' ? 2 : 3, mat = (A, d = dec) => L.table(['', ...lab.map(short)], A.map((r, i) => [`<b>${short(lab[i])}</b>`, ...r.map(v => f(v, d))]), 'n');
  const fx = { 1: 'D^{(2)}_{ij}=d_{ij}^2', 2: 'B=-\\tfrac12\\,J\\,D^{(2)}J,\\quad J=I-\\tfrac1n\\mathbf{1}\\mathbf{1}^\\top', 3: 'B=V\\Lambda V^\\top', 4: 'C=V_k\\sqrt{\\Lambda_k}', 5: '\\text{Stress (diap. 93)}=\\frac{\\sum(d_{ij}-\\hat d_{ij})^2}{\\sum d_{ij}^2}\\qquad \\text{Stress-1 de Kruskal}=\\sqrt{\\frac{\\sum(d_{ij}-\\hat d_{ij})^2}{\\sum \\hat d_{ij}^2}}' }[s];
  L.tex($('mp_f'), fx);
  $('mp_g').style.display = s === '3' ? 'block' : 'none';
  if (s === '1') { $('mp_t').innerHTML = mat(D.map(r => r.map(v => v * v)), 0); $('mp_say').innerHTML = '<b class="t">Paso 1:</b> se elevan al cuadrado todas las distancias (en R, <code>d2 &lt;- as.matrix(d^2)</code>).'; }
  if (s === '2') { $('mp_t').innerHTML = mat(R.B); $('mp_say').innerHTML = `<b class="t">Paso 2:</b> doble centración: a cada D² se le restan la media de su fila y la de su columna y se suma la media total; luego se multiplica por −0.5. ${st.ds === 'ciudades' ? 'Compara con la diapositiva 86: B[CORUNA, CORUNA] = 347019.49.' : ''}`; }
  if (s === '3') { $('mp_t').innerHTML = L.table(['', ...R.eig.map((_, i) => 'λ' + (i + 1))], [['Autovalor', ...R.eig.map(v => f(v, dec))], ...lab.map((l, i) => [short(l), ...R.vec[i].map(v => f(v, 2))])], 'n');
    L.plot('mp_g', () => ({ x: [0.5, R.eig.length + .5], y: [Math.min(0, ...R.eig) * 1.1, Math.max(...R.eig) * 1.1], xt: R.eig.map((_, i) => i + 1), xl: 'autovalor', yl: 'λ', rects: R.eig.map((v, i) => ({ x0: i + .65, x1: i + 1.35, y0: 0, y1: v, col: v < 0 ? C.pink : i < 2 ? C.mint : C.gray })), hl: [{ y: 0 }] }));
    const pos = R.eig.filter(v => v > 0), tot = M.sum(pos);
    $('mp_say').innerHTML = `<b class="t">Paso 3:</b> los dos primeros autovalores recogen el ${L.pct((R.eig[0] + R.eig[1]) / tot)} de la suma de autovalores positivos. ${R.eig.some(v => v < -1e-6) ? 'Hay autovalores negativos: las distancias no son exactamente euclídeas (pasa con km por carretera).' : ''} ${st.ds === 'ciudades' ? 'Diapositiva 87: 761888.08, 522622.18, 37227.02…' : ''} Los vectores propios pueden salir con el signo cambiado respecto a R: es la misma solución reflejada.`; }
  if (s === '4') { $('mp_t').innerHTML = L.table(['', 'Dimensión 1', 'Dimensión 2'], lab.map((l, i) => [l, f(R.X[i][0]), f(R.X[i][1])]), 'n'); $('mp_say').innerHTML = `<b class="t">Paso 4:</b> cada coordenada es el vector propio por la raíz de su autovalor (<code>C &lt;- selected_vectors * rep(sqrt(selected_values), each = n)</code>). ${st.ds === 'ciudades' ? 'Diapositiva 89: CORUNA (413.31, −408.23), salvo el signo.' : ''}`; }
  if (s === '5') { const Dh = M.distMat(R.X); let a = 0, b = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { a += (D[i][j] - Dh[i][j]) ** 2; b += D[i][j] ** 2; }
    $('mp_t').innerHTML = L.table(['Medida', 'Valor'], [['Stress de la diapositiva 93', f(a / b, 5)], ['Stress-1 de Kruskal (complemento)', f(M.kruskal(D, R.X), 5)], ['Stress de isoMDS(k = 2) en %', f(o.iso[1].stress, 4) + ' %']], 'n');
    $('mp_say').innerHTML = '<b class="t">Paso 5:</b> el Stress mide cuánto se alejan las distancias del mapa de las originales: 0 es perfecto. El de MASS se da en porcentaje y se compara con 5 % (bueno) y 10 % (aceptable).'; }
}

/* ---------- mapa ---------- */
$('mds_mapa').innerHTML = `<h3>El mapa: reflejar y rotar no cambia nada (diap. 90–91)</h3>
<p>Las distancias entre puntos no cambian si se refleja un eje (×−1) o se gira el mapa: por eso el orden y el signo de las columnas son arbitrarios. Se refleja para que el mapa se lea mejor, como en el script con <code>POINTS &lt;- CIUDADES_MDS$points*(-1)</code>.</p>
<div class="grid"><div class="ctl">${sel('mm_ds')}
${L.seg('mm_src', [['iso', 'isoMDS (no métrico)'], ['cmd', 'cmdscale (métrico)']], 'iso')}
<div class="btns"><button type="button" id="mm_fx">Reflejar dimensión 1</button><button type="button" id="mm_fy">Reflejar dimensión 2</button><button type="button" id="mm_both">×(−1) las dos, como el script</button></div>
${L.sl('mm_a', 'Rotar (grados)', -180, 180, 1, 0, 0)}
<button type="button" id="mm_r" style="margin-top:8px">Volver a la solución de R</button>
</div><div>
${L.svg('mm_g', 420, 'Configuración MDS')}
<div class="read">${L.readout([['Stress (isoMDS, k = 2)', '', 'mm_st'], ['r(métrico, no métrico) dim. 1', '', 'mm_c1'], ['r(métrico, no métrico) dim. 2', '', 'mm_c2']])}</div>
<div class="say" id="mm_s"></div></div></div>`;
L.onSeg('mm_src', v => { st.src = v; mapa(); });
$('mm_ds').onchange = e => { st.ds = e.target.value; syncSel(); all(); };
$('mm_fx').onclick = () => { st.fx *= -1; mapa(); }; $('mm_fy').onclick = () => { st.fy *= -1; mapa(); }; $('mm_both').onclick = () => { st.fx *= -1; st.fy *= -1; mapa(); };
$('mm_r').onclick = () => { st.fx = 1; st.fy = 1; $('mm_a').value = 0; mapa(); }; L.bind(['mm_a'], mapa);
function procrustesCor(A, B) { // alinea B con A (rotación y reflexión) y correlaciona por dimensión
  const best = [1, -1].map(rf => { const Bb = B.map(p => [p[0], rf * p[1]]); let s1 = 0, s2 = 0; for (let i = 0; i < A.length; i++) { s1 += A[i][0] * Bb[i][0] + A[i][1] * Bb[i][1]; s2 += A[i][1] * Bb[i][0] - A[i][0] * Bb[i][1]; } const t = Math.atan2(s2, s1), c = Math.cos(t), s = Math.sin(t); const R = Bb.map(p => [c * p[0] - s * p[1], s * p[0] + c * p[1]]); const e = M.sum(A.map((p, i) => (p[0] - R[i][0]) ** 2 + (p[1] - R[i][1]) ** 2)); return { R, e }; }).reduce((a, b) => b.e < a.e ? b : a);
  return [M.cor(A.map(p => p[0]), best.R.map(p => p[0])), M.cor(A.map(p => p[1]), best.R.map(p => p[1])), best.R]; }
L.mdsProc = procrustesCor;
function mapa() {
  L.show('mm_a'); const o = DB[st.ds], base = st.src === 'iso' ? o.iso[1].points : o.cmd, a = L.v('mm_a') * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const P = base.map(p => { const x = p[0] * st.fx, y = p[1] * st.fy; return [c * x - s * y, s * x + c * y]; });
  const ext = Math.max(...P.flat().map(Math.abs)) * 1.25;
  L.plot('mm_g', () => ({ x: [-ext, ext], y: [-ext, ext], title: 'ESPACIO BIDIMENSIONAL', xl: `Dim 1 ${DIMS[st.ds][0]}`, yl: `Dim 2 ${DIMS[st.ds][1]}`, hl: [{ y: 0, dash: '2 3' }], vl: [{ x: 0, dash: '2 3' }], dots: P.map((p, i) => ({ x: p[0], y: p[1], r: 5, col: C.pink, lab: o.labels[i], tc: '#ffb3c6', dy: -8, ta: 'middle', dx: 0 })), xf: t => Math.abs(ext) > 50 ? Math.round(t) : +t.toFixed(1), yf: t => Math.abs(ext) > 50 ? Math.round(t) : +t.toFixed(1) }));
  const [r1, r2] = procrustesCor(o.cmd, o.iso[1].points);
  $('mm_st').textContent = f(o.iso[1].stress, 4) + ' %'; $('mm_c1').textContent = f3(Math.abs(r1)); $('mm_c2').textContent = f3(Math.abs(r2));
  const msg = { ciudades: 'Tras reflejar las dos dimensiones, la dimensión 1 ordena de oeste (Coruña, Cáceres, Sevilla) a este (Barcelona, Valencia) y la 2 de norte (Coruña, Bilbao) a sur (Sevilla). Madrid queda en el centro. Ojo: son km por carretera, no en línea recta.', deportes: 'Hipótesis de las diapositivas: una dimensión separa deportes competitivos (fútbol, baloncesto, tenis, atletismo) de actividades no competitivas (caminar, nadar, bicicleta, correr) y otra los individuales de los colectivos.', politicos: 'Hipótesis de las diapositivas: la dimensión 1 recoge el espectro ideológico y la 2 la gobernabilidad. Para validarlo se correlacionan las dimensiones con una variable criterio: con el número de votos, r = .05 para la dimensión 1 (hipótesis: 0) y r = .44 para la 2 (hipótesis: +) (diap. 74).' }[st.ds];
  $('mm_s').innerHTML = `<b class="t">Interpretación:</b> ${msg} Métrico y no métrico dan casi el mismo mapa (correlaciones tras alinear con Procrustes de ${f(Math.abs(r1))} y ${f(Math.abs(r2))}).`;
}

/* ---------- stress ---------- */
$('mds_stress').innerHTML = `<h3>¿Cuántas dimensiones? Stress de k = 1 a 4</h3>
<p>Se compara el Stress de las soluciones con 1, 2, 3 y 4 dimensiones, como un gráfico de sedimentación, y se elige la más parsimoniosa con buen ajuste e interpretable. Referencias de MASS en porcentaje: bueno si es menor de 5 %, aceptable si es menor de 10 % (diap. 92).</p>
<div class="grid"><div class="ctl">${sel('ms_ds')}${L.seg('ms_k', [['1', 'k = 1'], ['2', 'k = 2'], ['3', 'k = 3'], ['4', 'k = 4']], '2')}<p class="note" style="margin-top:10px">El diagrama de Shepard enfrenta las distancias originales a las del mapa: cuanto más ordenados los puntos, mejor.</p></div><div>
<div class="two">${L.svg('ms_g', 260, 'Stress según k')}${L.svg('ms_sh', 260, 'Diagrama de Shepard')}</div>
<div class="scroll" id="ms_t"></div><div class="say" id="ms_s"></div>
<pre class="codigo"><code>k1 &lt;- isoMDS(dCIUDADES, k = 1); k3 &lt;- isoMDS(dCIUDADES, k = 3); k4 &lt;- isoMDS(dCIUDADES, k = 4)
plot(1:4, c(k1$stress, CIUDADES_MDS$stress, k3$stress, k4$stress), type = "b", xlab = "K", ylab = "% Stress")
abline(h = 5, col = "darkgreen")
# criterio de parada: isoMDS(d, k = 2, maxit = 50, tol = 1e-3)</code></pre></div></div>`;
$('ms_ds').onchange = e => { st.ds = e.target.value; syncSel(); all(); }; L.onSeg('ms_k', stress);
function stress() {
  const o = DB[st.ds], S = o.iso.map(i => i.stress), k = +(L.segVal('ms_k') || 2);
  L.plot('ms_g', () => ({ x: [0.7, 4.3], y: [0, Math.max(12, ...S) * 1.08], xt: [1, 2, 3, 4], xl: 'K', yl: '% Stress', hl: [{ y: 5, col: C.green, lab: '5 %' }, { y: 10, col: C.yel, lab: '10 %' }], series: [{ pts: S.map((v, i) => [i + 1, v]), col: C.sky, w: 2.6 }], dots: S.map((v, i) => ({ x: i + 1, y: v, r: i + 1 === k ? 7 : 4.5, col: i + 1 === k ? C.pink : C.sky, lab: f(v, 3) })) }));
  const D = o.D, P = o.iso[k - 1].points, Dh = M.distMat(P), pts = []; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) pts.push([D[i][j], Dh[i][j]]);
  const mx = Math.max(...pts.flat()) * 1.05;
  L.plot('ms_sh', () => ({ x: [0, mx], y: [0, mx], xl: 'distancia original', yl: 'distancia en el mapa', title: `Shepard, k = ${k}`, series: [{ pts: [[0, 0], [mx, mx]], col: C.gray, dash: '4 4', w: 1 }], dots: pts.map(p => ({ x: p[0], y: p[1], r: 3.5, col: C.mint })), xf: t => Math.round(t), yf: t => Math.round(t) }));
  $('ms_t').innerHTML = L.table(['k', '1', '2', '3', '4'], [['Stress (%)', ...S.map(v => f(v, 4))], ['Valoración', ...S.map(v => v < 5 ? 'bueno' : v < 10 ? 'aceptable' : 'malo')]], 'n');
  $('ms_s').innerHTML = `<b class="t">Decisión:</b> ${st.ds === 'ciudades' ? 'con k = 1 el Stress es del 25 %, inaceptable; con k = 2 baja al 0.016 % y añadir dimensiones apenas mejora. Se retienen 2 dimensiones, que además se interpretan bien (este–oeste y norte–sur).' : st.ds === 'deportes' ? 'el Stress ya es casi 0 con k = 1, porque las preferencias son muy regulares (datos de clase); se retienen 2 dimensiones por interpretabilidad, como en la diapositiva 69.' : 'con k = 1 el Stress es del 8.6 % (aceptable, pero alto); con k = 2 baja al 0.52 % y es bueno. Se retienen 2 dimensiones.'} No digas «mejora significativamente»: el Stress no lleva contraste, di «mejora de forma relevante».`;
}

/* ---------- carretera frente a línea recta ---------- */
const CO = { CORUNA: [43.3623, -8.4115], BARCELONA: [41.3874, 2.1686], BILBAO: [43.263, -2.935], CACERES: [39.4753, -6.3724], MADRID: [40.4168, -3.7038], SEVILLA: [37.3891, -5.9845], VALENCIA: [39.4699, -0.3763], ZARAGOZA: [41.6488, -0.8891], MALAGA: [36.7213, -4.4214], VALLADOLID: [41.6523, -4.7245], MURCIA: [37.9922, -1.1307], OVIEDO: [43.3619, -5.8494] };
const hav = (a, b) => { const R = 6371, t = Math.PI / 180, dl = (b[0] - a[0]) * t, dg = (b[1] - a[1]) * t; const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
$('mds_recta').innerHTML = `<h3>La tarea semanal: carretera, línea recta y 12 ciudades</h3>
<p>El feedback general del profesor insiste en que «los datos importan»: no sale el mismo mapa con distancias por carretera que en línea recta. Aquí se comparan tres análisis métricos: las 7 ciudades por carretera (datos de clase), las mismas 7 en línea recta y 12 ciudades en línea recta.</p>
${L.seg('mr_v', [['road7', '7 · carretera'], ['line7', '7 · línea recta'], ['line12', '12 · línea recta']], 'line12')}
<div class="two" style="margin-top:8px">${L.svg('mr_g', 400, 'Mapa MDS')}<div><div class="scroll" id="mr_t"></div><div class="say" id="mr_s"></div></div></div>
<div class="comp"><b class="t">Datos ilustrativos:</b> las distancias en línea recta se calculan aquí con la fórmula del círculo máximo a partir de coordenadas aproximadas de cada ciudad. En tu tarea debes indicar la fuente de los datos (programa, web, cómo se midió) y dar la matriz completa para que se pueda replicar.</div>`;
L.onSeg('mr_v', recta);
function recta() {
  const v = L.segVal('mr_v'), n7 = DB.ciudades.labels, names = v === 'line12' ? Object.keys(CO) : n7;
  const Dl = names.map(a => names.map(b => hav(CO[a], CO[b])));
  const D = v === 'road7' ? DB.ciudades.D : Dl;
  const geo = nm => { const g = names.map(n => [CO[n][1] * Math.cos(40 * Math.PI / 180) * 111, CO[n][0] * 111]), mx = M.mean(g.map(p => p[0])), my = M.mean(g.map(p => p[1])); return g.map(p => [p[0] - mx, p[1] - my]); };
  // se gira y refleja (Procrustes) hacia el mapa geográfico para que se lea con el norte arriba
  const X = procrustesCor(geo(names), M.cmdscale(D, 2).X)[2];
  const ext = Math.max(...X.flat().map(Math.abs)) * 1.25;
  L.plot('mr_g', () => ({ x: [-ext, ext], y: [-ext, ext], title: { road7: '7 ciudades por carretera', line7: '7 ciudades en línea recta', line12: '12 ciudades en línea recta' }[v], hl: [{ y: 0, dash: '2 3' }], vl: [{ x: 0, dash: '2 3' }], dots: X.map((p, i) => ({ x: p[0], y: p[1], r: 5, col: n7.includes(names[i]) ? C.pink : C.yel, lab: names[i], ta: 'middle', dx: 0, dy: -8, tc: n7.includes(names[i]) ? '#ffb3c6' : '#ffe29a' })), xf: t => Math.round(t), yf: t => Math.round(t) }));
  // correlaciones de las seis columnas
  const base7 = M.cmdscale(DB.ciudades.D, 2).X, L7 = M.cmdscale(n7.map(a => n7.map(b => hav(CO[a], CO[b]))), 2).X;
  const nm12 = Object.keys(CO), X12 = M.cmdscale(nm12.map(a => nm12.map(b => hav(CO[a], CO[b]))), 2).X, sub12 = n7.map(nm => X12[nm12.indexOf(nm)]);
  const [ , , A1] = procrustesCor(base7, L7), [, , A2] = procrustesCor(base7, sub12);
  const cols = { 'C1 carr.': base7.map(p => p[0]), 'C2 carr.': base7.map(p => p[1]), 'C1 recta 7': A1.map(p => p[0]), 'C2 recta 7': A1.map(p => p[1]), 'C1 recta 12': A2.map(p => p[0]), 'C2 recta 12': A2.map(p => p[1]) };
  const ks = Object.keys(cols);
  $('mr_t').innerHTML = L.table(['', ...ks], ks.map(a => [`<b>${a}</b>`, ...ks.map(b => f(M.cor(cols[a], cols[b])))]), 'n');
  const st12 = M.kruskal(Dl, M.cmdscale(Dl, 2).X);
  $('mr_s').innerHTML = `<b class="t">Lectura:</b> la tabla correlaciona las coordenadas de las 7 ciudades comunes en los tres análisis, alineados con Procrustes. Correlaciones cercanas a 1 entre «C1» y entre «C2» indican que las dimensiones (este–oeste, norte–sur) se mantienen al cambiar los datos. Stress-1 del análisis mostrado: ${f(M.kruskal(D, X), 4)}. ${v !== 'road7' ? 'En línea recta el mapa se parece más al geográfico y casi no hay autovalores negativos.' : 'Por carretera hay rodeos (montañas, costa) que deforman algo el mapa.'}`;
}

/* ---------- distancia euclídea ---------- */
$('mds_eucl').innerHTML = `<h3>Distancia euclídea entre dos objetos (diap. 82)</h3>
<p>La distancia entre los deportes A y B suma, juez a juez, la diferencia al cuadrado de sus rangos.</p>
<div class="grid"><div class="ctl"><div class="scroll"><table class="n"><thead><tr><th></th><th>J1</th><th>J2</th><th>J3</th><th>J4</th></tr></thead><tbody>
<tr><td>A</td>${[2, 4, 5, 8].map((v, i) => `<td><input type="number" id="me_a${i}" value="${v}" aria-label="Deporte A juez ${i + 1}"></td>`).join('')}</tr>
<tr><td>B</td>${[3, 6, 7, 7].map((v, i) => `<td><input type="number" id="me_b${i}" value="${v}" aria-label="Deporte B juez ${i + 1}"></td>`).join('')}</tr></tbody></table></div></div>
<div><div class="f" id="me_f"></div><p>En R: <code>dist(rbind(A, B), method = "euclidean")</code>.</p></div></div>`;
function eucl() { const a = [0, 1, 2, 3].map(i => L.v('me_a' + i)), b = [0, 1, 2, 3].map(i => L.v('me_b' + i)); const d = Math.sqrt(M.sum(a.map((v, i) => (v - b[i]) ** 2)));
  L.tex($('me_f'), `D_{AB}=\\sqrt{\\sum_j (x_{Aj}-x_{Bj})^2}=\\sqrt{${a.map((v, i) => `(${v}-${b[i]})^2`).join('+')}}=\\mathbf{${f(d)}}`); }
L.bind([0, 1, 2, 3].flatMap(i => ['me_a' + i, 'me_b' + i]), eucl); eucl();

/* ---------- autovalores ---------- */
const EX = {
  e1: { n: 'Ejemplo 1: 7 ítems sin nada en común (diap. 76)', m: [...Array(7)].map((_, i) => [...Array(7)].map((_, j) => i === j ? 1 : 0)), r: '1 1 1 1 1 1 1' },
  e2: { n: 'Ejemplo 2: dos grupos de ítems (diap. 77)', m: [...Array(7)].map((_, i) => [...Array(7)].map((_, j) => (i < 4) === (j < 4) ? 1 : 0)), r: '4 3 0 0 0 0 0' },
  e3: { n: 'Ejemplo 3: versión realista (diap. 78)', m: (() => { const v = [1.00, 0.55, 0.53, 0.52, -0.05, -0.03, 0.09, 0.63, 1.00, 0.54, 0.64, 0.00, 0.07, 0.05, 0.60, 0.65, 1.00, 0.59, 0.06, 0.08, -0.05, 0.63, 0.46, 0.53, 1.00, -0.10, 0.02, -0.04, -0.01, -0.07, -0.06, -0.02, 1.00, 0.53, 0.51, -0.07, 0.05, 0.09, 0.04, 0.64, 1.00, 0.51, -0.03, -0.10, -0.01, 0.01, 0.57, 0.59, 1.00]; const A = [...Array(7)].map((_, i) => [...Array(7)].map((_, j) => v[j * 7 + i])); return A.map((r, i) => r.map((x, j) => (x + A[j][i]) / 2)); })(), r: '2.71 2.11 0.47 0.47 0.43 0.43 0.38' }
};
$('mds_eig').innerHTML = `<h3>Ideas previas: autovalores (diap. 75–81)</h3>
<p>En una matriz simétrica n × n hay n autovalores, que resumen la importancia de cada dirección. Pocos autovalores grandes indican que bastan pocas dimensiones. Es la misma idea que el análisis paralelo de la TRI.</p>
<div class="grid"><div class="ctl">${L.seg('mi_e', Object.entries(EX).map(([k, e]) => [k, e.n.split(':')[0]]), 'e2')}<p class="note" id="mi_n" style="margin-top:10px"></p></div><div>${L.svg('mi_g', 240, 'Autovalores')}<div class="say" id="mi_s"></div></div></div>`;
L.onSeg('mi_e', eig);
function eig() { const k = L.segVal('mi_e'), e = EX[k], v = M.eigen(e.m).values;
  L.plot('mi_g', () => ({ x: [.5, 7.5], y: [0, Math.max(...v) * 1.15], xt: [1, 2, 3, 4, 5, 6, 7], xl: 'componente', yl: 'autovalor', rects: v.map((x, i) => ({ x0: i + .65, x1: i + 1.35, y0: 0, y1: Math.max(x, 0), col: x > 1 ? C.mint : C.gray, lab: f(x) })), hl: [{ y: 1, col: C.yel, lab: '1' }] }));
  $('mi_n').textContent = e.n; $('mi_s').innerHTML = `<b class="t">Resultado:</b> ${v.map(x => f(x)).join(', ')}. En la diapositiva: ${e.r}. ${k === 'e3' ? 'La matriz de la diapositiva no es exactamente simétrica (R da autovalores complejos). Aquí se usa su versión simétrica, (R + Rᵀ)/2, y salen 2.72 y 2.12: dos dimensiones claras.' : k === 'e2' ? 'Dos grupos de ítems perfectamente relacionados: dos autovalores relevantes.' : 'Sin relaciones, cada ítem es su propia dimensión.'}`; }
function all() { datos(); paso(); mapa(); stress(); }
all(); recta(); eig(); L.mathIn($('mds'));
});
