/* Módulo TCT */
LAB.reg('tct', function () {
const L = LAB, M = L.M, $ = L.$, f = L.f, f3 = L.f3, C = L.C;
const KEY = [3, 1, 3, 4, 4, 2, 4, 4, 3, 4, 4, 3, 3, 3, 1];
const NAMES15 = ['I15', 'I16', 'I17', 'I18', 'I19', 'I20', 'I21', 'I22', 'I23', 'I24', 'I25', 'I26', 'I27', 'I28', 'I29'];
// parámetros ML2P de la guía (14 ítems) + I28 ilustrativo
const A15 = [0.7718, 1.2294, 0.5848, 0.7490, 0.8606, 1.1543, 0.8949, 1.1450, 0.8755, 0.9319, 1.0042, 1.7000, 1.3254, 0.45, 1.2309];
const B15 = [-3.3343, -1.4328, -0.2799, -2.0036, 1.0253, 0.7506, -0.6377, -0.3033, -2.2031, -0.1811, 0.0265, -0.7416, -0.0290, 4.8, 0.3424];
const OM15 = [.01, .03, .05, .02, .57, .30, .08, .06, .02, .08, .10, .05, .10, .75, .48];
const S = { data: null, sel: 0 };

/* ---------- simulador ---------- */
$('tct_sim').innerHTML = `<h3>Simulador de un test de opción múltiple</h3>
<p>Genera las respuestas de N personas a un test de 4 opciones (1–4, y 9 = omisión) y analízalo como en <code>4_TCT.R</code>. Puedes reproducir el test de cálculo de la guía o crear uno propio y añadirle un ítem defectuoso para ver cómo lo delatan los índices.</p>
<div class="grid"><div class="ctl">
<label for="Cts_pre">Test</label><select id="Cts_pre"><option value="calc">Test de cálculo (15 ítems, parámetros de la guía)</option><option value="own">Test propio</option></select>
${L.sl('Cts_n', 'Personas N', 100, 2000, 50, 1000, 0)}
<div id="Cts_own">
${L.sl('Cts_k', 'Ítems', 5, 30, 1, 15, 0)}
${L.sl('Cts_a', 'Discriminación media (a)', 0.2, 2.5, 0.05, 1.2)}
${L.sl('Cts_b', 'Dificultad media (b)', -2, 2, 0.05, -0.5)}
${L.sl('Cts_sb', 'Dispersión de las dificultades', 0, 2, 0.05, 1)}
${L.sl('Cts_om', 'Tendencia a omitir', 0, 0.6, 0.01, 0.1)}
${L.sl('Cts_g', 'Acierto al adivinar (entre los que no saben)', 0, 0.5, 0.01, 0.15)}
</div>
<label for="Cts_def">Añadir un ítem defectuoso</label>
<select id="Cts_def"><option value="">Ninguno</option><option value="key">Clave mal puesta en la plantilla</option><option value="doble">Un distractor atrae a los buenos (doble clave)</option><option value="dim">Mide otra cosa (otra dimensión)</option><option value="fac">Muy fácil (techo)</option><option value="inut">Dos distractores que nadie elige</option></select>
${L.sl('Cts_mu', 'Nivel medio de la muestra (media de θ)', -2, 2, 0.1, 0)}
${L.sl('Cts_sd', 'Variabilidad de la muestra (DT de θ)', 0.3, 1.5, 0.05, 1)}
<div class="btns"><button type="button" class="pri" id="Cts_go">Simular de nuevo</button></div>
<p class="note">Respuestas simuladas con el ML2P de la guía (D = 1). Con el test de cálculo salen α ≈ .71, DT ≈ 3 y unas p muy parecidas a las reales, pero no son los datos reales.</p>
</div><div>
<div class="read" id="Cts_sum"></div>
<div class="two">${L.svg('Cts_hist', 250, 'Distribución de aciertos')}${L.svg('Cts_map', 250, 'Mapa de ítems')}</div>
<div class="say" id="Cts_say"></div>
</div></div>`;
$('tct_items').innerHTML = `<h3>Tabla de ítems: <code>itemAnalysis()</code> y <code>reliability()</code></h3>
<p>Pulsa una fila para ver sus opciones y su gráfico de distractores. Bandas de la r corregida (diap. 18): &lt; −.1 revisar la plantilla; 0–.15 eliminar; .15–.20 revisar; .20–.29 mantener; &gt; .3 alto; &gt; .4 revisar si hay redundancia.</p>
<div class="scroll" id="Cti_t"></div>
<pre class="codigo"><code>res1 &lt;- reliability(items_CALNUM_scored$scored)
itemAnalysis(items = items_CALNUM_scored$scored, itemReport = TRUE, hardFlag = 0.35, pBisFlag = 0.2)$itemReport</code></pre>`;
$('tct_distr').innerHTML = `<h3>Opciones y distractores del ítem elegido</h3>
<p>Grupos de rendimiento como en el script: con 15 ítems, bajo ≤ 5 aciertos, medio 6–10 y alto 11–15. Un buen ítem tiene la clave subiendo de grupo en grupo y los distractores bajando.</p>
<div class="two">${L.svg('Ctd_bar', 260, 'Frecuencias de cada opción')}${L.svg('Ctd_pd', 260, 'plot.distractors por grupos')}</div>
<div class="scroll" id="Ctd_tab"></div><div class="say" id="Ctd_say"></div>`;

function simulate() {
  const pre = $('Cts_pre').value, N = L.v('Cts_n'), sdT = L.v('Cts_sd'), muT = L.v('Cts_mu'), def = $('Cts_def').value, R = M.rng(Math.floor(Math.random() * 1e9));
  let it = [];
  if (pre === 'calc') it = NAMES15.map((n, j) => ({ n, a: A15[j], b: B15[j], om: OM15[j], key: KEY[j], g: 0 }));
  else { const k = L.v('Cts_k'), a = L.v('Cts_a'), b = L.v('Cts_b'), sb = L.v('Cts_sb'), om = L.v('Cts_om'); for (let j = 0; j < k; j++) it.push({ n: 'I' + (j + 1), a: Math.max(0.15, a * Math.exp(0.3 * R.n())), b: b + sb * R.n(), om: Math.min(.9, om * (1 + 0.5 * R.n() ** 2)), key: 1 + Math.floor(R.u() * 4), g: L.v('Cts_g') }); }
  if (def) it.push({ n: 'X' + (it.length + 1), a: def === 'dim' ? 1.2 : 1.1, b: def === 'fac' ? -3.2 : 0, om: 0.04, key: 2, def, g: pre === 'calc' ? 0 : L.v('Cts_g') });
  it.forEach(q => { q.w = [0, 1, 2, 3].map(() => 0.3 + R.u()); q.w[q.key - 1] = 0; if (q.def === 'inut') { let c = 0; q.w = q.w.map((w, i) => i === q.key - 1 ? 0 : (c++ < 2 ? 0 : w)); } });
  const th = [], th2 = [], X = [], RAW = [];
  for (let i = 0; i < N; i++) { const t = muT + sdT * R.n(), t2 = R.n(); th.push(t); th2.push(t2); const row = [], raw = [];
    it.forEach(q => { const tt = q.def === 'dim' ? t2 : t; const p = M.P3(tt, q.a, q.b, 0, 1); let resp;
      if (R.u() < p) resp = q.key; else if (R.u() < q.om) resp = 9; else {
        if (q.def === 'doble') { const alt = q.key === 1 ? 2 : 1; resp = R.u() < M.logis(1.5 * tt) * 0.8 ? alt : pick(q, R); } else resp = pick(q, R); }
      raw.push(resp); });
    RAW.push(raw); }
  const keyUsed = it.map(q => q.def === 'key' ? (q.key === 4 ? 3 : q.key + 1) : q.key);
  // en "doble" el ítem acierta con la clave; el distractor atrae a los altos
  RAW.forEach(raw => X.push(raw.map((r, j) => r === keyUsed[j] ? 1 : 0)));
  S.data = { it, RAW, X, keyUsed, th, N, k: it.length };
  analyze();
}
function pick(q, R) { // adivina: clave con prob .15, distractores según sus pesos
  if (R.u() < q.g) return q.key; const tot = M.sum(q.w); let u = R.u() * tot; for (let i = 0; i < 4; i++) { u -= q.w[i]; if (u <= 0 && q.w[i] > 0) return i + 1; } return q.w.findIndex(w => w > 0) + 1; }

function analyze() {
  const { it, RAW, X, N, k, keyUsed } = S.data;
  const tot = X.map(r => M.sum(r)), mX = M.mean(tot), vX = M.vari(tot), sdX = Math.sqrt(vX);
  const col = j => X.map(r => r[j]);
  const items = it.map((q, j) => { const x = col(j), p = M.mean(x), rest = tot.map((t, i) => t - x[i]), vj = M.vari(x);
    const om = RAW.filter(r => r[j] === 9).length / N; return { n: q.n, key: keyUsed[j], p, sd: Math.sqrt(vj), rt: M.cor(x, tot), rc: M.cor(x, rest), vj, om, def: q.def }; });
  const sumVj = M.sum(items.map(o => o.vj)), alpha = k / (k - 1) * (1 - sumVj / vX);
  items.forEach((o, j) => { const t2 = tot.map((t, i) => t - X[i][j]), v2 = M.vari(t2), s2 = sumVj - o.vj; o.aid = (k - 1) / (k - 2) * (1 - s2 / v2); });
  const odd = X.map(r => M.sum(r.filter((_, j) => j % 2 === 0))), even = X.map(r => M.sum(r.filter((_, j) => j % 2 === 1))), rh = M.cor(odd, even), sb = 2 * rh / (1 + rh);
  const se = sdX * Math.sqrt(1 - alpha);
  const omis = RAW.map(r => r.filter(v => v === 9).length), err = tot.map((a, i) => k - a - omis[i]), Xc = tot.map((a, i) => a - err[i] / 3), rAXc = M.cor(tot, Xc);
  const target = (0.8 * (1 - sb)) / (sb * (1 - 0.8));
  S.res = { items, tot, alpha, rh, sb, se, mX, sdX, rAXc, k, N };
  $('Cts_sum').innerHTML = L.readout([['α de Cronbach', f3(alpha)], ['Mitades par-impar r', f3(rh)], ['Spearman-Brown', f3(sb)], ['Media (DT) de X', `${f(mX)} (${f(sdX)})`], ['σ<sub>E</sub>', f(se)], ['r(A, X<sub>c</sub>)', f3(rAXc)]]);
  // histograma
  const cnt = [...Array(k + 1)].map((_, v) => tot.filter(t => t === v).length);
  L.plot('Cts_hist', () => ({ x: [-0.5, k + 0.5], y: [0, Math.max(...cnt) * 1.12], xl: 'ACIERTOS', yl: 'frecuencia', title: 'Aciertos en el test', rects: cnt.map((c, v) => ({ x0: v - .4, x1: v + .4, y0: 0, y1: c, col: v <= k / 3 ? C.pink : v <= 2 * k / 3 ? C.yel : C.mint, op: .85 })), xt: L.nice(0, k, 6).filter(t => Number.isInteger(t)) }));
  L.plot('Cts_map', () => ({ x: [0, 1], y: [Math.min(-.3, ...items.map(o => o.rc)) - .05, Math.max(.6, ...items.map(o => o.rc)) + .05], xl: 'p (más alto = más fácil para esta muestra)', yl: 'r corregida', title: 'Mapa de ítems', rects: [{ x0: .35, x1: 1, y0: .2, y1: Math.max(.6, ...items.map(o => o.rc)) + .05, col: C.mint, op: .1 }], hl: [{ y: .2, col: C.yel }, { y: 0 }, { y: -.1, col: C.pink }], vl: [{ x: .35, col: C.yel }], dots: items.map((o, j) => ({ x: o.p, y: o.rc, r: j === S.sel ? 7 : 4.5, col: o.rc < .15 ? C.pink : o.p < .35 ? C.yel : C.mint, lab: o.n, fs: 11 })) }));
  const bad = items.filter(o => o.rc < .15), worst = items.reduce((a, b) => b.rc < a.rc ? b : a), up = items.filter(o => o.aid > alpha + 1e-4);
  const mu0 = L.v('Cts_mu'), sd0 = L.v('Cts_sd');
  const ctx = `La media es ${f(mX, 1)} de ${k} aciertos (${L.pct(mX / k, 0)}): el test resulta ${mX / k > .7 ? 'fácil' : mX / k < .4 ? 'difícil' : 'de dificultad media'} <i>para esta muestra</i>${Math.abs(mu0) >= .3 ? `, que tiene un nivel ${mu0 < 0 ? 'bajo' : 'alto'} (media de θ = ${f(mu0, 1)})` : ''}${sd0 < .8 ? ` y es muy homogénea (DT de θ = ${f(sd0)}): eso baja α y las r corregidas aunque los ítems sean buenos` : ''}. `;
  $('Cts_say').innerHTML = `<b class="t">Diagnóstico rápido:</b> ${ctx}α = ${f(alpha)} (${alpha < .6 ? 'baja' : alpha < .7 ? 'mejorable' : alpha < .8 ? 'aceptable' : alpha < .9 ? 'buena' : 'muy alta: revisa redundancia'}). ${bad.length ? `Ítems que apenas discriminan: ${bad.map(o => o.n).join(', ')}.` : 'Todos los ítems discriminan al menos .15.'} ${up.length ? `Eliminar ${up.map(o => o.n).join(', ')} subiría alfa.` : 'Quitar cualquier ítem baja alfa.'} Para llegar a .80 desde ${f3(sb)} harían falta unos ${Math.ceil(target * k)} ítems paralelos (n = ${f(target)}). σ<sub>E</sub> = ${f(se)} aciertos: una persona con X = ${Math.round(mX)} tiene su puntuación verdadera, al 95 %, entre ${f(mX - 1.96 * se, 1)} y ${f(mX + 1.96 * se, 1)}.`;
  // tabla
  const band = r => r < -.1 ? ['revisar la plantilla', 'bad'] : r < .15 ? ['eliminar', 'bad'] : r < .2 ? ['revisar', ''] : r <= .3 ? ['mantener', 'ok'] : r <= .4 ? ['alto, mantener', 'ok'] : ['¿redundante?', ''];
  $('Cti_t').innerHTML = `<table class="n" id="Cti_tab"><thead><tr><th>Ítem</th><th>Clave</th><th>p<sub>j</sub></th><th>DT</th><th>r<sub>jX</sub></th><th>r corregida</th><th>α si se elimina</th><th>Omisión</th><th>hardFlag</th><th>pBisFlag</th><th>Decisión</th></tr></thead><tbody>${items.map((o, j) => { const [d, cl] = band(o.rc); return `<tr data-j="${j}" class="${j === S.sel ? 'hi' : cl}" style="cursor:pointer" tabindex="0"><td><b>${o.n}</b>${o.def ? ' ⚑' : ''}</td><td>${o.key}</td><td>${f(o.p)}</td><td>${f(o.sd)}</td><td>${f(o.rt)}</td><td>${f(o.rc)}</td><td${o.aid > alpha ? ' class="p"' : ''}>${f3(o.aid)}</td><td>${L.pct(o.om, 0)}</td><td>${o.p < .35 ? 'X' : ''}</td><td>${o.rc < .2 ? 'X' : ''}</td><td>${d}</td></tr>`; }).join('')}</tbody></table>`;
  L.qsa('#Cti_tab tbody tr').forEach(tr => { const h = () => { S.sel = +tr.dataset.j; analyze(); L.jump('tct_distr'); }; tr.onclick = h; tr.onkeydown = e => { if (e.key === 'Enter') h(); }; });
  distr();
}
function distr() {
  const { RAW, X, it, k } = S.data, j = Math.min(S.sel, it.length - 1), o = S.res.items[j], tot = S.res.tot;
  const g = tot.map(t => t <= k / 3 ? 0 : t <= 2 * k / 3 ? 1 : 2), ng = [0, 1, 2].map(x => g.filter(v => v === x).length);
  const opts = [1, 2, 3, 4, 9], cnt = opts.map(v => RAW.filter(r => r[j] === v).length);
  const pct = opts.map(v => [0, 1, 2].map(x => ng[x] ? 100 * RAW.filter((r, i) => g[i] === x && r[j] === v).length / ng[x] : 0));
  const colr = v => v === o.key ? C.mint : v === 9 ? C.gray : [C.red, C.blue, C.yel, '#e8e8e8'][v - 1];
  L.plot('Ctd_bar', () => ({ x: [0.4, 5.6], y: [0, S.data.N * 1.05], xt: [1, 2, 3, 4, 5], xf: t => ['', '1', '2', '3', '4', '9'][t], xl: 'Respuesta', yl: 'Frecuencia', title: `barplot(table(${o.n}))`, rects: cnt.map((c, i) => ({ x0: i + .65, x1: i + 1.35, y0: 0, y1: c, col: colr(opts[i]), lab: c })) }));
  L.plot('Ctd_pd', () => ({ x: [0.8, 3.2], y: [0, 100], xt: [1, 2, 3], xf: t => ['', 'bajo', 'medio', 'alto'][t], xl: 'GRUPO', yl: '%', title: `Item ${j + 1} (${o.n}) · clave ${o.key}`, series: opts.map((v, i) => ({ pts: pct[i].map((y, x) => [x + 1, y]), col: colr(v), w: v === o.key ? 3.6 : 2, lab: v === 9 ? 'omite' : String(v) })), dots: opts.flatMap((v, i) => pct[i].map((y, x) => ({ x: x + 1, y, r: 3.5, col: colr(v) }))) }));
  const rows = opts.map((v, i) => { const xv = RAW.map(r => r[j] === v ? 1 : 0); const rr = M.sum(xv) > 0 && M.sum(xv) < xv.length ? M.cor(xv, tot) : NaN; return { cells: [v === 9 ? 'omisión (9)' : v + (v === o.key ? ' (clave)' : ''), cnt[i], f(cnt[i] / S.data.N), f(pct[i][0], 1) + ' %', f(pct[i][2], 1) + ' %', f((pct[i][2] - pct[i][0]) / 100), f(rr)], cls: v === o.key ? 'ok' : '' }; });
  $('Ctd_tab').innerHTML = L.table(['Opción', 'n', 'Proporción', '% grupo bajo', '% grupo alto', 'Alto − bajo', 'r con X'], rows, 'n');
  const kp = pct[opts.indexOf(o.key)], rising = opts.filter(v => v !== o.key && v !== 9 && pct[opts.indexOf(v)][2] > pct[opts.indexOf(v)][0] + 3), dead = opts.filter(v => v !== o.key && v !== 9 && cnt[opts.indexOf(v)] < S.data.N * 0.02);
  let msg = `La clave pasa del ${f(kp[0], 0)} % (grupo bajo) al ${f(kp[2], 0)} % (alto). `;
  if (o.rc < -.1) msg += 'La r corregida es negativa: casi seguro que la clave de la plantilla está mal (revísala). ';
  if (rising.length) msg += `El distractor ${rising.join(', ')} también sube con el nivel: los que saben lo eligen, como una «falsa alarma» de los expertos; posible doble clave o enunciado ambiguo. `;
  if (dead.length) msg += `Nadie elige la opción ${dead.join(', ')}: distractor inútil, que hace el ítem más fácil de adivinar. `;
  if (o.om > .3) msg += `Mucha omisión (${L.pct(o.om, 0)}): ítem difícil o no alcanzado por falta de tiempo. `;
  if (o.p > .85) msg += 'Muy fácil para esta muestra: discrimina poco porque casi todos aciertan. ';
  if (o.p < .35) msg += 'Difícil para esta muestra (hardFlag). Antes de decir que el ítem es difícil «en sí», piensa si la muestra tiene poco nivel: mira su b en TRI o compáralo con otra muestra. ';
  if (o.def === 'dim') msg += 'Este ítem mide otra dimensión: su r corregida es casi 0 aunque el ítem «funcione» bien en sí mismo. ';
  $('Ctd_say').innerHTML = `<b class="t">${o.n}:</b> ${msg}`;
}
['Cts_n', 'Cts_k', 'Cts_a', 'Cts_b', 'Cts_sb', 'Cts_om', 'Cts_g', 'Cts_mu', 'Cts_sd'].forEach(id => { $(id).addEventListener('input', () => L.show(id)); $(id).addEventListener('change', simulate); });
$('Cts_pre').onchange = () => { $('Cts_own').style.display = $('Cts_pre').value === 'own' ? 'block' : 'none'; simulate(); };
$('Cts_def').onchange = () => { S.sel = $('Cts_def').value ? 99 : 0; simulate(); if ($('Cts_def').value) { S.sel = S.data.k - 1; analyze(); } };
$('Cts_go').onclick = simulate;
$('Cts_own').style.display = 'none'; L.show('Cts_n', 'Cts_k', 'Cts_a', 'Cts_b', 'Cts_sb', 'Cts_om', 'Cts_g', 'Cts_mu', 'Cts_sd');
simulate();

/* ---------- fiabilidad y error típico ---------- */
$('tct_fiab').innerHTML = `<h3>Fiabilidad y error típico de medida (diap. 23–27 y 40)</h3>
<p>La fiabilidad es la correlación entre las puntuaciones de dos formas paralelas, y también la proporción de varianza observada que es verdadera. El error típico de medida indica cuánto se aleja X de V en promedio.</p>
<div class="grid"><div class="ctl">
${L.sl('Ctf_s', 'DT observada σ<sub>X</sub>', 0.5, 15, 0.01, 2.99)}
${L.sl('Ctf_r', 'Fiabilidad ρ<sub>XX′</sub>', 0, 0.99, 0.001, 0.71, 3)}
${L.sl('Ctf_x', 'Puntuación observada X', 0, 40, 1, 12, 0)}
<label for="Ctf_z">Confianza</label><select id="Ctf_z"><option value="1.645">90 %</option><option value="1.96" selected>95 %</option><option value="2.576">99 %</option></select>
<div class="btns"><button type="button" id="Ctf_p1">Guía: σ<sub>X</sub> = 2.99, α = .71</button><button type="button" id="Ctf_p2">Diap. 40: ρ = .90</button><button type="button" id="Ctf_p3">Diap. 40: ρ = 0</button></div>
</div><div>
<div class="f" id="Ctf_f"></div>${L.svg('Ctf_g', 180, 'Intervalo para la puntuación verdadera')}
<div class="read">${L.readout([['σ<sub>E</sub>', '', 'Ctf_se'], ['σ²<sub>V</sub>', '', 'Ctf_vv'], ['σ²<sub>E</sub>', '', 'Ctf_ve'], ['Intervalo para V', '', 'Ctf_iv']])}</div>
<ul class="if" id="Ctf_i"></ul></div></div>`;
function fiab() {
  L.show('Ctf_s', 'Ctf_r', 'Ctf_x'); const s = L.v('Ctf_s'), r = L.v('Ctf_r'), x = L.v('Ctf_x'), z = +$('Ctf_z').value, se = s * Math.sqrt(1 - r), vx = s * s;
  $('Ctf_se').textContent = f(se); $('Ctf_vv').textContent = f(r * vx); $('Ctf_ve').textContent = f(vx - r * vx); $('Ctf_iv').textContent = `${f(x - z * se, 1)} – ${f(x + z * se, 1)}`;
  L.tex($('Ctf_f'), `\\rho_{XX'}=\\frac{\\sigma^2_V}{\\sigma^2_X}=\\frac{${f(r * vx)}}{${f(vx)}}=${f3(r)}\\qquad \\sigma_E=\\sigma_X\\sqrt{1-\\rho_{XX'}}=${f(s)}\\sqrt{1-${f3(r)}}=\\mathbf{${f(se)}}`);
  L.plot('Ctf_g', () => ({ x: [x - 4 * s, x + 4 * s], y: [0, 1], yt: false, rects: [{ x0: x - z * se, x1: x + z * se, y0: 0, y1: 1, col: C.pink, op: .3 }], series: [{ pts: M.seq(-4, 4, .05).map(u => [x + u * se, Math.exp(-u * u / 2) * .9]), col: C.sky, w: 2.6 }], vl: [{ x, col: C.yel, lab: 'X', dash: '0', w: 2 }], xl: 'puntuación' }));
  $('Ctf_i').innerHTML = [`Si la fiabilidad sube, σ<sub>E</sub> baja: con ρ = 1 no hay error y con ρ = 0 todo es error (σ<sub>E</sub> = σ<sub>X</sub>, como en la diapositiva 40: 9.65).`, `De la varianza observada, un ${Math.round(r * 100)} % es verdadera y un ${Math.round((1 - r) * 100)} % es error.`, r < .7 ? 'Por debajo de .70: insuficiente incluso para investigación.' : r < .9 ? 'Aceptable para investigación o grupos; para decisiones individuales conviene .90 o más.' : 'Alta: válida para decisiones individuales.', 'La TCT asume la misma precisión para todos; en TRI el error cambia con θ.'].map(x => `<li>${x}</li>`).join('');
}
L.bind(['Ctf_s', 'Ctf_r', 'Ctf_x', 'Ctf_z'], fiab);
$('Ctf_p1').onclick = () => { $('Ctf_s').value = 2.99; $('Ctf_r').value = .71; $('Ctf_x').value = 12; fiab(); };
$('Ctf_p2').onclick = () => { $('Ctf_s').value = 9.65; $('Ctf_r').value = .9; $('Ctf_x').value = 30; fiab(); };
$('Ctf_p3').onclick = () => { $('Ctf_s').value = 9.65; $('Ctf_r').value = 0; $('Ctf_x').value = 30; fiab(); };
fiab();

/* ---------- X frente a V ---------- */
$('tct_xv').innerHTML = `<h3>Puntuación observada frente a verdadera (diap. 27)</h3>
<p>Simulación de un examen de 1000 estudiantes con distinta fiabilidad. Se aprueba con X &gt; 20: cuanto menor es la fiabilidad, más personas quedan mal clasificadas (en la diapositiva, 8 %, 16 % y 23 % con r<sub>XX</sub> = .88, .62 y .32). Aquí los porcentajes salen algo distintos porque dependen de cuántas personas tengan su V cerca del corte: es otra característica de la muestra.</p>
<div class="grid"><div class="ctl">${L.sl('Ctx_r', 'Fiabilidad', 0.05, 0.99, 0.01, 0.88)}${L.sl('Ctx_c', 'Corte de aprobado', 10, 30, 1, 20, 0)}<div class="btns"><button type="button" id="Ctx_n">Nueva muestra</button></div></div><div>
${L.svg('Ctx_g', 340, 'Dispersión de V y X')}
<div class="read">${L.readout([['Mal clasificados', '', 'Ctx_e'], ['Aprueban sin merecerlo (FA)', '', 'Ctx_fa'], ['Suspenden mereciendo aprobar (E)', '', 'Ctx_om'], ['r(X, V)', '', 'Ctx_rr']])}</div>
<div class="tdsbox"><b class="t">En lenguaje TDS:</b> la «señal» es saber lo suficiente (V &gt; corte). Aprobar sin saber es una falsa alarma y suspender sabiendo, una omisión. La fiabilidad hace de d′: cuanto más baja, más solapamiento y más errores en las dos direcciones.</div>
<p class="note">Simulación ilustrativa: V ~ N(20, 4) y E con la varianza que da la fiabilidad elegida.</p></div></div>`;
let seed = 7;
function xv() {
  L.show('Ctx_r', 'Ctx_c'); const r = L.v('Ctx_r'), cut = L.v('Ctx_c'), R = M.rng(seed), sv = 4, se = sv * Math.sqrt((1 - r) / r);
  const P = [...Array(1000)].map(() => { const v = 20 + sv * R.n(); return [v, v + se * R.n()]; });
  const fa = P.filter(p => p[1] > cut && p[0] <= cut).length, om = P.filter(p => p[1] <= cut && p[0] > cut).length;
  $('Ctx_e').textContent = L.pct((fa + om) / 1000, 0); $('Ctx_fa').textContent = fa; $('Ctx_om').textContent = om; $('Ctx_rr').textContent = f(M.cor(P.map(p => p[0]), P.map(p => p[1])));
  L.plot('Ctx_g', () => ({ x: [5, 35], y: [0, 40], xl: 'V (verdadera)', yl: 'X (observada)', vl: [{ x: cut, col: C.yel }], hl: [{ y: cut, col: C.yel }], dots: P.map(p => ({ x: p[0], y: Math.max(0, Math.min(40, p[1])), r: 2.2, col: (p[1] > cut) === (p[0] > cut) ? C.sky : C.pink, op: .7, stroke: 'none' })) }));
}
L.bind(['Ctx_r', 'Ctx_c'], xv); $('Ctx_n').onclick = () => { seed++; xv(); }; xv();

/* ---------- Spearman-Brown ---------- */
$('tct_sb').innerHTML = `<h3>Fiabilidad y longitud: Spearman-Brown (diap. 28–33)</h3>
<div class="grid"><div class="ctl">
${L.sl('Ctb_r', 'Fiabilidad actual ρ', 0.05, 0.95, 0.001, 0.68, 3)}
${L.sl('Ctb_n', 'Factor n', 0.25, 8, 0.05, 2)}
${L.sl('Ctb_k', 'Ítems actuales J', 2, 60, 1, 6, 0)}
${L.sl('Ctb_g', 'Fiabilidad deseada', 0.5, 0.98, 0.005, 0.9, 3)}
<div class="btns"><button type="button" id="Ctb_p1">Diap. 32: .68 → .90</button><button type="button" id="Ctb_p2">Guía: mitades .607</button><button type="button" id="Ctb_p3">Guía: .755 → .80</button></div>
</div><div>
<div class="f" id="Ctb_f"></div>${L.svg('Ctb_gr', 280, 'Curva de Spearman-Brown')}
<div class="read">${L.readout([['ρ con n', '', 'Ctb_rn'], ['n necesario', '', 'Ctb_nn'], ['Ítems J′ = n·J', '', 'Ctb_jj']])}</div>
<ul class="if" id="Ctb_i"></ul>
<pre class="codigo"><code>spearman.brown(Pearson_mitades, 2, "n")  # 0.755134
veces &lt;- spearman.brown(0.755134, 0.8, "r")
veces$n.new * nitems  # necesitaríamos 19 ítems</code></pre></div></div>`;
function sbf() {
  L.show('Ctb_r', 'Ctb_n', 'Ctb_k', 'Ctb_g'); const r = L.v('Ctb_r'), n = L.v('Ctb_n'), J = L.v('Ctb_k'), g = L.v('Ctb_g'), rn = n * r / (1 + (n - 1) * r), nn = g * (1 - r) / (r * (1 - g));
  $('Ctb_rn').textContent = f3(rn); $('Ctb_nn').textContent = f3(nn); $('Ctb_jj').textContent = `${f(nn * J, 1)} → ${Math.ceil(nn * J - 1e-9)}`;
  L.tex($('Ctb_f'), `\\rho_{nn}=\\frac{n\\,\\rho_{XX'}}{1+(n-1)\\rho_{XX'}}=\\frac{${f(n)}\\cdot${f3(r)}}{1+${f(n - 1)}\\cdot${f3(r)}}=\\mathbf{${f3(rn)}}\\qquad n=\\frac{\\rho_{nn}(1-\\rho_{XX'})}{\\rho_{XX'}(1-\\rho_{nn})}=\\mathbf{${f3(nn)}}`);
  const ns = M.seq(0.25, 8, 0.05);
  L.plot('Ctb_gr', () => ({ x: [0, 8], y: [0, 1], xl: 'n (veces la longitud)', yl: 'fiabilidad', series: [{ pts: ns.map(m => [m, m * r / (1 + (m - 1) * r)]), col: C.sky, w: 3 }], hl: [{ y: g, col: C.yel, lab: 'deseada' }], vl: [{ x: 1, col: C.mut, lab: 'actual' }, ...(nn <= 8 ? [{ x: nn, col: C.yel }] : [])], dots: [{ x: n, y: rn, lab: f3(rn) }] }));
  $('Ctb_i').innerHTML = [`Duplicar el test no duplica la fiabilidad: ${f3(r)} → ${f3(2 * r / (1 + r))}. Cada ítem nuevo aporta menos (rendimientos decrecientes).`, `Para pasar de ${f3(r)} a ${f3(g)} hay que multiplicar la longitud por ${f(nn)}: de ${J} a unos ${Math.ceil(nn * J - 1e-9)} ítems. En la diapositiva 32 (test de incomunicación familiar, 6 ítems): n = 4.24, así que 5 formas, 30 ítems.`, 'Supuesto: los ítems añadidos son paralelos a los que ya hay.', 'Dos mitades: la correlación entre mitades es la fiabilidad de medio test, por eso se corrige con n = 2 (pares e impares en el script).'].map(x => `<li>${x}</li>`).join('');
}
L.bind(['Ctb_r', 'Ctb_n', 'Ctb_k', 'Ctb_g'], sbf);
$('Ctb_p1').onclick = () => { $('Ctb_r').value = .68; $('Ctb_n').value = 4.25; $('Ctb_k').value = 6; $('Ctb_g').value = .9; sbf(); };
$('Ctb_p2').onclick = () => { $('Ctb_r').value = .607; $('Ctb_n').value = 2; $('Ctb_k').value = 8; $('Ctb_g').value = .8; sbf(); };
$('Ctb_p3').onclick = () => { $('Ctb_r').value = .755; $('Ctb_n').value = 1.3; $('Ctb_k').value = 15; $('Ctb_g').value = .8; sbf(); };
sbf();

/* ---------- alfa ---------- */
$('tct_alfa').innerHTML = `<h3>Alfa de Cronbach y omega (diap. 34–39)</h3>
<p>Alfa indica la covariación media entre los ítems y depende de la longitud del test. No es un indicador de unidimensionalidad: los casos 2 y 3 de las diapositivas tienen el mismo alfa con estructuras muy distintas.</p>
<div class="grid"><div class="ctl">
${L.seg('Cta_c', [['1', 'Caso 1'], ['2', 'Caso 2'], ['3', 'Caso 3']], '2')}
${L.sl('Cta_r', 'Correlación entre ítems', 0, 0.9, 0.01, 0.15)}
${L.sl('Cta_k', 'Número de ítems k', 3, 30, 1, 9, 0)}
</div><div>
<div class="two"><div class="scroll" id="Cta_m"></div>${L.svg('Cta_g', 240, 'Alfa según k')}</div>
<div class="f" id="Cta_f"></div><div class="say" id="Cta_s"></div></div></div>
<h4 style="margin-top:18px">Coeficiente omega (diap. 38)</h4>
<p>Para tests unidimensionales, con los pesos factoriales sin estandarizar λ<sub>j</sub> y las varianzas de los ítems σ²<sub>j</sub>:</p>
<div class="f" id="Cto_f"></div>
<p class="note">Con los 11 ítems de la diapositiva 38. En el test de cálculo (diap. 39): α = .71, dos mitades .76, omega = .72 (con <code>semTools::reliability()</code>).</p>`;
function alfa() {
  L.show('Cta_r', 'Cta_k'); const cs = L.segVal('Cta_c'), r = L.v('Cta_r'); let k = L.v('Cta_k');
  if (cs === '3') k = Math.max(3, Math.round(k / 3) * 3);
  const R = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => i === j ? 1 : cs === '1' ? 0 : cs === '2' ? r : (Math.floor(i / 3) === Math.floor(j / 3) ? r : 0)));
  const tot = M.sum(R.flat()), a = k / (k - 1) * (1 - k / tot), rbar = (tot - k) / (k * (k - 1));
  $('Cta_m').innerHTML = k <= 12 ? `<table class="n" style="font-size:12px"><tbody>${R.map(row => `<tr>${row.map(v => `<td style="background:rgba(127,227,196,${(v * 0.7).toFixed(2)});text-align:center;padding:3px">${v === 1 ? 1 : f(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<p class="note">Matriz de ${k} × ${k}.</p>`;
  L.tex($('Cta_f'), `\\alpha=\\frac{k}{k-1}\\left(1-\\frac{\\sum\\sigma^2_j}{\\sigma^2_X}\\right)=\\frac{${k}}{${k - 1}}\\left(1-\\frac{${k}}{${f(tot)}}\\right)=\\mathbf{${f3(a)}}\\qquad \\bar r=${f3(rbar)}`);
  const ks = M.seq(3, 30, 1);
  L.plot('Cta_g', () => ({ x: [3, 30], y: [0, 1], xl: 'k', yl: 'α', series: [{ pts: ks.map(m => [m, m * rbar / (1 + (m - 1) * rbar)]), col: C.sky, w: 2.6 }], hl: [{ y: .7, col: C.yel }], dots: [{ x: k, y: a, lab: f3(a) }] }));
  $('Cta_s').innerHTML = `<b class="t">${cs === '1' ? 'Caso 1' : cs === '2' ? 'Caso 2' : 'Caso 3'}:</b> ${cs === '1' ? 'ítems sin relación: α = 0 por muchos ítems que se añadan.' : cs === '2' ? 'todos los ítems se relacionan igual: un único factor.' : 'tres grupos de ítems que no se relacionan entre sí: tres factores.'} Con k = 9 y r = .15 en el caso 2, o r = .60 dentro de cada grupo en el caso 3, la suma de la matriz es 19.8 en los dos y el alfa sale igual (.614). Por eso alfa no indica unidimensionalidad. Valores muy altos pueden indicar redundancia.`;
}
L.onSeg('Cta_c', v => { if (v === '3') $('Cta_r').value = .6; if (v === '2') $('Cta_r').value = .15; alfa(); }); L.bind(['Cta_r', 'Cta_k'], alfa); alfa();
const lam = [0.190, 0.214, 0.180, 0.194, 0.241, 0.288, 0.273, 0.222, 0.226, 0.211, 0.248], sdi = [0.408, 0.484, 0.493, 0.417, 0.463, 0.500, 0.444, 0.456, 0.471, 0.497, 0.494];
const sl = M.sum(lam), th = M.sum(sdi.map((s, i) => s * s - lam[i] ** 2)), om = sl * sl / (sl * sl + th);
L.tex($('Cto_f'), `\\omega=\\frac{(\\sum\\lambda_j)^2}{(\\sum\\lambda_j)^2+\\sum(\\sigma^2_j-\\lambda_j^2)}=\\frac{${f3(sl)}^2}{${f3(sl)}^2+${f3(th)}}=\\mathbf{${f3(om)}}`);

/* ---------- corrección del azar ---------- */
$('tct_azar').innerHTML = `<h3>Corrección del azar</h3>
<div class="grid"><div class="ctl">
${L.sl('Ctz_n', 'Ítems del test', 5, 60, 1, 15, 0)}${L.sl('Ctz_a', 'Aciertos A', 0, 15, 1, 10, 0)}${L.sl('Ctz_e', 'Errores E', 0, 15, 1, 3, 0)}${L.sl('Ctz_k', 'Opciones por ítem k', 2, 6, 1, 4, 0)}
</div><div>
<div class="f" id="Ctz_f"></div>
<div class="read">${L.readout([['Omisiones O', '', 'Ctz_o'], ['X<sub>c</sub>', '', 'Ctz_x'], ['Aciertos esperados adivinando todo', '', 'Ctz_g']])}</div>
<ul class="if"><li>Se supone que por cada k − 1 errores hubo un acierto por suerte.</li><li>Las omisiones no restan: en esperanza, adivinar da 0 puntos netos.</li><li>En el script, <code>PUNT_CORREGIDA &lt;- ACIERTOS - (1/(k-1))*ERRORES</code> y <code>cor(ACIERTOS, PUNT_CORREGIDA)</code> = .98: casi no cambia el orden de las personas.</li><li>Más opciones: se resta menos por cada error.</li></ul>
</div></div>`;
function azar() { const n = L.v('Ctz_n'); $('Ctz_a').max = n; $('Ctz_e').max = n; let A = Math.min(L.v('Ctz_a'), n), E = Math.min(L.v('Ctz_e'), n - A); $('Ctz_a').value = A; $('Ctz_e').value = E; const k = L.v('Ctz_k'); L.show('Ctz_n', 'Ctz_a', 'Ctz_e', 'Ctz_k');
  const xc = A - E / (k - 1); $('Ctz_o').textContent = n - A - E; $('Ctz_x').textContent = f(xc); $('Ctz_g').textContent = f(n / k, 1);
  L.tex($('Ctz_f'), `X_c=A-\\frac{E}{k-1}=${A}-\\frac{${E}}{${k - 1}}=\\mathbf{${f(xc)}}`); }
L.bind(['Ctz_n', 'Ctz_a', 'Ctz_e', 'Ctz_k'], azar); azar();

/* ---------- cambio real ---------- */
$('tct_cambio').innerHTML = `<h3>Aplicación del error típico: ¿ha cambiado de verdad? (diap. 41)</h3>
<p>Ejemplo «Incomunicación familiar» (1200 padres y madres): fiabilidad .68, varianza 13.50. Un padre puntúa 24 antes del entrenamiento y 18 después. ¿La diferencia supera lo que explicaría el error de medida?</p>
<div class="grid"><div class="ctl">${L.num('Ctk_r', 'Fiabilidad', 0.68, 0.01, 0, 0.99)}${L.num('Ctk_v', 'Varianza de X', 13.5, 0.1, 0.1)}${L.num('Ctk_1', 'Puntuación antes', 24, 1)}${L.num('Ctk_2', 'Puntuación después', 18, 1)}${L.num('Ctk_z', 'z crítico (unilateral, .95)', 1.645, 0.001)}</div><div>
<div class="f" id="Ctk_f"></div><div class="say" id="Ctk_s"></div>
<p class="note">El error típico de la diferencia entre dos puntuaciones con el mismo error es σ<sub>E</sub>·√2.</p></div></div>`;
function cambio() { const r = L.v('Ctk_r'), v = L.v('Ctk_v'), a = L.v('Ctk_1'), b = L.v('Ctk_2'), zc = L.v('Ctk_z'); const se = Math.sqrt(v) * Math.sqrt(1 - r), sd = se * Math.SQRT2, z = (a - b) / sd;
  L.tex($('Ctk_f'), `\\sigma_E=\\sqrt{${f(v)}}\\sqrt{1-${f(r)}}=${f3(se)}\\qquad z=\\frac{X_1-X_2}{\\sigma_E\\sqrt2}=\\frac{${a}-${b}}{${f3(sd)}}=\\mathbf{${f(z)}}`);
  $('Ctk_s').innerHTML = `<b class="t">Decisión:</b> z = ${f(z)} ${Math.abs(z) > zc ? `&gt; ${zc}: se rechaza H0, el cambio es mayor que el que explicaría el error de medida.` : `≤ ${zc}: no se puede afirmar que haya un cambio real.`} En la diapositiva la decisión es rechazar H0.`; }
L.bind(['Ctk_r', 'Ctk_v', 'Ctk_1', 'Ctk_2', 'Ctk_z'], cambio); cambio();
});
