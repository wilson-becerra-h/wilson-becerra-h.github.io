// Herramientas comunes: LaTeX, gráficos en canvas con puntos arrastrables y controles.
const R = String.raw;
const $ = (s, e = document) => e.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- LaTeX ----------
// \cA … \cD pintan una parte de la fórmula con el mismo color que tiene en el gráfico.
const MACROS = { '\\cA': '\\htmlClass{kA}{#1}', '\\cB': '\\htmlClass{kB}{#1}', '\\cC': '\\htmlClass{kC}{#1}', '\\cD': '\\htmlClass{kD}{#1}',
  '\\R': '\\mathbb{R}', '\\E': '\\mathbb{E}', '\\V': '\\mathbb{V}', '\\T': '^{\\top}', '\\v': '\\boldsymbol{#1}', '\\norm': '\\lVert #1 \\rVert', '\\N': '\\mathcal{N}', '\\tr': '\\operatorname{tr}', '\\sgn': '\\operatorname{signo}' };
const tex = (s, display = false) => katex.renderToString(s, { displayMode: display, throwOnError: false, trust: true, strict: false, macros: { ...MACROS } });
// Texto con $fórmulas$ y $$fórmulas grandes$$
const md = s => s.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|`([^`]+)`|\*\*([^*]+)\*\*/g, (m, D, i, c, b) => D ? tex(D, true) : i ? tex(i) : c ? `<code>${c}</code>` : `<strong>${b}</strong>`);
// Quita los colores y abre las abreviaturas para poder pegar la fórmula en cualquier editor LaTeX.
function plainTex(s) {
  const group = i => { let d = 0, j = i; do { if (s[j] === '{') d++; if (s[j] === '}') d--; j++; } while (d && j < s.length); return j; };
  const wrap = { '\\cA': [' ', ''], '\\cB': [' ', ''], '\\cC': [' ', ''], '\\cD': [' ', ''], '\\norm': ['\\lVert ', ' \\rVert'], '\\v': ['\\boldsymbol{', '}'] };
  for (const k in wrap) { let i; const re = new RegExp('\\' + k + '\\{'); while ((i = s.search(re)) >= 0) { const o = i + k.length, e = group(o); s = s.slice(0, i) + wrap[k][0] + s.slice(o + 1, e - 1) + wrap[k][1] + s.slice(e); } }
  s = s.replace(/\\v(?![A-Za-z])\s*(\\[A-Za-z]+|[A-Za-z0-9])/g, '\\boldsymbol{$1}');
  const ab = { '\\R': '\\mathbb{R}', '\\E': '\\mathbb{E}', '\\V': '\\mathbb{V}', '\\T': '^{\\top}', '\\N': '\\mathcal{N}', '\\tr': '\\operatorname{tr}', '\\sgn': '\\operatorname{signo}' };
  for (const k in ab) s = s.replace(new RegExp('\\' + k + '(?![A-Za-z])', 'g'), () => ab[k]);
  return s.replace(/ {2,}/g, ' ').trim();
}
const nf = (x, d = 2) => { if (!isFinite(x)) return x > 0 ? '\\infty' : x < 0 ? '-\\infty' : '\\text{—}'; if (Math.abs(x) >= 1e5) { const e = Math.floor(Math.log10(Math.abs(x))); return `${(x / 10 ** e).toFixed(1)}\\cdot 10^{${e}}`; } const s = x.toFixed(d); return +s === 0 ? (0).toFixed(d) : s; };
const mat = (M, d = 2) => '\\begin{bmatrix}' + M.map(r => r.map(v => typeof v === 'string' ? v : nf(v, d)).join('&')).join('\\\\') + '\\end{bmatrix}';
const sg = (x, d = 2) => (x < 0 ? '-' : '+') + nf(Math.abs(x), d); // número con su signo, para sumas

// En pantallas estrechas reduce las fórmulas que no caben; las larguísimas se deslizan.
function fit(box) { const D = [...box.querySelectorAll('.katex-display')]; D.forEach(d => d.style.fontSize = ''); const k = D.map(d => d.clientWidth / d.scrollWidth); D.forEach((d, i) => { if (k[i] < .995) d.style.fontSize = Math.max(.66, k[i] * .97) + 'em'; }); }

// ---------- Azar reproducible ----------
function rng(seed) { let s = seed >>> 0; const u = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return { u, n: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) }; }

// ---------- Álgebra ----------
function solve(A, B) { // A X = B por Gauss-Jordan con pivoteo
  const n = A.length, M = A.map((r, i) => [...r, ...B[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = c; j < M[c].length; j++) M[c][j] /= d; for (let i = 0; i < n; i++) if (i !== c) { const f = M[i][c]; if (f) for (let j = c; j < M[i].length; j++) M[i][j] -= f * M[c][j]; } }
  return M.map(r => r.slice(n));
}
const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
function eigSym(a, b, d) { // [[a,b],[b,d]]: autovalores de mayor a menor y ángulo del primero
  const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b); return { l: [m + r, m - r], t: .5 * Math.atan2(2 * b, a - d) };
}

// ---------- Gráficos ----------
const PLOTS = new Set();
const color = (e, k) => { const p = PROBE; e.append(p); p.style.color = `var(--${k})`; const c = getComputedStyle(p).color; p.remove(); return c; };
const PROBE = el('i');
const alpha = (c, a) => c.replace(/rgba?\(([^)]+)\)/, (m, v) => `rgba(${v.split(',').slice(0, 3).join(',')},${a})`);
class Plot {
  constructor(box, o = {}) {
    Object.assign(this, { x: [-5, 5], y: [-4, 4], eq: true, ratio: .62, handles: [], sel: 0, grid: 1, axes: true }, o);
    this.cv = el('canvas'); this.cv.setAttribute('role', 'img'); this.cv.setAttribute('aria-label', o.label || 'Gráfico interactivo'); box.append(this.cv); this.g = this.cv.getContext('2d');
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.cv); PLOTS.add(this); this.bind();
  }
  size() {
    const W = this.cv.clientWidth; if (!W) return; const D = Math.min(devicePixelRatio || 1, 2.5), e = this.eq;
    const H = Math.round(e ? W * (this.y[1] - this.y[0]) / (this.x[1] - this.x[0]) : this.H || clamp(W * this.ratio, 210, 430));
    if (W === this.W && H === this.Ho && D === this.D) return; this.W = W; this.Ho = H; this.D = D; this.cv.width = W * D; this.cv.height = H * D; this.cv.style.height = H + 'px'; this.stale = true; this.redraw();
  }
  redraw() { if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; this.now(); }); }
  now() { if (!this.W || !this.draw) return; if (!this.col) { this.col = {}; for (const k of ['a', 'b', 'c', 'd', 'ink', 'mut', 'line', 'bg', 'grid', 'ax', 'pan']) this.col[k] = color(this.cv.parentElement, k); } const g = this.g; g.setTransform(this.D, 0, 0, this.D, 0, 0); g.clearRect(0, 0, this.W, this.Ho); g.lineCap = g.lineJoin = 'round'; if (this.under) this.under(); if (this.grid) this.drawGrid(); this.draw(); }
  X(x) { return (x - this.x[0]) / (this.x[1] - this.x[0]) * this.W; } Y(y) { return this.Ho - (y - this.y[0]) / (this.y[1] - this.y[0]) * this.Ho; }
  ix(p) { return this.x[0] + p / this.W * (this.x[1] - this.x[0]); } iy(p) { return this.y[0] + (this.Ho - p) / this.Ho * (this.y[1] - this.y[0]); }
  c(k, a) { const v = this.col[k] || k; return a == null ? v : alpha(v, a); }
  drawGrid() {
    const s = this.grid, sy = this.gy || s, g = this.g; g.lineWidth = 1; g.strokeStyle = this.c('grid'); g.beginPath();
    for (let x = Math.ceil(this.x[0] / s) * s; x <= this.x[1] + 1e-9; x += s) { g.moveTo(this.X(x), 0); g.lineTo(this.X(x), this.Ho); }
    for (let y = Math.ceil(this.y[0] / sy) * sy; y <= this.y[1] + 1e-9; y += sy) { g.moveTo(0, this.Y(y)); g.lineTo(this.W, this.Y(y)); } g.stroke();
    if (this.axes) { g.strokeStyle = this.c('ax'); g.beginPath(); if (this.y[0] <= 0 && this.y[1] >= 0) { g.moveTo(0, this.Y(0)); g.lineTo(this.W, this.Y(0)); } if (this.x[0] <= 0 && this.x[1] >= 0) { g.moveTo(this.X(0), 0); g.lineTo(this.X(0), this.Ho); } g.stroke(); }
    if (this.ticks) { for (const t of this.ticks) this.txt(t, this.y[0] <= 0 && this.y[1] >= 0 ? 0 : this.y[0], String(t), { c: 'mut', s: 13, dy: this.y[0] < -1e-9 ? 14 : -9, plain: 1 }); }
  }
  path(P, k, w = 2.5, dash) { const g = this.g; g.beginPath(); let on = false; for (const [x, y] of P) { const Y = clamp(this.Y(y), -4000, 4000); if (!isFinite(Y)) { on = false; continue; } on ? g.lineTo(this.X(x), Y) : g.moveTo(this.X(x), Y); on = true; } g.setLineDash(dash || []); g.strokeStyle = this.c(k); g.lineWidth = w; g.stroke(); g.setLineDash([]); }
  poly(P, k, a = .18) { const g = this.g; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](this.X(x), clamp(this.Y(y), -4000, 4000))); g.closePath(); g.fillStyle = this.c(k, a); g.fill(); }
  fn(f, k, w, dash, n = 240) { const P = []; for (let i = 0; i <= n; i++) { const x = this.x[0] + (this.x[1] - this.x[0]) * i / n; P.push([x, f(x)]); } this.path(P, k, w, dash); }
  dot(x, y, k, r = 5, ring) { const g = this.g; g.beginPath(); g.arc(this.X(x), this.Y(y), r, 0, 7); if (ring) { g.strokeStyle = this.c(k); g.lineWidth = 2.5; g.stroke(); } else { g.fillStyle = this.c(k); g.fill(); g.strokeStyle = this.c('bg'); g.lineWidth = 1.5; g.stroke(); } }
  arrow(x0, y0, x1, y1, k, w = 3.5, dash) {
    const g = this.g, a = this.X(x0), b = this.Y(y0), c = this.X(x1), d = this.Y(y1), L = Math.hypot(c - a, d - b); if (L < 2) return; const t = Math.atan2(d - b, c - a), h = Math.min(13, L * .6);
    g.strokeStyle = g.fillStyle = this.c(k); g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a, b); g.lineTo(c - Math.cos(t) * h * .8, d - Math.sin(t) * h * .8); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(c, d); g.lineTo(c - h * Math.cos(t - .42), d - h * Math.sin(t - .42)); g.lineTo(c - h * Math.cos(t + .42), d - h * Math.sin(t + .42)); g.fill();
  }
  // Etiqueta. Por defecto va en la cursiva matemática de LaTeX; plain la deja en la letra normal.
  txt(x, y, s, { c = 'ink', s: z = 20, dx = 0, dy = 0, al = 'center', plain, bold, px } = {}) {
    const g = this.g; g.font = plain ? `${bold ? 700 : 500} ${z}px "Hanken Grotesk", system-ui, sans-serif` : bold ? `italic 700 ${z}px KaTeX_Math, Georgia, serif` : `italic ${z}px KaTeX_Math, Georgia, serif`; g.textAlign = al; g.textBaseline = 'middle';
    let X = (px ? x : this.X(x)) + dx, Y = (px ? y : this.Y(y)) + dy; const w = g.measureText(s).width; if (!px) { X = al === 'center' ? clamp(X, w / 2 + 5, this.W - w / 2 - 5) : al === 'left' ? clamp(X, 4, this.W - w - 5) : clamp(X, w + 5, this.W - 4); Y = clamp(Y, 12, this.Ho - 12); }
    g.strokeStyle = this.c('bg'); g.lineWidth = 4; g.strokeText(s, X, Y); g.fillStyle = this.c(c); g.fillText(s, X, Y);
  }
  ell(mx, my, a, b, d, s, k, w = 2, fill) { // elipse de la covarianza [[a,b],[b,d]] a s desviaciones
    const e = eigSym(a, b, d), P = []; for (let i = 0; i <= 72; i++) { const t = i / 72 * 2 * Math.PI, u = s * Math.sqrt(Math.max(e.l[0], 0)) * Math.cos(t), v = s * Math.sqrt(Math.max(e.l[1], 0)) * Math.sin(t); P.push([mx + u * Math.cos(e.t) - v * Math.sin(e.t), my + u * Math.sin(e.t) + v * Math.cos(e.t)]); } if (fill) this.poly(P, k, fill); this.path(P, k, w);
  }
  // Mapa de color por niveles de f, calculado una sola vez por tamaño y tema
  field(f, levels, k = 'a') {
    if (this.stale || this.fk !== f || !this.im) {
      const z = 1 / Math.min(this.D, 2), w = Math.ceil(this.W / z), h = Math.ceil(this.Ho / z), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h), [r, G, b] = this.c(k).match(/[\d.]+/g).map(Number), L = new Int16Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = f(this.ix(i * z), this.iy(j * z)); let q = 0; while (q < levels.length && v > levels[q]) q++; L[j * w + i] = q; const o = (j * w + i) * 4; I.data[o] = r; I.data[o + 1] = G; I.data[o + 2] = b; const edge = (i && L[j * w + i - 1] !== q) || (j && L[(j - 1) * w + i] !== q); I.data[o + 3] = edge ? 130 : 8 + 105 * (1 - q / levels.length) ** 1.4; }
      g.putImageData(I, 0, 0); this.im = c; this.fk = f; this.stale = false;
    } this.g.drawImage(this.im, 0, 0, this.W, this.Ho);
  }
  bind() {
    const c = this.cv, at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const hit = ([px, py], rad) => { let b = -1, d = rad; this.handles.forEach((h, i) => { const q = Math.hypot(this.X(h.x) - px, this.Y(h.y) - py); if (q < d) { d = q; b = i; } }); return b; };
    let down = null;
    c.addEventListener('touchstart', e => { const t = e.touches[0]; if (this.any || hit(at(t), 34) >= 0) e.preventDefault(); }, { passive: false });
    c.addEventListener('pointerdown', e => { const p = at(e), i = this.any ? (this.handles.length > 1 ? Math.max(0, hit(p, 1e4)) : 0) : hit(p, e.pointerType === 'mouse' ? 22 : 34); down = [p, i, 0]; if (i >= 0) { this.sel = i; c.setPointerCapture(e.pointerId); if (this.any) this.move(i, this.ix(p[0]), this.iy(p[1])); this.redraw(); } });
    c.addEventListener('pointermove', e => { const p = at(e); if (down) { if (Math.hypot(p[0] - down[0][0], p[1] - down[0][1]) > 5) down[2] = 1; if (down[1] >= 0) this.move(down[1], this.ix(clamp(p[0], 0, this.W)), this.iy(clamp(p[1], 0, this.Ho))); } else c.style.cursor = this.any || hit(p, 22) >= 0 ? 'grab' : this.tap ? 'crosshair' : ''; });
    c.addEventListener('pointerup', e => { if (down && !down[2] && down[1] < 0 && this.tap) { const p = at(e); this.tap(this.ix(p[0]), this.iy(p[1])); } down = null; }); c.addEventListener('pointercancel', () => down = null);
    c.addEventListener('keydown', e => { const n = this.handles.length; if (!n) return; if (e.key === ' ') { this.sel = (this.sel + 1) % n; this.redraw(); e.preventDefault(); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); const h = this.handles[this.sel], s = this.step || .1; this.move(this.sel, h.x + d[0] * s, h.y + d[1] * s); });
  }
  move(i, x, y) { const h = this.handles[i]; h.set(x, y); this.onmove && this.onmove(); this.redraw(); }
  drawHandles() { this.handles.forEach((h, i) => { const g = this.g, k = h.k || 'ink'; g.beginPath(); g.arc(this.X(h.x), this.Y(h.y), 13, 0, 7); g.fillStyle = this.c(k, .2); g.fill(); if (document.activeElement === this.cv && i === this.sel) { g.strokeStyle = this.c(k); g.lineWidth = 2; g.stroke(); } this.dot(h.x, h.y, k, 6.5); }); }
}
const repaint = () => PLOTS.forEach(p => { if (!p.cv.isConnected) { p.ro.disconnect(); PLOTS.delete(p); return; } p.col = null; p.stale = true; p.redraw(); });
Promise.all(['italic 20px KaTeX_Math', 'italic 700 20px KaTeX_Math', '500 14px "Hanken Grotesk"', '700 14px "Hanken Grotesk"'].map(f => document.fonts.load(f).catch(() => 0))).then(repaint);

// ---------- Panel de un simulador ----------
let uid = 0;
class Lab {
  constructor(root, goals, save) {
    this.L = el('div'); this.P = el('div'); const w = el('div', 'lab'); w.append(this.L, this.P); root.append(w); this.S = {}; this.save = save; this.plots = []; this.on = () => { }; this.live = el('div', 'live'); this.sayE = el('p', 'say'); this.sayE.setAttribute('aria-live', 'polite'); this.goalsT = goals; this.timers = [];
  }
  plot(o, cap) { const f = el('figure', 'pl'); if (cap) f.append(el('figcaption', '', md(cap))); this.L.append(f); const p = new Plot(f, o); this.plots.push(p); p.onmove = () => this.up(true); if (o.keys !== false) { p.cv.tabIndex = 0; p.cv.addEventListener('focus', () => p.redraw()); p.cv.addEventListener('blur', () => p.redraw()); } return p; }
  slider(k, label, a, b, s, v, fmt = x => x) { this.S[k] = v; const id = 's' + ++uid, d = el('div', 'ct', `<label for="${id}"><span>${md(label)}</span><output></output></label><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}">`), i = $('input', d), o = $('output', d); const show = () => o.textContent = fmt(+i.value); i.oninput = () => { this.S[k] = +i.value; show(); this.up(true); }; show(); this.P.append(d); return { set: x => { i.value = x; this.S[k] = +i.value; show(); }, hide: h => d.hidden = h }; }
  seg(k, label, opts, v, cb) { this.S[k] = v; if (label) this.P.append(el('div', 'ct', `<span class="lb">${md(label)}</span>`)); const d = el('div', 'seg'); d.setAttribute('role', 'group'); opts.forEach(([val, t]) => { const b = el('button', '', md(t)); b.type = 'button'; b.onclick = () => { this.S[k] = val; paint(); cb && cb(val); this.up(true); }; b.dataset.v = val; d.append(b); }); const paint = () => [...d.children].forEach(b => b.setAttribute('aria-pressed', String(this.S[k]) === b.dataset.v)); paint(); this.P.append(d); return { set: x => { this.S[k] = x; paint(); } }; }
  btns(list) { const d = el('div', 'go'); d.style.margin = '4px 0 12px'; const out = list.map(([t, f, pri]) => { const b = el('button', 'btn' + (pri ? ' pri' : ''), t); b.type = 'button'; b.onclick = () => { f(b); this.up(true); }; d.append(b); return b; }); this.P.append(d); return out; }
  tex(...lines) { const h = lines.filter(Boolean).map(l => tex(l, true)).join(''); if (h !== this.lh) { this.lh = h; this.live.innerHTML = h; fit(this.live); } }
  say(t) { if (t !== this.st) { this.st = t; this.sayE.innerHTML = md(t); } }
  up(touched) { if (touched) this.touched = true; if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; this.on(); this.plots.forEach(p => p.redraw()); if (this.touched && this.goals) this.goalsT.forEach((_, i) => { if (!this.done[i] && this.goals[i] && this.goals[i]()) { this.done[i] = 1; this.li[i].className = 'ok'; this.save(i); } }); }); }
  start(on, goals, done = []) { this.on = on; this.goals = goals; this.done = done.slice(); this.P.prepend(this.live, this.sayE); const u = el('ul', 'goals', '<h4>Retos</h4>'); this.li = this.goalsT.map((t, i) => { const l = el('li', this.done[i] ? 'ok' : '', `<span>${md(t)}</span>`); u.append(l); return l; }); this.P.append(u); this.up(); }
  // Bucle de animación que se detiene solo si el simulador sale de la página
  loop(f) { let id, last = 0; const go = t => { if (!this.L.isConnected) return; if (!last || t - last > 30) { last = t; if (f() === false) { this.up(true); return; } this.up(true); } id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); }
}
