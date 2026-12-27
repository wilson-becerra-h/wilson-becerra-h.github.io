// Portada, repaso y navegación
{
  const main = document.getElementById('main'), nav = document.getElementById('nav');
  const leer = () => { try { return JSON.parse(localStorage.getItem('lab-llm') || '{}'); } catch { return {}; } };
  const guardar = o => { try { localStorage.setItem('lab-llm', JSON.stringify(o)); } catch { } };

  const parte = c => c.parte || (c.n < 4 ? 'Entender' : c.n < 10 ? 'Usar' : 'Entrenar');

  // ---------- Portada ----------
  const HI = ['Un', 'test', 'es', 'válido', 'si', 'mide', 'lo', 'que'];
  const HP = [[['pretende', .64], ['dice', .19], ['mide', .09], ['quiere', .05]], [['medir', .88], ['evaluar', .07], ['hacer', .03], ['ser', .01]], [['.', .81], [',', .1], ['y', .05], ['con', .02]]];
  const EST = [['tokens', 'Tokens', 'Parte el texto'], ['tokens', 'Vectores', 'Da significado'], ['transformer', 'Transformer', 'Mezcla el contexto'], ['prompts', 'Probabilidades', 'Elige lo siguiente']];
  const tinta = (w, k) => { const r = azar([...w].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) + k * 99); return Array.from({ length: 7 }, () => r()); };
  const portada = {
    t: 'Un modelo de lenguaje, trabajando', auto: 'i', s: { i: 0 }, lado: false, aria: 'Recorrido de un texto dentro de un modelo de lenguaje',
    ctl: [animar('Escribir con el modelo', 'i', 12, 900), rango('i', 'Paso', 0, 12, 1, v => v < 12 ? `${EST[v % 4][1]}, palabra ${Math.floor(v / 4) + 1}` : 'Terminado')], nota: 'Vectores y probabilidades inventados. El recorrido es el de un modelo real.',
    dibujar(s, W) {
      const v = Math.min(2, Math.floor(s.i / 4)), e = s.i >= 12 ? 4 : s.i % 4, pal = [...HI, ...HP.slice(0, s.i >= 12 ? 3 : v).map(p => p[0][0])], ult = pal.slice(-5), P = HP[v];
      const col = (w, k) => `<div style="display:grid;gap:3px;flex:1">${tinta(w, k).map(x => `<i style="height:15px;border-radius:3px;background:${k ? 'var(--oro)' : 'var(--sal)'};opacity:${.15 + x * .85}"></i>`).join('')}</div>`;
      const v0 = `<div class="chips" style="gap:4px">${ult.map((w, i) => `<span class="chip" style="padding:4px 8px;font-size:14px;background:${C(i)};color:#111;border:0">${esc(w)}</span>`).join('')}</div>`;
      const v1 = `<div style="display:flex;gap:5px">${ult.map(w => col(w, 0)).join('')}</div>`;
      const v2 = `<div style="position:relative;height:123px">${[0, 1, 2, 3].map(i => `<i style="position:absolute;left:${i * 7}%;right:${(3 - i) * 7}%;top:${i * 15}px;height:78px;border-radius:9px;background:${['#22332d', '#2f473f', '#456a5d', '#8FB8A8'][i]};border:1px solid #000"></i>`).join('')}<b style="position:absolute;left:21%;right:0;top:45px;height:78px;display:grid;place-items:center;color:#111;font-size:15px;text-align:center">atención<br>+ red neuronal</b></div>`;
      const v3 = `<div class="barras" style="gap:5px">${P.map(([w, p], i) => `<div class="barra ${i ? '' : 'top'}" style="font-size:14px"><span>${esc(w)}</span><span>${pct(p)}</span><i style="height:7px"><b style="width:${p * 100}%"></b></i></div>`).join('')}</div>`;
      return {
        h: `<p style="font-size:clamp(24px,4.2vw,42px);line-height:1.25;font-weight:700;max-width:none;min-height:${W > 720 ? 1.25 : 3.75}em;margin:6px 0 22px">${pal.map((w, i) => `<span style="${i >= HI.length ? 'color:var(--oro)' : ''}">${w === '.' ? '' : i ? ' ' : ''}${w}</span>`).join('')}<span style="color:var(--sal)">${s.i < 12 ? ' ▍' : ''}</span></p><div class="flujo" style="grid-template-columns:repeat(${W > 720 ? 4 : W > 330 ? 2 : 1},minmax(0,1fr));gap:12px">${EST.map((x, i) => `<div class="paso ${e === i ? 'on' : ''}" style="padding:16px"><b>${x[1]}</b><span style="color:var(--mut)">${x[2]}</span><div style="margin-top:14px;min-height:124px">${[v0, v1, v2, v3][i]}</div></div>`).join('')}</div>`,
        say: s.i >= 12 ? 'Tres palabras, tres vueltas completas. Un texto de mil tokens son mil vueltas.' : ['El texto se parte en trozos con un número cada uno.', 'Cada trozo se cambia por su vector.', 'Los bloques mezclan la información de todas las palabras.', `Cada token posible recibe una probabilidad. Aquí gana <b>«${P[0][0]}»</b>, se añade y se repite.`][e]
      };
    }
  };
  const C = i => ['#8FB8A8', '#E3B95F', '#9db4ef', '#ef9db0', '#E8E2D4'][i % 5];
  const OBJ = [
    ['Entender cómo aprende una red', 'red', 'Construir y entrenar una', 'Capas, neuronas y activación, con datos que se separan ante ti.'], ['Ver un Transformer por dentro', 'minigpt', 'Mini-GPT', 'Un modelo real y pequeño. Puedes apagar sus cabezas de atención.'],
    ['Poner etiquetas a textos', 'clasificar', 'Embeddings y regresión logística', 'Si tienes muy pocas etiquetas, SetFit.'], ['Descubrir temas', 'temas', 'BERTopic', 'Lee siempre los textos de cada grupo.'], ['Preguntar a mis documentos', 'rag', 'RAG con reranker', 'Empieza por medir si la búsqueda encuentra lo correcto.'],
    ['Redactar o extraer datos', 'prompts', 'Un buen prompt', 'Con un ejemplo y el formato fijado.'], ['Automatizar varios pasos', 'agentes', 'Cadena o agente', 'Si conoces el orden de los pasos, basta una cadena.'], ['Buscar o describir imágenes', 'multimodal', 'CLIP o un modelo multimodal', 'CLIP busca. Para describir, hace falta uno que escriba.'],
    ['Que hable a mi manera', 'llm', 'QLoRA', 'Antes agota lo que puedas conseguir con prompts.'], ['Mejorar la búsqueda en mi campo', 'contraste', 'Ajustar embeddings', 'Con parejas de pregunta y respuesta de tu dominio.']
  ];
  const TERM = [['Tokens', [35, 368, 146, 14, 1, 47, 12, 14, 64, 8, 96, 38], 'tokens'], ['Embeddings', [46, 85, 24, 65, 60, 0, 0, 44, 94, 127, 32, 0], 'tokens'], ['Prompts', [8, 13, 18, 18, 11, 148, 126, 10, 21, 0, 1, 28], 'prompts'], ['Clústeres y temas', [4, 1, 0, 3, 345, 0, 0, 2, 5, 1, 0, 1], 'temas'], ['Búsqueda y RAG', [8, 13, 3, 2, 15, 0, 15, 249, 5, 5, 0, 0], 'rag'], ['Ajuste fino', [22, 0, 1, 20, 6, 2, 2, 7, 3, 33, 58, 70], 'llm'], ['Similitud', [9, 12, 0, 13, 18, 2, 4, 11, 33, 98, 14, 3], 'contraste'], ['Clasificación', [14, 7, 3, 59, 3, 6, 0, 3, 7, 11, 93, 4], 'clasificar'], ['Atención', [31, 1, 119, 1, 2, 0, 0, 0, 1, 0, 3, 4], 'transformer'], ['LoRA y cuantización', [1, 0, 0, 0, 0, 2, 10, 1, 0, 0, 0, 83], 'llm']];
  function mapa() {
    main.innerHTML = `<div class="w"><div class="cab"><h1>Entiende los modelos de lenguaje tocándolos</h1><p class="lead">Entrena una red neuronal, abre un GPT capa a capa y ejecuta el código sin instalar nada. Quince capítulos con esquemas que se mueven, que siguen el recorrido de <cite>Hands-On Large Language Models</cite>, de Jay Alammar y Maarten Grootendorst, y bajan hasta la neurona.</p></div><div id="hero"></div>
    <section class="fig"><h2>¿Qué quieres hacer?</h2><p>Elige una tarea y ve directo a la técnica por la que conviene empezar.</p><div class="usado">${OBJ.map(o => `<div><dt style="color:var(--mut);font-weight:500;font-size:16px">${o[0]}</dt><dd><a href="#${o[1]}" style="font-size:19px;font-weight:700">${o[2]}</a><br>${o[3]}</dd></div>`).join('')}</div></section>
    <section class="fig"><h2>Tokens y embeddings aparecen en casi todo el libro</h2><p>Veces que se nombra cada idea en cada capítulo. Si vas con poco tiempo, empieza por el <a href="#tokens">capítulo 2</a>, el <a href="#prompts">6</a> y el <a href="#rag">8</a>.</p><div class="scroll" style="margin-top:16px" tabindex="0" role="region" aria-label="Tabla de menciones por capítulo"><table class="calor"><thead><tr><th class="name">Capítulo</th>${CAPS.filter(c => c.n).map(c => `<th><a href="#${c.id}" title="${esc(c.titulo)}">${c.n}</a></th>`).join('')}<th>Total</th></tr></thead><tbody>${TERM.map(([t, a, id]) => `<tr><th class="name" scope="row"><a href="#${id}">${t}</a></th>${a.map(v => { const k = v ? .1 + .9 * Math.sqrt(v / 368) : 0; return `<td style="background:${v ? `rgb(227 185 95/${k.toFixed(2)})` : '#17171A'};color:${k > .66 ? '#14120b' : 'var(--ink)'}">${v || ''}</td>`; }).join('')}<td style="font-weight:700">${suma(a)}</td></tr>`).join('')}</tbody></table></div><p class="nota">Recuento propio de las palabras inglesas y sus variantes en el texto de los 12 capítulos, incluidos el código y los pies de figura. Mide presencia en el libro, no uso en la industria.</p></section>
    ${['Redes neuronales', 'Entender', 'Usar', 'Entrenar'].map(p => `<section class="sec"><h2>${p}</h2><div class="usado">${CAPS.filter(c => parte(c) === p).map(c => `<div><dt><a href="#${c.id}">${c.n ? c.n + '. ' : ''}${c.titulo}</a></dt><dd>${c.usado.slice(0, 3).map(u => u[0]).join(' · ')}</dd></div>`).join('')}</div></section>`).join('')}</div>`;
    montar(main.querySelector('#hero'), portada);
  }

  // ---------- Capítulo ----------
  function pregunta(caja, q, alOk) {
    const d = document.createElement('div');
    d.innerHTML = `<h3>${q.p}</h3><div class="quiz">${q.o.map(o => `<button type="button">${o}</button>`).join('')}</div><p class="why" aria-live="polite"></p>`;
    const bs = [...d.querySelectorAll('button')];
    bs.forEach((b, i) => b.onclick = () => { const ok = i === q.ok; bs.forEach(x => x.classList.remove('bad')); b.classList.add(ok ? 'good' : 'bad'); d.querySelector('.why').textContent = (ok ? 'Correcto. ' : 'No es esa. ') + (ok ? q.w : 'Prueba otra vez.'); alOk(ok, !d.dataset.visto); d.dataset.visto = 1; if (ok) bs.forEach(x => x.disabled = x !== b); });
    caja.append(d);
  }
  function capitulo(c) {
    const i = CAPS.indexOf(c), sig = CAPS[i + 1];
    main.innerHTML = `<div class="w"><div class="cab"><small>${c.rot || `Capítulo ${c.n} del libro`}</small><h1>${c.titulo}</h1><p class="lead">${c.lead}</p></div><div id="figs"></div><div class="oro"><h2>Quédate con esto</h2><p>${c.clave}</p></div>
    <section class="sec"><h2>Lo que más se usa</h2><dl class="usado">${c.usado.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section class="sec"><h2>Más a fondo</h2><div class="fondo">${FONDO[c.id].map(([t, h]) => `<div><h3>${t}</h3>${h}</div>`).join('')}</div></section>
    <div id="celda"></div>
    <div class="dos ${c.probar ? '' : 'solo'}">${c.probar ? `<section class="fig"><h2>Pruébalo</h2><ol style="padding-left:20px;margin:12px 0 0">${c.probar.map(x => `<li style="margin-bottom:8px">${x}</li>`).join('')}</ol></section>` : ''}<section class="fig"><h2>Cuidado con esto</h2><p>${c.ojo}</p></section></div>
    ${c.codigo ? `<section class="sec"><div class="fila"><h2>Con las librerías de verdad</h2><button type="button" class="btn" id="copia">Copiar</button></div><pre tabindex="0" aria-label="Código Python" id="lib"><code>${c.codigo}</code></pre><p class="nota">Para tu equipo o Colab: estas librerías descargan modelos y no caben en la página.</p></section>` : ''}
    <section class="fig" id="pq"><h2 style="margin-bottom:16px">Compruébalo</h2></section>
    <div class="nx"><a href="#${i ? CAPS[i - 1].id : 'mapa'}">← ${i ? CAPS[i - 1].nav : 'Mapa'}</a><a href="#${sig ? sig.id : 'repaso'}">${sig ? sig.nav : 'Repaso'} →</a></div></div>`;
    c.figs.forEach(f => montar(main.querySelector('#figs'), f));
    cuaderno.poner(main.querySelector('#celda'), c.id);
    const fu = main.querySelector('#fuente'); if (fu) fu.ontoggle = async () => { const x = fu.querySelector('code'); if (!fu.open || x.dataset.ya) return; try { const r = await fetch('app/entrenar_minigpt.py'); if (!r.ok) throw 0; x.textContent = await r.text(); x.dataset.ya = 1; } catch { x.textContent = 'No se ha podido cargar el archivo.'; } };
    const b = main.querySelector('#copia'); if (b) b.onclick = async () => { try { await navigator.clipboard.writeText(main.querySelector('#lib').textContent); b.textContent = 'Copiado'; } catch { b.textContent = 'Selecciona y copia el texto'; } setTimeout(() => b.textContent = 'Copiar', 1800); };
    pregunta(main.querySelector('#pq'), c.quiz[0], ok => { if (ok) { guardar({ ...leer(), [c.id]: 1 }); marcar(); } });
  }

  // ---------- Repaso ----------
  function repaso() {
    const Q = CAPS.flatMap(c => c.quiz.map(q => ({ ...q, c }))), G = CAPS.flatMap(c => c.usado.map(u => [...u, c])).sort((a, b) => a[0].localeCompare(b[0], 'es'));
    main.innerHTML = `<div class="w"><div class="cab"><h1>Repaso</h1><p class="lead">${Q.length} preguntas, dos por capítulo, y un glosario con lo que más se usa.</p></div><section class="fig"><div class="fila"><h2 id="qn"></h2><b id="qs" style="font-size:18px"></b></div><div id="qq" style="margin-top:18px"></div><div class="fila"><a id="qc" href="#mapa"></a><button type="button" class="btn pri" id="qsig" style="width:auto">Siguiente</button></div></section>
    <section class="sec"><h2>Glosario</h2><label for="gb" style="display:block;margin:14px 0 6px">Buscar un término</label><input type="search" id="gb" autocomplete="off" style="max-width:420px"><dl class="gl" id="gl"></dl></section></div>`;
    let i = 0, bien = 0, hechas = 0; const $ = x => main.querySelector('#' + x);
    const orden = Q.map((_, k) => k); for (let k = orden.length - 1; k; k--) { const j = Math.floor(Math.random() * (k + 1)); [orden[k], orden[j]] = [orden[j], orden[k]]; }
    const marca = () => $('qs').textContent = hechas ? `${bien} de ${hechas} a la primera` : '';
    const pon = () => { const q = Q[orden[i]]; $('qn').textContent = `Pregunta ${i + 1} de ${Q.length}`; $('qc').textContent = `Ver ${q.c.nav}`; $('qc').href = '#' + q.c.id; $('qq').innerHTML = ''; pregunta($('qq'), q, (ok, primera) => { if (primera) { hechas++; if (ok) bien++; marca(); } }); $('qsig').textContent = i === Q.length - 1 ? 'Empezar de nuevo' : 'Siguiente'; };
    $('qsig').onclick = () => { if (++i >= Q.length) { i = bien = hechas = 0; marca(); } pon(); }; pon();
    const norm = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const gl = () => { const f = norm($('gb').value), l = G.filter(g => norm(g[0] + g[1]).includes(f)); $('gl').innerHTML = l.map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd><a href="#${g[2].id}">${g[2].nav}</a></div>`).join('') || '<p>No hay ningún término con ese texto.</p>'; };
    $('gb').oninput = gl; gl();
  }

  // ---------- Navegación ----------
  const sep = '<span class="sep"></span>';
  nav.innerHTML = `<a href="#mapa" data-id="mapa">Mapa</a>${sep}` + CAPS.map((c, i) => `<a href="#${c.id}" data-id="${c.id}">${c.nav}</a>${i === CAPS.length - 1 || parte(CAPS[i + 1]) !== parte(c) ? sep : ''}`).join('') + '<a href="#repaso" data-id="repaso">Repaso</a>';
  function marcar() { const h = leer(); nav.querySelectorAll('a').forEach(a => { const ok = !!h[a.dataset.id]; a.classList.toggle('ok', ok); }); }
  let primera = true;
  function ir() {
    const id = decodeURIComponent(location.hash.slice(1)); if (id === 'main') return;
    const c = CAPS.find(c => c.id === id), act = c ? id : id === 'repaso' ? id : 'mapa';
    limpiar(); c ? capitulo(c) : act === 'repaso' ? repaso() : mapa(); marcar();
    document.title = (c ? c.nav + ' · ' : act === 'repaso' ? 'Repaso · ' : '') + 'Laboratorio de modelos de lenguaje';
    nav.querySelectorAll('a').forEach(a => { if (a.dataset.id === act) { a.setAttribute('aria-current', 'page'); nav.scrollLeft += a.getBoundingClientRect().left - nav.getBoundingClientRect().left - nav.clientWidth / 2 + a.offsetWidth / 2; } else a.removeAttribute('aria-current'); });
    if (!primera) { scrollTo(0, 0); main.focus({ preventScroll: true }); } primera = false;
  }
  addEventListener('hashchange', ir); ir();
}
