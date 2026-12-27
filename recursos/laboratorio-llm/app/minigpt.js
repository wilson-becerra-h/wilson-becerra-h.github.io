// Mini-GPT en JavaScript: la misma cuenta que hace PyTorch, con los pesos entrenados de pesos.js
const GPT = (() => {
  const { voc, D, H, L, T, W } = MINIGPT, dh = D / H, ix = new Map(voc.map((w, i) => [w, i]));
  const P = {};
  for (const k in W) { const { f, e, b } = W[k], s = atob(b), a = new Float32Array(s.length / 2); for (let i = 0; i < a.length; i++) { let v = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; a[i] = v * e; } P[k] = { a, f }; }
  const lin = (n, x, b) => { const { a, f: [s, e] } = P[n], r = Array(s); for (let i = 0; i < s; i++) { let t = b ? P[b].a[i] : 0; for (let j = 0; j < e; j++) t += a[i * e + j] * x[j]; r[i] = t; } return r; };
  const norma = (n, x) => { const m = Math.sqrt(punto(x, x) / D + 1e-6), g = P[n].a; return x.map((v, i) => v * g[i] / m); };
  const gira = (x, t) => { const m = dh / 2, r = Array(dh); for (let i = 0; i < m; i++) { const w = t / 100 ** (i / m), c = Math.cos(w), s = Math.sin(w); r[i] = x[i] * c - x[i + m] * s; r[i + m] = x[i] * s + x[i + m] * c; } return r; };
  const sumar = (a, b) => a.map((v, i) => v + b[i]);
  const emb = i => [...P['E.weight'].a.slice(i * D, (i + 1) * D)];
  const salida = x => softmax(lin('E.weight', norma('n.g', x))); // el embedding se reutiliza como cabeza de salida
  // apagadas: conjunto de 'capa.cabeza' que no aportan nada; sirve para ver qué hace cada una
  function pasar(ids, apagadas = new Set()) {
    let x = ids.map(emb); const est = [x], at = [], act = [], medio = [];
    for (let l = 0; l < L; l++) {
      const h = x.map(v => norma(`B.${l}.n1.g`, v)), q = h.map(v => lin(`B.${l}.q.weight`, v)), k = h.map(v => lin(`B.${l}.k.weight`, v)), vv = h.map(v => lin(`B.${l}.v.weight`, v));
      const A = [], sal = ids.map(() => Array(D).fill(0));
      for (let c = 0; c < H; c++) {
        const tr = (m, g) => m.map((v, t) => { const s = v.slice(c * dh, (c + 1) * dh); return g ? gira(s, t) : s; }), Q = tr(q, 1), K = tr(k, 1), V = tr(vv);
        A.push(Q.map((a, i) => { const p = softmax(K.slice(0, i + 1).map(b => punto(a, b) / Math.sqrt(dh))); if (!apagadas.has(l + '.' + c)) p.forEach((w, j) => { for (let d = 0; d < dh; d++) sal[i][c * dh + d] += w * V[j][d]; }); return p; }));
      }
      x = x.map((v, i) => sumar(v, lin(`B.${l}.o.weight`, sal[i]))); medio.push(x);
      const z = x.map(v => lin(`B.${l}.a.weight`, norma(`B.${l}.n2.g`, v), `B.${l}.a.bias`).map(u => Math.max(0, u))); act.push(z);
      x = x.map((v, i) => sumar(v, lin(`B.${l}.b.weight`, z[i], `B.${l}.b.bias`))); est.push(x); at.push(A);
    }
    return { est, medio, at, act, p: salida(x[x.length - 1]) };
  }
  const ids = t => ['<ini>', ...t.trim().toLowerCase().replace(/\ba el\b/g, 'al').replace(/([.])/g, ' $1 ').split(/\s+/).filter(Boolean)].map(w => ix.has(w) ? ix.get(w) : -1);
  const mejores = (p, n) => p.map((v, i) => [voc[i], v, i]).sort((a, b) => b[1] - a[1]).slice(0, n);
  // efecto directo de una neurona de la red interna sobre cada palabra de la salida
  const efecto = (l, k) => { const { a, f: [d, n] } = P[`B.${l}.b.weight`]; return lin('E.weight', Array.from({ length: d }, (_, i) => a[i * n + k])); };
  return { efecto, voc, ix, D, H, L, T, dh, pasar, salida, ids, mejores, emb, parametros: MINIGPT.parametros };
})();
