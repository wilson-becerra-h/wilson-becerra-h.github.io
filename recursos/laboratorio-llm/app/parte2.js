// Parte II: usar modelos ya entrenados (capítulos 4 a 9)
{
  // ---------- 4. Clasificación ----------
  const VIAS = [
    ['gpt', 'Preguntar a un modelo generativo grande', .91, 'GPT-3.5 por API', 'Escribes la instrucción y las etiquetas en el prompt. No entrenas nada, pero pagas por uso, tus textos salen de tu equipo y no sabes si ya había visto esos datos.'],
    ['bert', 'Ajustar BERT entero', .85, 'Unas 8.500 reseñas etiquetadas', 'Se entrenan a la vez el modelo y la capa que clasifica. Pide GPU. Lo ves en el capítulo 11.'],
    ['emb', 'Embeddings y regresión logística', .85, 'Unas 8.500 reseñas etiquetadas', 'El modelo de embeddings no se toca. Solo entrenas un clasificador ligero encima, en segundos y sin GPU.'],
    ['setfit', 'SetFit', .85, 'Solo 32 reseñas etiquetadas', 'Con 16 ejemplos por clase fabrica pares parecidos y distintos, ajusta los embeddings y entrena el clasificador.'],
    ['t5', 'Flan-T5', .84, 'Sin etiquetas propias', 'Modelo generativo abierto y pequeño, ya entrenado para seguir instrucciones. Corre en tu equipo.'],
    ['rob', 'Modelo ya hecho para la tarea', .80, 'Sin etiquetas propias', 'Alguien lo entrenó para detectar sentimiento, en su caso con tuits. Lo descargas y lo usas.'],
    ['zero', 'Embeddings sin etiquetas', .78, 'Solo el nombre de las clases', 'Se compara cada texto con la descripción de cada clase y gana la más cercana.']
  ];
  const elegir = { no: { si: ['t5', 'gpt', 'zero'], no: ['t5', 'zero', 'rob'] }, pocas: { si: ['setfit', 'gpt', 't5'], no: ['setfit', 't5', 'zero'] }, muchas: { si: ['emb', 'bert', 'gpt'], no: ['emb', 'bert', 'setfit'] } };
  const vias = {
    t: '¿Qué camino tomo?', p: 'Responde a dos preguntas y se marcan los caminos razonables. Toca cualquiera para ver cómo funciona.',
    s: { et: 'pocas', api: 'no', v: 'setfit' }, ctl: [{ ...opciones('et', '¿Tienes textos etiquetados?', [['no', 'Ninguno'], ['pocas', 'Unos pocos'], ['muchas', 'Miles']]) }, opciones('api', '¿Pueden salir los datos de tu equipo?', [['no', 'No'], ['si', 'Sí']])],
    nota: 'F1 que obtienen los autores en 1.066 reseñas de cine en inglés. Con otros datos, el orden puede cambiar. La recomendación es orientativa.',
    dibujar(s) {
      const r = elegir[s.et][s.api], v = VIAS.find(x => x[0] === s.v);
      return { h: `<div class="barras">${VIAS.map(([k, t, f, d]) => `<button type="button" data-set="v=${k}" class="barra ${r.includes(k) ? r[0] === k ? 'top' : '' : 'no'}" aria-pressed="${k === s.v}"><span>${k === s.v ? `<b>${t}</b>` : t} · <span style="color:var(--mut)">${d}</span></span><span>${num(f, 2)}</span><i><b style="width:${f * 100}%"></b></i></button>`).join('')}</div>`, say: `Un buen punto de partida: <b>${VIAS.find(x => x[0] === r[0])[1]}</b>. ${s.v === r[0] ? '' : `Sobre «${v[1]}»: `}${v[4]}` };
    }
  };
  const cero = {
    t: 'Clasificar sin haber entrenado', p: 'Las etiquetas también son texto, así que también tienen vector. Toca el plano para mover el documento.',
    s: { a: 62, d: 'cerca' }, tween: ['a'], ctl: [rango('a', 'Dirección del documento', 5, 175, 1, v => num(v) + '°'), opciones('d', 'Descripción de las etiquetas', [['cerca', '«reseña negativa»'], ['lejos', '«reseña de cine muy negativa»']])],
    nota: 'Vectores inventados en dos dimensiones. El coseno se calcula.',
    tocar(k, v, s, e, plot) { const g = plot.querySelector('svg'), b = g.getBoundingClientRect(); if (!e.clientX) return {}; return { a: Math.round(tope(Math.atan2(b.top + b.height * .86 - e.clientY, e.clientX - b.left - b.width / 2) * 180 / Math.PI, 5, 175)) }; },
    dibujar(s, W) {
      const H = Math.min(300, W * .56), x = W / 2, y = H * .86, R = Math.min(H * .74, W * .36), rad = a => a * Math.PI / 180, e = s.d === 'cerca' ? [48, 118] : [22, 152];
      const v = (a, col, t, w) => { const X = x + R * Math.cos(rad(a)), Y = y - R * Math.sin(rad(a)), izq = a > 90; const doc = t === 'documento'; return `<path d="M${x} ${y}L${X} ${Y}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#fl)"/><text x="${doc ? x : tope(X + (izq ? -8 : 8), izq ? 70 : 0, izq ? W : W - 70)}" y="${doc ? y + 24 : Y - 10}" text-anchor="${doc ? 'middle' : izq ? 'end' : 'start'}" style="font-weight:700;fill:${col}">${t}</text>`; };
      const c = e.map(a => Math.cos(rad(s.a - a))), g = c[0] >= c[1] ? 0 : 1;
      return { h: svg(W, H, flecha + `<rect data-set="a=0" aria-label="Plano de vectores; usa el control deslizante con el teclado" width="${W}" height="${H}" rx="12" fill="var(--pan2)"/><g style="pointer-events:none">${v(e[0], 'var(--sal)', 'positiva', 4)}${v(e[1], 'var(--rosa)', 'negativa', 4)}${v(s.a, 'var(--oro)', 'documento', 6)}</g>`) + `<div class="barras" style="margin-top:14px">${barra('Coseno con «positiva»', c[0], 1, num(c[0], 2), g === 0 ? 'top' : '')}${barra('Coseno con «negativa»', c[1], 1, num(c[1], 2), g ? 'top' : '')}</div>`, say: `Se asigna la clase con mayor coseno: <b>${g ? 'negativa' : 'positiva'}</b>. ${s.d === 'lejos' ? 'Con descripciones más concretas, las etiquetas se separan más y hay menos empates.' : 'Con descripciones vagas, las dos etiquetas quedan cerca y cuesta distinguir los casos intermedios.'}` };
    }
  };
  CAPS.push({
    id: 'clasificar', nav: 'Clasificar', n: 4, titulo: 'Clasificar textos, con etiquetas o sin ellas',
    lead: 'No siempre hay que entrenar. La cantidad de etiquetas y dónde pueden estar tus datos deciden casi todo.', figs: [vias, cero],
    clave: 'Empieza con embeddings y una regresión logística. Es barato, rápido y difícil de superar por mucho.',
    usado: [['Embeddings y clasificador', 'El modelo grande se usa congelado. Solo se entrena lo pequeño.'], ['Zero-shot', 'Clasificar con el nombre de las clases, sin ejemplos.'], ['F1', 'Equilibra precisión y sensibilidad. Úsalo cuando las clases estén desequilibradas.'], ['Clasificar con un prompt', 'Pide que responda solo con la etiqueta y comprueba siempre el formato.']],
    ojo: 'Aunque uses un modelo sin etiquetas, etiqueta a mano una muestra para evaluarlo. Sin eso no sabes si acierta.',
    codigo: `from sentence_transformers import SentenceTransformer
from sklearn.linear_model import LogisticRegression

textos = ["Me ha encantado", "Una pérdida de tiempo", "Muy recomendable", "No la terminé"]
y = [1, 0, 1, 0]

modelo = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
clf = LogisticRegression().fit(modelo.encode(textos), y)
print(clf.predict_proba(modelo.encode(["Volvería a verla mañana"])))`,
    quiz: [
      { p: 'Tienes 2.000 textos etiquetados y ninguna GPU. ¿Por dónde empiezas?', o: ['Ajustar BERT entero', 'Embeddings y regresión logística', 'Entrenar un modelo desde cero'], ok: 1, w: 'Los embeddings se calculan una vez y el clasificador se entrena en segundos en cualquier portátil.' },
      { p: '¿Cómo clasifica un modelo de embeddings sin ejemplos?', o: ['Compara el texto con la descripción de cada clase', 'Busca palabras positivas y negativas', 'Pregunta a un modelo generativo'], ok: 0, w: 'La descripción de la clase se convierte en vector y gana la de mayor coseno.' }]
  });

  // ---------- 5. Clústeres y temas ----------
  const DOCS = [
    [0, 'me cuesta dormir y doy mil vueltas'], [0, 'el insomnio deja agotado cada mañana'], [0, 'me despierto de noche y no vuelvo a dormir'], [0, 'necesito dormir más horas cada noche'], [0, 'no consigo dormir si miro el móvil de noche'], [0, 'con insomnio paso noches en vela'], [0, 'dormir siesta quita sueño de noche'], [0, 'la falta de sueño y el insomnio agotan'],
    [1, 'en cada examen acabo en blanco'], [1, 'con nervios olvido todo el examen'], [1, 'estudio mucho y suspendo el examen'], [1, 'antes de un examen siento nervios y náuseas'], [1, 'la nota de cada examen me obsesiona'], [1, 'tengo miedo a suspender y perder nota'], [1, 'estudio con nervios y sin concentración'],
    [2, 'mi jefe me escribe fuera del horario'], [2, 'la carga de trabajo es imposible de asumir'], [2, 'en el trabajo no me siento valorado'], [2, 'mi jefe cambia el horario sin avisar'], [2, 'llevo el trabajo a casa cada día'], [2, 'el horario de trabajo no me deja vivir'], [2, 'tengo más carga y el mismo sueldo'],
    [3, 'salir a correr aclara la cabeza'], [3, 'hacer deporte me ayuda a estar mejor'], [3, 'tras correr siento energía'], [3, 'correr con amigos anima mucho'], [3, 'mi momento del día es el deporte'],
    [4, 'mi gato ha aprendido a abrir puertas'], [4, 'busco receta de croquetas'], [4, 'se me ha roto el paraguas']
  ];
  const r5 = azar(11), CE = [[.24, .27], [.72, .24], [.7, .75], [.25, .76]], SU = [[.5, .5], [.5, .06], [.05, .52]];
  const P2 = DOCS.map(([g], i) => g < 4 ? [CE[g][0] + (r5() - .5) * .19, CE[g][1] + (r5() - .5) * .2] : SU[i - 27]);
  const P1 = DOCS.map(() => [.06 + r5() * .88, .08 + r5() * .84]);
  function agrupar(min) { // densidad: une puntos cercanos y descarta los grupos pequeños
    const e = .15, id = P2.map(() => -1); let c = 0;
    P2.forEach((_, i) => { if (id[i] >= 0) return; const q = [i]; id[i] = c; while (q.length) { const a = q.pop(); P2.forEach((b, j) => { if (id[j] < 0 && Math.hypot(P2[a][0] - b[0], P2[a][1] - b[1]) < e) { id[j] = c; q.push(j); } }); } c++; });
    const n = {}; id.forEach(k => n[k] = (n[k] || 0) + 1); const ok = Object.keys(n).filter(k => n[k] >= min).map(Number).sort((a, b) => id.indexOf(a) - id.indexOf(b));
    return id.map(k => ok.indexOf(k));
  }
  function temas(id, modo) { // c-TF-IDF: tf · log(1 + A / f)
    const k = Math.max(...id) + 1, tf = Array.from({ length: k }, () => ({})), f = {};
    DOCS.forEach(([, t], i) => { if (id[i] < 0) return; t.split(' ').forEach(w => { tf[id[i]][w] = (tf[id[i]][w] || 0) + 1; f[w] = (f[w] || 0) + 1; }); });
    const A = suma(Object.values(f)) / (k || 1);
    return tf.map(o => { const n = suma(Object.values(o)); return Object.entries(o).map(([w, v]) => [w, modo === 'tf' ? v / n : v / n * Math.log(1 + A / f[w])]).sort((a, b) => b[1] - a[1]).slice(0, 4); });
  }
  const C5 = ['#8FB8A8', '#E3B95F', '#7d9dea', '#ea6a86', '#E8E2D4'];
  const nube = {
    t: 'De 30 comentarios sueltos a sus temas', p: 'Avanza por los cuatro pasos. Toca un punto para leer el comentario.',
    s: { et: 3, min: 4, modo: 'ctf', d: -1 }, tween: ['et'],
    ctl: [animar('Ver el proceso', 'et', 3, 1500), opciones('et', 'Paso', [[0, '1. Vectores'], [1, '2. Reducir'], [2, '3. Agrupar'], [3, '4. Nombrar']]), rango('min', 'Tamaño mínimo de un grupo', 2, 9, 1), opciones('modo', 'Palabras del tema', [['ctf', 'c-TF-IDF'], ['tf', 'Solo frecuencia']])],
    nota: 'Comentarios y posiciones inventados. El agrupamiento es una versión simplificada de HDBSCAN. El c-TF-IDF se calcula con los textos.',
    dibujar(s, W, r) {
      const H = Math.max(330, Math.min(430, W * .66)), id = agrupar(r.min), m = tope(s.et), col = s.et >= 1.5, T = temas(id, r.modo), k = T.length; let o = `<rect width="${W}" height="${H}" rx="12" fill="var(--pan2)"/>`;
      if (r.et === 3) T.forEach((t, c) => { const ps = P2.filter((_, i) => id[i] === c), cx = suma(ps.map(p => p[0])) / ps.length, y0 = Math.min(...ps.map(p => p[1])), y1 = Math.max(...ps.map(p => p[1])), arr = y0 < .4; const ty = arr ? y1 * H + 27 : y0 * H - 33; t.slice(0, 3).reduce((L, w, i) => (i % 2 ? L[L.length - 1].push(w[0]) : L.push([w[0]]), L), []).forEach((l, i) => o += `<text x="${tope(cx * W, 78, W - 78)}" y="${ty + i * 19}" text-anchor="middle" style="font-weight:700;font-size:15px;fill:${C5[c % 5]}">${l.join(', ')}</text>`); });
      DOCS.forEach((d, i) => { const x = mezcla(P1[i][0], P2[i][0], m) * W, y = mezcla(P1[i][1], P2[i][1], m) * H, c = col ? id[i] < 0 ? '#74747e' : C5[id[i] % 5] : '#C8C8CE'; o += `<g data-set="d=${i}" aria-label="${d[1]}"><circle cx="${x}" cy="${y}" r="16" fill="transparent"/><circle cx="${x}" cy="${y}" r="${r.d === i ? 11 : 7}" fill="${c}" stroke="${r.d === i ? '#fff' : '#000'}" stroke-width="2"/></g>`; });
      const fu = id.filter(x => x < 0).length, g = `${k} ${k === 1 ? 'grupo' : 'grupos'}`;
      const say = r.d >= 0 ? `«${DOCS[r.d][1]}» ${r.et > 1 ? id[r.d] < 0 ? '<b>Queda sin grupo</b>.' : `Grupo de <b>${T[id[r.d]].slice(0, 2).map(w => w[0]).join(' y ')}</b>.` : ''}` : ['Cada comentario es un vector con cientos de números. Dibujado sin más, no se ve ningún orden.', 'UMAP comprime esos números en unos pocos y mantiene juntos los que se parecen. Siempre se pierde algo.', `HDBSCAN busca zonas densas. Salen <b>${g}</b> y ${fu} comentarios sueltos en gris, sin obligarlos a entrar en ninguno.`, r.modo === 'tf' ? 'Contando sin más se cuelan «me», «el» o «a», que no dicen nada del tema.' : `Salen ${g}. El c-TF-IDF destaca las palabras frecuentes en un grupo y raras en los demás.`][r.et];
      return { h: svg(W, H, o), say };
    }
  };
  CAPS.push({
    id: 'temas', nav: 'Agrupar', n: 5, titulo: 'Encontrar temas cuando nadie ha etiquetado nada',
    lead: 'Un mismo recorrido sirve para encuestas, entrevistas o artículos: convertir en vectores, reducir, agrupar y poner nombre.', figs: [nube],
    clave: 'BERTopic junta cuatro piezas independientes. Puedes cambiar cualquiera sin tocar las demás.',
    usado: [['UMAP', 'Reduce las dimensiones antes de agrupar. Entre 5 y 10 suele ir bien; 2 solo para dibujar.'], ['HDBSCAN', 'No le dices cuántos grupos hay y admite casos sueltos.'], ['c-TF-IDF', 'Las palabras que distinguen a un grupo de los demás.'], ['Nombrar con un LLM', 'Se le dan las palabras clave y unos pocos textos por tema, no todos. Por eso sale barato.']],
    probar: ['Cambia a «Solo frecuencia» y mira qué palabras ganan.', 'Sube el tamaño mínimo hasta 8: van desapareciendo temas reales.', 'Bájalo a 2 y comprueba si los comentarios sueltos siguen fuera.'],
    ojo: 'Los temas no son factores ni constructos. Son una descripción de los textos que debes leer y validar, igual que en un análisis cualitativo.',
    codigo: `from bertopic import BERTopic
from hdbscan import HDBSCAN
from umap import UMAP

<i># comentarios: una lista con al menos unos cientos de textos</i>
temas = BERTopic(
    language="multilingual",
    umap_model=UMAP(n_components=5, min_dist=0.0, metric="cosine", random_state=42),
    hdbscan_model=HDBSCAN(min_cluster_size=15),
)
asignados, _ = temas.fit_transform(comentarios)
print(temas.get_topic_info())        <i># el tema -1 son los casos sueltos</i>`,
    quiz: [
      { p: '¿Qué ventaja tiene HDBSCAN sobre K-means para explorar textos?', o: ['Es supervisado', 'No hay que fijar el número de grupos y deja casos fuera', 'Siempre da el mismo número de grupos'], ok: 1, w: 'Busca zonas densas. Lo que no encaja se marca como atípico en lugar de forzarlo.' },
      { p: '¿Qué palabra tendrá un c-TF-IDF alto en un tema?', o: ['La más frecuente en todos los temas', 'La que aparece una sola vez', 'La frecuente en ese tema y rara en el resto'], ok: 2, w: 'Se multiplica la frecuencia en el grupo por un peso que baja cuando la palabra está en todos.' }]
  });

  // ---------- 6. Prompts ----------
  const VOC = [['nervioso', 3.2], ['tranquilo', 2.6], ['preparado', 2.3], ['cansado', 1.7], ['bien', 1.3], ['bloqueado', .9], ['feliz', .2], ['elefante', -2.6]];
  function filtrar(s) { const T = s.T, p = T < .05 ? VOC.map((_, i) => i ? 0 : 1) : softmax(VOC.map(v => v[1]), T); let ac = 0; const q = p.map((x, i) => { const ok = i < s.k && ac < s.p - 1e-9 && x > 0; ac += x; return ok ? x : 0; }), t = suma(q); return q.map(x => x / t); }
  const muestreo = {
    t: 'Cuánto azar quieres', p: '<strong>«Antes del examen me siento…»</strong> El modelo ya ha puntuado las palabras. Tú decides cómo se elige.',
    s: { T: 1, k: 8, p: 1, n: null }, tween: ['T'],
    ctl: [rango('T', 'Temperatura', 0, 2, .1, v => num(v, 1)), rango('p', 'top_p', .1, 1, .05, v => num(v, 2)), rango('k', 'top_k', 1, 8, 1), boton('Generar 50 veces', s => { const q = filtrar(s), n = q.map(() => 0); for (let i = 0; i < 50; i++) { let u = Math.random(), j = 0; while (j < 7 && (u -= q[j]) > 0) j++; if (!q[j]) j = q.findLastIndex(x => x > 0); n[j]++; } return { n, sello: [s.T, s.k, s.p].join() }; }, true)],
    nota: 'Puntuaciones inventadas. Temperatura, top_k y top_p se aplican como en un modelo real.',
    dibujar(s, W, r) {
      const q = filtrar(s), m = q.filter(x => x > .0005).length, vale = r.n && r.sello === [r.T, r.k, r.p].join();
      return { h: `<div class="barras">${VOC.map(([w], i) => barra(w + (vale ? ` · <span style="color:var(--mut)">${r.n[i]} de 50</span>` : ''), q[i], 1, q[i] > 0 && q[i] < .01 ? pct(q[i], 1) : pct(q[i]), q[i] ? i ? '' : 'top' : 'no')).join('')}</div>`, say: r.T < .05 ? 'Con temperatura 0 siempre sale la palabra más probable. Es lo que quieres para extraer datos o clasificar.' : r.T > 1.4 ? `Mucho azar: hasta «elefante» tiene opciones. ${r.p < 1 || r.k < 8 ? 'Los recortes la dejan fuera.' : 'Baja top_p para cortar esa cola.'}` : `Quedan <b>${m} palabras</b> en juego. ${r.p < 1 ? 'top_p conserva las más probables hasta sumar esa cantidad.' : 'Baja top_p o top_k para descartar las menos probables.'}` };
    }
  };
  const COMP = [
    ['Rol', 'Eres especialista en construcción de cuestionarios psicológicos.'], ['Instrucción', 'Redacta 5 ítems nuevos que midan preocupación ante los exámenes.'], ['Contexto', 'Se usarán en un primer borrador que revisarán jueces expertos.'], ['Formato', 'Devuelve una tabla con dos columnas: ítem y faceta. Sin texto adicional.'], ['Audiencia', 'Los responderán estudiantes de 16 a 18 años.'], ['Tono', 'Lenguaje cotidiano, en primera persona y sin dobles negaciones.'], ['Ejemplo', 'Ejemplo: «Pienso en lo que pasará si suspendo» | consecuencias.'], ['Datos', 'Definición del constructo: """pensamientos repetidos sobre el posible fracaso en una evaluación"""']
  ];
  const constructor = {
    t: 'Un prompt se monta por piezas', p: 'Activa y quita componentes. El orden también cuenta: lo del principio y lo del final se atiende mejor.',
    s: { on: [1, 3, 7] }, lado: false, tocar: (k, v, s) => ({ on: s.on.includes(+v) ? s.on.filter(x => x !== +v) : [...s.on, +v].sort((a, b) => a - b) }),
    ctl: [boton('Copiar prompt', s => { navigator.clipboard?.writeText(s.on.map(i => COMP[i][1]).join('\n')).catch(() => { }); return { cop: true }; }), boton('Todas las piezas', () => ({ on: COMP.map((_, i) => i), cop: false }))],
    dibujar(s, W, r) {
      const f = [!r.on.includes(1) && 'Falta la instrucción: el modelo solo intentará continuar el texto.', !r.on.includes(3) && 'Sin formato, cada respuesta vendrá de una manera.', !r.on.includes(7) && 'Sin la definición, el modelo decidirá por ti qué es el constructo.', !r.on.includes(6) && 'Un ejemplo suele enseñar más que una explicación larga.'].filter(Boolean);
      const tx = r.on.map(i => `<span style="color:${C5[i % 5]}">${COMP[i][1]}</span>`).join('\n');
      return { h: `<div class="chips">${COMP.map((c, i) => `<button type="button" class="chip" data-set="on=${i}" aria-pressed="${r.on.includes(i)}">${c[0]}</button>`).join('')}</div><pre class="pre" style="min-height:12em">${tx || 'Activa alguna pieza.'}</pre>`, say: f[0] || '<b>Prompt completo.</b> Ahora quita piezas de una en una y quédate solo con las que cambian el resultado.' };
    }
  };
  const RAZ = {
    dir: ['Directo', 1, [['Pregunta', ''], ['Respuesta', 'De un salto']], 'Rápido, pero falla en problemas de varios pasos.'],
    cot: ['Cadena de pensamiento', 1, [['Pregunta', '«Piensa paso a paso»'], ['Paso 1', ''], ['Paso 2', ''], ['Respuesta', 'Apoyada en lo escrito']], 'El modelo escribe los pasos y luego se apoya en ellos. Basta con pedírselo o con mostrar un ejemplo resuelto.'],
    sc: ['Autoconsistencia', 5, [['Pregunta', 'La misma, 5 veces'], ['5 razonamientos', 'Con temperatura alta'], ['Votación', '11 · 11 · 9 · 11 · 11'], ['Respuesta', '11']], 'Se responde varias veces y gana la mayoría. Es más fiable, a cambio de multiplicar el coste.'],
    tot: ['Árbol de pensamiento', 9, [['Pregunta', ''], ['3 ideas', 'Se puntúan'], ['Poda', 'Sigue la mejor'], ['3 ideas más', 'Y otra poda'], ['Respuesta', '']], 'Explora varias ramas y descarta las malas. Útil para planificar o crear, y el más caro de todos.']
  };
  const razonar = {
    t: 'Cómo hacer que piense antes de responder', lado: false, s: { r: 'cot' }, ctl: [opciones('r', 'Estrategia', Object.keys(RAZ).map(k => [k, RAZ[k][0]]))],
    nota: 'Las llamadas de la autoconsistencia y del árbol dependen de cuántas muestras y ramas elijas; aquí, un ejemplo. Los modelos de razonamiento posteriores al libro ya hacen parte de esto por dentro.',
    dibujar: s => ({ h: pasos(RAZ[s.r][2]) + `<div style="margin-top:16px">${nums([['Llamadas al modelo', RAZ[s.r][1]]])}</div>`, say: RAZ[s.r][3] })
  };
  CAPS.push({
    id: 'prompts', nav: 'Prompts', n: 6, titulo: 'Pedir bien es diseñar, no adivinar',
    lead: 'Un prompt se construye por piezas, se prueba y se corrige. Y antes de tocar las palabras, conviene saber cuánto azar le estás dejando al modelo.', figs: [muestreo, constructor, razonar],
    clave: 'Sé específico, da un ejemplo, fija el formato y quita todo lo que no cambie el resultado.',
    usado: [['Zero-shot, one-shot y few-shot', 'Ningún ejemplo, uno o varios dentro del prompt.'], ['Encadenar prompts', 'Divide una tarea grande en varias llamadas pequeñas que puedas revisar.'], ['Permiso para no saber', 'Decirle que responda «no lo sé» reduce las invenciones, aunque no las elimina.'], ['Salida controlada', 'Pedir JSON no lo garantiza. Una gramática limita los tokens posibles y sí asegura el formato.']],
    ojo: 'La temperatura 0 hace la salida más estable, no más cierta. Un error muy probable se repetirá siempre igual.',
    quiz: [
      { p: 'Vas a extraer edades de 500 textos. ¿Qué configuración eliges?', o: ['Temperatura 1,2', 'Temperatura 0', 'top_p 1 y temperatura 2'], ok: 1, w: 'Quieres la misma respuesta cada vez, sin creatividad.' },
      { p: '¿Por qué funciona la cadena de pensamiento?', o: ['Porque el modelo se apoya en los pasos que ya ha escrito', 'Porque el modelo consulta internet', 'Porque reduce los tokens'], ok: 0, w: 'Cada paso escrito pasa a ser contexto para el siguiente. De hecho, gasta más tokens.' }]
  });

  // ---------- 7. Agentes ----------
  const AG = [
    ['', 'Pregunta', 'Mi test de 20 ítems tiene una fiabilidad de 0,78. ¿Cuál tendría con 40 ítems parecidos?'],
    ['p', 'Pensamiento', 'Duplico la longitud. Necesito la fórmula que relaciona longitud y fiabilidad.'], ['a', 'Acción · buscador', '«fiabilidad al duplicar la longitud de un test»'], ['o', 'Observación', 'Spearman-Brown: n·r / (1 + (n − 1)·r)'],
    ['p', 'Pensamiento', 'Con n = 2 y r = 0,78 solo falta calcular. No lo haré de cabeza.'], ['a', 'Acción · calculadora', '2 * 0.78 / (1 + 0.78)'], ['o', 'Observación', num(2 * .78 / 1.78, 4)],
    ['', 'Respuesta', `Unos ${num(2 * .78 / 1.78, 2)}, si los ítems nuevos son paralelos a los que ya tienes.`]
  ];
  const agente = {
    t: 'Un agente en marcha', p: 'El modelo decide qué herramienta usar, la usa y lee el resultado antes de seguir.',
    s: { i: 7 }, ctl: [animar('Reproducir', 'i', 7, 1500), rango('i', 'Paso', 0, 7, 1, v => `${v + 1} de 8`)], nota: 'Conversación escrita a mano para mostrar el patrón ReAct. El cálculo es correcto.',
    dibujar(s, W) {
      const n = [['p', 'Pensar', 90], ['a', 'Actuar', 330], ['o', 'Observar', 210]], cx = W / 2, R = 62, H = 196, cy = 104, act = AG[s.i][0]; let o = flecha;
      const pt = a => [cx + R * 1.75 * Math.cos(a * Math.PI / 180), cy - R * Math.sin(a * Math.PI / 180)];
      [[52, 4], [-52, -128], [176, 128]].forEach(([a, b]) => { const p = pt(a), q = pt(b); o += `<path d="M${p}A${R * 1.75} ${R} 0 0 1 ${q}" fill="none" stroke="#66666f" stroke-width="3" marker-end="url(#fl)"/>`; });
      n.forEach(([k, t, a]) => { const [x, y] = pt(a), on = act === k; o += `<rect x="${x - 54}" y="${y - 22}" width="108" height="44" rx="22" fill="${on ? 'var(--oro)' : 'var(--pan2)'}" stroke="${on ? 'var(--oro)' : 'var(--line)'}"/><text x="${x}" y="${y + 6}" text-anchor="middle" style="font-size:16px;font-weight:700;fill:${on ? '#14120b' : 'var(--ink)'}">${t}</text>`; });
      return { h: svg(W, H, o) + `<div style="display:grid;gap:8px;min-height:23em;align-content:start;margin-top:10px">${AG.slice(0, s.i + 1).map(([k, a, b], i) => `<div class="fila" style="justify-content:start;align-items:baseline;gap:2px 14px;${i === s.i ? '' : 'opacity:.62'}"><b style="color:${{ p: 'var(--sal)', a: 'var(--oro)', o: 'var(--azul)' }[k] || 'var(--ink)'}">${a}</b><span>${b}</span></div>`).join('')}</div>`, say: s.i === 7 ? 'Dos vueltas del ciclo han bastado. <b>El modelo ha elegido las herramientas</b>, no las ha programado nadie en ese orden.' : '' };
    }
  };
  const TU = 60, MEM = { buf: ['Todo', 'Se copia la conversación entera. No se pierde nada, pero cada turno sale más caro y un día no cabe.'], ven: ['Últimos 3', 'Solo viajan los últimos turnos. El coste no crece, pero lo antiguo desaparece.'], res: ['Resumen', 'Otra llamada resume lo anterior. Cabe mucho más, aunque el resumen puede perder detalles y añade espera.'] };
  const memoria = {
    t: 'El modelo no recuerda: se lo recuerdas tú', p: 'En el turno 1 has dicho tu nombre. Alarga la conversación y mira qué se envía en cada llamada.',
    s: { m: 'ven', n: 6 }, ctl: [opciones('m', 'Tipo de memoria', [['buf', 'Todo'], ['ven', 'Últimos 3 turnos'], ['res', 'Resumen']]), rango('n', 'Turnos', 1, 14, 1)], nota: `Supone ${TU} tokens por turno, un resumen de 90 y una ventana de 600.`,
    dibujar(s) {
      const v = i => s.m === 'buf' || (s.m === 'ven' ? i > s.n - 3 : i === s.n), hayR = s.m === 'res' && s.n > 1, t = s.m === 'buf' ? s.n * TU : s.m === 'ven' ? Math.min(3, s.n) * TU : TU + (hayR ? 90 : 0), lleno = t > 600, sabe = !lleno && (s.m === 'buf' || s.n <= 3 && s.m === 'ven' || s.m === 'res');
      return { h: `<div class="chips" style="min-height:6.5em;align-content:start">${hayR ? '<span class="chip" style="background:var(--oro);color:#14120b;font-weight:700">Resumen de lo anterior</span>' : ''}${Array.from({ length: s.n }, (_, i) => `<span class="chip" style="${v(i + 1) ? 'background:var(--sal);color:#111;font-weight:600' : 'opacity:.4;text-decoration:line-through'}">${i ? 'Turno ' + (i + 1) : 'Me llamo Ana'}</span>`).join('')}</div>` + barra('Tokens enviados', t, 600, num(t), lleno ? 'top' : ''), say: `¿Sabe tu nombre? <b>${lleno ? 'La conversación ya no cabe en la ventana' : sabe ? s.m === 'res' && s.n > 1 ? 'Sí, si el resumen lo conservó' : 'Sí' : 'No, ese turno ya no viaja'}</b>. ${MEM[s.m][1]}` };
    }
  };
  CAPS.push({
    id: 'agentes', nav: 'Agentes', n: 7, titulo: 'Dar al modelo memoria y herramientas',
    lead: 'Un modelo solo produce texto. Rodeado de herramientas y con memoria, puede buscar, calcular y decidir el siguiente paso.', figs: [agente, memoria],
    clave: 'En una cadena, los pasos los fijas tú. En un agente, los decide el modelo.',
    usado: [['Cadena', 'Plantilla, modelo y salida conectados. La salida de uno es la entrada del siguiente.'], ['ReAct', 'Pensar, actuar y observar, en bucle, hasta poder responder.'], ['Herramienta', 'Una función con nombre y descripción clara. Si la descripción es mala, el modelo la usará mal.'], ['Modelo cuantizado (GGUF)', 'Pesos comprimidos para ejecutar un modelo en un equipo normal.']],
    ojo: 'Un agente se equivoca y actúa. Limita sus permisos, pon un máximo de pasos y pide confirmación antes de borrar, enviar o pagar.',
    codigo: `<i># LangChain 1.x. El libro usa clases anteriores, como ConversationBufferMemory</i>
from langchain.agents import create_agent
from langgraph.checkpoint.memory import InMemorySaver

def spearman_brown(r: float, n: float) -> float:
    """Fiabilidad esperada al multiplicar por n la longitud de un test."""
    return n * r / (1 + (n - 1) * r)

agente = create_agent(
    model="openai:gpt-5.5",        <i># pon aquí el modelo que uses</i>
    tools=[spearman_brown],
    checkpointer=InMemorySaver(),  <i># memoria de la conversación</i>
)
r = agente.invoke(
    {"messages": [{"role": "user", "content": "Fiabilidad 0,78 y duplico los ítems"}]},
    {"configurable": {"thread_id": "1"}},
)
print(r["messages"][-1].content)`,
    quiz: [
      { p: '¿Qué distingue a un agente de una cadena?', o: ['Que usa un modelo más grande', 'Que el modelo decide qué paso dar', 'Que siempre tiene memoria'], ok: 1, w: 'En la cadena el orden está escrito. El agente lo elige según lo que observa.' },
      { p: 'Chat muy largo y poco presupuesto. ¿Qué memoria pruebas primero?', o: ['Guardar todo', 'Resumen de lo anterior', 'Ninguna'], ok: 1, w: 'El resumen mantiene lo esencial con un tamaño casi fijo.' }]
  });

  // ---------- 8. RAG ----------
  const FRAG = [
    ['La fiabilidad indica la consistencia de las puntuaciones cuando se repite la medición.', 'Manual, p. 12'], ['Cómo saber si un test mide siempre bien: consejos para elegir la sala.', 'Blog'], ['El coeficiente alfa resume la consistencia interna de un conjunto de ítems.', 'Manual, p. 18'],
    ['La validez se refiere a si las pruebas apoyan la interpretación de las puntuaciones.', 'Manual, p. 30'], ['Un ítem con funcionamiento diferencial favorece a un grupo con el mismo nivel de rasgo.', 'Manual, p. 54'], ['Los baremos permiten comparar a una persona con su grupo normativo.', 'Manual, p. 41']
  ];
  const CONS = {
    a: ['¿Cómo saber si mi test mide siempre igual?', [.71, .74, .62, .5, .22, .25], [.96, .08, .81, .2, .03, .05], 0, 'Eso es la fiabilidad: la consistencia de las puntuaciones al repetir la medición [1]. Con una sola aplicación puedes estimar la consistencia interna con alfa [2].', [0, 2]],
    b: ['¿Hay preguntas injustas para algún grupo?', [.2, .3, .28, .37, .66, .6], [.02, .04, .05, .1, .94, .12], 4, 'Sí, puede haberlas. Se habla de funcionamiento diferencial cuando un ítem favorece a un grupo aunque el nivel de rasgo sea el mismo [1].', [4]],
    c: ['¿Cuánto cuesta aplicar el test?', [.33, .41, .3, .29, .24, .31], [.03, .06, .02, .02, .01, .03], -1, '', []]
  };
  const VACIAS = new Set('de la el los las un una a y o que se si en con mi su es para por cuando algún hay'.split(' '));
  const pal = t => t.toLowerCase().match(/[\p{L}]+/gu).filter(w => !VACIAS.has(w));
  const rag = {
    t: 'Buscar primero, responder después', p: 'Elige una pregunta y añade etapas. Fíjate en cuál queda en primer lugar.',
    s: { q: 'a', et: 1, k: 2 }, ctl: [opciones('q', 'Pregunta', [['a', '¿Mide siempre igual?'], ['b', '¿Es injusta con alguien?'], ['c', '¿Cuánto cuesta?']]), opciones('et', 'Etapa', [[0, 'Palabras clave'], [1, 'Embeddings'], [2, '+ Reranker'], [3, '+ Respuesta']]), rango('k', 'Fragmentos que recibe el modelo', 1, 4, 1)],
    nota: 'Fragmentos y puntuaciones de embeddings y reranker inventados. La búsqueda por palabras se calcula contando coincidencias. La respuesta está escrita a mano.',
    dibujar(s) {
      const [q, den, rer, bien, res, usa] = CONS[s.q], qs = new Set(pal(q)), pc = FRAG.map(f => pal(f[0]).filter(w => qs.has(w)).length / qs.size), sc = [pc, den, rer, rer][s.et];
      const ord = FRAG.map((f, i) => [f, sc[i], i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]), top = ord.slice(0, s.k), max = Math.max(...sc), pos = ord.findIndex(o => o[2] === bien) + 1, hay = bien >= 0 && top.some(o => o[2] === bien);
      let h = `<p style="font-size:19px;font-weight:700">${q}</p><div class="barras">${ord.map(([f, v, i], j) => barra(`${i === bien ? '<b style="color:var(--oro)">Correcto.</b> ' : ''}${f[0]} <span style="color:var(--mut)">${f[1]}</span>`, v, 1, num(v, 2), (j < s.k ? '' : 'no ') + (i === bien ? 'top' : ''))).join('')}</div>`;
      if (s.et === 3) { let txt = 'No lo sé: ningún fragmento habla de eso.'; if (hay) { const orden = top.map(o => o[2]), frs = res.split(/(?<=\])\. ?/).filter(Boolean); txt = usa.map((u, i) => orden.includes(u) ? frs[i].replace(/\[\d\]/, `[${orden.indexOf(u) + 1}]`) + '.' : '').join(' ').replace('..', '.'); } h += `<div class="paso on" style="margin-top:18px"><b>Respuesta del modelo</b>${txt}</div>`; }
      const say = bien < 0 ? s.et < 3 ? 'La respuesta no está en los documentos, pero la búsqueda <b>siempre devuelve algo</b>. Hace falta un umbral o permiso para decir «no lo sé».' : 'Con los fragmentos delante y permiso para no saber, el modelo puede reconocer que falta información.' : [pc[bien] ? 'Aquí acierta porque se repite <b>«grupo»</b>, pero empata con el texto de los baremos, que no responde.' : max ? 'Cuenta palabras iguales. El fragmento correcto <b>puntúa 0</b>: dice lo mismo con otras palabras.' : 'Ninguna palabra coincide. El buscador clásico no encuentra nada, aunque la respuesta está ahí.', `Compara significados. El correcto queda en la posición <b>${pos}</b>.${pos > 1 ? ' Otro texto suena más parecido, pero no responde.' : ''}`, `Lee la pregunta y cada fragmento juntos, y ordena mejor: posición <b>${pos}</b>. Es más lento, así que solo se aplica a los finalistas.`, 'La respuesta <b>cita de dónde sale</b>, y eso se puede comprobar.'][s.et];
      return { h, say };
    }
  };
  const TXT8 = 'La fiabilidad indica la consistencia de las puntuaciones. Se estima repitiendo la medida o comparando partes del test. Un valor alto no garantiza que el test sea válido. La validez exige pruebas sobre la interpretación. Por eso se informa de ambas propiedades.'.split(' ');
  const trozos = {
    t: 'Cómo partir los documentos', p: 'El modelo busca fragmentos, no libros enteros. El tamaño y el solape deciden qué se puede encontrar.', s: { t: 14, o: 4 },
    ctl: [rango('t', 'Palabras por fragmento', 6, 24, 1), rango('o', 'Palabras de solape', 0, 5, 1)],
    dibujar(s) {
      const fr = []; for (let i = 0; i < TXT8.length; i += s.t - s.o) { fr.push([i, Math.min(TXT8.length, i + s.t)]); if (i + s.t >= TXT8.length) break; }
      const sol = s.o / s.t;
      return { h: `<p style="line-height:2.15;max-width:none;font-size:17px">${TXT8.map((w, i) => { const c = fr.map((f, j) => i >= f[0] && i < f[1] ? j : -1).filter(j => j >= 0); return `<span style="padding:5px 3px;color:#111;background:${c.length > 1 ? `linear-gradient(${COLT[c[0] % 4]} 50%,${COLT[c[1] % 4]} 50%)` : COLT[c[0] % 4]}">${w}</span>`; }).join(' ')}</p>` + nums([['Fragmentos', fr.length], ['Texto repetido', pct((suma(fr.map(f => f[1] - f[0])) - TXT8.length) / TXT8.length)]]), say: s.t < 9 ? 'Muy pequeños: cada fragmento pierde el contexto y «un valor alto» ya no se sabe de qué es.' : s.t > 20 ? 'Muy grandes: un solo vector mezcla fiabilidad y validez, y la búsqueda se vuelve imprecisa.' : sol ? 'El solape, con dos colores, evita que una idea quede cortada justo en la frontera.' : 'Sin solape, las frases partidas en la frontera quedan incompletas en los dos lados.' };
    }
  };
  const COLT = ['#8FB8A8', '#E3B95F', '#9db4ef', '#ef9db0'];
  const mapfig = {
    t: '¿Busca bien? Mídelo', p: 'Marca qué resultados eran relevantes. Subir un acierto de posición mejora la nota.', lado: false, s: { r: [1, 0, 1, 0, 0] },
    tocar: (k, v, s) => ({ r: s.r.map((x, i) => i === +v ? 1 - x : x) }),
    dibujar(s, W, r) {
      let n = 0; const p = r.r.map((x, i) => x ? ++n / (i + 1) : null), ap = n ? suma(p.filter(x => x != null)) / n : 0;
      return { h: `<div class="flujo" style="grid-template-columns:repeat(5,minmax(0,1fr))">${r.r.map((x, i) => `<button type="button" class="paso" data-set="r=${i}" aria-pressed="${!!x}" style="text-align:center;padding:12px 4px;${x ? 'background:var(--oro);color:#14120b' : ''}"><b>${i + 1}.º</b>${x ? 'Sí' : 'No'}<br>${x ? `${num(p[i], 2)}` : '–'}</button>`).join('')}</div><div style="margin-top:16px">${nums([['Precisión media (AP)', num(ap, 2)]])}</div>`, say: n ? `En cada acierto se calcula qué parte de lo visto hasta ahí era relevante, y se promedia: (${p.filter(x => x != null).map(x => num(x, 2)).join(' + ')}) / ${n}. La media de muchas preguntas es el <b>MAP</b>.` : 'Sin aciertos, la nota es 0.' };
    }, nota: 'Supone que todos los documentos relevantes están entre estos cinco.'
  };
  CAPS.push({
    id: 'rag', nav: 'Búsqueda y RAG', n: 8, titulo: 'Que responda con tus documentos delante',
    lead: 'RAG une un buscador que entiende significados con un modelo que redacta. Es la forma más usada de que un LLM responda sobre información que no aprendió.', figs: [rag, trozos, mapfig],
    clave: 'Si el fragmento correcto no llega al modelo, ningún prompt lo arregla. Mejora antes la búsqueda.',
    usado: [['Búsqueda densa', 'La pregunta y los fragmentos se comparan como vectores.'], ['Reranker', 'Segunda lectura, más fina, de los mejores candidatos.'], ['Búsqueda híbrida', 'Palabras clave y vectores a la vez. Ayuda con siglas, códigos y nombres propios.'], ['Evaluar RAG', 'Fidelidad al contexto, relevancia de la respuesta y citas que de verdad apoyan lo dicho.']],
    probar: ['Primera pregunta: compara «Embeddings» con «+ Reranker».', 'En «+ Respuesta», baja a 1 fragmento: desaparece la parte de alfa.', 'Pregunta por el precio y observa qué devuelve el buscador.'],
    ojo: 'RAG reduce las invenciones, no las elimina. Comprueba que cada cita diga lo que la respuesta afirma.',
    codigo: `from sentence_transformers import CrossEncoder, SentenceTransformer

<i># fragmentos: tu lista de textos ya troceados</i>
buscador = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
lector = CrossEncoder("cross-encoder/mmarco-mMiniLMv2-L12-H384-v1")

pregunta = "¿Cómo saber si mi test mide siempre igual?"
sim = buscador.similarity(buscador.encode(pregunta), buscador.encode(fragmentos))[0]
finalistas = [fragmentos[i] for i in sim.argsort(descending=True)[:20]]
mejores = lector.rank(pregunta, finalistas, top_k=3, return_documents=True)

contexto = "\\n".join(f"[{i+1}] {m['text']}" for i, m in enumerate(mejores))
prompt = f"""Responde solo con el contexto y cita el número. Si no está, di «no lo sé».
{contexto}
Pregunta: {pregunta}"""`,
    quiz: [
      { p: '¿Por qué el reranker no se aplica a todos los documentos?', o: ['Porque es menos preciso', 'Porque tiene que leer cada par pregunta y texto, y eso es lento', 'Porque solo funciona en inglés'], ok: 1, w: 'Se usa la búsqueda rápida para quedarse con unas decenas y el reranker para ordenarlas.' },
      { p: 'Tu RAG responde mal y el fragmento correcto no estaba en el contexto. ¿Qué revisas?', o: ['La temperatura', 'La búsqueda y los fragmentos', 'El tono del prompt'], ok: 1, w: 'El modelo no puede usar lo que no ha recibido.' }]
  });

  // ---------- 9. Multimodal ----------
  const IMG = {
    gato: '<rect width="96" height="96" fill="#8a6b3a"/><path d="M0 70h96v26H0z" fill="#5d4522"/><path d="M26 34l4-22 16 13h6l16-13 4 22c6 24-6 40-23 40S20 58 26 34z" fill="#2b2b30"/><path d="M31 18l10 8-9 5zM65 18l-10 8 9 5z" fill="#ef9db0"/><circle cx="39" cy="43" r="6" fill="#E3B95F"/><circle cx="59" cy="43" r="6" fill="#E3B95F"/><path d="M39 38v10M59 38v10" stroke="#111" stroke-width="3"/><path d="M45 54h8l-4 5z" fill="#ef9db0"/><path d="M36 57l-18-3M36 60l-18 4M62 57l18-3M62 60l18 4" stroke="#C8C8CE" stroke-width="1.5"/>',
    playa: '<rect width="96" height="50" fill="#8ec5e8"/><rect y="46" width="96" height="24" fill="#2f7fa8"/><path d="M0 66q24-8 48 0t48 0v30H0z" fill="#ecd7a0"/><circle cx="74" cy="20" r="11" fill="#ffd65a"/><path d="M34 82L30 40" stroke="#6b4a2a" stroke-width="4"/><path d="M6 46C12 18 48 16 54 42z" fill="#e2574c"/><path d="M20 44c1-14 6-20 10-22 6 3 9 10 10 20z" fill="#fff"/>',
    taza: '<rect width="96" height="96" fill="#dcd3c3"/><path d="M0 74h96v22H0z" fill="#a78a68"/><path d="M66 42h8c14 0 14 22 0 22h-8" fill="none" stroke="#c4574e" stroke-width="7"/><path d="M22 34h46v32c0 8-6 12-12 12H34c-6 0-12-4-12-12z" fill="#e2695f"/><ellipse cx="45" cy="34" rx="23" ry="6" fill="#4b2c1a"/><path d="M36 24c-5-6 5-9 0-16M52 24c-5-6 5-9 0-16" stroke="#fff" stroke-width="3" fill="none"/>',
    tren: '<rect width="96" height="96" fill="#a9c9d8"/><path d="M0 60l24-26 18 18 20-28 34 36z" fill="#6f9a7c"/><rect y="60" width="96" height="36" fill="#7d8a5c"/><path d="M0 80h96" stroke="#444" stroke-width="4"/><path d="M8 48h62c12 0 18 12 18 28H8z" fill="#eceff2"/><path d="M8 66h79v7H8z" fill="#3f63c9"/><path d="M16 53h10v9H16zM31 53h10v9H31zM46 53h10v9H46zM62 53h8c5 0 8 4 10 9H62z" fill="#22303a"/>'
  };
  const im = (k, w, vb = '0 0 96 96', r = 8) => `<svg viewBox="${vb}" style="width:${w};height:auto;border-radius:${r}px;overflow:hidden;display:block" aria-hidden="true">${IMG[k]}</svg>`;
  const parches = {
    t: 'Una imagen también se parte en trozos', p: 'El modelo de visión corta la imagen en cuadrados y los pone en fila, como si fueran palabras.', s: { n: 4, img: 'gato' },
    ctl: [rango('n', 'Parches por lado', 2, 8, 1), opciones('img', 'Imagen', Object.keys(IMG).map(k => [k, k]))],
    dibujar(s, W) {
      const n = s.n, d = 96 / n, c = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) c.push(im(s.img, '100%', `${x * d} ${y * d} ${d} ${d}`, 2));
      return { h: `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:20px;align-items:start"><div style="display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:3px">${c.join('')}</div><div style="display:flex;flex-wrap:wrap;gap:5px">${c.map((x, i) => `<div style="width:${W < 480 ? 20 : n > 5 ? 26 : 38}px">${x}</div>`).join('')}</div></div>`, say: `${n} × ${n} = <b>${n * n} «tokens» de imagen</b>. A diferencia de las palabras, no hay un vocabulario de parches: cada uno se transforma directamente en un vector.` };
    }, nota: 'El ViT original usa parches de 16 × 16 píxeles. Con una imagen de 224 × 224 salen 196.'
  };
  const PIE = { gato: 'un gato negro', playa: 'una sombrilla en la playa', taza: 'una taza de café', tren: 'un tren en el campo' }, K9 = Object.keys(IMG);
  const r9 = azar(5), RU = K9.map(() => K9.map(() => .15 + r9() * .3)), FI = K9.map((_, i) => K9.map((_, j) => i === j ? .9 + r9() * .06 : .04 + r9() * .12));
  const clip = {
    t: 'CLIP: imágenes y frases en el mismo espacio', p: 'Entrena y mira la diagonal. Cada foto debe acercarse a su descripción y alejarse de las demás.', s: { e: 10, q: 'gato' }, tween: ['e'],
    ctl: [boton('Entrenar', s => ({ e: s.e >= 10 ? 0 : Math.min(10, s.e + 5) }), true), rango('e', 'Entrenamiento', 0, 10, 1, v => num(v * 10) + ' %'), opciones('q', 'Buscar una imagen con texto', K9.map(k => [k, `«${PIE[k]}»`]))], nota: 'Similitudes inventadas para mostrar el objetivo del entrenamiento.',
    dibujar(s, W, r) {
      const M = K9.map((_, i) => K9.map((_, j) => mezcla(RU[i][j], FI[i][j], s.e / 10))), q = K9.indexOf(r.q), fila = M.map(f => f[q]), g = fila.indexOf(Math.max(...fila));
      let h = `<div style="display:grid;grid-template-columns:1.2fr repeat(4,1fr);gap:5px;font-size:${W < 460 ? 13 : 15}px;align-items:center"><span></span>${K9.map((k, j) => `<span style="text-align:center;line-height:1.2;${j === q ? 'color:var(--oro);font-weight:700' : ''}">${k}</span>`).join('')}`;
      K9.forEach((k, i) => { h += `<div style="max-width:92px;${i === g ? 'outline:3px solid var(--oro);border-radius:9px' : ''}">${im(k, '100%')}</div>` + M[i].map((v, j) => `<div style="background:rgb(143 184 168/${v});border-radius:8px;height:${Math.min(76, W * .15)}px;display:grid;place-items:center;font-weight:600;color:${v > .6 ? '#0b0b0b' : 'var(--ink)'};${j === q ? 'box-shadow:inset 0 0 0 2px var(--oro)' : ''}">${num(v, 2)}</div>`).join(''); });
      return { h: h + '</div>', say: `Al buscar «${PIE[r.q]}» devuelve <b>la imagen de ${K9[g]}</b>. ${g === q ? s.e > 6 ? 'Texto e imagen se comparan con el mismo coseno de siempre.' : 'Acierta por poco.' : 'Aún no está entrenado y falla.'}` };
    }
  };
  const BL = [['Imagen', 'Una foto cualquiera.'], ['ViT, congelado', 'Convierte la imagen en vectores. No se reentrena.'], ['Q-Former, se entrena', 'El puente. Resume lo visual en unos pocos vectores que se parecen a los de un texto.'], ['Capa lineal, se entrena', 'Ajusta el tamaño de esos vectores al que espera el LLM.'], ['LLM, congelado', 'Recibe los vectores como si fueran parte del prompt y escribe la descripción o la respuesta.']];
  CAPS.push({
    id: 'multimodal', nav: 'Imagen y texto', n: 9, titulo: 'Modelos que también miran',
    lead: 'Si una imagen se convierte en vectores, puede compararse con frases o entrar en un prompt. No hace falta inventar otra arquitectura.', figs: [parches, clip, {
      t: 'BLIP-2: enseñar a ver a un modelo que ya sabe hablar', p: 'Entrenar los dos modelos juntos costaría demasiado. Se entrena solo el puente. Toca cada pieza.', lado: false, s: { i: 2 },
      dibujar: s => ({ h: `<div class="flujo">${BL.map((b, i) => `<button type="button" class="paso" data-set="i=${i}" aria-pressed="${i === s.i}" style="${i === 2 || i === 3 ? 'background:#2d2614' : ''}"><b>${b[0].split(',')[0]}</b>${b[0].split(',')[1] || 'entrada'}</button>`).join('')}</div>`, say: BL[s.i][1] })
    }],
    clave: 'Un espacio de vectores compartido permite buscar fotos con palabras y palabras con fotos.',
    usado: [['ViT', 'Un Transformer que recibe parches en lugar de tokens.'], ['CLIP y OpenCLIP', 'Dos codificadores, uno de imagen y otro de texto, entrenados por contraste.'], ['Clasificar imágenes sin ejemplos', 'Se compara la foto con frases como «una foto de un gato».'], ['Preguntas sobre imágenes', 'La imagen entra como contexto y el modelo responde o la describe.']],
    ojo: 'Los autores prueban con una lámina de Rorschach. Que el modelo describa la mancha no es una evaluación psicológica: no la uses así con personas.',
    codigo: `from PIL import Image
from sentence_transformers import SentenceTransformer

clip = SentenceTransformer("clip-ViT-B-32")        <i># textos en inglés</i>
foto = clip.encode(Image.open("foto.jpg"))
frases = clip.encode(["a black cat", "a cup of coffee", "a train"])
print(clip.similarity(foto, frases))`,
    quiz: [
      { p: '¿Qué aprende CLIP al entrenarse?', o: ['A generar imágenes', 'A acercar cada imagen a su descripción', 'A leer texto dentro de las fotos'], ok: 1, w: 'Maximiza la similitud de las parejas correctas y reduce la de las incorrectas.' },
      { p: 'En BLIP-2, ¿qué parte se entrena?', o: ['El LLM', 'El modelo de visión', 'El puente entre los dos'], ok: 2, w: 'El ViT y el LLM quedan congelados. Solo se entrenan el Q-Former y la proyección.' }]
  });
}
