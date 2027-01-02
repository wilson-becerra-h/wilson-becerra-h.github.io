// Matemáticas, dibujo y motor de los gráficos interactivos. Todo lo demás se apoya en este archivo.
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = (x, d = 2) => !isFinite(x) ? '–' : String(+(+x).toFixed(d));
const pct = (x, d = 0) => num(x * 100, d) + '\u00a0%', pcw = x => x * 100 + '%';
const sum = a => a.reduce((s, x) => s + x, 0), media = a => sum(a) / a.length;
const desv = a => { const m = media(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)) };
const rango = (a, b, paso = 1) => Array.from({length: Math.max(0, Math.round((b - a) / paso) + 1)}, (_, i) => a + i * paso);
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const semilla = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const gauss = (r = Math.random) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// ---- distribuciones ----
function lgam(x) { if (x < .5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgam(1 - x); x -= 1; const c = [.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; let a = c[0]; for (let i = 1; i < 9; i++) a += c[i] / (x + i); const t = x + 7.5; return .5 * Math.log(2 * Math.PI) + (x + .5) * Math.log(t) - t + Math.log(a) }
const lB = (a, b) => lgam(a) + lgam(b) - lgam(a + b);
const dbeta = (x, a, b) => x <= 0 || x >= 1 ? (x < 0 || x > 1 ? 0 : x == 0 ? (a < 1 ? Infinity : a == 1 ? b : 0) : (b < 1 ? Infinity : b == 1 ? a : 0)) : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lB(a, b));
function pbeta(x, a, b) { // beta incompleta por fracción continua
  if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - pbeta(1 - x, b, a);
  let c = 1, d = 1 - (a + b) * x / (a + 1); d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); let h = d;
  for (let m = 1; m < 200; m++) { let n = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c; n = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + n * d); c = 1 + n / c; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-9) break }
  return h * Math.exp(a * Math.log(x) + b * Math.log(1 - x) - lB(a, b)) / a }
const qbeta = (p, a, b) => { let l = 0, r = 1; for (let i = 0; i < 40; i++) { const m = (l + r) / 2; pbeta(m, a, b) < p ? l = m : r = m } return (l + r) / 2 };
// el intervalo más corto con esa masa: se busca cuánta masa dejar a la izquierda
function hdiBeta(a, b, M = .95) { if (a <= 1 && b <= 1) return [(1 - M) / 2, (1 + M) / 2]; if (a <= 1) return [0, qbeta(M, a, b)]; if (b <= 1) return [qbeta(1 - M, a, b), 1]; let l = 0, r = 1 - M; for (let i = 0; i < 24; i++) { const m = (l + r) / 2, x = qbeta(m, a, b), y = qbeta(m + M, a, b); dbeta(x, a, b) < dbeta(y, a, b) ? l = m : r = m } const m = (l + r) / 2; return [qbeta(m, a, b), qbeta(m + M, a, b)] }
const ab = (w, k) => [w * (k - 2) + 1, (1 - w) * (k - 2) + 1]; // de moda y concentración a las formas a y b
const dnorm = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const pnorm = (x, m = 0, s = 1) => { const z = (x - m) / s / Math.SQRT2, t = 1 / (1 + .5 * Math.abs(z)), e = t * Math.exp(-(z * z) - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return z >= 0 ? 1 - e / 2 : e / 2 };
const dt = (x, n, m = 0, s = 1) => Math.exp(lgam((n + 1) / 2) - lgam(n / 2)) / Math.sqrt(n * Math.PI) / s * (1 + ((x - m) / s) ** 2 / n) ** (-(n + 1) / 2);
const dgamma = (x, s, r) => x <= 0 ? 0 : Math.exp(s * Math.log(r) + (s - 1) * Math.log(x) - r * x - lgam(s));
const dbinom = (z, n, p) => p <= 0 ? +(z == 0) : p >= 1 ? +(z == n) : Math.exp(lgam(n + 1) - lgam(z + 1) - lgam(n - z + 1) + z * Math.log(p) + (n - z) * Math.log(1 - p));
const dpois = (k, l) => Math.exp(k * Math.log(l) - l - lgam(k + 1));
const logis = x => 1 / (1 + Math.exp(-x));
function rgamma(s, r = Math.random) { if (s < 1) return rgamma(s + 1, r) * r() ** (1 / s); const d = s - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = gauss(r), v = (1 + c * x) ** 3; if (v > 0 && Math.log(1 - r()) < x * x / 2 + d - d * v + d * Math.log(v)) return d * v } }
const rbeta = (a, b, r) => { const x = rgamma(a, r); return x / (x + rgamma(b, r)) };
const hdiM = (m, M = .95) => { const s = [...m].sort((a, b) => a - b), k = Math.ceil(M * s.length) - 1; let j = 0, w = Infinity; for (let i = 0; i + k < s.length; i++) if (s[i + k] - s[i] < w) w = s[i + k] - s[i], j = i; return [s[j], s[j + k]] };
const acf = (c, L) => { const m = media(c), v = sum(c.map(x => (x - m) ** 2)) || 1; return rango(0, L).map(k => { let s = 0; for (let i = k; i < c.length; i++) s += (c[i] - m) * (c[i - k] - m); return s / v }) };
const ess = c => { if (c.length < 10) return c.length; let s = 0; for (const r of acf(c, Math.min(c.length - 1, 400)).slice(1)) { if (r < .05) break; s += r } return c.length / (1 + 2 * s) };
// densidad suavizada de una muestra, para dibujarla
const suave = (m, x0, x1, n = 120) => { const h = 1.06 * (desv(m) || .01) * m.length ** -.2; return rango(0, n).map(i => { const x = x0 + (x1 - x0) * i / n; return [x, media(m.map(v => dnorm(x, v, h)))] }) };
// recta por mínimos cuadrados, con sorteos creíbles alrededor (previa vaga)
function recta(X, Y, W = X.map(() => 1)) { const n = sum(W), mx = sum(X.map((x, i) => x * W[i])) / n, my = sum(Y.map((y, i) => y * W[i])) / n, sx = sum(X.map((x, i) => W[i] * (x - mx) ** 2)), b1 = sum(X.map((x, i) => W[i] * (x - mx) * (Y[i] - my))) / sx, s = Math.sqrt(sum(X.map((x, i) => W[i] * (Y[i] - my - b1 * (x - mx)) ** 2)) / (X.length - 2)); return {mx, my, b1, b0: my - b1 * mx, s, e1: s / Math.sqrt(sx), e0: s / Math.sqrt(n), azar(r) { const q = b1 + gauss(r) * this.e1, m = my + gauss(r) * this.e0; return [m - q * mx, q] }} }
function rectaT(X, Y, nu = 2) { let W = X.map(() => 1), f; for (let i = 0; i < 60; i++) { f = recta(X, Y, W); W = X.map((x, k) => (nu + 1) / (nu + ((Y[k] - f.b0 - f.b1 * x) / f.s) ** 2)) } return f }

// ---- dibujo ----
const C = {pre: 'var(--pre)', dat: 'var(--dat)', pos: 'var(--pos)', gris: 'var(--gris)', ink: 'var(--ink)'};
let nd = 0;
function P(w, h, x, y, o = {}) {
  const L = o.l ?? 12, D = o.r ?? 12, T = o.t ?? 12, B = o.b ?? 26, X = v => L + (v - x[0]) / (x[1] - x[0]) * (w - L - D), Y = v => h - B - (v - y[0]) / (y[1] - y[0]) * (h - T - B);
  let s = '', ex = 0, df = '', ey = 0; const n = v => v.toFixed(1), ruta = p => p.map((q, i) => (i ? 'L' : 'M') + n(X(q[0])) + ' ' + n(Y(lim(q[1], Math.min(...y) - 9e9, 9e9)))).join('');
  const dg = (c, op) => { const i = 'd' + ++nd; df += `<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${Math.min(1, op * 1.5).toFixed(2)}"/><stop offset="1" stop-color="${c}" stop-opacity="${(op * .55).toFixed(2)}"/></linearGradient>`; return i };
  const g = {X, Y, w, h, add(t) { s += t; return g },
    ejeX(ts, lab, f = v => num(v)) { s = ts.map(t => `<line x1="${n(X(t))}" x2="${n(X(t))}" y1="${T}" y2="${h - B}" stroke="var(--linea)" opacity=".6"/>`).join('') + s + `<line x1="${L}" x2="${w - D}" y1="${h - B}" y2="${h - B}" stroke="var(--gris)"/>` + ts.map(t => `<text x="${n(lim(X(t), 12, w - 14))}" y="${h - B + 17}" text-anchor="middle">${f(t)}</text>`).join('') + (lab ? (B < 38 && (ex = 18), `<text x="${w / 2}" y="${h - 3 + ex}" text-anchor="middle" class="t2">${lab}</text>`) : ''); return g },
    ejeY(ts, f = v => num(v)) { ey = 1; s += ts.map(t => `<line x1="${L}" x2="${w - D}" y1="${n(Y(t))}" y2="${n(Y(t))}" stroke="var(--linea)"/><text x="${L - 6}" y="${n(Y(t) + 5)}" text-anchor="end">${f(t)}</text>`).join(''); return g },
    lin(p, c, a = 2.5, e = '') { s += `<path d="${ruta(p)}" fill="none" stroke="${c}" stroke-width="${a}" stroke-linejoin="round"${!e && p.length > 50 ? ' class="cur"' : ''} ${e}/>`; return g },
    area(p, c, op = .25) { if (p.length > 1) s += `<path d="${ruta(p)}L${n(X(p.at(-1)[0]))} ${n(Y(y[0]))}L${n(X(p[0][0]))} ${n(Y(y[0]))}Z" fill="url(#${dg(c, op)})"/>`; return g },
    barra(v, k, a, c, t = '', op = 1) { const q = Y(lim(k, ...y)), z = Y(Math.max(y[0], 0)), H = Math.abs(z - q), r = Math.min(4, a / 2, H), up = q <= z; s += `<path d="M${n(X(v) - a / 2)} ${n(z)}v${n(up ? -(H - r) : H - r)}q0 ${up ? -r : r} ${r} ${up ? -r : r}h${n(a - 2 * r)}q${r} 0 ${r} ${up ? r : -r}v${n(up ? H - r : -(H - r))}z" fill="${c}" opacity="${op}"${t ? ` data-t="${t}"` : ''}/>`; return g },
    pto(a, b, c, r = 5, t = '', e = '') { s += `<circle cx="${n(X(a))}" cy="${n(Y(b))}" r="${r}" fill="${c}" stroke="var(--sup)" stroke-width="1.5"${t ? ` data-t="${t}"` : ''} ${e}/>`; return g },
    txt(a, b, t, e = '') { s += `<text x="${n(X(a))}" y="${n(Y(b))}" ${e}>${t}</text>`; return g },
    px(a, b, t, e = '') { s += `<text x="${n(a)}" y="${n(b)}" ${e}>${t}</text>`; return g },
    v(a, c = C.ink, t = '', e = '', yy = T + 10) { const q = X(a), fin = q > w * .6; s += `<line x1="${n(q)}" x2="${n(q)}" y1="${T}" y2="${h - B}" stroke="${c}" stroke-width="2" ${e}/>` + (t ? `<text x="${n(q + (fin ? -6 : 6))}" y="${yy}" text-anchor="${fin ? 'end' : 'start'}">${t}</text>` : ''); return g },
    // franja horizontal del HDI con sus dos números
    hdi([a, b], yy, c = C.ink, et = '95 %', f = v => num(v)) { const p = Y(yy), A = X(a), Z = X(b); s += `<line x1="${n(A)}" x2="${n(Z)}" y1="${n(p)}" y2="${n(p)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` + (Z - A > 92 ? `<text class="halo" x="${n(A)}" y="${n(p - 10)}">${f(a)}</text><text class="halo" x="${n(Z)}" y="${n(p - 10)}" text-anchor="end">${f(b)}</text>` + (Z - A > 150 ? `<text x="${n((A + Z) / 2)}" y="${n(p - 10)}" text-anchor="middle" class="t2 halo">${et}</text>` : '') : `<text class="halo" x="${n(lim((A + Z) / 2, 62, w - 62))}" y="${n(p - 10)}" text-anchor="middle">${f(a)} a ${f(b)}</text>`); return g },
    out(a = '') { return `<svg viewBox="0 0 ${w} ${h + ex}" height="${h + ex}" role="img" aria-label="${a || 'Gráfico interactivo'}" data-e="${[L, D, T, B, ...x, ...y, ey]}">${df ? `<defs>${df}</defs>` : ''}${s}</svg>` }};
  return g }
const pts = (f, a, b, n = 160) => rango(0, n).map(i => { const x = a + (b - a) * i / n; return [x, f(x)] });
const maxY = p => Math.max(...p.map(q => q[1]).filter(isFinite), 1e-9);
// Los tres paneles de siempre: antes (previa), datos (verosimilitud) y después (posterior)
function tres(w, A, D, B, o = {}) {
  const dos = w > 700, W = dos ? (w - 32) / 3 : w, H = dos ? 220 : 128, tp = [0, .25, .5, .75, 1];
  const uno = (p, c, t, hd) => { const m = Math.min(maxY(p), o.tope || 1e9) * 1.18 || 1, g = P(W, H, [0, 1], [0, m], {t: 24, b: 22}).ejeX(tp); if (p.length < 60) { const a = Math.max(2, (W - 24) / p.length - 2); p.forEach(q => g.barra(q[0], q[1], a, c, `θ = ${num(q[0])}`)) } else g.area(p.map(q => [q[0], Math.min(q[1], m)]), c, .3).lin(p.map(q => [q[0], Math.min(q[1], m)]), c); g.px(2, 14, `<tspan fill="${c}">●</tspan> ${t}`, 'class="tt"'); if (hd) g.hdi(hd, m * .07); return g.out(t) };
  return `<div class="tres${dos ? ' en3' : ''}">${uno(A, C.pre, o.a || 'Antes: la previa', o.ha)}${uno(D, C.dat, o.d || 'Datos: la verosimilitud')}${uno(B, C.pos, o.b || 'Después: la posterior', o.hb)}</div>` }
const cif = a => `<div class="cifras">${a.map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}</div>`;
const ley = a => `<div class="ley">${a.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;

// ---- motor de gráficos: W.nombre = {c: controles, s: () => estado, f: {botón: fn}, d(v, s, w) → html} ----
const W = {}, VIVOS = new Map(); let serie = 0;
const G = (n, v = {}, extra = '') => `<div class="gr" data-g="${n}" data-v="${esc(JSON.stringify(v))}">${extra}<div class="lienzo"></div><div class="mandos"></div></div>`;
const fm = (x, f) => f == '%' ? pct(x, x < .1 && x ? 1 : 0) : f == 'x' ? x : num(x, 3);
function monta(el) {
  const w = W[el.dataset.g], id = 'g' + ++serie, v = {}; (w.c || []).forEach(c => { if (c[0] != 'b') v[c[1]] = c.at(-1) }); Object.assign(v, JSON.parse(el.dataset.v));
  const o = {w, v, s: w.s ? w.s(v) : {}, el}; VIVOS.set(el, o); el.dataset.listo = 1;
  const op = (w.c || []);
  const des = c => { const f = c.length > 7 ? c[6] : ''; return `<label for="${id}${c[1]}">${c[2]} <output>${fm(v[c[1]], f)}</output><input id="${id}${c[1]}" type="range" data-k="${c[1]}" min="${c[3]}" max="${c[4]}" step="${c[5]}" value="${v[c[1]]}" data-f="${f}"></label>` };
  const sel = c => `<div class="sel" role="group" aria-label="${c[2]}"><span>${c[2]}</span>${c[3].map(([a, n]) => `<button data-k="${c[1]}" data-val="${esc(JSON.stringify(a))}" aria-pressed="${v[c[1]] == a}">${n}</button>`).join('')}</div>`;
  const bot = op.filter(c => c[0] == 'b');
  $('.mandos', el).innerHTML = (bot.length ? `<div class="fila">${bot.map((c, i) => `<button data-a="${c[1]}"${i ? '' : ' class="pri"'}>${c[2]}</button>`).join('')}</div>` : '') + op.filter(c => c[0] != 'b').map(c => c[0] == 'r' ? des(c) : sel(c)).join('');
  pinta(o) }
function pinta(o, suave) { const L = $('.lienzo', o.el), w = Math.floor(L.clientWidth) || 330; if (o.w.pon) return o.w.pon(o, L, w); const a = suave && !quieto() ? $$('svg', L).map(s => $$('path,circle', s)) : null; L.innerHTML = o.w.d(o.v, o.s, w); if (a) mueve(a, $$('svg', L).map(s => $$('path,circle', s))) }
// pasa de la forma vieja a la nueva sin saltos, si las dos tienen las mismas piezas
function mueve(A, B) { const op = {duration: 380, easing: 'cubic-bezier(.3,0,.2,1)'}, cmd = d => d.replace(/[^a-z]/gi, ''); B.forEach((b, i) => { const a = A[i]; if (!a || a.length != b.length || b.length > 90) return; b.forEach((e, j) => { const q = a[j]; if (q.tagName != e.tagName) return; try { if (e.tagName == 'path') { const u = q.getAttribute('d'), v = e.getAttribute('d'); if (u != v && u.length < 9000 && cmd(u) == cmd(v)) e.animate([{d: `path("${u}")`}, {d: `path("${v}")`}], op) } else { const k = n => ({cx: n.getAttribute('cx') + 'px', cy: n.getAttribute('cy') + 'px'}), u = k(q), v = k(e); if (u.cx != v.cx || u.cy != v.cy) e.animate([u, v], op) } } catch {} }) }) }
// lectura al tocar: una guía vertical con el valor de cada curva
function guia(ev) { const s = ev.target.closest?.('.lienzo svg[data-e]'); $$('.guia').forEach(g => g.remove()); if (!s || ev.target.dataset?.t || ['hmc', 'sensible'].includes(s.closest('.gr').dataset.g)) return; const cs = $$('path.cur', s).filter(p => !p.closest('g')); if (!cs.length || cs.length > 3) return;
  const [L, D, T, B, x0, x1, y0, y1, ey] = s.dataset.e.split(',').map(Number), b = s.getBoundingClientRect(), [, , w, h] = s.getAttribute('viewBox').split(' ').map(Number), k = w / b.width, px = lim((ev.clientX - b.left) * k, L, w - D), vx = x0 + (px - L) / (w - L - D) * (x1 - x0);
  let t = '', R = []; for (const p of cs) { const q = p.getAttribute('d').slice(1).split('L').map(a => a.split(' ').map(Number)); if (q.some((a, i) => i && a[0] < q[i - 1][0] - .01)) return; const i = q.findIndex(a => a[0] >= px); if (i < 0 || px < q[0][0] - 1) continue; const a = q[Math.max(0, i - 1)], c = q[i], f = c[0] == a[0] ? 0 : (px - a[0]) / (c[0] - a[0]), y = a[1] + (c[1] - a[1]) * f, co = p.getAttribute('stroke'); t += `<circle cx="${px}" cy="${y}" r="6" fill="${co}" stroke="var(--sup)" stroke-width="2"/>`; R.push([co, q, y]) }
  if (!R.length) return; const pie = s.querySelector('line[stroke="var(--gris)"]'), suelo = pie ? +pie.getAttribute('y1') : h - B;
  const di = R.map(([co, q, y]) => { if (ey) { const v = y0 + (suelo - y) / (suelo - T) * (y1 - y0); return Math.abs(y1) <= 1.3 && y0 >= 0 ? pct(v) : num(v) } const a = co == C.dat; if (a) return R.length > 1 ? '' : pct((suelo - y) / Math.max(1e-6, suelo - Math.min(...q.map(p => p[1])))) + ' de la altura máxima'; if (R.length > 1) return ''; let I = 0, J = 0; q.forEach((p, i) => { if (i) { const m = (suelo - (p[1] + q[i - 1][1]) / 2) * (p[0] - q[i - 1][0]); J += m; if (p[0] <= px) I += m } }); return J > 0 ? pct(I / J) + ' queda a la izquierda' : '' }).filter(Boolean).join(' · ');
  const txt = num(vx) + (di ? ': ' + di : ''), an = px < w * .3 ? ['start', 8] : px > w * .7 ? ['end', -8] : ['middle', 0];
  s.insertAdjacentHTML('beforeend', `<g class="guia" pointer-events="none"><line x1="${px}" x2="${px}" y1="${T}" y2="${suelo}" stroke="var(--ink)" stroke-width="1.5"/>${t}<text x="${px + an[1]}" y="${T + 4}" text-anchor="${an[0]}" class="tt" stroke="var(--sup)" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${txt}</text></g>`) }
['pointermove', 'pointerdown'].forEach(n => document.addEventListener(n, e => (n == 'pointerdown' || e.pointerType == 'mouse' || e.buttons) && guia(e), {passive: true}));
const montaTodo = (e = document) => $$('.gr:not([data-listo])', e).forEach(monta);
const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function anima(o, n, paso, ms = 60) { clearInterval(o.tm); let i = 0; if (quieto()) { while (i++ < n) paso(i); return pinta(o) } o.tm = setInterval(() => { if (!o.el.isConnected || i++ >= n) return clearInterval(o.tm); paso(i); pinta(o) }, ms) }
document.addEventListener('input', e => { const t = e.target, g = t.closest?.('.gr'); if (!g || t.type != 'range') return; const o = VIVOS.get(g); o.v[t.dataset.k] = +t.value; t.previousElementSibling.textContent = fm(+t.value, t.dataset.f); o.w.cambio?.(o.v, o.s, t.dataset.k, o); $$('input[type=range]', g).forEach(i => { if (+i.value != o.v[i.dataset.k]) { i.value = o.v[i.dataset.k]; i.previousElementSibling.textContent = fm(+i.value, i.dataset.f) } }); pinta(o) });
document.addEventListener('click', e => { const b = e.target.closest?.('button,[data-a]'), g = b?.closest('.gr'); if (!g) return; const o = VIVOS.get(g); if (b.dataset.a) { const [a, x] = b.dataset.a.split(':'); o.w.f[a](o.v, o.s, x, o); if (!o.w.lento?.includes(a)) pinta(o, 1) } else if (b.dataset.k) { o.v[b.dataset.k] = JSON.parse(b.dataset.val); $$(`[data-k="${b.dataset.k}"]`, g).forEach(x => x.setAttribute('aria-pressed', x == b)); o.w.cambio?.(o.v, o.s, b.dataset.k, o); pinta(o, 1) } });
