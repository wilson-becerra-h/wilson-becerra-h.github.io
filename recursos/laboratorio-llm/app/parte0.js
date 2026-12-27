// Redes neuronales desde cero: una neurona, una red con capas y cómo aprenden
const RED = (() => {
  const ACT = { tanh: [Math.tanh, (z, a) => 1 - a * a], relu: [z => Math.max(0, z), z => z > 0 ? 1 : 0], nada: [z => z, () => 1] };
  const sig = z => 1 / (1 + Math.exp(-z));
  // Red densa con salida sigmoide. Se entrena con retropropagación y Adam, sin ninguna librería.
  function crear(formas, act, semilla) {
    const r = azar(semilla), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r());
    const W = formas.slice(1).map((n, l) => Array.from({ length: n }, () => Array.from({ length: formas[l] }, () => g() * Math.sqrt((act === 'relu' ? 2 : 1) / formas[l])))), B = formas.slice(1).map(n => Array(n).fill(0));
    const cero = () => [W.map(m => m.map(f => f.map(() => 0))), B.map(b => b.map(() => 0))];
    const red = { formas, W, B, act, t: 0, m: cero(), v: cero(), n: suma(formas.slice(1).map((n, l) => n * (formas[l] + 1))) };
    red.pasar = x => { const a = [x]; W.forEach((m, l) => a.push(m.map((f, i) => { let z = B[l][i]; for (let j = 0; j < f.length; j++) z += f[j] * a[l][j]; return l === W.length - 1 ? sig(z) : ACT[act][0](z); }))); return a; };
    red.paso = (lote, lr) => {
      const G = cero();
      for (const [x, y] of lote) {
        const a = red.pasar(x); let d = [a[a.length - 1][0] - y]; // derivada de la entropía cruzada respecto a la suma de salida
        for (let l = W.length - 1; l >= 0; l--) {
          d.forEach((di, i) => { G[1][l][i] += di; a[l].forEach((aj, j) => G[0][l][i][j] += di * aj); });
          if (l) d = a[l].map((aj, j) => suma(d.map((di, i) => di * W[l][i][j])) * ACT[act][1](aj, aj));
        }
      }
      red.t++; const c1 = 1 - .9 ** red.t, c2 = 1 - .999 ** red.t, k = lote.length;
      const ad = (p, i, g, m, v) => { g /= k; m[i] = .9 * m[i] + .1 * g; v[i] = .999 * v[i] + .001 * g * g; p[i] -= lr * m[i] / c1 / (Math.sqrt(v[i] / c2) + 1e-8); };
      W.forEach((m, l) => { m.forEach((f, i) => f.forEach((_, j) => ad(f, j, G[0][l][i][j], red.m[0][l][i], red.v[0][l][i]))); B[l].forEach((_, i) => ad(B[l], i, G[1][l][i], red.m[1][l], red.v[1][l])); });
    };
    red.mide = D => { let p = 0, ok = 0; for (const [x, y] of D) { const q = tope(red.pasar(x).at(-1)[0], 1e-6, 1 - 1e-6); p -= y ? Math.log(q) : Math.log(1 - q); ok += (q > .5) == y; } return [p / D.length, ok / D.length]; };
    return red;
  }
  function datos(tipo, n, semilla) {
    const r = azar(semilla), R = () => (r() + r() - 1) * .16;
    return Array.from({ length: n }, (_, i) => {
      const y = i % 2, u = r();
      if (tipo === 'xor') { const a = r() * 1.8 - .9, b = r() * 1.8 - .9; return [[a + (a > 0 ? .07 : -.07), b + (b > 0 ? .07 : -.07)], +(a * b > 0)]; }
      if (tipo === 'circulo') { const t = u * 6.283, d = y ? r() * .42 : .68 + r() * .25; return [[d * Math.cos(t) + R() * .4, d * Math.sin(t) + R() * .4], y]; }
      if (tipo === 'lunas') { const t = u * 3.1416; return [y ? [Math.cos(t) * .62 - .3 + R(), Math.sin(t) * .75 - .2 + R()] : [.3 - Math.cos(t) * .62 + R(), .2 - Math.sin(t) * .75 + R()], y]; }
      const d = .08 + u * .87, t = u * 8.2 + y * 3.1416; return [[d * Math.cos(t) + R() * .3, d * Math.sin(t) + R() * .3], y];
    });
  }
  return { crear, datos, ACT, sig };
})();
{
  const f2 = v => num(v, 2), SAL = [143, 184, 168], ORO = [227, 185, 95];
  // ---------- Una neurona ----------
  const FN = { sigmoide: RED.sig, relu: z => Math.max(0, z), tanh: Math.tanh };
  const neurona = {
    t: 'Una neurona multiplica, suma y decide', p: 'Entran dos números. Cada uno se multiplica por su peso. La suma pasa por una función que decide cuánto se activa.',
    s: { x1: 4, x2: 7, w1: .6, w2: .3, b: -4, f: 'sigmoide' }, tween: ['x1', 'x2', 'w1', 'w2', 'b'],
    ctl: [rango('x1', 'Horas de estudio', 0, 10, .5, v => num(v, 1)), rango('x2', 'Horas de sueño', 0, 10, .5, v => num(v, 1)), rango('w1', 'Peso del estudio', -1, 1, .05, f2), rango('w2', 'Peso del sueño', -1, 1, .05, f2), rango('b', 'Sesgo', -8, 8, .25, f2), opciones('f', 'Activación', [['sigmoide', 'Sigmoide'], ['relu', 'ReLU'], ['tanh', 'Tanh']])],
    nota: 'La cuenta es real. El ejemplo y los pesos son inventados.', aria: 'Esquema de una neurona con dos entradas',
    dibujar(s, W) {
      const z = s.x1 * s.w1 + s.x2 * s.w2 + s.b, f = FN[s.f], a = f(z), H = 330, chico = W < 440, cx = W * (chico ? .4 : .43), y1 = 62, y2 = 190, cy = 126, r = chico ? 26 : 34; let o = flecha;
      [[y1, s.x1, s.w1, 'estudio'], [y2, s.x2, s.w2, 'sueño']].forEach(([y, x, w, t], i) => {
        o += `<path d="M58 ${y}L${cx - r - 4} ${cy + (i ? 14 : -14)}" stroke="${w >= 0 ? 'var(--sal)' : 'var(--rosa)'}" stroke-width="${1.5 + Math.abs(w) * 11}" stroke-linecap="round"/><circle cx="32" cy="${y}" r="27" fill="var(--pan2)" stroke="var(--line)"/><text x="32" y="${y + 6}" text-anchor="middle" style="font-size:17px;font-weight:700">${num(x, 1)}</text><text x="4" y="${i ? y + 46 : y - 36}" class="m">${t}</text>`;
        o += `<text x="${(58 + cx - r) / 2}" y="${i ? 200 : 58}" text-anchor="middle" style="font-weight:700">× ${f2(w)}</text>`;
      });
      o += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--oro)"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" style="fill:#14120b;font-weight:700;font-size:17px">${num(z, 1)}</text><text x="${cx}" y="${cy + r + 20}" text-anchor="middle" class="m">suma + sesgo</text>`;
      const gx = cx + r + (chico ? 16 : 26), gw = W - gx - (chico ? 44 : 62), g0 = 56, gh = 140, lo = s.f === 'tanh' ? -1 : 0, hi = s.f === 'relu' ? 8 : 1, X = v => gx + (tope(v, -8, 8) + 8) / 16 * gw, Y = v => g0 + gh - (tope(v, lo, hi) - lo) / (hi - lo) * gh;
      o += `<path d="M${cx + r} ${cy}H${gx - 4}" stroke="var(--ink)" stroke-width="3" marker-end="url(#fl)"/><rect x="${gx}" y="${g0 - 8}" width="${gw}" height="${gh + 16}" rx="10" fill="var(--pan2)" stroke="var(--line)"/><path d="M${X(0)} ${g0}V${g0 + gh}" stroke="var(--line)"/><path d="M${Array.from({ length: 65 }, (_, i) => X(i / 4 - 8) + ' ' + Y(f(i / 4 - 8))).join('L')}" fill="none" stroke="var(--sal)" stroke-width="3"/><circle cx="${X(z)}" cy="${Y(a)}" r="7" fill="var(--oro)"/>`;
      o += `<circle cx="${W - (chico ? 20 : 28)}" cy="${cy}" r="${chico ? 20 : 27}" fill="var(--ink)"/><text x="${W - (chico ? 20 : 28)}" y="${cy + 6}" text-anchor="middle" style="fill:#111;font-weight:700;font-size:${chico ? 14 : 16}px">${num(a, a > 9.5 ? 0 : 2)}</text>`;
      const F = `${num(s.x1, 1)} × ${f2(s.w1)}  +  ${num(s.x2, 1)} × ${f2(s.w2)}  ${s.b < 0 ? '−' : '+'}  ${f2(Math.abs(s.b))}  =  ${f2(z)}`;
      o += W > 440 ? `<text x="0" y="${H - 52}" style="font-size:16px;font-weight:600">${F}</text><text x="0" y="${H - 24}" class="m">${s.f}(${f2(z)}) = ${num(a, 3)}</text>` : `<text x="0" y="${H - 52}" style="font-weight:600;font-size:13px">${F}</text><text x="0" y="${H - 26}" class="m">${s.f}(${f2(z)}) = ${num(a, 3)}</text>`;
      return { h: svg(W, H - 12, o), say: s.f === 'sigmoide' ? `La salida es <b>${pct(a)}</b>: se puede leer como la probabilidad de aprobar. Con el sesgo mueves el umbral, con los pesos decides qué importa.` : s.f === 'relu' ? `ReLU deja pasar lo positivo y apaga lo negativo. Aquí la neurona está <b>${a > 0 ? 'encendida' : 'apagada'}</b>. Los Transformers usan variantes suaves de esta idea.` : `Tanh da un valor entre −1 y 1. Ahora vale <b>${f2(a)}</b>.` };
    }
  };
  // ---------- Descenso de gradiente ----------
  const DX = [1, 2, 3, 4, 5, 6, 7, 8], DY = [1.6, 1.4, 3.1, 3, 4.6, 4.5, 6.2, 6.3], N8 = 8, A2 = suma(DX.map(x => x * x)) / N8, AXY = suma(DX.map((x, i) => x * DY[i])) / N8, A0 = suma(DY.map(y => y * y)) / N8;
  const Lw = w => A2 * w * w - 2 * AXY * w + A0, Gw = w => 2 * (A2 * w - AXY), W0 = -.35;
  const bajada = {
    t: 'Aprender es bajar una cuesta', p: 'La neurona debe predecir la nota a partir de las horas. Empieza con un peso malo y lo corrige paso a paso.',
    s: { n: 0, lr: .008 }, ctl: [animar('Entrenar', 'n', 20, 420), rango('n', 'Pasos dados', 0, 20, 1), rango('lr', 'Tamaño del paso', .002, .042, .002, v => num(v, 3))],
    nota: 'Regresión con un solo peso y ocho alumnos inventados. Pérdida y gradiente se calculan con la fórmula exacta.', aria: 'Recta que se ajusta a los datos y curva de la pérdida',
    dibujar(s, W) {
      const tr = [W0]; for (let i = 0; i < s.n; i++) tr.push(tr.at(-1) - s.lr * Gw(tr.at(-1)));
      const w = tr.at(-1), dos = W > 520, pw = dos ? (W - 24) / 2 : W, ph = 210, oy = dos ? 0 : ph + 46;
      const X = x => x / 9 * pw, Y = y => 24 + ph - (tope(y, -4, 9) + 4) / 13 * ph;
      let o = `<text x="0" y="14" style="font-weight:600">Datos y predicción</text><rect y="24" width="${pw}" height="${ph}" rx="10" fill="var(--pan2)" stroke="var(--line)"/><svg x="0" y="24" width="${pw}" height="${ph}" style="overflow:hidden"><g transform="translate(0 -24)">`;
      const YY = y => 24 + ph - (y + 4) / 13 * ph;
      DX.forEach((x, i) => o += `<path d="M${X(x)} ${YY(w * x)}V${YY(DY[i])}" stroke="var(--rosa)" stroke-width="2" stroke-dasharray="3 3"/>`);
      o += `<path d="M0 ${YY(0)}L${pw} ${YY(w * 9)}" stroke="var(--oro)" stroke-width="4"/>` + DX.map((x, i) => `<circle cx="${X(x)}" cy="${Y(DY[i])}" r="6" fill="var(--marfil)"/>`).join('') + '</g></svg>';
      const ox = dos ? pw + 24 : 0, lo = -.6, hi = 2.3, M = Lw(lo) * 1.02, LX = v => ox + (v - lo) / (hi - lo) * pw, LY = v => oy + 24 + ph - 10 - v / M * (ph - 20), dentro = w > lo && w < hi;
      o += `<text x="${ox}" y="${oy + 14}" style="font-weight:600">Pérdida según el peso</text><rect x="${ox}" y="${oy + 24}" width="${pw}" height="${ph}" rx="10" fill="var(--pan2)" stroke="var(--line)"/><path d="M${Array.from({ length: 59 }, (_, i) => { const v = lo + i * .05; return LX(v) + ' ' + LY(Lw(v)); }).join('L')}" fill="none" stroke="var(--sal)" stroke-width="3"/>`;
      const vis = tr.filter(v => v > lo && v < hi); o += `<path d="M${vis.map(v => LX(v) + ' ' + LY(Lw(v))).join('L')}" fill="none" stroke="var(--oro)" stroke-width="1.5" opacity=".7"/>` + vis.map(v => `<circle cx="${LX(v)}" cy="${LY(Lw(v))}" r="3" fill="var(--oro)"/>`).join('');
      if (dentro) { const g = Gw(w), k = .22; const y = v => LY(Math.max(0, Lw(w) + g * (v - w))); o += `<path d="M${LX(w - k)} ${y(w - k)}L${LX(w + k)} ${y(w + k)}" stroke="var(--marfil)" stroke-width="2"/><circle cx="${LX(w)}" cy="${LY(Lw(w))}" r="9" fill="var(--oro)"/>`; }
      const mal = Lw(w) > Lw(W0);
      return { h: svg(W, dos ? ph + 30 : 2 * ph + 76, o) + `<div style="margin-top:14px">${nums([['Peso', Math.abs(w) > 999 ? 'enorme' : f2(w)], ['Pérdida', Lw(w) > 9999 ? 'enorme' : f2(Lw(w))], ['Pendiente', Math.abs(Gw(w)) > 9999 ? 'enorme' : num(Gw(w), 1)]])}</div>`, say: mal ? '<b>Se ha pasado de largo.</b> El paso es tan grande que salta de un lado a otro y cada vez falla más. Por eso el ritmo de aprendizaje es el ajuste más delicado.' : s.n ? Math.abs(Gw(w)) < .5 ? '<b>Ha llegado al fondo.</b> La pendiente es casi cero y el peso apenas cambia.' : `La pendiente dice hacia dónde baja la pérdida. Nuevo peso = peso − ${num(s.lr, 3)} × pendiente.` : 'La recta falla mucho. Pulsa «Entrenar», o sube el tamaño del paso por encima de 0,038 y verás cómo se descontrola.' };
    }
  };
  // ---------- Retropropagación ----------
  const X0 = 1.5, Y0 = 1, LR = .3;
  const retro = {
    t: 'Retropropagación: repartir la culpa hacia atrás', p: 'Dos capas de una neurona. Primero se calcula hacia delante. Después el error vuelve y cada peso recibe su parte.',
    s: { k: 0 }, lado: false, ctl: [animar('Reproducir', 'k', 24, 1300), rango('k', 'Fase', 0, 24, 1, v => ['Adelante', 'Atrás', 'Actualizar'][v % 3] + ', vuelta ' + (Math.floor(v / 3) + 1))],
    nota: `Entrada ${f2(X0)}, objetivo ${f2(Y0)}, paso ${f2(LR)}. Todos los números se calculan con la regla de la cadena.`, aria: 'Grafo de cálculo de una red de dos capas',
    dibujar(s, W) {
      let a = .4, b = -.6; const pasa = () => { const z = a * X0, h = Math.tanh(z), y = b * h, L = (y - Y0) ** 2, dy = 2 * (y - Y0), db = dy * h, dh = dy * b, da = dh * (1 - h * h) * X0; return { z, h, y, L, dy, db, dh, da }; };
      let v = pasa(); for (let i = 0; i < Math.floor(s.k / 3); i++) { a -= LR * v.da; b -= LR * v.db; v = pasa(); }
      const f = s.k % 3, na = a - LR * v.da, nb = b - LR * v.db, g = (n, x) => `<span style="color:var(--rosa)">${n} ${f2(x)}</span>`, w = (n, x, nx) => f === 2 ? `<s style="opacity:.6">${f2(x)}</s> <b style="display:inline;color:var(--oro)">${f2(nx)}</b>` : f2(x);
      const C = [['Entrada', `x = ${f2(X0)}`, ''], ['Peso 1', `w₁ = ${w(1, a, na)}`, g('∂L/∂w₁', v.da)], ['Neurona', `h = tanh(w₁·x) = ${f2(v.h)}`, g('∂L/∂h', v.dh)], ['Peso 2', `w₂ = ${w(2, b, nb)}`, g('∂L/∂w₂', v.db)], ['Salida', `ŷ = w₂·h = ${f2(v.y)}`, g('∂L/∂ŷ', v.dy)], ['Error', `L = (ŷ − 1)² = ${num(v.L, 3)}`, '']];
      const col = W > 860 ? 6 : W > 480 ? 3 : 2;
      return {
        h: `<div class="flujo" style="grid-template-columns:repeat(${col},minmax(0,1fr))">${C.map(([t, x, d], i) => `<div class="paso ${f === 2 ? (i === 1 || i === 3 ? 'on' : '') : ''}"><b>${t}</b>${x}<div style="min-height:1.5em;margin-top:6px;font-weight:600;visibility:${f ? 'visible' : 'hidden'}">${d || '&nbsp;'}</div></div>`).join('')}</div><p style="font-size:26px;font-weight:700;margin:16px 0 0;color:${f === 1 ? 'var(--rosa)' : 'var(--sal)'}" aria-hidden="true">${f === 1 ? '←' : '→'} <span style="font-size:17px;color:var(--ink)">${['Los números viajan hacia delante', 'La culpa viaja hacia atrás', 'Los pesos se corrigen'][f]}</span></p>`,
        say: [`La red predice ${f2(v.y)} y debía dar 1. El error es <b>${num(v.L, 3)}</b>.`, `Cada derivada se obtiene de la siguiente: ∂L/∂w₁ = ∂L/∂h × (1 − h²) × x = <b>${f2(v.da)}</b>. Así una red de cien capas reutiliza cada cuenta.`, `Peso nuevo = peso − ${f2(LR)} × derivada. En la próxima vuelta el error será menor.`][f]
      };
    }
  };
  CAPS.push({
    id: 'neurona', nav: 'Una neurona', parte: 'Redes neuronales', rot: 'Redes neuronales, 1 de 2', titulo: 'Todo empieza en una neurona',
    lead: 'Un modelo de lenguaje es una red neuronal con miles de millones de pesos. Cada pieza hace una cuenta que cabe en una línea.',
    figs: [neurona, bajada, retro],
    clave: 'Una neurona multiplica, suma y aplica una curva. Aprender es corregir cada peso en la dirección que baja el error.',
    usado: [['Peso y sesgo', 'Los números que se aprenden. Cuando se dice que un modelo tiene 8.000 millones de parámetros, se habla de ellos.'], ['Función de activación', 'La curva que rompe la línea recta: ReLU, GELU o SiLU en los modelos actuales.'], ['Pérdida', 'Un solo número que resume cuánto falla la red. Entrenar es hacerlo pequeño.'], ['Gradiente', 'La pendiente de la pérdida para cada peso. Dice cuánto y hacia dónde moverlo.']],
    probar: ['En la neurona, pon el peso del sueño en negativo y observa la línea y la salida.', 'En la cuesta, sube el tamaño del paso a 0,040 y entrena: el peso salta cada vez más lejos.', 'En la retropropagación, compara el error de la vuelta 1 con el de la 8.'],
    ojo: 'La comparación con el cerebro es solo un origen histórico. Una neurona artificial es una suma ponderada, no un modelo de una célula nerviosa.',
    quiz: [
      { p: '¿Qué indica el gradiente de un peso?', o: ['Cuánto cambia la pérdida si mueves ese peso', 'Cuántas veces se ha usado el peso', 'La probabilidad de que el peso sea correcto'], ok: 0, w: 'Es una pendiente. El peso se mueve en sentido contrario para bajar la pérdida.' },
      { p: 'La pérdida sube en cada paso del entrenamiento. ¿Qué pruebas primero?', o: ['Añadir más capas', 'Bajar el ritmo de aprendizaje', 'Quitar el sesgo'], ok: 1, w: 'Un paso demasiado grande salta por encima del mínimo y se aleja.' }]
  });

  // ---------- Red con capas ----------
  const cache = {};
  function entrenada(s) { // devuelve la red en la época pedida; continúa desde la última si puede
    const k = [s.d, s.c, s.n, s.a, s.lr, s.sem].join(); let e = cache.a;
    if (!e || e.k !== k || e.t > s.t) e = cache.a = { k, t: 0, D: RED.datos(s.d, 200, 11), P: RED.datos(s.d, 200, 99), red: RED.crear([2, ...Array(s.c).fill(s.n), 1], s.a, s.sem), r: azar(5), h: [] };
    if (!e.h.length) e.h.push(e.red.mide(e.D)[0]);
    while (e.t < s.t) { for (let q = 0; q < 26; q++) e.red.paso(Array.from({ length: 16 }, () => e.D[Math.floor(e.r() * 200)]), s.lr); e.t++; e.h.push(e.red.mide(e.D)[0]); }
    return e;
  }
  const lienzo = document.createElement('canvas'), cx2 = lienzo.getContext('2d', { willReadFrequently: true });
  function mapas(red, G) { // activación de cada neurona en todo el plano, como imagen
    const pix = red.formas.map(n => Array.from({ length: n }, () => new Float32Array(G * G)));
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) red.pasar([(x + .5) / G * 2 - 1, 1 - (y + .5) / G * 2]).forEach((c, l) => c.forEach((v, i) => pix[l][i][y * G + x] = v));
    lienzo.width = lienzo.height = G;
    return pix.map((c, l) => c.map(p => {
      const im = cx2.createImageData(G, G), fin = l === pix.length - 1; let m = 1e-6; if (!fin) for (const v of p) m = Math.max(m, Math.abs(v));
      p.forEach((v, i) => { const u = fin ? v * 2 - 1 : v / m, q = Math.min(1, Math.abs(u)) ** .8, C = u > 0 ? ORO : SAL, F = [20, 20, 23]; for (let j = 0; j < 3; j++) im.data[i * 4 + j] = F[j] + (C[j] - F[j]) * q; im.data[i * 4 + 3] = 255; });
      cx2.putImageData(im, 0, 0); return lienzo.toDataURL();
    }));
  }
  const DAT = [['circulo', 'Círculo'], ['xor', 'Esquinas'], ['lunas', 'Lunas'], ['espiral', 'Espiral']];
  const juego = {
    t: 'Construye una red y entrénala', p: 'Cada cuadro es una neurona y muestra en qué zonas del plano se activa. Las primeras trazan rectas. Las siguientes las combinan en curvas.', auto: 't',
    s: { t: 0, d: 'circulo', c: 2, n: 4, a: 'tanh', lr: .01, sem: 3, l: -1, i: 0 }, lado: true, aria: 'Red neuronal con la activación de cada neurona y la frontera de decisión',
    ctl: [animar('Entrenar', 't', 80, 90), rango('t', 'Rondas', 0, 80, 1), opciones('d', 'Datos', DAT), rango('c', 'Capas ocultas', 0, 4, 1), rango('n', 'Neuronas por capa', 1, 8, 1), opciones('a', 'Activación', [['tanh', 'Tanh'], ['relu', 'ReLU'], ['nada', 'Ninguna']]), opciones('lr', 'Ritmo de aprendizaje', [[.001, '0,001'], [.01, '0,01'], [.05, '0,05'], [.3, '0,3']]), boton('Otros pesos de partida', s => ({ sem: s.sem + 1, t: 0, l: -1 }))],
    nota: 'Se entrena de verdad en tu navegador, con retropropagación y Adam. Una ronda son 26 lotes de 16 puntos. El acierto se mide con 200 puntos que la red no ha visto.',
    tocar: (k, v) => { const [l, i] = v.split('.').map(Number); return { l, i }; },
    dibujar(s, W) {
      const e = entrenada(s), { red } = e, [, ac] = red.mide(e.P), pe = e.h.at(-1), M = mapas(red, 26), L = M.length, l = s.l >= 0 && s.l < L && s.i < M[s.l].length ? s.l : L - 1, i = l === s.l ? s.i : 0;
      const nmax = Math.max(2, s.c ? s.n : 0), q = Math.min(46, (W - 8) / L * .62), gy = q + 9, H1 = nmax * gy + 6, X = c => q / 2 + 2 + (W - q - 4) * c / (L - 1), Y = (c, j) => H1 / 2 + (j - (M[c].length - 1) / 2) * gy;
      let o = ''; const mw = Math.max(.5, ...red.W.flat(2).map(Math.abs));
      red.W.forEach((m, c) => m.forEach((f, b) => f.forEach((w, a) => o += `<path d="M${X(c) + q / 2} ${Y(c, a)}C${(X(c) + X(c + 1)) / 2} ${Y(c, a)},${(X(c) + X(c + 1)) / 2} ${Y(c + 1, b)},${X(c + 1) - q / 2} ${Y(c + 1, b)}" fill="none" stroke="${w > 0 ? 'var(--oro)' : 'var(--sal)'}" stroke-width="${Math.max(.4, Math.abs(w) / mw * 7).toFixed(1)}" opacity="${(.25 + .6 * Math.abs(w) / mw).toFixed(2)}"/>`)));
      M.forEach((c, a) => c.forEach((u, b) => { const on = a === l && b === i; o += `<g data-set="z=${a}.${b}" aria-label="${a ? a === L - 1 ? 'Salida' : `Capa ${a}, neurona ${b + 1}` : `Entrada ${b + 1}`}"><image href="${u}" x="${X(a) - q / 2}" y="${Y(a, b) - q / 2}" width="${q}" height="${q}" preserveAspectRatio="none"/><rect x="${X(a) - q / 2}" y="${Y(a, b) - q / 2}" width="${q}" height="${q}" rx="4" fill="none" stroke="${on ? 'var(--ink)' : '#55555f'}" stroke-width="${on ? 3 : 1}"/></g>`; }));
      const g = Math.min(W > 520 ? W * .5 : W, 300), P = v => (v + 1) / 2 * g, gr = `<svg viewBox="0 0 ${g} ${g}" style="width:${g}px;max-width:100%;border-radius:12px;overflow:hidden"><image href="${M[l][i]}" width="${g}" height="${g}" preserveAspectRatio="none"/>${e.D.map(([x, y]) => `<circle cx="${P(x[0]).toFixed(1)}" cy="${P(-x[1]).toFixed(1)}" r="4" fill="${y ? 'var(--oro)' : 'var(--sal)'}" stroke="#0b0b0d" stroke-width="1.3"/>`).join('')}</svg>`;
      const cw = W > 520 ? W - g - 24 : W, ch = 92, hm = Math.max(.75, ...e.h), cur = svg(cw, ch + 4, `<rect width="${cw}" height="${ch}" rx="8" fill="var(--pan2)" stroke="var(--line)"/><path d="M${e.h.map((v, j) => `${(6 + j / 80 * (cw - 12)).toFixed(1)} ${(ch - 5 - Math.min(1, v / hm) * (ch - 12)).toFixed(1)}`).join('L')}" fill="none" stroke="var(--rosa)" stroke-width="3"/>`);
      const nom = l === L - 1 ? 'La salida de la red' : l ? `Capa ${l}, neurona ${i + 1}` : `Entrada ${i + 1}`;
      return {
        h: svg(W, H1, o) + `<div style="display:grid;gap:14px 24px;margin-top:18px;grid-template-columns:${W > 520 ? `${g}px minmax(0,1fr)` : 'minmax(0,1fr)'}"><div>${gr}<p style="margin:6px 0 0;font-weight:600;font-size:15px">${nom}</p></div><div>${nums([['Acierto', pct(ac)], ['Pérdida', f2(pe)], ['Parámetros', red.n]])}<p style="margin:14px 0 6px;font-size:14px;color:var(--mut)">Pérdida en cada ronda</p>${cur}</div></div>`,
        say: !s.t ? 'Los pesos son aleatorios y la red no sabe nada. Pulsa «Entrenar».' : s.a === 'nada' && s.c ? '<b>Sin activación, apilar capas no sirve.</b> La red entera equivale a una sola recta.' : !s.c ? '<b>Sin capas ocultas solo hay una recta.</b> Es una regresión logística. Añade una capa.' : ac > .95 ? `<b>Resuelto con ${red.n} parámetros.</b> Toca las neuronas de cada capa y compara sus formas.` : pe > .55 && s.t > 25 ? 'Se ha atascado. Prueba con más neuronas, otra activación u otros pesos de partida.' : 'La frontera se va doblando para separar los dos colores.'
      };
    }
  };
  // ---------- El espacio que se dobla ----------
  const dobl = {}; const doblada = d => { if (!dobl[d]) { for (let sem = 1; sem < 12; sem++) { const D = RED.datos(d, 200, 11), r = azar(5), red = RED.crear([2, 8, 2, 1], 'tanh', sem); for (let q = 0; q < 2200; q++) red.paso(Array.from({ length: 16 }, () => D[Math.floor(r() * 200)]), .015); const ac = red.mide(D)[1]; if (!dobl[d] || ac > dobl[d].ac) dobl[d] = { red, D, ac }; if (ac > .97) break; } } return dobl[d]; };
  const espacio = {
    t: 'Qué hace una capa: recolocar los puntos', p: 'Al principio ves los datos como entran. Al aplicar las capas, los ves como los recibe la última neurona. La red mueve el espacio hasta que basta una recta.',
    s: { u: 0, d: 'circulo' }, tween: ['u'], ctl: [boton('Aplicar las capas', s => ({ u: s.u > .5 ? 0 : 1 }), 1), rango('u', 'Recorrido', 0, 1, .02, v => v < .02 ? 'Entrada' : v > .98 ? 'Última capa oculta' : pct(v)), opciones('d', 'Datos', DAT.slice(0, 3))],
    nota: 'Red real de dos capas ocultas, de 8 y 2 neuronas, entrenada al abrir esta figura. La posición intermedia es una animación entre las dos nubes.', aria: 'Nube de puntos antes y después de la red',
    dibujar(s, W) {
      const { red, D, ac } = doblada(s.d), g = Math.min(W, 420), P = v => (v * .92 + 1) / 2 * g, [w1, w2] = red.W[2][0], b = red.B[2][0]; let o = `<rect width="${g}" height="${g}" rx="12" fill="var(--pan2)" stroke="var(--line)"/>`;
      const m = (x, t) => mezcla(x, t, s.u), mal = []; for (let k = -10; k <= 10; k += 2) for (const ej of [0, 1]) o += `<path d="M${Array.from({ length: 21 }, (_, i) => { const p = ej ? [k / 10, i / 10 - 1] : [i / 10 - 1, k / 10], h = red.pasar(p)[2]; return P(m(p[0], h[0])).toFixed(1) + ' ' + P(-m(p[1], h[1])).toFixed(1); }).join('L')}" fill="none" stroke="#55555f" stroke-width="1"/>`;
      D.forEach(([x, y]) => { const h = red.pasar(x)[2]; o += `<circle cx="${P(m(x[0], h[0])).toFixed(1)}" cy="${P(-m(x[1], h[1])).toFixed(1)}" r="4.5" fill="${y ? 'var(--oro)' : 'var(--sal)'}" stroke="#0b0b0d"/>`; });
      if (s.u > .6) { const p = Math.abs(w2) > Math.abs(w1) ? [[-1.05, -(b - w1 * 1.05) / w2], [1.05, -(b + w1 * 1.05) / w2]] : [[-(b - w2 * 1.05) / w1, -1.05], [-(b + w2 * 1.05) / w1, 1.05]]; o += `<svg width="${g}" height="${g}" style="overflow:hidden"><path d="M${P(p[0][0])} ${P(-p[0][1])}L${P(p[1][0])} ${P(-p[1][1])}" stroke="var(--ink)" stroke-width="3" opacity="${tope((s.u - .6) / .4)}"/></svg>`; }
      return { h: `<svg viewBox="0 0 ${g} ${g}" style="max-width:${g}px;margin:auto">${o}</svg>`, say: s.u < .5 ? 'Ninguna recta separa el dorado del verde. Aplica las capas y mira la rejilla.' : `Ahora <b>una sola recta</b> acierta el ${pct(ac)}. Un Transformer hace lo mismo con los vectores de las palabras, bloque a bloque.` };
    }
  };
  CAPS.push({
    id: 'red', nav: 'Red y capas', parte: 'Redes neuronales', rot: 'Redes neuronales, 2 de 2', titulo: 'Por qué hacen falta capas',
    lead: 'Una neurona traza una recta. Muchas neuronas en varias capas pueden trazar casi cualquier forma. Eso es aprendizaje profundo.',
    figs: [juego, espacio],
    clave: 'Cada capa transforma la salida de la anterior en una representación más útil. La profundidad permite construir ideas complejas a partir de otras simples.',
    usado: [['Capa oculta', 'Un grupo de neuronas que leen lo mismo y aprenden cosas distintas.'], ['Red densa (MLP)', 'Todas las neuronas de una capa conectadas con la siguiente. Hay una dentro de cada bloque Transformer.'], ['Sobreajuste', 'La red memoriza los ejemplos y falla con los nuevos. Por eso el acierto se mide con datos aparte.'], ['Adam', 'La versión de bajar la cuesta que más se usa: adapta el paso a cada peso.']],
    probar: ['Pon 0 capas ocultas y entrena con «Círculo». Solo puede trazar una recta.', 'Sube a 3 capas y elige «Ninguna» en activación. Sigue siendo una recta.', 'Resuelve la «Espiral». Pista: 3 capas de 8 neuronas y 80 rondas.'],
    ojo: 'Más capas no siempre es mejor. Cuestan más, necesitan más datos y son más difíciles de entrenar. Las conexiones residuales, que verás en el Transformer, nacieron para poder apilar muchas.',
    quiz: [
      { p: '¿Qué pasa si quitas la función de activación de una red de diez capas?', o: ['Aprende igual, pero más despacio', 'Equivale a una sola capa lineal', 'Solo falla con imágenes'], ok: 1, w: 'Una cadena de multiplicaciones de matrices es otra multiplicación de matrices. La activación rompe esa equivalencia.' },
      { p: 'Una red acierta el 100 % en entrenamiento y el 70 % en datos nuevos. ¿Qué ocurre?', o: ['Sobreajuste', 'El ritmo de aprendizaje es bajo', 'Faltan capas'], ok: 0, w: 'Ha memorizado los ejemplos. Ayudan más datos, una red más pequeña o regularización.' }]
  });
}
