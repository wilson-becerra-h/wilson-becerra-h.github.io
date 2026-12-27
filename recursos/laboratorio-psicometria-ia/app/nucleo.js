// Núcleo del laboratorio (el mismo motor de figuras que el laboratorio de modelos de lenguaje): utilidades, controles y figuras.
// Una figura es una función pura: dibujar(estado, ancho) devuelve { h: HTML/SVG, say: texto }.
const CAPS = [];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (x, d = 0) => x.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).replace(/^-(?=0(,0*)?$)/, '').replace('-', '−');
const pct = (x, d = 0) => num(x * 100, d) + '\u00a0%';
const suma = a => a.reduce((x, y) => x + y, 0);
const punto = (a, b) => suma(a.map((x, i) => x * b[i]));
const coseno = (a, b) => punto(a, b) / (Math.hypot(...a) * Math.hypot(...b));
const softmax = (z, T = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), s = suma(e); return e.map(v => v / s); };
const azar = semilla => () => { semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mezcla = (a, b, t) => a + (b - a) * t;
const tope = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const quieto = matchMedia('(prefers-reduced-motion:reduce)');

// Controles
const rango = (k, t, min, max, step, f = v => num(v)) => ({ tipo: 'rango', k, t, min, max, step, f });
const opciones = (k, t, ops) => ({ tipo: 'seg', k, t, ops });
const boton = (t, hacer, pri) => ({ tipo: 'boton', t, hacer, pri });
const lista = (k, t, ops) => ({ tipo: 'lista', k, t, ops });
const animar = (t, k, max, ms) => ({ tipo: 'play', t, k, max, ms });

const barra = (t, v, max = 1, txt = pct(v), cls = '') => `<div class="barra ${cls}"><span>${t}</span><span>${txt}</span><i><b style="width:${tope(v / max) * 100}%"></b></i></div>`;
const nums = o => `<dl class="nums">${o.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const pasos = (l, act) => `<div class="flujo">${l.map(([b, t], i) => `<div class="paso ${act == null ? '' : i === act ? 'on' : i > act ? 'off' : ''}"><b>${b}</b>${t}</div>`).join('')}</div>`;

let fid = 0, vivos = [], comunes = [];
function limpiar() { vivos.forEach(f => f()); vivos = []; comunes = []; }

// auto: clave que se anima sola la primera vez que la figura se ve; comun: clave que comparten las figuras de un capítulo
// F: { t título, p intro, s estado inicial, ctl controles, lado, tween: [claves animadas], dibujar, nota, aria }
function montar(caja, F) {
  const id = 'f' + (++fid), s = { ...F.s }, v = { ...F.s };
  let raf = 0, play = 0, ancho = 0;
  const fig = document.createElement('section');
  fig.className = 'fig'; fig.setAttribute('aria-labelledby', id + 't');
  fig.innerHTML = `<h2 id="${id}t">${F.t}</h2>${F.p ? `<p>${F.p}</p>` : ''}<div class="cuerpo ${F.lado === false ? '' : 'lado'}"><div><div class="plot" role="group" aria-label="${esc(F.aria || F.t)}"></div><p class="say" aria-live="polite"></p>${F.nota ? `<p class="nota">${F.nota}</p>` : ''}</div>${F.ctl ? '<div class="ctl"></div>' : ''}</div>`;
  caja.append(fig);
  const plot = fig.querySelector('.plot'), say = fig.querySelector('.say'), ctl = fig.querySelector('.ctl');
  if (!F.ctl) fig.querySelector('.cuerpo').classList.remove('lado');
  const sync = [];
  if (F.comun) comunes.push([F.comun, poner]);
  function pintar() {
    if (!ancho) return;
    const foco = plot.contains(document.activeElement) ? document.activeElement.dataset.set : null;
    const r = F.dibujar(v, ancho, s);
    plot.innerHTML = r.h;
    plot.querySelectorAll('[data-set]').forEach(e => { if (e.tagName !== 'BUTTON') { e.setAttribute('tabindex', 0); e.setAttribute('role', 'button'); } });
    if (foco != null) [...plot.querySelectorAll('[data-set]')].find(e => e.dataset.set === foco)?.focus({ preventScroll: true });
    if (say.innerHTML !== r.say) say.innerHTML = r.say || '';
    say.hidden = !r.say;
  }
  function poner(cambios, parar = true, eco = false) {
    if (!eco && F.comun && F.comun in cambios) comunes.forEach(([k, f]) => f !== poner && k === F.comun && f({ [k]: cambios[k] }, true, true));
    if (parar) { clearInterval(play); play = 0; }
    Object.assign(s, cambios); sync.forEach(f => f());
    cancelAnimationFrame(raf);
    const tw = (F.tween || []).filter(k => v[k] !== s[k]);
    const ini = Object.fromEntries(tw.map(k => [k, v[k]]));
    for (const k in s) if (!tw.includes(k)) v[k] = s[k];
    if (!tw.length || quieto.matches) { Object.assign(v, s); return pintar(); }
    const t0 = performance.now();
    const paso = t => {
      const u = tope((t - t0) / 550), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
      tw.forEach(k => v[k] = u === 1 ? s[k] : mezcla(ini[k], s[k], e));
      pintar(); if (u < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
  }
  (F.ctl || []).forEach((c, i) => {
    const d = document.createElement('div'), cid = `${id}-${c.k || 'b' + i}`; d.className = 'ct';
    if (c.tipo === 'rango') {
      d.innerHTML = `<label for="${cid}"><span>${c.t}</span><output></output></label><input type="range" id="${cid}" min="${c.min}" max="${c.max}" step="${c.step}">`;
      const inp = d.querySelector('input'), out = d.querySelector('output');
      inp.oninput = () => poner({ [c.k]: +inp.value });
      sync.push(() => { inp.value = s[c.k]; out.textContent = c.f(s[c.k], s); inp.setAttribute('aria-valuetext', out.textContent); });
    } else if (c.tipo === 'seg') {
      d.innerHTML = `<span id="${cid}">${c.t}</span><div class="seg" role="group" aria-labelledby="${cid}">${c.ops.map(([val, t]) => `<button type="button" data-v="${esc(val)}">${t}</button>`).join('')}</div>`;
      const bs = [...d.querySelectorAll('button')];
      bs.forEach((b, j) => b.onclick = () => poner({ ...(c.al ? c.al(s) : {}), [c.k]: c.ops[j][0] }));
      sync.push(() => bs.forEach((b, j) => b.setAttribute('aria-pressed', s[c.k] === c.ops[j][0])));
    } else if (c.tipo === 'texto') {
      d.innerHTML = `<label for="${cid}">${c.t}</label><textarea id="${cid}" rows="3" maxlength="${c.max || 300}" style="margin-top:6px"></textarea>`;
      const ta = d.querySelector('textarea'); ta.value = s[c.k];
      ta.oninput = () => poner({ [c.k]: ta.value });
      sync.push(() => { if (document.activeElement !== ta) ta.value = s[c.k]; });
    } else if (c.tipo === 'lista') {
      d.innerHTML = `<label for="${cid}">${c.t}</label><select id="${cid}" style="width:100%;min-height:46px;margin-top:6px;border:1px solid var(--line);background:var(--bg);border-radius:10px;padding:8px 12px">${c.ops.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`;
      const se = d.querySelector('select'); se.onchange = () => poner({ [c.k]: c.ops[se.selectedIndex][0] });
      sync.push(() => { se.selectedIndex = c.ops.findIndex(o => o[0] === s[c.k]); });
    } else if (c.tipo === 'play') {
      d.innerHTML = `<button type="button" class="btn pri">${c.t}</button>`;
      const b = d.firstChild;
      b.onclick = () => {
        if (play) { clearInterval(play); play = 0; b.textContent = c.t; return; }
        poner({ [c.k]: s[c.k] >= c.max ? 0 : s[c.k] + 1 });
        play = setInterval(() => { if (s[c.k] >= c.max) { clearInterval(play); play = 0; b.textContent = c.t; return; } poner({ [c.k]: s[c.k] + 1 }, false); }, c.ms);
        b.textContent = 'Pausa';
      };
      sync.push(() => { if (!play) b.textContent = c.t; });
    } else {
      d.innerHTML = `<button type="button" class="btn ${c.pri ? 'pri' : ''}">${c.t}</button>`;
      d.firstChild.onclick = () => poner(c.hacer(s) || {});
    }
    ctl.append(d);
  });
  const tocar = e => {
    const x = e.target.closest?.('[data-set]'); if (!x || !plot.contains(x)) return;
    if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ' || x.tagName === 'BUTTON') return; e.preventDefault(); }
    const [k, val] = x.dataset.set.split('='); poner(F.tocar ? F.tocar(k, val, s, e, plot) || {} : { [k]: isNaN(val) ? val : +val });
  };
  plot.addEventListener('click', tocar); plot.addEventListener('keydown', tocar);
  sync.forEach(f => f());
  if (F.auto && !quieto.matches && 'IntersectionObserver' in window) { // arranca al verse, una sola vez
    const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect(); if (!play && s[F.auto] === F.s[F.auto]) { const i = F.ctl.findIndex(c => c.tipo === 'play' && c.k === F.auto); ctl.children[i]?.querySelector('button').click(); } }, { threshold: .45 });
    io.observe(plot); vivos.push(() => io.disconnect());
  }
  const ro = new ResizeObserver(() => { const w = Math.round(plot.clientWidth); if (w && w !== ancho) { ancho = w; pintar(); } });
  ro.observe(plot);
  vivos.push(() => { ro.disconnect(); clearInterval(play); cancelAnimationFrame(raf); });
  return poner;
}
const svg = (w, h, c) => `<svg viewBox="0 0 ${w} ${h}" height="${h}">${c}</svg>`;
const flecha = `<defs><marker id="fl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="context-stroke"/></marker></defs>`;

// Datos empaquetados: enteros de 16 bits en base64. Las matrices simétricas llegan como triángulo inferior.
const abrir16 = p => { const b = atob(p.b), a = new Float64Array(b.length / 2); for (let i = 0; i < a.length; i++) { const v = b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8; a[i] = (v > 32767 ? v - 65536 : v) * p.e; } return a; };
const simetrica = p => { const t = abrir16(p); return (i, j) => i >= j ? t[i * (i + 1) / 2 + j] : t[j * (j + 1) / 2 + i]; };
const una = f => { let v, ya; return () => ya ? v : (ya = 1, v = f()); };
const MAT = { C: una(() => simetrica(D.C)), S: una(() => simetrica(D.S)), CC: una(() => { const a = abrir16(D.CC); return (i, c) => a[i * 10 + c]; }), ...Object.fromEntries(['cos', 'pea', 'squ', 'hum', 'net', 'wto'].map(k => [k, una(() => simetrica(D.BF[k]))])) };
const media = a => suma(a) / a.length;
const pearson = (x, y) => { const a = media(x), b = media(y); let xy = 0, xx = 0, yy = 0; for (let i = 0; i < x.length; i++) { const u = x[i] - a, v = y[i] - b; xy += u * v; xx += u * u; yy += v * v; } return xy / Math.sqrt(xx * yy); };
const RASGO = ['Neuroticismo', 'Extraversión', 'Apertura', 'Cordialidad', 'Responsabilidad'];
const ley = l => `<div class="ley">${l.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
// Color de una relación de -1 a 1: rosa si es negativa, gris en cero, verde si es positiva
const calor = (v, m = 1) => { const t = Math.min(1, Math.abs(v) / m), a = [38, 38, 43], b = v < 0 ? [234, 106, 134] : [143, 184, 168]; return `rgb(${a.map((x, i) => Math.round(mezcla(x, b[i], t))).join(' ')})`; };
// Ejes de un gráfico de puntos o líneas
function ejes(W, H, m, x, y, { tx, ty, nx = 5, ny = 4, fx = v => num(v), fy = v => num(v) }) {
  const X = v => m.l + (v - x[0]) / (x[1] - x[0]) * (W - m.l - m.r), Y = v => H - m.b - (v - y[0]) / (y[1] - y[0]) * (H - m.t - m.b); let o = '';
  for (let i = 0; i <= ny; i++) { const v = mezcla(y[0], y[1], i / ny); o += `<path d="M${m.l} ${Y(v)}H${W - m.r}" stroke="#26262B"/><text class="m" x="${m.l - 8}" y="${Y(v) + 5}" text-anchor="end">${fy(v)}</text>`; }
  for (let i = 0; i <= nx; i++) { const v = mezcla(x[0], x[1], i / nx); o += `<text class="m" x="${X(v)}" y="${H - m.b + 20}" text-anchor="middle">${fx(v)}</text>`; }
  if (tx) o += `<text class="m" x="${W - m.r}" y="${H - 4}" text-anchor="end">${tx}</text>`;
  if (ty) o += `<text class="m" x="${m.l}" y="${m.t - 12}">${ty}</text>`;
  return { X, Y, o };
}
