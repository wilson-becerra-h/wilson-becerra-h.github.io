// Portada, navegación por #módulo y plantilla común de cada módulo.
{
  const m = $('#m'), lado = $('aside'), sel = $('#ms'), G = [...new Set(MOD.map(x => x.g))], TEO = MOD.filter(x => x.q);
  const menu = id => {
    const n = TEO.filter(x => P.ok[x.id]).length;
    lado.innerHTML = `<div class="t">Laboratorio de estimación</div><div class="pb"><i style="width:${n / TEO.length * 100}%"></i></div><div class="pt">${n} de ${TEO.length} módulos superados</div><a href="#inicio" class="${id === 'inicio' ? 'on' : ''}" style="margin-top:10px">Inicio</a>` + G.map(g => `<h4>${g}</h4>` + MOD.filter(x => x.g === g).map(x => `<a href="#${x.id}" class="${x.id === id ? 'on' : ''} ${P.ok[x.id] ? 'ok' : ''}" ${x.id === id ? 'aria-current="page"' : ''}>${x.q ? '<i></i>' : ''}${x.t}</a>`).join('')).join('');
    sel.innerHTML = `<option value="inicio">Inicio</option>` + G.map(g => `<optgroup label="${g}">${MOD.filter(x => x.g === g).map(x => `<option value="${x.id}">${P.ok[x.id] ? '✓ ' : ''}${x.t}</option>`).join('')}</optgroup>`).join(''); sel.value = id;
  };
  sel.onchange = () => location.hash = sel.value;
  function portada() {
    m.innerHTML = `<h1>Laboratorio de estimación</h1><p class="lead">Estadística para tocar: mueve los datos, repite mil estudios en un segundo y aprende a decir cuánto vale algo y cuánta incertidumbre queda.</p>`;
    const c = div(m, 'card'); let L = [], T = 0, H = 0; const u = S.rng(31); let n = 12;
    const una = () => { const x = Array.from({ length: n }, () => u.n(50, 18)), M = S.mean(x), e = S.tcrit(.95, n - 1) * S.sd(x) / Math.sqrt(n), ok = Math.abs(M - 50) <= e; T++; H += ok; L.push({ M, e, ok }); if (L.length > 60) L.shift(); };
    const d = fig(c, () => innerWidth < 600 ? 250 : 320, (w, h) => { const k = Math.min(60, Math.floor((w - 60) / 12)), D = L.slice(-k), e = ejes(w, h, [0, k], [18, 82], { l: 40, b: 12, t: 12 }); return e.ay() + ln(40, e.Y(50), w - 16, e.Y(50), C.ink, 1.6) + D.map((q, i) => { const x = e.X(i + .5), z = q.ok ? C.sage : C.red, t = `data-t="${f(q.M, 1)} ${ic(q.M - q.e, q.M + q.e, 1)}"`; return ln(x, e.Y(clamp(q.M - q.e, 18, 82)), x, e.Y(clamp(q.M + q.e, 18, 82)), z, q.ok ? 3 : 4.5, t) + pt(x, e.Y(clamp(q.M, 18, 82)), 3.6, z, t); }).join(''); }, { alt: 'Intervalos de confianza de estudios sucesivos' });
    const o = div(c), r = () => { d(); o.innerHTML = say(`Cada barra es un estudio distinto que busca el mismo valor, 50. De ${T} intervalos del 95 %, <b>${T - H}</b> no lo contienen (en rojo). Cuando tengas solo uno, no sabrás de qué color es.`); }; for (let i = 0; i < 60; i++) una(); r();
    const mo = motor(() => { una(); r(); }, 180); botones(c, [['Reproducir', b => mo.start(b), 1], ['Estudios más grandes', () => { n = Math.min(200, n * 2); L = []; T = H = 0; for (let i = 0; i < 60; i++) una(); r(); }], ['Volver a empezar', () => { n = 12; L = []; T = H = 0; for (let i = 0; i < 60; i++) una(); r(); }], ['Entender esto', () => location.hash = 'intervalos']]);
    div(m, '', `<h2 style="margin-top:34px">Por dónde empezar</h2><p>Cada módulo tiene explicaciones en tres niveles (sencillo, intermedio y avanzado), simuladores, errores frecuentes, código en R y preguntas. Si empiezas de cero, sigue el orden. Si vienes con datos, ve a <a href="#elegir">¿Qué análisis necesito?</a></p>` + G.map(g => `<h3 style="margin-top:26px">${g}</h3><div class="map">${MOD.filter(x => x.g === g).map(x => `<a href="#${x.id}"><b>${x.t}${P.ok[x.id] ? ' ✓' : ''}</b>${x.d}</a>`).join('')}</div>`).join(''));
    div(m, 'src', `<p style="margin-top:34px">Hecho por Wilson Becerra. El temario sigue el enfoque de estimación de Cumming y Calin-Jageman (2024), <i>Introduction to the New Statistics</i> (2.ª ed., Routledge). Los textos, ejemplos, datos y simuladores son propios, y este laboratorio no está afiliado a los autores ni a la editorial. Los datos son simulados o inventados. Todo se calcula en tu navegador.</p>`);
  }
  function abre(x) {
    const i = MOD.indexOf(x); m.innerHTML = `<h1>${x.t}</h1><p class="lead">${x.d}.</p>`;
    if (x.niv) { const c = div(m, 'card'), s = div(c, 'seg'), t = div(c), v = k => { P.nivel = k; guarda(); $$('button', s).forEach((b, j) => b.setAttribute('aria-pressed', j === k)); t.innerHTML = tex(x.niv[k]); }; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Nivel de la explicación'); ['Sencillo', 'Intermedio', 'Avanzado'].forEach((n, k) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => v(k); s.append(b); }); v(P.nivel || 0); }
    x.lab(m);
    if (x.err) div(m, 'card', `<h3>Errores frecuentes</h3>${x.err.map(e => `<details><summary>${e[0]}</summary><p>${e[1]}</p></details>`).join('')}`);
    if (x.r) div(m, 'card', `<h3>Hazlo en R</h3><pre>${esc(x.r)}</pre><button class="b" data-copy>Copiar</button>`);
    if (x.q) { const c = tarjeta(m, 'Comprueba lo que recuerdas', 'Acierta todas y el módulo quedará marcado como superado.'); let n = 0, ok = 0; x.q.forEach((q, k) => pregunta(c, q, x.id + '-' + k, b => { n++; ok += b; if (n === x.q.length) { if (ok === n) { P.ok[x.id] = 1; guarda(); menu(x.id); } div(c, '', say(ok === n ? '<b>Módulo superado.</b>' : `${ok} de ${n}. Vuelve a abrir el módulo para intentarlo otra vez.`)); } })); }
    const a = MOD[i - 1], b = MOD[i + 1]; div(m, 'nav2', (a ? `<a href="#${a.id}">← ${a.t}</a>` : '<a href="#inicio">← Inicio</a>') + (b ? `<a href="#${b.id}">${b.t} →</a>` : ''));
  }
  const ruta = () => { const id = location.hash.slice(1), x = MOD.find(q => q.id === id); parar(); obs.disconnect(); tip.style.opacity = 0; menu(x ? id : 'inicio'); x ? abre(x) : portada(); scrollTo(0, 0); document.title = (x ? x.t + ' · ' : '') + 'Laboratorio de estimación'; if (x) m.focus({ preventScroll: true }); };
  addEventListener('hashchange', ruta); ruta();
}
