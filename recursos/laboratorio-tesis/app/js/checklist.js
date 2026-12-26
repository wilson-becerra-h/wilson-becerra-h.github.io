/* Checklist metodológico de la tesis cuantitativa: antes, durante y después.
   Cada punto: [id, texto, cómo comprobarlo, enlace, clave (1 = imprescindible), condición].
   Condiciones: hip (hay hipótesis), int (hay intervención), esc (usa cuestionarios), pro (instrumento propio o adaptado), men (participan menores). */
const CHK = [
  { id: 'antes', t: 'Antes', sub: 'Hasta que apruebas el proyecto. Lo que falle aquí es lo más difícil de arreglar luego.', bl: [
    ['Pregunta y objetivos', [
      ['a1', 'Mi pregunta cabe en una frase y nombra las variables, la población y el lugar', 'Pruébalo: díselo a alguien ajeno a tu carrera. Si tiene que preguntar qué vas a medir, falta concretar.', 'objetivos', 1],
      ['a2', 'La pregunta se responde con datos que puedo conseguir', 'Tienes acceso real a esas personas, en tus plazos y con tu presupuesto.', '', 1],
      ['a3', 'He leído estudios parecidos y sé qué falta por saber', 'Puedes nombrar varios estudios recientes y decir en qué se diferencia el tuyo.', 'lab-ficha', 1],
      ['a4', 'Cada objetivo específico tiene un solo verbo y se puede medir', 'Describir, comparar, relacionar, predecir o evaluar. Evita conocer, entender o demostrar.', 'lab-objetivos', 1],
      ['a5', 'Las hipótesis salen de la teoría y se pueden contradecir', 'Sabrías decir qué resultado te haría rechazarlas. Están escritas antes de ver los datos.', 'objetivos', 0, 'hip']
    ]],
    ['Diseño y variables', [
      ['a6', 'Sé nombrar mi diseño y qué conclusión permite', 'Si no intervienes ni sorteas, escribe «relación» o «diferencia», no «efecto» ni «influencia».', 'diseno', 1],
      ['a7', 'Cada variable tiene definición, papel, nivel de medida e instrumento', 'Es tu tabla de operacionalización. No puede quedar ninguna casilla vacía.', 'objetivos', 1],
      ['a8', 'La matriz de consistencia cuadra de izquierda a derecha', 'Pregunta, objetivo, hipótesis, variable y análisis dicen lo mismo en cada fila.', 'objetivos', 0],
      ['a9', 'He pensado qué otras variables podrían explicar el resultado', 'Decide cuáles vas a medir y cuáles declararás como limitación.', 'sim-tercera', 0],
      ['a10', 'Hay grupo de comparación y medida previa', 'Si no puedes sortear, mide antes y después en los dos grupos. Sin comparación no podrás atribuir el cambio a tu programa.', 'caso-cuasi', 1, 'int']
    ]],
    ['Muestra', [
      ['a11', 'He definido la población y los criterios de inclusión y exclusión', 'Excluir no es repetir al revés la inclusión: retira a quien sí la cumple.', 'muestra', 1],
      ['a12', 'He elegido el tipo de muestreo y sé qué limita', 'Si es por conveniencia, dilo y no generalices a toda la población.', 'muestra', 0],
      ['a13', 'He justificado cuántas personas necesito', 'Margen de error si estimas; potencia si comparas o relacionas. Suma las pérdidas previstas.', 'lab-muestra', 1]
    ]],
    ['Instrumentos', [
      ['a14', 'Mi instrumento tiene evidencias de validez y fiabilidad en una población parecida', 'Guarda la cita del estudio de validación y comprueba que puedes usarlo: algunos exigen permiso o pago.', 'diseno', 1, 'esc'],
      ['a15', 'Sé qué ítems forman cada dimensión, cuáles son inversos y cómo se puntúa', 'Escríbelo antes de aplicarlo. Es la causa de muchos errores al calcular los totales.', 'lab-escala', 0, 'esc'],
      ['a16', 'He revisado mi instrumento con especialistas y con un piloto', 'Personas expertas valoran cada ítem y un grupo pequeño comprueba que se entiende y cuánto se tarda.', 'diseno', 1, 'pro']
    ]],
    ['Ética y plan de análisis', [
      ['a17', 'Tengo la aprobación ética y el permiso del centro, o sé que no los necesito', 'Pregúntalo en tu universidad. Se pide antes de recoger datos: después no tiene arreglo.', 'estructura', 1],
      ['a18', 'El consentimiento explica para qué es, qué se hará con los datos y que se puede abandonar', 'Cumple también la ley de protección de datos de tu país.', 'estructura', 1],
      ['a19', 'Tengo prevista la autorización de las familias y el asentimiento de cada menor', 'Hacen falta los dos, y suelen tardar más de lo previsto.', 'estructura', 1, 'men'],
      ['a20', 'He escrito qué prueba responde a cada objetivo', 'Incluye el nivel de significación, el tamaño del efecto y qué harás si no se cumplen los supuestos.', 'arbol', 1],
      ['a21', 'Tengo un calendario realista y el visto bueno de quien me dirige', 'Reserva margen para permisos, para quienes no contesten y para corregir.', '', 0]
    ]]
  ] },
  { id: 'durante', t: 'Durante', sub: 'Desde el primer participante hasta el último análisis.', bl: [
    ['Recogida de datos', [
      ['d1', 'Aplico las mismas instrucciones y condiciones a todo el mundo', 'Ten un guion escrito. Si alguien te ayuda, que use el mismo.', '', 1],
      ['d2', 'Nadie entra en el estudio sin haber dado su consentimiento', 'En un formulario en línea, debe ser la primera pantalla.', 'estructura', 1],
      ['d3', 'Anoto cuántas personas invité, cuántas aceptaron y cuántas perdí, y por qué', 'Lo necesitarás en el apartado de participantes y no se puede reconstruir de memoria.', 'muestra', 1],
      ['d4', 'Registro cualquier cambio respecto al proyecto', 'Fecha, qué cambió y motivo. Un cambio explicado es aceptable; uno oculto, no.', '', 0],
      ['d5', 'Compruebo que el programa se aplica como estaba previsto', 'Sesiones impartidas, asistencia y duración real.', 'diseno', 0, 'int']
    ]],
    ['Base de datos', [
      ['d6', 'Guardo intacto el archivo original y trabajo sobre una copia', 'Haz copias de seguridad en dos sitios distintos y protegidos.', 'descriptiva', 1],
      ['d7', 'La base usa códigos en vez de nombres', 'La lista que une código y persona va en otro archivo, protegido y aparte.', 'descriptiva', 1],
      ['d8', 'Tengo un diccionario de variables', 'Nombre, significado, códigos y rango posible de cada columna.', 'descriptiva', 0],
      ['d9', 'He buscado duplicados, valores imposibles y datos perdidos', 'Decide cómo tratarlos con una regla, no caso por caso según convenga.', 'descriptiva', 1],
      ['d10', 'He recodificado los ítems inversos y calculado la fiabilidad en mi muestra', 'Informa α u ω de cada dimensión. No basta con la del manual.', 'lab-escala', 1, 'esc']
    ]],
    ['Análisis', [
      ['d11', 'He descrito y dibujado los datos antes de hacer pruebas', 'Un gráfico descubre en segundos lo que una tabla esconde.', 'lab-datos', 0],
      ['d12', 'He revisado los supuestos de cada prueba', 'Por grupo o con los residuos, y con gráficos, no solo con Shapiro-Wilk.', 'supuestos', 0],
      ['d13', 'Sigo el plan escrito y marco como exploratorio lo que añado', 'No busques entre muchas pruebas la que salga significativa.', 'elegir', 1],
      ['d14', 'Cada resultado tiene su tamaño del efecto y su intervalo', 'La <i>p</i> sola no dice cuánto importa.', 'inferencia', 1, 'hip'],
      ['d15', 'Puedo repetir todo el análisis desde el archivo original', 'Guarda la sintaxis, el script de R o el archivo de jamovi o JASP.', 'tutoriales', 0]
    ]]
  ] },
  { id: 'despues', t: 'Después', sub: 'De la redacción a la defensa.', bl: [
    ['Resultados', [
      ['p1', 'Hay un resultado para cada objetivo, en el mismo orden', 'Si un objetivo no tiene resultado, o al revés, algo sobra o falta.', 'reportar', 1],
      ['p2', 'Los números coinciden en el texto, en las tablas y en la salida del programa', 'Revisa uno por uno los signos, los grados de libertad y las <i>p</i>.', 'lab-comprueba', 1],
      ['p3', 'Informo también lo que no salió significativo', 'Escribe «no se detectó», no «no existe».', 'reportar', 1, 'hip'],
      ['p4', 'Tablas y figuras tienen número, título y nota, en el formato que pide mi universidad', 'Se entienden sin leer el texto.', 'tu-apa', 0]
    ]],
    ['Discusión y conclusiones', [
      ['p5', 'Las conclusiones responden a los objetivos y no van más allá del diseño', 'Busca en tu texto «efecto», «influye» y «causa» y comprueba si puedes sostenerlos.', 'errores', 1],
      ['p6', 'Comparo mis resultados con los estudios que cité', 'También con los que encontraron lo contrario.', 'lab-ficha', 0],
      ['p7', 'Las limitaciones dicen cómo pudieron cambiar el resultado', '«La muestra fue pequeña» no basta: explica qué efecto no podías detectar.', 'reportar', 1],
      ['p8', 'No aparecen datos nuevos en las conclusiones', 'Todo lo que concluyes se presentó antes en los resultados.', 'estructura', 0]
    ]],
    ['Entrega y defensa', [
      ['p9', 'Todo lo citado está en las referencias, y al revés', 'He leído lo que cito, no solo su resumen.', 'referencias', 1],
      ['p10', 'Título, resumen, objetivos y conclusiones cuentan la misma tesis', 'Léelos seguidos. Los cambios de última hora se notan aquí.', 'estructura', 1],
      ['p11', 'He comprobado las normas de formato, similitud y uso de inteligencia artificial de mi universidad', 'Cada universidad tiene las suyas y cambian de un curso a otro.', '', 1],
      ['p12', 'Los anexos incluyen instrumentos, permisos y consentimiento, sin datos personales', 'Tapa nombres, firmas y teléfonos.', '', 1],
      ['p13', 'He ensayado la defensa con tiempo y con preguntas difíciles', 'Prepara el porqué del diseño, de la muestra y de cada prueba.', 'reportar', 0],
      ['p14', 'Sé dónde se guardan los datos y cuándo se eliminan', 'Cumple lo que prometiste en el consentimiento.', '', 0]
    ]]
  ] }
];
const CHKD = [['desc', 'Descriptivo: describo una o varias variables'], ['rel', 'Correlacional o comparativo, sin intervenir'], ['int', 'Con intervención: aplico un programa o tratamiento']];
const CHKI = [['val', 'Cuestionarios o tests ya validados'], ['pro', 'Cuestionario propio o adaptado por mí'], ['otro', 'Registros, medidas físicas u otros datos']];
const chkVale = c => !c || ({ hip: () => V('ck-d') !== 'desc', int: () => V('ck-d') === 'int', esc: () => V('ck-i') !== 'otro', pro: () => V('ck-i') === 'pro', men: () => V('ck-m') === 'si' }[c])();
HERR['checklist'] = {
  t: 'Checklist de tesis cuantitativa', d: 'Marca lo que ya tienes, antes, durante y después de la tesis, y descubre qué te falta para avanzar con seguridad.',
  html: () => `<div class="tool ck"><div>${sel('ck-d', 'Mi estudio es', CHKD, 'rel')}${sel('ck-i', 'Mido con', CHKI, 'val')}${sel('ck-m', 'Participan menores de edad', [['no', 'No'], ['si', 'Sí']], 'no')}<div id="ck-r" aria-live="polite"></div><div class="btns">${btn('cop', 'Copiar lo pendiente')}${btn('lim', 'Empezar de cero', 'sec')}</div><p class="nota">Se guarda en este navegador. Los puntos cambian según tu tipo de estudio.</p></div>
  <div><div class="sel ckf" role="group" aria-label="Fase de la tesis">${CHK.map(p => `<button type="button" data-do="fase" data-f="${p.id}">${p.t}</button>`).join('')}</div>${CHK.map(p => `<section data-fase="${p.id}" aria-label="${p.t}"><h2>${p.t}</h2><p class="sub">${p.sub}</p>${p.bl.map(([b, l]) => `<div data-bl><h3>${b}</h3>${l.map(([id, t, c, e, k, si]) => `<div class="cki" data-c="${si || ''}"><input type="checkbox" id="ck-${id}" data-ck="${id}"><div><label for="ck-${id}">${t}${k ? ' <strong>Clave</strong>' : ''}</label><p>${c}${e ? ` <a href="#${e}">${CHKE[e] || 'Repasar'}</a>` : ''}</p></div></div>`).join('')}</div>`).join('')}</section>`).join('')}</div></div>`,
  ini(r) { st.v.ck = st.v.ck || {}; mem.ck = mem.ck || 'antes'; $$('[data-ck]', r).forEach(e => { e.checked = !!st.v.ck[e.dataset.ck]; e.addEventListener('change', () => { if (e.checked) st.v.ck[e.dataset.ck] = 1; else delete st.v.ck[e.dataset.ck]; guardar(); this.up(r); }); }); },
  lista() { return CHK.map(p => ({ p, l: p.bl.flatMap(b => b[1]).filter(q => chkVale(q[5])) })); },
  up(r) {
    $$('.cki', r).forEach(e => e.hidden = !chkVale(e.dataset.c)); $$('[data-bl]', r).forEach(b => b.hidden = !$$('.cki', b).some(e => !e.hidden));
    $$('[data-fase]', r).forEach(e => e.hidden = e.dataset.fase !== mem.ck); $$('[data-f]', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === mem.ck));
    const L = this.lista(); L.forEach(x => { $(`[data-f=${x.p.id}]`, r).innerHTML = `${x.p.t}<small>${x.l.filter(q => st.v.ck[q[0]]).length} de ${x.l.length}</small>`; });
    const ok = q => st.v.ck[q[0]], F = L.find(x => x.p.id === mem.ck), h = F.l.filter(ok).length, fc = F.l.filter(q => q[4] && !ok(q)), n = F.l.length, i = CHK.indexOf(F.p);
    const T = { antes: ['Todavía no recojas datos', 'Vas bien: puedes empezar a recoger datos', 'Tienes lo imprescindible'], durante: ['Aún no pases a redactar', 'Vas bien: puedes redactar los resultados', 'Tienes lo imprescindible'], despues: ['Aún no la entregues', 'Lista para entregar y defender', 'Tienes lo imprescindible'] }[mem.ck];
    const pr = i > 0 ? L.slice(0, i).flatMap(x => x.l.filter(q => q[4] && !ok(q))).length : 0;
    $('#ck-r', r).innerHTML = kpi([[`${h} de ${n}`, `puntos de «${F.p.t}»`], [fc.length, fc.length === 1 ? 'punto clave pendiente' : 'puntos clave pendientes']]) + (h === 0 ? '<p>Marca solo lo que podrías enseñar hoy a quien dirige tu tesis.</p>' : fc.length ? `<div class="ojo"><b>${T[0]}</b><p>Resuelve primero ${fc.length > 3 ? 'estos puntos clave, en este orden' : fc.length === 1 ? 'este punto clave' : 'estos puntos clave'}:</p><ol>${fc.slice(0, 3).map(q => `<li>${q[1]}</li>`).join('')}</ol>${fc.length > 3 ? `<p>Y ${fc.length - 3} más.</p>` : ''}</div>` : `<div class="ej"><b>${h === n ? T[1] : T[2]}</b><p>${h === n ? 'Has completado esta fase. Revísala con quien dirige tu tesis.' : `Completa ${n - h === 1 ? 'el punto que queda' : `los ${n - h} que quedan`} para llegar con más seguridad.`}</p></div>`) + (pr ? `<p class="nota">Ojo: te ${pr === 1 ? 'queda 1 punto clave' : `quedan ${pr} puntos clave`} de una fase anterior.</p>` : '');
  },
  act: {
    fase(r, b) { mem.ck = b.dataset.f; HERR['checklist'].up(r); const s = $('.ckf', r); if (s.getBoundingClientRect().top < 50) scrollTo(0, s.parentElement.getBoundingClientRect().top + scrollY - 70); },
    cop(r, b) { const x = HERR['checklist'].lista().map(({ p, l }) => { const q = l.filter(q => !st.v.ck[q[0]]); return q.length ? `${p.t.toUpperCase()}\n${q.map(q => `[ ] ${q[1]}${q[4] ? ' (clave)' : ''}`).join('\n')}` : ''; }).filter(Boolean).join('\n\n'); copiar(b, x || 'No queda ningún punto pendiente.'); },
    lim(r, b) { if (b.dataset.ok) { delete b.dataset.ok; st.v.ck = {}; guardar(); $$('[data-ck]', r).forEach(e => e.checked = false); b.textContent = 'Empezar de cero'; HERR['checklist'].up(r); } else { b.dataset.ok = 1; b.textContent = 'Pulsa otra vez para borrar tus marcas'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Empezar de cero'; }, 4000); } }
  }
};
const CHKE = { 'lab-ficha': 'Hacer fichas de artículos', 'lab-objetivos': 'Construir el objetivo', objetivos: 'Repasar objetivos y variables', diseno: 'Repasar diseño y validez', muestra: 'Repasar la muestra', 'lab-muestra': 'Calcular la muestra', 'lab-escala': 'Organizar los ítems', arbol: 'Elegir la prueba', 'sim-tercera': 'Ver la tercera variable', 'caso-cuasi': 'Ver un caso real', estructura: 'Repasar la estructura', descriptiva: 'Repasar la base de datos', 'lab-datos': 'Analizar mis datos', supuestos: 'Repasar los supuestos', elegir: 'Repasar el plan de análisis', inferencia: 'Repasar efecto e intervalo', tutoriales: 'Ver los tutoriales', reportar: 'Repasar la redacción', 'lab-comprueba': 'Comprobar mis resultados', 'tu-apa': 'Formato de tablas y figuras', errores: 'Practicar con errores', referencias: 'Ver las fuentes' };
