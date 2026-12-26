/* Simuladores. HERR[id] = {t, d, html(), up(raíz), act:{}} */
const HERR = {};
const mem = {}; // estado que no hace falta guardar

/* Dos grupos: solape, potencia y repetición del estudio (también en la portada) */
HERR['sim-dos'] = {
  t: 'Diferencia entre dos grupos', d: 'Mueve el efecto y la muestra, y repite el estudio para ver cuántas veces lo detectas.',
  html: () => `<div class="tool"><div>${sl('sd-d', 'Tamaño del efecto (d)', 0, 2, .05, .5)}${sl('sd-n', 'Personas por grupo', 5, 150, 1, 30)}<div class="btns">${btn('uno', 'Repetir el estudio')}${btn('cien', '100 veces', 'sec')}</div></div><div><div class="ch" id="sd-g"></div><div id="sd-r" class="res" aria-live="polite"></div></div></div>`,
  up(r) { mem.dos = { ok: 0, k: 0, x: null }; this.pinta(r); },
  pinta(r) {
    const d = V('sd-d'), n = V('sd-n'), M = mem.dos, ho = !!r.closest('.hero'), c1 = ho ? '#b9c4ff' : 'var(--azul)', c2 = ho ? '#ff8593' : 'var(--rojo)';
    graf($('#sd-g', r), w => {
      const h = Math.max(230, Math.min(330, w * .5)), b = h - 62, X = esc1(-3.4, 5.2, 4, w - 4), Y = v => b - v / .4 * (b - 40), cur = m => { let p = ''; for (let z = -3.4; z <= 3.4; z += .1) p += `${p ? 'L' : 'M'}${X(m + z).toFixed(1)},${Y(S.phi(z)).toFixed(1)}`; return p; };
      const area = (m, c) => `<path d="${cur(m)}L${X(m + 3.4)},${b}L${X(m - 3.4)},${b}Z" fill="${c}" fill-opacity=".34"/><path d="${cur(m)}" fill="none" stroke="${c}" stroke-width="3"/>`;
      let p = ''; if (M.x) { const R = S.rng(9); M.x.forEach((g, i) => g.forEach(v => p += pt(X(Math.max(-3.3, Math.min(5.1, v))), b + 14 + i * 24 + 10 * R.u(), 3.6, i ? c2 : c1, '', 'fill-opacity=".85"'))); }
      return svg(w, h, `Dos distribuciones separadas ${d} desviaciones típicas`, area(0, c1) + area(d, c2) + ln(X(0), Y(.4), X(0), b, c1, 1.5, 'stroke-dasharray="4 4"') + ln(X(d), Y(.4), X(d), b, c2, 1.5, 'stroke-dasharray="4 4"') + tx(X(0) - 8, 22, 'Control', 'end', 'txt', 'font-size="16" font-weight="700"') + tx(X(d) + 8, 22, 'Taller', 'start', 'txt', 'font-size="16" font-weight="700"') + p + (M.x ? '' : tx(w / 2, b + 34, 'Pulsa «Repetir el estudio» para sacar una muestra', 'middle', ho ? 'txt' : 'txm')));
    });
    $('#sd-r', r).innerHTML = kpi([[pct(S.pw.t2(d, n, n)), 'potencia (α = .05)'], [pct(S.pnorm(d / Math.SQRT2)), 'de las veces, alguien de Taller supera a alguien de Control'], [pct(2 * S.pnorm(-d / 2)), 'de solape entre curvas']]) + (M.t ? `<p>${M.t}</p>` : '');
  },
  corre(k) { const d = V('sd-d'), n = V('sd-n'), M = mem.dos, R = mem.r || (mem.r = S.rng(Date.now())); let T; for (let i = 0; i < k; i++) { const x = Array.from({ length: n }, R.n), y = Array.from({ length: n }, () => d + R.n()), sp = Math.sqrt((S.vari(x) + S.vari(y)) / 2), t = (S.mean(y) - S.mean(x)) / (sp * Math.sqrt(2 / n)), p = S.pt2(t, 2 * n - 2); M.k++; if (p < .05) M.ok++; T = { x, y, t, p, d: (S.mean(y) - S.mean(x)) / sp }; } M.x = [T.x, T.y]; M.t = `Último estudio: <i>d</i> observada = ${f(T.d)}, <i>p</i> ${pv(T.p)}. Significativos: ${M.ok} de ${M.k} (${pct(M.ok / M.k)}).${d === 0 ? ' Con d = 0 todos son falsos positivos.' : ''}`; },
  act: { uno(r) { HERR['sim-dos'].corre(1); HERR['sim-dos'].pinta(r); }, cien(r) { HERR['sim-dos'].corre(100); HERR['sim-dos'].pinta(r); } }
};

/* Cobertura del intervalo de confianza */
HERR['sim-ic'] = {
  t: 'Qué significa un IC del 95 %', d: 'Cada línea es un estudio distinto de la misma población. Cuenta cuántos intervalos no contienen la media real.',
  html: () => `<div class="tool"><div>${sl('ic-n', 'Personas por estudio', 5, 200, 1, 25)}${sel('ic-c', 'Nivel de confianza', [['80', '80 %'], ['90', '90 %'], ['95', '95 %'], ['99', '99 %']], '95')}<div class="btns">${btn('mas', 'Otros 50 estudios')}</div><p class="nota">Media real: 50. Desviación típica: 10. En coral, los intervalos que fallan.</p></div><div><div class="ch" id="ic-g"></div><div id="ic-r" class="res" aria-live="polite"></div></div></div>`,
  up(r) { mem.ic = { k: 0, ok: 0 }; this.act.mas(r); },
  act: { mas(r) {
    const n = V('ic-n'), c = +V('ic-c') / 100, R = mem.r || (mem.r = S.rng(77)), q = S.qt(1 - (1 - c) / 2, n - 1), M = mem.ic, L = Array.from({ length: 50 }, () => { const x = Array.from({ length: n }, () => 50 + 10 * R.n()), m = S.mean(x), e = q * S.sd(x) / Math.sqrt(n); return [m - e, m, m + e]; });
    const mal = L.filter(l => l[0] > 50 || l[2] < 50).length; M.k += 50; M.ok += 50 - mal; const am = Math.max(4, ...L.map(l => Math.max(Math.abs(l[0] - 50), Math.abs(l[2] - 50))));
    graf($('#ic-g', r), w => { const h = 380, X = esc1(50 - am, 50 + am, 8, w - 8); return svg(w, h, '50 intervalos de confianza', ln(X(50), 6, X(50), h - 26, 'var(--ink)', 1.5) + L.map((l, i) => { const y = 10 + i * 6.8, m = l[0] > 50 || l[2] < 50; return ln(X(l[0]), y, X(l[2]), y, m ? 'var(--rojo)' : 'var(--azul)', m ? 3.2 : 1.8) + pt(X(l[1]), y, 2.6, m ? 'var(--rojo)' : 'var(--azul)'); }).join('') + ejeX(X, 50 - am, 50 + am, h - 26)); });
    $('#ic-r', r).innerHTML = kpi([[mal + ' de 50', 'fallan en esta tanda'], [pct(M.ok / M.k, 1), `aciertan en ${M.k} estudios`], [f(2 * q * 10 / Math.sqrt(n), 1), 'puntos de anchura aproximada']]) + '<p>El porcentaje describe al procedimiento. Un intervalo concreto ya acertó o falló, y no puedes saber cuál es tu caso.</p>';
  } }
};

/* Distribución de los valores p */
HERR['sim-p'] = {
  t: 'El baile de los valores p', d: '2000 estudios idénticos. Mira cuánto cambia el valor p y qué pasa con el efecto cuando la potencia es baja.',
  html: () => `<div class="tool"><div>${sl('sp-d', 'Efecto real (d)', 0, 1.2, .05, .4)}${sl('sp-n', 'Personas por grupo', 5, 150, 1, 25)}<p class="nota">La barra coral reúne los estudios con <i>p</i> &lt; .05.</p></div><div><div class="ch" id="sp-g"></div><div id="sp-r" class="res" aria-live="polite"></div></div></div>`,
  up(r) {
    const d = V('sp-d'), n = V('sp-n'), R = S.rng(5), c = Array(20).fill(0), v = 2 * n - 2, tc = S.qt(.975, v); let ex = 0, k = 0; const obs = [];
    // la media y la varianza muestrales se generan con su distribución exacta: normal y ji cuadrado (Wilson-Hilferty)
    for (let i = 0; i < 2000; i++) { const s = Math.sqrt(Math.max(.02, (1 - 2 / (9 * v) + R.n() * Math.sqrt(2 / (9 * v))) ** 3)), o = (d + R.n() * Math.sqrt(2 / n)) / s, t = o / Math.sqrt(2 / n), p = S.pt2(t, v); c[Math.min(19, Math.floor(p * 20))]++; if (Math.abs(t) > tc) { k++; ex += Math.abs(o); } }
    graf($('#sp-g', r), w => { const h = 250, X = esc1(0, 1, 10, w - 10), Y = esc1(0, Math.max(...c), h - 44, 24); return svg(w, h, 'Histograma de valores p', c.map((q, i) => `<rect x="${(X(i / 20) + 1).toFixed(1)}" y="${Y(q).toFixed(1)}" width="${(X(.05) - X(0) - 2).toFixed(1)}" height="${(h - 44 - Y(q)).toFixed(1)}" rx="2" fill="${i ? 'var(--azul)' : 'var(--rojo)'}"><title>p de ${f0(i / 20)} a ${f0((i + 1) / 20)}: ${q} estudios</title></rect>`).join('') + ejeX(X, 0, 1, h - 44) + tx(w - 10, h - 6, 'Valor p', 'end', 'txt')); });
    $('#sp-r', r).innerHTML = kpi([[pct(k / 2000), 'de los estudios dan p < .05'.replace('<', '&lt;')], [f(d), 'es la <i>d</i> real'], [k ? f(ex / k) : '–', 'es la <i>d</i> media entre los significativos (en valor absoluto)']]) + `<p>${d === 0 ? 'Sin efecto real, todos los valores <i>p</i> son igual de probables, y un 5 % cae por debajo de .05 por puro azar.' : k / 2000 < .6 ? 'Con esta potencia, los estudios significativos exageran bastante el efecto. Si solo se publican esos, la bibliografía también lo exagera.' : k / 2000 < .9 ? 'Con esta potencia, los estudios significativos todavía exageran algo el efecto.' : 'Con potencia muy alta, los estudios significativos apenas exageran el efecto.'}</p>`;
  }
};

/* ANOVA visual */
HERR['sim-anova'] = {
  t: 'ANOVA: entre y dentro de los grupos', d: 'Separa las medias o aumenta la dispersión, y observa cómo cambia F.',
  html: () => `<div class="tool"><div>${sl('an-1', 'Media de Control', 30, 70, 1, 57)}${sl('an-2', 'Media de Taller', 30, 70, 1, 50)}${sl('an-3', 'Media de Taller con tutoría', 30, 70, 1, 46)}${sl('an-s', 'Desviación típica', 2, 25, .5, 10)}${sl('an-n', 'Personas por grupo', 4, 80, 1, 20)}</div><div><div class="ch" id="an-g"></div><div class="ch" id="an-b"></div><div id="an-r" class="res" aria-live="polite"></div></div></div>`,
  up(r) {
    const n = V('an-n'), s = V('an-s'), ms = [V('an-1'), V('an-2'), V('an-3')], R = S.rng(21), nom = ['Control', 'Taller', 'Taller con tutoría'];
    const z = ms.map(() => { let q = Array.from({ length: n }, (_, i) => S.qnorm((i + .5) / n)); const e = S.sd(q); q = q.map(v => v / e); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R.u() * (i + 1));[q[i], q[j]] = [q[j], q[i]]; } return q; }), gs = ms.map((m, i) => z[i].map(v => m + s * v)), k = 3, N0 = n * k, G = S.mean(ms), sb = n * S.sum(ms.map(m => (m - G) ** 2)), sw = (n - 1) * k * s * s, F = (sb / 2) / (sw / (N0 - k)), p = S.pfUp(F, 2, N0 - k), eta = sb / (sb + sw);
    graf($('#an-g', r), w => { const h = 270, Y = esc1(0, 100, h - 30, 8), P = w / 3; return svg(w, h, 'Datos de tres grupos', ln(0, Y(G), w, Y(G), 'var(--ink)', 1.5, 'stroke-dasharray="6 5"') + gs.map((g, i) => g.map((v, j) => pt(P * (i + .22 + .56 * (n > 1 ? j / (n - 1) : .5)), Y(Math.max(1, Math.min(99, v))), 3.6, 'var(--azul)', '', 'fill-opacity=".6"')).join('') + ln(P * (i + .14), Y(ms[i]), P * (i + .86), Y(ms[i]), 'var(--rojo)', 4) + tx(P * (i + .5), h - 6, nom[i], 'middle', 'txt', w < 420 ? 'font-size="12"' : '')).join('')); });
    graf($('#an-b', r), w => { const x = Math.max(0, w * eta); return svg(w, 58, 'Reparto de la variación', `<rect x="0" y="0" width="${Math.max(0, x - 1).toFixed(1)}" height="26" rx="3" fill="var(--rojo)"/><rect x="${(x + 1).toFixed(1)}" y="0" width="${Math.max(0, w - x - 1).toFixed(1)}" height="26" rx="3" fill="var(--azul)"/>` + tx(0, 47, `Entre grupos ${pct(eta)}`, 'start', 'txt') + tx(w, 47, `Dentro de los grupos ${pct(1 - eta)}`, 'end', 'txt')); });
    $('#an-r', r).innerHTML = kpi([[f(F), `<i>F</i>(2, ${N0 - k})`], [p < .001 ? '&lt; .001' : f0(p, 3), 'valor <i>p</i>'], [f0(eta), 'η²'], [f0(Math.max(0, (sb - 2 * s * s) / (sb + sw + s * s))), 'ω²']]) + '<p>La línea discontinua es la media general y las coral son las medias de grupo. Prueba a subir solo <i>n</i>: <i>F</i> crece, pero η² casi no cambia.</p>';
  }
};

/* Correlación con puntos que se añaden y se quitan */
const NUBES = {
  recta: R => { const x = Array.from({ length: 28 }, () => 12 + 76 * R.u()); return x.map(v => [v, 16 + .68 * v + 9 * R.n()]); },
  nada: R => Array.from({ length: 28 }, () => [10 + 80 * R.u(), 10 + 80 * R.u()]),
  u: R => Array.from({ length: 29 }, (_, i) => { const v = 8 + 3 * i; return [v, 14 + .042 * (v - 50) ** 2 + 2.5 * R.n()]; }),
  atipico: R => [...Array.from({ length: 20 }, () => [18 + 24 * R.u(), 18 + 24 * R.u()]), [92, 93]],
  grupos: R => [0, 1, 2].flatMap(g => Array.from({ length: 10 }, () => { const u = R.u(); return [12 + 26 * g + 22 * u, 34 + 22 * g - 24 * u + 2.5 * R.n()]; }))
};
HERR['sim-correlacion'] = {
  t: 'Laboratorio de correlación', d: 'Toca el gráfico para añadir puntos y toca un punto para quitarlo. Prueba a romper la correlación con uno solo.',
  html: () => `<div class="tool"><div>${sel('co-t', 'Punto de partida', [['recta', 'Relación en línea recta'], ['nada', 'Sin relación'], ['u', 'Relación en forma de U'], ['atipico', 'Un punto atípico'], ['grupos', 'Tres subgrupos (Simpson)']], 'recta')}<div class="btns">${btn('des', 'Deshacer', 'sec')}${btn('lim', 'Vaciar', 'sec')}</div><div id="co-n" class="nota"></div></div><div><div class="ch" id="co-g" style="cursor:crosshair"></div><div id="co-r" class="res" aria-live="polite"></div></div></div>`,
  up(r) { const t = V('co-t'); mem.co = { p: NUBES[t](S.rng(8)), h: [] }; $('#co-n', r).textContent = { recta: 'Añade dos o tres puntos en la esquina superior izquierda y mira cuánto baja r.', nada: 'Añade un punto muy alejado y observa cómo aparece una correlación de la nada.', u: 'Hay una relación clarísima y r está cerca de 0.', atipico: 'Toca el punto de arriba a la derecha para quitarlo.', grupos: 'En conjunto la relación es positiva. Dentro de cada grupo es negativa.' }[t]; this.pinta(r); if (!r._co) { r._co = 1; $('#co-g', r).addEventListener('click', e => { const s = $('#co-g svg', r); if (!s) return; const b = s.getBoundingClientRect(), vb = s.viewBox.baseVal, x = (e.clientX - b.left) * vb.width / b.width, y = (e.clientY - b.top) * vb.height / b.height, X = esc1(38, vb.width - 10, 0, 100)(x), Y = esc1(vb.height - 44, 26, 0, 100)(y), M = mem.co; const i = M.p.findIndex(q => Math.hypot(esc1(0, 100, 38, vb.width - 10)(q[0]) - x, esc1(0, 100, vb.height - 44, 26)(q[1]) - y) < 12); M.h.push(M.p.slice()); if (i >= 0) M.p.splice(i, 1); else if (X >= 0 && X <= 100 && Y >= 0 && Y <= 100) M.p.push([X, Y]); this.pinta(r); }); } },
  pinta(r) {
    const P = mem.co.p, x = P.map(q => q[0]), y = P.map(q => Math.max(0, Math.min(100, q[1]))); graf($('#co-g', r), gDisp(x, y, 'x', 'y', { r: [0, 100] }));
    if (P.length < 4) { $('#co-r', r).innerHTML = '<p>Añade al menos cuatro puntos.</p>'; return; }
    const a = S.pearson(x, y), b = S.spearman(x, y); $('#co-r', r).innerHTML = kpi([[f0(a.r), '<i>r</i> de Pearson'], [f0(b.r), '<i>r<sub>s</sub></i> de Spearman'], [pct(a.r ** 2), 'varianza compartida'], [P.length, 'puntos']]) + `<p>IC 95 % de <i>r</i> [${f0(a.lo)}, ${f0(a.hi)}], <i>p</i> ${pv(a.p)}</p>`;
  },
  act: { des(r) { const M = mem.co; if (M.h.length) M.p = M.h.pop(); HERR['sim-correlacion'].pinta(r); }, lim(r) { mem.co.h.push(mem.co.p); mem.co.p = []; HERR['sim-correlacion'].pinta(r); } }
};

/* Forma de la población, muestra y distribución de la media */
const POB = { normal: R => 50 + 10 * R.n(), asim: R => 20 + Math.exp(2.6 + .75 * R.n()), uni: R => 20 + 60 * R.u(), bi: R => (R.u() < .5 ? 36 : 64) + 6 * R.n(), colas: R => 50 + 7 * R.n() / Math.sqrt((R.n() ** 2 + R.n() ** 2 + R.n() ** 2) / 3) };
HERR['sim-poblacion'] = {
  t: 'Normalidad y teorema central del límite', d: 'Elige la forma real de la población y comprueba qué ven los gráficos, qué dice Shapiro-Wilk y cómo se distribuye la media.',
  html: () => `<div class="tool"><div>${sel('po-t', 'Forma de la población', [['normal', 'Normal'], ['asim', 'Asimétrica, como los ingresos'], ['uni', 'Uniforme'], ['bi', 'Dos picos'], ['colas', 'Colas largas']], 'asim')}${sl('po-n', 'Tamaño de la muestra', 5, 300, 1, 30)}<div class="btns">${btn('otra', 'Otra muestra')}</div></div><div><div class="dos"><div class="ch" id="po-h"></div><div class="ch" id="po-q"></div></div><div class="ch" id="po-m"></div><div id="po-r" class="res" aria-live="polite"></div></div></div>`,
  up(r) { mem.po = mem.po || 4; this.pinta(r); },
  pinta(r) {
    const R = S.rng(mem.po), g = POB[V('po-t')], n = V('po-n'), x = Array.from({ length: n }, () => g(R)), D = S.describe(x), w = S.shapiro(x), m = Array.from({ length: 1500 }, () => { let s = 0; for (let i = 0; i < n; i++) s += g(R); return s / n; });
    graf($('#po-h', r), gHist(x, 'Tu muestra', 200)); graf($('#po-q', r), gQQ(x, 'Gráfico Q-Q', 200)); graf($('#po-m', r), gHist(m, 'Medias de 1500 muestras como la tuya', 190, 36));
    const zg = D.g / D.seG, zk = D.k / D.seK, du = n < 50 ? Math.abs(zg) > 1.96 || Math.abs(zk) > 1.96 : n <= 300 ? Math.abs(zg) > 3.29 || Math.abs(zk) > 3.29 : false;
    $('#po-r', r).innerHTML = kpi([[f(D.g), `asimetría (<i>z</i> = ${f(zg)})`], [f(D.k), `exceso de curtosis (<i>z</i> = ${f(zk)})`], [w.p < .001 ? '&lt; .001' : f0(w.p, 3), 'Shapiro-Wilk, <i>p</i>'], [f(S.describe(m).g), 'asimetría de las medias']]) + `<p>${w.p > .05 ? (V('po-t') === 'normal' ? 'La prueba no detecta problemas, y aquí es verdad que no los hay.' : 'La población no es normal, pero la prueba no lo detecta con esta muestra. Por eso <i>p</i> &gt; .05 no demuestra normalidad.') : (V('po-t') === 'normal' ? 'La población es normal y aun así la prueba rechaza: es un falso positivo, y ocurre un 5 % de las veces.' : 'La prueba detecta que no hay normalidad.')} ${du ? 'La asimetría o la curtosis superan el criterio orientativo.' : 'La asimetría y la curtosis están dentro del criterio orientativo.'} Fíjate en la forma de las medias: es la que importa para la <i>t</i> y el ANOVA.</p>`;
  },
  act: { otra(r) { mem.po = (mem.po || 4) + 1; HERR['sim-poblacion'].pinta(r); } }
};
