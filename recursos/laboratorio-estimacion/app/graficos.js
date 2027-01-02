// Paneles analíticos. Cada panel se describe con datos y se redibuja solo cuando cambia el gráfico principal de su tarjeta.
// cfg: { x:[a,b], y:[a,b], xl, yl, xf, yf, xt, S:[{f|p, c, n, d, a}], B:[[x0,x1,y0,y1,c,t]], L:[[x1,y1,x2,y2,c,g,t]], P:[[x,y,c,r,t]], V:[[x,c,texto]], H:[[y,c,texto]], cat:[nombres] }
let nclip = 0;
const lienzo = (w, h, k) => {
  const cat = k.cat, e = ejes(w, h, k.x, cat ? [cat.length, 0] : k.y, { l: cat ? Math.min(k.lw || 130, w * .4) : k.ml || 46, r: k.r ?? 16, t: k.t ?? (k.V?.some(v => v[2]) ? (k.yl ? 52 : 36) : k.yl ? 30 : 14), b: 38 }), id = 'q' + (++nclip), X = e.X, Y = e.Y;
  const ex = k.xt ? `<line x1="${e.l}" x2="${w - e.r}" y1="${h - e.b}" y2="${h - e.b}" stroke="#4a4a52"/>` + k.xt.map(v => tx(X(v), h - e.b + 16, k.xf(v), 'middle')).join('') + tx((e.l + w - e.r) / 2, h - 4, k.xl || '', 'middle') : e.ax(k.xl, undefined, k.xf);
  let o = (cat ? cat.map((c, i) => tx(e.l - 8, Y(i + .5) + 4, c, 'end') + (i ? ln(e.l, Y(i), w - e.r, Y(i), '#1d1d21', 1) : '')).join('') : e.ay('', k.ny || 5, k.yf)) + ex + (k.yl ? tx(4, 13, k.yl) : '');
  o += `<clipPath id="${id}"><rect x="${e.l}" y="${e.t - 6}" width="${w - e.l - e.r}" height="${h - e.t - e.b + 7}"/></clipPath><g clip-path="url(#${id})">`;
  (k.Z || []).forEach(([p, q, c, op]) => { const n = p.length; o += `<path d="M${p.map(v => X(v[0]).toFixed(1) + ' ' + Y(v[1]).toFixed(1)).join('L')}L${[...q].reverse().map(v => X(v[0]).toFixed(1) + ' ' + Y(v[1]).toFixed(1)).join('L')}Z" fill="${c}" opacity="${op || .2}"/>`; });
  (k.B || []).forEach(([a, b, c, d, col, t]) => { const y = Math.min(Y(c), Y(d)), q = Math.abs(Y(c) - Y(d)); o += `<rect x="${Math.min(X(a), X(b)) + .5}" y="${y}" width="${Math.max(1, Math.abs(X(b) - X(a)) - 1)}" height="${q}" rx="${Math.min(3, q / 2)}" fill="${col}" ${t ? `data-t="${t}"` : ''}/>`; });
  (k.H || []).forEach(([y, c]) => o += ln(e.l, Y(y), w - e.r, Y(y), c, 1.3, 'stroke-dasharray="5 4"'));
  (k.V || []).forEach(([x, c]) => o += ln(X(x), e.t - 6, X(x), h - e.b, c, 1.4, 'stroke-dasharray="4 4"'));
  (k.S || []).forEach(s => { const P = s.p || Array.from({ length: 161 }, (_, i) => { const x = k.x[0] + (k.x[1] - k.x[0]) * i / 160; return [x, s.f(x)]; }), z = 'M' + P.filter(p => isFinite(p[1])).map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L'); if (s.a) o += `<path d="${z}L${X(P[P.length - 1][0])} ${Y(0)}L${X(P[0][0])} ${Y(0)}Z" fill="${s.c}" opacity="${s.a}"/>`; o += `<path d="${z}" fill="none" stroke="${s.c}" stroke-width="${s.g || 2.3}" stroke-linejoin="round" ${s.d ? 'stroke-dasharray="6 4"' : ''}/>`; });
  (k.L || []).forEach(([a, b, c, d, col, g, t]) => o += ln(X(a), Y(b), X(c), Y(d), col, g || 2, t ? `data-t="${t}"` : ''));
  (k.P || []).forEach(([x, y, c, r, t]) => o += pt(X(x), Y(y), r || 4, c, (t ? `data-t="${t}" ` : '') + 'stroke="#141416" stroke-width="1"'));
  o += '</g>' + (k.P || []).filter(p => p[5]).map(([x, y, , , , t]) => { const d = X(x) > w * .7; return `<text x="${X(x) + (d ? -9 : 9)}" y="${Y(y) - 7}" text-anchor="${d ? 'end' : 'start'}" class="hl">${t}</text>`; }).join(''); let usado = -1e9, fila = 0;
  (k.V || []).filter(v => v[2]).sort((a, b) => a[0] - b[0]).forEach(([x, c, t]) => { const px = clamp(X(x), e.l + t.length * 3.4, w - e.r - t.length * 3.4); fila = px - usado < t.length * 7 + 8 ? 1 - fila : 0; usado = px; o += `<text x="${px}" y="${e.t - 9 - fila * 14}" text-anchor="middle" class="k hl">${t}</text>`; });
  (k.H || []).filter(v => v[2]).forEach(([y, c, t]) => o += `<text x="${w - e.r - 4}" y="${Y(y) - 5}" text-anchor="end" class="k hl">${t}</text>`);
  return [o, e];
};
const rejilla = host => { const d = document.createElement('details'); d.className = 'an'; d.innerHTML = '<summary></summary><p class="src">No hacen falta para entender lo básico. Cada uno responde a una pregunta más concreta y cambia con lo que mueves en el simulador.</p>'; host.append(d); const g = div(d, 'rej'); g._h = host; return g; };
function panel(g, tit, cfg, cap = '', alto = 250) {
  const q = GA?.pan?.[tit], p = div(g, 'pan', `<h4>${tit}</h4>` + (q ? `<dl class="exp"><dt>Qué es</dt><dd>${q[0]}</dd><dt>Para qué sirve</dt><dd>${q[1]}</dd><dt>Cómo se lee</dt><dd>${q[2]}</dd></dl>` : '')), ley = div(p, 'ley'); let K, E;
  const sm = $('summary', g.parentElement), np = $$('.pan', g).length; if (sm) sm.textContent = np > 1 ? `Para profundizar: ${np} gráficos más, explicados uno a uno` : 'Para profundizar: un gráfico más, explicado';
  const host = g._h || g.parentElement, r = fig(p, () => typeof alto === 'function' ? alto() : alto, (w, h) => { K = cfg(w); const [s, e] = lienzo(w, h, K); E = e; ley.innerHTML = (K.S || []).concat(K.ley || []).filter(q => q.n).map(q => `<span><i style="background:${q.d ? `repeating-linear-gradient(90deg,${q.c} 0 5px,transparent 5px 8px)` : q.c}"></i>${q.n}</span>`).join(''); return s + '<g class="hv"></g>'; }, { alt: tit });
  if (cap) div(p, 'cap', cap); (host._ex ??= []).push(r);
  const s = $('svg', p); s.dataset.hov = 1;
  s.addEventListener('pointermove', ev => {
    const hv = $('.hv', s), F = (K.S || []).filter(q => q.f && q.n && !q.m); if (!hv || !F.length) return; const b = s.getBoundingClientRect(), px = ev.clientX - b.left; if (px < E.l || px > b.width - E.r) { hv.innerHTML = ''; tip.style.opacity = 0; return; }
    const x = E.xi(px), v = F.map(q => [q, q.f(x)]).filter(q => isFinite(q[1])); hv.innerHTML = ln(px, E.t, px, b.height - E.b, '#77777f', 1) + v.map(([q, y]) => y >= Math.min(...K.y) && y <= Math.max(...K.y) ? pt(px, E.Y(y), 4.5, q.c, 'stroke="#141416" stroke-width="2"') : '').join('');
    if (ev.target.dataset.t) return; tip.innerHTML = `<b>${(K.xl || 'x').replace(/ \(.*/, '')}: ${(K.hx || K.xf || (z => f(z, K.dx ?? 2)))(x)}</b>` + v.map(([q, y]) => `<br>${q.n}: ${(K.hy || K.yf || (z => f(z, K.dy ?? 2)))(y)}`).join(''); tip.style.opacity = 1; const tw = tip.offsetWidth; tip.style.left = clamp(ev.clientX + 16, 6, innerWidth - tw - 6) + 'px'; tip.style.top = Math.max(6, ev.clientY - tip.offsetHeight - 14) + 'px';
  });
  s.addEventListener('pointerleave', () => { const hv = $('.hv', s); if (hv) hv.innerHTML = ''; tip.style.opacity = 0; });
  return r;
}
// Apoyos numéricos
const pc = x => f(x * 100, 0) + ' %';
const kde = (D, bw) => { const n = D.length, s = S.sd(D), q = (S.quant(D, .75) - S.quant(D, .25)) / 1.34, b = bw || .9 * Math.min(s, q || s) * n ** -.2 || 1; return x => S.sum(D.map(d => S.dnorm(x, d, b))) / n; };
const orden = D => [...D].sort((a, b) => a - b);
const qqp = (D, max = 150) => { const n = Math.min(max, D.length), m = S.mean(D), s = S.sd(D); return Array.from({ length: n }, (_, i) => { const p = (i + .5) / n; return [S.qnorm(p), (S.quant(D, p) - m) / s]; }); };
const panelQQ = (g, tit, dat, cap) => panel(g, tit, () => { const D = dat(), Q = D.length > 2 && S.sd(D) > 1e-9 ? qqp(D) : [], n = Math.max(3, Q.length), b = z => 1.96 / S.dnorm(z) * Math.sqrt(S.pnorm(z) * (1 - S.pnorm(z)) / D.length), xs = Array.from({ length: 41 }, (_, i) => -2.6 + i * .13); return { x: [-2.8, 2.8], y: [-3.2, 3.6], xl: 'Cuantil de una normal', yl: 'Dato tipificado', Z: Q.length ? [[xs.map(z => [z, z + b(z)]), xs.map(z => [z, z - b(z)]), C.blue, .16]] : [], S: [{ p: [[-4, -4], [4, 4]], c: C.muted, d: 1, g: 1.4, n: 'Si fuera normal' }], ley: [{ c: C.gold, n: 'Observado' }], P: Q.map(([a, y]) => [a, y, C.gold, n > 60 ? 2.6 : 4, `Esperado ${f(a)}, observado ${f(y)}`]) }; }, cap);
// Función de compatibilidad: el valor p de cada hipótesis posible
const compat = (c, se, v) => x => S.p2t((x - c) / se, v);
