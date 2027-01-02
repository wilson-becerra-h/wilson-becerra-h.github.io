// Piezas comunes: controles, gráficos SVG, textos, cuestionarios y progreso.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const C = { gold: '#E3B95F', sage: '#8FB8A8', blue: '#9AA7C7', red: '#E07A6B', ivory: '#E8E2D4', ink: '#EDEDEF', muted: '#A1A1AA', line: '#26262B', card: '#141416' };
const f = (x, d = 2) => !isFinite(x) ? '–' : (Math.abs(x) < .5 * 10 ** -d ? 0 : x).toFixed(d).replace('.', ',').replace('-', '−');
const ic = (a, b, d = 2) => `[${f(a, d)}; ${f(b, d)}]`;
const fp = p => p < .001 ? '&lt; 0,001' : f(p, 3);
const pe = p => p < .001 ? '<i>p</i> &lt; 0,001' : '<i>p</i> = ' + f(p, 3);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = s => parseFloat(String(s).replace(',', '.'));
const lista = s => String(s).trim().split(/[\s;]+/).map(num).filter(isFinite);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// $...$ en línea y $$...$$ en bloque
const tex = s => s.replace(/\$\$([^$]+)\$\$/g, (_, m) => `<div class="fx">${katex.renderToString(m, { displayMode: true, throwOnError: false })}</div>`).replace(/\$([^$]+)\$/g, (_, m) => katex.renderToString(m, { throwOnError: false }));
const div = (host, cls = '', html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; host.append(d); return d; };
// Guía del módulo abierto: explica cada simulador y cada panel, y lleva las calculadoras al paso «Aplícalo»
let GA = null;
const APLICA = ['Analiza tus datos', 'Calcula e interpreta el tuyo', 'Calculadora: una r o dos', 'Convierte entre medidas', 'Al revés: del percentil a la puntuación', 'Lista de control para tu estudio', 'Escribe tu plan'];
const tarjeta = (host, titulo, texto = '') => {
  const g = GA?.fig?.[titulo], d = div(APLICA.includes(titulo) && host._apl || host, 'card', `<h3>${titulo}</h3>${texto ? `<p>${tex(texto)}</p>` : ''}`);
  if (g) div(d, 'guia', `<h4>Qué estás viendo</h4><p>${g[0]}</p><h4>Prueba esto</h4><ol>${g[1].map(x => `<li>${x}</li>`).join('')}</ol><h4>Qué te enseña</h4><p>${g[2]}</p>`);
  return d;
};
// Explicación corta de cada cifra: se lee al pasar el cursor, al tocar o con el tabulador
const DIC = [
  [/^Medias?$|^M$/, 'La suma de los datos repartida a partes iguales.'], [/^Mediana/, 'El valor que deja la mitad de los datos a cada lado.'], [/^DT de las diferencias/, 'Cuánto varía el cambio de una persona a otra. Si es pequeña, el intervalo es corto.'], [/^DT de los residuos/, 'Cuánto suele fallar la recta con cada persona, en unidades de Y.'], [/^(Desviación típica|DT)$/, 'Cuánto se suelen alejar los datos de su media.'], [/^Rango intercuartílico/, 'La anchura de la mitad central de los datos.'],
  [/^N$|^n$/, 'Número de datos o personas.'], [/^Error típico/, 'Cuánto suele fallar la media de una muestra de este tamaño.'], [/^DT de las medias/, 'Cuánto varían entre sí las medias que has sacado. Debería parecerse al error típico.'], [/^Margen de error/, 'Lo que se suma y se resta a la estimación para formar el intervalo.'], [/^t crítica/, 'El número por el que se multiplica el error típico. Crece cuando hay pocos datos.'],
  [/^IC.*(δ|d\b)/, 'Tramo de valores de la d verdadera que encajan bien con los datos.'], [/IC (de|del)/, 'Tramo de valores de la población que encajan bien con los datos.'], [/^t\(/, 'A cuántos errores típicos está el resultado del cero. Entre paréntesis, los grados de libertad.'], [/^p\b(?! más)/, 'Lo raro que sería un resultado así, o más extremo, si no hubiera efecto.'], [/^(Diferencia( \(2 − 1\))?|Cambio medio)$/, 'La mejor estimación de cuánto se diferencian las dos medias.'],
  [/^d corregida/, 'La d ajustada para que no exagere con muestras pequeñas.'], [/^d\b/, 'La diferencia medida en desviaciones típicas. Como referencia: 0,2 pequeña, 0,5 mediana, 0,8 grande.'], [/^Efecto conjunto/, 'El promedio de todos los estudios, dando más peso a los más precisos.'], [/^Razón de rombos/, 'Cerca de 1, los estudios coinciden. Por encima de 1,3, difieren más de lo que explica el azar.'], [/^τ/, 'Cuánto varía el efecto verdadero de un estudio a otro, en unidades de d.'], [/^I²/, 'Parte de la variación entre estudios que no se debe al azar.'],
  [/^Potencia/, 'Probabilidad de obtener p menor que alfa si el efecto vale lo supuesto.'], [/^N para el/, 'Personas necesarias para llegar a esa potencia.'], [/^r²/, 'Parte de la variación que comparten las dos variables.'], [/^r\b/, 'Correlación: de −1 a 1, lo cerca que está la nube de una línea recta.'], [/^Pendiente/, 'Cuánto cambia la predicción por cada unidad más de X.'], [/^Ordenada/, 'Lo que predice la recta cuando X vale cero.'],
  [/^Diferencia de riesgos/, 'Un porcentaje menos el otro. Por ejemplo, −0,20 son 20 casos menos de cada 100.'], [/^Riesgo relativo/, 'Cuántas veces un riesgo es el otro. Un 0,50 quiere decir la mitad.'], [/^Razón de ventajas/, 'Compara casos frente a no casos en cada grupo. Un 1 significa que no hay diferencia.'], [/^NNT/, 'Cuántas personas hay que atender para que haya un caso menos (o más).'], [/^χ²/, 'Cuánto se alejan los recuentos de los esperados si no hubiera relación.'], [/^φ/, 'Fuerza de la relación en una tabla 2 × 2. Un 0 es ninguna.'],
  [/^F\(/, 'Variación entre grupos dividida entre la variación dentro de los grupos.'], [/^η²/, 'Parte de las diferencias totales que se debe al grupo.'], [/^ω²/, 'Como η², pero corregida para que no exagere.'], [/^Contraste/, 'El resultado de la comparación que has elegido, en puntos.'], [/^z\b/, 'A cuántas desviaciones típicas está de la media.'], [/^Percentil/, 'Porcentaje de personas que quedan por debajo.'], [/^Solapamiento/, 'Parte que comparten las dos curvas.']];
const nums = a => `<div class="nums">${a.map(([l, v, c]) => { const q = DIC.find(k => k[0].test(l)); return `<div><b class="${c || ''}">${v}</b>${q ? `<span class="dic" tabindex="0" data-t="${q[1]}" aria-label="${l}: ${q[1]}">${l}</span>` : l}</div>`; }).join('')}</div>`;
const say = t => `<p class="say">${t}</p>`;
const apa = t => `<div class="apa"><p>${t}</p><button class="b" data-copy>Copiar</button></div>`;
let uid = 0;
// Controles: [{k, l, a, b, s, v, d}] deslizador; {k, l, o:[[valor,texto]], v} lista; {k, l, chk:true, v} casilla; {k, l, n:true, v} número
function ctl(host, specs, on) {
  const S0 = {}, box = div(host, 'ctl');
  specs.forEach(c => {
    S0[c.k] = c.v; const id = 'c' + (++uid), L = document.createElement('label'); L.htmlFor = id;
    if (c.o) L.innerHTML = `<span>${c.l}</span><select id="${id}">${c.o.map(([v, t]) => `<option value="${v}" ${v == c.v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    else if (c.chk) L.innerHTML = `<input type="checkbox" id="${id}" ${c.v ? 'checked' : ''}>${c.l}`;
    else if (c.n) L.innerHTML = `<span>${c.l}</span><input type="number" id="${id}" value="${c.v}" step="any" inputmode="decimal">`;
    else L.innerHTML = `<span>${c.l}<output>${f(c.v, c.d || 0)}${c.u || ''}</output></span><input type="range" id="${id}" min="${c.a}" max="${c.b}" step="${c.s}" value="${c.v}">`;
    box.append(L); const i = $('input,select', L);
    i.addEventListener('input', () => {
      if (c.chk) S0[c.k] = i.checked; else if (c.o) S0[c.k] = isNaN(i.value) ? i.value : +i.value; else { const v = num(i.value); if (!isFinite(v)) return; S0[c.k] = v; }
      const o = $('output', L); if (o) o.textContent = f(S0[c.k], c.d || 0) + (c.u || ''); on(c.k);
    });
    c.set = v => { S0[c.k] = v; if (c.chk) i.checked = v; else i.value = v; const o = $('output', L); if (o) o.textContent = f(v, c.d || 0) + (c.u || ''); };
  });
  S0.set = (k, v) => specs.find(c => c.k === k).set(v);
  return S0;
}
const botones = (host, bs) => { const r = div(host, 'row'); bs.forEach(([t, fn, p]) => { const b = document.createElement('button'); b.className = 'b' + (p ? ' p' : ''); b.textContent = t; b.onclick = () => fn(b); r.append(b); }); return r; };
// Gráfico: draw(w, h) devuelve SVG; drag(clave, x, y) recibe píxeles; key(clave, dx, dy) flechas del teclado
const obs = new ResizeObserver(es => es.forEach(e => e.target._r?.()));
function fig(host, h, draw, o = {}) {
  const d = div(host, 'fig'), H = () => typeof h === 'function' ? h() : h;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('role', o.drag ? 'group' : 'img'); s.setAttribute('aria-label', o.alt || 'Gráfico interactivo'); d.append(s);
  let act = null, foc = null;
  const r = () => { const w = d.clientWidth; if (!w) return; const hh = H(); s.setAttribute('viewBox', `0 0 ${w} ${hh}`); s.setAttribute('height', hh); s.innerHTML = draw(w, hh); if (host._main === r) host._ex?.forEach(q => q()); if (foc) $(`[data-d="${foc}"][tabindex]`, s)?.focus({ preventScroll: true }); };
  if (o.drag) {
    const xy = e => { const b = s.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    s.addEventListener('pointerdown', e => { const t = e.target.closest('[data-d]'); if (!t) return; act = t.dataset.d; s.setPointerCapture(e.pointerId); e.preventDefault(); });
    s.addEventListener('pointermove', e => { if (act) { o.drag(act, ...xy(e)); } });
    ['pointerup', 'pointercancel'].forEach(k => s.addEventListener(k, () => act = null));
    s.addEventListener('keydown', e => { const t = e.target.closest('[data-d]'), m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!t || !m || !o.key) return; e.preventDefault(); foc = t.dataset.d; o.key(foc, ...m); foc = null; });
  }
  host._main ??= r; d._r = r; obs.observe(d); return r; // el primer dibujo lo lanza el observador, ya con los datos listos
}
// Escalas y ejes
function ejes(w, h, [x0, x1], [y0, y1], m = {}) {
  const l = m.l ?? 16, r = m.r ?? 16, t = m.t ?? 16, b = m.b ?? 34;
  const X = v => l + (v - x0) / (x1 - x0) * (w - l - r), Y = v => h - b - (v - y0) / (y1 - y0) * (h - t - b);
  const step = (a, z, n) => { const q = (z - a) / n, p = 10 ** Math.floor(Math.log10(q)), k = q / p; return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * p; };
  const ticks = (a, z, n) => { const s = step(a, z, n), o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= z + s * 1e-6; v += s) o.push(v); return [o, Math.max(0, -Math.floor(Math.log10(s) + 1e-9))]; };
  return {
    X, Y, xi: p => x0 + (p - l) / (w - l - r) * (x1 - x0), yi: p => y0 + (h - b - p) / (h - t - b) * (y1 - y0), l, r, t, b,
    ax(lab = '', n = Math.max(3, Math.floor((w - l - r) / 75)), tf) { const [T, d] = ticks(x0, x1, n); return `<line x1="${l}" x2="${w - r}" y1="${h - b}" y2="${h - b}" stroke="#4a4a52"/>` + T.map(v => `<text x="${X(v)}" y="${h - b + 16}" text-anchor="middle">${tf ? tf(v) : f(v, d)}</text>`).join('') + (lab ? `<text x="${(l + w - r) / 2}" y="${h - 3}" text-anchor="middle">${lab}</text>` : ''); },
    ay(lab = '', n = 5, tf) { const [T, d] = ticks(y0, y1, n); return T.map(v => `<line x1="${l}" x2="${w - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.line}"/><text x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${tf ? tf(v) : f(v, d)}</text>`).join('') + (lab ? `<text x="${l}" y="13">${lab}</text>` : ''); },
    path: (fn, a = x0, z = x1, k = 160) => Array.from({ length: k + 1 }, (_, i) => { const v = a + (z - a) * i / k; return (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(fn(v)).toFixed(1); }).join(''),
    area(fn, a, z, k = 120) { return this.path(fn, a, z, k) + `L${X(z)} ${Y(0)}L${X(a)} ${Y(0)}Z`; }
  };
}
const ln = (x1, y1, x2, y2, c, w = 2, x = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${x}/>`;
const pt = (x, y, r, c, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${x2}/>`;
const tx = (x, y, t, a = 'start', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;
const asa = (k, x, y, c, t) => `<circle cx="${x}" cy="${y}" r="22" fill="transparent" data-d="${k}"/><circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="#141416" stroke-width="2" data-d="${k}" tabindex="0" role="slider" aria-label="${t}" data-t="${t}"/>`;
const tri = (x, y, c, r = 7) => `<path d="M${x} ${y - r}L${x + r} ${y + r * .8}L${x - r} ${y + r * .8}Z" fill="${c}"/>`;
const barra = (e, y, lo, m, hi, c, t = '') => ln(e.X(lo), y, e.X(hi), y, c, 2.5, `data-t="${t}"`) + pt(e.X(m), y, 5.5, c, `data-t="${t}"`);
// Pila de puntos o barras para histogramas
const cuenta = (a, lo, hi, k) => { const c = Array(k).fill(0); a.forEach(v => { const i = Math.floor((v - lo) / (hi - lo) * k); if (i >= 0 && i < k) c[i]++; }); return c; };
// Simulación con reproducción y pausa; se para sola al cambiar de módulo
let vivos = []; const parar = () => { vivos.forEach(x => x.stop()); vivos = []; };
function motor(paso, ms) { const m = { on: false, start(b) { if (m.on) return m.stop(); m.on = true; m.b = b; if (b) b.textContent = 'Pausa'; m.i = setInterval(paso, ms); }, stop() { clearInterval(m.i); m.on = false; if (m.b) m.b.textContent = 'Reproducir'; } }; vivos.push(m); return m; }
// Progreso guardado en este navegador
const K = 'wb-lab-estimacion'; let P = { ok: {}, nivel: 0, err: {} };
try { P = { ...P, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { }
const guarda = () => { try { localStorage.setItem(K, JSON.stringify(P)); } catch { } };
// Preguntas: [enunciado, [opciones], índice correcto, explicación]
function pregunta(host, q, id, done) {
  const d = div(host, 'q', `<p>${q[0]}</p>`), u = S.rng(Date.now() + id.length * 97), ord = q[1].map((_, i) => i).sort(() => u() - .5);
  ord.forEach(i => { const b = document.createElement('button'); b.className = 'o'; b.innerHTML = q[1][i]; b.dataset.i = i; d.append(b); b.onclick = () => { const ok = i === q[2]; $$('.o', d).forEach(o => { o.disabled = true; if (+o.dataset.i === q[2]) o.classList.add('g'); }); if (!ok) b.classList.add('x'); div(d, 'fb', `<b class="${ok ? 'g' : 'x'}">${ok ? 'Correcto.' : 'No es esa.'}</b> ${q[3]}`).setAttribute('role', 'status'); if (ok) delete P.err[id]; else P.err[id] = 1; guarda(); done?.(ok); }; });
}
// Globo de información y botón de copiar
const tip = document.createElement('div'); tip.className = 'tip'; document.body.append(tip);
const globo = e => { const t = e.target.closest?.('[data-t]'); if (!t || !t.dataset.t) { if (!e.target.closest?.('[data-hov]')) tip.style.opacity = 0; return; } tip.textContent = t.dataset.t; tip.style.opacity = 1; const w = tip.offsetWidth; tip.style.left = clamp(e.clientX + 14, 6, innerWidth - w - 6) + 'px'; tip.style.top = Math.max(6, e.clientY - tip.offsetHeight - 14) + 'px'; };
['pointermove', 'pointerdown'].forEach(k => document.addEventListener(k, globo));
document.addEventListener('focusin', e => { const t = e.target.closest?.('.dic'); if (!t || !t.matches(':focus-visible')) return; const b = t.getBoundingClientRect(); globo({ target: t, clientX: b.left, clientY: b.top }); });
document.addEventListener('focusout', e => { if (e.target.closest?.('.dic')) tip.style.opacity = 0; });
document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (!b) return; const t = b.previousElementSibling.innerText; navigator.clipboard?.writeText(t).then(() => { b.textContent = 'Copiado'; setTimeout(() => b.textContent = 'Copiar', 1500); }, () => b.textContent = 'Selecciona el texto'); });
// Registro de módulos
const MOD = []; const modulo = (g, id, t, d, o) => MOD.push({ g, id, t, d, ...o });
