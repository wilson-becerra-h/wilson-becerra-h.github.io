// Funciones estadísticas del laboratorio. Sin dependencias; también se cargan desde Node para comprobarlas con R.
(function (g) {
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    LG.forEach((c, i) => a += c / (x + i + 1));
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // Gamma incompleta regularizada P(a, x)
  function pgamma(a, x) {
    if (x <= 0) return 0;
    const f = Math.exp(-x + a * Math.log(x) - lgamma(a));
    if (x < a + 1) { let s = 1 / a, d = s; for (let n = 1; n < 2000; n++) { d *= x / (a + n); s += d; if (d < s * 1e-15) break; } return s * f; }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 2000; i++) { const an = -i * (i - a); b += 2; d = 1 / (an * d + b || 1e-300); c = b + an / c || 1e-300; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-15) break; }
    return 1 - f * h;
  }
  // Beta incompleta regularizada
  function pbeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log1p(-x));
    if (x > (a + 1) / (a + b + 2)) return 1 - bt * cf(1 - x, b, a) / b;
    return bt * cf(x, a, b) / a;
    function cf(x, a, b) {
      let c = 1, d = 1 / (1 - (a + b) * x / (a + 1) || 1e-300), h = d;
      for (let m = 1; m < 1000; m++) {
        let aa = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m));
        d = 1 / (1 + aa * d || 1e-300); c = 1 + aa / c || 1e-300; h *= d * c;
        aa = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1));
        d = 1 / (1 + aa * d || 1e-300); c = 1 + aa / c || 1e-300; const e = d * c; h *= e;
        if (Math.abs(e - 1) < 1e-14) break;
      }
      return h;
    }
  }
  const dnorm = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  const pnorm = z => z === 0 ? .5 : z > 0 ? .5 + pgamma(.5, z * z / 2) / 2 : .5 - pgamma(.5, z * z / 2) / 2;
  function root(f, lo, hi) { for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; }
  const qnorm = p => p <= 0 ? -Infinity : p >= 1 ? Infinity : root(z => pnorm(z) - p, -10, 10);
  const pt = (t, v) => { const q = pbeta(v / (v + t * t), v / 2, .5) / 2; return t > 0 ? 1 - q : q; };
  const dt = (t, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - .5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log1p(t * t / v));
  const p2t = (t, v) => pbeta(v / (v + t * t), v / 2, .5);
  const memo = {};
  const qt = (p, v) => { const k = p + '|' + v; return memo[k] ??= p < .5 ? -qt(1 - p, v) : root(t => pt(t, v) - p, 0, 700); };
  const tcrit = (C, v) => qt(.5 + C / 2, v);
  const pchisq = (x, v) => pgamma(v / 2, x / 2);
  const qchisq = (p, v) => root(x => pchisq(x, v) - p, 0, v * 10 + 100);
  const pf1 = (F, a, b) => F <= 0 ? 1 : pbeta(b / (b + a * F), b / 2, a / 2); // cola superior
  // t no central: P(T <= t | v, ncp), integrando sobre la distribución de s/sigma
  function pnct(t, v, nc) {
    const c = Math.log(2) + v / 2 * Math.log(v / 2) - lgamma(v / 2), sd = 1 / Math.sqrt(2 * v);
    const lo = Math.max(1e-9, 1 - 9 * sd), hi = 1 + 9 * sd + (v < 5 ? 2 : 0), n = 400, h = (hi - lo) / n;
    let s = 0;
    for (let i = 0; i <= n; i++) { const u = lo + i * h; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(c + (v - 1) * Math.log(u) - v * u * u / 2) * pnorm(t * u - nc); }
    return Math.min(1, s * h / 3);
  }
  // IC de la delta poblacional, dos grupos independientes (pivote de la t no central)
  function ciD(d, n1, n2, C = .95) {
    const k = Math.sqrt(n1 * n2 / (n1 + n2)), v = n1 + n2 - 2, t = d * k, a = (1 - C) / 2, w = 6 + Math.abs(t) * .5;
    return [root(x => 1 - a - pnct(t, v, x), t - w, t + w) * 1 / k, root(x => a - pnct(t, v, x), t - w, t + w) / k];
  }
  const corrJ = v => Math.exp(lgamma(v / 2) - lgamma((v - 1) / 2)) / Math.sqrt(v / 2);
  const power = (delta, n, C = .95, paired = false, rho = 0) => {
    const v = paired ? n - 1 : 2 * n - 2, nc = paired ? delta * Math.sqrt(n / (2 * (1 - rho))) : delta * Math.sqrt(n / 2), t = tcrit(C, v);
    return 1 - pnct(t, v, nc) + pnct(-t, v, nc);
  };
  // Precisión: margen de error esperado, en unidades de sigma; assur = seguridad (p. ej. 0,99)
  const moePlan = (n, C = .95, paired = false, rho = 0, assur = 0) => {
    const v = paired ? n - 1 : 2 * n - 2, m = tcrit(C, v) * Math.sqrt(paired ? 2 * (1 - rho) / n : 2 / n);
    return assur ? m * Math.sqrt(qchisq(assur, v) / v) : m;
  };
  const sum = a => a.reduce((s, x) => s + x, 0), mean = a => sum(a) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)); };
  const quant = (a, p) => { const b = [...a].sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((b[i + 1] ?? b[i]) - b[i]); };
  const cor = (x, y) => { const mx = mean(x), my = mean(y); return sum(x.map((v, i) => (v - mx) * (y[i] - my))) / ((x.length - 1) * sd(x) * sd(y)); };
  // Un grupo
  const one = (M, s, n, C = .95, mu0 = 0) => { const se = s / Math.sqrt(n), v = n - 1, moe = tcrit(C, v) * se, t = (M - mu0) / se; return { se, df: v, moe, lo: M - moe, hi: M + moe, t, p: p2t(t, v) }; };
  function two(m1, s1, n1, m2, s2, n2, C = .95) {
    const D = m2 - m1, v = n1 + n2 - 2, sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / v), se = sp * Math.sqrt(1 / n1 + 1 / n2), moe = tcrit(C, v) * se, t = D / se;
    const a = s1 * s1 / n1, b = s2 * s2 / n2, seW = Math.sqrt(a + b), vW = (a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1)), moeW = tcrit(C, vW) * seW, d = D / sp;
    return { D, df: v, sp, se, moe, lo: D - moe, hi: D + moe, t, p: p2t(t, v), W: { se: seW, df: vW, moe: moeW, lo: D - moeW, hi: D + moeW, t: D / seW, p: p2t(D / seW, vW) }, d, du: d * corrJ(v), dci: ciD(d, n1, n2, C) };
  }
  function paired(m1, s1, m2, s2, r, n, C = .95) {
    const D = m2 - m1, sdif = Math.sqrt(s1 * s1 + s2 * s2 - 2 * r * s1 * s2), o = one(D, sdif, n, C), sav = Math.sqrt((s1 * s1 + s2 * s2) / 2), d = D / sav, v = n - 1;
    const a = s1 * s1, b = s2 * s2, seD = Math.sqrt(d * d * (a * a + b * b + 2 * r * r * a * b) / (8 * v * sav ** 4) + sdif * sdif / (v * sav * sav)), z = qnorm(.5 + C / 2);
    return { D, sdif, sav, d, du: d * corrJ(v), dci: [d - z * seD, d + z * seD], ...o };
  }
  const ciR = (r, n, C = .95) => { const z = Math.atanh(r), e = qnorm(.5 + C / 2) / Math.sqrt(n - 3); return [Math.tanh(z - e), Math.tanh(z + e)]; };
  const pR = (r, n) => p2t(r * Math.sqrt((n - 2) / (1 - r * r)), n - 2);
  const zou = (e1, c1, e2, c2) => { const D = e1 - e2; return [D - Math.hypot(e1 - c1[0], c2[1] - e2), D + Math.hypot(c1[1] - e1, e2 - c2[0])]; };
  const difR = (r1, n1, r2, n2, C = .95) => zou(r1, ciR(r1, n1, C), r2, ciR(r2, n2, C));
  const wilson = (x, n, C = .95) => { const p = x / n, z = qnorm(.5 + C / 2), k = z * z, c = (2 * n * p + k) / (2 * (n + k)), e = z * Math.sqrt(k + 4 * n * p * (1 - p)) / (2 * (n + k)); return [Math.max(0, c - e), Math.min(1, c + e)]; };
  const difP = (x1, n1, x2, n2, C = .95) => zou(x1 / n1, wilson(x1, n1, C), x2 / n2, wilson(x2, n2, C)); // Newcombe
  function chi22(a, b, c, d) {
    const N = a + b + c + d, R = [a + b, c + d], K = [a + c, b + d], O = [a, b, c, d], E = [R[0] * K[0] / N, R[0] * K[1] / N, R[1] * K[0] / N, R[1] * K[1] / N];
    const x = sum(O.map((o, i) => (o - E[i]) ** 2 / E[i])); return { x, p: 1 - pchisq(x, 1), phi: Math.sqrt(x / N), E, N };
  }
  function reg(x, y, C = .95) {
    const n = x.length, mx = mean(x), my = mean(y), sx = sd(x), sy = sd(y), r = cor(x, y), b = r * sy / sx, a = my - b * mx, res = y.map((v, i) => v - a - b * x[i]);
    const sr = Math.sqrt(sum(res.map(e => e * e)) / (n - 2)), Sxx = (n - 1) * sx * sx, t = tcrit(C, n - 2), seb = sr / Math.sqrt(Sxx);
    return { n, mx, my, sx, sy, r, a, b, res, sr, bci: [b - t * seb, b + t * seb], at: q => { const f = a + b * q, h = 1 / n + (q - mx) ** 2 / Sxx; return { f, m: t * sr * Math.sqrt(h), p: t * sr * Math.sqrt(1 + h) }; } };
  }
  function meta(st, C = .95) { // st: [{es, v}] ; efectos aleatorios de DerSimonian-Laird
    const z = qnorm(.5 + C / 2), w = st.map(s => 1 / s.v), W = sum(w), fe = sum(st.map((s, i) => s.es * w[i])) / W, Q = sum(st.map((s, i) => w[i] * (s.es - fe) ** 2)), df = st.length - 1;
    const c = W - sum(w.map(x => x * x)) / W, t2 = df > 0 ? Math.max(0, (Q - df) / c) : 0, w2 = st.map(s => 1 / (s.v + t2)), W2 = sum(w2), re = sum(st.map((s, i) => s.es * w2[i])) / W2, sf = 1 / Math.sqrt(W), sr = 1 / Math.sqrt(W2);
    return { FE: { es: fe, se: sf, lo: fe - z * sf, hi: fe + z * sf, w: w.map(x => x / W) }, RE: { es: re, se: sr, lo: re - z * sr, hi: re + z * sr, w: w2.map(x => x / W2) }, Q, df, t2, I2: Q > 0 ? Math.max(0, (Q - df) / Q) : 0, DR: sr / sf, pQ: 1 - pchisq(Q, df) };
  }
  const vD = (d, n1, n2) => (n1 + n2) / (n1 * n2) + d * d / (2 * (n1 + n2));
  function anova(m, s, n) { // medias, DT y n por grupo
    const N = sum(n), k = m.length, G = sum(m.map((x, i) => x * n[i])) / N, sb = sum(m.map((x, i) => n[i] * (x - G) ** 2)), v = N - k, sw = sum(s.map((x, i) => (n[i] - 1) * x * x)), mse = sw / v, F = sb / (k - 1) / mse;
    return { F, df1: k - 1, df2: v, p: pf1(F, k - 1, v), eta: sb / (sb + sw), sp: Math.sqrt(mse), sb, sw };
  }
  const contrast = (c, m, n, sp, v, C = .95) => { const D = sum(c.map((x, i) => x * m[i])), se = sp * Math.sqrt(sum(c.map((x, i) => x * x / n[i]))), moe = tcrit(C, v) * se; return { D, se, moe, lo: D - moe, hi: D + moe, t: D / se, p: p2t(D / se, v), d: D / sp }; };
  // Azar reproducible
  function rng(seed) { let a = seed >>> 0; const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; u.n = (m = 0, s = 1) => m + s * Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); u.i = (a, b) => a + Math.floor(u() * (b - a + 1)); return u; }
  // Muestras con estadísticos exactos (media, DT y correlación pedidas)
  const zs = a => { const m = mean(a), s = sd(a); return a.map(x => (x - m) / s); };
  const exact = (u, n, m, s) => zs(Array.from({ length: n }, () => u.n())).map(z => m + s * z);
  function exact2(u, n, r) { const x = zs(Array.from({ length: n }, () => u.n())); let e = Array.from({ length: n }, () => u.n()); const q = cor(x, e), se = sd(e); e = zs(zs(e).map((v, i) => v - q * x[i])); return [x, x.map((v, i) => r * v + Math.sqrt(1 - r * r) * e[i])]; }
  const S = { lgamma, pgamma, pbeta, dnorm, pnorm, qnorm, pt, dt, p2t, qt, tcrit, pchisq, qchisq, pf1, pnct, ciD, corrJ, power, moePlan, sum, mean, sd, quant, cor, one, two, paired, ciR, pR, difR, wilson, difP, chi22, reg, meta, vD, anova, contrast, rng, exact, exact2 };
  if (typeof module !== 'undefined') module.exports = S; else g.S = S;
})(this);
