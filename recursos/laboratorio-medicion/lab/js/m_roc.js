/* Módulo ROC */
LAB.reg('roc', function () {
const L = LAB, M = L.M, $ = L.$, f = L.f, f3 = L.f3, C = L.C;
const DS = {
  t1: { n: 'TEST 1 · Beck (diap. 45)', g0: [0, 1, 2, 3, 3, 3, 4, 4, 5, 6], g1: [3, 4, 5, 6, 6, 7, 7, 8, 9, 10], c: 4, nota: 'La diapositiva 53 redondea el AUC a .90; con estos datos sale .89.' },
  t2: { n: 'TEST 2 · discrimina mejor (diap. 51)', g0: [0, 1, 2, 3, 3, 3, 4, 4, 4, 4], g1: [5, 5, 5, 6, 6, 7, 7, 8, 9, 10], c: 4 },
  t3: { n: 'TEST 3 · al azar (diap. 52)', g0: [5, 8, 2, 3, 1, 9, 7, 6, 4, 7], g1: [5, 7, 10, 5, 1, 3, 2, 4, 8, 6], c: 4, nota: 'La diapositiva 53 da AUC = .58, pero con los datos de la tabla de la diapositiva 52 sale .48: en cualquier caso, cerca de .50 (azar).' },
  dat: { n: 'datos_ROC.dat (guía y script)', g0: [10, 11, 13, 14, 9, 8, 9, 10, 12, 11], g1: [14, 15, 15, 11, 12, 14, 16, 18, 10, 13], c: 11 }
};
const tab = (d, c) => { const A = d.g1.filter(x => x > c).length, E = d.g1.length - A, FA = d.g0.filter(x => x > c).length, RC = d.g0.length - FA; const S = A / (A + E), Es = RC / (RC + FA); return { c, A, E, FA, RC, S, Es, fpr: 1 - Es, prec: A + FA ? A / (A + FA) : NaN, J: S + Es - 1, acc: (A + RC) / (A + E + FA + RC) }; };
const cuts = d => { const all = [...d.g0, ...d.g1]; const lo = Math.min(...all) - 1, hi = Math.max(...all); const r = []; for (let c = lo; c <= hi; c++) r.push(c); return r; };
const auc = d => { let s = 0; d.g1.forEach(a => d.g0.forEach(b => s += a > b ? 1 : a === b ? .5 : 0)); return s / (d.g0.length * d.g1.length); };
L.rocDS = DS; L.rocAUC = auc;
const cur = { ds: 'dat', c: 11 };

/* ---------- laboratorio ---------- */
$('roc_lab').innerHTML = `<h3>Laboratorio: elige los datos y mueve el punto de corte</h3>
<p>Regla de las diapositivas: el test dice «depresión» si X &gt; X<sub>c</sub>. Grupo 1 = depresivos (señal), grupo 0 = no depresivos (ruido).</p>
<div class="grid"><div class="ctl">
<label for="rl_ds">Datos</label><select id="rl_ds">${Object.entries(DS).map(([k, d]) => `<option value="${k}" ${k === 'dat' ? 'selected' : ''}>${d.n}</option>`).join('')}</select>
${L.sl('rl_c', 'Punto de corte X<sub>c</sub> (positivo si X &gt; X<sub>c</sub>)', -1, 18, 1, 11, 0)}
<div class="btns"><button type="button" id="rl_y">Ir al mejor Youden</button><button type="button" id="rl_lo">Todos positivos</button><button type="button" id="rl_hi">Todos negativos</button></div>
<div id="rl_tab" style="margin-top:12px"></div>
</div><div>
${L.svg('rl_strip', 170, 'Puntuaciones por grupo con el punto de corte')}
<div class="two">${L.svg('rl_roc', 320, 'Curva ROC')}<div>
<div class="read">${L.readout([['Sensibilidad P(A)', '', 'rl_s'], ['Especificidad P(RC)', '', 'rl_es'], ['1 − Es = P(FA)', '', 'rl_fpr'], ['Precisión A/(A+FA)', '', 'rl_pr'], ['Youden S + Es − 1', '', 'rl_j'], ['AUC', '', 'rl_auc']])}</div>
<div class="say" id="rl_say"></div></div></div>
</div></div>`;
function lab() {
  const d = DS[cur.ds]; const cs = cuts(d); const sl = $('rl_c'); sl.min = cs[0]; sl.max = cs[cs.length - 1]; cur.c = Math.max(cs[0], Math.min(cs[cs.length - 1], +sl.value)); sl.value = cur.c; L.show('rl_c');
  const t = tab(d, cur.c), A = auc(d), pts = cs.map(c => tab(d, c));
  $('rl_s').textContent = f3(t.S); $('rl_es').textContent = f3(t.Es); $('rl_fpr').textContent = f3(t.fpr); $('rl_pr').textContent = f3(t.prec); $('rl_j').textContent = f3(t.J); $('rl_auc').textContent = f3(A);
  $('rl_tab').innerHTML = L.table(['', 'Test +', 'Test −'], [['Depresivos (1)', `<b class="g">A = ${t.A}</b>`, `<b class="p">E = ${t.E}</b>`], ['No depresivos (0)', `<b class="p">FA = ${t.FA}</b>`, `<b class="g">RC = ${t.RC}</b>`]]);
  const all = [...d.g0, ...d.g1], lo = Math.min(...all) - 1.5, hi = Math.max(...all) + 1.5;
  const jit = (arr, y) => { const cnt = {}; return arr.map(x => { cnt[x] = (cnt[x] || 0) + 1; return { x, y: y + (cnt[x] - 1) * 0.18 }; }); };
  const dots = [...jit(d.g0, 0.3).map(p => ({ x: p.x, y: p.y, r: 6, col: p.x > cur.c ? C.pink : C.mint })), ...jit(d.g1, 1.5).map(p => ({ x: p.x, y: p.y, r: 6, col: p.x > cur.c ? C.mint : C.pink }))];
  L.plot('rl_strip', () => ({ x: [lo, hi], y: [0, 2.6], yt: false, xl: 'Puntuación X', m: { l: 110 }, dots, texts: [{ x: lo + .1, y: .35, t: 'No depresivos', ta: 'end', col: C.mut }, { x: lo + .1, y: 1.55, t: 'Depresivos', ta: 'end', col: C.mut }], vl: [{ x: cur.c + .5, col: C.yel, dash: '0', w: 2.5, lab: 'corte' }], legend: [['bien clasificado', C.mint], ['mal clasificado', C.pink]] }));
  const curve = pts.slice().sort((a, b) => a.fpr - b.fpr || a.S - b.S).map(p => [p.fpr, p.S]);
  L.plot('rl_roc', () => ({ x: [0, 1], y: [0, 1], xl: '1 − Especificidad (FA)', yl: 'Sensibilidad (A)', title: `AUC = ${f3(A)}`, areas: [{ pts: curve, col: C.lil, op: .18 }], series: [{ pts: [[0, 0], [1, 1]], col: C.gray, dash: '4 4', w: 1.2 }, { pts: curve, col: C.lil, w: 3 }], dots: [...pts.map(p => ({ x: p.fpr, y: p.S, r: 3.5, col: C.lil })), { x: t.fpr, y: t.S, r: 7, col: C.yel, lab: `X > ${t.c}` }] }));
  const best = pts.reduce((a, b) => b.J > a.J ? b : a);
  $('rl_say').innerHTML = `<b class="t">Con X &gt; ${t.c}:</b> se detecta al ${Math.round(t.S * 100)} % de los depresivos y se clasifica como depresivo al ${Math.round(t.fpr * 100)} % de los que no lo son. ${A >= .9 ? 'AUC muy alta: el test separa muy bien los grupos.' : A >= .7 ? 'AUC entre .70 y .90: buenas clasificaciones (diap. 53).' : A > .55 ? 'AUC baja: clasifica poco mejor que el azar.' : 'AUC cerca de .50: como tirar una moneda.'} El mejor Youden es ${f3(best.J)} con X &gt; ${best.c}. Subir el corte gana especificidad y pierde sensibilidad. ${d.nota ? '<br><span class="note">' + d.nota + '</span>' : ''}`;
  table(pts, t, best); perf(pts, d); cost();
}
$('rl_ds').onchange = e => { cur.ds = e.target.value; $('rl_c').value = DS[cur.ds].c; lab(); };
L.bind(['rl_c'], lab);
$('rl_y').onclick = () => { const d = DS[cur.ds], b = cuts(d).map(c => tab(d, c)).reduce((a, b) => b.J > a.J ? b : a); $('rl_c').value = b.c; lab(); };
$('rl_lo').onclick = () => { $('rl_c').value = $('rl_c').min; lab(); }; $('rl_hi').onclick = () => { $('rl_c').value = $('rl_c').max; lab(); };

/* ---------- tabla de cortes ---------- */
$('roc_tabla').innerHTML = `<h3>Tabla de todos los cortes (como la diapositiva 55)</h3><p>La fila resaltada en rosa es tu corte; la verde, el mejor índice de Youden.</p><div class="scroll" id="rt_t"></div>`;
function table(pts, t, best) {
  $('rt_t').innerHTML = L.table(['X<sub>c</sub>', 'A', 'E', 'FA', 'RC', 'N positivos', 'N negativos', 'P(A)', 'P(FA)', 'Precisión', 'Youden'], pts.map(p => ({ cells: [p.c, p.A, p.E, p.FA, p.RC, p.A + p.FA, p.E + p.RC, f(p.S), f(p.fpr), Number.isFinite(p.prec) ? f(p.prec) : 'NaN', f(p.J)], cls: p.c === t.c ? 'hi' : p.c === best.c ? 'ok' : '' })), 'n');
}

/* ---------- las tres gráficas de ROCR ---------- */
$('roc_perf').innerHTML = `<h3>Las gráficas de <code>performance()</code> y el índice de Youden</h3>
<p>Con <code>colorize=TRUE</code> ROCR colorea la curva según el punto de corte. Aquí, del azul (cortes bajos) al amarillo (cortes altos).</p>
<div class="two">${L.svg('rp_1', 260, 'tpr frente a fpr')}${L.svg('rp_2', 260, 'Precisión frente a sensibilidad')}</div>
<div class="two">${L.svg('rp_3', 260, 'Sensibilidad frente a especificidad')}${L.svg('rp_4', 260, 'Youden según el corte')}</div>
<pre class="codigo"><code>pred &lt;- prediction(dataROC$X, dataROC$grupo)
perf1 &lt;- performance(pred, "tpr", "fpr")   # curva ROC
perf2 &lt;- performance(pred, "prec", "tpr")  # precisión
perf3 &lt;- performance(pred, "sens", "spec") # sensibilidad-especificidad
auc &lt;- as.numeric(performance(pred, measure = "auc", x.measure = "cutoff")@y.values)
sensibilidad &lt;- perf3@x.values[[1]]; especificidad &lt;- perf3@y.values[[1]]
cutoff &lt;- rev(perf3@alpha.values[[1]])
Youden &lt;- sensibilidad + especificidad - 1</code></pre>
<p class="note">ROCR clasifica como positivo cuando X ≥ cutoff; las diapositivas usan X &gt; X<sub>c</sub>. Es el mismo conjunto de puntos con los cortes desplazados una unidad. En el script, <code>perf3@x.values</code> guarda la especificidad (eje X) y <code>perf3@y.values</code> la sensibilidad, aunque los nombres de las variables digan lo contrario: el Youden sale igual porque se suman.</p>`;
function perf(pts, d) {
  const n = pts.length; const col = i => { const t = i / Math.max(1, n - 1); const a = [90, 169, 255], b = [255, 209, 102]; return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`; };
  const segs = (xy) => pts.slice(1).map((p, i) => { const q = pts[i]; const [x0, y0] = xy(q), [x1, y1] = xy(p); return [x0, y0, x1, y1, col(i), 5]; });
  L.plot('rp_1', () => ({ x: [0, 1], y: [0, 1], title: 'perf1: "tpr", "fpr"', xl: 'False positive rate', yl: 'True positive rate', segs: [[0, 0, 1, 1, C.gray, 1, '4 4'], ...segs(p => [p.fpr, p.S])], dots: pts.map((p, i) => ({ x: p.fpr, y: p.S, r: 3, col: col(i) })) }));
  const pv = pts.filter(p => Number.isFinite(p.prec));
  L.plot('rp_2', () => ({ x: [0, 1], y: [0.4, 1.02], title: 'perf2: "prec", "tpr"', xl: 'True positive rate', yl: 'Precision', segs: pv.slice(1).map((p, i) => [pv[i].S, pv[i].prec, p.S, p.prec, col(i), 5]), dots: pv.map((p, i) => ({ x: p.S, y: p.prec, r: 3, col: col(i) })) }));
  L.plot('rp_3', () => ({ x: [0, 1], y: [0, 1], title: 'perf3: "sens", "spec"', xl: 'Specificity', yl: 'Sensitivity', segs: segs(p => [p.Es, p.S]), dots: pts.map((p, i) => ({ x: p.Es, y: p.S, r: 3, col: col(i) })) }));
  L.plot('rp_4', () => ({ x: [pts[0].c, pts[n - 1].c], y: [-1, 1], title: 'plot(cutoff, Youden, type = "b")', xl: 'X\u0063 (corte)', yl: 'Youden', hl: [{ y: 0 }], series: [{ pts: pts.map(p => [p.c, p.J]), col: C.yel, w: 2 }], dots: pts.map(p => ({ x: p.c, y: p.J, r: 4, col: C.yel })) }));
}

/* ---------- ROC desde la TDS ---------- */
$('roc_bin').innerHTML = `<h3>La curva ROC sale de la TDS</h3>
<p>Con ruido N(0, 1) y señal N(d′, 1), cada criterio X<sub>c</sub> da un punto (P(FA), P(A)). Al mover X<sub>c</sub> de derecha a izquierda se recorre la curva. Cuanto mayor es d′, más se acerca la curva a la esquina (0, 1).</p>
<div class="grid"><div class="ctl">${L.sl('rb_d', 'd′', 0, 3.5, 0.05, 1)}${L.sl('rb_x', 'X<sub>c</sub>', -3, 5, 0.05, 2)}</div><div>
<div class="two">${L.svg('rb_g1', 260, 'Distribuciones')}${L.svg('rb_g2', 260, 'Curva ROC teórica')}</div>
<div class="read">${L.readout([['P(A)', '', 'rb_a'], ['P(FA)', '', 'rb_fa'], ['AUC = Φ(d′/√2)', '', 'rb_auc']])}</div>
<div class="comp"><b class="t">Complemento:</b> la relación AUC = Φ(d′/√2) vale para el modelo de varianzas iguales y no está en las diapositivas. Sirve para ver que AUC y d′ miden lo mismo: la separación entre grupos.</div>
</div></div>`;
function bin() {
  L.show('rb_d', 'rb_x'); const d = L.v('rb_d'), x = L.v('rb_x'), Z = M.seq(-4, 6, .02), xs = M.seq(-6, 9, .05);
  const pa = 1 - M.pnorm(x, d), pfa = 1 - M.pnorm(x); $('rb_a').textContent = f3(pa); $('rb_fa').textContent = f3(pfa); $('rb_auc').textContent = f3(M.pnorm(d / Math.SQRT2));
  const R = Z.filter(z => z >= x);
  L.plot('rb_g1', () => ({ x: [-4, 6], y: [0, .45], areas: [{ pts: R.map(z => [z, M.dnorm(z, d)]), col: C.red, op: .35 }, { pts: R.map(z => [z, M.dnorm(z)]), col: C.blue, op: .45 }], series: [{ pts: Z.map(z => [z, M.dnorm(z)]), col: C.blue, w: 2.2 }, { pts: Z.map(z => [z, M.dnorm(z, d)]), col: C.red, w: 2.2 }], vl: [{ x, col: '#fff', dash: '0', w: 2.5 }] }));
  const curve = dd => xs.map(c => [1 - M.pnorm(c), 1 - M.pnorm(c, dd)]).reverse();
  L.plot('rb_g2', () => ({ x: [0, 1], y: [0, 1], xl: 'P(FA)', yl: 'P(A)', series: [...[0.5, 1, 2, 3].map(dd => ({ pts: curve(dd), col: C.gray, w: 1, dash: '3 3', lab: "d′=" + dd, li: 160 })), { pts: [[0, 0], [1, 1]], col: C.gray, w: 1 }, { pts: curve(d), col: C.lil, w: 3 }], dots: [{ x: pfa, y: pa, col: C.yel, r: 7 }] }));
}
L.bind(['rb_d', 'rb_x'], bin); bin();

/* ---------- corte óptimo y costes ---------- */
$('roc_cost').innerHTML = `<h3>Punto de corte óptimo (diap. 58–59)</h3>
<p>Youden da el mismo peso a sensibilidad y especificidad. Si una omisión (no diagnosticar a quien está enfermo) cuesta más que una falsa alarma, conviene un corte más bajo: «dar más importancia a la sensibilidad significa no dejar sin diagnosticar a nadie que sea positivo».</p>
<div class="grid"><div class="ctl">${L.sl('rc_k', 'Coste de una omisión / coste de una FA', 0.1, 10, 0.1, 1, 1)}${L.sl('rc_pi', 'Prevalencia de la condición', 0.05, 0.95, 0.01, 0.5)}</div><div>
${L.svg('rc_g', 260, 'Coste esperado según el corte')}
<div class="say" id="rc_s"></div>
<div class="comp"><b class="t">Complemento:</b> coste esperado = π·(1 − S)·C<sub>E</sub> + (1 − π)·(1 − Es)·C<sub>FA</sub>. Con costes iguales y π = .5, el mínimo coincide con el máximo de Youden. Es la misma idea que la matriz de pagos de la TDS.</div>
</div></div>`;
function cost() {
  if (!$('rc_k')) return; L.show('rc_k', 'rc_pi'); const k = L.v('rc_k'), pi = L.v('rc_pi'), d = DS[cur.ds], pts = cuts(d).map(c => tab(d, c));
  const ec = pts.map(p => ({ c: p.c, v: pi * (1 - p.S) * k + (1 - pi) * p.fpr, p })), best = ec.reduce((a, b) => b.v < a.v ? b : a), yb = pts.reduce((a, b) => b.J > a.J ? b : a);
  L.plot('rc_g', () => ({ x: [pts[0].c, pts[pts.length - 1].c], y: [0, Math.max(...ec.map(e => e.v)) * 1.1], xl: 'X\u0063', yl: 'coste esperado', series: [{ pts: ec.map(e => [e.c, e.v]), col: C.org, w: 2.6 }], dots: ec.map(e => ({ x: e.c, y: e.v, r: e === best ? 7 : 3.5, col: e === best ? C.yel : C.org })), vl: [{ x: yb.c, col: C.mint, lab: 'Youden' }] }));
  $('rc_s').innerHTML = `<b class="t">Corte de mínimo coste:</b> X &gt; ${best.c} (S = ${f(best.p.S)}, Es = ${f(best.p.Es)}). El de Youden es X &gt; ${yb.c}. ${best.c < yb.c ? 'Al encarecer las omisiones, el corte baja para ganar sensibilidad.' : best.c > yb.c ? 'Al encarecer las falsas alarmas o al bajar la prevalencia, el corte sube para ganar especificidad.' : 'Coinciden.'}`;
}
L.bind(['rc_k', 'rc_pi'], cost);

/* ---------- prevalencia ---------- */
$('roc_prev').innerHTML = `<h3>Precisión y prevalencia</h3>
<p>Sensibilidad y especificidad no dependen de cuántos enfermos haya en la muestra; la precisión sí, porque condiciona en la decisión del test. En los datos de clase hay 10 y 10 (prevalencia del 50 %).</p>
<div class="grid"><div class="ctl">${L.sl('rv_s', 'Sensibilidad', 0.5, 1, 0.01, 0.8)}${L.sl('rv_e', 'Especificidad', 0.5, 1, 0.01, 0.8)}${L.sl('rv_p', 'Prevalencia', 0.01, 0.9, 0.01, 0.5)}</div><div>
${L.svg('rv_g', 240, 'Precisión según la prevalencia')}
<div class="read">${L.readout([['Precisión (valor predictivo +)', '', 'rv_pp'], ['Valor predictivo −', '', 'rv_pn']])}</div>
<div class="say" id="rv_say"></div></div></div>`;
function prev() {
  L.show('rv_s', 'rv_e', 'rv_p'); const S = L.v('rv_s'), E = L.v('rv_e'), p = L.v('rv_p');
  const ppv = q => S * q / (S * q + (1 - E) * (1 - q)), npv = q => E * (1 - q) / (E * (1 - q) + (1 - S) * q);
  $('rv_pp').textContent = f3(ppv(p)); $('rv_pn').textContent = f3(npv(p));
  const qs = M.seq(0.01, 0.99, 0.01);
  L.plot('rv_g', () => ({ x: [0, 1], y: [0, 1], xl: 'prevalencia', yl: 'valor predictivo', series: [{ pts: qs.map(q => [q, ppv(q)]), col: C.lil, w: 3, lab: 'precisión' }, { pts: qs.map(q => [q, npv(q)]), col: C.mint, w: 2, lab: 'VP−', li: 5 }], vl: [{ x: p, col: '#fff' }] }));
  $('rv_say').innerHTML = `<b class="t">Lectura:</b> con S = ${f(S)} y Es = ${f(E)}, si la condición afecta al ${Math.round(p * 100)} % de la población, de cada 100 positivos del test solo ${Math.round(ppv(p) * 100)} lo son de verdad. Con condiciones raras, incluso un buen test da muchas falsas alarmas.`;
}
L.bind(['rv_s', 'rv_e', 'rv_p'], prev); prev();
lab();
});
