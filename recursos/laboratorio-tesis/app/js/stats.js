/* Motor estadístico del laboratorio. Funciones puras, sin dependencias. */
const S = (() => {
  // ---------- funciones especiales ----------
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // beta incompleta regularizada I_x(a,b)
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * bcf(x, a, b) / a : 1 - bt * bcf(1 - x, b, a) / b;
  }
  function bcf(x, a, b) {
    const T = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1);
    if (Math.abs(d) < T) d = T; d = 1 / d; let h = d;
    for (let m = 1; m <= 1000; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < T) d = T; c = 1 + aa / c; if (Math.abs(c) < T) c = T; d = 1 / d; h *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
      d = 1 + aa * d; if (Math.abs(d) < T) d = T; c = 1 + aa / c; if (Math.abs(c) < T) c = T; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break;
    }
    return h;
  }
  // gamma incompleta regularizada superior Q(a,x)
  function gammaq(a, x) {
    if (x <= 0) return 1;
    const g = Math.exp(-x + a * Math.log(x) - lgamma(a));
    if (x < a + 1) { let s = 1 / a, t = s; for (let n = 1; n < 2000; n++) { t *= x / (a + n); s += t; if (t < s * 1e-15) break; } return 1 - s * g; }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 2000; i++) { const an = -i * (i - a); b += 2; d = 1 / (an * d + b || 1e-300); c = b + an / c || 1e-300; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-15) break; }
    return g * h;
  }
  // ---------- distribuciones ----------
  const phi = z => Math.exp(-(z ** 2) / 2) / Math.sqrt(2 * Math.PI);
  const pnorm = z => z < 0 ? 0.5 * gammaq(0.5, z * z / 2) : 1 - 0.5 * gammaq(0.5, z * z / 2);
  // raíz por bisección de una función monótona creciente o decreciente
  function root(f, lo, hi, n = 100) {
    let a = f(lo); for (let i = 0; i < n; i++) { const m = (lo + hi) / 2, v = f(m); if ((v < 0) === (a < 0)) lo = m; else hi = m; if (Math.abs(hi - lo) < 1e-11 * (1 + Math.abs(lo))) break; }
    return (lo + hi) / 2;
  }
  const qnorm = p => p <= 0 ? -Infinity : p >= 1 ? Infinity : root(z => pnorm(z) - p, -40, 40);
  const pt = (t, v) => { const p = 0.5 * ibeta(v / (v + t * t), v / 2, 0.5); return t > 0 ? 1 - p : p; };
  const pt2 = (t, v) => ibeta(v / (v + t * t), v / 2, 0.5);           // bilateral
  const qt = (p, v) => p === 0.5 ? 0 : p < 0.5 ? -qt(1 - p, v) : root(t => pt(t, v) - p, 0, 1e4, 200);
  const pfUp = (f, a, b) => f <= 0 ? 1 : ibeta(b / (b + a * f), b / 2, a / 2);
  const qf = (p, a, b) => root(f => (1 - pfUp(f, a, b)) - p, 0, 1e5, 200);
  const pchiUp = (x, v) => gammaq(v / 2, x / 2);
  const qchi = (p, v) => root(x => (1 - pchiUp(x, v)) - p, 0, 1e4, 200);
  // Gauss-Legendre compuesto de 8 puntos
  const GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363], GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
  function integ(f, a, b, n = 16) {
    const h = (b - a) / n / 2; let s = 0;
    for (let i = 0; i < n; i++) { const c = a + (2 * i + 1) * h; for (let j = 0; j < 4; j++) s += GW[j] * (f(c - h * GX[j]) + f(c + h * GX[j])); }
    return s * h;
  }
  // densidad de s = sqrt(chi2_v / v)
  function ds(s, v) { return s <= 0 ? 0 : Math.exp(Math.log(2) + (v / 2) * Math.log(v / 2) - lgamma(v / 2) + (v - 1) * Math.log(s) - v * s * s / 2); }
  function sRange(v) { const w = 8 / Math.sqrt(2 * v); return [Math.max(0, 1 - w), 1 + w + (v < 5 ? 3 : 0)]; }
  // t no central: P(T <= t)
  function pnct(t, v, d) { const [a, b] = sRange(v); return integ(s => pnorm(t * s - d) * ds(s, v), a, b, 24); }
  // F no central: P(F > f)
  function pncfUp(f, a, b, l) {
    if (l <= 0) return pfUp(f, a, b);
    const y = a * f / (a * f + b), h = l / 2, k0 = Math.floor(h);
    const term = k => Math.exp(-h + k * Math.log(h) - lgamma(k + 1)) * ibeta(y, a / 2 + k, b / 2);
    let s = 0; const w = Math.ceil(9 * Math.sqrt(h) + 25);
    for (let k = Math.max(0, k0 - w); k <= k0 + w; k++) s += term(k);
    return 1 - s;
  }
  // rango estudentizado: P(Q > q), k medias, v gl
  function ptukeyUp(q, k, v) {
    if (q <= 0) return 1;
    const inner = w => k * integ(z => phi(z) * Math.pow(Math.max(0, pnorm(z) - pnorm(z - w)), k - 1), -8, 8 + w, 24);
    if (v > 5000) return 1 - inner(q);
    const [a, b] = sRange(v);
    // tabla de inner para no reevaluar la doble integral punto a punto
    return Math.min(1, Math.max(0, 1 - integ(s => ds(s, v) * inner(q * s), a, b, 10)));
  }
  const qtukey = (p, k, v) => root(q => (1 - ptukeyUp(q, k, v)) - p, 0, 60, 34);

  // ---------- descriptiva ----------
  const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;
  const vari = a => { const m = mean(a); return sum(a.map(x => (x - m) ** 2)) / (a.length - 1); };
  const sd = a => Math.sqrt(vari(a));
  const sorted = a => [...a].sort((x, y) => x - y);
  const quant = (a, p) => { const s = sorted(a), h = (s.length - 1) * p, i = Math.floor(h); return s[i] + (h - i) * ((s[i + 1] ?? s[i]) - s[i]); };
  function describe(a) {
    const n = a.length, m = mean(a), s = n > 1 ? sd(a) : NaN, q1 = quant(a, .25), q3 = quant(a, .75), iqr = q3 - q1;
    const g = n > 2 ? n / ((n - 1) * (n - 2)) * sum(a.map(x => ((x - m) / s) ** 3)) : NaN;
    const k = n > 3 ? n * (n + 1) / ((n - 1) * (n - 2) * (n - 3)) * sum(a.map(x => ((x - m) / s) ** 4)) - 3 * (n - 1) ** 2 / ((n - 2) * (n - 3)) : NaN;
    const seG = Math.sqrt(6 * n * (n - 1) / ((n - 2) * (n + 1) * (n + 3))), seK = 2 * seG * Math.sqrt((n * n - 1) / ((n - 3) * (n + 5)));
    const se = s / Math.sqrt(n), tc = n > 1 ? qt(.975, n - 1) : NaN;
    return { n, m, s, se, lo: m - tc * se, hi: m + tc * se, med: quant(a, .5), q1, q3, iqr, min: Math.min(...a), max: Math.max(...a), cv: s / Math.abs(m), g, k, seG, seK,
      out: a.filter(x => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr) };
  }
  function ranks(a) {
    const ix = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length); let ties = 0;
    for (let i = 0; i < ix.length;) { let j = i; while (j + 1 < ix.length && ix[j + 1][0] === ix[i][0]) j++; const t = j - i + 1; ties += t ** 3 - t; for (let k = i; k <= j; k++) r[ix[k][1]] = (i + j) / 2 + 1; i = j + 1; }
    return { r, ties };
  }
  // Shapiro-Wilk, algoritmo AS R94 de Royston (1995)
  function shapiro(a) {
    const n = a.length, x = sorted(a); if (n < 3 || x[0] === x[n - 1]) return null;
    const m = x.map((_, i) => qnorm((i + 1 - .375) / (n + .25))), mm = sum(m.map(v => v * v)), u = 1 / Math.sqrt(n), w = Array(n);
    const poly = (c, v) => c.reduce((s, ci, i) => s + ci * v ** i, 0);
    if (n === 3) { w[2] = Math.SQRT1_2; w[0] = -w[2]; w[1] = 0; }
    else {
      const an = poly([m[n - 1] / Math.sqrt(mm), .221157, -.147981, -2.07119, 4.434685, -2.706056], u);
      if (n > 5) {
        const an1 = poly([m[n - 2] / Math.sqrt(mm), .042981, -.293762, -1.752461, 5.682633, -3.582633], u);
        const f = Math.sqrt((mm - 2 * m[n - 1] ** 2 - 2 * m[n - 2] ** 2) / (1 - 2 * an ** 2 - 2 * an1 ** 2));
        for (let i = 2; i < n - 2; i++) w[i] = m[i] / f; w[n - 1] = an; w[n - 2] = an1; w[0] = -an; w[1] = -an1;
      } else { const f = Math.sqrt((mm - 2 * m[n - 1] ** 2) / (1 - 2 * an ** 2)); for (let i = 1; i < n - 1; i++) w[i] = m[i] / f; w[n - 1] = an; w[0] = -an; }
    }
    const mu = mean(x), W = Math.min(1, sum(x.map((v, i) => w[i] * v)) ** 2 / sum(x.map(v => (v - mu) ** 2)));
    let p;
    if (n === 3) p = Math.max(0, 6 / Math.PI * (Math.asin(Math.sqrt(W)) - Math.asin(Math.sqrt(.75))));
    else {
      let y = Math.log(1 - W), mu2, sg; const ln = Math.log(n);
      if (n <= 11) { const g = poly([-2.273, .459], n); if (y >= g) return { W, p: 1e-99 }; y = -Math.log(g - y); mu2 = poly([.544, -.39978, .025054, -6.714e-4], n); sg = Math.exp(poly([1.3822, -.77857, .062767, -.0020322], n)); }
      else { mu2 = poly([-1.5861, -.31082, -.083751, .0038915], ln); sg = Math.exp(poly([-.4803, -.082676, .0030302], ln)); }
      p = 1 - pnorm((y - mu2) / sg);
    }
    return { W, p };
  }
  // ---------- intervalos para el tamaño del efecto ----------
  function ciNct(t, v, c = .95) { const al = (1 - c) / 2, w = 12 + Math.abs(t) * 1.5; return [root(d => pnct(t, v, d) - (1 - al), t - w, t + w, 60), root(d => pnct(t, v, d) - al, t - w, t + w, 60)]; }
  function ciNcf(F, a, b, c = .9) {
    const al = (1 - c) / 2, up = p => { const f = l => (1 - pncfUp(F, a, b, l)) - p; return f(0) <= 0 ? 0 : root(f, 0, F * a * 6 + 60, 60); };
    return [up(1 - al), up(al)];
  }
  // ---------- dos grupos ----------
  function ttest(x, y) {
    const n1 = x.length, n2 = y.length, v1 = vari(x), v2 = vari(y), dif = mean(x) - mean(y), gl = n1 + n2 - 2;
    const sp = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / gl), se = sp * Math.sqrt(1 / n1 + 1 / n2), t = dif / se;
    const a = v1 / n1, b = v2 / n2, seW = Math.sqrt(a + b), glW = (a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1)), tW = dif / seW;
    const d = dif / sp, J = 1 - 3 / (4 * gl - 1), k = Math.sqrt(1 / n1 + 1 / n2), nc = ciNct(t, gl);
    const q = qt(.975, gl), qW = qt(.975, glW);
    return { dif, sp, student: { t, gl, p: pt2(t, gl), lo: dif - q * se, hi: dif + q * se }, welch: { t: tW, gl: glW, p: pt2(tW, glW), lo: dif - qW * seW, hi: dif + qW * seW }, d, g: d * J, dlo: nc[0] * k, dhi: nc[1] * k };
  }
  function tpaired(x, y) {
    const df = x.map((v, i) => v - y[i]), n = df.length, m = mean(df), s = sd(df), se = s / Math.sqrt(n), t = m / se, q = qt(.975, n - 1), nc = ciNct(t, n - 1);
    return { df, dif: m, s, t, gl: n - 1, p: pt2(t, n - 1), lo: m - q * se, hi: m + q * se, dz: m / s, dlo: nc[0] / Math.sqrt(n), dhi: nc[1] / Math.sqrt(n), dav: m / Math.sqrt((vari(x) + vari(y)) / 2), r: pearson(x, y).r };
  }
  function mannw(x, y) {
    const n1 = x.length, n2 = y.length, N = n1 + n2, { r, ties } = ranks([...x, ...y]), R1 = sum(r.slice(0, n1)), U = R1 - n1 * (n1 + 1) / 2, mu = n1 * n2 / 2;
    const sg = Math.sqrt(n1 * n2 / 12 * (N + 1 - ties / (N * (N - 1)))), z = (U - mu - Math.sign(U - mu) * .5) / sg;
    let p, exact = false;
    if (!ties && n1 < 50 && n2 < 50) {
      // distribución exacta de U por recurrencia
      const M = n1 * n2; let c = Array(M + 1).fill(0); c[0] = 1;
      for (let i = 1; i <= n1; i++) { for (let j = M; j >= n2 + i; j--) c[j] -= c[j - n2 - i]; for (let j = i; j <= M; j++) c[j] += c[j - i]; }
      const tot = sum(c), lo = Math.min(U, M - U); p = Math.min(1, 2 * sum(c.slice(0, lo + 1)) / tot); exact = true;
    } else p = Math.min(1, 2 * (1 - pnorm(Math.abs(z))));
    return { U, U2: n1 * n2 - U, z: (U - mu) / sg, p, exact, rb: 2 * U / (n1 * n2) - 1 };
  }
  function wilcoxon(x, y) {
    const d = x.map((v, i) => +(v - y[i]).toPrecision(12)).filter(v => v !== 0), n = d.length, { r, ties } = ranks(d.map(Math.abs)), Wp = sum(r.filter((_, i) => d[i] > 0)), T = n * (n + 1) / 2, Wm = T - Wp;
    const sg = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - ties / 48), z = (Wp - T / 2) / sg; let p, exact = false;
    if (!ties && n < 50 && n === x.length) { let c = Array(T + 1).fill(0); c[0] = 1; for (let i = 1; i <= n; i++) for (let j = T; j >= i; j--) c[j] += c[j - i]; p = Math.min(1, 2 * sum(c.slice(0, Math.min(Wp, Wm) + 1)) / 2 ** n); exact = true; }
    else p = Math.min(1, 2 * (1 - pnorm(Math.max(0, Math.abs(Wp - T / 2) - .5) / sg)));
    return { Wp, Wm, z, p, exact, n, rb: (Wp - Wm) / T };
  }
  // ---------- varios grupos ----------
  function anova(gs) {
    const all = gs.flat(), N = all.length, k = gs.length, G = mean(all), sb = sum(gs.map(g => g.length * (mean(g) - G) ** 2)), sw = sum(gs.map(g => { const m = mean(g); return sum(g.map(x => (x - m) ** 2)); }));
    const a = k - 1, b = N - k, mb = sb / a, mw = sw / b, F = mb / mw, [l1, l2] = ciNcf(F, a, b);
    return { sb, sw, st: sb + sw, a, b, mb, mw, F, p: pfUp(F, a, b), eta: sb / (sb + sw), om: Math.max(0, (sb - a * mw) / (sb + sw + mw)), elo: l1 / (l1 + N), ehi: l2 / (l2 + N) };
  }
  function welchF(gs) {
    const k = gs.length, w = gs.map(g => g.length / vari(g)), W = sum(w), ms = gs.map(mean), mw = sum(ms.map((m, i) => m * w[i])) / W;
    const L = sum(gs.map((g, i) => (1 - w[i] / W) ** 2 / (g.length - 1))), F = sum(ms.map((m, i) => w[i] * (m - mw) ** 2)) / (k - 1) / (1 + 2 * (k - 2) / (k * k - 1) * L), b = (k * k - 1) / (3 * L);
    return { F, a: k - 1, b, p: pfUp(F, k - 1, b) };
  }
  function levene(gs) { const z = gs.map(g => { const m = quant(g, .5); return g.map(x => Math.abs(x - m)); }), k = gs.length, N = z.flat().length, G = mean(z.flat()), sb = sum(z.map(g => g.length * (mean(g) - G) ** 2)) / (k - 1), sw = sum(z.map(g => { const m = mean(g); return sum(g.map(x => (x - m) ** 2)); })) / (N - k), F = sb / sw; return { F, a: k - 1, b: N - k, p: pfUp(F, k - 1, N - k) }; }
  const pairs = k => { const o = []; for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) o.push([i, j]); return o; };
  function tukey(gs) {
    const A = anova(gs), k = gs.length, qc = qtukey(.95, k, A.b);
    return pairs(k).map(([i, j]) => { const dif = mean(gs[i]) - mean(gs[j]), se = Math.sqrt(A.mw / 2 * (1 / gs[i].length + 1 / gs[j].length)); return { i, j, dif, p: ptukeyUp(Math.abs(dif) / se, k, A.b), lo: dif - qc * se, hi: dif + qc * se, g: dif / Math.sqrt(A.mw) }; });
  }
  function gamesHowell(gs) {
    const k = gs.length;
    return pairs(k).map(([i, j]) => { const x = gs[i], y = gs[j], a = vari(x) / x.length, b = vari(y) / y.length, dif = mean(x) - mean(y), se = Math.sqrt((a + b) / 2), v = (a + b) ** 2 / (a * a / (x.length - 1) + b * b / (y.length - 1)), qc = qtukey(.95, k, v), T = ttest0(x, y); return { i, j, dif, p: ptukeyUp(Math.abs(dif) / se, k, v), lo: dif - qc * se, hi: dif + qc * se, g: T }; });
  }
  const ttest0 = (x, y) => (mean(x) - mean(y)) / Math.sqrt(((x.length - 1) * vari(x) + (y.length - 1) * vari(y)) / (x.length + y.length - 2));
  function holm(ps) { const ix = ps.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]), o = []; let m = 0; ix.forEach(([p, i], r) => { m = Math.max(m, Math.min(1, p * (ps.length - r))); o[i] = m; }); return o; }
  function kruskal(gs) {
    const all = gs.flat(), N = all.length, { r, ties } = ranks(all); let o = 0; const R = gs.map(g => { const s = sum(r.slice(o, o + g.length)); o += g.length; return s; });
    const C = 1 - ties / (N ** 3 - N), H = (12 / (N * (N + 1)) * sum(R.map((s, i) => s * s / gs[i].length)) - 3 * (N + 1)) / C, v = gs.length - 1;
    const sg = N * (N + 1) / 12 - ties / (12 * (N - 1)), pr = pairs(gs.length).map(([i, j]) => { const z = (R[i] / gs[i].length - R[j] / gs[j].length) / Math.sqrt(sg * (1 / gs[i].length + 1 / gs[j].length)); return { i, j, z, p0: 2 * (1 - pnorm(Math.abs(z))) }; }), ad = holm(pr.map(q => q.p0));
    pr.forEach((q, i) => q.p = ad[i]); return { H, v, p: pchiUp(H, v), eps: H / (N - 1), dunn: pr };
  }
  // medidas repetidas de un factor: cols = condiciones con los mismos n participantes
  function rmAnova(cs) {
    const k = cs.length, n = cs[0].length, G = mean(cs.flat()), cm = cs.map(mean), sm = cs[0].map((_, i) => mean(cs.map(c => c[i])));
    const sc = n * sum(cm.map(m => (m - G) ** 2)), ss = k * sum(sm.map(m => (m - G) ** 2)), st = sum(cs.flat().map(x => (x - G) ** 2)), se = st - sc - ss, a = k - 1, b = a * (n - 1), F = (sc / a) / (se / b);
    const cov = cs.map((x, i) => cs.map((y, j) => sum(x.map((v, h) => (v - cm[i]) * (y[h] - cm[j]))) / (n - 1))), rm = cov.map(mean), gm = mean(rm), dg = mean(cov.map((r, i) => r[i]));
    const eps = Math.max(1 / a, Math.min(1, (k * (dg - gm)) ** 2 / (a * (sum(cov.flat().map(v => v * v)) - 2 * k * sum(rm.map(v => v * v)) + k * k * gm * gm))));
    const po = pairs(k).map(([i, j]) => ({ i, j, ...tpaired(cs[i], cs[j]) })), ad = holm(po.map(q => q.p)); po.forEach((q, i) => q.p = ad[i]);
    return { sc, ss, se, a, b, F, p: pfUp(F, a, b), eps, pgg: pfUp(F, a * eps, b * eps), etap: sc / (sc + se), post: po };
  }
  function friedman(cs) {
    const k = cs.length, n = cs[0].length; let ties = 0; const R = Array(k).fill(0);
    for (let i = 0; i < n; i++) { const o = ranks(cs.map(c => c[i])); ties += o.ties; o.r.forEach((v, j) => R[j] += v); }
    const Q = (12 / (n * k * (k + 1)) * sum(R.map(r => r * r)) - 3 * n * (k + 1)) / (1 - ties / (n * k * (k * k - 1)));
    const post = pairs(k).map(([i, j]) => ({ i, j, ...wilcoxon(cs[i], cs[j]) })), ad = holm(post.map(q => q.p)); post.forEach((q, i) => q.p = ad[i]);
    return { Q, v: k - 1, p: pchiUp(Q, k - 1), W: Q / (n * (k - 1)), post };
  }
  // ---------- asociación ----------
  function corCI(r, n, kind) { const se = Math.sqrt((kind === 's' ? 1 + r * r / 2 : 1) / (n - 3)), z = Math.atanh(Math.max(-.999999, Math.min(.999999, r))); return [Math.tanh(z - 1.959964 * se), Math.tanh(z + 1.959964 * se)]; }
  function pearson(x, y) {
    const n = x.length, mx = mean(x), my = mean(y), sxy = sum(x.map((v, i) => (v - mx) * (y[i] - my))), sx = sum(x.map(v => (v - mx) ** 2)), sy = sum(y.map(v => (v - my) ** 2)), r = Math.max(-1, Math.min(1, sxy / Math.sqrt(sx * sy))), t = r * Math.sqrt((n - 2) / (1 - r * r)), [lo, hi] = corCI(r, n), b = sxy / sx;
    return { r, n, gl: n - 2, t, p: Math.abs(r) === 1 ? 0 : pt2(t, n - 2), lo, hi, b, a: my - b * mx };
  }
  function spearman(x, y) { const o = pearson(ranks(x).r, ranks(y).r), [lo, hi] = corCI(o.r, x.length, 's'); return { ...o, lo, hi }; }
  function kendall(x, y) {
    const n = x.length; let c = 0, tx = 0, ty = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = Math.sign(x[i] - x[j]), b = Math.sign(y[i] - y[j]); c += a * b; tx += a !== 0; ty += b !== 0; }
    return { tau: c / Math.sqrt(tx * ty) };
  }
  function chi2(t) {
    const R = t.map(sum), C = t[0].map((_, j) => sum(t.map(r => r[j]))), N = sum(R), E = t.map((r, i) => r.map((_, j) => R[i] * C[j] / N)), v = (R.length - 1) * (C.length - 1);
    let X = 0, low = 0; const res = t.map((r, i) => r.map((o, j) => { const e = E[i][j]; X += (o - e) ** 2 / e; if (e < 5) low++; return (o - e) / Math.sqrt(e * (1 - R[i] / N) * (1 - C[j] / N)); }));
    const o = { X, v, p: pchiUp(X, v), E, res, R, C, N, low, cells: R.length * C.length, minE: Math.min(...E.flat()), V: Math.sqrt(X / (N * Math.min(R.length - 1, C.length - 1))) };
    if (R.length === 2 && C.length === 2) {
      const [[a, b], [c, d]] = t, lh = x => lgamma(R[0] + 1) + lgamma(R[1] + 1) + lgamma(C[0] + 1) + lgamma(C[1] + 1) - lgamma(N + 1) - lgamma(x + 1) - lgamma(R[0] - x + 1) - lgamma(C[0] - x + 1) - lgamma(R[1] - C[0] + x + 1), p0 = lh(a); let p = 0;
      for (let x = Math.max(0, C[0] - R[1]); x <= Math.min(R[0], C[0]); x++) if (lh(x) <= p0 + 1e-7) p += Math.exp(lh(x));
      const h = t.flat().some(v => v === 0) ? .5 : 0, or = (a + h) * (d + h) / ((b + h) * (c + h)), s = Math.sqrt(1 / (a + h) + 1 / (b + h) + 1 / (c + h) + 1 / (d + h));
      Object.assign(o, { fisher: Math.min(1, p), or, orlo: Math.exp(Math.log(or) - 1.959964 * s), orhi: Math.exp(Math.log(or) + 1.959964 * s), haldane: h > 0 });
    }
    return o;
  }
  // ---------- potencia ----------
  const pw = {
    t2: (d, n1, n2, al = .05, tails = 2) => { const v = n1 + n2 - 2, nc = Math.abs(d) * Math.sqrt(n1 * n2 / (n1 + n2)), c = qt(1 - al / tails, v); return 1 - pnct(c, v, nc) + (tails === 2 ? pnct(-c, v, nc) : 0); },
    t1: (d, n, al = .05, tails = 2) => { const v = n - 1, nc = Math.abs(d) * Math.sqrt(n), c = qt(1 - al / tails, v); return 1 - pnct(c, v, nc) + (tails === 2 ? pnct(-c, v, nc) : 0); },
    f: (f, k, n, al = .05) => { const N = n * k; return pncfUp(qf(1 - al, k - 1, N - k), k - 1, N - k, f * f * N); },
    r: (r, n, al = .05, tails = 2) => { const c = qnorm(1 - al / tails), z = Math.atanh(Math.abs(r)) * Math.sqrt(n - 3); return 1 - pnorm(c - z) + (tails === 2 ? pnorm(-c - z) : 0); },
    p2: (a, b, n, al = .05, tails = 2) => { const q = (a + b) / 2, c = qnorm(1 - al / tails); return pnorm((Math.abs(a - b) * Math.sqrt(n) - c * Math.sqrt(2 * q * (1 - q))) / Math.sqrt(a * (1 - a) + b * (1 - b))); }
  };
  function minN(f, target, lo) { let hi = lo; while (f(hi) < target) { hi = Math.ceil(hi * 1.6) + 1; if (hi > 2e6) return Infinity; } while (hi - lo > 1) { const m = (lo + hi) >> 1; if (f(m) >= target) hi = m; else lo = m; } return f(lo) >= target ? lo : hi; }
  // ---------- azar ----------
  function rng(seed) { let a = seed >>> 0; const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); return { u, n }; }
  return { lgamma, pnorm, qnorm, phi, pt, pt2, qt, pfUp, qf, pchiUp, qchi, pnct, pncfUp, ptukeyUp, qtukey, root, sum, mean, vari, sd, sorted, quant, describe, ranks, shapiro, ciNct, ciNcf, ttest, tpaired, mannw, wilcoxon, anova, welchF, levene, tukey, gamesHowell, holm, kruskal, rmAnova, friedman, pearson, spearman, kendall, corCI, chi2, pw, minN, rng };
})();
if (typeof module !== 'undefined') module.exports = S;
