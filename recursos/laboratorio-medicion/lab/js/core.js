/* Laboratorio de Medición · núcleo: utilidades, matemáticas, gráficos y controles */
(function () {
const L = window.LAB = {};
const $ = L.$ = id => document.getElementById(id);
L.qs = (s, r = document) => r.querySelector(s);
L.qsa = (s, r = document) => [...r.querySelectorAll(s)];
L.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = L.f = (x, d = 2) => Number.isFinite(x) ? (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d) : '—';
L.f3 = x => f(x, 3);
L.p0 = x => f(x, 3).replace(/^(-?)0\./, '$1.');
L.pct = (x, d = 1) => Number.isFinite(x) ? (x * 100).toFixed(d) + ' %' : '—';
L.C = { sky: '#8fd3ff', pink: '#ff5c8a', yel: '#ffd166', lil: '#c3a6ff', mint: '#7fe3c4', org: '#ff9f6b', mut: '#b4c9e0', grid: '#24507f', ink: '#ffffff', gray: '#7189a6', blue: '#5aa9ff', red: '#ff6b6b', green: '#59d98e' };
L.PAL = ['#8fd3ff', '#ff5c8a', '#ffd166', '#c3a6ff', '#7fe3c4', '#ff9f6b', '#9be15d', '#f78fd5', '#6fb1ff', '#e8e8e8', '#ffb3c1', '#a0f0ff', '#d2b48c', '#b0ffa0', '#ffc6ff'];

/* ---------- matemáticas ---------- */
const M = L.M = {};
M.seq = (a, b, s) => { const r = []; for (let x = a; x <= b + 1e-9; x += s) r.push(+x.toFixed(6)); return r; };
M.sum = a => a.reduce((s, x) => s + x, 0);
M.mean = a => M.sum(a) / a.length;
M.vari = (a, pop = false) => { const m = M.mean(a); return M.sum(a.map(x => (x - m) ** 2)) / (a.length - (pop ? 0 : 1)); };
M.sd = (a, pop) => Math.sqrt(M.vari(a, pop));
M.cor = (x, y) => { const n = x.length, mx = M.mean(x), my = M.mean(y); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2; } return a / Math.sqrt(b * c); };
M.dnorm = (x, m = 0, s = 1) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
M.erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
M.pnorm = (x, m = 0, s = 1) => { const z = (x - m) / s; if (z < -8) return 0; if (z > 8) return 1;
  // integración de alta precisión (serie de Taylor / fracción continua) para coincidir con R
  const a = Math.abs(z); let p;
  if (a < 7.07106781186547) { const e = Math.exp(-a * a / 2);
      let b = 0.0352624965998911 * a + 0.700383064443688; b = b * a + 6.37396220353165; b = b * a + 33.912866078383; b = b * a + 112.079291497871; b = b * a + 221.213596169931; b = b * a + 220.206867912376;
      let c = 0.0883883476483184 * a + 1.75566716318264; c = c * a + 16.064177579207; c = c * a + 86.7807322029461; c = c * a + 296.564248779674; c = c * a + 637.333633378831; c = c * a + 793.826512519948; c = c * a + 440.413735824752;
      p = e * b / c; }
  if (a >= 7.07106781186547) { let b = a + 0.65; b = a + 4 / b; b = a + 3 / b; b = a + 2 / b; b = a + 1 / b; p = Math.exp(-a * a / 2) / b / 2.506628274631; }
  return z > 0 ? 1 - p : p; };
M.qnorm = p => { // Acklam + refinamiento de Newton
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const pl = 0.02425; let q, r, x;
  if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p <= 1 - pl) { q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  for (let i = 0; i < 2; i++) { const e = M.pnorm(x) - p; const u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2); x = x - u / (1 + x * u / 2); }
  return x; };
M.logis = x => 1 / (1 + Math.exp(-x));
M.P3 = (t, a, b, c = 0, D = 1) => c + (1 - c) / (1 + Math.exp(-D * a * (t - b)));
M.I3 = (t, a, b, c = 0, D = 1) => { const p = M.P3(t, a, b, c, D); return D * D * a * a * ((1 - p) / p) * ((p - c) / (1 - c)) ** 2; };
M.lnG = z => { const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - M.lnG(1 - z); z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i); const t = z + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
M.gQ = (s, x) => { if (x <= 0) return 1; if (x < s + 1) { let sum = 1 / s, del = sum, ap = s; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-14) break; } return 1 - sum * Math.exp(-x + s * Math.log(x) - M.lnG(s)); } let b = x + 1 - s, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - s); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; } return Math.exp(-x + s * Math.log(x) - M.lnG(s)) * h; };
M.pchi = (x, df) => M.gQ(df / 2, x / 2);
/* generador pseudoaleatorio con semilla */
M.rng = seed => { let s = seed >>> 0 || 1; const u = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s >>> 0) / 4294967296; }; let spare = null;
  const n = () => { if (spare !== null) { const t = spare; spare = null; return t; } let a, b, r; do { a = u() * 2 - 1; b = u() * 2 - 1; r = a * a + b * b; } while (r >= 1 || r === 0); const m = Math.sqrt(-2 * Math.log(r) / r); spare = b * m; return a * m; };
  return { u, n }; };
/* autovalores de matriz simétrica (Jacobi) */
M.eigen = A0 => { const n = A0.length, A = A0.map(r => r.slice()), V = A.map((r, i) => r.map((_, j) => i === j ? 1 : 0));
  for (let sweep = 0; sweep < 100; sweep++) { let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2; if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)); const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; } } }
  const idx = [...Array(n).keys()].sort((i, j) => A[j][j] - A[i][i]);
  return { values: idx.map(i => A[i][i]), vectors: A0.map((_, r) => idx.map(i => V[r][i])) }; };
M.corMat = X => { const k = X[0].length, cols = [...Array(k).keys()].map(j => X.map(r => r[j])); return cols.map(a => cols.map(b => M.cor(a, b))); };
/* MDS clásico (cmdscale) */
M.cmdscale = (D, k = 2) => { const n = D.length; const D2 = D.map(r => r.map(x => x * x));
  const rm = D2.map(r => M.mean(r)), gm = M.mean(rm);
  const B = D2.map((r, i) => r.map((x, j) => -0.5 * (x - rm[i] - rm[j] + gm)));
  const e = M.eigen(B); const X = D.map((_, i) => [...Array(k).keys()].map(j => e.vectors[i][j] * Math.sqrt(Math.max(e.values[j], 0))));
  return { B, eig: e.values, vec: e.vectors, X }; };
M.distMat = X => X.map(a => X.map(b => Math.sqrt(M.sum(a.map((v, i) => (v - b[i]) ** 2)))));
M.kruskal = (D, X) => { const Dh = M.distMat(X); let a = 0, b = 0; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { a += (D[i][j] - Dh[i][j]) ** 2; b += Dh[i][j] ** 2; } return Math.sqrt(a / b); };

/* ---------- KaTeX ---------- */
L.tex = (el, s, display = true) => { if (!el) return; if (window.katex) { try { katex.render(s, el, { throwOnError: false, displayMode: display }); } catch (e) { el.textContent = s; } } else el.textContent = s; };
L.mathIn = root => { if (!window.katex) return; L.qsa('.math', root).forEach(el => { if (el.dataset.done) return; let t = el.textContent.trim(); const disp = el.classList.contains('display'); t = t.replace(/^\\\(|\\\)$/g, '').replace(/^\\\[|\\\]$/g, ''); try { katex.render(t, el, { throwOnError: false, displayMode: disp }); } catch (e) { } el.dataset.done = 1; });
  L.qsa('[data-tex]', root).forEach(el => { if (el.dataset.done) return; L.tex(el, el.dataset.tex, !el.classList.contains('il')); el.dataset.done = 1; }); };

/* ---------- gráficos SVG ---------- */
function nice(a, b, n = 6) { if (!(b > a)) return [a]; const sp = (b - a) / n, m = Math.pow(10, Math.floor(Math.log10(sp))), k = sp / m, st = (k < 1.5 ? 1 : k < 3 ? 2 : k < 7 ? 5 : 10) * m; const r = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) r.push(+v.toFixed(10)); return r; }
L.nice = nice;
const charts = {};
L.plot = (id, fn) => { charts[id] = fn; L.render(id); const el = $(id); if (el && !el.dataset.ro) { el.dataset.ro = 1; ro.observe(el); } };
L.render = id => { const svg = $(id); if (!svg || !charts[id]) return; const cfg = charts[id](); if (!cfg) return;
  const W = svg.clientWidth || 600, H = +svg.dataset.h || 300; if (W < 20) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const m = Object.assign({ l: 50, r: 16, t: cfg.title ? 28 : 14, b: 42 }, cfg.m || {}); const [x0, x1] = cfg.x, [y0, y1] = cfg.y;
  const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - (Math.min(Math.max(v, y0), y1) - y0) / (y1 - y0) * (H - m.t - m.b);
  const fx = cfg.xf || (t => +t.toFixed(3)), fy = cfg.yf || (t => +t.toFixed(3));
  let s = `<rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="none"/>`;
  if (cfg.xt !== false) for (const t of (cfg.xt || nice(x0, x1, W < 420 ? 4 : 7))) s += `<line x1="${X(t)}" x2="${X(t)}" y1="${m.t}" y2="${H - m.b}" stroke="${L.C.grid}"/><text x="${X(t)}" y="${H - m.b + 16}" fill="${L.C.mut}" font-size="12" text-anchor="middle">${fx(t)}</text>`;
  if (cfg.yt !== false) for (const t of (cfg.yt || nice(y0, y1, 5))) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="${L.C.grid}"/><text x="${m.l - 6}" y="${Y(t) + 4}" fill="${L.C.mut}" font-size="12" text-anchor="end">${fy(t)}</text>`;
  for (const a of (cfg.areas || [])) { if (!a.pts || a.pts.length < 2) continue; const p = a.pts.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' '); const base = a.base ?? y0; s += `<polygon points="${X(a.pts[0][0])},${Y(base)} ${p} ${X(a.pts[a.pts.length - 1][0])},${Y(base)}" fill="${a.col}" opacity="${a.op ?? .3}"/>`; }
  for (const r of (cfg.rects || [])) s += `<rect x="${Math.min(X(r.x0), X(r.x1))}" y="${Math.min(Y(r.y0), Y(r.y1))}" width="${Math.abs(X(r.x1) - X(r.x0))}" height="${Math.abs(Y(r.y1) - Y(r.y0))}" fill="${r.col}" opacity="${r.op ?? .8}" rx="${r.rx ?? 0}"/>` + (r.lab ? `<text x="${(X(r.x0) + X(r.x1)) / 2}" y="${Math.min(Y(r.y0), Y(r.y1)) - 4}" fill="${r.tc || L.C.ink}" font-size="11" text-anchor="middle">${r.lab}</text>` : '');
  for (const h of (cfg.hl || [])) { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(h.y)}" y2="${Y(h.y)}" stroke="${h.col || L.C.mut}" stroke-dasharray="${h.dash || '4 4'}" stroke-width="${h.w || 1}"/>`; if (h.lab) s += `<text x="${W - m.r - 4}" y="${Y(h.y) - 5}" fill="${h.col || L.C.mut}" font-size="12" text-anchor="end">${h.lab}</text>`; }
  for (const v of (cfg.vl || [])) { s += `<line x1="${X(v.x)}" x2="${X(v.x)}" y1="${m.t}" y2="${H - m.b}" stroke="${v.col || L.C.mut}" stroke-dasharray="${v.dash ?? '4 4'}" stroke-width="${v.w || 1.2}"/>`; if (v.lab) s += `<text x="${X(v.x) + (v.left ? -4 : 4)}" y="${m.t + 12 + (v.dy || 0)}" fill="${v.col || L.C.mut}" font-size="12" text-anchor="${v.left ? 'end' : 'start'}">${v.lab}</text>`; }
  for (const se of cfg.series || []) { if (!se.pts.length) continue; const d = se.pts.map((q, i) => (i && !se.gap?.(q, se.pts[i - 1]) ? 'L' : 'M') + X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(''); s += `<path d="${d}" fill="none" stroke="${se.col}" stroke-width="${se.w || 2.4}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''} opacity="${se.op ?? 1}" stroke-linejoin="round"/>`; if (se.lab) { const q = se.pts[se.li ?? se.pts.length - 1]; s += `<text x="${Math.min(X(q[0]) + 4, W - m.r - 4)}" y="${Y(q[1]) - 6}" fill="${se.col}" font-size="12" text-anchor="${X(q[0]) > W - 90 ? 'end' : 'start'}">${se.lab}</text>`; } }
  for (const l of cfg.segs || []) s += `<line x1="${X(l[0])}" y1="${Y(l[1])}" x2="${X(l[2])}" y2="${Y(l[3])}" stroke="${l[4] || L.C.mut}" stroke-width="${l[5] || 1}" ${l[6] ? `stroke-dasharray="${l[6]}"` : ''}/>`;
  for (const d of cfg.dots || []) { s += `<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="${d.r ?? 5}" fill="${d.col || L.C.pink}" stroke="${d.stroke || '#0a2540'}" stroke-width="1.5" opacity="${d.op ?? 1}"/>`; if (d.lab !== undefined && d.lab !== '') s += `<text x="${X(d.x) + (d.dx ?? 7)}" y="${Y(d.y) + (d.dy ?? -7)}" fill="${d.tc || L.C.ink}" font-size="${d.fs || 12}" text-anchor="${d.ta || 'start'}">${d.lab}</text>`; }
  for (const t of cfg.texts || []) s += `<text x="${X(t.x)}" y="${Y(t.y)}" fill="${t.col || L.C.ink}" font-size="${t.fs || 12}" text-anchor="${t.ta || 'middle'}" font-weight="${t.fw || 400}">${t.t}</text>`;
  s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" fill="${L.C.mut}" font-size="13" text-anchor="middle">${cfg.xl || ''}</text><text transform="translate(13,${(m.t + H - m.b) / 2}) rotate(-90)" fill="${L.C.mut}" font-size="13" text-anchor="middle">${cfg.yl || ''}</text>`;
  if (cfg.title) s += `<text x="${m.l}" y="${17}" fill="${L.C.ink}" font-size="13.5" font-weight="600">${cfg.title}</text>`;
  if (cfg.legend) { let lx = W - m.r - 6, ly = m.t + 14; cfg.legend.slice().reverse().forEach(g => { const w = g[0].length * 6.6 + 22; lx -= w; s += `<rect x="${lx}" y="${ly - 9}" width="12" height="4" fill="${g[1]}"/><text x="${lx + 16}" y="${ly - 4}" fill="${L.C.mut}" font-size="12">${g[0]}</text>`; }); }
  svg.innerHTML = s; };
const ro = new ResizeObserver(es => es.forEach(e => charts[e.target.id] && L.render(e.target.id)));
L.svg = (id, h = 300, label = '') => `<svg class="ch" id="${id}" data-h="${h}" role="img" aria-label="${L.esc(label)}"></svg>`;

/* ---------- controles ---------- */
/* slider(id, etiqueta, min, max, paso, valor, decimales) -> html */
L.sl = (id, lab, min, max, step, val, d = 2) => `<label for="${id}">${lab} <span id="v_${id}"></span></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-d="${d}">`;
L.num = (id, lab, val, step = 'any', min = '', max = '') => `<label for="${id}">${lab}</label><input type="number" id="${id}" value="${val}" step="${step}" ${min !== '' ? `min="${min}"` : ''} ${max !== '' ? `max="${max}"` : ''} inputmode="decimal">`;
L.v = id => +$(id).value;
L.show = (...ids) => ids.forEach(id => { const e = $(id), s = $('v_' + id); if (e && s) s.textContent = f(+e.value, +e.dataset.d); });
L.bind = (ids, fn) => ids.forEach(id => { const e = $(id); if (e) { e.addEventListener('input', fn); e.addEventListener('change', fn); } });
L.toggle = (ids, on) => ids.forEach(id => $(id).setAttribute('aria-pressed', id === on ? 'true' : 'false'));
L.seg = (gid, opts, cur) => `<div class="btns" role="group" id="${gid}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
L.onSeg = (gid, fn) => { const g = $(gid); g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; L.qsa('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); }); };
L.segVal = gid => L.qs('button[aria-pressed=true]', $(gid))?.dataset.v;
L.table = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${(r.cells || r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
L.readout = items => items.map(([lab, val, id]) => `<div><small>${lab}</small><b ${id ? `id="${id}"` : ''}>${val ?? ''}</b></div>`).join('');
L.copy = (btn, text) => { navigator.clipboard?.writeText(text).then(() => { const o = btn.textContent; btn.textContent = 'Copiado'; setTimeout(() => btn.textContent = o, 1300); }).catch(() => { btn.textContent = 'Selecciona y copia'; }); };

/* ---------- almacenamiento ---------- */
const KEY = 'labmed.v1';
L.store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } } };

/* ---------- módulos y rutas ---------- */
L.mods = {}; const inited = {};
L.reg = (name, init) => { L.mods[name] = init; };
L.go = name => { const views = L.qsa('section.view'); if (!views.some(v => v.id === name)) name = 'inicio';
  views.forEach(v => v.hidden = v.id !== name);
  L.qsa('#topnav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + name ? 'page' : 'false'));
  if (L.mods[name] && !inited[name]) { inited[name] = 1; try { L.mods[name](); } catch (e) { console.error(e); const b = document.createElement('p'); b.className = 'note'; b.textContent = 'Error al cargar este módulo: ' + e.message; $(name).append(b); } }
  L.mathIn($(name)); Object.keys(charts).forEach(id => { if ($(name).contains($(id))) L.render(id); }); window.scrollTo(0, 0); };
L.jump = id => { const e = $(id); if (e) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
document.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) { e.preventDefault(); L.jump(b.dataset.jump); } });
L.data = {}; L.load = async name => { if (L.data[name]) return L.data[name]; const r = await fetch('data/' + name + '.json'); L.data[name] = await r.json(); return L.data[name]; };
})();
