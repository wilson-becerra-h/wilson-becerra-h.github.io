/* Módulos 1 a 6. Cada módulo: id, grupo, t (título), sub (qué sabrás hacer), lab (herramientas ligadas), html */
const T = (h, rows, cls = 'stack') => `<div class="scroll"><table class="${cls}"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const FX = (tex, txt = '') => `<figure class="fx"><div class="scroll">\\[${tex}\\]</div>${txt ? `<figcaption>${txt}</figcaption>` : ''}</figure>`;
const EJ = x => `<aside class="ej"><b>En la tesis de ejemplo</b>${x}</aside>`;
const OJO = x => `<aside class="ojo"><b>Error frecuente</b>${x}</aside>`;
const MODULOS = [];

MODULOS.push({ id: 'objetivos', grupo: 'Metodología', t: 'Pregunta, objetivos e hipótesis', sub: 'Pasar de un tema vago a objetivos que ya dicen qué análisis harás.', lab: [['lab-objetivos', 'Constructor de objetivos']], html: String.raw`
<p>El objetivo es la pieza que decide todo lo demás. Su verbo fija el diseño, el diseño fija los datos y los datos fijan la prueba estadística. Si al leer un objetivo no puedes imaginar la tabla de resultados que lo responde, todavía no está terminado.</p>
<h3>Del tema a la pregunta</h3>
<ol class="pasos"><li><b>Tema.</b> Ansiedad ante los exámenes.</li><li><b>Problema.</b> Qué se desconoce, qué falla o qué resultados se contradicen, apoyado en citas. Ejemplo: hay talleres de técnicas de estudio, pero no se sabe si añadir tutoría aporta algo.</li><li><b>Pregunta.</b> ¿El taller, con o sin tutoría, reduce la ansiedad ante los exámenes en estudiantes de primer curso, frente a no recibir nada?</li><li><b>Objetivo.</b> La pregunta convertida en una acción que se puede comprobar.</li></ol>
<p>Dos filtros ayudan antes de seguir. <b>PICO</b> comprueba que la pregunta esté completa: población, intervención o exposición, comparación y resultado (<i>outcome</i>). <b>FINER</b> comprueba que merezca la pena: factible, interesante, novedosa, ética y relevante. Muchas tesis se atascan en la F: no hay acceso a la muestra, tiempo o instrumento validado.</p>
<h3>El verbo del objetivo elige el análisis</h3>
${T(['Nivel', 'Verbos', 'Diseño habitual', 'Análisis que implica'], [
  ['Describir', 'describir, caracterizar, estimar, identificar', 'Descriptivo, transversal', 'Frecuencias, medias, medianas e intervalos de confianza'],
  ['Comparar', 'comparar, contrastar', 'Grupos ya formados o medidas repetidas', 't de Welch, ANOVA, Mann-Whitney, χ²'],
  ['Relacionar', 'relacionar, asociar, correlacionar', 'Correlacional', 'Pearson, Spearman, χ², V de Cramér'],
  ['Predecir', 'predecir, estimar en qué medida', 'Correlacional o de cohortes', 'Regresión lineal o logística'],
  ['Explicar o evaluar un efecto', 'evaluar el efecto, determinar la eficacia', 'Experimental; cuasiexperimental con cautela', 'ANOVA, ANCOVA, modelos mixtos'],
  ['Validar', 'validar, adaptar, analizar las propiedades psicométricas', 'Instrumental', 'Fiabilidad, análisis factorial']])}
${OJO('<p>Escribir «determinar el <em>efecto</em>» o «la <em>influencia</em>» cuando el estudio es una encuesta transversal. Con ese diseño solo puedes hablar de asociación. El tribunal suele detectar esta incoherencia en la primera lectura.</p>')}
<h3>Cómo se construye un objetivo</h3>
<p class="regla">Verbo en infinitivo + variable o relación + población + lugar y periodo</p>
${T(['Mal planteado', 'Por qué falla', 'Mejor'], [
  ['Conocer la ansiedad de los alumnos', '«Conocer» no se puede comprobar; falta población y contexto', 'Estimar el nivel medio de ansiedad ante los exámenes en estudiantes de primer curso de la Facultad de Educación, curso 2025-2026'],
  ['Aplicar un cuestionario a 72 estudiantes', 'Es una tarea, no un objetivo', 'Comparar la ansiedad de quienes reciben taller, taller con tutoría o ninguna intervención'],
  ['Demostrar que el taller funciona', 'Da el resultado por hecho', 'Evaluar el efecto del taller sobre la ansiedad ante los exámenes'],
  ['Analizar la edad, el sexo, el estrés, las notas y el sueño', 'Junta cinco objetivos y no dice qué se hace con ellos', 'Un objetivo específico por cada relación o comparación']])}
<p>El <b>objetivo general</b> es uno y cubre toda la investigación. Los <b>específicos</b>, normalmente de tres a cinco, son los pasos que lo completan: cada uno se responde con un resultado concreto. Prueba de calidad: si cumples todos los específicos, el general queda respondido; si sobra alguno, pertenece a otra tesis.</p>
<h3>Hipótesis</h3>
<p>La hipótesis es una respuesta provisional que los datos pueden contradecir. Solo la necesitan los objetivos que comparan, relacionan o evalúan; uno puramente descriptivo no lleva hipótesis. En la estadística se traduce en un par:</p>
${FX(String.raw`H_0:\ \mu_1=\mu_2=\mu_3 \qquad H_1:\ \text{al menos una media es distinta}`, 'H₀ afirma que no hay diferencia o relación en la población. Se contrasta H₀; nunca se «demuestra» H₁.')}
<p>Una hipótesis <b>bilateral</b> dice que hay diferencia; una <b>unilateral</b> dice hacia dónde. Usa la unilateral solo si la dirección contraria no tendría ningún interés y lo dejaste escrito antes de ver los datos.</p>
${OJO('<p>Redactar la hipótesis después de ver los resultados y presentarla como si fuera previa. Se llama <i>HARKing</i> (Kerr, 1998) y convierte un hallazgo casual en una falsa confirmación. Si algo apareció por el camino, preséntalo como análisis exploratorio.</p>')}
<h3>Variables: papel y nivel de medida</h3>
${T(['Nivel', 'Qué permite', 'Ejemplo', 'Resumen'], [
  ['Nominal', 'Distinguir categorías', 'Grupo, titulación', 'Frecuencia y porcentaje'],
  ['Ordinal', 'Ordenar, sin distancias iguales', 'Un ítem tipo Likert, nivel educativo', 'Mediana, cuartiles, frecuencias'],
  ['Intervalo', 'Diferencias comparables, cero arbitrario', 'Puntuación total de una escala, temperatura en °C', 'Media y desviación típica'],
  ['Razón', 'Cero real; permite proporciones', 'Edad, horas de estudio, ingresos', 'Media y desviación típica, o mediana si es asimétrica']])}
<p>Según su papel son <b>independientes</b> (el factor o predictor), <b>dependientes</b> (el resultado), <b>de confusión</b> (se relacionan con ambas y pueden crear una relación falsa), <b>mediadoras</b> (explican por qué) o <b>moderadoras</b> (explican para quién o cuándo).</p>
<p><b>Operacionalizar</b> es decir con qué se mide exactamente cada variable. Sin esta tabla no se puede replicar el estudio:</p>
${T(['Variable', 'Definición operativa', 'Instrumento', 'Escala', 'Papel'], [
  ['Ansiedad ante los exámenes', 'Puntuación total de 0 a 100; más puntos, más ansiedad', 'Escala validada en población universitaria', 'Intervalo', 'Dependiente'],
  ['Intervención', 'Control, taller, taller con tutoría', 'Asignación registrada', 'Nominal', 'Independiente'],
  ['Horas de estudio', 'Horas semanales declaradas', 'Diario de una semana', 'Razón', 'Predictora']])}
<h3>La matriz de consistencia</h3>
<p>Una sola tabla que demuestra que todo encaja. Hazla antes de recoger datos y llévala a cada tutoría.</p>
${T(['Objetivo específico', 'Hipótesis', 'Variables', 'Análisis'], [
  ['Comparar la ansiedad entre los tres grupos', 'Las medias difieren', 'Grupo (3) → ansiedad', 'ANOVA de un factor con ω² y comparaciones de Tukey o Games-Howell'],
  ['Analizar el cambio en el grupo de taller', 'La ansiedad baja tras el taller', 'Momento (antes, después) → ansiedad', 't para muestras relacionadas con d e IC'],
  ['Relacionar horas de estudio y ansiedad', 'Relación negativa', 'Horas ↔ ansiedad', 'Correlación de Pearson con IC'],
  ['Comparar la proporción de aprobados', 'La proporción difiere', 'Grupo → aprobado (sí, no)', 'χ² con V de Cramér']])}` });

MODULOS.push({ id: 'estructura', grupo: 'Metodología', t: 'Estructura de una tesis', sub: 'Saber qué pregunta responde cada capítulo y qué se espera en él.', lab: [], html: String.raw`
<p>Una tesis empírica cuenta un argumento: qué no se sabía, cómo se ha averiguado, qué se ha encontrado y qué significa. Cada capítulo responde a una de esas preguntas y no invade la siguiente. La extensión que ves aquí es orientativa: manda siempre la normativa de tu universidad.</p>
${T(['Capítulo', 'Pregunta que responde', 'Contenido imprescindible', 'Extensión', 'Tiempo verbal'], [
  ['Resumen', '¿De qué va todo en un minuto?', 'Objetivo, método con <i>n</i>, resultado principal con cifras, conclusión y palabras clave', '150-300 palabras', 'Pasado'],
  ['Introducción', '¿Por qué hacía falta este estudio?', 'Problema, justificación, vacío, pregunta y objetivos', '5-10 %', 'Presente'],
  ['Marco teórico', '¿Qué se sabe ya?', 'Conceptos, modelos y estudios previos organizados por ideas, no por autores', '25-30 %', 'Presente y pasado'],
  ['Método', '¿Cómo se hizo, con detalle para repetirlo?', 'Diseño, participantes, instrumentos, procedimiento, ética y plan de análisis', '15-20 %', 'Pasado'],
  ['Resultados', '¿Qué se encontró?', 'Un apartado por objetivo, con tablas y figuras, sin interpretar', '15-20 %', 'Pasado'],
  ['Discusión', '¿Qué significa?', 'Respuesta a cada objetivo, comparación con otros estudios, limitaciones e implicaciones', '15-20 %', 'Presente y pasado'],
  ['Conclusiones', '¿Con qué debe quedarse quien lee?', 'Una respuesta breve por objetivo; ningún dato nuevo', '3-5 %', 'Presente'],
  ['Referencias y anexos', '¿En qué se apoya y dónde está el detalle?', 'Todo lo citado y solo lo citado; instrumentos, consentimiento, tablas extensas', 'Variable', '']])}
<h3>El orden en que conviene escribirla</h3>
<ol class="pasos"><li><b>Matriz de consistencia</b> con objetivos, hipótesis, variables y análisis.</li><li><b>Método</b>, en futuro para el proyecto y en pasado al terminar.</li><li><b>Tablas vacías</b> de resultados: la forma exacta de lo que vas a rellenar. Si no sabes dibujarlas, falta plan de análisis.</li><li><b>Marco teórico</b>, que acompaña a todo el proceso.</li><li><b>Resultados</b>, luego <b>discusión</b>.</li><li><b>Introducción</b> definitiva, <b>conclusiones</b> y, al final, <b>resumen</b> y título.</li></ol>
<h3>La introducción: un embudo en cuatro movimientos</h3>
<ol class="pasos"><li><b>Territorio.</b> Por qué importa el tema, con un dato actual y citado.</li><li><b>Lo que se sabe.</b> Dos o tres hallazgos sólidos.</li><li><b>El vacío.</b> «Sin embargo, no se ha estudiado…», «los resultados se contradicen en…».</li><li><b>Tu aportación.</b> Objetivo general, específicos e hipótesis.</li></ol>
<h3>El marco teórico no es un listado de resúmenes</h3>
<p>Organízalo por conceptos o relaciones. Cada apartado termina con lo que implica para tu estudio. Anota de cada artículo: diseño, muestra, instrumento, tamaño del efecto y limitación. Esa ficha te servirá dos veces: ahora, para calcular la muestra; al final, para la discusión.</p>
${OJO('<p>«García (2019) dice… López (2020) dice… Pérez (2021) dice…». Escribe la idea primero y agrupa a quienes la apoyan: «La ansiedad se asocia con peor rendimiento (García, 2019; López, 2020), aunque la relación es débil en muestras de posgrado (Pérez, 2021)».</p>')}
<h3>El apartado de método, pieza a pieza</h3>
<ul><li><b>Diseño.</b> Nómbralo con una clasificación citada, por ejemplo Ato, López y Benavente (2013).</li><li><b>Participantes.</b> Población, criterios, muestreo, justificación del tamaño, cuántos se invitaron, cuántos quedaron y por qué se perdió el resto.</li><li><b>Instrumentos.</b> Qué mide cada uno, ítems, rango, ejemplo de ítem, validez previa y fiabilidad <em>en tu muestra</em>.</li><li><b>Procedimiento.</b> Quién, dónde, cuándo, cuánto duró y en qué orden.</li><li><b>Ética.</b> Aprobación del comité, consentimiento informado y protección de datos.</li><li><b>Análisis.</b> Software con versión, prueba por objetivo, α, tamaño del efecto, tratamiento de datos perdidos y qué harías si fallan los supuestos.</li></ul>
<h3>Participantes y procedimiento, sin huecos</h3>
<p>Son los dos apartados que más se devuelven con correcciones. Un buen texto permite que otra persona repita tu estudio. En una tesis te pedirán «población y muestra»; en un artículo la misma información va en «participantes».</p>
${T(['Participantes', 'Procedimiento'], [
  ['Cuántas personas entraron y cuántas quedaron al final, con el motivo de cada pérdida', 'Quién autorizó el estudio: comité de ética, institución, código'],
  ['Edad (media, <i>DT</i> y rango) y sexo o género, solo lo que sea relevante', 'Cómo se invitó y quién lo hizo'],
  ['De dónde proceden: centro, carrera, ciudad, sin identificar a nadie', 'Consentimiento informado y, con menores, autorización y asentimiento'],
  ['Tipo de muestreo y criterios de inclusión y exclusión', 'Modalidad: en línea, en papel, en grupo; duración'],
  ['Justificación del tamaño', 'Fechas de recogida y orden de los instrumentos'],
  ['Compensación, si la hubo', 'Qué se hizo con los datos: anonimato, custodia y eliminación']])}
<p class="reporte">Participaron 212 estudiantes de [carrera] (61 % mujeres), de entre 18 y 29 años (<i>M</i> = 21.3, <i>DT</i> = 2.4), seleccionados por conveniencia en dos universidades de [ciudad]. De las 230 personas invitadas, 9 no completaron el cuestionario y 9 no cumplían los criterios.</p>
<h3>La discusión en cinco movimientos</h3>
<ol class="pasos"><li><b>Responde</b> al objetivo en una frase sin números.</li><li><b>Compara</b> con dos o tres estudios: coincide, difiere y en qué magnitud.</li><li><b>Explica</b> por qué, con la teoría del marco.</li><li><b>Limita.</b> Qué debilidad afecta a qué conclusión y en qué dirección.</li><li><b>Proyecta.</b> Qué debería hacer alguien con este resultado y qué estudio falta.</li></ol>
${EJ('<p>«Quienes asistieron al taller mostraron menos ansiedad que el grupo control, y añadir tutoría no aportó una mejora detectable. Con 24 personas por grupo, sin embargo, el intervalo de la diferencia entre ambos talleres va de −4.4 a 10.0 puntos, así que no se puede descartar una ventaja moderada de la tutoría». La limitación está unida al resultado al que afecta.</p>')}
${OJO('<p>Cerrar con limitaciones genéricas («la muestra fue pequeña»). Di qué consecuencia tuvo: qué efecto no pudiste detectar o a quién no puedes generalizar.</p>')}` });

MODULOS.push({ id: 'diseno', grupo: 'Metodología', t: 'Diseño y validez', sub: 'Identificar tu diseño y la conclusión más fuerte que permite.', lab: [], html: String.raw`
<p>El diseño, y no la prueba estadística, es lo que autoriza a hablar de causa. Un ANOVA sobre grupos que se formaron solos no demuestra causalidad por muy pequeño que sea el valor <i>p</i>.</p>
<h3>Tres preguntas para nombrar tu diseño</h3>
<ol class="pasos"><li><b>¿Intervienes?</b> Si solo observas, es observacional. Si aplicas algo, sigue.</li><li><b>¿Asignas al azar a las personas?</b> Sí: experimental. No: cuasiexperimental.</li><li><b>¿Cuántas veces mides?</b> Una: transversal. Varias: longitudinal o de medidas repetidas.</li></ol>
${T(['Diseño', 'Qué lo define', 'Qué puedes concluir', 'Amenaza principal'], [
  ['Experimental', 'Intervención y asignación aleatoria', 'Efecto causal en esa muestra y condiciones', 'Abandonos distintos por grupo'],
  ['Cuasiexperimental con control', 'Intervención en grupos ya formados', 'Efecto probable si los grupos eran comparables al inicio', 'Selección: los grupos ya eran distintos'],
  ['Pretest-postest sin control', 'Un grupo medido antes y después', 'Hubo cambio, sin saber por qué', 'Historia, maduración, aprendizaje de la prueba y regresión a la media'],
  ['Transversal comparativo o correlacional', 'Una sola medición, sin intervenir', 'Diferencia o asociación', 'Confusión y dirección de la relación'],
  ['Cohortes', 'Se sigue a expuestos y no expuestos', 'Asociación con orden temporal claro', 'Pérdidas durante el seguimiento'],
  ['Casos y controles', 'Se parte del resultado y se mira hacia atrás', 'Asociación, expresada como <i>odds ratio</i>', 'Sesgo de memoria y de selección']])}
<h3>Variables de confusión</h3>
<p>Una tercera variable confunde cuando influye en el supuesto factor y también en el resultado. Se controla <b>antes</b>, con aleatorización, restricción o emparejamiento, o <b>después</b>, con estratificación, ANCOVA o regresión. Después solo puedes controlar lo que mediste, por eso hay que pensarlo al elegir instrumentos.</p>
${EJ('<p>Si el taller fuera voluntario, se apuntarían las personas más motivadas. La motivación influye en asistir y en la ansiedad: la diferencia entre grupos mezclaría taller y motivación.</p>')}
<h3>Cuatro validezas</h3>
${T(['Validez', 'Pregunta', 'Se protege con'], [
  ['Interna', '¿El factor es la causa del cambio?', 'Azar, grupo control, cegamiento, pretest'],
  ['Externa', '¿A quién y a qué contextos se generaliza?', 'Muestreo, criterios claros, descripción de la muestra'],
  ['De constructo', '¿Mido lo que digo medir?', 'Instrumentos validados en una población parecida'],
  ['De conclusión estadística', '¿El análisis detecta lo que hay sin inventar?', 'Potencia, supuestos, corrección por comparaciones múltiples']])}
<h3>Fiabilidad del instrumento</h3>
<p>Un instrumento poco fiable añade ruido, reduce la potencia y rebaja las correlaciones observadas. Calcula la consistencia interna en tu propia muestra, aunque el manual ya la publique.</p>
${FX(String.raw`\alpha=\frac{k}{k-1}\left(1-\frac{\sum s_i^2}{s_T^2}\right)`, '<i>k</i>: número de ítems; <i>s</i>ᵢ²: varianza de cada ítem; <i>s</i><sub>T</sub>²: varianza de la puntuación total.')}
<p>Como orientación se pide .70 o más para investigar y .90 para decidir sobre personas. El alfa sube al añadir ítems y supone que todos pesan igual; el coeficiente omega (ω) no exige eso y se recomienda acompañarlo o sustituirlo. Recodifica los ítems inversos antes de calcularlo: un alfa bajo o negativo suele venir de ahí.</p>
<h3>El plan de análisis se escribe antes</h3>
<p>Fija por escrito hipótesis, variable principal, prueba, α, criterios de exclusión y manejo de datos perdidos. Registrarlo en una plataforma pública, como OSF, le pone fecha. No impide explorar: separa lo confirmatorio de lo exploratorio.</p>
${OJO('<p>Probar varias exclusiones, varias variables y varias pruebas y contar solo la que salió significativa. Con esa flexibilidad, la tasa de falsos positivos sube muy por encima del 5 % (Simmons et al., 2011).</p>')}` });

MODULOS.push({ id: 'muestra', grupo: 'Muestra y datos', t: 'Selección y tamaño de la muestra', sub: 'Definir quién entra, cómo se elige y cuántas personas necesitas.', lab: [['lab-muestra', 'Calculadora de muestra y potencia']], html: String.raw`
<h3>De la población a la muestra</h3>
<ol class="pasos"><li><b>Población diana.</b> A quién quieres generalizar: estudiantes de primer curso del país.</li><li><b>Población accesible.</b> A quién puedes llegar: los de tu universidad este curso.</li><li><b>Marco muestral.</b> La lista real de la que extraes: matrícula oficial.</li><li><b>Muestra invitada</b> y <b>muestra final</b>. La diferencia entre ambas se cuenta y se explica.</li></ol>
<h3>Criterios de selección</h3>
<p>Los de <b>inclusión</b> definen quién pertenece a la población. Los de <b>exclusión</b> se aplican solo a quienes ya cumplen los de inclusión y retiran casos por seguridad, por calidad del dato o porque confundirían el resultado. Un criterio de exclusión nunca es la negación de uno de inclusión.</p>
${T(['Inclusión', 'Exclusión', 'Eliminación posterior'], [
  ['Matriculado en primer curso en 2025-2026', 'Recibir ya tratamiento por ansiedad', 'Asistir a menos del 75 % del taller, si se declaró antes'],
  ['Tener 18 años o más', 'Haber participado en el estudio piloto', 'Dejar sin contestar más del 20 % de la escala'],
  ['Firmar el consentimiento', 'Cursar la asignatura por segunda vez', 'Retirar el consentimiento']])}
${OJO('<p>Inclusión: «tener 18 años o más». Exclusión: «ser menor de 18 años». Es el mismo criterio dos veces. Además, cada criterio estrecha la población a la que puedes generalizar: justifica todos.</p>')}
<h3>Tipos de muestreo</h3>
${T(['Tipo', 'Cómo se hace', 'Úsalo si', 'Límite'], [
  ['Aleatorio simple', 'Sorteo sobre la lista completa', 'Tienes marco muestral', 'Puede dejar fuera grupos pequeños'],
  ['Sistemático', 'Uno de cada <i>k</i> = <i>N</i>/<i>n</i>, con inicio al azar', 'Hay una lista o un flujo ordenado', 'Falla si la lista tiene un patrón periódico'],
  ['Estratificado', 'Sorteo dentro de cada estrato', 'Hay subgrupos que deben estar representados', 'Exige conocer el estrato de cada persona'],
  ['Por conglomerados', 'Se sortean aulas o centros enteros', 'La población está agrupada o dispersa', 'Necesita más muestra: efecto de diseño'],
  ['Por conveniencia', 'Quien está disponible', 'No hay otra opción realista', 'No representa a la población; decláralo'],
  ['Intencional o por criterios', 'Casos elegidos por su perfil', 'Estudio cualitativo o poblaciones raras', 'Depende del juicio de quien investiga'],
  ['Por cuotas', 'Conveniencia hasta llenar cupos', 'Encuestas rápidas', 'Imita la estructura, no el azar'],
  ['Bola de nieve', 'Cada participante trae a otros', 'Poblaciones difíciles de localizar', 'Redes parecidas entre sí']])}
<p>Los cuatro primeros son probabilísticos: cada persona tiene una probabilidad conocida de entrar. Muchas tesis usan muestreo por conveniencia. Es legítimo si lo nombras, describes bien a la muestra y no generalizas más allá.</p>
<h3>¿Hay una fórmula para la muestra?</h3>
<p>Oirás las dos respuestas, y ambas tienen su parte de razón. Hay fórmulas, pero cada una contesta a una pregunta distinta:</p>
${T(['Tu objetivo', 'Qué usar', 'Error habitual'], [
  ['Estimar un porcentaje o una media de una población, con sorteo', 'La fórmula del margen de error, con o sin población finita', 'Usarla con una muestra por conveniencia y afirmar que es representativa'],
  ['Comparar grupos o relacionar variables', 'Análisis de potencia con el efecto mínimo que te importa', 'Usar la fórmula del margen de error porque da un número «oficial»'],
  ['Validar un instrumento o estimar un modelo con muchas variables', 'Recomendaciones propias de esa técnica o simulación', 'Aplicar «10 personas por ítem» como si fuera una ley'],
  ['Llegar a toda una población pequeña', 'Censo: invita a todas las personas e informa la tasa de respuesta', 'Calcular una muestra que no hacía falta']])}
<h3>Tamaño si quieres estimar</h3>
<p>Para una proporción, con margen de error <i>e</i>. Si no conoces <i>p</i>, usa 0.5, que da el tamaño mayor:</p>
${FX(String.raw`n_0=\frac{z^2\,p(1-p)}{e^2}=\frac{1.96^2\cdot 0.5\cdot 0.5}{0.05^2}=384.2\ \rightarrow\ 385`)}
<p>Si la población es pequeña y conocida, se corrige. Con <i>N</i> = 1200:</p>
${FX(String.raw`n=\frac{N\,z^2p(1-p)}{e^2(N-1)+z^2p(1-p)}=\frac{1200\cdot 0.9604}{0.0025\cdot 1199+0.9604}=291.2\ \rightarrow\ 292`)}
<p>Para una media, con desviación típica esperada σ:</p>
${FX(String.raw`n=\left(\frac{z\,\sigma}{e}\right)^2`)}
<p>Estas fórmulas suponen muestreo aleatorio simple. Con una muestra por conveniencia el cálculo no la vuelve representativa.</p>
<h3>Tamaño si quieres comparar o relacionar</h3>
<p>Aquí no sirve el margen de error: hace falta un análisis de potencia. Fijas α, la potencia deseada (1 − β) y el efecto más pequeño que te importaría encontrar.</p>
${FX(String.raw`n_{\text{por grupo}}\approx\frac{2\,(z_{1-\alpha/2}+z_{1-\beta})^2}{d^2}=\frac{2\,(1.96+0.84)^2}{0.5^2}\approx 63`, 'La aproximación normal se queda un poco corta; el cálculo exacto con la distribución <i>t</i> da 64 por grupo.')}
${FX(String.raw`n\approx\left(\frac{z_{1-\alpha/2}+z_{1-\beta}}{\tfrac12\ln\frac{1+r}{1-r}}\right)^2+3`, 'Para una correlación. Con <i>r</i> = .30 resultan 85 personas.')}
${T(['Análisis (α = .05 bilateral, potencia .80)', 'Efecto pequeño', 'Mediano', 'Grande'], [
  ['Dos grupos, por grupo (<i>d</i> = 0.2, 0.5, 0.8)', '394', '64', '26'],
  ['Medidas relacionadas, pares (<i>d<sub>z</sub></i> = 0.2, 0.5, 0.8)', '199', '34', '15'],
  ['ANOVA de 3 grupos, por grupo (<i>f</i> = .10, .25, .40)', '323', '53', '22'],
  ['Correlación, total (<i>r</i> = .10, .30, .50)', '783', '85', '30']])}
<p class="nota">En la correlación se usa la fórmula de arriba. Los programas con cálculo exacto pueden dar una persona menos: 782, 85 y 29 con el paquete pwr de R.</p>
<h3>¿De dónde sale el efecto esperado?</h3>
<ol class="pasos"><li><b>Mínimo relevante.</b> ¿Cuántos puntos de mejora justificarían aplicar el taller? Es la mejor opción.</li><li><b>Metaanálisis</b> o varios estudios parecidos. Recorta un poco: lo publicado suele exagerar.</li><li><b>Un estudio previo</b>, usando el límite prudente de su intervalo.</li><li><b>Etiquetas de Cohen</b>, solo si no hay nada mejor, y dilo.</li></ol>
<h3>Ajustes que casi todo el mundo olvida</h3>
${FX(String.raw`n_{\text{reclutar}}=\frac{n}{1-\text{pérdidas}}\qquad\text{DEFF}=1+(m-1)\,\text{ICC}`, 'Con 64 por grupo y un 15 % de pérdidas hay que reclutar 76. Con aulas de 25 personas y una correlación intraclase de .05, el efecto de diseño es 2.2: necesitas 2.2 veces más muestra.')}
<h3>Si la muestra ya está cerrada</h3>
<p>No inventes un cálculo a posteriori. Lakens (2022) reconoce varias justificaciones honestas: medir a toda la población, límite de recursos, precisión, potencia previa. Con <i>n</i> fijo, haz un <b>análisis de sensibilidad</b>: qué efecto mínimo podías detectar.</p>
${EJ('<p>Con 24 personas por grupo, la comparación de dos grupos tiene potencia .80 solo para efectos de <i>d</i> = 0.83 o mayores. Si el efecto real fuera mediano (<i>d</i> = 0.5), la potencia sería de .40: más probable no detectarlo que detectarlo.</p>')}` });

MODULOS.push({ id: 'descriptiva', grupo: 'Muestra y datos', t: 'Preparar y describir los datos', sub: 'Dejar la base limpia y elegir el resumen correcto para cada variable.', lab: [['tu-describir', 'Tutorial con capturas'], ['lab-datos', 'Analizador de datos'], ['sim-poblacion', 'Simulador de distribuciones']], html: String.raw`
<h3>Una base de datos que no dé problemas</h3>
<ul><li>Una fila por participante y una columna por variable. Las medidas repetidas van en columnas distintas (ansiedad_pre, ansiedad_post).</li><li>Nombres cortos, sin espacios ni tildes. Un <b>diccionario</b> aparte explica cada variable, sus códigos y su rango.</li><li>Guarda el archivo original intacto. Limpia en una copia y anota cada cambio.</li><li>Identificadores en vez de nombres; la clave que los une, en otro archivo protegido.</li><li>Los datos perdidos se dejan vacíos o con un código declarado. Un 999 sin declarar arruina la media.</li></ul>
<h3>Revisión en seis pasos</h3>
<ol class="pasos"><li>Duplicados y filas vacías.</li><li>Valores imposibles: una edad de 210, un 6 en una escala de 1 a 5.</li><li>Ítems inversos recodificados: nuevo = mínimo + máximo − viejo.</li><li>Datos perdidos: cuántos, en qué variables y si siguen un patrón.</li><li>Valores atípicos.</li><li>Puntuaciones totales y fiabilidad.</li></ol>
<h3>Datos perdidos</h3>
<p>Importa más el motivo que la cantidad. Si faltan <b>completamente al azar</b> (MCAR), eliminar casos solo resta potencia. Si dependen de variables que sí mediste (MAR), la imputación múltiple o la máxima verosimilitud corrigen el sesgo. Si dependen del propio valor que falta (MNAR), por ejemplo quien tiene más ansiedad no contesta, ningún método lo arregla del todo y hay que discutirlo. Sustituir por la media es mala idea: encoge la variabilidad y las correlaciones.</p>
<h3>Qué resumen usar</h3>
${T(['Variable', 'Centro', 'Dispersión', 'Gráfico'], [
  ['Categórica', 'Moda', '<i>n</i> y %', 'Barras'],
  ['Ordinal', 'Mediana', 'Q1 y Q3', 'Barras apiladas'],
  ['Cuantitativa simétrica', 'Media', 'Desviación típica', 'Histograma, caja'],
  ['Cuantitativa asimétrica o con atípicos', 'Mediana', 'Rango intercuartílico', 'Caja con puntos, histograma'],
  ['Dos cuantitativas', '', 'Covarianza, <i>r</i>', 'Dispersión']])}
<h3>Fórmulas</h3>
${FX(String.raw`\bar x=\frac{\sum x_i}{n}\qquad s=\sqrt{\frac{\sum (x_i-\bar x)^2}{n-1}}\qquad CV=\frac{s}{\bar x}\cdot 100`)}
${FX(String.raw`EE=\frac{s}{\sqrt n}\qquad IC_{95\%}=\bar x\pm t_{.975,\,n-1}\cdot EE`)}
${FX(String.raw`RIC=Q_3-Q_1\qquad \text{atípico si } x<Q_1-1.5\,RIC\ \text{ o }\ x>Q_3+1.5\,RIC`)}
${FX(String.raw`G_1=\frac{n}{(n-1)(n-2)}\sum\left(\frac{x_i-\bar x}{s}\right)^3`, 'Asimetría con corrección para muestras, la que dan SPSS, JASP y jamovi: 0 si es simétrica, positiva con cola a la derecha, negativa con cola a la izquierda.')}
<h3>Desviación típica y error típico no son lo mismo</h3>
<p>La <b>desviación típica</b> dice cuánto varían las personas. No se reduce al aumentar la muestra. El <b>error típico</b> dice cuánto variaría la media si repitieras el estudio, y baja con √<i>n</i>. Para describir a la muestra se usa la desviación típica; para hablar de la media poblacional, el intervalo de confianza.</p>
${EJ('<p>Grupo control: <i>n</i> = 24, <i>M</i> = 57.2, <i>DT</i> = 9.6. El error típico es 9.64/√24 = 1.97 y el IC 95 % de la media, [53.1, 61.2]. Las personas se separan de la media unos 10 puntos; la media se conoce con un margen de unos 4.</p>')}
<h3>Cuando la media engaña</h3>
${EJ('<p>Minutos diarios de repaso de 30 estudiantes: <i>M</i> = 31.7, <i>DT</i> = 19.0, pero la mediana es 29.5 y dos personas (75 y 86 min) superan el límite de 38.75 + 1.5 · 20.5 = 69.5. La asimetría es 1.19. Aquí conviene informar <i>Mdn</i> = 29.5, RIC [18.3, 38.8].</p>')}
<h3>Qué hacer con los atípicos</h3>
<ol class="pasos"><li><b>¿Es un error?</b> Corrígelo con la fuente o trátalo como perdido.</li><li><b>¿Pertenece a otra población?</b> Exclúyelo solo si incumple un criterio fijado antes.</li><li><b>¿Es real?</b> Se queda. Usa un método robusto o presenta el análisis con y sin él.</li></ol>
${OJO('<p>Borrar atípicos hasta que el resultado sale significativo. Si excluyes, informa cuántos, con qué regla y si cambia la conclusión.</p>')}
<h3>La tabla 1 de tu tesis</h3>
<p><b>Tabla 1</b><br><i>Ansiedad ante los exámenes según el grupo</i></p>
${T(['Grupo', '<i>n</i>', '<i>M</i>', '<i>DT</i>', 'IC 95 % de la media', 'Mín-Máx'], [['Control', '24', '57.2', '9.6', '[53.1, 61.2]', '39-74'], ['Taller', '24', '48.2', '10.2', '[43.9, 52.5]', '25-65'], ['Taller con tutoría', '24', '45.4', '11.3', '[40.6, 50.2]', '30-66']])}
<p class="nota"><i>Nota.</i> Rango posible: 0-100. Datos ficticios creados para este laboratorio.</p>` });

MODULOS.push({ id: 'supuestos', grupo: 'Muestra y datos', t: 'Distribución y supuestos', sub: 'Comprobar lo que exige cada prueba y saber qué hacer cuando falla.', lab: [['tu-describir', 'Tutorial con capturas'], ['sim-poblacion', 'Simulador de distribuciones'], ['lab-datos', 'Analizador de datos']], html: String.raw`
<p>Un supuesto es una condición que hace fiable el valor <i>p</i>. No todos pesan igual. Como orientación, este es el orden de importancia: <b>independencia</b>, luego <b>ausencia de casos muy influyentes</b>, luego <b>varianzas parecidas</b> y, en último lugar, <b>normalidad</b>.</p>
<h3>¿Normalidad de qué?</h3>
<p>No de todos tus datos juntos. Lo que debe parecerse a una normal es:</p>
<ul><li><b>Dos grupos o ANOVA:</b> los datos dentro de cada grupo, o los residuos (cada dato menos la media de su grupo).</li><li><b>Medidas relacionadas:</b> las diferencias entre las dos medidas.</li><li><b>Regresión:</b> los residuos del modelo, no la variable dependiente.</li><li><b>Pearson:</b> importa para el IC y el valor <i>p</i>, no para calcular <i>r</i>.</li></ul>
${OJO('<p>Juntar los tres grupos y pasar Shapiro-Wilk. Si las medias son distintas, la mezcla puede tener varios picos aunque cada grupo sea perfectamente normal.</p>')}
<h3>Cómo se valora, por orden</h3>
<ol class="pasos"><li><b>Gráfico Q-Q.</b> Si los puntos siguen la recta, bien. Una curva en forma de arco indica asimetría; una S, colas largas o cortas.</li><li><b>Histograma o caja por grupo.</b> Busca colas, dos picos y atípicos.</li><li><b>Asimetría y curtosis.</b> Divide cada una por su error típico para obtener un valor <i>z</i>.</li><li><b>Shapiro-Wilk</b>, como apoyo.</li></ol>
${T(['Tamaño del grupo', 'Criterio orientativo (Kim, 2013)'], [
  ['Menos de 50', 'Normalidad dudosa si |<i>z</i>| de asimetría o curtosis supera 1.96'],
  ['De 50 a 300', 'Dudosa si |<i>z</i>| supera 3.29'],
  ['Más de 300', 'Ignora <i>z</i>; mira el histograma y si |asimetría| pasa de 2 o la curtosis de 7 (4 si tu programa da el exceso, como hacen SPSS y jamovi)']])}
<h3>La trampa de Shapiro-Wilk</h3>
<p>Su hipótesis nula es que los datos son normales. Con <i>p</i> &gt; .05 no se demuestra la normalidad, solo que no se detecta un problema. Con <i>n</i> = 10 casi nunca detecta nada; con <i>n</i> = 500 señala desviaciones sin consecuencias. Falla justo donde más falta haría.</p>
<p>Usarlo como interruptor automático («sale .04, me paso a Mann-Whitney») no es recomendable: altera la tasa de error de la prueba que eliges después de mirar. En las simulaciones de Rochon et al. (2012) el procedimiento completo se mantuvo dentro de lo aceptable, pero sus autores aconsejan evitar ese paso previo porque es incorrecto en lo formal y aporta poco. Es preferible elegir la prueba por el tipo de variable, el diseño y el tamaño de la muestra, y dejarlo escrito antes.</p>
<h3>Si tu asesor te exige la prueba de normalidad</h3>
<p>Muchas universidades la piden y muchos manuales la usan para decidir entre prueba paramétrica y no paramétrica. No hace falta discutirlo: puedes cumplir y hacerlo bien.</p>
<ol class="pasos"><li>Hazla <b>por grupo</b>, o sobre las diferencias si son medidas relacionadas. En una correlación, sobre cada variable.</li><li>Acompáñala siempre de un gráfico Q-Q y de la asimetría y la curtosis.</li><li>Usa Shapiro-Wilk. En SPSS, si aparece también Kolmogorov-Smirnov, indica cuál informas y no mezcles las dos.</li><li>Calcula la prueba paramétrica <b>y</b> la de rangos. Si coinciden, dilo en una frase y nadie podrá objetar. Si no coinciden, explica por qué.</li></ol>
<p class="reporte">La distribución por grupo se valoró con gráficos Q-Q, asimetría y la prueba de Shapiro-Wilk (<i>W</i> = __, <i>p</i> = __; <i>W</i> = __, <i>p</i> = __). Se informa la <i>t</i> de Welch como análisis principal; la prueba de Mann-Whitney llevó a la misma conclusión (<i>U</i> = __, <i>p</i> = __).</p>
<p>No escribas «los datos son normales porque <i>p</i> &gt; .05», sino «no se detectaron desviaciones relevantes de la normalidad».</p>
<h3>Por qué la <i>t</i> y el ANOVA aguantan tanto</h3>
<p>Lo que debe ser normal, en el fondo, es la distribución de la media. El <b>teorema central del límite</b> dice que se acerca a la normal al crecer <i>n</i>, sea cual sea la forma de los datos, si su varianza es finita, como ocurre en la práctica con casi cualquier variable de una tesis. «30 por grupo» es una costumbre, no una ley: con datos simétricos bastan menos y con asimetría fuerte hacen falta más. En simulaciones con distribuciones muy variadas y varianzas iguales, el ANOVA mantuvo controlado el error tipo I (Blanca et al., 2017).</p>
<h3>Homogeneidad de varianzas</h3>
${FX(String.raw`H_0:\ \sigma_1^2=\sigma_2^2=\dots=\sigma_k^2`, 'La prueba de Levene, mejor en su versión con la mediana (Brown-Forsythe), hace un ANOVA sobre |<i>x</i> − mediana del grupo|.')}
<p>El problema es serio cuando las varianzas <em>y</em> los tamaños son distintos. Si el grupo pequeño tiene la varianza grande, aparecen demasiados falsos positivos. La salida es sencilla: usa <b>Welch por defecto</b>. Con varianzas iguales apenas pierde potencia y con varianzas distintas protege (Delacre et al., 2017, 2019).</p>
${EJ('<p>Shapiro-Wilk por grupo: <i>W</i> = .95, .96 y .93, con <i>p</i> = .266, .499 y .103. Levene con la mediana: <i>F</i>(2, 69) = 0.14, <i>p</i> = .872. No hay indicios de problemas, y los gráficos Q-Q lo confirman.</p>')}
<h3>Mapa completo de supuestos</h3>
${T(['Supuesto', 'Pruebas', 'Cómo se comprueba', 'Si falla'], [
  ['Independencia', 'Todas', 'Por el diseño: nadie se repite ni está agrupado', 'Pruebas para medidas relacionadas o modelos multinivel. No se arregla con una prueba no paramétrica'],
  ['Normalidad de los residuos', '<i>t</i>, ANOVA, regresión', 'Q-Q, asimetría, Shapiro-Wilk', 'Con <i>n</i> grande, seguir; si no, <i>bootstrap</i>, transformación o prueba de rangos'],
  ['Varianzas iguales', '<i>t</i> de Student, ANOVA clásico', 'Razón entre varianzas, Levene', 'Welch y Games-Howell'],
  ['Esfericidad', 'ANOVA de medidas repetidas con 3 o más momentos', 'Épsilon, Mauchly', 'Corrección de Greenhouse-Geisser'],
  ['Linealidad', 'Pearson, regresión', 'Diagrama de dispersión', 'Spearman si es monótona; término cuadrático si es curva'],
  ['Homocedasticidad', 'Regresión', 'Residuos frente a valores predichos', 'Errores típicos robustos'],
  ['Sin casos influyentes', 'Medias, Pearson, regresión', 'Gráficos, distancia de Cook', 'Repetir sin el caso e informar de ambas versiones'],
  ['Frecuencias esperadas suficientes', 'χ²', 'Al menos el 80 % de las casillas con 5 o más y ninguna menor de 1', 'Fisher exacta o unir categorías con sentido'],
  ['Pendientes de regresión paralelas', 'ANCOVA', 'Interacción grupo × covariable', 'Mantener la interacción en el modelo']])}
<h3>Transformar</h3>
<p>El logaritmo suele corregir la asimetría positiva de tiempos, ingresos o concentraciones. Al deshacerlo, la media de los logaritmos es la <b>media geométrica</b>, y una diferencia de logaritmos es una <b>razón</b> entre grupos. Si nadie va a entender la escala transformada, es mejor el <i>bootstrap</i>.</p>` });
