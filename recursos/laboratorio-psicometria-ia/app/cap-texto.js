// Parte 1. Del texto a la estructura: generar, comparar significados, quitar repetidos y ver grupos
{
  // Posición del toque en las coordenadas del dibujo; null si se ha usado el teclado
  const enSvg = (e, plot) => { if (e.type === 'keydown' || !e.clientX) return null; const r = plot.querySelector('svg').getBoundingClientRect(), k = plot.querySelector('svg').viewBox.baseVal.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const sorteo = (l, n, semilla) => { const r = azar(semilla), a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

  // ---------- 1. Generar ----------
  const FAC = [['Orden', 'Responsabilidad', 'preferencia por organizar espacios, tareas y objetos'], ['Gregarismo', 'Extraversión', 'gusto por estar en compañía y participar en grupos'], ['Ansiedad', 'Neuroticismo', 'tendencia a preocuparse y a anticipar problemas'], ['Fantasía', 'Apertura', 'facilidad para imaginar y soñar despierto'], ['Modestia', 'Cordialidad', 'tendencia a no destacar los propios logros']];
  const PIEZAS = [
    ['rol', 'Rol', () => 'Eres un experto en psicometría y redacción de ítems.', 'Sin rol, el modelo escribe como en cualquier conversación. El rol fija el registro técnico.'],
    ['fac', 'Definición de la faceta', s => `Faceta: ${FAC[s.f][0]} (${FAC[s.f][1]}): ${FAC[s.f][2]}.`, 'Sin definición, el modelo usa la suya, que puede no ser la de tu teoría. En el artículo, una definición de Franqueza que hablaba de «estilo directo» produjo ítems que captaban también brusquedad.'],
    ['pol', 'Polaridad', s => `Tipo de ítem: ${s.pol === 'd' ? 'directo, estar de acuerdo indica MÁS nivel de la faceta' : 'inverso, estar de acuerdo indica MENOS nivel de la faceta'}.`, 'Sin polaridad casi todos saldrán directos, y no podrás controlar a quien contesta que sí a todo.'],
    ['neu', 'Neutralidad', () => 'Deseabilidad neutra: estar de acuerdo no debe dejar ni muy bien ni muy mal.', 'Sin esta regla, los ítems describen a una persona ejemplar o a un desastre, y la respuesta mide las ganas de quedar bien.'],
    ['red', 'Reglas de redacción', () => 'Una sola oración en primera persona, de 8 a 16 palabras, con una sola idea.\nSin «siempre», «nunca», dobles negaciones ni etiquetas clínicas.', 'Sin reglas aparecen frases largas, con dos ideas o con absolutos.'],
    ['for', 'Formato de salida', () => 'Devuelve exactamente 10 líneas, un ítem por línea, sin numerar.', 'Sin formato, tendrás que limpiar a mano saludos, números y comentarios.']
  ];
  const prompt = {
    t: 'Construye el prompt por piezas', p: 'Quita y pon piezas para ver qué aporta cada una. El texto se puede copiar y pegar en cualquier chat o usar en el cuaderno con API.',
    s: { f: 0, pol: 'd', on: PIEZAS.map(x => x[0]).join(' '), u: 'neu' }, ctl: [lista('f', 'Faceta', FAC.map((x, i) => [i, `${x[0]} (${x[1]})`])), opciones('pol', 'Polaridad', [['d', 'Directo'], ['i', 'Inverso']]), boton('Copiar el prompt', s => { navigator.clipboard?.writeText(texto(s)).catch(() => {}); return { cop: (s.cop || 0) + 1 }; })],
    nota: 'Prompt breve y propio, con los criterios que describe el artículo. Los prompts completos están en sus Anexos 1 a 3 (OSF).',
    tocar(k, v, s) { const l = new Set(s.on.split(' ')); l.has(v) ? l.delete(v) : l.add(v); return { on: [...l].join(' '), u: v }; },
    dibujar(s) {
      const l = s.on.split(' '), q = PIEZAS.find(x => x[0] === s.u), hay = l.includes(s.u);
      return { h: `<div class="chips">${PIEZAS.map(x => `<button type="button" class="chip" data-set="p=${x[0]}" aria-pressed="${l.includes(x[0])}">${x[1]}</button>`).join('')}</div><pre class="pre" style="font-size:14.5px">${PIEZAS.filter(x => l.includes(x[0])).map(x => x[0] === s.u ? `<b style="color:var(--oro)">${esc(x[2](s))}</b>` : esc(x[2](s))).join('\n\n') || 'Escribe ítems.'}</pre>`, say: (hay ? `<b>${q[1]}</b>, incluida. ` : `<b>${q[1]}</b>, quitada. `) + q[3] };
    }
  };
  const texto = s => PIEZAS.filter(x => s.on.split(' ').includes(x[0])).map(x => x[2](s)).join('\n\n') || 'Escribe ítems.';
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const FN = BANCO.f.map(cap), ACENTO = { 'Busqueda de emociones': 'Búsqueda de emociones', 'Deliberacion': 'Deliberación', 'Depresion': 'Depresión', 'Estetica': 'Estética', 'Fantasia': 'Fantasía', 'Sensibilidad a los demas': 'Sensibilidad a los demás' };
  FN.forEach((x, i) => { if (ACENTO[x]) FN[i] = ACENTO[x]; });
  window.FACETAS = FN;
  { const m = Object.fromEntries(Object.entries(ACENTO).map(([a, b]) => [a.toLowerCase(), b.toLowerCase()])); D.I.f = D.I.f.map(x => m[x] || ({ sensibilidad: 'sensibilidad a los demás', 'evaluacion social': 'evaluación social', 'busqueda emociones': 'búsqueda de emociones', deber: 'sentido del deber', disciplina: 'autodisciplina', logro: 'necesidad de logro', positividad: 'emociones positivas', calidez: 'cordialidad (calidez)' }[x] || x)); }
  const facs = FN.map((x, i) => [i, `${x} (${RASGO[BANCO.fr[i]]})`]).sort((a, b) => BANCO.fr[a[0]] - BANCO.fr[b[0]] || a[1].localeCompare(b[1], 'es'));
  const estado = x => x[6] & 4 ? 'Está en la versión de 180' : !(x[6] & 1) ? 'Eliminado: redundante (UVA)' : x[4] < 3 || x[4] > 5 ? `Eliminado: deseabilidad ${x[4] < 3 ? 'baja' : 'alta'}` : x[5] < .9 ? 'Eliminado: mal agrupado' : x[6] & 2 ? 'Superó todos los filtros' : 'Rechazado al seleccionar';
  const explorador = {
    t: 'Mira lo que escribieron los modelos', p: 'Los 3.030 ítems sin repetir que generaron GPT-OSS-20b y GPT-OSS-120b, con el destino que tuvo cada uno.', s: { f: 24, pol: 0, m: 1 },
    ctl: [lista('f', 'Faceta', facs), opciones('pol', 'Polaridad', [[0, 'Directos'], [1, 'Inversos']]), boton('Sacar otros seis', s => ({ m: s.m + 1 }), 1)], nota: 'Ítems reales de Abad et al. (2026). La deseabilidad de 1 a 7 la puso GPT-OSS-120b.',
    dibujar(s) {
      const l = BANCO.x.filter(x => x[1] === s.f && x[2] === s.pol), ok = l.filter(x => x[6] & 2).length;
      return { h: `<ul class="lst">${sorteo(l, 6, s.m * 31 + s.f).map(x => `<li>${esc(x[0])}<small>Deseabilidad ${x[4]} de 7 · <span style="color:${x[6] & 6 ? 'var(--sal)' : 'var(--mut)'}">${estado(x)}</span></small></li>`).join('')}</ul>`, say: `De ${l.length} ítems ${s.pol ? 'inversos' : 'directos'} de <b>${FN[s.f]}</b>, ${ok === 1 ? 'solo 1 superó' : ok ? ok + ' superaron' : 'ninguno superó'} todos los filtros. Se necesitaban 3.` };
    }
  };
  const NEU = [
    ['Atenuar', 'Cambia una afirmación tajante por otra con matiz.', 'Soy muy desordenado.', 'A veces dejo las cosas donde las he usado.', 'Con demasiados matices casi todo el mundo está de acuerdo y el ítem deja de distinguir.'],
    ['Dar un contexto', 'Sitúa la conducta donde tenga sentido hacerla.', 'Discuto con la gente.', 'Si no comparto una idea en una reunión, lo digo.', 'El contexto puede meter otro rasgo. Aquí entra la asertividad.'],
    ['Describir una preferencia', 'Sustituye el juicio sobre la persona por algo que prefiere.', 'Soy antisocial.', 'Prefiero los planes tranquilos a los multitudinarios.', 'Una preferencia no siempre equivale a la conducta.'],
    ['Formular en negativo suave', 'Niega el extremo contrario.', 'Soy una persona maravillosa con los demás.', 'No me cuesta ceder el turno a otra persona.', 'Las negaciones cambian la polaridad sin querer. En el estudio, 7 de los 19 ítems con la polaridad equivocada usaban formulaciones negativas o indirectas.']
  ];
  const neutral = {
    t: 'Cuatro formas de quitar carga a un ítem', p: 'La idea se llama neutralización evaluativa. Cada recurso tiene un precio.', lado: false, s: { n: 0 }, nota: 'Ejemplos propios, escritos para esta página.',
    dibujar: s => { const x = NEU[s.n]; return { h: `<div class="flujo">${NEU.map((y, i) => `<button type="button" class="paso" data-set="n=${i}" aria-pressed="${i === s.n}"><b>${y[0]}</b>${y[1]}</button>`).join('')}</div><div class="dos" style="margin-top:16px;gap:14px"><div class="paso"><span style="color:var(--mut)">Antes</span><p style="font-size:20px;margin:6px 0 0">${x[2]}</p></div><div class="paso on"><span style="color:var(--mut)">Después</span><p style="font-size:20px;margin:6px 0 0">${x[3]}</p></div></div>`, say: `<b>El precio.</b> ${x[4]}` }; }
  };
  CAPS.push({
    id: 'generar', nav: 'Generar', parte: 'Del texto a la estructura', api: 1, titulo: 'Pedir ítems a un modelo sin perder el control',
    lead: 'Un modelo escribe tres mil ítems en una tarde. Lo difícil es pedirle los que sirven y saber por qué se descartan los demás.', figs: [prompt, explorador, neutral],
    formula: [['60 ítems × 30 facetas × 2 polaridades = 3.600', 'Los que se pidieron. Los modelos devolvieron 3.064, porque no siempre respetan la cantidad. Cuenta con esa pérdida.']],
    clave: 'El prompt es tu especificación del test. Si la definición de la faceta es ambigua, los ítems también lo serán.',
    usado: [['Prompt', 'Instrucción que se da al modelo. En ítems lleva rol, definición, polaridad, reglas y formato.'], ['Temperatura', 'Cuánto se arriesga el modelo al elegir palabras. En el artículo, 0,6 para generar y 0,2 para revisar.'], ['Top-p', 'Solo se sortea entre las palabras más probables que suman esa probabilidad. El artículo usó 0,8.'], ['Neutralización evaluativa', 'Redactar para que estar de acuerdo no deje ni bien ni mal.'], ['Polaridad', 'Directo si el acuerdo indica más rasgo; inverso si indica menos.']],
    ojo: 'Los modelos conocen los cuestionarios públicos y pueden devolver ítems casi iguales a los existentes. Los propios autores avisan de que eso puede hacer los resultados optimistas. Busca siempre parecidos antes de usar un ítem.',
    quiz: [{ p: 'Pides 60 ítems de cada tipo y el modelo te da entre 48 y 60. ¿Qué haces?', o: ['Nada, el modelo sabrá por qué', 'Contar por faceta y polaridad y volver a pedir donde falten', 'Subir la temperatura a 2'], ok: 1, w: 'La cantidad se comprueba siempre con código. Las facetas cortas se notan al final, cuando ya no quedan ítems que elegir.' }, { p: '¿Qué pasa si subes mucho la temperatura?', o: ['Más variedad y más errores', 'El modelo aprende más deprisa', 'Los ítems salen más cortos'], ok: 0, w: 'La temperatura reparte más probabilidad entre palabras poco esperables: hay más variedad y también más frases que incumplen las reglas.' }],
    fuentes: ['abad']
  });

  // ---------- 2. Significado ----------
  const LET = 'ABCDE', PAR = { '0-1': 'Dicen lo mismo con otras palabras, y la gente responde parecido.', '0-2': 'Dicen <b>lo contrario</b> y el modelo los ve casi iguales. Las personas, no.', '1-2': 'También son contrarios. El modelo ve el mismo tema.', '3-4': 'Extravertido y tímido: contrarios para las personas, parecidos para el modelo.' };
  const cinco = {
    t: 'Cinco ítems y una trampa', p: 'Toca una casilla para comparar dos frases. Cada número es el coseno entre sus vectores, y abajo está la correlación entre las respuestas reales.', s: { p: '0-2' }, tocar: (k, v) => ({ p: v }),
    ctl: [boton('Ver dos que dicen lo mismo', () => ({ p: '0-1' })), boton('Ver dos contrarios', () => ({ p: '0-2' }), 1)], nota: 'Ítems del BFPTSQ (Mezquita et al., 2019). Cosenos con vectores MiniLM multilingüe de 384 coordenadas. Correlaciones de 688 personas, sin recodificar.',
    dibujar(s, W) {
      const [a, b] = s.p.split('-').map(Number), c = Math.min(76, (W - 34) / 5), h = c * .78; let o = '';
      for (let i = 0; i < 5; i++) { o += `<text x="10" y="${30 + h * (i + .62)}" style="font-weight:700">${LET[i]}</text><text x="${34 + c * (i + .5)}" y="18" text-anchor="middle" style="font-weight:700">${LET[i]}</text>`; for (let j = 0; j < 5; j++) { const v = D.SU.c[i][j], k = Math.min(i, j) + '-' + Math.max(i, j), on = k === s.p; o += `<g ${i === j ? '' : `data-set="p=${k}" aria-label="${LET[i]} y ${LET[j]}, ${num(v, 2)}"`}><rect x="${34 + c * j + 1}" y="${28 + h * i + 1}" width="${c - 2}" height="${h - 2}" rx="7" fill="${i === j ? '#17171A' : `rgb(143 184 168/${tope((v - .4) / .5, .08)})`}" ${on ? 'stroke="var(--oro)" stroke-width="3"' : ''}/><text x="${34 + c * (j + .5)}" y="${28 + h * (i + .5) + 5}" text-anchor="middle" style="fill:${i !== j && v > .68 ? '#0F0F11' : 'var(--ink)'};font-weight:600">${num(v, 2)}</text></g>`; } }
      return { h: svg(W, 34 + h * 5, o) + `<ul class="lst" style="margin-top:14px">${D.SU.t.map((t, i) => `<li ${i === a || i === b ? 'style="border-color:var(--oro)"' : ''}><b>${LET[i]}.</b> ${esc(t)}</li>`).join('')}</ul>`, say: `${LET[a]} y ${LET[b]}: coseno <b>${num(D.SU.c[a][b], 2)}</b>, respuestas <b>${num(D.SU.h[a][b], 2)}</b>. ${PAR[s.p] || 'Hablan de cosas distintas. Compara los dos números.'}` };
    }
  };
  const orden180 = D.I.t.map((_, i) => i).sort((a, b) => D.I.r[a] - D.I.r[b]);
  const vecinos = {
    t: 'Los vecinos de un ítem', p: 'Elige un ítem de los 180 y mira cuáles tiene más cerca. En dorado, los que miden otro rasgo.', s: { r: 3, i: D.I.r.indexOf(3) }, ctl: [opciones('r', 'Rasgo', RASGO.map((x, i) => [i, x])), boton('Otro ítem del rasgo', s => { const l = orden180.filter(i => D.I.r[i] === s.r); return { i: l[(l.indexOf(s.i) + 1) % l.length] }; }, 1)], nota: 'Vectores text-embedding-3-small (1.536 coordenadas) de los 180 ítems. Cosenos calculados en esta página.',
    dibujar(s) {
      const i = D.I.r[s.i] === s.r ? s.i : D.I.r.indexOf(s.r), S = MAT.S(), l = D.I.t.map((_, j) => j).filter(j => j !== i).sort((a, b) => S(i, b) - S(i, a)).slice(0, 6), fuera = l.filter(j => D.I.r[j] !== D.I.r[i]).length;
      return { h: `<p style="font-size:20px;font-weight:600;margin:0 0 4px">«${esc(D.I.t[i])}»</p><p style="color:var(--mut);margin:0 0 16px">${RASGO[D.I.r[i]]}, ${D.I.f[i]}, ${D.I.s[i] > 0 ? 'directo' : 'inverso'}</p><div class="barras">${l.map(j => barra(`${esc(D.I.t[j])} <small style="color:var(--mut)">${RASGO[D.I.r[j]]}, ${D.I.s[j] > 0 ? 'directo' : 'inverso'}</small>`, S(i, j), 1, num(S(i, j), 2), D.I.r[j] === D.I.r[i] ? '' : 'top')).join('')}</div>`, say: fuera ? `<b>${fuera} de sus 6 vecinos</b> ${fuera === 1 ? 'mide' : 'miden'} otro rasgo. Hablar de algo parecido no es medir lo mismo.` : 'Sus seis vecinos son del mismo rasgo. Mira si alguno puntúa al revés.' };
    }
  };
  const mapa = {
    t: 'El mapa de los 3.030 ítems', p: 'Cada punto es un ítem. Los que significan cosas parecidas quedan cerca. Elige un rasgo y toca un punto para leerlo.', lado: false, s: { r: 0, i: 0 }, ctl: [opciones('r', 'Rasgo destacado', RASGO.map((x, i) => [i, x]))],
    nota: 'Proyección t-SNE en dos dimensiones de 1.536 coordenadas. Sirve para ver vecindarios. Las distancias entre grupos lejanos y el tamaño de las manchas no se interpretan.',
    tocar(k, v, s, e, plot) { const p = enSvg(e, plot); if (!p) return { i: Math.floor(Math.random() * BANCO.x.length) }; const W = plot.querySelector('svg').viewBox.baseVal.width, H = Math.min(560, W * .72); let m = 1e9, q = 0; BANCO.x.forEach((x, i) => { const d = (8 + x[7] / 999 * (W - 16) - p[0]) ** 2 + (8 + x[8] / 999 * (H - 16) - p[1]) ** 2 + (BANCO.fr[x[1]] === s.r ? 0 : 60); if (d < m) { m = d; q = i; } }); return { i: q }; },
    dibujar(s, W) {
      const H = Math.min(560, W * .72), a = ['', ''], P = x => [8 + x[7] / 999 * (W - 16), 8 + x[8] / 999 * (H - 16)], r = W < 500 ? 1.6 : 2.6;
      for (const x of BANCO.x) { const on = BANCO.fr[x[1]] === s.r, [u, v] = P(x); a[+on] += `M${(u - r).toFixed(1)} ${v.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
      const x = BANCO.x[s.i], [u, v] = P(x), c = 'cursor:pointer';
      return { h: svg(W, H, `<path d="${a[0]}" fill="#6b6b76" opacity=".55"/><path d="${a[1]}" fill="var(--oro)" opacity=".85"/><circle cx="${u}" cy="${v}" r="8" fill="none" stroke="var(--ink)" stroke-width="2.5"/><rect width="${W}" height="${H}" fill="transparent" data-set="xy=1" style="${c}" aria-label="Mapa. Pulsa Intro para leer un ítem al azar"/>`), say: `«${esc(x[0])}» <b>${FN[x[1]]}</b>, ${RASGO[BANCO.fr[x[1]]]}, ${x[2] ? 'inverso' : 'directo'}.` };
    }
  };
  CAPS.push({
    id: 'semantica', nav: 'Significado', parte: 'Del texto a la estructura', titulo: 'Medir cuánto se parecen dos frases', lead: 'Un modelo convierte cada ítem en una lista de números. Con esa lista se calcula cuánto se parecen dos frases antes de preguntar a nadie.', figs: [cinco, vecinos, mapa], celda: 'semantica',
    formula: [['cos(a, b) = a · b / (|a| |b|)', 'El producto de los dos vectores dividido entre sus longitudes. Vale 1 si apuntan al mismo sitio y 0 si no comparten dirección.']],
    clave: 'La semejanza dice que dos ítems hablan de lo mismo. No dice que midan lo mismo ni que puntúen en la misma dirección.',
    usado: [['Embedding', 'Lista de números que representa el significado de un texto. Una coordenada suelta no se interpreta.'], ['Coseno', 'Medida del ángulo entre dos vectores. Es la semejanza más usada con texto.'], ['Modelo de embeddings', 'El que produce los vectores. No se mezclan vectores de modelos distintos.'], ['t-SNE', 'Dibuja en un plano datos con muchas dimensiones. Conserva los vecinos, no las distancias grandes.']],
    ojo: 'Un coseno de .76 no es una correlación de .76 entre respuestas. Aquí sale entre estar calmado y estar tenso, y en las personas esa relación es de −.33.',
    quiz: [{ p: 'Dos ítems tienen un coseno de .90. ¿Qué puedes afirmar?', o: ['Que las personas responderán igual a los dos', 'Que el modelo los ve muy parecidos en significado', 'Que miden el mismo constructo'], ok: 1, w: 'Es una propiedad de los textos según un modelo. Lo que hagan las personas hay que comprobarlo con respuestas.' }, { p: '¿Cuántas filas tiene la matriz de vectores de 50 ítems contestados por 688 personas?', o: ['688', '50', '1.536'], ok: 1, w: 'Cada fila es un ítem. Las personas no intervienen en los vectores.' }],
    fuentes: ['mez', 'abad', 'sem', 'bert']
  });

  // ---------- 3. Redundancia ----------
  const red = {
    t: 'Una red de ítems y sus repetidos', p: 'Las líneas grises unen ítems relacionados. En dorado, las parejas que superan el umbral: probablemente dicen lo mismo.', s: { u: .2, n: 13 }, ctl: [rango('u', 'Umbral de solapamiento (wTO)', .1, .32, .01, v => num(v, 2)), boton('Umbral con vectores, 0,20', () => ({ u: .2 })), boton('Umbral con respuestas, 0,25', () => ({ u: .25 }))], nota: 'Los 50 ítems del BFPTSQ (Mezquita et al., 2019). Red EBICglasso y wTO recalculados con MiniLM. Umbrales que cita Abad et al. (2026).',
    tocar(k, v, s, e, plot) { const p = enSvg(e, plot); if (!p) return { n: (s.n + 1) % 50 }; const W = plot.querySelector('svg').viewBox.baseVal.width, H = Math.min(470, W * .8); let m = 1e9, q = 0; D.BF.pos.forEach((x, i) => { const d = (16 + x[0] * (W - 32) - p[0]) ** 2 + (16 + x[1] * (H - 32) - p[1]) ** 2; if (d < m) { m = d; q = i; } }); return { n: q }; },
    dibujar(s, W) {
      const H = Math.min(470, W * .8), N = MAT.net(), T = MAT.wto(), P = D.BF.pos.map(x => [16 + x[0] * (W - 32), 16 + x[1] * (H - 32)]), par = []; let g = '', d = '';
      for (let i = 1; i < 50; i++) for (let j = 0; j < i; j++) { const v = Math.abs(N(i, j)), l = `M${P[i].map(z => z.toFixed(1))}L${P[j].map(z => z.toFixed(1))}`; if (v > .03) g += `<path d="${l}" stroke="${i === s.n || j === s.n ? '#C8C8CE' : '#55555f'}" stroke-width="${(.4 + v * 7).toFixed(1)}" opacity="${i === s.n || j === s.n ? .8 : .4}"/>`; if (T(i, j) >= s.u) { par.push([T(i, j), i, j]); d += `<path d="${l}" stroke="var(--oro)" stroke-width="5" stroke-linecap="round"/>`; } }
      par.sort((a, b) => b[0] - a[0]); const m = new Set(par.flatMap(x => [x[1], x[2]]));
      return { h: svg(W, H, g + d + P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === s.n ? 10 : 7}" fill="${m.has(i) ? 'var(--oro)' : 'var(--sal)'}" stroke="${i === s.n ? 'var(--ink)' : '#0F0F11'}" stroke-width="2.5"/>`).join('') + `<rect width="${W}" height="${H}" fill="transparent" data-set="n=x" aria-label="Red. Pulsa Intro para pasar al siguiente ítem"/>`) + `<p style="margin:10px 0">Ítem marcado: «${esc(D.BF.t[s.n])}» <span style="color:var(--mut)">${D.BF.R[D.BF.r[s.n]]}</span></p><ul class="lst">${par.slice(0, 5).map(([v, i, j]) => `<li>${esc(D.BF.t[j])}<br>${esc(D.BF.t[i])}<small>wTO ${num(v, 2)}</small></li>`).join('')}</ul>`, say: par.length ? `Con ${num(s.u, 2)} aparecen <b>${par.length} ${par.length === 1 ? 'pareja redundante' : 'parejas redundantes'}</b>${par.length > 5 ? '; se listan las cinco primeras' : ''}. Si bajas el umbral, empezarás a perder ítems que solo son parecidos.` : 'Con este umbral no hay ninguna pareja redundante.' };
    }
  };
  CAPS.push({
    id: 'redundancia', nav: 'Redundancia', parte: 'Del texto a la estructura', titulo: 'Encontrar ítems que dicen lo mismo', lead: 'Los modelos repiten ideas con otras palabras. Un ítem repetido infla la fiabilidad y no añade información.', figs: [red],
    formula: [['wTOᵢⱼ = (Σ wᵢᵤwᵤⱼ + wᵢⱼ) / (min(kᵢ, kⱼ) + 1 − |wᵢⱼ|)', 'Arriba, los vecinos que comparten los dos ítems más su conexión directa. Abajo, la menor de sus dos fuerzas totales. Cerca de 1, los dos ocupan el mismo sitio en la red.']],
    clave: 'Quita repetidos con un umbral, pero decide tú cuál se queda. La mejor frase de la pareja no la sabe el algoritmo.',
    usado: [['UVA', 'Análisis de variables únicas (Christensen et al., 2023). Detecta ítems redundantes con el solapamiento de sus conexiones.'], ['wTO', 'Solapamiento topológico ponderado: cuánto comparten dos ítems a sus vecinos.'], ['EBICglasso', 'Estima correlaciones parciales y pone a cero las débiles.'], ['bootEGA', 'Repite el análisis de redes muchas veces y mide si cada ítem cae siempre en el mismo grupo.']],
    ojo: 'Con vectores, el número de «casos» son coordenadas, no personas. Los errores típicos y los contrastes de esa red no significan lo habitual.',
    quiz: [{ p: 'Bajas mucho el umbral y desaparecen casi todos los ítems de una faceta. ¿Qué ha pasado?', o: ['Que el banco ya está limpio', 'Que has quitado contenido, no solo repeticiones', 'Que la faceta no existe'], ok: 1, w: 'Un umbral muy bajo trata como repetidos a ítems que solo son parecidos. Comprueba la cobertura después de cada filtro.' }, { p: '¿Por qué se usa .20 y no .25 con vectores?', o: ['Porque .25 deja pasar redundancias semánticas', 'Porque hay menos personas', 'Porque el coseno es siempre menor que .20'], ok: 0, w: 'Es la recomendación que sigue el artículo: con vectores, .25 resulta demasiado conservador para detectar repetidos.' }],
    fuentes: ['uva', 'abad', 'mez', 'egp']
  });

  // ---------- 4. Estructura ----------
  const ord = D.BF.t.map((_, i) => i).sort((a, b) => D.BF.r[a] - D.BF.r[b]), MM = { cos: ['Coseno', 'El vector tal cual. Casi todo sale verde: todas las frases se parecen por ser frases de personalidad en español.'], pea: ['Pearson', 'Resta a cada ítem su media. Con estos vectores queda prácticamente igual que el coseno.'], squ: ['SQuID', 'Resta lo que todos los ítems tienen en común. Aparecen contrastes, y las relaciones negativas ya se ven.'], hum: ['Respuestas', 'Correlaciones reales de 688 personas, con los ítems inversos ya recodificados. Los bloques de la diagonal son los rasgos.'] };
  const matriz = {
    t: 'La misma matriz, medida de cuatro formas', p: 'Los 50 ítems ordenados por rasgo. Si el rasgo organiza las relaciones, se ven cuadrados en la diagonal. Toca una casilla.', s: { m: 'squ', c: '3-1' }, ctl: [opciones('m', 'Medida', Object.entries(MM).map(([k, v]) => [k, v[0]]))], nota: 'Vectores MiniLM y correlaciones agregadas del BFPTSQ (Mezquita et al., 2019). La escala de color va de −.6 a .6.',
    tocar(k, v, s, e, plot) { const p = enSvg(e, plot), W = plot.querySelector('svg').viewBox.baseVal.width, c = Math.min(W - 22, 560) / 50; if (!p) { const [a, b] = s.c.split('-').map(Number); return { c: a + '-' + (b + 1) % 50 }; } const f = z => Math.max(0, Math.min(49, Math.floor(z / c))); return { c: f(p[1]) + '-' + f(p[0] - 22) }; },
    dibujar(s, W) {
      const M = MAT[s.m](), T = Math.min(W - 22, 560), c = T / 50, [a, b] = s.c.split('-').map(Number), g = {}; let o = '', den = [0, 0], fue = [0, 0];
      for (let i = 0; i < 50; i++) for (let j = 0; j < 50; j++) { if (i === j) continue; const v = M(ord[i], ord[j]), k = calor(Math.round(tope(v / .6, -1, 1) * 12) / 12); (g[k] ??= []).push(`M${(22 + j * c).toFixed(1)} ${(i * c).toFixed(1)}h${c.toFixed(1)}v${c.toFixed(1)}h-${c.toFixed(1)}z`); const q = D.BF.r[ord[i]] === D.BF.r[ord[j]] ? den : fue; q[0] += v; q[1]++; }
      for (const k in g) o += `<path d="${g[k].join('')}" fill="${k}"/>`;
      D.BF.R.forEach((n, r) => { o += `<text class="m" transform="translate(12 ${T * (r + .5) / 5}) rotate(-90)" text-anchor="middle" style="font-size:${W < 420 ? 9 : 12}px">${n.split(' ')[0]}</text><rect x="${22 + T * r / 5}" y="${T * r / 5}" width="${T / 5}" height="${T / 5}" fill="none" stroke="var(--marfil)" stroke-width="1.5"/>`; });
      o += `<rect x="${22 + b * c - 1}" y="${a * c - 1}" width="${c + 2}" height="${c + 2}" fill="none" stroke="var(--oro)" stroke-width="3"/><rect x="22" width="${T}" height="${T}" fill="transparent" data-set="c=x" aria-label="Matriz de 50 por 50. Pulsa Intro para avanzar"/>`;
      const v = M(ord[a], ord[b]);
      return { h: ley([[calor(-1), 'Negativa'], [calor(0), 'Cero'], [calor(1), 'Positiva']]) + svg(W, T + 4, o) + `<p style="margin:12px 0 0">«${esc(D.BF.t[ord[a]])}» y «${esc(D.BF.t[ord[b]])}»: <b>${a === b ? 'es el mismo ítem' : num(v, 2)}</b></p>`, say: `<b>${MM[s.m][0]}</b>. ${MM[s.m][1]} Media dentro del rasgo ${num(den[0] / den[1], 2)}, entre rasgos ${num(fue[0] / fue[1], 2)}.` };
    }
  };
  const comu = {
    t: '¿Los grupos coinciden con los rasgos?', p: 'La red formó cinco grupos sin conocer la teoría. Cada casilla cuenta cuántos ítems de un rasgo cayeron en un grupo. Toca un grupo.', s: { g: 1 }, ctl: null, lado: false, nota: 'Comunidades walktrap sobre la red de vectores MiniLM. Cálculo propio.',
    dibujar(s) {
      const G = [1, 2, 3, 4, 5], t = D.BF.R.map((_, r) => G.map(g => D.BF.com.filter((x, i) => x === g && D.BF.r[i] === r).length)), n = 50, fr = t.map(suma), fc = G.map((_, j) => suma(t.map(x => x[j]))), H = p => -suma(p.map(x => x ? x / n * Math.log(x / n) : 0)), mi = suma(t.flatMap((f, i) => f.map((x, j) => x ? x / n * Math.log(x * n / (fr[i] * fc[j])) : 0))), nmi = 2 * mi / (H(fr) + H(fc)), l = D.BF.t.map((x, i) => [x, i]).filter(x => D.BF.com[x[1]] === s.g);
      return { h: `<div class="scroll"><table class="calor"><thead><tr><th class="name">Rasgo</th>${G.map(g => `<th><button type="button" class="chip" data-set="g=${g}" aria-pressed="${g === s.g}" style="width:100%">Grupo ${g}</button></th>`).join('')}</tr></thead><tbody>${t.map((f, i) => `<tr><th class="name" scope="row">${D.BF.R[i]}</th>${f.map(x => `<td style="background:rgb(143 184 168/${x / 10});color:${x > 5 ? '#0F0F11' : 'var(--ink)'}">${x || ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><ul class="lst" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">${l.map(([x, i]) => `<li>${esc(x)}<small>${D.BF.R[D.BF.r[i]]}</small></li>`).join('')}</ul>`, say: `NMI = <b>${num(nmi, 2)}</b>. ${s.g === 2 ? 'El grupo 2 es casi puro: nueve de diez ítems son de Apertura.' : 'Lee los ítems del grupo y busca de qué hablan. Los modelos agrupan por tema, y el tema no siempre es el rasgo.'}` };
    }
  };
  CAPS.push({
    id: 'estructura', nav: 'Estructura', parte: 'Del texto a la estructura', titulo: 'Buscar los rasgos solo con el texto', lead: 'Con las semejanzas entre frases se puede hacer algo parecido a un factorial. Esto es lo que encuentra y esto es lo que no.', figs: [matriz, comu],
    formula: [['SQuID: cos(a − m, b − m)', 'm es la media de todos los vectores del banco. Al restarla desaparece lo que comparten por ser frases del mismo tipo.'], ['NMI = 2 I(G, R) / (H(G) + H(R))', 'Información que comparten los grupos y los rasgos. Va de 0, ninguna relación, a 1, coincidencia completa.']],
    clave: 'La estructura del texto es una hipótesis barata. La estructura del test la deciden las respuestas.',
    usado: [['EGA', 'Análisis gráfico exploratorio (Golino et al., 2020). Estima una red y busca comunidades: hace el papel del factorial exploratorio.'], ['Walktrap', 'Algoritmo de comunidades. Un paseo al azar por la red se queda dentro de los grupos bien conectados.'], ['NMI', 'Información mutua normalizada. Compara dos maneras de agrupar.'], ['SQuID', 'Quita la media común del banco antes de comparar.'], ['CFA', 'Factorial confirmatorio con respuestas. En el cuaderno de R: CFI .911, RMSEA .064 con 15 ítems.']],
    ojo: 'Elegir la medida que mejor reproduce tu teoría y presentar ese resultado como prueba es un razonamiento circular. Decídela antes o compruébala con otros ítems.',
    quiz: [{ p: 'El EGA con vectores encuentra tus cinco rasgos. ¿Ya tienes evidencia de estructura interna?', o: ['Sí, equivale a un factorial', 'No, falta comprobarla con respuestas de personas', 'Solo si el NMI es 1'], ok: 1, w: 'La estructura interna, según los Standards, se refiere a las relaciones entre respuestas. El texto da una expectativa.' }, { p: '¿Qué hace SQuID?', o: ['Resta la media común a todos los ítems', 'Elimina los ítems inversos', 'Rota los factores'], ok: 0, w: 'Al quitar lo común, los contrastes entre ítems se ven mejor y aparecen relaciones negativas.' }],
    fuentes: ['ega', 'mez', 'sem', 'std', 'egp', 'lav']
  });
}
