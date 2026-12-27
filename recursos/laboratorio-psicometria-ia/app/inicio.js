// Mapa, capítulos, repaso, chuletas, cuadernos, referencias y navegación
{
  const main = document.getElementById('main'), nav = document.getElementById('nav'), CL = 'lab-psico-ia';
  const leer = () => { try { return JSON.parse(localStorage.getItem(CL) || '{}'); } catch { return {}; } };
  const guardar = o => { try { localStorage.setItem(CL, JSON.stringify({ ...leer(), ...o })); } catch { } };
  const PARTES = [...new Set(CAPS.map(c => c.parte))], cap = id => CAPS.find(c => c.id === id);
  const colab = n => `https://colab.research.google.com/github/wilson-becerra-h/wilson-becerra-h.github.io/blob/main/recursos/laboratorio-psicometria-ia/cuadernos/${n}.ipynb`;

  // ---------- Mapa ----------
  const OBJ = [['Escribir ítems nuevos', 'generar', 'Un prompt por piezas'], ['Saber si dos ítems se parecen', 'semantica', 'Vectores y coseno'], ['Quitar ítems repetidos', 'redundancia', 'UVA y wTO'], ['Ver si salen mis dimensiones', 'estructura', 'Red y comunidades'], ['Quedarme con los ítems buenos', 'filtrar', 'Filtros con cobertura'], ['Comprobar el contenido', 'jueces', 'Jueces y modelos'], ['Evitar ítems que hacen quedar bien', 'deseabilidad', 'Deseabilidad y redacción'], ['Montar la escala final', 'construir', 'Fiabilidad y validez'], ['Saber si el texto acierta con las personas', 'personas', 'Relaciones reales'], ['Anticipar cómo saldrá un ítem', 'predecir', 'Ridge y R²p'], ['Calibrar con menos muestra', 'calibrar', 'Prior desde el texto'], ['Usar mi propia clave', 'api', 'Generar y clasificar']];
  function mapa() {
    const h = leer();
    main.innerHTML = `<div class="w"><div class="cab"><h1>Construye un test con IA y compruébalo con personas</h1><p class="lead">Doce capítulos con datos reales: 3.030 ítems escritos por modelos de lenguaje, siete jueces y las respuestas de 263 personas. Mueve los filtros, monta tu escala y aprende el código en R y en Python, paso a paso.</p></div><div id="hero"></div>
    <section class="fig"><h2>¿Qué quieres hacer?</h2><p>Elige tu tarea y ve directo a la técnica.</p><div class="usado">${OBJ.map(o => `<div><dt style="color:var(--mut);font-weight:500;font-size:16px">${o[0]}</dt><dd><a href="#${o[1]}" style="font-size:19px;font-weight:700">${o[2]}</a>${h[o[1]] ? ' <span style="color:var(--sal)">✓</span>' : ''}</dd></div>`).join('')}</div></section>
    <section class="fig"><h2>¿Necesito una API?</h2><p>Para aprender, no. Todo está calculado con datos incluidos en la página. Solo hace falta una clave para crear cosas nuevas, y el <a href="#api">último capítulo</a> tiene el sitio para ponerla.</p><div style="margin-top:14px">${window.TABLA_API}</div></section>
    <section class="sec"><h2>Para estudiar y llevarte</h2><dl class="usado"><div><dt><a href="#cuadernos">Cuadernos</a></dt><dd>Cuatro en R, cuatro en Python y uno mixto, con los datos.</dd></div><div><dt><a href="#chuletas">Chuletas</a></dt><dd>Técnicas, fórmulas y equivalencias entre R y Python, listas para imprimir.</dd></div><div><dt><a href="#repaso">Repaso</a></dt><dd>${CAPS.length * 2} preguntas, ${TARJETAS.length} tarjetas y un glosario.</dd></div><div><dt><a href="#referencias">Referencias</a></dt><dd>De dónde sale cada dato.</dd></div></dl></section></div>`;
    montar(main.querySelector('#hero'), window.EMBUDO);
  }

  // ---------- Código paso a paso ----------
  function codigo(caja, c) {
    const P = PASOS[c.id]; if (!P) return;
    const d = document.createElement('section'); d.className = 'sec';
    d.innerHTML = `<h2>El código, paso a paso</h2><p style="margin-top:10px">El mismo análisis en los dos lenguajes, con lo que devuelve cada paso. ${c.api && c.id !== 'semantica' ? 'Estos pasos necesitan una clave o un modelo local, por eso no se muestra ninguna salida.' : 'Las salidas son reales.'}</p><div class="pest" role="tablist" aria-label="Lenguaje"><button type="button" role="tab" id="t-py" aria-controls="cod">Python</button><button type="button" role="tab" id="t-r" aria-controls="cod">R</button></div><div id="cod" role="tabpanel"></div>`;
    caja.append(d); const Z = d.querySelector('#cod');
    const pinta = l => {
      guardar({ len: l }); d.querySelectorAll('[role=tab]').forEach(b => { const on = b.id === 't-' + l; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); Z.setAttribute('aria-labelledby', 't-' + l);
      const Q = P[l], col = l === 'py' ? colorear : colorearR, n = l === 'py' ? 'Python' : 'R';
      Z.innerHTML = `<details style="margin-top:8px"><summary>Antes de empezar: librerías y función para leer los datos</summary><pre tabindex="0"><code>${col(PASOS._ini[l])}</code></pre></details><div class="pcod">${Q.p.map((p, i) => `<div><div class="exp"><h3>${i + 1}. ${p.t}</h3><p>${p.x}</p><button type="button" class="cp" data-i="${i}">Copiar</button></div><div><pre tabindex="0" aria-label="Código en ${n}, paso ${i + 1}"><code>${col(p.c)}</code></pre>${p.o ? `<p class="rot">Devuelve</p><pre class="sal" tabindex="0">${esc(p.o)}</pre>` : ''}${(p.g || []).map(g => `<img src="app/img/${g}" alt="Gráfico que produce el paso ${i + 1}: ${esc(p.t)}" loading="lazy">`).join('')}</div></div>`).join('')}</div><div class="botones"><button type="button" class="btn" data-i="todo">Copiar todo el código</button><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none;color:var(--ink)" href="${NB}${Q.n}.ipynb" download>Descargar el cuaderno de ${n}</a><a href="#cuadernos">Todos los cuadernos</a></div>`;
      Z.querySelectorAll('[data-i]').forEach(b => b.onclick = () => copiar(b, b.dataset.i === 'todo' ? PASOS._ini[l] + '\n\n' + Q.p.map(p => p.c).join('\n\n') : Q.p[b.dataset.i].c));
    };
    const tabs = [...d.querySelectorAll('[role=tab]')]; tabs.forEach((b, i) => { b.onclick = () => pinta(b.id.slice(2)); b.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const o = tabs[1 - i]; pinta(o.id.slice(2)); o.focus(); } }; });
    pinta(leer().len === 'r' ? 'r' : 'py');
  }

  // ---------- Capítulo ----------
  function pregunta(caja, q, alOk) {
    const d = document.createElement('div');
    d.innerHTML = `<h3>${q.p}</h3><div class="quiz">${q.o.map(o => `<button type="button">${o}</button>`).join('')}</div><p class="why" aria-live="polite"></p>`;
    const bs = [...d.querySelectorAll('button')];
    bs.forEach((b, i) => b.onclick = () => { const ok = i === q.ok; bs.forEach(x => x.classList.remove('bad')); b.classList.add(ok ? 'good' : 'bad'); d.querySelector('.why').textContent = ok ? 'Correcto. ' + q.w : 'No es esa. Prueba otra vez.'; alOk(ok, !d.dataset.visto); d.dataset.visto = 1; if (ok) bs.forEach(x => x.disabled = x !== b); });
    caja.append(d);
  }
  function capitulo(c) {
    const i = CAPS.indexOf(c), sig = CAPS[i + 1], $ = x => main.querySelector('#' + x);
    main.innerHTML = `<div class="w"><div class="cab"><small>Capítulo ${i + 1} de ${CAPS.length}${c.api ? ' · Los modelos necesitan clave de API' : ' · Sin API'}</small><h1>${c.titulo}</h1><p class="lead">${c.lead}</p></div><div id="figs"></div><div class="oro"><h2>Quédate con esto</h2><p>${c.clave}</p></div>
    <section class="sec"><h2>La cuenta</h2>${c.formula.map(([f, t]) => `<div class="fm">${f}</div><p>${t}</p>`).join('')}</section><div id="cods"></div><div id="celda"></div>
    <section class="sec"><h2>Palabras clave</h2><dl class="usado">${c.usado.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section class="fig"><h2>Cuidado con esto</h2><p>${c.ojo}</p></section><section class="fig" id="pq"><h2 style="margin-bottom:16px">Compruébalo</h2></section>
    <section class="sec fuentes"><h2 style="margin-bottom:12px">Fuentes de este capítulo</h2>${c.fuentes.map(cita).join('')}</section>
    <div class="nx"><a href="#${i ? CAPS[i - 1].id : 'mapa'}">← ${i ? CAPS[i - 1].nav : 'Mapa'}</a><a href="#${sig ? sig.id : 'repaso'}">${sig ? sig.nav : 'Repaso'} →</a></div></div>`;
    c.figs.forEach(f => montar($('figs'), f)); c.extra?.($('figs')); codigo($('cods'), c); if (c.celda) cuaderno.poner($('celda'), c.celda);
    c.quiz.forEach((q, k) => { const b = document.createElement('div'); if (k) b.style.marginTop = '26px'; $('pq').append(b); pregunta(b, q, ok => { if (ok) { b.dataset.ok = 1; if ($('pq').querySelectorAll('[data-ok]').length === c.quiz.length) { guardar({ [c.id]: 1 }); marcar(); } } }); });
  }

  // ---------- Repaso ----------
  const norm = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const baraja = n => { const o = Array.from({ length: n }, (_, k) => k); for (let k = n - 1; k; k--) { const j = Math.floor(Math.random() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } return o; };
  function repaso() {
    const Q = CAPS.flatMap(c => c.quiz.map(q => ({ ...q, c }))), G = CAPS.flatMap(c => c.usado.map(u => [...u, c])).sort((a, b) => a[0].localeCompare(b[0], 'es')), $ = x => main.querySelector('#' + x);
    main.innerHTML = `<div class="w"><div class="cab"><h1>Repaso</h1><p class="lead">${Q.length} preguntas, ${TARJETAS.length} tarjetas para memorizar y un glosario.</p></div><section class="fig"><div class="fila"><h2 id="qn"></h2><b id="qs" style="font-size:18px"></b></div><div id="qq" style="margin-top:18px"></div><div class="fila"><a id="qc" href="#mapa"></a><button type="button" class="btn pri" id="qsig" style="width:auto">Siguiente</button></div></section>
    <section class="fig"><div class="fila" style="margin-bottom:14px"><h2>Tarjetas</h2><span id="tn" style="color:var(--mut)"></span></div><button type="button" class="carta" id="tc" aria-live="polite"></button><div class="botones"><button type="button" class="btn" id="tno">Repetir más tarde</button><button type="button" class="btn pri" id="tsi">Me la sé</button></div></section>
    <section class="sec"><h2>Glosario</h2><label for="gb" style="display:block;margin:14px 0 6px">Buscar un término</label><input type="search" id="gb" autocomplete="off" style="max-width:420px"><dl class="gl" id="gl"></dl></section></div>`;
    let i = 0, bien = 0, hechas = 0; const orden = baraja(Q.length), marca = () => $('qs').textContent = hechas ? `${bien} de ${hechas} a la primera` : '';
    const pon = () => { const q = Q[orden[i]]; $('qn').textContent = `Pregunta ${i + 1} de ${Q.length}`; $('qc').textContent = `Ver ${q.c.nav}`; $('qc').href = '#' + q.c.id; $('qq').innerHTML = ''; pregunta($('qq'), q, (ok, primera) => { if (primera) { hechas++; if (ok) bien++; marca(); } }); $('qsig').textContent = i === Q.length - 1 ? 'Empezar de nuevo' : 'Siguiente'; };
    $('qsig').onclick = () => { if (++i >= Q.length) { i = bien = hechas = 0; marca(); } pon(); }; pon();
    let mazo = baraja(TARJETAS.length), vuelta = 0;
    const carta = () => { if (!mazo.length) { $('tc').innerHTML = 'Te las sabes todas<small>Toca para empezar otra vez</small>'; $('tn').textContent = ''; return; } const [p, r] = TARJETAS[mazo[0]]; $('tc').innerHTML = vuelta ? `<span style="font-weight:500">${r}</span><small>Toca para ver la pregunta</small>` : `${p}<small>Piensa la respuesta y toca para verla</small>`; $('tn').textContent = mazo.length === 1 ? 'Queda 1' : `Quedan ${mazo.length}`; };
    $('tc').onclick = () => { if (!mazo.length) { mazo = baraja(TARJETAS.length); vuelta = 0; } else vuelta = 1 - vuelta; carta(); }; $('tsi').onclick = () => { mazo.shift(); vuelta = 0; carta(); }; $('tno').onclick = () => { if (mazo.length) mazo.push(mazo.shift()); vuelta = 0; carta(); }; carta();
    const gl = () => { const f = norm($('gb').value), l = G.filter(g => norm(g[0] + g[1]).includes(f)); $('gl').innerHTML = l.map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd><a href="#${g[2].id}">${g[2].nav}</a></div>`).join('') || '<p>No hay ningún término con ese texto.</p>'; };
    $('gb').oninput = gl; gl();
  }

  // ---------- Chuletas, cuadernos y referencias ----------
  function chuletas() {
    main.innerHTML = `<div class="w"><div class="cab"><h1>Chuletas</h1><p class="lead">Lo que se consulta mientras se trabaja. Caben en cuatro páginas.</p><div class="botones"><button type="button" class="btn pri" id="imp">Imprimir o guardar en PDF</button></div></div><div class="chu">${CHULETAS.map(c => `<section class="fig ${c.todo ? 'todo' : ''}"><h2>${c.t}</h2><div style="margin-top:10px">${c.h}</div></section>`).join('')}</div></div>`;
    main.querySelector('#imp').onclick = () => print();
  }
  const enl = (n, t) => `<a href="${NB}${n}.ipynb" download>${t}</a><br><a href="${colab(n)}" style="font-size:14px">Abrir en Colab</a>`;
  function cuadernos() {
    main.innerHTML = `<div class="w"><div class="cab"><h1>Cuadernos y datos</h1><p class="lead">El código de la página, explicado también dentro de cada cuaderno, con sus salidas.</p><div class="botones"><a class="btn pri" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none" href="${NB}laboratorio-psicometria-ia.zip" download>Descargar todo (.zip)</a></div></div>
    <section class="fig"><h2>Cuadernos</h2><div class="scroll" style="margin-top:12px"><table class="tab"><thead><tr><th>Tema</th><th>Python</th><th>R</th><th>API</th></tr></thead><tbody>${CUADERNOS.map(([p, r, t, d, a]) => `<tr><td><b>${t}</b><br><span style="color:var(--mut)">${d}</span></td><td>${enl(p, 'Descargar')}</td><td>${enl(r, 'Descargar')}</td><td><span class="etq ${a ? 'si' : ''}">${a ? 'Sí' : 'No'}</span></td></tr>`).join('')}<tr><td><b>R y Python en el mismo cuaderno</b><br><span style="color:var(--mut)">Python prepara los vectores y R hace la psicometría.</span></td><td colspan="2">${enl('mixto-r-y-python', 'Descargar .ipynb')}<br><span style="color:var(--mut);font-size:14px">La versión .qmd para RStudio va en el .zip</span></td><td><span class="etq">No</span></td></tr></tbody></table></div><p class="nota">Los cuadernos leen los datos de la carpeta <code>datos</code> si la tienes al lado y, si no, de esta web.</p></section>
    <section class="fig"><h2>Datos</h2><p>Solo valores por ítem y matrices agregadas. No hay respuestas de participantes ni de cada juez.</p><div class="scroll" style="margin-top:12px"><table class="tab"><thead><tr><th>Archivo</th><th>Contenido</th><th>Origen</th></tr></thead><tbody>${DATOS.map(([f, t, k]) => `<tr><td><a href="datos/${f}" download>${f}</a></td><td>${t}</td><td>${{ abad: 'Abad et al. (2026)', mez: 'Mezquita et al. (2019)' }[k]}</td></tr>`).join('')}</tbody></table></div><p class="nota">Los ítems y datos de Abad et al. (2026) tienen licencia CC BY-NC 4.0: puedes usarlos citando a sus autores y sin fines comerciales. Los de Mezquita et al. (2019), CC BY 4.0. El NEO-FFI y OPERAS son tests con copyright y aquí no aparece ninguno de sus ítems.</p></section></div>`;
  }
  function referencias() {
    main.innerHTML = `<div class="w"><div class="cab"><h1>Referencias</h1><p class="lead">Los datos, los métodos y las cifras publicadas salen de estos trabajos. Los textos, las figuras y el código de la página son propios.</p></div><section class="sec fuentes" style="font-size:16.5px">${Object.keys(REF).sort((a, b) => REF[a][0].localeCompare(REF[b][0], 'es')).map(cita).join('')}</section><section class="fig"><h2>Qué se ha recalculado y qué se ha citado</h2><ul style="padding-left:20px;margin:12px 0 0">${['Recalculado aquí: cosenos, redes, comunidades, embudo, acuerdo entre jueces, fiabilidad, validez, predicciones y simulaciones.', 'Citado de los trabajos: la Tabla 1 del estudio y la exactitud de SurveyBot3000.', 'Con MPNet y emb-3-small los resultados coinciden con la Tabla 1 hasta la milésima. Con los jueces y el consenso cambian un poco, porque hay empates de certidumbre y el orden decide qué ítem entra.'].map(x => `<li style="margin-bottom:8px">${x}</li>`).join('')}</ul></section></div>`;
  }

  // ---------- Navegación ----------
  const OTRAS = { mapa: ['Mapa', mapa], repaso: ['Repaso', repaso], chuletas: ['Chuletas', chuletas], cuadernos: ['Cuadernos', cuadernos], referencias: ['Referencias', referencias] };
  const sep = '<span class="sep"></span>', en = (id, t) => `<a href="#${id}" data-id="${id}">${t}</a>`;
  nav.innerHTML = en('mapa', 'Mapa') + PARTES.map(p => sep + CAPS.filter(c => c.parte === p).map(c => en(c.id, c.nav)).join('')).join('') + sep + ['repaso', 'chuletas', 'cuadernos', 'referencias'].map(k => en(k, OTRAS[k][0])).join('');
  function marcar() { const h = leer(); nav.querySelectorAll('a').forEach(a => a.classList.toggle('ok', !!h[a.dataset.id])); }
  let primera = true;
  function ir() {
    const id = decodeURIComponent(location.hash.slice(1)); if (id === 'main') return;
    const c = cap(id), act = c || OTRAS[id] ? id : 'mapa'; limpiar(); c ? capitulo(c) : OTRAS[act][1](); marcar();
    document.title = (act === 'mapa' ? '' : (c ? c.nav : OTRAS[act][0]) + ' · ') + 'Laboratorio de psicometría con IA';
    nav.querySelectorAll('a').forEach(a => { if (a.dataset.id === act) { a.setAttribute('aria-current', 'page'); nav.scrollLeft += a.getBoundingClientRect().left - nav.getBoundingClientRect().left - nav.clientWidth / 2 + a.offsetWidth / 2; } else a.removeAttribute('aria-current'); });
    if (!primera) { scrollTo(0, 0); main.focus({ preventScroll: true }); } primera = false;
  }
  addEventListener('hashchange', ir); ir();
}
