/* Módulos 7 a 12 */
MODULOS.push({ id: 'inferencia', grupo: 'Inferencia', t: 'Significación, intervalo, efecto y potencia', sub: 'Interpretar los cuatro números que acompañan a cualquier resultado.', lab: [['sim-ic', 'Simulador de intervalos'], ['sim-p', 'Simulador de valores p'], ['lab-muestra', 'Calculadora de potencia'], ['lab-efecto', 'Conversor de tamaños del efecto']], html: String.raw`
<p>Cada número responde a una pregunta distinta y ninguno sustituye a otro.</p>
${T(['Número', 'Pregunta', 'Lo que no dice'], [
  ['Valor <i>p</i>', '¿Son estos datos sorprendentes si no hubiera efecto?', 'Ni el tamaño ni la importancia del efecto'],
  ['Intervalo de confianza', '¿Qué valores del efecto son compatibles con los datos?', 'La probabilidad de que el valor real esté en este intervalo concreto'],
  ['Tamaño del efecto', '¿Cuánta diferencia o relación hay?', 'Si es fiable o casual'],
  ['Potencia', '¿Podía mi estudio detectar el efecto que me interesa?', 'Nada sobre un resultado ya obtenido']])}
<h3>El valor <i>p</i></h3>
<p>Es la probabilidad de obtener un resultado como el observado, o más extremo, <b>si la hipótesis nula y todos los supuestos del modelo fueran ciertos</b>. Si <i>p</i> &lt; α, el resultado se declara estadísticamente significativo y se rechaza H₀.</p>
${T(['Se suele leer', 'Por qué es falso'], [
  ['«<i>p</i> = .03: hay un 3 % de probabilidad de que H₀ sea cierta»', '<i>p</i> se calcula suponiendo que H₀ es cierta; no puede medir su probabilidad'],
  ['«<i>p</i> = .03: hay un 3 % de probabilidad de que el resultado sea casual»', 'Es la misma confusión con otras palabras'],
  ['«<i>p</i> = .20: no hay diferencias»', 'Ausencia de evidencia no es evidencia de ausencia; mira el IC'],
  ['«<i>p</i> = .001: el efecto es grande»', 'Con muchos datos, un efecto diminuto da valores <i>p</i> diminutos'],
  ['«Un grupo dio <i>p</i> = .04 y otro <i>p</i> = .08: son distintos»', 'Hay que contrastar la diferencia entre ambos efectos, es decir, la interacción (Gelman y Stern, 2006)']])}
<h3>¿Por qué .05? Una costumbre con historia</h3>
<p>El .05 no sale de ningún cálculo. Fisher lo popularizó como referencia cómoda, aunque la idea venía de antes (Cowles y Davis, 1982). Neyman y Pearson añadieron lo demás: hipótesis alternativa, errores tipo I y II y potencia. Lo que hoy se enseña mezcla ambas propuestas, y de ahí viene buena parte de la confusión.</p>
<p>Las críticas son antiguas: Cohen (1994) ironizó con el título «La Tierra es redonda (<i>p</i> &lt; .05)» y Kirk (1996) pidió separar la significación estadística de la práctica. En 2019, Wasserstein y otros propusieron abandonar la expresión «estadísticamente significativo», y Amrhein y otros la discutieron en <i>Nature</i>. No hay acuerdo para prohibir la <i>p</i>, pero sí en esto: <b>nunca va sola</b>.</p>
<p class="regla">En tu tesis: informa la <i>p</i> exacta, el tamaño del efecto y su intervalo, e interpreta los dos últimos</p>
<h3>Una cola o dos</h3>
<p>Una prueba <b>bilateral</b> busca diferencias en cualquier dirección. Una <b>unilateral</b> pone todo el riesgo en un lado y, a cambio, no puede decir nada si el efecto va al revés. Con el mismo estadístico, su <i>p</i> es la mitad. Úsala solo si tu hipótesis tiene dirección, quedó escrita antes de ver los datos y un efecto contrario no te interesaría. Si dudas, bilateral (Aron y Aron, 2002, lo explican con ejemplos).</p>
${OJO('<p>Obtener <i>p</i> = .08 bilateral y pasarse a unilateral para escribir <i>p</i> = .04.</p>')}
<h3>Una correlación diminuta con mucha gente</h3>
<p>La misma <i>r</i> = .04, que explica el 0.16 % de la varianza, según cuántas personas haya:</p>
${T(['Personas', '<i>p</i>', 'IC 95 % de <i>r</i>'], [['100', '.693', '[−.16, .23]'], ['1000', '.206', '[−.02, .10]'], ['3000', '.028', '[.00, .08]'], ['7000', '&lt; .001', '[.02, .06]']])}
<p>La relación no ha mejorado: solo se conoce con más precisión. Pruébalo en <a href="#sim-n">el simulador</a>. Tampoco descartes por sistema lo pequeño: un efecto modesto que se repite cada día o alcanza a mucha gente puede importar (Funder y Ozer, 2019).</p>
<h3>El intervalo de confianza</h3>
${FX(String.raw`\text{IC}=\text{estimación}\pm\text{valor crítico}\times\text{error típico}`)}
<p>Si repitieras el estudio muchas veces, el 95 % de los intervalos construidos así contendría el valor real. En la práctica se lee como el conjunto de valores que los datos no contradicen. Si el IC 95 % de una diferencia no incluye 0, la prueba bilateral correspondiente da <i>p</i> &lt; .05. En una razón, como la <i>odds ratio</i>, el valor de referencia es 1.</p>
<p>La <b>anchura</b> es la precisión. Para reducirla a la mitad hace falta cuadruplicar la muestra.</p>
<h3>Cuatro resultados posibles</h3>
<p>Fija antes la diferencia mínima que importaría. Supón que son 5 puntos:</p>
${T(['IC 95 % de la diferencia', 'Significativo', 'Relevante', 'Qué escribir'], [
  ['[6, 14]', 'Sí', 'Sí', 'Hay una diferencia y es importante'],
  ['[0.5, 2]', 'Sí', 'No', 'Hay una diferencia, demasiado pequeña para importar'],
  ['[−3, 15]', 'No', 'No se sabe', 'Resultado no concluyente: puede no haber nada o algo importante'],
  ['[−2, 2]', 'No', 'No', 'Cualquier diferencia sería irrelevante; confírmalo con una prueba de equivalencia']])}
<h3>Errores y potencia</h3>
${T(['Decisión', 'H₀ es cierta', 'H₀ es falsa'], [['Rechazar H₀', 'Error tipo I (α): falso positivo', 'Acierto: potencia (1 − β)'], ['No rechazar H₀', 'Acierto (1 − α)', 'Error tipo II (β): falso negativo']])}
<p>Hay cuatro piezas unidas: <b>α, tamaño del efecto, <i>n</i> y potencia</b>. Conociendo tres se obtiene la cuarta. Sube si crece <i>n</i>, si el efecto es mayor, si mides con menos ruido o si usas medidas repetidas. El mínimo habitual es .80.</p>
<p>Una potencia baja tiene dos costes: no detectas lo que hay y, si algo sale significativo, su tamaño está probablemente inflado (Button et al., 2013).</p>
${OJO('<p>Calcular la «potencia observada» con el efecto que acabas de obtener. Es una transformación del valor <i>p</i> y no añade nada: si <i>p</i> &gt; .05, siempre saldrá baja (Hoenig y Heisey, 2001). Presenta el IC o un análisis de sensibilidad.</p>')}
<h3>Tamaños del efecto</h3>
${FX(String.raw`d=\frac{\bar x_1-\bar x_2}{s_p}\qquad s_p=\sqrt{\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}}`)}
${FX(String.raw`g=d\left(1-\frac{3}{4(n_1+n_2-2)-1}\right)`, 'La <i>g</i> de Hedges corrige la <i>d</i>, que exagera un poco en muestras pequeñas.')}
${FX(String.raw`\eta^2=\frac{SC_{entre}}{SC_{total}}\qquad \omega^2=\frac{SC_{entre}-gl_{entre}\,MC_{error}}{SC_{total}+MC_{error}}`, 'La ω² es menos optimista que la η² en muestras pequeñas.')}
${T(['Índice', 'Cuándo', 'Pequeño', 'Mediano', 'Grande'], [
  ['<i>d</i>, <i>g</i>', 'Dos medias', '0.20', '0.50', '0.80'],
  ['η², ω²', 'ANOVA', '.01', '.06', '.14'],
  ['<i>f</i> de Cohen', 'Potencia en ANOVA', '.10', '.25', '.40'],
  ['<i>r</i>', 'Correlación', '.10', '.30', '.50'],
  ['V de Cramér (tabla con 2 filas o 2 columnas)', 'χ²', '.10', '.30', '.50'],
  ['<i>f</i>²', 'Regresión', '.02', '.15', '.35']])}
<p>Son las convenciones de Cohen y él mismo las propuso como último recurso. En diferencias individuales, los percentiles reales de la bibliografía son más modestos: <i>r</i> de .10, .20 y .30 (Gignac y Szodorai, 2016). Lo mejor es comparar con estudios de tu campo y traducir a unidades comprensibles: puntos, minutos, personas de cada cien.</p>
${EJ('<p>Control frente a taller: diferencia de 8.96 puntos, IC 95 % [3.19, 14.73], <i>t</i>(45.85) = 3.13, <i>p</i> = .003, <i>d</i> = 0.90, IC 95 % [0.30, 1.49]. Es significativo y la estimación es grande, pero el intervalo de <i>d</i> va de pequeño a muy grande: se sabe la dirección mucho mejor que la magnitud. Dicho en personas: si eliges al azar a alguien de cada grupo, en torno al 74 % de las veces tendrá menos ansiedad quien hizo el taller.</p>')}
<h3>Comparaciones múltiples</h3>
${FX(String.raw`P(\text{al menos un falso positivo})=1-(1-\alpha)^m`, 'Con <i>m</i> pruebas independientes y α = .05: 14 % con 3, 40 % con 10.')}
<p><b>Bonferroni</b> multiplica cada <i>p</i> por <i>m</i>. <b>Holm</b> ordena los valores <i>p</i> y multiplica el menor por <i>m</i>, el siguiente por <i>m</i> − 1, y así hasta el final; controla el mismo error y es siempre al menos igual de potente. <b>Benjamini-Hochberg</b> controla la proporción de falsos descubrimientos y se usa cuando hay muchas pruebas exploratorias.</p>` });

MODULOS.push({ id: 'dos-grupos', grupo: 'Comparar y relacionar', t: 'Comparar dos grupos', sub: 'Elegir, calcular e interpretar t, Mann-Whitney, Wilcoxon y ji cuadrado.', lab: [['tu-t', 'Tutorial: dos grupos'], ['tu-relacionada', 'Tutorial: antes y después'], ['tu-chi', 'Tutorial: ji cuadrado'], ['lab-datos', 'Analizador de datos']], html: String.raw`
<h3>Dos preguntas deciden la prueba</h3>
${T(['Resultado', 'Grupos independientes', 'Medidas relacionadas'], [
  ['Cuantitativo', '<i>t</i> de Welch', '<i>t</i> para muestras relacionadas'],
  ['Ordinal, o cuantitativo muy asimétrico con pocos casos', 'Mann-Whitney', 'Wilcoxon de rangos con signo'],
  ['Categórico', 'χ² o Fisher exacta', 'McNemar']])}
<p>Son <b>independientes</b> si cada persona está en un solo grupo y no hay parejas. Son <b>relacionadas</b> si se mide dos veces a las mismas personas o si los casos están emparejados.</p>
<h3><i>t</i> de Welch para dos grupos independientes</h3>
${FX(String.raw`t=\frac{\bar x_1-\bar x_2}{\sqrt{\frac{s_1^2}{n_1}+\frac{s_2^2}{n_2}}}\qquad gl=\frac{\left(\frac{s_1^2}{n_1}+\frac{s_2^2}{n_2}\right)^2}{\frac{(s_1^2/n_1)^2}{n_1-1}+\frac{(s_2^2/n_2)^2}{n_2-1}}`, 'Los grados de libertad suelen tener decimales. Es normal.')}
<p><b>Calculado a mano</b>, control frente a taller:</p>
<ol class="pasos"><li>Diferencia: 57.17 − 48.21 = 8.96.</li><li>Error típico: √(9.64²/24 + 10.21²/24) = 2.87.</li><li><i>t</i> = 8.96 / 2.87 = 3.13, con 45.85 grados de libertad.</li><li>IC 95 %: 8.96 ± 2.013 · 2.87 = [3.19, 14.73].</li><li><i>d</i> = 8.96 / 9.93 = 0.90.</li></ol>
<p class="reporte">Quienes asistieron al taller mostraron menos ansiedad (<i>M</i> = 48.2, <i>DT</i> = 10.2) que el grupo control (<i>M</i> = 57.2, <i>DT</i> = 9.6), <i>t</i>(45.85) = 3.13, <i>p</i> = .003, diferencia = 8.96, IC 95 % [3.19, 14.73], <i>d</i> = 0.90, IC 95 % [0.30, 1.49].</p>
<h3><i>t</i> para medidas relacionadas</h3>
${FX(String.raw`t=\frac{\bar D}{s_D/\sqrt n}\qquad d_z=\frac{\bar D}{s_D}\qquad d_{av}=\frac{\bar D}{\sqrt{(s_1^2+s_2^2)/2}}`, '<i>D</i> es la diferencia de cada persona.')}
<p>Es más potente porque cada persona se compara consigo misma. Ojo con el tamaño del efecto: <i>d<sub>z</sub></i> crece cuando las dos medidas se parecen mucho, así que no se compara con la <i>d</i> de grupos independientes. Para eso se usa <i>d</i><sub>av</sub>. Di siempre cuál informas.</p>
${EJ('<p>Grupo de taller, antes (<i>M</i> = 55.4) y después (<i>M</i> = 48.2): <i>t</i>(23) = 5.85, <i>p</i> &lt; .001, diferencia = 7.17, IC 95 % [4.63, 9.70], <i>d<sub>z</sub></i> = 1.19 y <i>d</i><sub>av</sub> = 0.66. El mismo cambio parece enorme o moderado según el índice.</p>')}
<h3>Mann-Whitney</h3>
<p>Ordena todos los datos y compara los rangos. Contesta a esta pregunta: si elijo al azar a una persona de cada grupo, ¿cuál tiende a puntuar más? Solo compara medianas si las dos distribuciones tienen la misma forma.</p>
${FX(String.raw`U_1=R_1-\frac{n_1(n_1+1)}{2}\qquad r_{rb}=\frac{2U_1}{n_1n_2}-1`, 'La correlación biserial de rangos va de −1 a 1. Con 0 no hay tendencia (Kerby, 2014).')}
<p class="reporte">La ansiedad fue mayor en el grupo control (<i>Mdn</i> = 58.5) que en el de taller (<i>Mdn</i> = 45.5), <i>U</i> = 430, <i>p</i> = .003, <i>r</i><sub>rb</sub> = .49.</p>
<p><b>¿<i>d</i> de Cohen junto a una <i>U</i>?</b> Lo verás en artículos y en algunos cursos. La <i>U</i> compara rangos, así que su efecto natural es <i>r</i><sub>rb</sub>. La <i>d</i> compara medias. Puedes añadirla si también informas medias y <i>DT</i>, pero di qué mide cada una y no la presentes como el tamaño del efecto de la <i>U</i>.</p>
<h3>Wilcoxon de rangos con signo</h3>
<p>Versión para medidas relacionadas. Ordena las diferencias por su valor absoluto y compara la suma de las positivas y las negativas. Supone que las diferencias son más o menos simétricas; si no lo son, queda la prueba de los signos.</p>
<h3>Variables categóricas: χ²</h3>
${FX(String.raw`\chi^2=\sum\frac{(O-E)^2}{E}\qquad E=\frac{\text{total fila}\times\text{total columna}}{N}\qquad V=\sqrt{\frac{\chi^2}{N\cdot\min(f-1,\,c-1)}}`)}
${T(['Grupo', 'Aprueba', 'No aprueba', '% de aprobados'], [['Control', '10', '14', '41.7 %'], ['Taller con tutoría', '18', '6', '75.0 %']])}
<p class="reporte">Aprobó el 75.0 % del grupo de taller con tutoría y el 41.7 % del control, χ²(1, <i>N</i> = 48) = 5.49, <i>p</i> = .019, <i>V</i> = .34.</p>
<p>La <i>odds ratio</i> compara las ventajas: (10 · 6)/(14 · 18) = 0.24, IC 95 % [0.07, 0.81]. No es una razón de probabilidades: 41.7/75.0 = 0.56 es el riesgo relativo, y confundirlos exagera el efecto cuando el resultado es frecuente.</p>
<p>Si más del 20 % de las frecuencias esperadas es menor de 5, usa <b>Fisher exacta</b>. Con tablas mayores de 2 × 2, los <b>residuos corregidos</b> por encima de 1.96 en valor absoluto señalan qué casillas explican el resultado.</p>
${OJO('<p>Comparar el cambio pre-post de cada grupo por separado: «el taller mejoró (<i>p</i> = .01) y el control no (<i>p</i> = .20), luego el taller funciona». Hay que comparar los grupos entre sí, con ANCOVA (postest ajustado por pretest) o con la interacción grupo × momento.</p>')}` });

MODULOS.push({ id: 'anova', grupo: 'Comparar y relacionar', t: 'Análisis de varianza', sub: 'Comparar tres o más medias y averiguar cuáles difieren.', lab: [['tu-anova', 'Tutorial con capturas'], ['sim-anova', 'Simulador de ANOVA'], ['lab-datos', 'Analizador de datos']], html: String.raw`
<h3>Por qué no hacer varias pruebas <i>t</i></h3>
<p>Con tres grupos hay tres comparaciones, y la probabilidad de algún falso positivo sube del 5 % a cerca del 12 % (sería el 14 % si las tres fueran independientes). El ANOVA hace una sola pregunta global: ¿son iguales todas las medias en la población?</p>
<h3>La idea: dos fuentes de variación</h3>
<p>La variación total se reparte en dos. La de <b>entre grupos</b> refleja el factor más el azar. La de <b>dentro de los grupos</b> refleja solo el azar. <i>F</i> es el cociente: si vale en torno a 1, los grupos no se separan más de lo que lo harían por casualidad.</p>
${FX(String.raw`\underbrace{\sum_{j}\sum_i(x_{ij}-\bar x)^2}_{SC_{total}}=\underbrace{\sum_j n_j(\bar x_j-\bar x)^2}_{SC_{entre}}+\underbrace{\sum_j\sum_i(x_{ij}-\bar x_j)^2}_{SC_{error}}`)}
${FX(String.raw`F=\frac{MC_{entre}}{MC_{error}}=\frac{SC_{entre}/(k-1)}{SC_{error}/(N-k)}`)}
<h3>Ejemplo resuelto</h3>
${T(['Fuente', 'SC', 'gl', 'MC', '<i>F</i>', '<i>p</i>'], [['Entre grupos', '1818.58', '2', '909.29', '8.38', '&lt; .001'], ['Error', '7490.92', '69', '108.56', '', ''], ['Total', '9309.50', '71', '', '', '']])}
<ol class="pasos"><li>η² = 1818.58 / 9309.50 = .20.</li><li>ω² = (1818.58 − 2 · 108.56) / (9309.50 + 108.56) = .17.</li><li><i>p</i> &lt; .001: al menos una media es distinta. Todavía no se sabe cuál.</li></ol>
<p>El IC de η² se da al 90 %, y aquí es [.06, .31]. No es un despiste: como η² no puede ser negativa, el IC del 90 % es el que coincide con la prueba <i>F</i> al 5 % (Steiger, 2004). El paquete effectsize de R usa otra conversión y aquí da [.06, .32].</p>
<h3>Qué grupos difieren</h3>
${T(['Procedimiento', 'Cuándo'], [
  ['Contrastes planificados', 'Tenías hipótesis concretas. Son los más potentes'],
  ['Tukey HSD', 'Todas las parejas y varianzas parecidas'],
  ['Games-Howell', 'Todas las parejas sin suponer varianzas iguales. Acompaña a Welch'],
  ['Dunnett', 'Cada grupo solo frente al control'],
  ['Bonferroni o Holm', 'Pocas comparaciones elegidas antes'],
  ['Dunn con ajuste de Holm', 'Después de Kruskal-Wallis']])}
${T(['Comparación', 'Diferencia', 'IC 95 % (Tukey)', '<i>p</i> ajustada'], [['Control − Taller', '8.96', '[1.75, 16.16]', '.011'], ['Control − Taller con tutoría', '11.79', '[4.59, 19.00]', '&lt; .001'], ['Taller − Taller con tutoría', '2.83', '[−4.37, 10.04]', '.616']])}
<p class="reporte">La ansiedad difirió según el grupo, <i>F</i>(2, 69) = 8.38, <i>p</i> &lt; .001, η² = .20, IC 90 % [.06, .31], ω² = .17. Las comparaciones de Tukey mostraron más ansiedad en el control que en el taller (diferencia = 8.96, IC 95 % [1.75, 16.16], <i>p</i> = .011) y que en el taller con tutoría (diferencia = 11.79, IC 95 % [4.59, 19.00], <i>p</i> &lt; .001). No se detectaron diferencias entre los dos talleres (diferencia = 2.83, IC 95 % [−4.37, 10.04], <i>p</i> = .616).</p>
${OJO('<p>Escribir que los dos talleres «son iguales». El intervalo llega hasta 10 puntos: el estudio no permite distinguir entre ninguna ventaja y una ventaja apreciable.</p>')}
<h3>Welch y Kruskal-Wallis</h3>
<p>El <b>ANOVA de Welch</b> no exige varianzas iguales y es una buena opción por defecto. En el ejemplo da <i>F</i>(2, 45.80) = 8.63, <i>p</i> &lt; .001: la misma conclusión. <b>Kruskal-Wallis</b> trabaja con rangos y sirve para variables ordinales o muy asimétricas con pocos casos: <i>H</i>(2) = 14.49, <i>p</i> &lt; .001, ε² = .20.</p>
${FX(String.raw`H=\frac{12}{N(N+1)}\sum\frac{R_j^2}{n_j}-3(N+1)\qquad \varepsilon^2=\frac{H}{N-1}`)}
<h3>Medidas repetidas</h3>
<p>Las mismas personas en tres o más momentos. Se resta la variación estable entre personas y el error se reduce. Exige <b>esfericidad</b>: que las diferencias entre pares de momentos tengan varianzas parecidas. Si no se cumple, se corrigen los grados de libertad con la épsilon de Greenhouse-Geisser, y muchos autores aconsejan hacerlo siempre.</p>
${FX(String.raw`F=\frac{MC_{momento}}{MC_{momento\times persona}}\qquad \eta_p^2=\frac{SC_{momento}}{SC_{momento}+SC_{error}}`)}
${EJ('<p>Grupo de taller, antes, después y a los tres meses (55.4, 48.2 y 51.1): <i>F</i>(1.61, 37.14) = 9.91, <i>p</i> &lt; .001, η²<sub>p</sub> = .30, con corrección de Greenhouse-Geisser (ε = .81). Con ajuste de Holm, la ansiedad baja entre antes y después (<i>p</i> &lt; .001). La diferencia entre el inicio y los tres meses ya no se detecta (<i>p</i> = .076): el beneficio parece atenuarse.</p>')}
<p>La alternativa por rangos es <b>Friedman</b>, con la <i>W</i> de Kendall como tamaño del efecto. Si faltan mediciones de algunas personas, un <b>modelo lineal mixto</b> las aprovecha en lugar de eliminarlas.</p>
<h3>Más de un factor</h3>
${T(['Modelo', 'Pregunta', 'Clave de lectura'], [
  ['Factorial', '¿El efecto de A depende de B?', 'Mira primero la interacción. Si existe, interpreta efectos simples, no los principales'],
  ['ANCOVA', '¿Difieren los grupos tras ajustar por una covariable?', 'La covariable se mide antes de intervenir; las pendientes deben ser paralelas'],
  ['Mixto (grupo × momento)', '¿El cambio en el tiempo es distinto en cada grupo?', 'La interacción es la respuesta a «¿funciona la intervención?»'],
  ['MANOVA', '¿Difieren los grupos en un conjunto de variables?', 'Solo si las variables forman un constructo; si no, un ANOVA por variable y ajuste']])}
<h3>Secuencia de trabajo</h3>
<ol class="pasos"><li>Descriptivos y gráfico por grupo.</li><li>Independencia, residuos y varianzas.</li><li><i>F</i> de Welch o clásico, según lo planificado.</li><li>Tamaño del efecto con IC.</li><li>Comparaciones con ajuste e IC de cada diferencia.</li><li>Interpretación en las unidades originales.</li></ol>` });

MODULOS.push({ id: 'correlacion', grupo: 'Comparar y relacionar', t: 'Análisis de correlación', sub: 'Medir la relación entre dos variables sin caer en sus trampas.', lab: [['tu-correlacion', 'Tutorial con capturas'], ['sim-correlacion', 'Laboratorio de correlación'], ['sim-tercera', 'La tercera variable'], ['lab-datos', 'Analizador de datos']], html: String.raw`
<p>La correlación resume en un número, de −1 a 1, la dirección y la fuerza de una relación. Antes de calcularla, dibuja siempre el diagrama de dispersión: Anscombe (1973) construyó cuatro conjuntos de datos con la misma <i>r</i> y formas por completo distintas.</p>
<h3>De la covarianza a <i>r</i></h3>
${FX(String.raw`s_{xy}=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{n-1}\qquad r=\frac{s_{xy}}{s_x\,s_y}`)}
<p>La covarianza depende de las unidades. Al dividirla entre las desviaciones típicas queda un índice comparable.</p>
${FX(String.raw`t=r\sqrt{\frac{n-2}{1-r^2}},\quad gl=n-2`)}
${FX(String.raw`z_r=\tfrac12\ln\frac{1+r}{1-r}\qquad IC:\ z_r\pm\frac{1.96}{\sqrt{n-3}}\ \rightarrow\ r=\frac{e^{2z}-1}{e^{2z}+1}`, 'El IC se calcula con la <i>z</i> de Fisher y se deshace el cambio. Por eso no es simétrico alrededor de <i>r</i>.')}
${EJ('<p>40 estudiantes, horas semanales de estudio y ansiedad: <i>r</i>(38) = −.61, IC 95 % [−.77, −.37], <i>p</i> &lt; .001. A más horas, menos ansiedad. Ambas variables comparten el 37 % de su varianza (<i>r</i>² = .37).</p>')}
<h3>Qué coeficiente usar</h3>
${T(['Variables', 'Coeficiente', 'Mide'], [
  ['Dos cuantitativas, relación en línea recta', 'Pearson (<i>r</i>)', 'Relación lineal'],
  ['Ordinales, asimétricas o con atípicos', 'Spearman (<i>r<sub>s</sub></i>)', 'Relación monótona: Pearson sobre rangos'],
  ['Ordinales, muestra pequeña o muchos empates', 'Tau-b de Kendall (τ<sub>b</sub>)', 'Pares concordantes menos discordantes'],
  ['Una dicotómica y una cuantitativa', 'Biserial puntual', 'Es un Pearson con códigos 0 y 1; equivale a la <i>t</i> de Student'],
  ['Dos dicotómicas', 'Phi (φ)', 'Es un Pearson con códigos 0 y 1'],
  ['Dos nominales', 'V de Cramér', 'Asociación sin dirección, de 0 a 1'],
  ['Dos ítems Likert como reflejo de un rasgo continuo', 'Policórica', 'Correlación entre los rasgos latentes']])}
${FX(String.raw`r_s=1-\frac{6\sum d_i^2}{n(n^2-1)}`, 'Fórmula válida solo sin empates. Con empates se calcula Pearson sobre los rangos, que es lo que hace el software.')}
<h3>Seis trampas</h3>
<ol class="pasos"><li><b>Causalidad.</b> Con <i>r</i> = −.61 puede que estudiar calme, que la ansiedad impida estudiar o que una tercera variable mueva ambas.</li><li><b>Relación curva.</b> Una U perfecta da <i>r</i> cercana a 0. «No correlacionan» no significa «no están relacionadas».</li><li><b>Atípicos.</b> Un solo punto puede crear o borrar una correlación.</li><li><b>Restricción de rango.</b> Si solo estudias a quienes aprobaron, la relación se encoge.</li><li><b>Subgrupos.</b> La relación global puede invertirse dentro de cada grupo (paradoja de Simpson).</li><li><b>Fiabilidad.</b> Instrumentos ruidosos rebajan la correlación observada.</li></ol>
<h3>¿Cuánta muestra?</h3>
<p>Para detectar <i>r</i> = .30 con potencia .80 bastan 85 personas, pero detectar no es estimar bien. Las correlaciones habituales se estabilizan en torno a las 250 observaciones (Schönbrodt y Perugini, 2013). Con menos, da mucho peso al intervalo.</p>
<h3>Correlación parcial</h3>
${FX(String.raw`r_{xy\cdot z}=\frac{r_{xy}-r_{xz}r_{yz}}{\sqrt{(1-r_{xz}^2)(1-r_{yz}^2)}}`, 'La relación entre <i>x</i> e <i>y</i> que queda tras quitar a ambas lo que comparten con <i>z</i>.')}
<h3>La tercera variable</h3>
<p>Una correlación entre X e Y se calcula como si nada más existiera. Al incluir una tercera variable Z pueden pasar tres cosas: que la relación desaparezca, que encoja o que crezca porque Z la tapaba. Con correlaciones se obtiene el coeficiente ajustado así:</p>
${FX(String.raw`\beta_{1}=\frac{r_{1y}-r_{12}\,r_{2y}}{1-r_{12}^2}`, 'Regresión con dos predictores estandarizados. <i>r</i>₁<sub>y</sub> es la relación de X con Y, <i>r</i>₂<sub>y</sub> la de Z con Y y <i>r</i>₁₂ la de X con Z.')}
${EJ('<p>El uso del móvil y la ansiedad correlacionan .36. Ambas se relacionan .60 con el estrés. Al ajustar: (.36 − .60 · .60) / (1 − .60²) = 0. Toda la relación pasa por el estrés (datos inventados). Cámbialos en <a href="#sim-tercera">el simulador</a>.</p>')}
<h3>Objetivos con dos variables y con más</h3>
${T(['Lo que te preguntas', 'Objetivo', 'Análisis'], [
  ['¿Van juntas X e Y?', 'Determinar la relación entre X e Y', 'Pearson o Spearman'],
  ['¿Siguen juntas al descontar Z?', 'Analizar la relación entre X e Y controlando Z', 'Correlación parcial o regresión múltiple'],
  ['¿Cuáles predicen mejor Y?', 'Identificar en qué medida X, Z y W predicen Y', 'Regresión múltiple'],
  ['¿La relación cambia según el grupo?', 'Comprobar si Z modera la relación entre X e Y', 'Regresión con interacción'],
  ['¿X se relaciona con Y a través de Z?', 'Comprobar si Z media entre X e Y', 'Análisis de rutas o ecuaciones estructurales (SEM)']])}
<p>Ninguno de estos análisis convierte un estudio transversal en causal. Mediación y confusión dan exactamente los mismos números (MacKinnon et al., 2000): las distingue tu teoría y el orden en el tiempo. Mira un <a href="#caso-mediacion">caso real con mediación</a>.</p>
<h3>De la correlación a la regresión</h3>
<p>Si quieres <b>predecir</b> o ajustar por varias variables, usa regresión. La pendiente recupera las unidades:</p>
${FX(String.raw`\hat y=a+bx\qquad b=r\,\frac{s_y}{s_x}\qquad a=\bar y-b\bar x`)}
${EJ('<p>Ansiedad estimada = 71.33 − 1.66 · horas. Cada hora semanal más se asocia con 1.66 puntos menos. No sirve para predecir a quien estudia 40 horas: los datos solo llegan hasta 15.</p>')}
<h3>Presentar muchas correlaciones</h3>
<p>Una matriz con medias y desviaciones típicas en las primeras columnas y solo la mitad inferior. Con 8 variables hay 28 correlaciones: por puro azar cabe esperar una o dos con <i>p</i> &lt; .05. Destaca las que respondían a una hipótesis y ajusta las demás.</p>
${OJO('<p>Afirmar que dos correlaciones difieren porque una es significativa y la otra no. Compáralas directamente: con la <i>z</i> de Fisher si son de grupos independientes.</p>')}` });

MODULOS.push({ id: 'elegir', grupo: 'Comparar y relacionar', t: 'Elegir la prueba y escribir el plan', sub: 'Llegar de un objetivo a una prueba en cinco preguntas.', lab: [['arbol', 'Árbol de decisión']], html: String.raw`
<h3>Cinco preguntas, en este orden</h3>
<ol class="pasos"><li><b>¿Qué quiero hacer?</b> Describir, comparar, relacionar o predecir. Lo dice el verbo del objetivo.</li><li><b>¿Cuál es la variable de resultado y qué nivel tiene?</b> Es la pregunta que más pruebas descarta.</li><li><b>¿Cuántos grupos, momentos o predictores hay?</b></li><li><b>¿Los datos son independientes o están relacionados?</b></li><li><b>¿Se cumplen los supuestos o necesito la versión robusta?</b></li></ol>
<h3>Tabla maestra</h3>
${T(['Situación', 'Cuantitativa', 'Ordinal o muy asimétrica', 'Categórica'], [
  ['Un grupo frente a un valor', '<i>t</i> de una muestra', 'Wilcoxon de una muestra', 'Binomial o χ² de bondad de ajuste'],
  ['Dos grupos independientes', '<i>t</i> de Welch', 'Mann-Whitney', 'χ² o Fisher'],
  ['Dos medidas relacionadas', '<i>t</i> relacionada', 'Wilcoxon', 'McNemar'],
  ['Tres o más grupos', 'ANOVA de Welch o clásico', 'Kruskal-Wallis', 'χ²'],
  ['Tres o más medidas repetidas', 'ANOVA de medidas repetidas', 'Friedman', 'Q de Cochran'],
  ['Dos factores', 'ANOVA factorial', 'Regresión ordinal', 'Regresión logística'],
  ['Relación entre dos variables', 'Pearson', 'Spearman, Kendall', 'χ² y V de Cramér'],
  ['Varios predictores', 'Regresión lineal múltiple', 'Regresión ordinal', 'Regresión logística']])}
<h3>Escalas Likert: el debate resuelto en la práctica</h3>
<p>Un <b>ítem</b> suelto es ordinal. La <b>puntuación total</b> de una escala con varios ítems se trata habitualmente como cuantitativa si es fiable y su distribución no se amontona en un extremo. Decídelo antes, justifícalo con una cita y sé coherente en toda la tesis.</p>
<h3>Paramétrica o no paramétrica</h3>
<p>Una prueba de rangos no es la «versión segura» de la <i>t</i>: responde a otra pregunta y no arregla la falta de independencia. Elígela porque la variable es ordinal o porque interesa el orden, no como castigo por un Shapiro-Wilk.</p>
<h3>Plan de análisis listo para adaptar</h3>
<p class="reporte">Los análisis se realizaron con [programa, versión]. Se describieron las variables cuantitativas con media y desviación típica, o con mediana y rango intercuartílico si eran asimétricas, y las categóricas con frecuencias y porcentajes. Para comparar [resultado] entre [grupos] se utilizó [prueba], con [tamaño del efecto] e intervalo de confianza del 95 %. Las comparaciones por pares se ajustaron con [método]. Se revisaron la distribución de los residuos mediante gráficos Q-Q y la homogeneidad de varianzas con la prueba de Levene. Los datos perdidos ([n], [%]) se trataron mediante [método]. El nivel de significación fue α = .05 bilateral.</p>` });

MODULOS.push({ id: 'reportar', grupo: 'Comunicar', t: 'Redactar resultados y defenderlos', sub: 'Escribir cada resultado con formato APA y preparar las preguntas del tribunal.', lab: [['tu-apa', 'Tablas y figuras en APA'], ['lab-datos', 'Redacta el texto con tus datos'], ['lab-comprueba', 'Comprobador de resultados'], ['chuletas', 'Plantillas para copiar']], html: String.raw`
<h3>La frase completa de un resultado</h3>
<p class="regla">Qué pasó y en qué dirección + descriptivos + estadístico(gl) = valor + <i>p</i> + diferencia o efecto con IC</p>
<p>Empieza por el hallazgo, no por la prueba. «Se realizó una prueba <i>t</i> y salió significativa» no dice nada; «el grupo de taller tuvo 9 puntos menos de ansiedad» sí.</p>
<h3>Formato numérico</h3>
${T(['Elemento', 'Regla APA 7', 'Ejemplo'], [
  ['Valor <i>p</i>', 'Exacto, con dos o tres decimales; si es menor de .001, así se escribe', '<i>p</i> = .032; <i>p</i> &lt; .001'],
  ['Cero inicial', 'Se omite si el valor no puede pasar de 1', '<i>r</i> = .45, <i>p</i> = .03; pero <i>d</i> = 0.45'],
  ['Decimales', 'Dos en <i>t</i>, <i>F</i>, χ², <i>r</i> y tamaños del efecto; uno en medias de escalas con puntuaciones enteras', '<i>t</i>(45.85) = 3.13; <i>M</i> = 48.2'],
  ['Cursiva', 'Letras latinas que son símbolos estadísticos; las griegas no', '<i>M</i>, <i>DT</i>, <i>F</i>, <i>p</i>; η², χ²'],
  ['Intervalos', 'Entre corchetes, con el nivel indicado la primera vez', 'IC 95 % [3.19, 14.73]'],
  ['Sin repetir', 'Si está en la tabla, no lo repitas en el texto', '«Como muestra la Tabla 2…»']])}
<p>En español se admiten el punto y la coma como separador decimal. Aquí se usa el punto, como en los programas estadísticos. Si tu universidad pide coma, separa los límites del intervalo con punto y coma: [3,19; 14,73]. El programa nunca muestra <i>p</i> = 0: si ves .000, escribe <i>p</i> &lt; .001.</p>
<h3>Que los números cuadren</h3>
<p>Un <i>p</i> que no sale de su <i>t</i>, una <i>d</i> que no sale de sus medias o un signo distinto en la tabla y en el texto restan credibilidad a todo el trabajo. Casi siempre son errores de copia. Antes de entregar, pasa cada resultado por el <a href="#lab-comprueba">comprobador</a> y entrena el ojo con <a href="#errores">Detecta el error</a>.</p>
<h3>Tablas y figuras</h3>
<ul><li>Número en negrita, título en cursiva en la línea siguiente y nota debajo.</li><li>Solo líneas horizontales. Unidades y <i>n</i> visibles.</li><li>La tabla se entiende sin leer el texto. No pegues la salida del programa.</li><li>En gráficos de medias, di qué son las barras: IC, desviación típica o error típico. Mejor aún, muestra también los puntos.</li><li>Tabla para valores exactos; figura para patrones.</li></ul>
<h3>Cómo contar lo que no salió</h3>
${T(['No escribas', 'Escribe'], [
  ['No hubo diferencias (<i>p</i> = .59)', 'No se detectaron diferencias, <i>t</i>(58) = 0.54, <i>p</i> = .591, diferencia = 1.4, IC 95 % [−3.8, 6.6]'],
  ['El resultado fue casi significativo (<i>p</i> = .06)', 'El resultado no alcanzó el nivel fijado, <i>p</i> = .060; el intervalo [−0.2, 9.1] no permite descartar ni la ausencia de efecto ni uno relevante'],
  ['Se demuestra la hipótesis', 'Los datos apoyan la hipótesis'],
  ['El taller causa menos ansiedad (sin asignación al azar)', 'Asistir al taller se asoció con menos ansiedad']])}
${EJ('<p>Aprobados en los tres grupos (41.7 %, 62.5 % y 75.0 %): χ²(2, <i>N</i> = 72) = 5.66, <i>p</i> = .059, <i>V</i> = .28. No alcanza el nivel de .05. Lo correcto es decir que no se detectó asociación con esta muestra y señalar que el efecto estimado no es trivial, sin llamarlo «tendencia».</p>')}
<h3>Guías de publicación por diseño</h3>
<p>JARS para estudios cuantitativos en psicología y educación, CONSORT para ensayos aleatorizados, STROBE para estudios observacionales y PRISMA para revisiones sistemáticas. Úsalas como lista de comprobación de tu capítulo de método.</p>
<h3>Preguntas típicas del tribunal</h3>
<details><summary>¿Por qué ese tamaño de muestra?</summary><p>Explica la justificación que usaste de verdad. Si la muestra venía dada, presenta el efecto mínimo detectable: «Con 24 personas por grupo podía detectar efectos de <i>d</i> = 0.83 o más, y así lo reflejo en las limitaciones».</p></details>
<details><summary>¿Por qué una prueba paramétrica si Shapiro-Wilk salió significativo?</summary><p>Porque la prueba es robusta con ese tamaño, los gráficos Q-Q no muestran desviaciones graves y el análisis alternativo por rangos lleva a la misma conclusión. Lleva hecho ese análisis.</p></details>
<details><summary>¿Se puede generalizar?</summary><p>Con muestreo por conveniencia, a personas parecidas a las descritas. Señala qué característica de la muestra podría cambiar el resultado.</p></details>
<details><summary>¿El resultado es importante o solo significativo?</summary><p>Responde con el tamaño del efecto y su intervalo, en unidades de la escala, y compáralo con el mínimo relevante o con estudios previos.</p></details>
<details><summary>¿Qué harías distinto?</summary><p>Elige una mejora concreta de diseño, por ejemplo asignar al azar o medir la motivación inicial, y di qué duda resolvería.</p></details>
<details><summary>¿Cuántas pruebas has hecho y cómo has controlado el error?</summary><p>Da el número, distingue las confirmatorias de las exploratorias y nombra el ajuste empleado.</p></details>` });
