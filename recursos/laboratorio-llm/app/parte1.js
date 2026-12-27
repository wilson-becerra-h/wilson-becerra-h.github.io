// Parte I: cómo funciona un modelo de lenguaje (capítulos 1 a 3)
{
  // ---------- 1. Familias ----------
  const FR = ['La', 'niña', 'dejó', 'el', 'banco', 'del', 'parque'];
  const FAM = {
    bert: ['Codificador (BERT)', 'Lee en las dos direcciones. No escribe: convierte el texto en vectores para clasificar, buscar o agrupar.'],
    gpt: ['Decodificador (GPT)', 'Solo ve lo anterior, porque al escribir el futuro aún no existe. Sirve para generar texto.']
  };
  const familias = {
    t: '¿Qué puede ver cada palabra?', p: 'Elige un modelo y toca una palabra. Los arcos marcan a qué otras palabras puede atender.',
    s: { fam: 'bert', i: 4 }, ctl: [opciones('fam', 'Modelo', [['bert', 'BERT, lee'], ['gpt', 'GPT, escribe']])],
    aria: 'Frase con arcos de atención', nota: 'La regla de qué se puede mirar es exacta. No se muestran pesos.',
    dibujar(s, W) {
      const n = FR.length, c = W / n, y = Math.min(190, 60 + W * .2), g = 24, x0 = 0, my = y + 74, lado = Math.min(g, (W - 100) / n);
      let o = flecha;
      const ve = (i, j) => s.fam === 'bert' ? true : j <= i;
      FR.forEach((w, j) => {
        if (j !== s.i && ve(s.i, j)) { const a = c * (s.i + .5), b = c * (j + .5), h = Math.abs(a - b) * .42 + 18; o += `<path d="M${a} ${y - 24}C${a} ${y - 24 - h},${b} ${y - 24 - h},${b} ${y - 26}" fill="none" stroke="${j < s.i ? 'var(--sal)' : 'var(--azul)'}" stroke-width="3" marker-end="url(#fl)"/>`; }
      });
      FR.forEach((w, j) => {
        const act = j === s.i, op = ve(s.i, j) ? 1 : .3;
        o += `<g data-set="i=${j}" opacity="${op}" aria-label="${w}"><rect x="${c * j + 2}" y="${y - 20}" width="${c - 4}" height="44" rx="9" fill="${act ? 'var(--oro)' : 'var(--pan2)'}" stroke="var(--line)"/><text x="${c * (j + .5)}" y="${y + 7}" text-anchor="middle" style="font-size:${W < 460 ? 13 : 16}px;font-weight:600;fill:${act ? '#14120b' : 'var(--ink)'}">${w}</text></g>`;
      });
      o += `<text class="m" x="0" y="${my - 14}">Cada fila mira a sus columnas</text>`;
      FR.forEach((w, i) => { o += `<text x="58" y="${my + lado * i + lado * .72}" text-anchor="end" class="${i === s.i ? '' : 'm'}">${w}</text>`; FR.forEach((_, j) => o += `<rect x="${68 + lado * j}" y="${my + lado * i}" width="${lado - 3}" height="${lado - 3}" rx="4" fill="${ve(i, j) ? (i === s.i ? 'var(--oro)' : 'var(--sal)') : '#26262B'}"/>`); });
      const v = FR.filter((_, j) => j !== s.i && ve(s.i, j)).length;
      return { h: svg(W, my + lado * n + 4, o), say: `<b>${FAM[s.fam][0]}</b>. «${FR[s.i]}» ve ${v} de las otras ${n - 1} palabras. ${FAM[s.fam][1]}` };
    }
  };
  const HITOS = [
    ['Bolsa de palabras', 'Contar palabras', 'Un texto es una lista de recuentos. Es fácil de leer, pero «no me gusta, está bien» y «me gusta, no está bien» quedan casi iguales: se pierde el orden.'],
    ['2013 · word2vec', 'Vectores con significado', 'Las palabras que aparecen en contextos parecidos reciben vectores parecidos. Límite: «banco» tiene un único vector, sea asiento o entidad financiera.'],
    ['2014 · Atención', 'Mirar lo relevante', 'Al traducir, el modelo decide qué palabras de la entrada importan en cada momento, en vez de comprimir toda la frase en un solo vector.'],
    ['2017 · Transformer', 'Solo atención', 'Se prescinde de la recurrencia. Todas las palabras se procesan en paralelo, y eso permite entrenar mucho más rápido.'],
    ['2018 · BERT y GPT', 'Dos caminos', 'BERT se queda con el codificador, para representar. GPT se queda con el decodificador, para generar. GPT-1 tenía 117 millones de parámetros.'],
    ['2020 · GPT-3', 'La escala', 'De los 1.500 millones de parámetros de GPT-2 (2019) a 175.000 millones. El mismo diseño, mucho más grande, empieza a resolver tareas con solo pedírselas.'],
    ['2022 · ChatGPT', 'Seguir instrucciones', 'Al modelo que completa texto se le enseña a conversar y a preferir las respuestas que gustan a las personas. Es lo que verás en el capítulo 12.']
  ];
  CAPS.push({
    id: 'familias', nav: 'Dos familias', n: 1, titulo: 'Unos modelos leen y otros escriben',
    lead: 'Casi todo lo que harás con un LLM empieza por elegir entre un modelo que representa texto y otro que lo genera.',
    figs: [familias, {
      t: 'De contar palabras a conversar', p: 'Cada avance arregla un fallo del anterior. Toca un hito.', lado: false, s: { h: 1 },
      dibujar: s => ({ h: `<div class="flujo" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr))">${HITOS.map((x, i) => `<button type="button" class="paso" data-set="h=${i}" aria-pressed="${i === s.h}"><b>${x[1]}</b>${x[0]}</button>`).join('')}</div>`, say: HITOS[s.h][2] })
    }],
    clave: 'Si necesitas una etiqueta, una búsqueda o un grupo, usa un modelo que lee. Si necesitas texto nuevo, usa uno que escribe.',
    usado: [['Modelo de representación', 'Solo codificador, como BERT. Devuelve vectores.'], ['Modelo generativo', 'Solo decodificador, como GPT, Llama o Phi. Devuelve texto, token a token.'], ['Preentrenar y ajustar', 'Primero aprende el lenguaje con muchísimo texto. Después se adapta a una tarea con pocos datos.'], ['Ventana de contexto', 'El máximo de tokens que el modelo maneja a la vez, contando lo que le das y lo que escribe.']],
    ojo: 'Un modelo abierto se descarga y se ejecuta en tu equipo; uno cerrado se usa por API. Con datos sensibles, como respuestas de participantes, esa diferencia pesa más que el rendimiento.',
    codigo: `from transformers import pipeline

<i># Un modelo que escribe, ejecutado en tu equipo</i>
generador = pipeline("text-generation", model="microsoft/Phi-3-mini-4k-instruct")

mensajes = [{"role": "user", "content": "Explica qué es la fiabilidad en una frase."}]
print(generador(mensajes, max_new_tokens=80, return_full_text=False)[0]["generated_text"])`,
    quiz: [
      { p: 'Quieres agrupar 5.000 respuestas abiertas por su significado. ¿Qué tipo de modelo encaja mejor?', o: ['Uno de representación, que da vectores', 'Uno generativo, porque son más grandes', 'Cualquiera que tenga mucha ventana de contexto'], ok: 0, w: 'Para agrupar hacen falta vectores comparables, y eso es lo que produce un modelo de representación.' },
      { p: '¿Por qué GPT no mira las palabras de la derecha?', o: ['Para ahorrar memoria', 'Porque al generar todavía no existen', 'Porque solo entiende inglés'], ok: 1, w: 'Se entrena con la misma restricción con la que luego escribe: predecir lo siguiente con lo anterior.' }]
  });

  // ---------- 2. Tokens y embeddings ----------
  const CORPUS = `la ansiedad y la depresión son variables psicológicas que se miden con cuestionarios . la psicología mide variables que no se ven . un cuestionario mide la ansiedad con preguntas . una pregunta es un ítem . los ítems de un cuestionario miden la misma variable . la medición psicológica necesita fiabilidad y validez . la fiabilidad de la medición es la consistencia de las puntuaciones . la validez es la evidencia sobre la interpretación de las puntuaciones . las personas responden a las preguntas del cuestionario . la respuesta de la persona depende de su nivel . el modelo aprende de las respuestas de las personas . un modelo de lenguaje aprende de los textos . los textos tienen palabras y las palabras tienen partes . las partes de las palabras se repiten . la evaluación psicológica usa tests y cuestionarios . la puntuación de una persona en un test depende de la dificultad del ítem . la preocupación , la tensión y la emoción son partes de la ansiedad . la atención es una operación del modelo . la investigación usa la información de las evaluaciones .`;
  const FUS = 240, palabras = {};
  CORPUS.split(/\s+/).forEach(w => { const k = '▁' + w; palabras[k] = (palabras[k] || 0) + 1; });
  const fusiones = [], base = [...new Set(Object.keys(palabras).join(''))].sort();
  { // Entrenamiento BPE real: en cada paso se une el par más frecuente
    let P = Object.entries(palabras).map(([w, f]) => [[...w], f]);
    for (let k = 0; k < FUS; k++) {
      const c = new Map(); P.forEach(([a, f]) => { for (let i = 1; i < a.length; i++) { const q = a[i - 1] + '\u0000' + a[i]; c.set(q, (c.get(q) || 0) + f); } });
      let mejor = null, mf = 1; for (const [q, f] of c) if (f > mf) { mf = f; mejor = q; }
      if (!mejor) break;
      const [a, b] = mejor.split('\u0000'); fusiones.push([a, b, mf]);
      P = P.map(([t, f]) => [unir(t, a, b), f]);
    }
  }
  function unir(t, a, b) { const r = []; for (let i = 0; i < t.length; i++) if (t[i] === a && t[i + 1] === b) { r.push(a + b); i++; } else r.push(t[i]); return r; }
  const COL = ['#8FB8A8', '#E3B95F', '#9db4ef', '#ef9db0', '#E8E2D4'];
  function trocear(txt, modo, k) {
    const ws = txt.match(/[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu) || [];
    if (modo === 'palabras') return ws.map(w => palabras['▁' + w] ? [w, 'conocida'] : [w, '[UNK]']);
    if (modo === 'letras') return [...txt].map(c => [c === ' ' ? '␣' : c, '']);
    if (modo === 'bytes') return [...new TextEncoder().encode(txt)].map(b => [b.toString(16).toUpperCase().padStart(2, '0'), '']);
    const voc = new Map([...base, ...fusiones.slice(0, k).map(f => f[0] + f[1])].map((t, i) => [t, i]));
    return ws.flatMap(w => { let t = ['▁', ...w]; for (const [a, b] of fusiones.slice(0, k)) if (t.length > 1) t = unir(t, a, b); return t.map(x => [x, voc.has(x) ? voc.get(x) : '[UNK]']); });
  }
  const tokens = {
    t: 'Entrena un tokenizador', p: 'Escribe lo que quieras. El tokenizador empieza con letras sueltas y va uniendo el par que más se repite.',
    s: { txt: 'la psicometría mide la preocupación', modo: 'sub', k: 90 }, lado: true,
    ctl: [{ tipo: 'texto', k: 'txt', t: 'Tu texto', max: 160 }, opciones('modo', 'Cómo trocear', [['palabras', 'Palabras'], ['sub', 'Subpalabras'], ['letras', 'Letras'], ['bytes', 'Bytes']]), rango('k', 'Uniones aprendidas', 0, fusiones.length, 1)],
    nota: 'El algoritmo es BPE de verdad, entrenado en tu navegador con un texto de unas 190 palabras. Un modelo real usa miles de millones y entre 30.000 y 200.000 tokens. El signo ▁ marca inicio de palabra.',
    dibujar(s) {
      const t = trocear(s.txt, s.modo, s.k), u = t.filter(x => x[1] === '[UNK]').length, f = fusiones[s.k - 1];
      const say = { palabras: u ? `<b>${u} ${u === 1 ? 'palabra desconocida' : 'palabras desconocidas'}</b>. Con palabras enteras, todo lo que no salió en el entrenamiento se pierde.` : 'Todas las palabras estaban en el entrenamiento. Prueba a escribir una nueva.', letras: 'Nunca hay letras desconocidas, pero la secuencia se alarga y el modelo gasta contexto en deletrear.', bytes: 'Cualquier texto se puede escribir en bytes, incluso emojis. Las tildes ocupan dos, y la secuencia crece todavía más.', sub: f ? `Última unión: «${esc(f[0])}» + «${esc(f[1])}», un par que aparecía ${f[2]} veces. Lo frecuente queda entero y lo raro se parte en trozos conocidos.` : 'Sin uniones, cada letra es un token. Sube el control y mira cómo se forman trozos.' }[s.modo];
      return { h: `<div class="chips" style="margin-bottom:18px">${t.map(([a, b], i) => `<span class="chip" style="background:${b === '[UNK]' ? 'transparent' : COL[i % 5]};color:${b === '[UNK]' ? 'var(--rosa)' : '#111'};border-color:${b === '[UNK]' ? 'var(--rosa)' : 'transparent'}">${esc(a)}${b === '' ? '' : `<small>${b}</small>`}</span>`).join('') || 'Escribe algo.'}</div>` + nums([['Tokens', t.length], ['Caracteres', [...s.txt].length], ['Caracteres por token', t.length ? num([...s.txt].length / t.length, 1) : '0']]), say };
    }
  };
  const DIM = ['emoción', 'cuerpo', 'medida', 'estudio', 'animal'];
  const VEC = { ansiedad: [.95, .45, .1, .2, 0], miedo: [.9, .4, 0, .05, .15], alegría: [.85, .15, 0, .1, .05], test: [.1, 0, .95, .6, 0], cuestionario: [.1, 0, .9, .5, 0], termómetro: [0, .5, .9, .05, 0], examen: [.35, 0, .6, .95, 0], profesora: [.15, .1, .15, .9, .05], gato: [.15, .4, 0, 0, .95], perro: [.25, .4, 0, 0, .92] };
  const vecs = {
    t: 'El significado como dirección', p: 'Cada palabra es una lista de números. Elige dos y mira el ángulo que forman.',
    s: { a: 'ansiedad', b: 'miedo', turno: 'b' }, lado: false,
    tocar: (k, w, s) => w === s.a || w === s.b ? {} : ({ [s.turno]: w, turno: s.turno === 'a' ? 'b' : 'a' }),
    nota: 'Aquí hay 5 dimensiones con nombre y valores inventados. En un modelo real hay cientos o miles y ninguna tiene un nombre legible. El coseno sí se calcula.',
    dibujar(s, W) {
      const A = VEC[s.a], B = VEC[s.b], c = coseno(A, B), ang = Math.acos(tope(c, -1, 1)), g = Math.min(W, W > 760 ? 330 : 420), R = g * .78, x = 24, y = g * .8, a0 = -.12;
      const pt = (t, r = R) => [x + r * Math.cos(t), y - r * Math.sin(t)], p1 = pt(a0 * -1), p2 = pt(ang + .12), q1 = pt(.12, R * .3), q2 = pt(ang + .12, R * .3);
      const f = `<div>${svg(g, y + 24, flecha + `<path d="M${x} ${y}L${q1}A${R * .3} ${R * .3} 0 0 0 ${q2}Z" fill="var(--oro)" opacity=".28"/><g stroke-width="5" stroke-linecap="round"><path d="M${x} ${y}L${p1}" stroke="var(--sal)" marker-end="url(#fl)"/><path d="M${x} ${y}L${p2}" stroke="var(--azul)" marker-end="url(#fl)"/></g><text x="${p1[0]}" y="${p1[1] + 26}" text-anchor="middle" font-weight="700">${s.a}</text><text x="${Math.min(p2[0] + 8, g - 90)}" y="${p2[1] - 8}" font-weight="700">${s.b}</text>`)}</div>`;
      const tira = (w, col) => `<div><h3>${w}</h3><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin-top:6px">${VEC[w].map((v, i) => `<div style="text-align:center;font-size:13px"><div style="height:34px;border-radius:6px;background:${col};opacity:${.12 + v * .88}"></div>${num(v, 2)}<br><span style="color:var(--mut)">${DIM[i]}</span></div>`).join('')}</div></div>`;
      const vec = Object.keys(VEC).filter(w => w !== s.a).map(w => [w, coseno(A, VEC[w])]).sort((p, q) => q[1] - p[1]).slice(0, 4);
      return {
        h: `<div class="chips" style="margin-bottom:16px">${Object.keys(VEC).map(w => `<button type="button" class="chip" data-set="w=${w}" aria-pressed="${w === s.a || w === s.b}">${w}</button>`).join('')}</div><div style="display:grid;gap:20px 36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start">${f}<div style="display:grid;gap:14px">${tira(s.a, 'var(--sal)')}${tira(s.b, 'var(--azul)')}</div><div><h3 style="margin-bottom:10px">Lo más cercano a «${s.a}»</h3><div class="barras">${vec.map(([w, v]) => barra(w, v, 1, num(v, 2), w === s.b ? 'top' : '')).join('')}</div></div></div>`,
        say: `Similitud coseno: <b>${num(c, 2)}</b>, un ángulo de ${num(ang * 180 / Math.PI)}°. ${c > .85 ? 'Apuntan casi al mismo sitio: significan cosas parecidas.' : c > .5 ? 'Comparten parte del significado.' : 'Direcciones muy distintas: poco en común.'}`
      };
    }
  };
  CAPS.push({
    id: 'tokens', nav: 'Tokens y vectores', n: 2, titulo: 'El modelo no lee palabras, lee números',
    lead: 'Primero se parte el texto en trozos, los tokens. Después cada trozo se cambia por un vector que guarda su significado.',
    figs: [tokens, vecs],
    clave: 'Token es la unidad que el modelo lee y que tú pagas. Embedding es el vector que permite comparar significados.',
    usado: [['Subpalabras (BPE)', 'El método más habitual en los modelos generativos. Reparte bien lo frecuente y lo raro.'], ['Tokens especiales', 'Marcan inicio, fin, relleno o quién habla: [CLS], [SEP], &lt;|user|&gt;.'], ['Embedding contextual', 'El vector de «banco» cambia según la frase. Es lo que añade un Transformer frente a word2vec.'], ['Embedding de texto', 'Un solo vector para una frase o un párrafo. Es la pieza que más se reutiliza: clasificar, agrupar y buscar.']],
    probar: ['Pon «Palabras» y escribe un término técnico. Verás aparecer [UNK].', 'En «Subpalabras», baja a 0 y sube despacio: «la» y «de» se forman enseguida porque son lo que más se repite.', 'Compara «ansiedad» con «termómetro»: comparten cuerpo, pero apuntan a sitios distintos.'],
    ojo: 'Cada modelo va atado a su tokenizador. El mismo texto en español suele gastar más tokens que en inglés, así que cuenta los tokens antes de calcular costes.',
    codigo: `from transformers import AutoTokenizer
from sentence_transformers import SentenceTransformer

tok = AutoTokenizer.from_pretrained("microsoft/Phi-3-mini-4k-instruct")
print(tok.tokenize("la psicometría mide la preocupación"))

<i># Un vector por frase, con un modelo que entiende español</i>
modelo = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
v = modelo.encode(["Me cuesta dormir", "Paso la noche en vela"])
print(modelo.similarity(v[0], v[1]))`,
    quiz: [
      { p: '¿Qué gana un tokenizador de subpalabras frente a uno de palabras enteras?', o: ['Que el texto ocupa menos en disco', 'Que puede representar palabras que nunca vio', 'Que no necesita entrenarse'], ok: 1, w: 'Una palabra nueva se parte en trozos conocidos en lugar de convertirse en [UNK].' },
      { p: 'Dos frases tienen un coseno de 0,95. ¿Qué indica?', o: ['Que tienen casi las mismas palabras', 'Que sus vectores apuntan casi en la misma dirección', 'Que una es la traducción de la otra'], ok: 1, w: 'El coseno mide el ángulo entre los vectores. Pueden compartir significado sin compartir palabras.' }]
  });

  // ---------- 3. Transformer ----------
  const PAL = ['Un', 'test', 'es', 'válido', 'si', 'mide', 'lo', 'que', 'pretende', 'medir', '.'], P0 = 7;
  const bucle = {
    t: 'Un token cada vez, y vuelta a empezar', p: 'Cada columna es un token que atraviesa todos los bloques. Genera el texto y cuenta el trabajo.',
    s: { g: 1, kv: 'no' }, tween: [], ctl: [animar('Generar', 'g', 4, 1000), rango('g', 'Tokens generados', 0, 4, 1), opciones('kv', 'Caché de claves y valores', [['no', 'Sin caché'], ['si', 'Con caché']])],
    nota: 'El recuento de columnas es exacto. En la prueba del libro, generar 100 tokens en una GPU T4 bajó de 21,8 a 4,5 segundos al activar la caché.',
    dibujar(s, W) {
      const n = P0 + s.g, c = Math.min(62, W / 11), B = 4, bh = 30, y0 = 26, yb = y0 + B * (bh + 10), H = yb + 118; let o = flecha;
      for (let b = 0; b < B; b++) o += `<rect x="0" y="${y0 + b * (bh + 10)}" width="${c * 11}" height="${bh}" rx="8" fill="var(--pan2)" stroke="var(--line)"/>`;
      let tot = 0; for (let i = 0; i <= s.g; i++) tot += s.kv === 'si' && i ? 1 : P0 + i;
      for (let j = 0; j < n; j++) {
        const x = c * (j + .5), u = j === n - 1, act = s.kv === 'no' || u || !s.g;
        o += `<path d="M${x} ${yb + 4}V${u ? 8 : y0 + 6}" stroke="${u ? 'var(--oro)' : act ? 'var(--sal)' : '#4a4a53'}" stroke-width="${u ? 5 : 3}" ${act ? '' : 'stroke-dasharray="3 5"'} ${u ? 'marker-end="url(#fl)"' : ''}/>`;
        o += `<text transform="translate(${x + 5} ${yb + 20}) rotate(-58)" text-anchor="end" style="font-weight:${j >= P0 ? 700 : 400};${j >= P0 ? 'fill:var(--oro)' : ''}">${PAL[j]}</text>`;
      }
      const sig = PAL[n];
      return { h: svg(W, H, o) + nums([['Columnas calculadas ahora', s.kv === 'si' && s.g ? 1 : n], ['En total', tot]]), say: sig && s.g < 4 ? `Solo la última columna decide el siguiente token. Con ${n} tokens, el modelo propone <b>«${sig}»</b>, lo añade al final y repite.` : `Texto completo. ${s.kv === 'si' ? 'Con caché, tras la primera pasada solo se calcula una columna por token.' : 'Sin caché se han recalculado columnas que ya se conocían. Prueba a activarla.'}` };
    }
  };
  const FA = ['El', 'animal', 'no', 'cruzó', 'la', 'calle', 'porque', 'estaba'];
  const CLA = [[.1, 0, .1], [2.6, .3, .2], [0, 0, .2], [.3, .4, .5], [0, .3, .2], [.3, 2.6, .3], [0, 0, .7], [.4, .4, 2.6]];
  const CON = { cansado: [1.5, .1, .1], mojada: [.1, 1.5, .1] };
  const atencion = {
    t: 'La atención, en tres pasos', p: 'La última palabra pregunta a las anteriores quién le importa. Cambia el final de la frase y mira cómo cambia la respuesta.',
    s: { fin: 'cansado', cab: 'ref', et: 2 }, tween: ['et'],
    ctl: [opciones('fin', 'La frase termina en', [['cansado', '… cansado'], ['mojada', '… mojada']]), opciones('cab', 'Cabeza de atención', [['ref', '¿De quién se habla?'], ['cerca', '¿Qué va justo antes?']]), opciones('et', 'Paso', [[0, '1. Puntuar'], [1, '2. Repartir'], [2, '3. Combinar']])],
    nota: 'Las consultas y claves son vectores de 3 números inventados. El producto, el softmax y la mezcla se calculan.',
    dibujar(s, W, r) {
      const q = s.cab === 'ref' ? CON[s.fin] : [.1, .1, 1.5], z = CLA.map(k => punto(q, k)), p = softmax(z), n = FA.length, m = Math.max(...z);
      const lab = 86, bw = W - lab - 66, f = 30, yy = 14, X = W - 26; let o = '';
      FA.forEach((w, i) => {
        const y = yy + f * i, t = tope(s.et), v = mezcla(z[i] / m, p[i], t), top = p[i] === Math.max(...p), col = top ? 'var(--oro)' : 'var(--sal)';
        o += `<text x="${lab - 10}" y="${y + 17}" text-anchor="end" style="font-size:15px;font-weight:${top ? 700 : 400}">${w}</text><rect x="${lab}" y="${y + 3}" width="${Math.max(2, bw * .72 * v)}" height="20" rx="5" fill="${col}"/>`;
        o += `<text x="${lab + bw * .72 * v + 8}" y="${y + 18}">${r.et === 0 ? num(z[i], 1) : pct(p[i])}</text>`;
        const c = tope(s.et - 1); if (c > 0) o += `<path d="M${lab + bw * .72 * v + 48} ${y + 13}C${X - 30} ${y + 13},${X} ${y + 30},${X} ${yy + f * n + 6}" fill="none" stroke="${col}" stroke-width="${Math.max(.6, p[i] * 16)}" opacity="${c * .75}"/>`;
      });
      const yo = yy + f * n + 8, tw = 104; let ac = 0; const ord = FA.map((w, i) => [w, p[i]]).sort((a, b) => b[1] - a[1]);
      o += `<rect x="${W - tw}" y="${yo}" width="${tw}" height="40" rx="9" fill="var(--oro)"/><text x="${W - tw / 2}" y="${yo + 26}" text-anchor="middle" style="fill:#14120b;font-weight:700;font-size:16px">${s.fin}</text>`;
      return { h: svg(W, yo + 46, o), say: [`Se multiplica la <b>consulta</b> de «${s.fin}» por la <b>clave</b> de cada palabra. A más puntuación, más relevante.`, 'El softmax convierte las puntuaciones en un reparto que suma 100 %.', `Se suman los <b>valores</b> según ese reparto. El nuevo vector de «${s.fin}» lleva sobre todo información de <b>«${ord[0][0]}»</b> (${pct(ord[0][1])}).`][r.et] };
    }
  };
  const grupos = {
    t: 'Por qué los modelos nuevos comparten claves', p: 'Cada cabeza hace su propia pregunta. Las claves y los valores, que son lo que ocupa la caché, se pueden compartir.',
    s: { g: 2 }, tween: [], ctl: [opciones('g', 'Juegos de claves y valores para 8 cabezas', [[8, '8 · multicabeza'], [4, '4 · agrupada'], [2, '2 · agrupada'], [1, '1 · multiconsulta']])],
    dibujar(s, W) {
      const c = W / 8, k = W / s.g; let o = '';
      for (let i = 0; i < 8; i++) { const gi = Math.floor(i / (8 / s.g)), x = c * (i + .5), x2 = k * (gi + .5); o += `<path d="M${x} 48C${x} 85,${x2} 75,${x2} 112" stroke="var(--sal)" stroke-width="3" fill="none"/><circle cx="${x}" cy="30" r="${Math.min(19, c * .42)}" fill="var(--sal)"/><text x="${x}" y="35" text-anchor="middle" style="fill:#111;font-weight:700">Q${i + 1}</text>`; }
      for (let i = 0; i < s.g; i++) { const w = Math.min(84, k - 4), x = k * (i + .5); o += `<rect x="${x - w / 2}" y="112" width="${w}" height="38" rx="8" fill="var(--oro)"/><text x="${x}" y="136" text-anchor="middle" style="fill:#14120b;font-weight:700">${w < 50 ? 'KV' : 'K y V'}</text>`; }
      return { h: svg(W, 156, o), say: `La caché ocupa <b>${s.g === 8 ? 'el máximo' : s.g === 1 ? 'la octava parte' : s.g === 4 ? 'la mitad' : 'la cuarta parte'}</b>. ${s.g === 8 ? 'Es el diseño original de 2017.' : s.g === 1 ? 'Es lo más ligero, aunque en modelos grandes puede costar calidad.' : 'Es el punto medio que usan modelos como Llama 3.'}` };
    }
  };
  // ---------- Anatomía: dónde están los parámetros ----------
  const ARQ = { mini: ['Mini-GPT', { V: 60, d: 48, L: 3, h: 4, kv: 4, f: 192, glu: 0, at: 1, bias: 1 }], gpt2: ['GPT-2 pequeño', { V: 50257, d: 768, L: 12, h: 12, kv: 12, f: 3072, glu: 0, at: 1, bias: 2, pos: 1024 }], phi: ['Phi-3-mini', { V: 32064, d: 3072, L: 32, h: 32, kv: 32, f: 8192, glu: 1, at: 0 }], llama: ['Llama 3 8B', { V: 128256, d: 4096, L: 32, h: 32, kv: 8, f: 14336, glu: 1, at: 0 }], gpt3: ['GPT-3', { V: 50257, d: 12288, L: 96, h: 96, kv: 96, f: 49152, glu: 0, at: 1, bias: 2, pos: 2048 }] };
  const grande = x => x >= 1e9 ? num(x / 1e9, x < 1e10 ? 2 : 0) + ' mil M' : x >= 1e6 ? num(x / 1e6, x < 1e7 ? 1 : 0) + ' M' : num(x);
  const PIEZA = {
    emb: ['Embeddings', m => `Una tabla de ${num(m.V)} filas por ${num(m.d)} columnas. Cada token toma su fila.`], at: ['Atención', m => `${m.h} cabezas de ${m.d / m.h} números. Cuatro matrices, Q, K, V y salida, mueven información entre palabras.${m.kv < m.h ? ` Claves y valores se comparten: ${m.kv} juegos.` : ''}`],
    mlp: ['Red neuronal', m => `Cada palabra, por separado, se ensancha de ${num(m.d)} a ${num(m.f)} números, pasa por la activación y vuelve.${m.glu ? ' Usa tres matrices: una hace de compuerta.' : ''}`], sal: ['Salida', m => m.at ? 'Reutiliza la tabla de embeddings, así que no añade parámetros.' : `Otra matriz de ${num(m.d)} por ${num(m.V)} que puntúa cada token posible.`]
  };
  const anatomia = {
    t: 'Abre el modelo: capas y parámetros', p: 'Elige un modelo y toca una pieza. El bloque central se repite tantas veces como capas tenga.',
    s: { m: 'llama', z: 'mlp' }, ctl: [opciones('m', 'Modelo', Object.entries(ARQ).map(([k, v]) => [k, v[0]]))],
    nota: 'Recuento hecho aquí a partir de la configuración pública de cada modelo. En Mini-GPT, Phi-3 y Llama 3 la posición se codifica girando los vectores y no gasta parámetros.', aria: 'Diagrama de un Transformer con sus piezas y parámetros',
    dibujar(s, W) {
      const m = ARQ[s.m][1], b = m.bias || 0, N = { emb: m.V * m.d + (m.pos || 0) * m.d, at: m.L * (2 * m.d * m.d + 2 * m.d * m.d * m.kv / m.h + (b === 2 ? 4 * m.d : 0) + m.d), mlp: m.L * ((m.glu ? 3 : 2) * m.d * m.f + (b ? m.f + m.d : 0) + m.d), sal: (m.at ? 0 : m.V * m.d) + m.d };
      if (b === 2) { N.at += m.L * m.d; N.mlp += m.L * m.d; N.sal += m.d; } const T = suma(Object.values(N));
      const w = Math.min(W, 460), pz = (k, y, h, x = 0, ww = w) => `<g data-set="z=${k}" aria-label="${PIEZA[k][0]}"><rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="10" fill="${s.z === k ? 'var(--oro)' : '#2f473f'}"/><text x="${x + 16}" y="${y + h / 2 + 6}" style="font-weight:700;font-size:16px;${s.z === k ? 'fill:#14120b' : ''}">${PIEZA[k][0]}</text><text x="${x + ww - 14}" y="${y + h / 2 + 5}" text-anchor="end" style="${s.z === k ? 'fill:#14120b' : ''}">${N[k] ? pct(N[k] / T, N[k] / T < .01 ? 2 : 0) : '0'}</text></g>`;
      const n = Math.min(m.L, 6), y0 = 62, bh = 150; let o = flecha + pz('sal', 0, 42);
      for (let i = n - 1; i >= 0; i--) o += `<rect x="${i * 5}" y="${y0 + i * 5}" width="${w - (n - 1) * 5}" height="${bh}" rx="14" fill="var(--pan2)" stroke="#55555f"/>`;
      const bw = w - (n - 1) * 5 - 60; o += `<text x="16" y="${y0 + 24}" style="font-weight:600">Bloque × ${m.L}</text>` + pz('mlp', y0 + 36, 42, 16, bw) + pz('at', y0 + 92, 42, 16, bw);
      const rx = 16 + bw + 18; [[36, 78], [92, 134]].forEach(([a, c]) => o += `<path d="M${16 + bw / 2} ${y0 + c + 6}H${rx}V${y0 + a - 6}H${16 + bw / 2 + 8}" fill="none" stroke="var(--azul)" stroke-width="2.5" marker-end="url(#fl)"/>`);
      const ye = y0 + bh + n * 5 + 14; o += pz('emb', ye, 42);
      return { h: `<svg viewBox="0 0 ${w} ${ye + 44}" style="max-width:${w}px">${o}</svg><div style="margin-top:16px">${nums([['Parámetros', grande(T)], ['Capas', m.L], ['Tamaño del vector', num(m.d)], ['Vocabulario', num(m.V)]])}</div>`, say: `<b>${PIEZA[s.z][0]}</b>, ${grande(N[s.z])}. ${PIEZA[s.z][1](m)} La línea azul es la conexión residual: suma lo nuevo a lo que ya había.` };
    }
  };
  CAPS.push({
    id: 'transformer', nav: 'Transformer', n: 3, titulo: 'Por dentro: predecir, añadir y repetir',
    lead: 'Un LLM solo hace una cosa: calcular qué token viene después. La atención es lo que le permite hacerlo teniendo en cuenta todo lo anterior.',
    figs: [bucle, atencion, anatomia, grupos],
    clave: 'La atención puntúa qué palabras importan y mezcla su información. Todo lo demás son formas de hacerlo mejor o más rápido.',
    usado: [['Tres piezas', 'Tokenizador, pila de bloques Transformer y cabeza de lenguaje, que da una probabilidad a cada token del vocabulario.'], ['Dos partes por bloque', 'La atención trae contexto. La red neuronal guarda gran parte de lo aprendido.'], ['Consulta, clave y valor', 'Lo que busco, cómo se anuncia cada palabra y qué información aporta.'], ['Posición (RoPE)', 'Gira consultas y claves según su lugar, para que el modelo distinga el orden.']],
    probar: ['Genera los 4 tokens sin caché y apunta el total. Repite con caché.', 'En la atención, cambia «cansado» por «mojada» sin tocar nada más.', 'Pasa a la otra cabeza: ahora atiende a la palabra anterior, sea cual sea el final.'],
    ojo: 'Los pesos de atención ayudan a entender el mecanismo, pero no son una explicación fiable de por qué el modelo respondió algo.',
    codigo: `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

nombre = "microsoft/Phi-3-mini-4k-instruct"
tok = AutoTokenizer.from_pretrained(nombre)
modelo = AutoModelForCausalLM.from_pretrained(nombre)

x = tok("Un test es válido si mide lo que", return_tensors="pt")
with torch.no_grad():
    logits = modelo(**x).logits[0, -1]        <i># solo la última columna</i>
p = logits.softmax(-1).topk(5)
for prob, i in zip(p.values, p.indices):
    print(f"{prob:.2f}", tok.decode(i))`,
    quiz: [
      { p: '¿Qué evita recalcular la caché de claves y valores?', o: ['Los tokens anteriores, que ya se procesaron', 'El softmax final', 'La tokenización del prompt'], ok: 0, w: 'Las claves y los valores de los tokens previos no cambian, así que basta con procesar el nuevo.' },
      { p: 'En la atención, ¿qué hace el softmax?', o: ['Elige la palabra con más puntuación', 'Convierte las puntuaciones en pesos que suman 1', 'Elimina las palabras vacías'], ok: 1, w: 'No elige una sola: reparte el peso, y luego los valores se suman con ese reparto.' }]
  });
}
