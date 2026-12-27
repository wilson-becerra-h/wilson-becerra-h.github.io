// Parte III: entrenar y ajustar (capítulos 10 a 12)
{
  // ---------- 10. Embeddings propios ----------
  const PAR = [['¿Qué es la fiabilidad?', 'Consistencia al medir'], ['¿Qué es la validez?', 'Pruebas para interpretar'], ['¿Qué es un baremo?', 'Tabla del grupo normativo'], ['¿Qué es un ítem?', 'Cada pregunta del test']];
  const N10 = 40, INI = [[.3, 1.5, 2.3, 4.6], [2.6, 5.6, .9, 3.6]];
  const TRA = (() => { // descenso de gradiente real sobre ángulos, con la pérdida de negativos múltiples
    let q = [...INI[0]], d = [...INI[1]]; const out = [];
    const per = (q, d) => suma(q.map((a, i) => { const p = softmax(d.map(b => Math.cos(a - b) * 4)); return -Math.log(p[i]); })) / 4;
    for (let t = 0; t <= N10; t++) {
      out.push([[...q], [...d], per(q, d)]); const h = 1e-4, l = per(q, d);
      const gq = q.map((_, i) => { const z = [...q]; z[i] += h; return (per(z, d) - l) / h; }), gd = d.map((_, i) => { const z = [...d]; z[i] += h; return (per(q, z) - l) / h; });
      q = q.map((x, i) => x - .22 * gq[i]); d = d.map((x, i) => x - .22 * gd[i]);
    }
    return out;
  })();
  const C10 = ['#8FB8A8', '#E3B95F', '#7d9dea', '#ea6a86'];
  const contraste = {
    t: 'Acercar lo que va junto, separar lo demás', p: 'Cada color es una pregunta (círculo) y su respuesta (cuadrado). Entrena y mira cómo se buscan.', s: { t: 0, i: 0 }, tween: ['t'],
    ctl: [boton('Entrenar', s => ({ t: s.t >= N10 ? 0 : N10 }), true), rango('t', 'Pasos de entrenamiento', 0, N10, 1)], nota: 'Cuatro parejas en un círculo, colocadas al azar. El entrenamiento es real: descenso de gradiente con la pérdida de negativos múltiples (MNR).',
    dibujar(s, W, r) {
      const f = Math.floor(s.t), u = s.t - f, A = TRA[f], B = TRA[Math.min(N10, f + 1)], g = [0, 1].map(k => A[k].map((x, i) => mezcla(x, B[k][i], u)));
      const H = Math.min(380, W * .9), cx = W / 2, cy = H / 2, R = H / 2 - 26, pt = a => [cx + R * Math.cos(a), cy - R * Math.sin(a)]; let o = flecha + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--pan2)" stroke="var(--line)" stroke-width="2"/>`;
      PAR.forEach((_, i) => { const a = pt(g[0][i]), b = pt(g[1][i]), on = i === r.i; if (on) g[1].forEach((x, j) => { if (j !== i) o += `<path d="M${a}L${pt(x)}" stroke="#74747e" stroke-dasharray="4 5" stroke-width="2"/>`; }); o += `<path d="M${a}L${b}" stroke="${C10[i]}" stroke-width="${on ? 5 : 2.5}" opacity="${on ? 1 : .6}"/>`; });
      PAR.forEach((_, i) => { const a = pt(g[0][i]), b = pt(g[1][i]); o += `<g data-set="i=${i}" aria-label="${PAR[i][0]}"><circle cx="${a[0]}" cy="${a[1]}" r="14" fill="${C10[i]}" stroke="#000" stroke-width="2"/></g><g data-set="i=${i}" aria-label="${PAR[i][1]}"><rect x="${b[0] - 12}" y="${b[1] - 12}" width="24" height="24" rx="4" fill="${C10[i]}" stroke="#000" stroke-width="2"/></g>`; });
      const c = Math.cos(TRA[r.t][0][r.i] - TRA[r.t][1][r.i]), ng = Math.max(...TRA[r.t][1].map((x, j) => j === r.i ? -2 : Math.cos(TRA[r.t][0][r.i] - x)));
      return { h: svg(W, H, o) + `<div style="margin-top:12px">${nums([['Pérdida', num(TRA[r.t][2], 2)], ['Coseno con su respuesta', num(c, 2)], ['Con la ajena más próxima', num(ng, 2)]])}</div>`, say: `<b>${PAR[r.i][0]}</b> con «${PAR[r.i][1].toLowerCase()}». Las líneas discontinuas son sus negativos: las respuestas de las otras parejas del lote.` };
    }
  };
  const cruce = {
    t: 'Leer juntos o por separado', p: 'Para encontrar la pareja más parecida en una colección, ¿cuántas veces hay que usar el modelo?', s: { n: 4 }, ctl: [rango('n', 'Frases en la colección', 1, 5, 1, v => num(10 ** v))],
    dibujar(s) {
      const n = 10 ** s.n, c = n * (n - 1) / 2, L = Math.log10(10 ** 5 * (10 ** 5 - 1) / 2);
      return { h: `<div class="dos" style="gap:16px"><div class="paso"><b>Cross-encoder</b>Lee las dos frases a la vez y da una nota. Más preciso, sin vectores reutilizables.</div><div class="paso"><b>Bi-encoder (SBERT)</b>Lee cada frase una vez y guarda su vector. Comparar vectores es casi gratis.</div></div><div class="barras" style="margin-top:18px">${barra('Cross-encoder: n(n − 1) / 2', Math.log10(c), L, num(c))}${barra('Bi-encoder: n', Math.log10(n), L, num(n), 'top')}</div>`, say: `Con ${num(n)} frases, el bi-encoder usa el modelo <b>${num(c / n, n === 10 ? 1 : 0)} veces menos</b>. Por eso uno busca y el otro reordena.` };
    }, nota: 'Barras en escala logarítmica. El recuento es exacto.'
  };
  const NEG = [['Fácil', 'El parque abre a las ocho.', 'Se descarta sin pensar. Al principio sirve; después no enseña nada.'], ['Intermedio', 'Ámsterdam tiene más de mil puentes.', 'Habla de la ciudad, pero no de su población.'], ['Difícil', 'Róterdam tiene unos 650.000 habitantes.', 'Tema y forma correctos, respuesta equivocada. Es el que más enseña.']];
  CAPS.push({
    id: 'contraste', nav: 'Entrenar vectores', n: 10, titulo: 'Enseñar a un modelo qué se parece a qué',
    lead: 'Un modelo de embeddings aprende por contraste: ve parejas que van juntas y parejas que no, y mueve los vectores hasta distinguirlas.', figs: [contraste, cruce, {
      t: 'Los mejores contraejemplos son los difíciles', p: 'Pregunta: <strong>¿Cuánta gente vive en Ámsterdam?</strong> Toca cada respuesta incorrecta.', lado: false, s: { i: 2 },
      dibujar: s => ({ h: `<div class="flujo">${NEG.map((n, i) => `<button type="button" class="paso" data-set="i=${i}" aria-pressed="${i === s.i}"><b>${n[0]}</b>${n[1]}</button>`).join('')}</div>`, say: NEG[s.i][2] })
    }],
    clave: 'La calidad de los pares importa más que el tamaño del modelo. Ajustar uno existente casi siempre gana a crear uno nuevo.',
    usado: [['Pérdida MNR', 'Solo pide parejas correctas. Usa como negativos las demás del lote, así que un lote grande ayuda.'], ['Pérdida de coseno', 'Para parejas con una nota de similitud entre 0 y 1.'], ['SBERT aumentado', 'Un cross-encoder entrenado con pocos datos buenos etiqueta muchos más.'], ['TSDAE', 'Sin etiquetas: quita palabras y aprende a reconstruir la frase. Útil para adaptarse a un dominio.']],
    ojo: 'Si dos parejas del mismo lote significan lo mismo, la pérdida MNR las separa por error. Quita duplicados antes de entrenar.',
    codigo: `from datasets import Dataset
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
from sentence_transformers.losses import MultipleNegativesRankingLoss

modelo = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
<i># preguntas y respuestas: dos listas emparejadas</i>
datos = Dataset.from_dict({"anchor": preguntas, "positive": respuestas})

SentenceTransformerTrainer(
    model=modelo,
    train_dataset=datos,
    loss=MultipleNegativesRankingLoss(modelo),
).train()`,
    quiz: [
      { p: 'Con la pérdida MNR, ¿de dónde salen los negativos?', o: ['Hay que escribirlos a mano', 'De las otras parejas del mismo lote', 'De un diccionario'], ok: 1, w: 'La respuesta de una pareja sirve como respuesta incorrecta para las demás.' },
      { p: 'Buscas en 100.000 documentos. ¿Qué usas primero?', o: ['Bi-encoder', 'Cross-encoder', 'Un LLM generativo'], ok: 0, w: 'Los vectores ya están calculados y la comparación es inmediata. Luego puedes reordenar con un cross-encoder.' }]
  });

  // ---------- 11. Ajustar BERT ----------
  const EMB = 22665216, BLO = 7087872, POO = 590592, CAB = 1538, TOT = EMB + 12 * BLO + POO + CAB;
  const congelar = {
    t: '¿Cuánto hay que reentrenar?', p: 'BERT base tiene 12 bloques. Congela los primeros y mira cuántos parámetros quedan por aprender.', s: { c: 10 }, tween: [],
    ctl: [rango('c', 'Bloques congelados', 0, 12, 1), { ...opciones('c', 'Casos que prueban los autores', [[0, 'Ninguno'], [10, '10 bloques'], [12, 'Todo']]) }], nota: 'Parámetros calculados para bert-base-cased con dos clases. Al congelar algún bloque, se congelan también los embeddings; con los 12, también la capa de resumen (pooler).',
    dibujar(s) {
      const ent = s.c === 12 ? CAB : (12 - s.c) * BLO + POO + CAB + (s.c ? 0 : EMB), f1 = { 0: '0,85', 10: '0,80', 12: '0,63' }[s.c];
      const bl = (t, on, w = 1) => `<div style="flex:${w};min-width:${w > 1 ? 84 : 22}px;height:74px;border-radius:7px;display:grid;place-items:center;font-weight:700;font-size:14px;background:${on ? 'var(--sal)' : '#26303a'};color:${on ? '#111' : '#9fb0bd'}">${t}</div>`;
      return { h: `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:18px">${bl('Entrada', !s.c, 2.4)}${Array.from({ length: 12 }, (_, i) => bl(i + 1, i >= s.c)).join('')}${bl('Clases', true, 2.4)}</div>` + nums([['Se entrenan', ent < 1e5 ? num(ent) : num(ent / 1e6, 1) + ' M'], ['Del total', ent / TOT < .001 ? 'menos del 0,1 %' : pct(ent / TOT)], ['F1 en el libro', f1 || '–']]), say: { 0: 'Entrenarlo entero da el mejor resultado y es lo más lento.', 10: 'Con <b>dos bloques y la capa final</b> se recupera buena parte del rendimiento.', 12: 'Solo aprende la capa final. Es rapidísimo, pero los vectores no se adaptan a la tarea.' }[s.c] || 'En otra prueba del libro, con cinco bloques entrenables el F1 ya se acerca mucho al de entrenarlos todos.' };
    }
  };
  const setfit = {
    t: 'SetFit: muchos pares a partir de pocos ejemplos', p: 'Dos ejemplos de la misma clase son un par parecido. Dos de clases distintas, un par diferente.', s: { n: 4, c: 2 },
    ctl: [rango('n', 'Ejemplos por clase', 2, 16, 1), rango('c', 'Clases', 2, 4, 1)], nota: 'Recuento exacto de los pares posibles. En la práctica se entrena con una muestra.',
    dibujar(s, W) {
      const H = Math.min(270, W * .62), T = s.n * s.c, R = H / 2 - 16, P = []; for (let k = 0; k < s.c; k++) for (let i = 0; i < s.n; i++) { const a = -Math.PI / 2 + 2 * Math.PI * (k * s.n + i + .5) / T; P.push([W / 2 + R * 1.35 * Math.cos(a), H / 2 + R * Math.sin(a), k]); }
      let a = '', b = ''; P.forEach((p, i) => P.slice(i + 1).forEach(q => { const l = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; p[2] === q[2] ? a += l : b += l; }));
      const po = s.c * s.n * (s.n - 1) / 2, ne = s.c * (s.c - 1) / 2 * s.n * s.n;
      return { h: svg(W, H, `<path d="${b}" stroke="#74747e" stroke-width="1" opacity="${T > 24 ? .22 : .5}"/><path d="${a}" stroke="var(--sal)" stroke-width="2" opacity=".85"/>` + P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${T > 30 ? 7 : 10}" fill="${C10[p[2]]}" stroke="#000" stroke-width="2"/>`).join('')) + nums([['Etiquetas', T], ['Pares parecidos', num(po)], ['Pares distintos', num(ne)]]), say: `De <b>${T} etiquetas</b> salen <b>${num(po + ne)} pares</b> para ajustar los embeddings. Después se entrena un clasificador encima.` };
    }
  };
  const NER = [['Ana', 'B-PER', ['Ana']], ['Beltrán', 'I-PER', ['Bel', '##trán']], ['investiga', 'O', ['investiga']], ['en', 'O', ['en']], ['Salamanca', 'B-LOC', ['Sala', '##man', '##ca']], ['.', 'O', ['.']]];
  const ner = {
    t: 'Etiquetar palabra a palabra', p: 'En el reconocimiento de entidades, la etiqueta no es del texto sino de cada palabra. B abre una entidad, I la continúa y O está fuera.', s: { v: 'tok' }, lado: false,
    ctl: [opciones('v', 'Ver como', [['pal', 'Palabras'], ['tok', 'Tokens']])], nota: 'Persona y frase inventadas. La división en tokens es ilustrativa.',
    dibujar(s) {
      const f = s.v === 'pal' ? NER.map(n => [n[0], n[1]]) : NER.flatMap(n => n[2].map((t, i) => [t, i && n[1][0] === 'B' ? 'I' + n[1].slice(1) : n[1]]));
      return { h: `<div class="chips">${f.map(([t, e]) => `<span class="chip" style="padding:9px 13px;font-size:17px;${e === 'O' ? '' : `background:${e.includes('PER') ? 'var(--sal)' : 'var(--oro)'};color:#111;border-color:transparent;font-weight:600`}">${t}<small>${e}</small></span>`).join('')}</div>`, say: s.v === 'pal' ? 'Así vienen los datos etiquetados, por palabras. Pero BERT trabaja con tokens.' : 'Al partir una palabra hay que repartir su etiqueta: el primer trozo conserva la <b>B</b> y los demás pasan a <b>I</b>, para no contar tres lugares donde hay uno.' };
    }
  };
  CAPS.push({
    id: 'bert', nav: 'Ajustar BERT', n: 11, titulo: 'Especializar un modelo que lee',
    lead: 'Ajustar un clasificador no es todo o nada. Puedes congelar capas, aprovechar unas pocas etiquetas o seguir preentrenando con textos de tu campo.', figs: [congelar, setfit, ner],
    clave: 'Con pocas etiquetas, SetFit. Con miles y una GPU, ajusta BERT. En ambos casos, compara antes con embeddings y regresión logística.',
    usado: [['Congelar capas', 'Las primeras guardan lenguaje general. Las últimas se adaptan a la tarea.'], ['SetFit', 'Pares, ajuste de embeddings y clasificador, en tres pasos.'], ['Preentrenamiento continuado', 'Tapar palabras de tus textos (un 15 %) y pedir que las adivine, antes de ajustar.'], ['Entidades (NER)', 'Localizar personas, lugares o fármacos. También sirve para anonimizar.']],
    probar: ['Pasa de 12 bloques congelados a 10: el F1 del libro sube de 0,63 a 0,80.', 'Pon 16 ejemplos y 2 clases en SetFit, como en el libro: 32 etiquetas y 496 pares posibles.', 'En las entidades, cambia de palabras a tokens y busca las etiquetas nuevas.'],
    ojo: 'Si usas entidades para anonimizar entrevistas, revisa a mano una muestra. Un nombre que se escapa es un dato personal publicado.',
    codigo: `from datasets import Dataset
from setfit import SetFitModel, Trainer, TrainingArguments

<i># textos y etiquetas: unos 16 ejemplos por clase</i>
modelo = SetFitModel.from_pretrained(
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
trainer = Trainer(
    model=modelo,
    args=TrainingArguments(batch_size=16, num_epochs=1),
    train_dataset=Dataset.from_dict({"text": textos, "label": etiquetas}),
)
trainer.train()
print(modelo.predict(["No volvería a participar"]))`,
    quiz: [
      { p: 'Tienes 16 textos etiquetados por clase. ¿Qué método encaja?', o: ['Ajustar BERT entero', 'SetFit', 'Entrenar un tokenizador'], ok: 1, w: 'Convierte pocas etiquetas en muchos pares y ajusta los embeddings con ellos.' },
      { p: '«Salamanca» se parte en tres tokens. ¿Qué etiquetas llevan?', o: ['B-LOC, B-LOC, B-LOC', 'B-LOC, I-LOC, I-LOC', 'B-LOC, O, O'], ok: 1, w: 'Solo el primero abre la entidad. Los demás la continúan.' }]
  });

  // ---------- 12. Ajustar un LLM ----------
  const ESC = [
    ['Preentrenado', 'Predecir el siguiente token', 'Textos sin etiquetar, en cantidades enormes', '¿Qué es un baremo? ¿Qué es un percentil? ¿Qué es una puntuación típica?', 'Sabe mucho, pero solo continúa el texto. Ha visto listas de preguntas y escribe más preguntas.'],
    ['Con instrucciones (SFT)', 'Imitar buenas respuestas', 'Miles de parejas de instrucción y respuesta', 'Un baremo es una tabla que relaciona puntuaciones directas con su posición en un grupo.', 'Ya contesta. Sigue prediciendo tokens, pero con ejemplos de diálogo.'],
    ['Alineado (DPO o PPO)', 'Preferir la mejor de dos', 'Parejas de respuestas, una elegida y otra rechazada', 'Es una tabla para comparar a una persona con su grupo. Por ejemplo, un percentil 80 supera a ocho de cada diez.', 'Contesta como la gente prefiere: claro, útil y con cuidado.']
  ];
  const escalera = {
    t: 'Tres etapas, tres comportamientos', p: 'La misma pregunta a un modelo en cada etapa: <strong>«¿Qué es un baremo?»</strong>', s: { i: 1 }, lado: false, nota: 'Respuestas escritas a mano para ilustrar cada etapa.',
    dibujar: s => ({ h: `<div class="flujo">${ESC.map((e, i) => `<button type="button" class="paso" data-set="i=${i}" aria-pressed="${i === s.i}"><b>${e[0]}</b>${e[1]}<br><span style="color:var(--mut)">${e[2]}</span></button>`).join('')}</div><blockquote style="margin:18px 0 0;font-size:clamp(18px,2.4vw,23px);line-height:1.4;min-height:4.2em;max-width:46ch">${ESC[s.i][3]}</blockquote>`, say: ESC[s.i][4] })
  };
  const DS = [256, 512, 1024, 2048, 4096, 8192, 12288];
  const lora = {
    t: 'LoRA: entrenar dos tiras en vez de una sábana', p: 'La matriz original no se toca. Se aprenden dos matrices finas cuyo producto es el cambio.', s: { d: 6, r: 3 },
    ctl: [rango('d', 'Tamaño de la matriz', 0, 6, 1, v => `${num(DS[v])} × ${num(DS[v])}`), rango('r', 'Rango (r)', 0, 6, 1, v => num(2 ** v))], nota: 'Recuento exacto para una matriz cuadrada. El dibujo no está a escala. 12.288 es el tamaño de GPT-3. El libro escribe «12.288 × 2» para el rango 8, pero su total, 197.000, corresponde a 12.288 × 8.',
    dibujar(s, W) {
      const d = DS[s.d], r = 2 ** s.r, full = d * d, lo = 2 * d * r, S = Math.min(190, W * .34), f = 7 + s.r * 5, y = 8, x2 = S + W * .11, x3 = x2 + f + 12; let g = ''; for (let i = 1; i < 10; i++) g += `M${S * i / 10} ${y}v${S}M0 ${y + S * i / 10}h${S}`;
      const o = `<rect y="${y}" width="${S}" height="${S}" rx="8" fill="#26303a"/><path d="${g}" stroke="#3a4854"/><text x="${S / 2}" y="${y + S / 2 + 5}" text-anchor="middle" style="font-weight:700">Congelada</text><text x="${S + W * .055}" y="${y + S / 2 + 9}" text-anchor="middle" style="font-size:28px">+</text><rect x="${x2}" y="${y}" width="${f}" height="${S}" rx="4" fill="var(--oro)"/><rect x="${x3}" y="${y}" width="${S}" height="${f}" rx="4" fill="var(--oro)"/><text x="${x2}" y="${y + S + 20}" style="fill:var(--oro);font-weight:700">B</text><text x="${x3 + S - 10}" y="${y + f + 20}" style="fill:var(--oro);font-weight:700">A</text>`;
      return { h: svg(W, S + 36, o) + nums([['Original', num(full)], ['LoRA', num(lo)], ['Se entrena', pct(lo / full, lo / full < .01 ? 2 : 1)]]), say: `Aprendes <b>${num(full / lo, full / lo < 10 ? 1 : 0)} veces menos</b> parámetros en esta matriz. ${s.r > 4 ? 'Con más rango hay más capacidad, y también más memoria.' : 'Funciona porque adaptar un modelo suele requerir cambios de pocas dimensiones.'}` };
    }
  };
  const PES = (() => { const r = azar(3); return Array.from({ length: 1500 }, () => tope(Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()) * .3, -1, 1)).sort((a, b) => a - b); })();
  const cuanti = {
    t: 'Cuantizar: los mismos pesos con menos decimales', p: 'Cada peso se redondea al nivel más cercano. Colocar los niveles donde hay más pesos pierde menos.', s: { b: 3, m: 'd' },
    ctl: [rango('b', 'Bits por peso', 2, 8, 1), opciones('m', 'Dónde van los niveles', [['u', 'Repartidos por igual'], ['d', 'Según la densidad']])], nota: '1.500 pesos simulados con distribución normal. El error se calcula. Los niveles por densidad son una versión simple de la idea de NF4. La memoria cuenta solo los pesos de un modelo de 7.000 millones de parámetros.',
    dibujar(s, W) {
      const L = 2 ** s.b, niv = Array.from({ length: L }, (_, i) => s.m === 'u' ? -1 + 2 * i / (L - 1) : 0);
      if (s.m === 'd') { for (let i = 0; i < L; i++) niv[i] = PES[Math.floor((i + .5) / L * PES.length)]; for (let it = 0; it < 12; it++) { const a = niv.map(() => [0, 0]); let j = 0; PES.forEach(p => { while (j < L - 1 && Math.abs(p - niv[j + 1]) <= Math.abs(p - niv[j])) j++; a[j][0] += p; a[j][1]++; }); a.forEach((x, i) => { if (x[1]) niv[i] = x[0] / x[1]; }); } }
      let j = 0; const err = Math.sqrt(suma(PES.map(p => { while (j < L - 1 && Math.abs(p - niv[j + 1]) <= Math.abs(p - niv[j])) j++; return (p - niv[j]) ** 2; })) / PES.length);
      const H = 170, nb = 50, h = Array(nb).fill(0); PES.forEach(p => h[Math.min(nb - 1, Math.floor((p + 1) / 2 * nb))]++); const m = Math.max(...h), X = v => 6 + (v + 1) / 2 * (W - 12);
      const o = h.map((v, i) => `<rect x="${X(-1 + 2 * i / nb)}" y="${H - v / m * H * .92}" width="${(W - 12) / nb - 1}" height="${v / m * H * .92}" fill="#34424e"/>`).join('') + niv.map(v => `<path d="M${X(v)} 6V${H + 8}" stroke="var(--oro)" stroke-width="${L > 64 ? .8 : L > 16 ? 1.4 : 2.5}"/>`).join('') + `<text class="m" x="0" y="${H + 28}">−1</text><text class="m" x="${W / 2}" y="${H + 28}" text-anchor="middle">valor del peso</text><text class="m" x="${W}" y="${H + 28}" text-anchor="end">1</text>`;
      return { h: svg(W, H + 34, o) + nums([['Niveles', L], ['Error medio', num(err, 4)], ['Memoria', num(7e9 * s.b / 8 / 1e9, 1) + ' GB']]), say: `Sin cuantizar, a 16 bits, ocuparía 14 GB. ${s.b === 4 ? '<b>4 bits es lo habitual en QLoRA</b>: la cuarta parte de memoria con poca pérdida.' : s.b < 4 ? 'Por debajo de 4 bits el redondeo empieza a notarse.' : 'Con más bits el error baja, pero ocupa más.'}` };
    }
  };
  const DP = [['Directa', 'La validez son las pruebas que apoyan lo que concluyes de una puntuación.', 0], ['Enrevesada', 'Cabe señalar que la validez, entendida en sentido amplio, constituye un concepto de notable relevancia.', 0]];
  const dpo = {
    t: 'Tú eres quien alinea', p: 'Pregunta: <strong>«¿Qué es la validez?»</strong> Elige la respuesta que prefieras, varias veces, y mira cómo cambia el modelo.', s: { z: [0, .6], n: 0 },
    ctl: [boton('Prefiero la directa', s => sube(s, 0), true), boton('Prefiero la enrevesada', s => sube(s, 1)), boton('Volver al modelo inicial', () => ({ z: [0, .6], n: 0 }))],
    nota: 'Dos respuestas en lugar de todo un vocabulario. La actualización sigue el gradiente de DPO con β = 1.',
    dibujar(s, W, r) { const p = softmax(r.z), p0 = softmax([0, .6]); return { h: `<div style="display:grid;gap:16px">${DP.map((d, i) => `<div class="paso" style="font-size:17px"><b>${d[0]}</b>${d[1]}<div style="margin-top:10px">${barra('Probabilidad de responder así', p[i], 1, pct(p[i]), p[i] > .5 ? 'top' : '')}</div></div>`).join('')}</div>`, say: r.n ? `${r.n} ${r.n === 1 ? 'preferencia' : 'preferencias'}. La directa ha pasado del ${pct(p0[0])} al <b>${pct(p[0])}</b>. Cada voto pesa menos cuanto más de acuerdo está ya el modelo.` : 'El modelo inicial tiende a la respuesta enrevesada. Vota.' }; }
  };
  function sube(s, g) { const o = 1 - g, dz = (s.z[g] - s.z[o]) - ([0, .6][g] - [0, .6][o]), k = 1 / (1 + Math.exp(dz)), z = [...s.z]; z[g] += k * .5; z[o] -= k * .5; return { z, n: s.n + 1 }; }
  CAPS.push({
    id: 'llm', nav: 'Ajustar un LLM', n: 12, titulo: 'De completar texto a ser un buen asistente',
    lead: 'Primero se le enseña a seguir instrucciones y después a preferir las buenas respuestas. LoRA y la cuantización hacen que quepa en una sola GPU.', figs: [escalera, lora, cuanti, dpo],
    clave: 'QLoRA es LoRA sobre un modelo a 4 bits. Es la vía habitual para ajustar un LLM sin un centro de datos.',
    usado: [['SFT', 'Ajuste supervisado con parejas de instrucción y respuesta.'], ['LoRA', 'Entrena matrices pequeñas y deja intacto el modelo. El adaptador se guarda aparte.'], ['DPO', 'Aprende de respuestas elegidas y rechazadas, sin un modelo de recompensa aparte.'], ['PPO', 'La vía clásica, con modelo de recompensa y refuerzo. Más compleja; se usó en el ChatGPT original.']],
    probar: ['En LoRA, deja 12.288 y rango 8: de 151 millones a 196.608.', 'En cuantización, con 3 bits, cambia el reparto de los niveles y compara el error.', 'Vota diez veces lo mismo. Los últimos votos casi no mueven la barra.'],
    ojo: 'Ajustar enseña forma y estilo mejor que datos nuevos. Si lo que falta es información, prueba primero con RAG. Y mide el resultado con tus casos, no solo con pruebas públicas.',
    codigo: `import torch
from peft import LoraConfig
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from trl import SFTConfig, SFTTrainer

modelo = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen2-0.5B",
    quantization_config=BitsAndBytesConfig(          <i># la Q de QLoRA</i>
        load_in_4bit=True, bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16),
)
trainer = SFTTrainer(
    model=modelo,
    args=SFTConfig(output_dir="mi-adaptador", learning_rate=2e-4),
    train_dataset=datos,                             <i># tus conversaciones</i>
    peft_config=LoraConfig(r=16, lora_alpha=32, task_type="CAUSAL_LM"),
)
trainer.train()
trainer.save_model()`,
    quiz: [
      { p: '¿Qué entrena LoRA?', o: ['Todos los pesos, con menos decimales', 'Dos matrices pequeñas que se suman a la original', 'Solo el tokenizador'], ok: 1, w: 'El modelo base queda congelado. Lo de usar menos decimales es la cuantización.' },
      { p: 'Tu asistente no conoce el reglamento nuevo de tu centro. ¿Qué pruebas primero?', o: ['RAG', 'DPO', 'Preentrenar de nuevo'], ok: 0, w: 'Falta información, no comportamiento. Es más barato dársela en el contexto, y puede citarla.' }]
  });
}
