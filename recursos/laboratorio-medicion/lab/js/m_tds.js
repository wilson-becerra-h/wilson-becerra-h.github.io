/* Módulo TDS */
LAB.reg('tds', function () {
const L = LAB, M = L.M, $ = L.$, f = L.f, f3 = L.f3, C = L.C;
const Z = M.seq(-4, 6, 0.02);
const crit = b => b < 0.95 ? 'liberal' : b > 1.05 ? 'conservador' : 'neutro';

/* ---------- 1. Simulador d' y Xc ---------- */
$('tds_sim').innerHTML = `<h3>Simulador: mueve d′ y el criterio X<sub>c</sub></h3>
<p>El ruido es N(0, 1) y la señal N(d′, 1), como en el script. La persona dice «SÍ» si la evidencia supera X<sub>c</sub>. Las áreas a la derecha del criterio son los «SÍ»: aciertos bajo la curva roja y falsas alarmas bajo la azul.</p>
<div class="grid"><div class="ctl">
${L.sl('Sts_d', 'd′ · sensibilidad', 0, 4, 0.01, 1)}
${L.sl('Sts_x', 'X<sub>c</sub> · criterio', -3, 5, 0.01, 2)}
<p style="margin:12px 0 4px">Áreas que se ven</p>
${L.seg('Sts_area', [['si', 'A y FA (SÍ)'], ['no', 'E y RC (NO)'], ['todo', 'Las cuatro']], 'si')}
<p style="margin:12px 0 4px">Ejemplos</p>
<div class="btns"><button type="button" id="Sts_p1">Clase: d′ = 1, X<sub>c</sub> = 2</button><button type="button" id="Sts_p2">Liberal</button><button type="button" id="Sts_p3">d′ = 0</button><button type="button" id="Sts_p4">Observador ideal</button></div>
</div><div>
<div class="f" id="Sts_f"></div>
${L.svg('Sts_g', 320, 'Distribuciones de ruido y señal con el criterio')}
<div class="read">${L.readout([['P(A) acierto', '', 'Sts_a'], ['P(E) error', '', 'Sts_e'], ['P(FA) falsa alarma', '', 'Sts_fa'], ['P(RC) rechazo correcto', '', 'Sts_rc'], ['β', '', 'Sts_b'], ['C', '', 'Sts_c']])}</div>
<ul class="if" id="Sts_i"></ul>
<pre class="codigo"><code id="Sts_r"></code></pre>
</div></div>`;
function sim() {
  const d = L.v('Sts_d'), x = L.v('Sts_x'); L.show('Sts_d', 'Sts_x');
  const pa = 1 - M.pnorm(x, d), pfa = 1 - M.pnorm(x), fs = M.dnorm(x, d), fr = M.dnorm(x), b = fs / fr, c = x - d / 2;
  $('Sts_a').textContent = f3(pa); $('Sts_e').textContent = f3(1 - pa); $('Sts_fa').textContent = f3(pfa); $('Sts_rc').textContent = f3(1 - pfa);
  $('Sts_b').textContent = f3(b); $('Sts_c').textContent = f3(c);
  L.tex($('Sts_f'), `\\beta=\\frac{f(X_c\\mid s)}{f(X_c\\mid r)}=\\frac{${f3(fs)}}{${f3(fr)}}=\\mathbf{${f3(b)}}\\qquad C=X_c-\\frac{d'}{2}=${f(x)}-${f(d / 2)}=\\mathbf{${f3(c)}}\\qquad \\beta=e^{d'C}=e^{${f3(d * c)}}`);
  const ar = L.segVal('Sts_area'), areas = [];
  const R = Z.filter(z => z >= x), Lf = Z.filter(z => z <= x);
  if (ar !== 'no') { areas.push({ pts: R.map(z => [z, M.dnorm(z, d)]), col: C.red, op: .35 }, { pts: R.map(z => [z, M.dnorm(z)]), col: C.blue, op: .45 }); }
  if (ar !== 'si') { areas.push({ pts: Lf.map(z => [z, M.dnorm(z, d)]), col: C.red, op: .18 }, { pts: Lf.map(z => [z, M.dnorm(z)]), col: C.blue, op: .22 }); }
  L.plot('Sts_g', () => ({ x: [-4, 6], y: [0, .45], xl: 'Z (evidencia)', yl: 'f densidad', areas,
    series: [{ pts: Z.map(z => [z, M.dnorm(z)]), col: C.blue, w: 2.6, lab: 'ruido', li: 150 }, { pts: Z.map(z => [z, M.dnorm(z, d)]), col: C.red, w: 2.6, lab: 'señal', li: Math.min(Z.length - 1, Math.round((d + 4) / 0.02) + 40) }],
    vl: [{ x, col: '#fff', w: 2.5, dash: '0', lab: 'Xc = ' + f(x) }, { x: d / 2, col: C.green, dash: '6 4', w: 2, lab: 'ideal', dy: 16 }],
    dots: [{ x, y: fs, col: C.red, r: 4 }, { x, y: fr, col: C.blue, r: 4 }], legend: [['ruido f(x|r)', C.blue], ['señal f(x|s)', C.red]] }));
  const I = [];
  I.push(`<b class="s">d′ = ${f(d)}</b>: ${d < 0.2 ? 'las dos curvas casi coinciden, la persona no distingue la señal del ruido.' : d < 1 ? 'discrimina poco: mucho solapamiento.' : d < 2 ? 'discriminación moderada.' : 'discrimina muy bien: poco solapamiento.'} Mover X<sub>c</sub> no cambia d′.`);
  I.push(`<b class="k">β = ${f3(b)}</b> (C = ${f3(c)}): criterio <b>${crit(b)}</b>. ${b > 1.05 ? `Solo dice «SÍ» cuando la señal es ${f(b, 1)} veces más probable que el ruido en ese punto: pocas falsas alarmas, pero más omisiones.` : b < 0.95 ? 'Dice «SÍ» con poca evidencia: muchos aciertos, pero también muchas falsas alarmas.' : 'Está en el punto medio entre las dos medias, donde las curvas se cruzan.'}`);
  I.push(`La línea verde es el «observador ideal» (X<sub>c</sub> − C = d′/2), el punto en el que se cruzan las densidades. En el script: <code>abline(v=Xc-C, col="green")</code>.`);
  $('Sts_i').innerHTML = I.map(x => `<li>${x}</li>`).join('');
  $('Sts_r').textContent = `d  <- ${f(d)}; Xc <- ${f(x)}\nPa  <- 1 - pnorm(Xc, mean = d, sd = 1)  # ${f3(pa)}\nPfa <- 1 - pnorm(Xc, mean = 0, sd = 1)  # ${f3(pfa)}\nbeta <- dnorm(Xc, mean = d) / dnorm(Xc, mean = 0)  # ${f3(b)}\nC <- Xc - d/2  # ${f3(c)}`;
}
L.bind(['Sts_d', 'Sts_x'], sim); L.onSeg('Sts_area', sim);
const setS = (d, x) => { $('Sts_d').value = d; $('Sts_x').value = x; sim(); };
$('Sts_p1').onclick = () => setS(1, 2); $('Sts_p2').onclick = () => setS(1.5, 0.2); $('Sts_p3').onclick = () => setS(0, 1); $('Sts_p4').onclick = () => setS(+$('Sts_d').value, +$('Sts_d').value / 2);
sim();

/* ---------- 2. Desde los datos ---------- */
$('tds_datos').innerHTML = `<h3>Desde los datos: de las respuestas a d′ y β</h3>
<p>Ejemplo de la diapositiva 14: reconocimiento de 1000 palabras (señal) y 1000 distractores (ruido). Cambia los recuentos o carga otro caso.</p>
<div class="grid"><div class="ctl">
${L.num('Std_a', 'Aciertos (A)', 159, 1, 0)}${L.num('Std_e', 'Errores u omisiones (E)', 841, 1, 0)}${L.num('Std_fa', 'Falsas alarmas (FA)', 23, 1, 0)}${L.num('Std_rc', 'Rechazos correctos (RC)', 977, 1, 0)}
<div class="btns"><button type="button" id="Std_p1">Diapositiva 14</button><button type="button" id="Std_p2">Tarea voluntaria (900 A, 300 FA)</button><button type="button" id="Std_p3">P(A) = .841, P(FA) = .159</button></div>
</div><div>
${L.svg('Std_g', 300, 'Modelo ajustado a los datos')}
<div class="read">${L.readout([['P(A)', '', 'Std_ra'], ['P(FA)', '', 'Std_rfa'], ['d′', '', 'Std_rd'], ['C', '', 'Std_rc2'], ['β', '', 'Std_rb'], ['X<sub>c</sub> = Z<sub>RC</sub>', '', 'Std_rx']])}</div>
<div class="f" id="Std_f"></div>
<div class="say" id="Std_s"></div>
<p class="note" id="Std_n"></p>
</div></div>`;
let DAT = {};
function datos() {
  const A = L.v('Std_a'), E = L.v('Std_e'), FA = L.v('Std_fa'), RC = L.v('Std_rc');
  let pa = A / (A + E), pfa = FA / (FA + RC); let note = '';
  const adj = (p, n) => p <= 0 ? 1 / (2 * n) : p >= 1 ? 1 - 1 / (2 * n) : p;
  if (pa <= 0 || pa >= 1 || pfa <= 0 || pfa >= 1) { note = 'Una tasa vale 0 o 1 y su Z sería infinita. Se ha aplicado la corrección 1/(2N) (complemento, no está en las diapositivas).'; pa = adj(pa, A + E); pfa = adj(pfa, FA + RC); }
  const za = M.qnorm(pa), zfa = M.qnorm(pfa), ze = M.qnorm(1 - pa), zrc = M.qnorm(1 - pfa), d = za - zfa, c = -0.5 * (za + zfa), b = Math.exp(d * c);
  DAT = { A, E, FA, RC, pa, pfa, za, zfa, ze, zrc, d, c, b };
  $('Std_ra').textContent = f3(pa); $('Std_rfa').textContent = f3(pfa); $('Std_rd').textContent = f3(d); $('Std_rc2').textContent = f3(c); $('Std_rb').textContent = f3(b); $('Std_rx').textContent = f3(zrc);
  L.tex($('Std_f'), `d'=Z_A-Z_{FA}=${f3(za)}-(${f3(zfa)})=\\mathbf{${f3(d)}}\\quad C=-\\tfrac12(Z_A+Z_{FA})=\\mathbf{${f3(c)}}\\quad \\beta=e^{\\frac12(Z_{FA}^2-Z_A^2)}=\\mathbf{${f3(b)}}`);
  $('Std_s').innerHTML = `<b class="t">Interpretación:</b> d′ = ${f(d)} (${d < 1 ? 'discriminación baja' : d < 2 ? 'moderada' : 'alta'}). β = ${f(b)}: criterio <b>${crit(b)}</b>${b > 1.05 ? `, solo dice «SÍ» cuando la señal es ${f(b, 1)} veces más probable que el ruido` : b < .95 ? ', dice «SÍ» con poca evidencia' : ''}. El criterio en la escala del ruido es X<sub>c</sub> = Z<sub>RC</sub> = ${f(zrc)}.`;
  $('Std_n').textContent = note;
  const x = zrc, R = Z.filter(z => z >= x);
  L.plot('Std_g', () => ({ x: [-4, 6], y: [0, .45], xl: 'Z', yl: 'f densidad', areas: [{ pts: R.map(z => [z, M.dnorm(z, d)]), col: C.red, op: .35 }, { pts: R.map(z => [z, M.dnorm(z)]), col: C.blue, op: .45 }],
    series: [{ pts: Z.map(z => [z, M.dnorm(z)]), col: C.blue, w: 2.4 }, { pts: Z.map(z => [z, M.dnorm(z, d)]), col: C.red, w: 2.4 }], vl: [{ x, col: '#fff', w: 2.5, dash: '0', lab: 'Xc' }, { x: x - c, col: C.green, dash: '6 4', w: 2, lab: 'Xc − C', dy: 16 }], legend: [['ruido', C.blue], ['señal', C.red]] }));
  pasos();
}
L.bind(['Std_a', 'Std_e', 'Std_fa', 'Std_rc'], datos);
const setD = (a, e, fa, rc) => { $('Std_a').value = a; $('Std_e').value = e; $('Std_fa').value = fa; $('Std_rc').value = rc; datos(); };
$('Std_p1').onclick = () => setD(159, 841, 23, 977); $('Std_p2').onclick = () => setD(900, 100, 300, 700); $('Std_p3').onclick = () => setD(841, 159, 159, 841);

/* ---------- 3. Los cuatro pasos ---------- */
$('tds_pasos').innerHTML = `<h3>Los pasos de la TDS (diap. 15–20) con tus datos</h3>
<p>Siguen los recuentos del bloque anterior.</p>
${L.seg('Stp_s', [['1', 'Paso 1 · tasas'], ['2', 'Paso 2 · puntuaciones Z'], ['3', 'Paso 3 · d′'], ['4', 'Paso 4 · β y gráfico']], '1')}
<div class="two" style="margin-top:10px"><div id="Stp_t"></div><div>${L.svg('Stp_g', 280, 'Paso de la TDS sobre la normal')}</div></div>`;
L.onSeg('Stp_s', pasos);
function pasos() {
  if (!$('Stp_t') || !DAT.d && DAT.d !== 0) return; const s = L.segVal('Stp_s') || '1', D = DAT;
  const box = $('Stp_t');
  if (s === '1') box.innerHTML = `<p>Se pasan los recuentos a proporciones (tasas).</p>${L.table(['', 'Cálculo', 'Valor'], [['P(A)', `${D.A}/${D.A + D.E}`, f3(D.pa)], ['P(E)', `${D.E}/${D.A + D.E}`, f3(1 - D.pa)], ['P(FA)', `${D.FA}/${D.FA + D.RC}`, f3(D.pfa)], ['P(RC)', `${D.RC}/${D.FA + D.RC}`, f3(1 - D.pfa)]], 'n')}`;
  if (s === '2') box.innerHTML = `<p>Cada tasa se transforma en puntuación Z con <code>qnorm()</code> (área a la izquierda).</p>${L.table(['', 'R', 'Z'], [['Z<sub>A</sub>', `qnorm(${f3(D.pa)})`, f3(D.za)], ['Z<sub>FA</sub>', `qnorm(${f3(D.pfa)})`, f3(D.zfa)], ['Z<sub>E</sub>', `qnorm(${f3(1 - D.pa)})`, f3(D.ze)], ['Z<sub>RC</sub>', `qnorm(${f3(1 - D.pfa)})`, f3(D.zrc)]], 'n')}<p class="note">Z<sub>E</sub> = −Z<sub>A</sub> y Z<sub>RC</sub> = −Z<sub>FA</sub>.</p>`;
  if (s === '3') box.innerHTML = `<p>d′ es la distancia entre las medias de señal y ruido.</p><div class="f" data-tex="d'=Z_A-Z_{FA}=Z_{RC}-Z_E"></div><p>${f3(D.za)} − (${f3(D.zfa)}) = <b>${f3(D.d)}</b>, igual que ${f3(D.zrc)} − (${f3(D.ze)}).</p>`;
  if (s === '4') box.innerHTML = `<p>β es el cociente de alturas en el criterio, y C su distancia al observador ideal.</p><div class="f" data-tex="\\beta=e^{\\frac12(Z_{RC}^2-Z_E^2)}=e^{d'C}"></div><p>β = <b>${f3(D.b)}</b>, C = <b>${f3(D.c)}</b>. Criterio ${crit(D.b)}.</p>`;
  L.mathIn(box);
  const d = D.d, x = D.zrc;
  if (s === '1' || s === '2') { const z = s === '1' ? null : 1;
    L.plot('Stp_g', () => ({ x: [-4, 4], y: [0, .45], xl: 'Z', yl: 'densidad N(0, 1)', areas: [{ pts: Z.filter(q => q <= D.za && q <= 4).map(q => [q, M.dnorm(q)]), col: C.red, op: .4 }, { pts: Z.filter(q => q <= D.zfa).map(q => [q, M.dnorm(q)]), col: C.blue, op: .55 }],
      series: [{ pts: Z.filter(q => q <= 4).map(q => [q, M.dnorm(q)]), col: '#fff', w: 2 }], vl: [{ x: D.za, col: C.red, lab: 'Z_A', dash: '0', w: 2 }, { x: D.zfa, col: C.blue, lab: 'Z_FA', dash: '0', w: 2, dy: 16 }], title: s === '1' ? 'Área = tasa' : 'qnorm(tasa) = Z' })); }
  else L.plot('Stp_g', () => ({ x: [-4, 6], y: [0, .45], xl: 'Z', yl: 'f densidad', series: [{ pts: Z.map(q => [q, M.dnorm(q)]), col: C.blue, w: 2.4 }, { pts: Z.map(q => [q, M.dnorm(q, d)]), col: C.red, w: 2.4 }], segs: [[0, .41, d, .41, C.yel, 2]], texts: [{ x: d / 2, y: .425, t: "d′ = " + f(d), col: C.yel }], vl: s === '4' ? [{ x, col: '#fff', w: 2.5, dash: '0', lab: 'Xc' }] : [{ x: 0, col: C.blue }, { x: d, col: C.red }] }));
}
datos();

/* ---------- 4. Comparar sujetos ---------- */
$('tds_cmp').innerHTML = `<h3>Comparar dos sujetos (diap. 21)</h3>
<p>«…y si para otro sujeto d′ = 0.5, ¿quién discrimina mejor? …frente a β = 0.5, ¿quién fue más liberal?» Fija cada sujeto con d′ y β.</p>
<div class="two">
<div class="ctl"><h4>Sujeto 1</h4>${L.sl('Stc_d1', 'd′', 0, 4, 0.05, 1)}${L.sl('Stc_b1', 'β', 0.1, 8, 0.05, 4.5)}</div>
<div class="ctl"><h4>Sujeto 2</h4>${L.sl('Stc_d2', 'd′', 0, 4, 0.05, 0.5)}${L.sl('Stc_b2', 'β', 0.1, 8, 0.05, 0.5)}</div>
</div>
<div class="two">${L.svg('Stc_g1', 240, 'Sujeto 1')}${L.svg('Stc_g2', 240, 'Sujeto 2')}</div>
<div id="Stc_t"></div><div class="say" id="Stc_s"></div>`;
function cmp() {
  L.show('Stc_d1', 'Stc_b1', 'Stc_d2', 'Stc_b2');
  const S = [1, 2].map(i => { const d = L.v('Stc_d' + i), b = L.v('Stc_b' + i); const x = d > 0 ? Math.log(b) / d + d / 2 : NaN; return { d, b, x, pa: d > 0 ? 1 - M.pnorm(x, d) : NaN, pfa: d > 0 ? 1 - M.pnorm(x) : NaN, c: d > 0 ? Math.log(b) / d : NaN }; });
  S.forEach((s, i) => { const R = Z.filter(z => z >= s.x); L.plot('Stc_g' + (i + 1), () => ({ x: [-4, 6], y: [0, .45], title: `Sujeto ${i + 1}: d′ = ${f(s.d)}, β = ${f(s.b)}`, areas: Number.isFinite(s.x) ? [{ pts: R.map(z => [z, M.dnorm(z, s.d)]), col: C.red, op: .35 }, { pts: R.map(z => [z, M.dnorm(z)]), col: C.blue, op: .45 }] : [], series: [{ pts: Z.map(z => [z, M.dnorm(z)]), col: C.blue, w: 2.2 }, { pts: Z.map(z => [z, M.dnorm(z, s.d)]), col: C.red, w: 2.2 }], vl: Number.isFinite(s.x) ? [{ x: s.x, col: '#fff', dash: '0', w: 2.5 }] : [] })); });
  $('Stc_t').innerHTML = `<div class="scroll">${L.table(['', 'd′', 'β', 'C', 'X<sub>c</sub>', 'P(A)', 'P(FA)', 'Criterio'], S.map((s, i) => ['Sujeto ' + (i + 1), f(s.d), f(s.b), f3(s.c), f3(s.x), f3(s.pa), f3(s.pfa), crit(s.b)]), 'n')}</div>`;
  const [a, b] = S;
  $('Stc_s').innerHTML = `<b class="t">Conclusión:</b> discrimina mejor el sujeto ${a.d >= b.d ? 1 : 2} (d′ mayor). Es más liberal el sujeto ${a.b <= b.b ? 1 : 2} (β menor: dice «SÍ» con menos evidencia). ${a.d === 0 || b.d === 0 ? 'Con d′ = 0, β no se puede situar: las curvas coinciden.' : ''} Recuerda: d′ y β son independientes; un sujeto puede discriminar mejor y a la vez ser más conservador.`;
}
L.bind(['Stc_d1', 'Stc_b1', 'Stc_d2', 'Stc_b2'], cmp); cmp();

/* ---------- 5. Matriz de pagos ---------- */
$('tds_pagos').innerHTML = `<h3>Matriz de pagos (diap. 25): ¿qué criterio conviene?</h3>
<p>«Los aciertos pagan y los errores cuestan, y lo hacen diferencialmente.» El criterio se fija según las probabilidades (prior y verosimilitud) y las consecuencias. Elige un caso y mueve los valores.</p>
<div class="grid"><div class="ctl">
<div class="btns"><button type="button" id="Stg_p1">Depredador</button><button type="button" id="Stg_p2">Cribado médico</button><button type="button" id="Stg_p3">Juicio penal</button><button type="button" id="Stg_p4">Neutro</button></div>
${L.sl('Stg_ps', 'P(s) · prior de señal', 0.05, 0.95, 0.01, 0.5)}
${L.sl('Stg_d', 'd′ de la persona', 0.2, 3, 0.05, 1)}
${L.sl('Stg_va', 'Valor de un acierto V<sub>A</sub>', 0, 10, 0.5, 1)}
${L.sl('Stg_ce', 'Coste de una omisión C<sub>E</sub>', 0, 10, 0.5, 1)}
${L.sl('Stg_vr', 'Valor de un rechazo correcto V<sub>RC</sub>', 0, 10, 0.5, 1)}
${L.sl('Stg_cf', 'Coste de una falsa alarma C<sub>FA</sub>', 0, 10, 0.5, 1)}
</div><div>
<div id="Stg_m"></div>
<div class="f" id="Stg_f"></div>
${L.svg('Stg_g', 260, 'Valor esperado según el criterio')}
<div class="read">${L.readout([['β óptimo', '', 'Stg_b'], ['X<sub>c</sub> óptimo', '', 'Stg_x'], ['P(A)', '', 'Stg_a'], ['P(FA)', '', 'Stg_fa'], ['Criterio', '', 'Stg_k']])}</div>
<div class="say" id="Stg_s"></div>
<div class="comp"><b class="t">Complemento:</b> la fórmula del β óptimo no aparece en las diapositivas, que plantean la idea en palabras. Es la expresión estándar de la TDS (Abad et al., 2011; Macmillan y Creelman, 2005). El valor esperado es P(s)·[P(A)·V<sub>A</sub> − P(E)·C<sub>E</sub>] + P(r)·[P(RC)·V<sub>RC</sub> − P(FA)·C<sub>FA</sub>].</div>
</div></div>`;
const CASOS = { p1: ['Depredador (diap. 25)', 'Acierto: escapar a tiempo', 'Omisión: ¡la muerte!', 'Falsa alarma: gasto de energía', 'Rechazo correcto: seguir con su actividad', [.3, 1.5, 2, 10, 1, 1]], p2: ['Cribado de una enfermedad', 'Acierto: tratar a tiempo', 'Omisión: no diagnosticar a un enfermo', 'Falsa alarma: prueba extra innecesaria', 'Rechazo correcto: tranquilidad', [.1, 1.5, 3, 8, 1, 1]], p3: ['Juicio penal', 'Acierto: condenar al culpable', 'Omisión: absolver al culpable', 'Falsa alarma: condenar a un inocente', 'Rechazo correcto: absolver al inocente', [.5, 1.5, 2, 2, 2, 10]], p4: ['Neutro', 'Acierto', 'Omisión', 'Falsa alarma', 'Rechazo correcto', [.5, 1, 1, 1, 1, 1]] };
let caso = 'p1';
function pagos() {
  L.show('Stg_ps', 'Stg_d', 'Stg_va', 'Stg_ce', 'Stg_vr', 'Stg_cf');
  const ps = L.v('Stg_ps'), d = L.v('Stg_d'), va = L.v('Stg_va'), ce = L.v('Stg_ce'), vr = L.v('Stg_vr'), cf = L.v('Stg_cf'), pr = 1 - ps;
  const k = CASOS[caso];
  $('Stg_m').innerHTML = `<div class="scroll">${L.table(['', 'Señal', 'Ruido'], [['Responde «SÍ»', `<span class="g">${k[1]}</span> (+${va})`, `<span class="p">${k[3]}</span> (−${cf})`], ['Responde «NO»', `<span class="p">${k[2]}</span> (−${ce})`, `<span class="g">${k[4]}</span> (+${vr})`]])}</div>`;
  const den = va + ce, bopt = den > 0 ? (pr / ps) * ((vr + cf) / den) : Infinity, xo = Math.log(bopt) / d + d / 2;
  const EV = x => { const pa = 1 - M.pnorm(x, d), pfa = 1 - M.pnorm(x); return ps * (pa * va - (1 - pa) * ce) + pr * ((1 - pfa) * vr - pfa * cf); };
  const xs = M.seq(-4, 5, 0.02), ev = xs.map(x => [x, EV(x)]), ymin = Math.min(...ev.map(q => q[1])), ymax = Math.max(...ev.map(q => q[1]));
  L.tex($('Stg_f'), `\\beta_{\\text{ópt}}=\\frac{P(r)}{P(s)}\\cdot\\frac{V_{RC}+C_{FA}}{V_A+C_E}=\\frac{${f(pr)}}{${f(ps)}}\\cdot\\frac{${vr}+${cf}}{${va}+${ce}}=\\mathbf{${f3(bopt)}}\\qquad X_c=\\frac{\\ln\\beta}{d'}+\\frac{d'}{2}=${f3(xo)}`);
  $('Stg_b').textContent = f3(bopt); $('Stg_x').textContent = f3(xo); $('Stg_a').textContent = f3(1 - M.pnorm(xo, d)); $('Stg_fa').textContent = f3(1 - M.pnorm(xo)); $('Stg_k').textContent = crit(bopt);
  L.plot('Stg_g', () => ({ x: [-4, 5], y: [ymin - .1 * Math.abs(ymin || 1), ymax + .1 * Math.abs(ymax || 1)], xl: 'Xc elegido', yl: 'valor esperado', series: [{ pts: ev, col: C.yel, w: 3 }], vl: [{ x: xo, col: C.pink, lab: 'óptimo', w: 2 }], dots: [{ x: xo, y: EV(xo) }] }));
  $('Stg_s').innerHTML = `<b class="t">${k[0]}:</b> ${bopt < .95 ? `conviene un criterio <b>liberal</b> (β = ${f(bopt)}): ${ce > cf ? 'una omisión cuesta más que una falsa alarma' : 'la señal es frecuente'}, así que compensa decir «SÍ» aunque aumenten las falsas alarmas.` : bopt > 1.05 ? `conviene un criterio <b>conservador</b> (β = ${f(bopt)}): ${cf > ce ? 'una falsa alarma cuesta más que una omisión' : 'la señal es rara'}, así que solo se dice «SÍ» con mucha evidencia.` : 'el criterio neutro (β ≈ 1) es el óptimo.'} Si P(s) baja, β óptimo sube: con señales raras conviene ser más exigente.`;
}
L.bind(['Stg_ps', 'Stg_d', 'Stg_va', 'Stg_ce', 'Stg_vr', 'Stg_cf'], pagos);
Object.keys(CASOS).forEach(p => $('Stg_' + p).onclick = () => { caso = p; const v = CASOS[p][5];['Stg_ps', 'Stg_d', 'Stg_va', 'Stg_ce', 'Stg_vr', 'Stg_cf'].forEach((id, i) => $(id).value = v[i]); pagos(); });
$('Stg_p1').click();

/* ---------- 6. La normal en R ---------- */
$('tds_normal').innerHTML = `<h3>La normal en R: <code>pnorm</code>, <code>dnorm</code> y <code>qnorm</code></h3>
<div class="grid"><div class="ctl">
${L.sl('Stn_z', 'Z', -4, 4, 0.01, 1)}
${L.sl('Stn_m', 'media de la curva (0 = ruido, d′ = señal)', 0, 3, 0.25, 0)}
${L.sl('Stn_p', 'probabilidad p para qnorm', 0.001, 0.999, 0.001, 0.159, 3)}
</div><div>
${L.svg('Stn_g', 260, 'Normal con área acumulada')}
<div class="read">${L.readout([['pnorm(Z, mean) · área a la izquierda', '', 'Stn_rp'], ['dnorm(Z, mean) · altura', '', 'Stn_rd'], ['qnorm(p) · Z que deja p a la izquierda', '', 'Stn_rq']])}</div>
<p>Las tres funciones son la clave de todo el tema: <b>pnorm</b> pasa de Z a probabilidad (área), <b>qnorm</b> hace lo contrario y <b>dnorm</b> da la altura de la curva, que es lo que entra en β.</p>
<details><summary style="cursor:pointer;color:var(--sky)">Ver la tabla <code>res1</code> de la guía (Z de −4 a 4 cada 0.25)</summary><div class="scroll" id="Stn_t"></div></details>
</div></div>`;
function normal() {
  L.show('Stn_z', 'Stn_m', 'Stn_p'); const z = L.v('Stn_z'), m = L.v('Stn_m'), p = L.v('Stn_p');
  $('Stn_rp').textContent = M.pnorm(z, m).toFixed(5); $('Stn_rd').textContent = M.dnorm(z, m).toFixed(5); $('Stn_rq').textContent = M.qnorm(p).toFixed(4);
  L.plot('Stn_g', () => ({ x: [-4, 5], y: [0, .45], xl: 'Z', areas: [{ pts: Z.filter(q => q <= z && q <= 5).map(q => [q, M.dnorm(q, m)]), col: C.sky, op: .35 }], series: [{ pts: Z.filter(q => q <= 5).map(q => [q, M.dnorm(q, m)]), col: C.sky, w: 2.6 }], vl: [{ x: z, col: '#fff', dash: '0', w: 2 }, { x: M.qnorm(p), col: C.yel, lab: 'qnorm(p)' }], dots: [{ x: z, y: M.dnorm(z, m), lab: 'dnorm' }] }));
}
L.bind(['Stn_z', 'Stn_m', 'Stn_p'], normal); normal();
$('Stn_t').innerHTML = L.table(['Z', 'F(X) = Zacum', 'f(x|r) = Zden0', 'f(x|s) = Zden1'], M.seq(-4, 4, .25).map(z => ({ cells: [f(z), M.pnorm(z).toFixed(5), M.dnorm(z).toFixed(5), M.dnorm(z, 1).toFixed(5)], cls: z === 2 ? 'hi' : '' })), 'n');

/* ---------- 7. Tarea semanal ---------- */
$('tds_tarea').innerHTML = `<h3>La tarea semanal de TDS (guía, pág. 11)</h3>
<p>Partiendo del caso de clase (d′ = 1, X<sub>c</sub> = 2): situación 2, misma sensibilidad con otro criterio; situación 3, mismo criterio con otra sensibilidad. La tabla tiene las columnas que pide la entrega.</p>
<div class="two"><div class="ctl"><h4>Situación 2: cambia X<sub>c</sub></h4>${L.sl('Stt_x2', 'X<sub>c</sub>', -2, 4, 0.05, 0.5)}</div><div class="ctl"><h4>Situación 3: cambia d′</h4>${L.sl('Stt_d3', 'd′', 0.1, 4, 0.05, 2.5)}</div></div>
<div class="three">${L.svg('Stt_g1', 200, 'Situación de clase')}${L.svg('Stt_g2', 200, 'Situación 2')}${L.svg('Stt_g3', 200, 'Situación 3')}</div>
<div class="scroll" id="Stt_t"></div>
<div class="say"><b class="t">Borrador del informe:</b> <span id="Stt_s"></span></div>
<div class="comp"><b class="t">Ojo con el feedback:</b> en tu entrega de TDS el profesor señaló que faltaba elaborar la parte de la matriz de pagos. Relaciona siempre el criterio con un ejemplo concreto de costes y beneficios (usa el simulador de la matriz de pagos).</div>`;
function tarea() {
  L.show('Stt_x2', 'Stt_d3');
  const S = [['Clase', 1, 2], ['2 · otro Xc', 1, L.v('Stt_x2')], ['3 · otro d′', L.v('Stt_d3'), 2]].map(([n, d, x]) => { const pa = 1 - M.pnorm(x, d), pfa = 1 - M.pnorm(x), b = M.dnorm(x, d) / M.dnorm(x); return { n, d, x, b, pa, pfa }; });
  $('Stt_t').innerHTML = L.table(['Situación', 'd′', 'β', 'X<sub>c</sub>', 'A', 'E', 'RC', 'FA', 'Comentario sobre el criterio'], S.map(s => [s.n, f(s.d), f3(s.b), f(s.x), f3(s.pa), f3(1 - s.pa), f3(1 - s.pfa), f3(s.pfa), crit(s.b)]), 'n');
  S.forEach((s, i) => { const R = Z.filter(z => z >= s.x); L.plot('Stt_g' + (i + 1), () => ({ x: [-4, 6], y: [0, .45], title: s.n, m: { l: 30 }, yt: false, areas: [{ pts: R.map(z => [z, M.dnorm(z, s.d)]), col: C.red, op: .35 }, { pts: R.map(z => [z, M.dnorm(z)]), col: C.blue, op: .45 }], series: [{ pts: Z.map(z => [z, M.dnorm(z)]), col: C.blue, w: 2 }, { pts: Z.map(z => [z, M.dnorm(z, s.d)]), col: C.red, w: 2 }], vl: [{ x: s.x, col: '#fff', dash: '0', w: 2 }] })); });
  const [a, b, c] = S;
  $('Stt_s').textContent = `En la situación 2 se mantiene d′ = 1 y el criterio pasa de 2 a ${f(b.x)}: ${b.x < 2 ? `aumentan los aciertos (${f3(a.pa)} → ${f3(b.pa)}) y también las falsas alarmas (${f3(a.pfa)} → ${f3(b.pfa)}); la persona se vuelve más liberal (β = ${f(b.b)})` : `bajan los aciertos (${f3(a.pa)} → ${f3(b.pa)}) y las falsas alarmas (${f3(a.pfa)} → ${f3(b.pfa)}); se vuelve más conservadora (β = ${f(b.b)})`}. En la situación 3 el criterio sigue en 2 y d′ = ${f(c.d)}: ${c.d > 1 ? 'suben los aciertos sin que cambien las falsas alarmas, porque solo se desplaza la curva de señal' : 'bajan los aciertos con las mismas falsas alarmas'}, y β pasa a ${f(c.b)}. Según la matriz de pagos, un criterio liberal conviene cuando una omisión es más cara que una falsa alarma, y uno conservador en el caso contrario.`;
}
L.bind(['Stt_x2', 'Stt_d3'], tarea); tarea();
});
