/* Utilidades compartidas: estado, formato numérico, campos y gráficos SVG */
const CLAVE = 'laboratorio-tesis-1';
let st = { v: {}, q: {}, hecho: {} };
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(st)); } catch (e) { } };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// formato: f con cero inicial, f0 sin él (valores que no pasan de 1), pv para el valor p
const f = (x, d = 2) => { if (!isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '–'; const s = Math.abs(x).toFixed(d); return (x < 0 && +s !== 0 ? '−' : '') + s; };
const f0 = (x, d = 2) => f(x, d).replace(/^(−?)0\./, '$1.');
const pv = p => p < .001 ? '&lt; .001' : p > .999 ? '&gt; .999' : '= ' + f0(p, 3);
const gl = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : f(v, 2);
const pct = (x, d = 0) => f(x * 100, d) + ' %';
const numero = s => parseFloat(String(s).replace(/−/g, '-').replace(',', '.'));
// cambia el punto por coma decimal en un resultado ya dibujado
function decimales(el) {
  if (st.v['d-sep'] !== 'coma') return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while (n = w.nextNode()) n.data = n.data.replace(/([[(][^\[\]()]*?\d), (?=[−<\d.])/g, '$1; ').replace(/(\d)\.(\d)/g, '$1,$2').replace(/(^|[^\w.,])\.(\d)/g, '$1,$2');
}
// campos
const sl = (id, t, a, b, s, v, u = '') => `<label class="sl" for="${id}"><span>${t}<output id="o-${id}"></output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}" data-k data-u="${u}"></label>`;
const cp = (id, t, v, tipo = 'text', extra = '') => `<label class="cp" for="${id}">${t}<input id="${id}" type="${tipo}" ${tipo === 'text' ? '' : ''} value="${esc(v)}" data-k ${extra}></label>`;
const sel = (id, t, ops, v) => `<label class="cp" for="${id}">${t}<select id="${id}" data-k>${ops.map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`;
const btn = (h, t, c = '') => `<button type="button" class="btn ${c}" data-do="${h}">${t}</button>`;
const V = id => { const e = document.getElementById(id); return e.type === 'range' ? +e.value : e.value; };
const N = id => numero(V(id));
const kpi = a => `<div class="kpi">${a.map(([v, t]) => `<div><span class="big">${v}</span>${t}</div>`).join('')}</div>`;
const tabla = (h, r, c = 'num') => `<div class="scroll"><table class="${c}"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(q => `<tr>${q.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function copiar(b, texto) { navigator.clipboard.writeText(texto).then(() => avisa(b, 'Copiado'), () => avisa(b, 'No se pudo copiar')); }
function avisa(b, t) { const o = b.dataset.t || (b.dataset.t = b.textContent); b.textContent = t; clearTimeout(b._t); b._t = setTimeout(() => b.textContent = o, 1600); }
// gráficos: cada contenedor guarda su función de dibujo y se redibuja al cambiar de ancho
const DIB = new WeakMap(), RO = new ResizeObserver(es => es.forEach(e => { const d = DIB.get(e.target), w = Math.round(e.contentRect.width); if (d && w && d.w !== w) { d.w = w; e.target.innerHTML = d.fn(w); } }));
function graf(el, fn) { if (!el) return; const w = Math.round(el.clientWidth); DIB.set(el, { fn, w }); if (w) el.innerHTML = fn(w); RO.observe(el); }
const svg = (w, h, t, c) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t)}">${c}</svg>`;
const tx = (x, y, t, a = 'start', c = 'txm', e = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${c}" ${e}>${t}</text>`;
const ln = (x1, y1, x2, y2, c = 'var(--line)', w = 1, e = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" ${e}/>`;
const pt = (x, y, r = 4, c = 'var(--azul)', t = '', e = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" ${e}>${t !== '' ? `<title>${esc(t)}</title>` : ''}</circle>`;
const esc1 = (a, b, x, y) => v => x + (v - a) / ((b - a) || 1) * (y - x);
function marcas(a, b, n = 5) { const p = 10 ** Math.floor(Math.log10((b - a) / n || 1)), q = [1, 2, 5, 10].map(k => k * p).find(k => (b - a) / k <= n) || p; const o = []; for (let v = Math.ceil(a / q) * q; v <= b + q * 1e-9; v += q) o.push(+v.toFixed(10)); return o; }
const ejeX = (X, a, b, y, n = 5) => marcas(a, b, n).map(v => tx(X(v), y + 18, f(v, v % 1 ? (Math.abs(v * 10 - Math.round(v * 10)) > 1e-9 ? 2 : 1) : 0), v >= b - (b - a) * .02 ? 'end' : v <= a + (b - a) * .02 ? 'start' : 'middle')).join('') + ln(X(a), y, X(b), y, 'var(--mut)');
function gHist(d, titulo, h = 190, bins) {
  return w => { const a = Math.min(...d), b = Math.max(...d), k = bins || Math.max(5, Math.min(24, Math.ceil(2 * Math.cbrt(d.length)))), an = (b - a) / k || 1, c = Array(k).fill(0); d.forEach(v => c[Math.min(k - 1, Math.floor((v - a) / an))]++); const X = esc1(a, b, 14, w - 14), Y = esc1(0, Math.max(...c), h - 26, 28);
    return svg(w, h, titulo, tx(2, 14, titulo, 'start', 'txt') + c.map((n, i) => n ? `<rect x="${(X(a + i * an) + 1).toFixed(1)}" y="${Y(n).toFixed(1)}" width="${Math.max(1, X(a + (i + 1) * an) - X(a + i * an) - 2).toFixed(1)}" height="${(h - 26 - Y(n)).toFixed(1)}" rx="2" fill="var(--azul)"><title>${f(a + i * an, 1)} a ${f(a + (i + 1) * an, 1)}: ${n}</title></rect>` : '').join('') + ejeX(X, a, b, h - 24)); };
}
function gQQ(d, titulo, h = 210) {
  return w => { const s = S.sorted(d), n = s.length, q = s.map((_, i) => S.qnorm((i + .625) / (n + .25))), m = S.mean(d), e = S.sd(d), W = Math.min(w, 420), X = esc1(q[0] - .15, q[n - 1] + .15, 14, W - 14), lo = Math.min(s[0], m + e * q[0]), hi = Math.max(s[n - 1], m + e * q[n - 1]), Y = esc1(lo, hi, h - 30, 28);
    return svg(w, h, titulo, tx(2, 14, titulo, 'start', 'txt') + ln(X(q[0]), Y(m + e * q[0]), X(q[n - 1]), Y(m + e * q[n - 1]), 'var(--rojo)', 2) + s.map((v, i) => pt(X(q[i]), Y(v), n > 80 ? 2.6 : 4, 'var(--azul)', f(v, 1), 'fill-opacity=".8"')).join('') + tx(W / 2, h - 8, 'Cuantiles de la normal', 'middle')); };
}
// puntos, caja y media con IC, una fila por grupo
function gGrupos(gs, nom, unidad = '') {
  return w => { const al = gs.flat(), a0 = Math.min(...al), b0 = Math.max(...al), pad = (b0 - a0) * .05 || 1, a = a0 - pad, b = b0 + pad, H = 88, X = esc1(a, b, 10, w - 10), h = H * gs.length + 34, R = S.rng(3);
    return svg(w, h, 'Datos por grupo con caja, media e IC del 95 %', gs.map((g, i) => { const y = i * H, D = S.describe(g), c = y + 50; return tx(2, y + 16, esc(nom[i]), 'start', 'txt', 'font-weight="700"') + `<rect x="${X(D.q1).toFixed(1)}" y="${c - 17}" width="${Math.max(1, X(D.q3) - X(D.q1)).toFixed(1)}" height="34" rx="3" fill="var(--celeste)" stroke="var(--line)"/>` + ln(X(D.med), c - 17, X(D.med), c + 17, 'var(--mut)', 2) + g.map(v => pt(X(v), c - 11 + 22 * R.u(), 4, 'var(--azul)', f(v, v % 1 ? 1 : 0), 'fill-opacity=".62"')).join('') + ln(X(D.lo), c + 26, X(D.hi), c + 26, 'var(--rojo)', 3, 'stroke-linecap="round"') + pt(X(D.m), c + 26, 5.5, 'var(--rojo)', 'Media ' + f(D.m), 'stroke="var(--bg)" stroke-width="2"'); }).join('') + ejeX(X, a, b, h - 24)); };
}
function gDisp(x, y, nx, ny, o = {}) {
  return w => { const h = Math.min(400, Math.max(260, w * .62)), px = (Math.max(...x) - Math.min(...x)) * .06 || 1, py = (Math.max(...y) - Math.min(...y)) * .08 || 1, a = o.r ? o.r[0] : Math.min(...x) - px, b = o.r ? o.r[1] : Math.max(...x) + px, c = o.r ? o.r[0] : Math.min(...y) - py, d = o.r ? o.r[1] : Math.max(...y) + py, X = esc1(a, b, 38, w - 10), Y = esc1(c, d, h - 44, 26), P = x.length > 2 ? S.pearson(x, y) : null;
    const yl = v => Math.max(26, Math.min(h - 44, Y(v)));
    let L = ''; if (P && isFinite(P.b)) { let x1 = a, x2 = b; const g = v => P.a + P.b * v; const lim = (v, q) => P.b ? (q - P.a) / P.b : v; if (g(x1) < c) x1 = lim(x1, c); if (g(x1) > d) x1 = lim(x1, d); if (g(x2) < c) x2 = lim(x2, c); if (g(x2) > d) x2 = lim(x2, d); L = ln(X(x1), yl(g(x1)), X(x2), yl(g(x2)), 'var(--rojo)', 2.5); }
    return svg(w, h, `Dispersión de ${nx} y ${ny}`, tx(2, 14, esc(ny), 'start', 'txt') + marcas(c, d, 5).map(v => ln(38, Y(v), w - 10, Y(v)) + tx(32, Y(v) + 5, f(v, v % 1 ? 1 : 0), 'end')).join('') + ejeX(X, a, b, h - 44) + tx(w - 10, h - 6, esc(nx), 'end', 'txt') + L + x.map((v, i) => pt(X(v), Y(y[i]), 5, 'var(--azul)', `${f(v, 1)}; ${f(y[i], 1)}`, `fill-opacity=".72" data-i="${i}"`)).join('')); };
}
