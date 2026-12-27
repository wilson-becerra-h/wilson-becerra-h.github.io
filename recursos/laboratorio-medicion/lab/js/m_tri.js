/* Módulo TRI */
LAB.reg('tri', function () {
const L = LAB, M = L.M, $ = L.$, f = L.f, f3 = L.f3, C = L.C;
const TH = M.seq(-4, 4, 0.02);
const IT = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10', 'V11', 'V12', 'V13', 'V15'];
const B2 = [-3.3343, -1.4328, -0.2799, -2.0036, 1.0253, 0.7506, -0.6377, -0.3033, -2.2031, -0.1811, 0.0265, -0.7416, -0.0290, 0.3424];
const A2 = [0.7718, 1.2294, 0.5848, 0.7490, 0.8606, 1.1543, 0.8949, 1.1450, 0.8755, 0.9319, 1.0042, 1.7000, 1.3254, 1.2309];
const PT = [.912, .800, .538, .794, .318, .335, .620, .569, .844, .536, .495, .701, .508, .420];
const RP = [.178, .349, .226, .246, .274, .356, .306, .384, .246, .329, .350, .455, .418, .389];

/* ---------- CCI ---------- */
$('tri_cci').innerHTML = `<h3>Curva característica del ítem: qué hace cada parámetro (diap. 7–22)</h3>
<p>La CCI es la regresión del acierto sobre el nivel de rasgo. a: pendiente (0.3–2.5); b: dificultad, el θ con P = .5 si c = 0 (−3 a 3); c: pseudoazar, la asíntota inferior (0 a .5); D = 1.7 (métrica normal) o 1 (logística, la de <code>ltm</code>).</p>
<div class="grid"><div class="ctl">
<label for="Ttc_pre">Ítem de ejemplo</label><select id="Ttc_pre">
<option value="1,0,0,1">Referencia: a = 1, b = 0, c = 0</option><option value="1,1,0,1">Rasch, ítem 2 de la diap. 13 (b = 1)</option><option value="2,0,0,1">ML2P, ítem 2 de la diap. 18 (a = 2)</option><option value="1,0,0.2,1">ML3P, ítem 2 de la diap. 19 (c = .20)</option><option value="2.1,-2,0.2,1.7">Ejercicio de la diap. 20 (D = 1.7)</option>
<option value="1.70,-0.7416,0,1">Guía · V12, el más discriminativo</option><option value="0.5848,-0.2799,0,1">Guía · V3, el menos discriminativo</option><option value="0.7718,-3.3343,0,1">Guía · V1, el más fácil</option><option value="0.8606,1.0253,0,1">Guía · V5, el más difícil</option><option value="1.045,-0.2541,0.1462,1">Guía · V7 en el ML3P (c = .146)</option></select>
${L.sl('Ttc_a', 'a · discriminación', 0, 3, 0.01, 1)}${L.sl('Ttc_b', 'b · dificultad', -3, 3, 0.01, 0)}${L.sl('Ttc_c', 'c · pseudoazar', 0, 0.5, 0.01, 0)}${L.sl('Ttc_t', 'θ de la persona', -4, 4, 0.05, 1)}
${L.seg('Ttc_D', [['1', 'D = 1 (ltm)'], ['1.7', 'D = 1.7']], '1')}
<p class="note">La curva gris es la referencia para comparar.</p>
</div><div>
<div class="f" id="Ttc_f"></div>
<div class="two">${L.svg('Ttc_g', 290, 'Curva característica')}${L.svg('Ttc_i', 290, 'Información del ítem')}</div>
<div class="read">${L.readout([['P(θ)', '', 'Ttc_rp'], ['Q(θ)', '', 'Ttc_rq'], ['I(θ)', '', 'Ttc_ri'], ['Pendiente en b', '', 'Ttc_rs'], ['θ de máxima información', '', 'Ttc_rm']])}</div>
<ul class="if" id="Ttc_li"></ul></div></div>`;
function cci() {
  L.show('Ttc_a', 'Ttc_b', 'Ttc_c', 'Ttc_t'); const a = L.v('Ttc_a'), b = L.v('Ttc_b'), c = L.v('Ttc_c'), t = L.v('Ttc_t'), D = +(L.segVal('Ttc_D') || 1);
  const P = M.P3(t, a, b, c, D), I = M.I3(t, a, b, c, D), tm = b + Math.log((1 + Math.sqrt(1 + 8 * c)) / 2) / (D * a || 1e-9);
  $('Ttc_rp').textContent = f3(P); $('Ttc_rq').textContent = f3(1 - P); $('Ttc_ri').textContent = f3(I); $('Ttc_rs').textContent = f3(D * a * (1 - c) / 4); $('Ttc_rm').textContent = a > 0 ? f(tm) : '—';
  L.tex($('Ttc_f'), `P(\\theta)=${c > 0 ? f(c) + '+(1-' + f(c) + ')' : ''}\\frac{1}{1+e^{-${D === 1 ? '' : '1.7\\cdot'}${f(a)}(${f(t)}-(${f(b)}))}}=\\mathbf{${f3(P)}}\\qquad \\text{(${c > 0 ? 'ML3P' : 'ML2P'}, D = ${D})}`);
  L.plot('Ttc_g', () => ({ x: [-4, 4], y: [0, 1], xl: 'θ', yl: 'P(θ)', series: [{ pts: TH.map(x => [x, M.P3(x, 1, 0, 0, D)]), col: C.gray, w: 1.5, dash: '5 4' }, { pts: TH.map(x => [x, M.P3(x, a, b, c, D)]), col: C.sky, w: 3 }], hl: [{ y: .5 }, ...(c > 0 ? [{ y: c, col: C.pink, lab: 'c' }, { y: (1 + c) / 2, col: C.yel }] : [])], vl: [{ x: b, col: C.yel, lab: 'b' }], dots: [{ x: t, y: P, lab: f3(P) }] }));
  const Ic = TH.map(x => [x, M.I3(x, a, b, c, D)]), ym = Math.max(.3, ...Ic.map(q => q[1]), D * D / 4) * 1.1;
  L.plot('Ttc_i', () => ({ x: [-4, 4], y: [0, ym], xl: 'θ', yl: 'I(θ)', series: [{ pts: TH.map(x => [x, M.I3(x, 1, 0, 0, D)]), col: C.gray, w: 1.5, dash: '5 4' }, { pts: Ic, col: C.pink, w: 3 }], areas: [{ pts: Ic, col: C.pink, op: .18 }], vl: [{ x: tm, col: C.yel, lab: 'máx.' }], dots: [{ x: t, y: I, col: C.sky }] }));
  $('Ttc_li').innerHTML = [`<b class="k">b = ${f(b)}</b>: ${b > .5 ? 'ítem difícil; la curva se desplaza a la <b>derecha</b>: hace falta más θ para acertar.' : b < -.5 ? 'ítem fácil; la curva se desplaza a la <b>izquierda</b>.' : 'dificultad media.'} ${c > 0 ? `Con c > 0, en θ = b la probabilidad es (1 + c)/2 = ${f3((1 + c) / 2)} (ejercicio de la diap. 23).` : 'En θ = b, P = .5.'}`,
    `<b class="s">a = ${f(a)}</b>: ${a < .3 ? 'casi plana: no discrimina.' : a > 1.5 ? 'muy empinada: discrimina mucho cerca de b; información alta y estrecha.' : 'discriminación moderada.'} La información máxima crece con a².`,
    `<b class="p">c = ${f(c)}</b>: ${c > 0 ? `incluso con θ muy bajo se acierta un ${Math.round(c * 100)} % por azar, como una tasa de falsas alarmas. Resta información y mueve su máximo a la derecha de b.` : 'sin acierto por azar.'}`,
    'Error frecuente (feedback del profesor): decir que un b mayor hace el ítem «más sencillo». Es al revés.',
    'b está en la escala θ de la muestra de calibración (media 0, DT 1): b = −2 es fácil <i>respecto a esa población</i>. En un test de rendimiento típico (actitudes, ansiedad) no se dice «difícil»: un b alto indica que hace falta mucho rasgo para respaldar el ítem.'].map(x => `<li>${x}</li>`).join('');
}
L.bind(['Ttc_a', 'Ttc_b', 'Ttc_c', 'Ttc_t'], cci); L.onSeg('Ttc_D', cci);
$('Ttc_pre').onchange = e => { const v = e.target.value.split(',').map(Number); $('Ttc_a').value = v[0]; $('Ttc_b').value = v[1]; $('Ttc_c').value = v[2]; L.qsa('#Ttc_D button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v[3])); cci(); };
cci();

/* ---------- modelos anidados ---------- */
$('tri_mod').innerHTML = `<h3>Cuatro modelos anidados (feedback del profesor)</h3>
<p>Rasch (a = 1 y D = 1), ML1P (una a común estimada para todos los ítems), ML2P (una a por ítem) y ML3P (además, una c por ítem). En todos menos el ML3P, c = 0. Como los complejos contienen a los simples, se pueden comparar con la razón de verosimilitudes (<code>anova()</code>).</p>
<div class="grid"><div class="ctl">${L.seg('Ttm_m', [['rasch', 'Rasch'], ['1p', 'ML1P'], ['2p', 'ML2P'], ['3p', 'ML3P']], '2p')}
${L.sl('Ttm_a', 'a común (ML1P)', 0.3, 2.5, 0.01, 1.0121)}
<p class="note" style="margin-top:8px">Se dibujan 5 ítems de la guía. En el ML1P la a común estimada fue 1.0121.</p></div><div>
${L.svg('Ttm_g', 300, 'Curvas de varios ítems según el modelo')}
<div class="scroll" id="Ttm_t"></div><div class="say" id="Ttm_s"></div></div></div>
<h4 style="margin-top:16px">Ejercicio de la diapositiva 29: dos ítems y una persona</h4>
<div class="grid"><div class="ctl">${L.sl('Ttj_a1', 'a₁', 0.2, 2.5, 0.05, 1)}${L.sl('Ttj_b1', 'b₁', -3, 3, 0.05, 0.5)}${L.sl('Ttj_a2', 'a₂', 0.2, 2.5, 0.05, 0.5)}${L.sl('Ttj_b2', 'b₂', -3, 3, 0.05, 2.5)}${L.sl('Ttj_t', 'θ', -3, 3, 0.05, 2)}</div><div>
<div class="scroll" id="Ttj_t2"></div><div class="say" id="Ttj_s"></div><p class="note">Con independencia local, la probabilidad conjunta es el producto. La diapositiva 31 da .36, .46, .08 y .10 (con D = 1).</p></div></div>`;
const SEL = [0, 2, 4, 6, 11];
function mod() {
  L.show('Ttm_a'); const m = L.segVal('Ttm_m'), ac = L.v('Ttm_a');
  const par = j => m === 'rasch' ? [1, B2[j], 0] : m === '1p' ? [ac, B2[j], 0] : m === '2p' ? [A2[j], B2[j], 0] : [A2[j] * 1.05, B2[j] + .15, [0, .02, .14, 0, .146, 0, 0, 0, 0, 0, 0, 0, 0, 0][j] || 0];
  L.plot('Ttm_g', () => ({ x: [-4, 4], y: [0, 1], xl: 'θ', yl: 'P(θ)', series: SEL.map((j, i) => ({ pts: TH.map(x => { const [a, b, c] = par(j); return [x, M.P3(x, a, b, c, 1)]; }), col: L.PAL[i], w: 2.6, lab: IT[j], li: Math.round((Math.min(3.6, Math.max(-3.6, B2[j])) + 4) / .02) })), hl: [{ y: .5 }] }));
  $('Ttm_t').innerHTML = L.table(['Modelo', 'Parámetros por ítem', 'Total (14 ítems)', 'Curvas'], [['Rasch', 'b', '14', 'paralelas, pendiente 1'], ['ML1P', 'b (+ una a común)', '15', 'paralelas'], ['ML2P', 'a, b', '28', 'se cruzan'], ['ML3P', 'a, b, c', '42', 'suelo en c']].map(r => ({ cells: r, cls: r[0].toLowerCase().includes(m === 'rasch' ? 'rasch' : m === '1p' ? 'ml1p' : m === '2p' ? 'ml2p' : 'ml3p') ? 'hi' : '' })));
  $('Ttm_s').innerHTML = `<b class="t">${m === 'rasch' ? 'Rasch' : m === '1p' ? 'ML1P' : m === '2p' ? 'ML2P' : 'ML3P'}:</b> ${m === '2p' ? 'cada ítem tiene su pendiente: las curvas se cruzan, y el orden de dificultad puede cambiar según θ.' : m === '3p' ? 'curvas del ML3P ilustrativas: en la guía c ≈ 0 salvo en V3, V5 y V7, con errores típicos enormes; por eso se retiene el ML2P.' : 'todas las curvas son paralelas: solo cambia su posición (b).'} En sentido estricto, Rasch es el ML1P con la a común fijada en 1.`;
}
L.onSeg('Ttm_m', mod); L.bind(['Ttm_a'], mod); mod();
function joint() { L.show('Ttj_a1', 'Ttj_b1', 'Ttj_a2', 'Ttj_b2', 'Ttj_t'); const t = L.v('Ttj_t'), p1 = M.P3(t, L.v('Ttj_a1'), L.v('Ttj_b1'), 0, 1), p2 = M.P3(t, L.v('Ttj_a2'), L.v('Ttj_b2'), 0, 1);
  $('Ttj_t2').innerHTML = L.table(['', 'Acierta 2', 'Falla 2'], [['Acierta 1', f(p1 * p2), f(p1 * (1 - p2))], ['Falla 1', f((1 - p1) * p2), f((1 - p1) * (1 - p2))]], 'n');
  $('Ttj_s').innerHTML = `<b class="t">Resultado:</b> P₁ = ${f3(p1)}, P₂ = ${f3(p2)}. Acertar los dos: ${f3(p1 * p2)}. Acertar uno y fallar el otro: ${f3(p1 * (1 - p2) + (1 - p1) * p2)}. El ítem más fácil es el de menor b y el más discriminativo el de mayor a.`; }
L.bind(['Ttj_a1', 'Ttj_b1', 'Ttj_a2', 'Ttj_b2', 'Ttj_t'], joint); joint();

/* ---------- unidimensionalidad ---------- */
$('tri_uni').innerHTML = `<h3>Supuesto de unidimensionalidad: análisis paralelo (diap. 25, script 51)</h3>
<p>Se comparan los autovalores de los datos con los de datos aleatorios del mismo tamaño. Se retienen los componentes cuyo autovalor real supera al simulado. En el script se usan correlaciones tetracóricas (<code>fa.parallel(items, cor = "tet")</code>) porque los ítems son dicotómicos; con Pearson pueden aparecer «factores de dificultad».</p>
<div class="grid"><div class="ctl">
${L.sl('Ttu_n', 'Personas', 200, 2000, 100, 1000, 0)}${L.sl('Ttu_k', 'Ítems', 6, 24, 1, 14, 0)}${L.sl('Ttu_q', 'Ítems que miden una segunda dimensión', 0, 12, 1, 0, 0)}${L.sl('Ttu_r', 'Correlación entre dimensiones', 0, 1, 0.05, 0.3)}
${L.seg('Ttu_c', [['tet', 'Tetracóricas (aprox.)'], ['pea', 'Pearson']], 'tet')}
<div class="btns"><button type="button" class="pri" id="Ttu_go">Simular</button></div>
<p class="note">Simulación con ML2P (a ≈ 1.2). Las tetracóricas se aproximan con la fórmula del coseno; es una ilustración del método, no reproduce <code>fa.parallel</code>. Cambia a Pearson y verás aparecer un falso segundo factor (de dificultad).</p></div><div>
${L.svg('Ttu_g', 300, 'Autovalores reales y simulados')}<div class="say" id="Ttu_s"></div>
<div class="comp"><b class="t">Lo que dice el feedback:</b> en la guía, con 15 ítems el análisis paralelo sugiere 2 componentes; V14 (I28) tiene comunalidad h² = .077. Los ítems con comunalidad muy baja (&lt; .09) deberían eliminarse; al quitarlo, se recomienda 1 componente. Evita etiquetas como «unidimensionalidad aproximada» o «esencial» si no las trabajas, y no afirmes una segunda dimensión sin mostrar la matriz de pesos de dos factores.</div></div></div>`;
function uni() {
  L.show('Ttu_n', 'Ttu_k', 'Ttu_q', 'Ttu_r'); const N = L.v('Ttu_n'), k = L.v('Ttu_k'), q = Math.min(L.v('Ttu_q'), k - 2), rho = L.v('Ttu_r'), R = M.rng(11 + N + k * 7 + q * 13);
  const X = [...Array(N)].map(() => { const t1 = R.n(), t2 = rho * t1 + Math.sqrt(1 - rho * rho) * R.n(); return [...Array(k)].map((_, j) => { const t = j >= k - q ? t2 : t1, b = -1.5 + 3 * j / (k - 1); return R.u() < M.P3(t, 1.2, b, 0, 1.7) ? 1 : 0; }); });
  const tet = L.segVal('Ttu_c') !== 'pea';
  const tetMat = Y => { const k2 = Y[0].length; return [...Array(k2)].map((_, i) => [...Array(k2)].map((_, j) => { if (i === j) return 1; let a = .5, b = .5, c = .5, d = .5; Y.forEach(r => { if (r[i] && r[j]) a++; else if (r[i]) b++; else if (r[j]) c++; else d++; }); return Math.cos(Math.PI / (1 + Math.sqrt(a * d / (b * c)))); })); };
  const ev = M.eigen(tet ? tetMat(X) : M.corMat(X)).values;
  const sims = [...Array(8)].map(() => { const Y = [...Array(N)].map(() => [...Array(k)].map(() => R.n())); return M.eigen(M.corMat(Y)).values; });
  const sim = ev.map((_, i) => M.mean(sims.map(s => s[i])));
  let nc = 0; while (nc < k && ev[nc] > sim[nc]) nc++;
  L.plot('Ttu_g', () => ({ x: [.5, k + .5], y: [0, ev[0] * 1.12], xt: [...Array(k)].map((_, i) => i + 1).filter(i => k <= 14 || i % 2), xl: 'componente', yl: 'autovalor', title: `Componentes a retener: ${nc}`, series: [{ pts: ev.map((v, i) => [i + 1, v]), col: C.sky, w: 2.6, lab: 'datos', li: 1 }, { pts: sim.map((v, i) => [i + 1, v]), col: C.pink, w: 2, dash: '5 4', lab: 'aleatorios', li: k - 1 }], dots: ev.map((v, i) => ({ x: i + 1, y: v, r: 4, col: i < nc ? C.mint : C.sky })) }));
  $('Ttu_s').innerHTML = `<b class="t">Lectura:</b> ${nc === 1 ? 'un solo autovalor supera al aleatorio: el supuesto de unidimensionalidad se sostiene.' : `${nc} autovalores superan a los aleatorios: hay indicios de más de una dimensión. ${q ? `Son los ${q} ítems de la segunda dimensión${rho > .7 ? ', aunque con una correlación tan alta entre dimensiones cuesta separarlas' : ''}.` : 'Sin segunda dimensión simulada, puede ser un «factor de dificultad» de usar Pearson con ítems dicotómicos.'}`} Primer autovalor: ${f(ev[0])}; segundo: ${f(ev[1])} frente a ${f(sim[1])} aleatorio.`;
}
['Ttu_n', 'Ttu_k', 'Ttu_q', 'Ttu_r'].forEach(id => { $(id).addEventListener('input', () => L.show(id)); $(id).addEventListener('change', uni); }); $('Ttu_go').onclick = uni; L.onSeg('Ttu_c', uni); uni();

/* ---------- independencia local ---------- */
$('tri_il').innerHTML = `<h3>Independencia local (diap. 26–28)</h3>
<p>Para un mismo nivel θ, acertar un ítem no debe cambiar la probabilidad de acertar otro: las correlaciones entre ítems dentro de cada nivel de θ deberían ser nulas. Se rompe con testlets (varias preguntas sobre el mismo texto), ítems encadenados o contenidos que se repiten. En <code>ltm</code>, <code>margins(fit2, "two")</code> compara frecuencias observadas y esperadas por pares y marca con *** los residuos mayores de 3.5.</p>
<div class="grid"><div class="ctl">${L.sl('Tti_d', 'Dependencia entre dos ítems (testlet)', 0, 1, 0.05, 0)}${L.sl('Tti_t', 'θ del grupo', -2, 2, 0.1, 0)}</div><div>
<div class="scroll" id="Tti_tb"></div><div class="say" id="Tti_s"></div><p class="note">Ilustración: la probabilidad de acertar el ítem 2 sube cuando se ha acertado el 1, más allá de lo que explica θ.</p></div></div>`;
function il() { L.show('Tti_d', 'Tti_t'); const d = L.v('Tti_d'), t = L.v('Tti_t'), p1 = M.P3(t, 1.2, 0, 0, 1.7), p2 = M.P3(t, 1, 0.3, 0, 1.7);
  const p2g1 = Math.min(.999, p2 + d * (1 - p2) * .8), p2g0 = Math.max(.001, (p2 - p1 * p2g1) / (1 - p1));
  const O = [[p1 * p2g1, p1 * (1 - p2g1)], [(1 - p1) * p2g0, (1 - p1) * (1 - p2g0)]], E = [[p1 * p2, p1 * (1 - p2)], [(1 - p1) * p2, (1 - p1) * (1 - p2)]];
  $('Tti_tb').innerHTML = L.table(['Respuesta', 'Observada', 'Esperada (independencia)', '(O − E)²/E × 1000 personas'], [['(1, 1)', f3(O[0][0]), f3(E[0][0]), f(1000 * (O[0][0] - E[0][0]) ** 2 / E[0][0], 2)], ['(1, 0)', f3(O[0][1]), f3(E[0][1]), f(1000 * (O[0][1] - E[0][1]) ** 2 / E[0][1], 2)], ['(0, 1)', f3(O[1][0]), f3(E[1][0]), f(1000 * (O[1][0] - E[1][0]) ** 2 / E[1][0], 2)], ['(0, 0)', f3(O[1][1]), f3(E[1][1]), f(1000 * (O[1][1] - E[1][1]) ** 2 / E[1][1], 2)]], 'n');
  const big = [O[0][0], O[0][1], O[1][0], O[1][1]].some((o, i) => 1000 * (o - [E[0][0], E[0][1], E[1][0], E[1][1]][i]) ** 2 / [E[0][0], E[0][1], E[1][0], E[1][1]][i] > 3.5);
  $('Tti_s').innerHTML = `<b class="t">${big ? 'Dependencia local detectada (***):' : 'Sin problemas:'}</b> ${big ? 'hay más patrones (1, 1) y (0, 0) de los que predice el modelo. Esos ítems «cuentan dos veces» lo mismo y la información se sobrestima.' : 'las frecuencias observadas coinciden con las esperadas bajo independencia local.'}`; }
L.bind(['Tti_d', 'Tti_t'], il); il();

/* ---------- verosimilitud ---------- */
const VB = [-1, 0, 1, 2], pat = [1, 1, 1, 0]; let prior = false;
$('tri_ver').innerHTML = `<h3>Estimación de θ por máxima verosimilitud (diap. 32–45)</h3>
<p>Diapositiva 37: 4 ítems con a = 1, D = 1.7 y b = (−1, 0, 1, 2), patrón 1-1-1-0. La θ estimada es la que hace más probable el patrón observado. Pulsa cada ítem para cambiar la respuesta.</p>
<div class="grid"><div class="ctl"><p>Patrón (1 = acierto)</p><div class="btns" id="Ttv_pb">${VB.map((b, i) => `<button type="button" id="Ttv_b${i}" aria-pressed="${pat[i] === 1}">Ítem ${i + 1} (b = ${b}): <b id="Ttv_v${i}">${pat[i]}</b></button>`).join('')}</div>
<p style="margin-top:10px">Estimación</p>${L.seg('Ttv_e', [['ml', 'ML (solo datos)'], ['map', 'Bayes: prior N(0, 1)']], 'ml')}
<div class="f" id="Ttv_f"></div></div><div>
${L.svg('Ttv_g', 290, 'Función de verosimilitud')}
<div class="read">${L.readout([['θ estimada', '', 'Ttv_rt'], ['SE ≈ 1/√I', '', 'Ttv_rs'], ['L en el máximo', '', 'Ttv_rl'], ['Prob. marginal del patrón (diap. 42)', '', 'Ttv_rm']])}</div>
<div class="scroll" id="Ttv_t"></div><ul class="if" id="Ttv_i"></ul>
<details><summary style="cursor:pointer;color:var(--sky)">Código de las diapositivas 39 y 42</summary><pre class="codigo"><code>pr &lt;- function (z,a,b,c) {
  w = exp(a*(z-b))
  prob = c + (1-c) * ((w)/(1+w))
  return (prob)
}
funcz &lt;- function(z) {
  p1 &lt;- pr(z, 2, -1, 0); p2 &lt;- pr(z, 2, 1, 0.3); p3 &lt;- pr(z, 2, 2, 0)
  log(p1) + log(p2) + (1)*log(1-p3) # l(theta)
}
est &lt;- optimize(funcz, interval=c(-5, 5), maximum=TRUE)$maximum
# Probabilidad marginal (diap. 42)
funcz(z, a = c(1,1,1,1), b = c(-1, 0, 1, 2)) # 0.132</code></pre></details>
</div></div>
<h4 style="margin-top:14px">El caso más simple (diap. 33–36)</h4>
<p>Dos ítems con b₁ = −0.7 y b₂ = 1; la persona acierta el primero y falla el segundo. L(θ) = P₁·Q₂ es máxima en el punto medio, θ = 0.15.</p>`;
function vero() {
  const Pv = (t, i) => M.P3(t, 1, VB[i], 0, 1.7), Lk = t => VB.reduce((s, b, i) => s * (pat[i] ? Pv(t, i) : 1 - Pv(t, i)), 1), fn = prior ? (t => Lk(t) * M.dnorm(t)) : Lk;
  const pts = TH.map(t => [t, fn(t)]); let mx = pts[0]; pts.forEach(q => { if (q[1] > mx[1]) mx = q; });
  const all = pat.every(v => v), none = pat.every(v => !v), edge = !prior && (all || none);
  const I = VB.reduce((s, b) => s + M.I3(mx[0], 1, b, 0, 1.7), 0) + (prior ? 1 : 0);
  const marg = M.sum(M.seq(-3, 3, 1).map(z => Lk(z) * M.dnorm(z)));
  $('Ttv_rt').textContent = edge ? (all ? '+∞' : '−∞') : f(mx[0]); $('Ttv_rs').textContent = edge ? '—' : f(1 / Math.sqrt(I)); $('Ttv_rl').textContent = f3(Lk(mx[0])); $('Ttv_rm').textContent = f3(marg);
  const ym = Math.max(...pts.map(q => q[1])) * 1.15 || 1;
  L.plot('Ttv_g', () => ({ x: [-4, 4], y: [0, ym], xl: 'θ', yl: prior ? 'L(θ)·g(θ)' : 'L(θ)', series: [{ pts, col: C.sky, w: 3 }], areas: [{ pts, col: C.sky, op: .15 }], vl: edge ? [] : [{ x: mx[0], col: C.pink, lab: prior ? 'MAP' : 'θ ML' }], dots: edge ? [] : [{ x: mx[0], y: mx[1] }] }));
  L.tex($('Ttv_f'), `L(\\theta)=${VB.map((b, i) => pat[i] ? `P_${i + 1}` : `Q_${i + 1}`).join('\\cdot ')}${prior ? '\\cdot g(\\theta)' : ''}`);
  const tv = [-1, -.5, 0, .5, 1, 1.5, 2, 2.5], lv = tv.map(Lk), best = lv.indexOf(Math.max(...lv));
  $('Ttv_t').innerHTML = `<table class="n"><thead><tr><th>θ</th>${tv.map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${VB.map((b, i) => `<tr><td>${pat[i] ? 'P' : '1 − P'}${i + 1}</td>${tv.map(t => `<td>${L.p0(pat[i] ? Pv(t, i) : 1 - Pv(t, i))}</td>`).join('')}</tr>`).join('')}<tr class="hi"><td>L</td>${tv.map((t, j) => `<td>${j === best ? '<b>' : ''}${L.p0(lv[j])}${j === best ? '</b>' : ''}</td>`).join('')}</tr></tbody></table>`;
  $('Ttv_i').innerHTML = [edge ? `Patrón de ${all ? 'todo aciertos' : 'todo fallos'}: L ${all ? 'crece' : 'baja'} sin parar y la estimación ML no existe. Los métodos bayesianos (MAP, EAP) lo resuelven con un prior.` : `El máximo de la curva es la estimación: θ = ${f(mx[0])}.${pat.join('') === '1110' && !prior ? ' En la tabla de la diapositiva, el mayor valor es L = .449 en θ = 1.5; el máximo exacto está cerca de 1.6.' : ''}`, prior ? 'El prior N(0, 1) acerca la estimación a 0 y da una estimación finita con cualquier patrón.' : 'Acertar ítems difíciles mueve el máximo a la derecha; fallar ítems fáciles, a la izquierda. Un patrón incoherente da una curva más plana: más error.', 'La probabilidad marginal suma L(θ)·g(θ) en θ = −3, …, 3 y sirve para estimar los parámetros de los ítems sin conocer las θ (máxima verosimilitud marginal).'].map(x => `<li>${x}</li>`).join('');
}
VB.forEach((b, i) => $('Ttv_b' + i).onclick = () => { pat[i] = 1 - pat[i]; $('Ttv_b' + i).setAttribute('aria-pressed', pat[i] === 1); $('Ttv_v' + i).textContent = pat[i]; vero(); });
L.onSeg('Ttv_e', v => { prior = v === 'map'; vero(); }); vero();

/* ---------- ajuste del ítem ---------- */
$('tri_fit').innerHTML = `<h3>Ajuste absoluto de un ítem: Q1 de Yen (diap. 55–66)</h3>
<p>Se agrupa a las personas por su θ estimada y se compara, en cada grupo, la proporción observada de aciertos con la que predice el modelo. Si se alejan mucho, el ítem no ajusta. En <code>item.fit()</code> el p se aproxima con B réplicas de Monte Carlo. (El script pone S-X², pero es la Q1 de Yen.)</p>
<div class="grid"><div class="ctl">${L.sl('Ttf_n', 'Personas', 200, 3000, 100, 1000, 0)}${L.sl('Ttf_g', 'Grupos', 5, 15, 1, 10, 0)}${L.seg('Ttf_m', [['ok', 'El ítem sigue el modelo'], ['bad', 'El ítem no lo sigue']], 'ok')}<div class="btns"><button type="button" id="Ttf_go">Nueva muestra</button></div></div><div>
${L.svg('Ttf_gr', 300, 'Proporciones observadas y esperadas')}
<div class="read">${L.readout([['Q1', '', 'Ttf_q'], ['gl = grupos − parámetros', '', 'Ttf_df'], ['p (χ²)', '', 'Ttf_p']])}</div>
<div class="say" id="Ttf_s"></div>
<p class="note">Ilustración con θ conocidas y p de χ² teórica. En el ejemplo «no lo sigue», los datos salen de una curva con asíntota superior baja y el modelo ajustado es un ML2P.</p></div></div>
<h4>Error tipo I, potencia y comparaciones múltiples (diap. 61–65)</h4>
<div class="two"><div class="scroll">${L.table(['Naturaleza de H0', 'Mantenerla', 'Rechazarla'], [['Verdadera (el modelo ajusta)', 'Correcta (1 − α)', '<b class="p">Error tipo I (α)</b>'], ['Falsa (no ajusta)', '<b class="p">Error tipo II (β)</b>', 'Correcta (1 − β, potencia)']])}</div>
<div class="tdsbox"><b class="t">Puente con TDS:</b> rechazar H0 en un ítem que sí ajusta es una falsa alarma; no detectar uno que desajusta, una omisión. Con muchos ítems, las falsas alarmas se acumulan: por eso se corrige con Bonferroni o Benjamini-Hochberg (<code>p.adjust()</code>).</div></div>
<div class="grid"><div class="ctl"><label for="Ttb_ps">Valores p (separados por comas)</label><input type="text" id="Ttb_ps" value="0.04, 0.091, 0.20, 0.35, 0.50, 0.62, 0.003, 0.81, 0.27, 0.12, 0.66, 0.44, 0.95, 0.018"><label for="Ttb_al">α</label><input type="number" id="Ttb_al" value="0.05" step="0.01"></div><div class="scroll" id="Ttb_t"></div></div>`;
let fseed = 3;
function fit() {
  L.show('Ttf_n', 'Ttf_g'); const N = L.v('Ttf_n'), G = L.v('Ttf_g'), bad = L.segVal('Ttf_m') === 'bad', R = M.rng(fseed * 31 + N), a = 1.1, b = 0;
  const th = [...Array(N)].map(() => R.n()).sort((x, y) => x - y), true_ = t => bad ? 0.75 * M.P3(t, 2.2, -0.3, 0, 1) : M.P3(t, a, b, 0, 1);
  const y = th.map(t => R.u() < true_(t) ? 1 : 0);
  // ajusta un 2PL por mínimos cuadrados sencillos sobre los grupos
  const gs = [...Array(G)].map((_, g) => { const i0 = Math.floor(g * N / G), i1 = Math.floor((g + 1) * N / G); const tt = th.slice(i0, i1), yy = y.slice(i0, i1); return { t: M.mean(tt), o: M.mean(yy), n: tt.length }; });
  let best = { e: Infinity }; for (let aa = .3; aa <= 3; aa += .05) for (let bb = -2; bb <= 2; bb += .05) { const e = M.sum(gs.map(g => g.n * (g.o - M.P3(g.t, aa, bb, 0, 1)) ** 2)); if (e < best.e) best = { e, aa, bb }; }
  let Q = 0; gs.forEach(g => { const p = M.P3(g.t, best.aa, best.bb, 0, 1); Q += g.n * (g.o - p) ** 2 / (p * (1 - p)); });
  const df = G - 2, p = M.pchi(Q, df);
  $('Ttf_q').textContent = f(Q); $('Ttf_df').textContent = df; $('Ttf_p').textContent = p < .001 ? '< .001' : f3(p);
  L.plot('Ttf_gr', () => ({ x: [-3.5, 3.5], y: [0, 1], xl: 'θ (grupos)', yl: 'proporción de aciertos', series: [{ pts: TH.filter(t => Math.abs(t) <= 3.5).map(t => [t, M.P3(t, best.aa, best.bb, 0, 1)]), col: C.sky, w: 2.6, lab: 'esperada (ML2P)', li: 300 }], dots: gs.map(g => ({ x: g.t, y: g.o, r: 6, col: C.pink })), legend: [['observada', C.pink], ['esperada', C.sky]] }));
  $('Ttf_s').innerHTML = `<b class="t">${p < .05 ? 'Desajuste:' : 'Ajuste aceptable:'}</b> Q1 = ${f(Q)} con ${df} gl (p ${p < .001 ? '< .001' : '= ' + f3(p)}). ${p < .05 ? 'Las proporciones observadas se alejan de la curva más de lo esperable por azar.' : 'El modelo reproduce la proporción de aciertos observada en cada grupo.'} Recuerda: p dice si se mantiene o se rechaza la hipótesis de ajuste, no cuánto desajusta. Y con B = 10 réplicas el p mínimo posible es 1/11 = .091.`;
}
['Ttf_n', 'Ttf_g'].forEach(id => { $(id).addEventListener('input', () => L.show(id)); $(id).addEventListener('change', fit); }); L.onSeg('Ttf_m', fit); $('Ttf_go').onclick = () => { fseed++; fit(); }; fit();
function padj() { const ps = $('Ttb_ps').value.split(/[,;\s]+/).map(Number).filter(x => Number.isFinite(x)), al = L.v('Ttb_al'), n = ps.length; if (!n) return;
  const ord = ps.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]); const bh = Array(n); let mn = 1; for (let r = n; r >= 1; r--) { const [p, i] = ord[r - 1]; mn = Math.min(mn, p * n / r); bh[i] = Math.min(1, mn); }
  $('Ttb_t').innerHTML = L.table(['Ítem', 'p', 'Rango', 'Sin corregir', 'Bonferroni', 'BH'], ord.map(([p, i], r) => ({ cells: [i + 1, f3(p), r + 1, p < al ? 'rechaza' : '—', Math.min(1, p * n) < al ? `rechaza (${f3(Math.min(1, p * n))})` : f3(Math.min(1, p * n)), bh[i] < al ? `rechaza (${f3(bh[i])})` : f3(bh[i])], cls: p < al ? 'hi' : '' })), 'n'); }
L.bind(['Ttb_ps', 'Ttb_al'], padj); padj();

/* ---------- comparar modelos ---------- */
const MOD = [['ML1P', -7892.64, 15], ['ML2P', -7856.37, 28], ['ML3P', -7853.50, 42]];
$('tri_cmp').innerHTML = `<h3>Ajuste relativo: AIC, BIC y razón de verosimilitudes (diap. 67–72)</h3>
<p>Los modelos más complejos siempre ajustan mejor, así que −2LL no sirve por sí solo. AIC penaliza el número de parámetros; BIC también el tamaño muestral, y lleva a modelos más simples. Si los modelos están anidados, la razón de verosimilitudes contrasta si el complejo mejora de verdad. Valores de la guía (14 ítems, N = 1000); edítalos con tu salida.</p>
<div class="scroll"><table class="n" id="cm_t"><thead><tr><th>Modelo</th><th>log L</th><th>k</th><th>−2LL</th><th>AIC</th><th>BIC</th></tr></thead><tbody>${MOD.map((r, i) => `<tr><td>${r[0]}</td><td><input type="number" id="cm_l${i}" value="${r[1]}" step="0.01" aria-label="log L ${r[0]}" style="width:110px"></td><td><input type="number" id="cm_k${i}" value="${r[2]}" aria-label="k ${r[0]}"></td><td id="cm_d${i}"></td><td id="cm_a${i}"></td><td id="cm_b${i}"></td></tr>`).join('')}<tr><td>N</td><td><input type="number" id="cm_n" value="1000" aria-label="N"></td><td></td><td></td><td></td><td></td></tr></tbody></table></div>
<div class="read" id="cm_r"></div><div class="f" data-tex="AIC=2k-2LL\\qquad BIC=\\ln(n)\\,k-2LL\\qquad LR=-2LL_{\\text{reducido}}-(-2LL_{\\text{general}})\\sim\\chi^2_{\\Delta k}"></div>
<div class="say" id="cm_s"></div>
<div class="comp"><b class="t">Ojo con la diapositiva 71:</b> pone χ²(4) en la comparación ML2P–ML3P, pero la diferencia de parámetros es 42 − 28 = 14 gl (p = .973). Y recuerda el orden del profesor: primero que el modelo se pueda estimar (errores típicos razonables, convergencia), luego el ajuste absoluto y después el relativo. Aunque el ML3P mejorase, si sus estimaciones son inestables (p. ej., a = 16.38 con SE = 60.2) se retiene el ML2P. En las tablas, incluye siempre gl y p.</div>`;
function cmp() { const N = L.v('cm_n'), R = MOD.map((r, i) => { const ll = L.v('cm_l' + i), k = L.v('cm_k' + i); return { n: r[0], ll, k, d: -2 * ll, aic: -2 * ll + 2 * k, bic: -2 * ll + k * Math.log(N) }; });
  const ma = Math.min(...R.map(r => r.aic)), mb = Math.min(...R.map(r => r.bic));
  R.forEach((r, i) => { $('cm_d' + i).textContent = f(r.d); $('cm_a' + i).innerHTML = r.aic === ma ? `<b class="p">${f(r.aic)}</b>` : f(r.aic); $('cm_b' + i).innerHTML = r.bic === mb ? `<b class="p">${f(r.bic)}</b>` : f(r.bic); });
  const lr = [[0, 1], [1, 2]].map(([s, c]) => { const x = R[s].d - R[c].d, df = R[c].k - R[s].k; return { s: R[s].n, c: R[c].n, x, df, p: M.pchi(x, df) }; });
  $('cm_r').innerHTML = lr.map(l => `<div><small>${l.s} frente a ${l.c}</small><b>χ²(${l.df}) = ${f(l.x)}</b><small>p ${l.p < .001 ? '< .001' : '= ' + f3(l.p)}</small></div>`).join('');
  const best = lr[0].p < .05 ? (lr[1].p < .05 ? 'ML3P' : 'ML2P') : 'ML1P';
  $('cm_s').innerHTML = `<b class="t">Decisión:</b> ${lr[0].p < .05 ? `no puedo afirmar que el ${lr[0].s} y el ${lr[0].c} ajusten igual de bien (p ${lr[0].p < .001 ? '< .001' : '= ' + f3(lr[0].p)}): opto por el ${lr[0].c}, más complejo y con mejor ajuste.` : `el ${lr[0].c} no mejora al ${lr[0].s}.`} ${lr[1].p < .05 ? 'El ML3P también mejora: comprueba la estabilidad de sus estimaciones antes de quedártelo.' : `${lr[1].s} y ${lr[1].c} ajustan igual de bien (p = ${f3(lr[1].p)}): opto por el ${lr[1].s}, más parsimonioso.`} Por razón de verosimilitudes: <b>${best}</b>. AIC menor: ${R.find(r => r.aic === ma).n}; BIC menor: ${R.find(r => r.bic === mb).n}.`; }
L.qsa('#cm_t input').forEach(e => e.addEventListener('input', cmp)); cmp();

/* ---------- información ---------- */
const inc = IT.map(() => true);
$('tri_info').innerHTML = `<h3>Información del test y error típico (diap. 73–81)</h3>
<p>La información del test es la suma de la de sus ítems y el error típico es SE(θ) = 1/√I(θ): una ventaja clara de la TRI es que la precisión va asociada a cada nivel de θ. Los 14 ítems del ML2P de la guía; quita ítems para ver cómo cambia.</p>
<div class="grid"><div class="ctl">${L.sl('Ttn_t', 'θ', -4, 4, 0.05, -0.45)}<p style="margin-top:10px">Ítems incluidos</p><div class="btns" id="Ttn_b">${IT.map((n, i) => `<button type="button" id="Ttn_i${i}" aria-pressed="true" title="a = ${A2[i]}, b = ${B2[i]}">${n}</button>`).join('')}</div>
<div class="btns"><button type="button" id="Ttn_all">Todos</button><button type="button" id="Ttn_h">Solo b &gt; 0</button><button type="button" id="Ttn_e">Solo b &lt; 0</button></div></div><div>
<div class="two">${L.svg('Ttn_g', 290, 'Información del test')}${L.svg('Ttn_s', 290, 'Error típico')}</div>
<div class="read">${L.readout([['I(θ)', '', 'Ttn_ri'], ['SE(θ)', '', 'Ttn_rs'], ['1 − SE²', '', 'Ttn_rr'], ['Máximo', '', 'Ttn_rm']])}</div>
<div class="say" id="Ttn_say"></div>
<div class="f" data-tex="I_j(\\theta)=D^2a_j^2P_j(\\theta)Q_j(\\theta)\\qquad I(\\theta)=\\sum_j I_j(\\theta)\\qquad SE(\\theta)=\\frac{1}{\\sqrt{I(\\theta)}}"></div></div></div>`;
function info() {
  L.show('Ttn_t'); const t = L.v('Ttn_t'), Ii = (x, i) => M.I3(x, A2[i], B2[i], 0, 1), T = TH.map(x => [x, IT.reduce((s, n, i) => s + (inc[i] ? Ii(x, i) : 0), 0)]);
  const It = IT.reduce((s, n, i) => s + (inc[i] ? Ii(t, i) : 0), 0), se = 1 / Math.sqrt(It); let mx = T[0]; T.forEach(q => { if (q[1] > mx[1]) mx = q; });
  $('Ttn_ri').textContent = f(It); $('Ttn_rs').textContent = f(se); $('Ttn_rr').textContent = It > 0 ? f(1 - 1 / It) : '—'; $('Ttn_rm').textContent = `${f(mx[1])} en θ = ${f(mx[0])}`;
  L.plot('Ttn_g', () => ({ x: [-4, 4], y: [0, Math.max(3.6, mx[1] * 1.1)], xl: 'θ', yl: 'información', series: [...IT.map((n, i) => inc[i] ? { pts: TH.map(x => [x, Ii(x, i)]), col: L.PAL[i], w: 1.1, op: .75 } : null).filter(Boolean), { pts: T, col: C.sky, w: 3.2 }], areas: [{ pts: T, col: C.sky, op: .12 }], vl: [{ x: t, col: C.pink }] }));
  L.plot('Ttn_s', () => ({ x: [-4, 4], y: [0, 2], xl: 'θ', yl: 'SE(θ)', series: [{ pts: T.map(q => [q[0], 1 / Math.sqrt(q[1])]), col: C.pink, w: 3 }], hl: [{ y: .5, col: C.yel, lab: '.50' }, { y: .3, col: C.mint, lab: '.30' }], vl: [{ x: t, col: C.sky }], dots: [{ x: t, y: Math.min(se, 2), col: C.sky, lab: 'SE = ' + f(se) }] }));
  const n = inc.filter(Boolean).length;
  $('Ttn_say').innerHTML = n ? `<b class="t">Interpretación:</b> con ${n} ítems el test es más preciso en θ ≈ ${f(mx[0])} (I = ${f(mx[1])}, SE = ${f(1 / Math.sqrt(mx[1]))}). En θ = ${f(t)}, SE = ${f(se)}${se > .5 ? ': precisión limitada para decisiones individuales' : ''}. ${mx[0] < 0 ? 'La información está en θ negativos: faltan ítems difíciles para diferenciar a los mejores.' : 'La información está en θ altos.'} La θ de cada persona se debe interpretar con su error típico.` : 'Sin ítems no hay información.';
}
IT.forEach((n, i) => $('Ttn_i' + i).onclick = () => { inc[i] = !inc[i]; $('Ttn_i' + i).setAttribute('aria-pressed', inc[i]); info(); });
const setInc = fn => { IT.forEach((n, i) => { inc[i] = fn(i); $('Ttn_i' + i).setAttribute('aria-pressed', inc[i]); }); info(); };
$('Ttn_all').onclick = () => setInc(() => true); $('Ttn_h').onclick = () => setInc(i => B2[i] > 0); $('Ttn_e').onclick = () => setInc(i => B2[i] < 0); L.bind(['Ttn_t'], info); info();

/* ---------- MRG ---------- */
const GP = { s96: ['Diap. 96–97: a = 1, b = (−3, −2.5, −1.5, 0)', [-3, -2.5, -1.5, 0, 1], 1.7], i1: ['Diap. 98: I1 (a = 0.5)', [-1, 0, 1.5, 0.5], 1.7], i2: ['Diap. 98: I2 (a = 2)', [-0.5, 0.5, 2, 2], 1.7] };
const GG = [[.564, 2.078, 2.875, 3.649, 1.503], [.048, 2.224, 2.967, 3.826, 1.817], [-.680, 2.784, 4.035, 4.920, 1.113], [.223, 2.556, 3.996, 4.923, 1.220], [.274, 2.316, 3.586, 1.337], [.292, 2.070, 3.186, 4.022, 1.165], [.381, 2.011, 2.387, 2.889, 1.975], [-.032, 1.895, 2.694, 3.369, 1.781], [.019, 1.691, 2.626, 3.223, 1.764], [-.526, 2.265, 4.285, 5.832, .852], [-.063, 1.677, 1.884, 2.111, 3.675], [-.667, 2.047, 3.840, 5.007, 1.022]];
GG.forEach((g, i) => GP['g' + i] = [`Guía, actitud hacia la historia · item${i + 1} (a = ${g[g.length - 1]})`, g, 1]);
$('tri_mrg').innerHTML = `<h3>Modelo de respuesta graduada de Samejima (diap. 86–110)</h3>
<p>Para ítems de categorías ordenadas (tipo Likert). Las curvas operantes (CCO) son P*(X ≥ k), un ML2P por umbral; las curvas de respuesta (CCR) dan la probabilidad de cada categoría, restando CCO consecutivas. Se estima una a y K − 1 umbrales b.</p>
<div class="grid"><div class="ctl"><label for="Ttg_s">Ítem</label><select id="Ttg_s">${Object.entries(GP).map(([k, g]) => `<option value="${k}" ${k === 'g10' ? 'selected' : ''}>${g[0]}</option>`).join('')}</select>
${L.sl('Ttg_a', 'a', 0.2, 4, 0.01, 3.675)}${L.sl('Ttg_sh', 'Desplazar umbrales', -3, 3, 0.05, 0)}${L.sl('Ttg_sp', 'Separar umbrales (×)', 0.2, 2, 0.05, 1)}
${L.seg('Ttg_v', [['cco', 'CCO'], ['ccr', 'CCR']], 'ccr')}${L.seg('Ttg_D', [['1', 'D = 1'], ['1.7', 'D = 1.7']], '1')}
${L.sl('Ttg_t', 'θ para leer las probabilidades', -4, 4, 0.05, 0)}</div><div>
<div class="f" id="Ttg_f"></div><div class="two">${L.svg('Ttg_g', 290, 'Curvas del MRG')}${L.svg('Ttg_i', 290, 'Información del ítem')}</div>
<div class="scroll" id="Ttg_tb"></div><ul class="if" id="Ttg_li"></ul></div></div>`;
function grm() {
  L.show('Ttg_a', 'Ttg_sh', 'Ttg_sp', 'Ttg_t'); const g = GP[$('Ttg_s').value][1], a = L.v('Ttg_a'), sh = L.v('Ttg_sh'), sp = L.v('Ttg_sp'), D = +L.segVal('Ttg_D'), cum = L.segVal('Ttg_v') === 'cco', t0 = L.v('Ttg_t');
  const b0 = g.slice(0, -1), mid = M.mean(b0), b = b0.map(x => mid + (x - mid) * sp + sh), K = b.length + 1;
  const Ps = t => [1, ...b.map(bk => M.P3(t, a, bk, 0, D)), 0], cat = t => { const p = Ps(t); return p.slice(0, -1).map((v, k) => v - p[k + 1]); };
  const ser = cum ? b.map((bk, k) => ({ pts: TH.map(t => [t, Ps(t)[k + 1]]), col: L.PAL[k + 1], w: 2.6, lab: `P*≥${k + 2}`, li: Math.max(0, Math.min(TH.length - 1, Math.round((bk + 4) / .02) + 35)) })) : [...Array(K)].map((_, k) => ({ pts: TH.map(t => [t, cat(t)[k]]), col: L.PAL[k], w: 2.6 }));
  const dots = cum ? [] : [...Array(K)].map((_, k) => { let bv = 0, bt = 0; TH.forEach(t => { const c = cat(t)[k]; if (c > bv) { bv = c; bt = t; } }); return { x: bt, y: bv, col: L.PAL[k], lab: String(k + 1), dx: 0, dy: -9, ta: 'middle', r: 3 }; });
  L.plot('Ttg_g', () => ({ x: [-4, 4], y: [0, 1], xl: 'θ', yl: cum ? 'P*(X ≥ k)' : 'P(X = k)', title: cum ? 'CCO' : 'CCR', series: ser, vl: [...b.map((bk, k) => ({ x: bk, col: L.PAL[k + 1], dash: '2 4', w: 1 })), { x: t0, col: '#fff', w: 1.5, dash: '0' }], hl: cum ? [{ y: .5 }] : [], dots }));
  const info = t => { const p = Ps(t), dP = p.map(v => D * a * v * (1 - v)); let I = 0; for (let k = 0; k < K; k++) { const pk = p[k] - p[k + 1], dk = dP[k] - dP[k + 1]; I += dk * dk / Math.max(pk, 1e-12); } return I; };
  const ip = TH.map(t => [t, info(t)]);
  L.plot('Ttg_i', () => ({ x: [-4, 4], y: [0, Math.max(1, ...ip.map(q => q[1])) * 1.1], xl: 'θ', yl: 'I(θ)', series: [{ pts: ip, col: C.pink, w: 3 }], areas: [{ pts: ip, col: C.pink, op: .18 }], vl: [{ x: t0, col: '#fff', dash: '0' }] }));
  L.tex($('Ttg_f'), `P^*_k(\\theta)=\\frac{1}{1+e^{-${D === 1 ? '' : '1.7\\cdot'}${f(a)}(\\theta-b_k)}}\\quad b=(${b.map(x => f(x)).join(',\\,')})\\quad P(X=k)=P^*_k-P^*_{k+1}`);
  const ps = Ps(t0), cs = cat(t0);
  $('Ttg_tb').innerHTML = L.table(['En θ = ' + f(t0), ...[...Array(K)].map((_, k) => 'k = ' + (k + 1))], [['P*(X ≥ k)', ...ps.slice(0, K).map(v => f3(v))], ['P(X = k)', ...cs.map(v => f3(v))]], 'n');
  const gaps = b.slice(1).map((x, i) => x - b[i]), mg = Math.min(...gaps);
  $('Ttg_li').innerHTML = [`<b class="s">a = ${f(a)}</b>: ${a > 2.5 ? 'muy discriminativo: CCO empinadas y CCR estrechas, poco solapadas.' : a < 1 ? 'poco discriminativo: CCR anchas y muy solapadas.' : 'discriminación media.'}`, `${mg < .4 ? `Umbrales muy juntos (separación mínima ${f(mg)}): la categoría intermedia casi nunca es la más probable y ha sido muy poco elegida (diap. 101).` : 'Cada categoría tiene una zona de θ en la que es la más probable.'}`, `${b[0] > 1 ? 'Umbrales altos: hace falta mucho rasgo para elegir categorías altas (ítem «intenso», difícil de respaldar).' : b[b.length - 1] < -1 ? 'Umbrales bajos: es fácil puntuar alto.' : 'Umbrales en la zona central de θ.'} La información de un ítem politómico suele ser más plana y los SE más bajos que en los dicotómicos (feedback del profesor).`].map(x => `<li>${x}</li>`).join('');
}
$('Ttg_s').onchange = () => { const g = GP[$('Ttg_s').value]; $('Ttg_a').value = g[1][g[1].length - 1]; $('Ttg_sh').value = 0; $('Ttg_sp').value = 1; L.qsa('#Ttg_D button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === g[2])); grm(); };
L.bind(['Ttg_a', 'Ttg_sh', 'Ttg_sp', 'Ttg_t'], grm); L.onSeg('Ttg_v', grm); L.onSeg('Ttg_D', grm); grm();

/* ---------- DIF ---------- */
$('tri_dif').innerHTML = `<h3>Funcionamiento diferencial del ítem (diap. 19–20 y 111–113)</h3>
<p>Un ítem está sesgado si dos personas con el mismo θ, de grupos distintos, tienen distinta probabilidad de acertar. Ejemplo de la diapositiva: «FRESA : ROJO» con la opción «limón : amarillo» depende de experiencias culturales. Se compara la CCI del grupo de referencia con la del focal.</p>
<div class="grid"><div class="ctl">${L.sl('Ttdf_b', 'Diferencia en b (focal − referencia)', -1.5, 1.5, 0.05, 0.6)}${L.sl('Ttdf_a', 'a del grupo focal (referencia a = 1.2)', 0.3, 2.5, 0.05, 1.2)}</div><div>
${L.svg('Ttdf_g', 290, 'CCI de dos grupos')}<div class="read">${L.readout([['Área entre curvas (con signo)', '', 'Ttdf_s'], ['Área sin signo', '', 'Ttdf_u'], ['Tipo de DIF', '', 'Ttdf_t']])}</div>
<div class="say" id="Ttdf_say"></div></div></div>`;
function dif() { L.show('Ttdf_b', 'Ttdf_a'); const db = L.v('Ttdf_b'), af = L.v('Ttdf_a'), Pr = t => M.P3(t, 1.2, 0, 0, 1.7), Pf = t => M.P3(t, af, db, 0, 1.7);
  let sa = 0, ua = 0; TH.forEach(t => { const d = Pr(t) - Pf(t); sa += d * .02; ua += Math.abs(d) * .02; });
  const type = Math.abs(af - 1.2) < .06 ? (Math.abs(db) < .05 ? 'sin DIF' : 'uniforme') : 'no uniforme';
  $('Ttdf_s').textContent = f3(sa); $('Ttdf_u').textContent = f3(ua); $('Ttdf_t').textContent = type;
  L.plot('Ttdf_g', () => ({ x: [-4, 4], y: [0, 1], xl: 'θ', yl: 'P(θ)', series: [{ pts: TH.map(t => [t, Pr(t)]), col: C.sky, w: 3, lab: 'referencia', li: 260 }, { pts: TH.map(t => [t, Pf(t)]), col: C.pink, w: 3, lab: 'focal', li: 300 }], areas: [{ pts: TH.map(t => [t, Math.max(Pr(t), Pf(t))]), col: C.yel, op: .12 }] }));
  $('Ttdf_say').innerHTML = `<b class="t">${type === 'sin DIF' ? 'Sin DIF' : 'DIF ' + type}:</b> ${type === 'uniforme' ? `para cualquier θ el grupo ${db > 0 ? 'focal' : 'de referencia'} tiene menos probabilidad de acertar: las curvas son paralelas y no se cruzan.` : type === 'no uniforme' ? 'las curvas se cruzan: la ventaja de un grupo cambia de signo según θ (en regresión logística, la interacción θ × grupo, β₃).' : 'las dos curvas coinciden.'} Métodos: áreas, probabilidades, comparación de parámetros (paquete <code>difR</code>), Mantel-Haenszel y regresión logística.`; }
L.bind(['Ttdf_b', 'Ttdf_a'], dif); dif();

/* ---------- invarianza ---------- */
$('tri_inv').innerHTML = `<h3>Invarianza: la gran ventaja de la TRI (diap. 3 y 5)</h3>
<p>Se aplica el mismo test a dos muestras de distinto nivel. En TCT, la dificultad p cambia con la muestra; en TRI, si el modelo ajusta, el parámetro b es el mismo.</p>
<div class="grid"><div class="ctl">${L.sl('Ttiv_m', 'Media de θ de la muestra 2 (la 1 tiene media 0)', -2, 2, 0.1, 1.2)}<p class="note" style="margin-top:8px">Cálculo teórico con los 14 ítems del ML2P de la guía.</p></div><div>
${L.svg('Ttiv_g', 300, 'p de cada ítem en las dos muestras frente a b')}<div class="say" id="Ttiv_s"></div></div></div>`;
function inv() { L.show('Ttiv_m'); const m = L.v('Ttiv_m'), q = M.seq(-5, 5, .05);
  const pOf = (j, mu) => M.sum(q.map(t => M.P3(t, A2[j], B2[j], 0, 1) * M.dnorm(t, mu) * .05));
  const p1 = IT.map((_, j) => pOf(j, 0)), p2 = IT.map((_, j) => pOf(j, m));
  L.plot('Ttiv_g', () => ({ x: [-3.6, 1.4], y: [0, 1], xl: 'b (igual en las dos muestras)', yl: 'p (TCT)', dots: [...IT.map((n, j) => ({ x: B2[j], y: p1[j], r: 5, col: C.sky })), ...IT.map((n, j) => ({ x: B2[j], y: p2[j], r: 5, col: C.pink }))], segs: IT.map((n, j) => [B2[j], p1[j], B2[j], p2[j], C.gray, 1]), legend: [['muestra 1 (media 0)', C.sky], ['muestra 2', C.pink]] }));
  $('Ttiv_s').innerHTML = `<b class="t">Lectura:</b> en la muestra 2 la p de cada ítem ${m > 0 ? 'sube' : 'baja'} (en promedio ${f(M.mean(p2) - M.mean(p1))}), aunque los ítems son los mismos. Por eso en TCT las propiedades de los ítems dependen de la muestra y las de las personas dependen de los ítems. Los b no cambian: se puede comparar a personas que han hecho ítems distintos, como en un TAI.`; }
L.bind(['Ttiv_m'], inv); inv();

/* ---------- TAI ---------- */
$('tri_cat').innerHTML = `<h3>Test adaptativo informatizado (diap. 118–129)</h3>
<p>Un TAI necesita un banco de ítems calibrado con TRI y un algoritmo que decide cómo empezar, qué ítem dar en cada paso (aquí, el de máxima información en la θ estimada), cómo estimar θ y cuándo parar. Compara con una aplicación aleatoria, como en la diapositiva 126.</p>
<div class="grid"><div class="ctl">${L.sl('Ttk_t', 'θ verdadera de la persona', -3, 3, 0.1, 1.2)}${L.sl('Ttk_n', 'Ítems a aplicar', 5, 40, 1, 20, 0)}${L.sl('Ttk_se', 'Parar si SE &lt;', 0.15, 0.6, 0.01, 0.3)}
<div class="btns"><button type="button" class="pri" id="Ttk_go">Aplicar el test</button></div>
<p class="note">Banco simulado de 150 ítems ML2P (a entre 0.6 y 2.2, b entre −3 y 3). Estimación EAP con prior N(0, 1).</p></div><div>
${L.svg('Ttk_g', 300, 'Evolución de la θ estimada')}
<div class="read" id="Ttk_r"></div><div class="scroll" id="Ttk_tb"></div><div class="say" id="Ttk_s"></div></div></div>`;
const BR = M.rng(2024), BANK = [...Array(150)].map(() => ({ a: 0.6 + 1.6 * BR.u(), b: -3 + 6 * BR.u() }));
const grid = M.seq(-4, 4, .05);
function eap(resp) { const w = grid.map(t => M.dnorm(t) * resp.reduce((s, r) => s * (r.u ? M.P3(t, r.a, r.b, 0, 1.7) : 1 - M.P3(t, r.a, r.b, 0, 1.7)), 1)); const sw = M.sum(w), m = M.sum(grid.map((t, i) => t * w[i])) / sw, v = M.sum(grid.map((t, i) => (t - m) ** 2 * w[i])) / sw; return [m, Math.sqrt(v)]; }
function cat() {
  L.show('Ttk_t', 'Ttk_n', 'Ttk_se'); const T = L.v('Ttk_t'), n = L.v('Ttk_n'), stop = L.v('Ttk_se'), R = M.rng(Math.floor(Math.random() * 1e9));
  const run = adapt => { const used = new Set(), resp = [], hist = [[0, 0, 1]]; let th = 0, se = 1;
    for (let s = 0; s < n; s++) { let j; if (adapt) { let bi = -1, bv = -1; BANK.forEach((q, i) => { if (used.has(i)) return; const v = M.I3(th, q.a, q.b, 0, 1.7); if (v > bv) { bv = v; bi = i; } }); j = bi; } else { do { j = Math.floor(R.u() * BANK.length); } while (used.has(j)); }
      used.add(j); const q = BANK[j], u = R.u() < M.P3(T, q.a, q.b, 0, 1.7) ? 1 : 0; resp.push({ a: q.a, b: q.b, u, j }); [th, se] = eap(resp); hist.push([s + 1, th, se]); if (adapt && se < stop) break; }
    return { resp, hist, th, se }; };
  const A = run(true), Rn = run(false);
  L.plot('Ttk_g', () => ({ x: [0, n], y: [-4, 4], xl: 'ítems aplicados', yl: 'θ estimada', hl: [{ y: T, col: C.yel, lab: 'θ verdadera', dash: '0', w: 2 }], areas: [], series: [{ pts: A.hist.map(h => [h[0], h[1] + 1.645 * h[2]]), col: C.sky, w: 1, dash: '3 3', op: .7 }, { pts: A.hist.map(h => [h[0], h[1] - 1.645 * h[2]]), col: C.sky, w: 1, dash: '3 3', op: .7 }, { pts: A.hist.map(h => [h[0], h[1]]), col: C.sky, w: 3, lab: 'adaptativo' }, { pts: Rn.hist.map(h => [h[0], h[1]]), col: C.pink, w: 2, lab: 'aleatorio' }], dots: A.resp.map((r, i) => ({ x: i + 1, y: A.hist[i + 1][1], r: 4, col: r.u ? C.mint : C.red })) }));
  $('Ttk_r').innerHTML = L.readout([['TAI: θ final (SE)', `${f(A.th)} (${f(A.se)})`], ['TAI: ítems usados', A.resp.length], ['Aleatorio: θ final (SE)', `${f(Rn.th)} (${f(Rn.se)})`], ['Aleatorio: ítems', Rn.resp.length]]);
  $('Ttk_tb').innerHTML = L.table(['Nº ítem', 'Acierto/Error', 'a', 'b', 'θ', 'SE'], A.resp.slice(0, 12).map((r, i) => [i + 1, r.u ? '1' : '0', f(r.a), f(r.b), f(A.hist[i + 1][1]), f(A.hist[i + 1][2])]), 'n');
  $('Ttk_s').innerHTML = `<b class="t">Resultado:</b> el TAI llega a SE = ${f(A.se)} con ${A.resp.length} ítems; la aplicación aleatoria, con ${Rn.resp.length} ítems, se queda en SE = ${f(Rn.se)}. Tras un acierto, el TAI da un ítem más difícil; tras un fallo, uno más fácil. Ventajas (diap. 123): más seguridad del test, menos tiempo y más precisión con los mismos ítems. Puntos verdes: aciertos; rojos: fallos.`;
}
['Ttk_t', 'Ttk_n', 'Ttk_se'].forEach(id => { $(id).addEventListener('input', () => L.show(id)); $(id).addEventListener('change', cat); }); $('Ttk_go').onclick = cat; cat();

/* ---------- puntos de corte ---------- */
$('tri_corte').innerHTML = `<h3>Decidir con un punto de corte: lenguaje de TDS y ROC</h3>
<p>La θ de cada persona se interpreta con su error típico. Si la persona está cerca del corte y el SE es grande, la clasificación es dudosa. En TRI también se pueden fijar los cortes a partir de las CCI (García et al., 2013, con eCat-Listening y los niveles del MCER; diap. 114–117).</p>
<div class="grid"><div class="ctl">${L.sl('Ttco_t', 'θ estimada', -3, 3, 0.05, 0.3)}${L.sl('Ttco_s', 'SE', 0.1, 1.2, 0.01, 0.5)}${L.sl('Ttco_c', 'Corte «apto»', -2, 2.5, 0.05, 0)}</div><div>
${L.svg('Ttco_g', 260, 'Incertidumbre alrededor de la estimación')}<div class="read">${L.readout([['Decisión', '', 'Ttco_d'], ['P(error de clasificación)', '', 'Ttco_e'], ['Intervalo 95 %', '', 'Ttco_i']])}</div>
<div class="tdsbox" id="Ttco_say"></div><p class="note">Aproximación normal del error; ejemplo ilustrativo.</p></div></div>`;
function corte() { L.show('Ttco_t', 'Ttco_s', 'Ttco_c'); const t = L.v('Ttco_t'), s = L.v('Ttco_s'), c = L.v('Ttco_c'), ap = t >= c, pe = ap ? M.pnorm((c - t) / s) : 1 - M.pnorm((c - t) / s);
  $('Ttco_d').textContent = ap ? 'Apto' : 'No apto'; $('Ttco_e').textContent = f3(pe); $('Ttco_i').textContent = `[${f(t - 1.96 * s)}; ${f(t + 1.96 * s)}]`;
  const g = TH.map(x => [x, M.dnorm(x, t, s)]), w = g.filter(q => ap ? q[0] < c : q[0] >= c);
  L.plot('Ttco_g', () => ({ x: [-4, 4], y: [0, Math.max(...g.map(q => q[1])) * 1.15], xl: 'θ verdadera posible', series: [{ pts: g, col: C.sky, w: 3 }], areas: w.length > 1 ? [{ pts: w, col: C.pink, op: .45 }] : [], vl: [{ x: c, col: C.yel, lab: 'corte', dash: '6 3', w: 2 }, { x: t, col: C.sky, lab: 'estimada', dy: 16 }] }));
  $('Ttco_say').innerHTML = `<b class="t">En lenguaje TDS:</b> ${ap ? `decir «apto» tiene un ${Math.round(pe * 100)} % de riesgo de <b>falsa alarma</b>.` : `decir «no apto» tiene un ${Math.round(pe * 100)} % de riesgo de <b>omisión</b>.`} ${t - 1.96 * s < c && c < t + 1.96 * s ? 'El intervalo incluye el corte: hacen falta más ítems con información cerca del corte, igual que en ROC se elige el corte según los costes de cada error.' : 'El intervalo queda lejos del corte: decisión segura.'}`; }
L.bind(['Ttco_t', 'Ttco_s', 'Ttco_c'], corte); corte();

/* puente TCT-TRI usado en integrar */
L.triData = { IT, A2, B2, PT, RP };
});
