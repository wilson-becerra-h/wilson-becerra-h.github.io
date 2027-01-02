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
    m.innerHTML = `<h1>Laboratorio de estimación</h1><p class="lead">Aprende estadística desde cero, sin memorizar fórmulas: primero la idea, luego un ejemplo resuelto y después lo pruebas tú.</p>`;
    div(m, 'card', `<h2>De qué va todo esto</h2><p>Casi siempre queremos saber algo de <b>mucha gente</b> y solo podemos preguntar a <b>unos pocos</b>. Un estudio da un número, pero otro estudio igual daría uno algo distinto. Entonces, ¿de cuál te fías?</p><p>La respuesta es <b>estimar</b>: dar el número junto con el tramo donde puede estar la verdad. En vez de «la terapia funciona», decir «la terapia baja la ansiedad unos 8 puntos, y podrían ser entre 3 y 13». Con esa frase puedes decidir. En los ${TEO.length} módulos aprenderás a construirla, a leerla y a desconfiar cuando falta.</p>`);
    div(m, 'card', `<h2>Cómo se usa</h2><p>Cada módulo tiene cinco pasos, siempre en el mismo orden:</p><ol class="como"><li><b>Entiende.</b> La idea con un ejemplo cotidiano, para qué sirve, el vocabulario y la teoría.</li><li><b>Ejemplo.</b> Un caso resuelto paso a paso, con las cuentas a la vista.</li><li><b>Experimenta.</b> Un simulador que te dice qué estás viendo, qué probar y qué te enseña.</li><li><b>Aplícalo.</b> Los pasos para hacerlo con tus datos, los errores típicos y el código en R.</li><li><b>Comprueba.</b> Unas preguntas y un resumen de tres frases.</li></ol><div class="row"><a class="b p" href="#panorama">Empezar desde cero</a><a class="b" href="#elegir">Tengo datos: ¿qué análisis necesito?</a></div>`);
    const c = div(m, 'card', '<h2>Pruébalo ahora</h2><p>Imagina que la nota media real de una ciudad es <b>50</b>, la línea blanca. Cada barra vertical es un estudio distinto que ha preguntado a 12 personas. El punto es la nota que obtuvo y la barra, el tramo que da por posible. <b>Verde</b>: la barra incluye la verdad. <b>Roja</b>: se la ha perdido.</p>'); let L = [], T = 0, H = 0; const u = S.rng(31); let n = 12;
    const una = () => { const x = Array.from({ length: n }, () => u.n(50, 18)), M = S.mean(x), e = S.tcrit(.95, n - 1) * S.sd(x) / Math.sqrt(n), ok = Math.abs(M - 50) <= e; T++; H += ok; L.push({ M, e, ok }); if (L.length > 60) L.shift(); };
    const d = fig(c, () => innerWidth < 600 ? 250 : 320, (w, h) => { const k = Math.min(60, Math.floor((w - 60) / 12)), D = L.slice(-k), e = ejes(w, h, [0, k], [18, 82], { l: 40, b: 12, t: 12 }); return e.ay() + ln(40, e.Y(50), w - 16, e.Y(50), C.ink, 1.6) + D.map((q, i) => { const x = e.X(i + .5), z = q.ok ? C.sage : C.red, t = `data-t="${f(q.M, 1)} ${ic(q.M - q.e, q.M + q.e, 1)}"`; return ln(x, e.Y(clamp(q.M - q.e, 18, 82)), x, e.Y(clamp(q.M + q.e, 18, 82)), z, q.ok ? 3 : 4.5, t) + pt(x, e.Y(clamp(q.M, 18, 82)), 3.6, z, t); }).join(''); }, { alt: 'Intervalos de confianza de estudios sucesivos' });
    const o = div(c), r = () => { d(); o.innerHTML = say(`De ${T} estudios con ${n} personas cada uno, <b>${T - H}</b> se han perdido la verdad. A la larga son unos 5 de cada 100. En la vida real solo tendrás una barra y no sabrás de qué color es. Pulsa «Estudios más grandes» y verás cómo se acortan: con más gente, la respuesta es más precisa.`); }; for (let i = 0; i < 60; i++) una(); r();
    const mo = motor(() => { una(); r(); }, 180); botones(c, [['Reproducir', b => mo.start(b), 1], ['Estudios más grandes', () => { n = Math.min(200, n * 2); L = []; T = H = 0; for (let i = 0; i < 60; i++) una(); r(); }], ['Volver a empezar', () => { n = 12; L = []; T = H = 0; for (let i = 0; i < 60; i++) una(); r(); }], ['Entender esto', () => location.hash = 'intervalos']]);
    div(m, '', `<h2 style="margin-top:34px">Todos los módulos</h2><p>Si empiezas de cero, sigue el orden: cada uno se apoya en los anteriores.</p>` + G.map(g => `<h3 style="margin-top:26px">${g}</h3><div class="map">${MOD.filter(x => x.g === g).map(x => `<a href="#${x.id}"><b>${x.t}${P.ok[x.id] ? ' ✓' : ''}</b>${GUIA[x.id]?.preg || x.d}</a>`).join('')}</div>`).join(''));
    div(m, 'card', `<h2>Mapa del libro</h2><p>El laboratorio recorre los 16 capítulos de <i>Introduction to the New Statistics</i>. Si estás leyendo el libro, busca aquí qué módulo te ayuda con cada uno.</p><div class="sc"><table><thead><tr><th class="n">Cap.</th><th>De qué trata</th><th>Dónde se practica</th></tr></thead><tbody>${LIBRO.map(([n, d, ids], i) => `<tr><td class="n">${i + 1}</td><td><b>${n}</b><br><span class="src">${d}</span></td><td>${ids.map(id => `<a class="lk" href="#${id}">${MOD.find(x => x.id === id).t}</a>`).join('')}</td></tr>`).join('')}</tbody></table></div>`);
    div(m, 'src', `<p style="margin-top:34px">Hecho por Wilson Becerra. El temario sigue el enfoque de estimación de Cumming y Calin-Jageman (2024), <i>Introduction to the New Statistics</i> (2.ª ed., Routledge). Los textos, ejemplos, datos y simuladores son propios, y este laboratorio no está afiliado a los autores ni a la editorial. Los datos son simulados o inventados. Todo se calcula en tu navegador.</p>`);
  }
  const PASOS = [['Entiende', 'La idea, para qué sirve y la teoría'], ['Ejemplo', 'Un caso resuelto paso a paso'], ['Experimenta', 'Mueve los datos y mira qué pasa'], ['Aplícalo', 'Con tus datos, sin errores típicos'], ['Comprueba', 'Preguntas y resumen']];
  let vista = null; // módulo abierto: { x, ver }
  const niveles = (host, x) => { const c = tarjeta(host, 'La teoría', 'Elige cuánto detalle quieres. Puedes quedarte en el nivel sencillo y volver más tarde.'), s = div(c, 'seg'), t = div(c), v = k => { P.nivel = k; guarda(); $$('button', s).forEach((b, j) => b.setAttribute('aria-pressed', j === k)); t.innerHTML = tex(x.niv[k]); }; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Nivel de la explicación'); ['Sencillo', 'Con fórmulas', 'A fondo'].forEach((n, k) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => v(k); s.append(b); }); v(P.nivel || 0); };
  const caso = (host, x, c) => {
    const d = tarjeta(host, c.t, c.p), L = c.pasos(), ol = document.createElement('ol'); ol.className = 'pasos'; d.append(ol); let k = 0;
    const fin = () => { r.remove(); div(d, 'caso-q', '<h4>Ahora tú</h4>'); pregunta(d, c.q, x.id + '-caso'); };
    const mas = (foco = true) => { const li = document.createElement('li'); li.innerHTML = `<h4>${L[k][0]}</h4><p>${L[k][1]}</p>`; li.tabIndex = -1; ol.append(li); k++; if (foco) li.focus({ preventScroll: true }); if (k === L.length) fin(); else r.firstChild.textContent = `Siguiente paso (${k + 1} de ${L.length})`; };
    const r = botones(d, [['', () => mas(), 1], ['Ver todos los pasos', () => { while (k < L.length) mas(false); }]]); mas(false);
  };
  const preguntas = (host, x) => { const c = tarjeta(host, 'Comprueba lo que recuerdas', 'Acierta todas y el módulo quedará marcado como superado.'), z = div(c); const ini = () => { z.innerHTML = ''; let n = 0, ok = 0; x.q.forEach((q, k) => pregunta(z, q, x.id + '-' + k, b => { n++; ok += b; if (n === x.q.length) { if (ok === n) { P.ok[x.id] = 1; guarda(); menu(x.id); } div(z, '', say(ok === n ? '<b>Módulo superado.</b>' : `${ok} de ${n}. Lee las explicaciones y prueba otra vez.`)); if (ok < n) botones(z, [['Repetir las preguntas', ini]]); } })); }; ini(); };
  function abre(x) {
    const i = MOD.indexOf(x), g = GUIA[x.id], a = MOD[i - 1], b = MOD[i + 1]; GA = g || null; m.innerHTML = `<h1>${x.t}</h1><p class="lead">${g ? g.preg : x.d + '.'}</p>`;
    const pie = h => div(h, 'nav2', (a ? `<a href="#${a.id}">← ${a.t}</a>` : '<a href="#inicio">← Inicio</a>') + (b ? `<a href="#${b.id}">${b.t} →</a>` : ''));
    if (!g) { x.lab(m); pie(m); return vista = { x, ver() { } }; }
    const nav = document.createElement('nav'); nav.className = 'pas'; nav.setAttribute('aria-label', 'Pasos del módulo'); nav.innerHTML = PASOS.map(([t], k) => `<a href="#${x.id}/${k + 1}"><i>${k + 1}</i>${t}</a>`).join(''); m.append(nav);
    const Q = PASOS.map(([t, d], k) => { const s = document.createElement('section'); s.innerHTML = `<h2>${t}</h2><p class="src">${d}.</p>`; m.append(s); return s; });
    // 1. Entiende
    div(Q[0], 'card', `<h3>La idea</h3>${g.idea}<h3>¿Para qué te sirve?</h3><ul>${g.uso.map(u => `<li>${u}</li>`).join('')}</ul>`);
    div(Q[0], 'card', `<h3>Palabras que necesitas</h3><dl class="pal">${g.pal.map(([p, d]) => `<div><dt>${p}</dt><dd>${d}</dd></div>`).join('')}</dl>`);
    niveles(Q[0], x);
    div(Q[0], 'src', `Este módulo sigue el enfoque ${('de ' + g.cap).replace('de el ', 'del ')} de <i>Introduction to the New Statistics</i> (Cumming y Calin-Jageman, 2024), explicado con palabras y ejemplos propios.`);
    // 2. Ejemplo
    caso(Q[1], x, g.caso);
    // 3. Experimenta; las calculadoras se colocan en el paso 4
    div(Q[3], 'card', `<h3>Hazlo con tus datos</h3><ol>${g.apl.map(t => `<li>${t}</li>`).join('')}</ol>`); Q[2]._apl = div(Q[3]); x.lab(Q[2]);
    // 4. Aplícalo
    div(Q[3], 'card', `<h3>Errores frecuentes</h3>${x.err.map(e => `<details><summary>${e[0]}</summary><p>${e[1]}</p></details>`).join('')}`);
    div(Q[3], 'card', `<h3>Hazlo en R</h3><p>Si usas R, copia este código y cambia los números por los tuyos.</p><pre>${esc(x.r)}</pre><button class="b" data-copy>Copiar</button>`);
    // 5. Comprueba
    preguntas(Q[4], x); div(Q[4], 'card', `<h3>Quédate con esto</h3><ul>${g.llevas.map(t => `<li>${t}</li>`).join('')}</ul>`);
    Q.forEach((s, k) => k < 4 ? div(s, 'nav2', (k ? `<a href="#${x.id}/${k}">← ${PASOS[k - 1][0]}</a>` : a ? `<a href="#${a.id}">← ${a.t}</a>` : '<a href="#inicio">← Inicio</a>') + `<a class="b p" href="#${x.id}/${k + 2}">Siguiente: ${PASOS[k + 1][0]}</a>`) : div(s, 'nav2', `<a href="#${x.id}/4">← ${PASOS[3][0]}</a>` + (b ? `<a class="b p" href="#${b.id}">Siguiente módulo: ${b.t}</a>` : '')));
    vista = { x, ver(k) { tip.style.opacity = 0; Q.forEach((s, j) => s.hidden = j !== k); $$('a', nav).forEach((l, j) => j === k ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current')); } };
  }
  const ruta = () => {
    const [id, n] = location.hash.slice(1).split('/'), x = MOD.find(q => q.id === id), k = clamp((parseInt(n) || 1) - 1, 0, 4);
    if (x && vista?.x === x) { vivos.forEach(v => v.stop()); vista.ver(k); } else { parar(); obs.disconnect(); tip.style.opacity = 0; vista = null; GA = null; menu(x ? id : 'inicio'); if (x) { abre(x); vista.ver(k); } else portada(); }
    scrollTo(0, 0); document.title = (x ? x.t + ' · ' : '') + 'Laboratorio de estimación'; if (x) m.focus({ preventScroll: true });
  };
  addEventListener('hashchange', ruta); ruta();
}
