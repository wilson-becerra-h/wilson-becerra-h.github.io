// Mini-GPT por dentro: un Transformer entrenado de verdad que se calcula en el navegador
{
  const EJ = [['ana tiene miedo . luis tiene insomnio . ana tiene', 'Memoria'], ['la alumna que ayudó al profesor está', 'Concordancia'], ['la fiabilidad indica', 'Definición'], ['marta tiene estrés . pablo tiene dolor . elena tiene fatiga . pablo tiene', 'Más memoria']];
  const CORP = [...EJ.map(e => e[0]), 'el paciente que llamó a la psicóloga está cansado .', 'la validez apoya la interpretación .', 'el baremo permite comparar .', 'el ítem mide un rasgo .', 'la ansiedad activa el cuerpo .', 'el insomnio quita el sueño .', 'el profesor que escuchó a la paciente está tranquilo .', 'diego tiene ansiedad . elena tiene dolor . diego tiene ansiedad .', 'la psicóloga que habló con el alumno está contenta .'];
  const memo = new Map();
  const leer = (t, off = '') => { // calcula una vez por frase
    const k = t + '|' + off; if (memo.has(k)) return memo.get(k);
    const ids = GPT.ids(t).slice(0, GPT.T), w = ids.map(i => i < 0 ? '?' : GPT.voc[i]), mal = GPT.ids(t).map((i, j) => i < 0 ? t.trim().toLowerCase().replace(/([.])/g, ' $1 ').split(/\s+/)[j - 1] : 0).filter(Boolean);
    const r = mal.length ? null : GPT.pasar(ids, new Set(off.split(',').filter(Boolean))), o = { ids, w: w.map(x => x === '<ini>' ? '⌂' : x), r, mal };
    if (memo.size > 60) memo.clear(); memo.set(k, o); return o;
  };
  const falta = o => ({ h: `<p style="overflow-wrap:anywhere">El mini-GPT no conoce ${o.mal.map(m => `<b>«${esc(m)}»</b>`).join(', ')}. Solo sabe estas ${GPT.voc.length - 1} piezas:</p><div class="chips">${GPT.voc.slice(1).map(w => `<span class="chip" style="font-size:14px;padding:3px 8px">${w}</span>`).join('')}</div>`, say: '' });
  const frase = () => opciones('txt', 'Frase', EJ);
  const color = (v, m) => { const q = Math.min(1, Math.abs(v) / m); return `rgb(${(v > 0 ? [227, 185, 95] : [143, 184, 168]).map((c, i) => Math.round([22, 22, 25][i] + (c - [22, 22, 25][i]) * q)).join(' ')})`; };
  const fino = v => pct(v, v < .1 || v > .99 && v < .9995 ? 1 : 0);
  const top = (p, n = 5) => `<div class="barras">${GPT.mejores(p, n).map(([w, v], i) => barra(esc(w), v, 1, fino(v), i ? '' : 'top')).join('')}</div>`;

  const escribir = {
    t: 'Este modelo está entrenado de verdad', p: `Tiene ${num(GPT.parametros)} parámetros, ${GPT.L} capas y un vocabulario de ${GPT.voc.length} piezas. Escribe un comienzo y deja que siga.`, comun: 'txt',
    s: { txt: EJ[0][0], n: 0 }, ctl: [frase(), { tipo: 'texto', k: 'txt', t: 'O escribe la tuya', max: 160 }, animar('Escribir', 'n', 6, 700), rango('n', 'Palabras añadidas', 0, 6, 1)],
    nota: 'Se calcula en tu navegador con los pesos guardados tras el entrenamiento. Aprendió con frases inventadas a partir de plantillas, así que solo sabe hablar de esto.', aria: 'Texto generado por el mini-GPT y probabilidades',
    dibujar(s) {
      let t = s.txt, o = leer(t); if (o.mal.length) return falta(o); const nue = [];
      for (let i = 0; i < s.n; i++) { if (o.ids.length >= GPT.T || nue.at(-1) === '.') break; const w = GPT.mejores(o.r.p, 1)[0][0]; nue.push(w); t += ' ' + w; o = leer(t); }
      const m = GPT.mejores(o.r.p, 1)[0], fin = nue.at(-1) === '.';
      return { h: `<p style="font-size:clamp(20px,3vw,28px);line-height:1.35;font-weight:600;max-width:none;margin-bottom:20px">${esc(s.txt)} <span style="color:var(--oro)">${esc(nue.join(' '))}</span></p><p style="color:var(--mut);margin-bottom:8px">Siguiente palabra</p>${top(o.r.p)}`, say: fin ? 'Ha puesto el punto. Cambia de frase o borra una palabra.' : `Apuesta por <b>«${m[0]}»</b> con un ${fino(m[1])}. ${m[1] > .9 ? 'Está muy seguro: la respuesta sale del texto.' : m[1] < .4 ? 'Reparte la apuesta, porque varias opciones son igual de buenas.' : ''}` };
    }
  };
  const lente = {
    t: 'Capa a capa: cómo se forma la respuesta', p: 'Cada palabra entra como una lista de 48 números y cada capa los modifica. Si se pregunta en cada piso «¿qué palabra vendría ahora?», se ve nacer la predicción.', comun: 'txt',
    s: { txt: EJ[0][0], c: 3, i: 99 }, tween: [], ctl: [frase(), animar('Subir por las capas', 'c', 3, 1100), rango('c', 'Capa', 0, 3, 1, v => v ? 'tras la capa ' + v : 'entrada')],
    nota: 'Vectores reales del modelo. Dorado, valores positivos; verde, negativos. ⌂ marca el inicio del texto. La lectura por capas se conoce como «logit lens».', aria: 'Vectores de cada palabra en la capa elegida',
    dibujar(s, W) {
      const o = leer(s.txt); if (o.mal.length) return falta(o); const E = o.r.est[s.c], u = Math.min(s.i, o.w.length - 1), n = o.w.length, lw = W < 480 ? 74 : 98, rw = W < 480 ? 92 : 150, cw = (W - lw - rw) / GPT.D, f = 25, m = Math.max(...E.flat().map(Math.abs)) * .6; let h = '';
      o.w.forEach((w, i) => { const q = GPT.mejores(GPT.salida(E[i]), 1)[0]; h += `<g data-set="i=${i}" aria-label="${esc(w)}"><rect x="0" y="${i * f}" width="${W}" height="${f}" fill="${i === u ? '#26262B' : 'transparent'}"/><text x="${lw - 8}" y="${i * f + 17}" text-anchor="end" style="font-size:${W < 480 ? 12 : 14}px;font-weight:${i === u ? 700 : 400}">${esc(w)}</text>${E[i].map((v, j) => `<rect x="${(lw + j * cw).toFixed(1)}" y="${i * f + 3}" width="${(cw + .3).toFixed(1)}" height="${f - 6}" fill="${color(v, m)}"/>`).join('')}<text x="${W - rw + 8}" y="${i * f + 17}" style="font-size:${W < 480 ? 12 : 14}px;${i === u ? 'fill:var(--oro);font-weight:700' : ''}">${esc(q[0])}${W < 480 ? '' : ' ' + pct(q[1])}</text></g>`; });
      const L = o.r.est.map(e => GPT.mejores(GPT.salida(e[u]), 1)[0]);
      return { h: `<p class="nota" style="margin:0 0 8px!important;display:flex;justify-content:space-between"><span>Palabra y su vector</span><span>Qué diría ahora</span></p>` + svg(W, n * f, h) + `<h3 style="margin:18px 0 8px">Después de «${esc(o.w[u])}»</h3><div class="flujo" style="grid-template-columns:repeat(${W > 520 ? 4 : 2},minmax(0,1fr))">${L.map((x, i) => `<button type="button" class="paso" data-set="c=${i}" aria-pressed="${i === s.c}"><b>${esc(x[0])}</b>${i ? 'Capa ' + i : 'Entrada'} · ${pct(x[1])}</button>`).join('')}</div>`, say: s.c === 0 ? 'En la entrada cada vector solo sabe qué palabra es. Aún no ha mirado a las demás.' : `Tras la capa ${s.c}, la propuesta para seguir a «${esc(o.w[u])}» es <b>«${esc(L[s.c][0])}»</b> (${pct(L[s.c][1])}). Toca otra fila para seguir otra palabra.` };
    }
  };
  const cabezas = {
    t: 'Doce cabezas de atención, una a una', p: 'Cada cuadrícula es una cabeza. La fila mira a las columnas. Toca una para verla en grande y apágala para saber de qué se encarga.', comun: 'txt',
    s: { txt: EJ[1][0], l: 0, c: 3, off: '' }, lado: false, ctl: [frase(), boton('Apagar o encender esta cabeza', s => { const k = s.l + '.' + s.c, a = new Set(s.off.split(',').filter(Boolean)); a.has(k) ? a.delete(k) : a.add(k); return { off: [...a].sort().join() }; }, 1), boton('Encender todas', () => ({ off: '' }))],
    tocar: (k, v) => { const [l, c] = v.split('.').map(Number); return { l, c }; },
    nota: 'Pesos de atención reales. Apagar una cabeza pone su salida a cero y vuelve a calcular todo. Es una prueba sencilla: otras cabezas pueden compensar la que falta.', aria: 'Matrices de atención del mini-GPT',
    dibujar(s, W) {
      const b = leer(s.txt), o = leer(s.txt, s.off); if (b.mal.length) return falta(b); const n = b.w.length, off = new Set(s.off.split(',')), k = s.l + '.' + s.c, A = o.r.at[s.l][s.c];
      const mini = (l, c) => { const M = o.r.at[l][c], id = l + '.' + c, no = off.has(id); return `<button type="button" class="chip" data-set="h=${id}" aria-pressed="false" aria-label="Capa ${l + 1}, cabeza ${c + 1}${no ? ', apagada' : ''}" style="padding:5px;background:var(--pan2);border-color:${id === k ? 'var(--oro)' : 'var(--line)'};${id === k ? 'box-shadow:0 0 0 1px var(--oro)' : ''};opacity:${no ? .3 : 1}"><svg viewBox="0 0 ${n} ${n}" style="width:100%;aspect-ratio:1">${M.map((f, i) => f.map((p, j) => p > .04 ? `<rect x="${j}" y="${i}" width="1" height="1" fill="var(--oro)" opacity="${p.toFixed(2)}"/>` : '').join('')).join('')}</svg></button>`; };
      const tira = `<div style="display:grid;grid-template-columns:auto repeat(4,minmax(0,1fr));gap:6px;align-items:center;max-width:${W > 640 ? 330 : 420}px;font-size:13px">${[0, 1, 2].map(l => `<span style="color:var(--mut)">Capa ${l + 1}</span>` + [0, 1, 2, 3].map(c => mini(l, c)).join('')).join('')}</div>`;
      const g = Math.min(520, W > 640 ? W - 330 - 24 : W), lw = g < 330 ? 62 : 82, q = (g - lw - 22) / n, hh = 74; let h = '';
      b.w.forEach((w, i) => { h += `<text x="${lw - 6}" y="${hh + q * (i + .5) + 4}" text-anchor="end" style="font-size:${Math.min(13, q * .8)}px;font-weight:${i === n - 1 ? 700 : 400}">${esc(w)}</text><text transform="translate(${lw + q * (i + .5) + 4} ${hh - 6}) rotate(-60)" style="font-size:${Math.min(13, q * .85)}px">${esc(w)}</text>`; for (let j = 0; j < n; j++) h += `<rect x="${(lw + q * j).toFixed(1)}" y="${(hh + q * i).toFixed(1)}" width="${(q - 1.5).toFixed(1)}" height="${(q - 1.5).toFixed(1)}" rx="2" fill="${j > i ? '#141417' : `rgb(227 185 95/${(.05 + .95 * A[i][j]).toFixed(2)})`}"/>`; });
      const u = A[n - 1], j = u.indexOf(Math.max(...u)), p0 = GPT.mejores(b.r.p, 1)[0], p1 = GPT.mejores(o.r.p, 1)[0];
      return {
        h: `<div style="display:grid;gap:20px 24px;grid-template-columns:${W > 640 ? '330px minmax(0,1fr)' : 'minmax(0,1fr)'};align-items:start">${tira}<div style="max-width:${g}px">${svg(g, hh + q * n, h)}</div></div><div style="margin-top:18px;display:grid;gap:14px 32px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))"><div><h3 style="margin-bottom:8px">Con todas las cabezas</h3>${top(b.r.p, 3)}</div><div><h3 style="margin-bottom:8px">${s.off ? 'Con ' + (off.size === 1 ? 'una apagada' : off.size + ' apagadas') : 'Ninguna apagada'}</h3>${top(o.r.p, 3)}</div></div>`,
        say: s.off ? p0[0] !== p1[0] ? `Al apagar, la respuesta pasa de <b>«${esc(p0[0])}»</b> a <b>«${esc(p1[0])}»</b>. ${/a$/.test(p0[0]) && /o$/.test(p1[0]) ? 'Esa cabeza llevaba el género hasta el final de la frase.' : 'Esa cabeza hacía falta aquí.'}` : `La respuesta sigue siendo «${esc(p0[0])}», de ${pct(p0[1])} a ${pct(p1[1])}. ${Math.abs(p0[1] - p1[1]) > .08 ? 'La cabeza ayudaba, pero no era imprescindible.' : 'En esta frase apenas importa.'}` : `Capa ${s.l + 1}, cabeza ${s.c + 1}. La última palabra mira sobre todo a <b>«${esc(b.w[j])}»</b> (${pct(u[j])}).`
      };
    }
  };
  let banco; const B = GPT.L; const llenar = () => banco ||= CORP.map(t => leer(t)).filter(o => o.r);
  const interna = {
    t: 'La red neuronal que hay en cada capa', p: 'Después de la atención, cada palabra pasa por una red densa de 192 neuronas. Toca una para ver qué la enciende y qué palabras favorece.', comun: 'txt',
    s: { txt: EJ[1][0], l: 2, k: -1 }, ctl: [frase(), opciones('l', 'Capa', [[0, '1'], [1, '2'], [2, '3']]), { ...boton('Ir a la más activa', () => ({ k: -1 })) }],
    nota: 'Activaciones reales para la última palabra de la frase. «Favorece» es el efecto directo de la neurona sobre la salida, sin contar lo que cambie en las capas siguientes.', aria: 'Rejilla de 192 neuronas y su activación',
    dibujar(s, W) {
      const o = leer(s.txt); if (o.mal.length) return falta(o); const u = o.w.length - 1, a = o.r.act[s.l][u], m = Math.max(...a), k = s.k < 0 ? a.indexOf(m) : s.k, col = W > 480 ? 24 : 16, q = W / col;
      const g = a.map((v, i) => `<rect data-set="k=${i}" aria-label="Neurona ${i + 1}" x="${((i % col) * q).toFixed(1)}" y="${(Math.floor(i / col) * q).toFixed(1)}" width="${(q - 2).toFixed(1)}" height="${(q - 2).toFixed(1)}" rx="3" fill="${v > 0 ? `rgb(227 185 95/${(.15 + .85 * v / m).toFixed(2)})` : '#1d1d21'}" ${i === k ? 'stroke="var(--ink)" stroke-width="3"' : ''}/>`).join('');
      const R = []; for (const x of llenar()) x.r.act[s.l].forEach((v, i) => v[k] > 0 && R.push([v[k], x.w, i])); R.sort((x, y) => y[0] - x[0]);
      const vis = new Set(), T = R.filter(([, w, i]) => { const c = w.slice(0, i + 1).join(' '); return vis.has(c) ? 0 : vis.add(c); }).slice(0, 4), ef = GPT.efecto(s.l, k), or = ef.map((v, i) => [GPT.voc[i], v]).filter(x => x[0] !== '<ini>').sort((x, y) => y[1] - x[1]);
      return { h: svg(W, Math.ceil(192 / col) * q, g) + `<div style="margin-top:18px;display:grid;gap:16px 32px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><div><h3>Neurona ${k + 1}: qué la enciende</h3>${T.length ? T.map(([v, w, i]) => `<p style="margin:8px 0 0;font-size:15px"><span style="color:var(--mut)">${esc(w.slice(Math.max(1, i - 4), i).join(' '))}</span> <b style="color:var(--oro)">${esc(w[i])}</b> <span style="color:var(--mut)">${num(v, 1)}</span></p>`).join('') : '<p style="margin-top:8px">Nada en las frases de prueba.</p>'}</div><div><h3>Qué favorece</h3><div class="chips" style="margin-top:8px">${or.slice(0, 5).map(x => `<span class="chip">${esc(x[0])}</span>`).join('')}</div><h3 style="margin-top:14px">Qué frena</h3><div class="chips" style="margin-top:8px">${or.slice(-5).reverse().map(x => `<span class="chip" style="color:var(--mut)">${esc(x[0])}</span>`).join('')}</div></div></div>`, say: `Con «${esc(o.w[u])}» hay <b>${a.filter(v => v > 0).length} de 192 neuronas</b> encendidas en la capa ${s.l + 1}. ${a[k] > 0 ? '' : 'La elegida está apagada en esta frase.'}` };
    }
  };
  const entreno = {
    t: 'Así aprendió', p: 'El mismo modelo en distintos momentos del entrenamiento. Primero aprende qué palabras van juntas. La memoria llega tarde y de golpe.',
    s: { k: 0 }, ctl: [animar('Ver el entrenamiento', 'k', MINIGPT.fotos.length - 1, 900), rango('k', 'Pasos de entrenamiento', 0, MINIGPT.fotos.length - 1, 1, v => num(MINIGPT.fotos[v].paso))],
    nota: 'Datos guardados durante el entrenamiento, con 300 frases nuevas por prueba. La memoria no siempre aparece: con otras dos semillas, el mismo modelo no la había aprendido tras 3.000 pasos.', aria: 'Curva de pérdida y textos en cada momento',
    dibujar(s, W) {
      const F = MINIGPT.fotos, f = F[s.k], H = 170, hs = MINIGPT.hist, X = p => 6 + p / hs.at(-1)[0] * (W - 12), Y = l => H - 8 - l / 4.6 * (H - 20);
      const o = `<rect width="${W}" height="${H}" rx="10" fill="var(--pan2)" stroke="var(--line)"/><path d="M${hs.map(([p, l]) => X(p).toFixed(1) + ' ' + Y(l).toFixed(1)).join('L')}" fill="none" stroke="var(--rosa)" stroke-width="3"/><path d="M${X(f.paso)} 6V${H - 6}" stroke="var(--oro)" stroke-dasharray="4 4" stroke-width="2"/><circle cx="${X(f.paso)}" cy="${Y(f.perdida)}" r="7" fill="var(--oro)"/><text x="${W - 12}" y="24" text-anchor="end" class="m">Pérdida</text>`;
      return { h: svg(W, H, o) + `<div style="margin-top:16px;display:grid;gap:18px 32px;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))"><div>${MINIGPT.semillas.map((t, i) => `<p style="margin-bottom:10px"><span style="color:var(--mut)">${esc(t)}</span> <b style="color:var(--oro)">${esc(f.textos[i])}</b></p>`).join('')}</div><div class="barras">${barra('Concordancia', f.concordancia, 1, pct(f.concordancia), 'top')}${barra('Memoria', f.recuerdo, 1, pct(f.recuerdo), 'top')}</div></div>`, say: f.paso === 0 ? 'Con pesos aleatorios repite palabras sin sentido.' : f.concordancia < .9 ? 'Ya conoce algunas palabras frecuentes, pero todavía no la estructura.' : f.recuerdo < .8 ? 'La gramática está resuelta. En las pruebas de memoria <b>elige casi al azar</b> entre lo que ha leído.' : `<b>Ha descubierto cómo mirar atrás</b> y recuperar el dato correcto: ${pct(f.recuerdo)} de acierto en memoria.` };
    }
  };
  CAPS.push({
    id: 'minigpt', nav: 'Mini-GPT', parte: 'Entender', rot: 'Práctica: un modelo abierto en canal', titulo: 'Mira dentro de un GPT de verdad',
    lead: 'Un modelo diminuto, con las mismas piezas que los grandes: vectores, atención, red neuronal y salida. Todo lo que ves aquí se calcula de verdad mientras lo tocas.',
    figs: [escribir, lente, cabezas, interna, entreno],
    clave: 'Cada capa lee el vector de cada palabra, le suma lo que ha averiguado y lo pasa arriba. La respuesta se construye por pisos, no de golpe.',
    usado: [['Flujo residual', 'El vector de cada palabra que sube por las capas. Cada pieza lee de él y le suma algo.'], ['Logit lens', 'Leer la predicción en capas intermedias para ver cuándo aparece la respuesta.'], ['Ablación', 'Apagar una pieza y medir qué se rompe. Es la forma directa de saber para qué servía.'], ['Interpretabilidad', 'El campo que estudia qué ha aprendido cada parte de una red.']],
    probar: ['En «Concordancia», apaga la cabeza 4 de la capa 1. El adjetivo cambia de género.', 'En «Memoria», apaga cabezas de la capa 1 hasta que olvide qué tenía Ana.', 'Escribe «el alumno que ayudó a la psicóloga está» y comprueba con quién concuerda.'],
    ojo: 'En un modelo de 87.000 parámetros es fácil encontrar una cabeza con una función clara. En uno de miles de millones las funciones están repartidas y mezcladas.',
    quiz: [
      { p: 'Al apagar una cabeza, la predicción no cambia. ¿Qué puedes concluir?', o: ['Que esa cabeza no sirve para nada', 'Que en esta frase no hacía falta, o que otra la compensa', 'Que el modelo está mal entrenado'], ok: 1, w: 'Una frase no basta. Hay que probar con muchas, y tener en cuenta que las piezas se compensan.' },
      { p: '¿Qué hace cada capa con el vector de una palabra?', o: ['Le suma información nueva', 'Lo sustituye por otro sin relación', 'Lo acorta'], ok: 0, w: 'La conexión residual conserva lo anterior y añade lo que aporta la capa.' }]
  });
}
