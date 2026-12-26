/* Mini tutoriales: el mismo análisis en SPSS, JASP, jamovi y R, con capturas, y su reporte en APA.
   Cada paso es [texto, [capturas]]. Las capturas están en img/ y sus medidas en js/capturas.js */
const PROG = { ps: 'SPSS', js: 'JASP', ja: 'jamovi', rs: 'R' };
const TUT = [];
// tabla APA: cabeceras, filas, y la clase apa con solo tres líneas horizontales
const APA = (n, titulo, h, filas, nota) => `<div class="hojaapa" data-apa><p class="an">Tabla ${n}</p><p class="at">${titulo}</p><div class="scroll"><table class="apa"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${filas.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="ano"><i>Nota.</i> ${nota}</p></div>`;
const FIG = (id, titulo, alt, nota) => `<div class="hojaapa"><p class="an">Figura 1</p><p class="at">${titulo}</p><img src="img/fig-${id}.png" width="1120" height="800" loading="lazy" alt="${alt}"><p class="ano"><i>Nota.</i> ${nota}</p></div>`;

const CARGA = (a, v) => `GET DATA /TYPE=TXT /FILE='C:\\tesis\\${a}.csv'
  /DELIMITERS=',' /FIRSTCASE=2
  /VARIABLES=${v}.`;
const VG = 'id F4.0 grupo A8 ansiedad F4.0 aprueba A2';
const RECOD = n => `RECODE grupo ('Control'=1) ('Taller'=2)${n > 2 ? " ('Tutoria'=3)" : ''} INTO grupo_n.
VALUE LABELS grupo_n 1 'Control' 2 'Taller'${n > 2 ? " 3 'Tutoria'" : ''}.`;

TUT.push({ id: 'tu-abrir', t: 'Abrir tus datos', sub: 'Pasar de Excel al programa y revisar que cada variable tenga el tipo correcto.', datos: 'dos_grupos', intro: `<p>Casi todos los problemas del análisis nacen aquí. Prepara la hoja con <b>una fila por persona y una columna por variable</b>, nombres cortos sin espacios ni tildes, y guárdala como CSV desde Excel (Archivo, Guardar como, CSV).</p>`,
  ps: { pasos: [
    ['Ve a <b>Archivo → Importar datos → Datos de CSV</b> y elige el archivo. También puedes abrir una ventana de sintaxis y ejecutar el código de abajo. Si tu ordenador usa coma decimal y el archivo usa punto, empieza por <code>SET DECIMAL=DOT.</code> o los decimales se leerán como perdidos.', []],
    ['En la pestaña <b>Vista de variables</b>, comprueba el tipo y la medida: Escala para puntuaciones, Nominal para grupos. Los grupos deben ser números con etiqueta. Aquí <code>grupo_n</code> vale 1 para Control, 2 para Taller y 3 para Tutoría.', ['ps-variables']]],
    cod: `SET DECIMAL=DOT.\n${CARGA('dos_grupos', VG)}\n${RECOD(2)}\nVARIABLE LEVEL ansiedad (SCALE) /grupo_n (NOMINAL).\nEXECUTE.` },
  js: { pasos: [
    ['Abre el menú de las tres líneas, elige <b>Abrir → Ordenador</b> y busca tu CSV. En la vista previa, comprueba el separador (1) y que las columnas estén bien separadas. Pulsa <b>Cargar</b> (2).', ['js-abrir']],
    ['Mira el icono de cada columna. La regla es una variable continua; los círculos, una nominal. Si alguno está mal, pulsa sobre el icono y cámbialo.', ['js-datos']],
    ['Para tener el programa en español, abre el menú de las tres líneas y ve a <b>Preferencias → Interfaz</b>. Las tablas de resultados siguen saliendo en inglés, así que aquí te traduzco lo necesario.', []]] },
  ja: { pasos: [
    ['Abre el menú de las tres líneas, pulsa <b>Abrir</b> (1) y elige tu archivo (2). jamovi lee CSV, Excel y también <code>.sav</code> de SPSS.', ['ja-abrir']],
    ['Revisa los iconos. jamovi suele marcar como nominal cualquier número entero, como pasa aquí con <code>ansiedad</code>. Haz doble clic en el título de la columna y cambia el tipo de medida a <b>Continua</b>.', ['ja-datos']]] },
  rs: { pasos: [
    ['Instala R y después RStudio, los dos gratuitos. Guarda el CSV y tu script en la misma carpeta, y elige <b>Session → Set Working Directory → To Source File Location</b>.', []],
    ['Escribe el código en el panel superior, selecciónalo todo y pulsa <b>Run</b>. <code>str(datos)</code> te enseña el tipo de cada columna: <code>int</code> y <code>num</code> son números y <code>chr</code>, texto.', ['rs-1-1']]],
    cod: `datos <- read.csv("dos_grupos.csv")   # si Excel guardó con ; usa read.csv2()\nstr(datos)\nsummary(datos)` },
  ojo: 'Los antes y después van en dos columnas de la misma fila, porque son de la misma persona. Los grupos distintos van en filas distintas, con una columna que dice a qué grupo pertenece cada quien.' });

TUT.push({ id: 'tu-describir', n: 1, t: 'Describir y revisar la normalidad', sub: 'Media, desviación típica, mediana y Shapiro-Wilk en cada grupo.', datos: 'tres_grupos', mod: 'descriptiva', intro: '<p><b>Pregunta:</b> ¿cómo se distribuye la ansiedad en el grupo control, en el taller y en el taller con tutoría?</p>',
  ps: { pasos: [
    ['Ve a <b>Analizar → Estadísticos descriptivos → Explorar</b>.', ['ps-des-1']],
    ['Pasa <code>ansiedad</code> a la lista de dependientes (1) y <code>grupo_n</code> a la de factores (2). Después abre <b>Gráficos</b> (3).', ['ps-des-2']],
    ['Marca <b>Gráficos de normalidad con pruebas</b> (1), pulsa <b>Continuar</b> (2) y luego Aceptar.', ['ps-des-3']],
    ['En la tabla de normalidad mira Shapiro-Wilk. Las tres significaciones pasan de .05 (.27, .50 y .10), así que no hay indicios contra la normalidad. La media, la desviación y la mediana están en la tabla Descriptivos.', ['ps-des-4']]],
    cod: `EXAMINE VARIABLES=ansiedad BY grupo_n\n  /PLOT=BOXPLOT NPPLOT\n  /STATISTICS=DESCRIPTIVES.` },
  js: { pasos: [
    ['Pulsa <b>Descriptivos</b> (1) y elige <b>Estadísticos Descriptivos</b> (2).', ['js-des-1']],
    ['Lleva <code>ansiedad</code> a Variables (1) y <code>grupo</code> a Separar (2). Abre Estadísticos y marca <b>Cuartiles</b> (3). Si bajas, en Distribución está el contraste de Shapiro-Wilk.', ['js-des-2']],
    ['<i>Mean</i> es la media, <i>Std. Deviation</i> la desviación típica y <i>50th percentile</i> la mediana.', ['js-des-3']]] },
  ja: { pasos: [
    ['En la pestaña Análisis, pulsa <b>Exploración</b> (1) y elige <b>Descriptivas</b> (2).', ['ja-des-1']],
    ['Lleva <code>ansiedad</code> a Variables (1) y <code>grupo</code> a Separa por (2). Abre <b>Estadísticas</b> (3) para añadir Shapiro-Wilk, asimetría o cuartiles. En Gráficos tienes histograma, caja y Q-Q.', ['ja-des-2']],
    ['La tabla aparece al momento a la derecha.', ['ja-des-3']]] },
  rs: { pasos: [
    ['Pega el código, selecciónalo todo y pulsa <b>Run</b>.', ['rs-1-1']],
    ['<code>mean</code> es la media, <code>sd</code> la desviación típica y <code>statistic</code>, la W de Shapiro-Wilk.', ['rs-1-2']]], arch: 1 },
  dif: 'Los cuatro programas dan las mismas medias y desviaciones. Los cuartiles pueden cambiar en décimas porque hay varias fórmulas para calcularlos.',
  texto: 'La ansiedad media fue de 57.2 puntos (<i>DT</i> = 9.6) en el grupo control, 48.2 (<i>DT</i> = 10.2) en el taller y 45.4 (<i>DT</i> = 11.3) en el taller con tutoría (véanse la Tabla 1 y la Figura 1). La prueba de Shapiro-Wilk no mostró desviaciones significativas de la normalidad en ningún grupo (todos los valores <i>p</i> ≥ .103).',
  tabla: () => APA(1, 'Ansiedad ante los exámenes según el grupo', ['Grupo', '<i>n</i>', '<i>M</i>', '<i>DT</i>', '<i>Mdn</i>', 'Mín.', 'Máx.', '<i>W</i>', '<i>p</i>'], [['Control', 24, '57.2', '9.6', '58.5', 39, 74, '.950', '.266'], ['Taller', 24, '48.2', '10.2', '45.5', 25, 65, '.963', '.499'], ['Taller con tutoría', 24, '45.4', '11.3', '43.0', 30, 66, '.931', '.103']], '<i>W</i> = estadístico de Shapiro-Wilk. La media y la desviación típica llevan un decimal porque las puntuaciones son enteras.'),
  fig: () => FIG('describir', 'Distribución de la ansiedad en cada grupo', 'Tres diagramas de caja. El control tiene la mediana más alta, cerca de 58; el taller y el taller con tutoría rondan 45 y 43.', 'La caja va del primer al tercer cuartil, la línea gruesa es la mediana y cada punto es una persona.'), gr: ['ps', 'Explorar ya dibuja el diagrama de caja', 'js', 'Gráficos de caja, en Gráficos básicos', 'ja', 'Diagrama de caja y Datos, en Gráficos'] });

TUT.push({ id: 'tu-t', n: 2, t: 'Comparar dos grupos: t de Welch', sub: 'Prueba, intervalo de la diferencia, d de Cohen y supuestos.', datos: 'dos_grupos', mod: 'dos-grupos', intro: '<p><b>Pregunta:</b> ¿tienen menos ansiedad quienes hicieron el taller que quienes no lo hicieron? Son personas distintas en cada grupo, así que las muestras son independientes.</p>',
  ps: { pasos: [
    ['Ve a <b>Analizar → Comparar medias → Prueba T para muestras independientes</b>.', ['ps-t-1']],
    ['Pasa <code>ansiedad</code> a variables de contraste (1) y <code>grupo_n</code> a variable de agrupación (2). Pulsa <b>Definir grupos</b> (3).', ['ps-t-2']],
    ['Escribe los códigos de tus grupos, aquí <b>1</b> y <b>2</b>. Pulsa Continuar (3) y Aceptar.', ['ps-t-3']],
    ['Primero mira los descriptivos: la media baja de 57.17 a 48.21.', ['ps-t-4']],
    ['Lee la <b>fila de abajo</b>, la de varianzas iguales no asumidas. Esa es la t de Welch: t = 3.13, gl = 45.85, p = .003, diferencia 8.96, IC 95 % de 3.19 a 14.73.', ['ps-t-5']],
    ['Desde la versión 27, SPSS añade una tabla con la <b>d de Cohen</b> y su intervalo. Si la tuya es anterior, calcúlala en el <a href="#lab-efecto">conversor del laboratorio</a>.', []]],
    cod: `T-TEST GROUPS=grupo_n(1 2)\n  /VARIABLES=ansiedad\n  /CRITERIA=CI(.95).` },
  js: { pasos: [
    ['Pulsa <b>Contrastes T</b> (1) y elige <b>Contraste T para muestras independientes</b> (2), en la parte Clásico.', ['js-t-1']],
    ['Coloca <code>ansiedad</code> como dependiente (1) y <code>grupo</code> como agrupación (2). Marca <b>Welch</b> y quita Student (3), y pide la diferencia con su IC (4), la d de Cohen con su IC (5) y los supuestos (6).', ['js-t-2']],
    ['<i>Mean Difference</i> es la diferencia de medias y <i>95% CI</i>, su intervalo. La d es 0.90, con IC de 0.30 a 1.49.', ['js-t-3']],
    ['En <i>Assumption Checks</i>, los dos valores p pasan de .05, así que no hay indicios contra la normalidad ni contra la igualdad de varianzas.', ['js-t-4']]] },
  ja: { pasos: [
    ['Pulsa <b>Pruebas t</b> (1) y elige <b>Prueba t para Muestras Independientes</b> (2).', ['ja-t-1']],
    ['Coloca la dependiente (1) y la agrupación (2). Marca <b>t de Welch</b> y quita la de Student (3). Añade la diferencia con su IC (4), el tamaño del efecto (5), las descriptivas (6) y los supuestos (7).', ['ja-t-2']],
    ['Todo queda en una línea: t, gl, p, diferencia, IC y d.', ['ja-t-3']],
    ['Shapiro-Wilk (p = .171) y Levene (p = .919) no dan señales de problema. Para el IC de la d puedes usar el <a href="#lab-efecto">conversor del laboratorio</a>.', ['ja-t-4']]] },
  rs: { pasos: [
    ['Pega el código, selecciónalo todo y pulsa <b>Run</b>. R usa Welch si no le dices otra cosa.', ['rs-2-1']],
    ['La consola devuelve t, los grados de libertad (<code>df</code>), p, el IC de la diferencia y las dos medias.', ['rs-2-2']],
    ['Después aparecen la d de Cohen con su IC y la normalidad de los residuos.', ['rs-2-3']],
    ['La figura sale en el panel <b>Plots</b>.', ['rs-2-f']]], arch: 2 },
  dif: 'La t, la p, el IC y la d coinciden en los cuatro. La prueba de Levene no: SPSS y jamovi usan la media (p = .919), y JASP y R, la mediana (p = .979). Las dos son válidas; di cuál usaste.',
  texto: 'La ansiedad fue menor en el grupo del taller (<i>M</i> = 48.2, <i>DT</i> = 10.2) que en el grupo control (<i>M</i> = 57.2, <i>DT</i> = 9.6). La diferencia de 8.96 puntos, IC 95 % [3.19, 14.73], fue estadísticamente significativa según la prueba <i>t</i> de Welch, <i>t</i>(45.85) = 3.13, <i>p</i> = .003, <i>d</i> = 0.90, IC 95 % [0.30, 1.49] (véanse la Tabla 1 y la Figura 1).',
  tabla: () => APA(1, 'Comparación de la ansiedad entre el grupo control y el taller', ['Grupo', '<i>n</i>', '<i>M</i>', '<i>DT</i>', '<i>t</i>', '<i>gl</i>', '<i>p</i>', '<i>d</i> [IC 95 %]'], [['Control', 24, '57.2', '9.6', '3.13', '45.85', '.003', '0.90 [0.30, 1.49]'], ['Taller', 24, '48.2', '10.2', '', '', '', '']], '<i>t</i> de Welch, bilateral. IC = intervalo de confianza.'),
  fig: () => FIG('t', 'Ansiedad media en el grupo control y en el taller', 'Puntos de cada persona en dos grupos, con la media del control en 57 y la del taller en 48, y sus intervalos.', 'Los puntos negros son las medias; las líneas verticales, sus intervalos de confianza del 95 %. Cada punto gris es una persona.'), gr: ['ps', 'Gráficos → Barra de error', 'js', 'Gráficos descriptivos, con intervalo de confianza', 'ja', 'Gráficas descriptivas'] });

TUT.push({ id: 'tu-relacionada', n: 3, t: 'Comparar antes y después', sub: 't para muestras relacionadas, con la d de las diferencias.', datos: 'antes_despues', mod: 'dos-grupos', intro: '<p><b>Pregunta:</b> ¿baja la ansiedad de las mismas personas después del taller? Cada fila tiene dos medidas de la misma persona.</p>',
  ps: { pasos: [
    ['Ve a <b>Analizar → Comparar medias → Prueba T para muestras relacionadas</b>. En PSPP se llama «emparejadas».', ['ps-rel-1']],
    ['Pasa primero <code>antes</code> y luego <code>despues</code>, para que queden en la misma pareja (1). Pulsa Aceptar (2).', ['ps-rel-2']],
    ['Mira las medias de cada momento: 55.38 antes y 48.21 después.', ['ps-rel-3']],
    ['La prueba da t = 5.85 con 23 grados de libertad. Un <code>,000</code> en la columna Sign. no es cero: escríbelo como <i>p</i> &lt; .001.', ['ps-rel-4']],
    ['La normalidad se revisa en las <b>diferencias</b>. Créalas con COMPUTE y pásalas por Explorar, como en el código.', []]],
    cod: `T-TEST PAIRS=antes WITH despues (PAIRED)\n  /CRITERIA=CI(.95).\n\nCOMPUTE dif = antes - despues.\nEXAMINE VARIABLES=dif /PLOT=NPPLOT.`, carga: CARGA('antes_despues', 'id F4.0 antes F4.0 despues F4.0 tres_meses F4.0') },
  js: { pasos: [
    ['Pulsa <b>Contrastes T</b> (1) y elige <b>Contraste T para muestras emparejadas</b> (2).', ['js-rel-1']],
    ['Haz doble clic en <code>antes</code> y luego en <code>despues</code> para formar la pareja (1). Pide la diferencia con su IC (2), la magnitud del efecto con su IC (3), los descriptivos (4) y la normalidad (5).', ['js-rel-2']],
    ['La fila da t, df, p, la diferencia de 7.17 puntos con su IC y la d de 1.19 con el suyo.', ['js-rel-3']],
    ['JASP ya calcula Shapiro-Wilk sobre las diferencias: p = .559, sin indicios de problema.', ['js-rel-4']]] },
  ja: { pasos: [
    ['Pulsa <b>Pruebas t</b> (1) y elige <b>Prueba t para Muestras Pareadas</b> (2).', ['ja-rel-1']],
    ['Pasa <code>antes</code> y <code>despues</code> a la misma pareja (1). Marca la diferencia con su IC (2), el tamaño del efecto (3), las descriptivas (4) y la normalidad (5).', ['ja-rel-2']],
    ['El resultado cabe en una línea.', ['ja-rel-3']],
    ['Debajo tienes la normalidad de las diferencias y las medias de cada momento.', ['ja-rel-4']]] },
  rs: { pasos: [
    ['Pega el código, selecciónalo todo y pulsa <b>Run</b>. Lo importante es <code>paired = TRUE</code>.', ['rs-3-1']],
    ['Lee en orden la normalidad de las diferencias, la prueba t y la d de Cohen. <code>5.863e-06</code> significa 0.000005863, es decir, <i>p</i> &lt; .001.', ['rs-3-2']],
    ['La figura une los dos valores de cada persona con una línea gris; la negra es la media.', ['rs-3-f']]], arch: 3 },
  dif: 'Los cuatro coinciden. La d de JASP, jamovi y R es la de las diferencias (<i>d<sub>z</sub></i>). No la compares directamente con la d de dos grupos independientes, y di en el texto cuál es.',
  texto: 'La ansiedad disminuyó desde antes del taller (<i>M</i> = 55.4, <i>DT</i> = 11.3) hasta después (<i>M</i> = 48.2, <i>DT</i> = 10.2). El descenso medio fue de 7.17 puntos, IC 95 % [4.63, 9.70], <i>t</i>(23) = 5.85, <i>p</i> &lt; .001, <i>d<sub>z</sub></i> = 1.19, IC 95 % [0.66, 1.71] (véanse la Tabla 1 y la Figura 1). Al no haber grupo control en este análisis, el cambio no puede atribuirse solo al taller.',
  tabla: () => APA(1, 'Ansiedad antes y después del taller', ['Momento', '<i>M</i>', '<i>DT</i>', '<i>t</i>(23)', '<i>p</i>', '<i>d<sub>z</sub></i> [IC 95 %]'], [['Antes', '55.4', '11.3', '5.85', '&lt; .001', '1.19 [0.66, 1.71]'], ['Después', '48.2', '10.2', '', '', '']], '<i>n</i> = 24. <i>d<sub>z</sub></i> = <i>d</i> de Cohen de las diferencias.'),
  fig: () => FIG('relacionada', 'Cambio individual y medio en la ansiedad', 'Una línea gris por persona entre antes y después; casi todas bajan. La línea negra de la media baja de 55 a 48.', 'Cada línea gris es una persona. La línea negra une las medias.'), gr: ['ps', 'Gráficos → Líneas, con resumen de variables separadas', 'js', 'Gráficos descriptivos', 'ja', 'Gráficas descriptivas'] });

TUT.push({ id: 'tu-anova', n: 4, t: 'Comparar tres grupos: ANOVA', sub: 'ANOVA de Welch, comparaciones de Games-Howell y tamaño del efecto.', datos: 'tres_grupos', mod: 'anova', intro: '<p><b>Pregunta:</b> ¿difiere la ansiedad entre control, taller y taller con tutoría? Y si difiere, ¿qué grupos son distintos?</p>',
  ps: { pasos: [
    ['Ve a <b>Analizar → Comparar medias → ANOVA de un factor</b>.', ['ps-anova-1']],
    ['Pasa <code>ansiedad</code> a dependientes (1) y <code>grupo_n</code> a factor (2). Pide descriptivos y homogeneidad (3); en SPSS están dentro del botón <b>Opciones</b>, donde también debes marcar <b>Welch</b>. Después abre <b>Post hoc</b> (4).', ['ps-anova-2']],
    ['Marca <b>Games-Howell</b> (1), que no supone varianzas iguales. Tukey (2) es para varianzas iguales. Pulsa Continuar (3) y Aceptar.', ['ps-anova-3']],
    ['Levene (Sign. = .766) no da indicios de varianzas distintas. El ANOVA clásico da F(2, 69) = 8.38, p &lt; .001; la pantalla redondea .0006 a ,001. En SPSS busca además la tabla <b>Pruebas robustas de igualdad de medias</b>, con la F de Welch.', ['ps-anova-4']],
    ['En las comparaciones, control difiere del taller (p = .008) y de la tutoría (p &lt; .001). Taller y tutoría no se distinguen (p = .637).', ['ps-anova-5']]],
    cod: `ONEWAY ansiedad BY grupo_n\n  /STATISTICS=DESCRIPTIVES HOMOGENEITY WELCH\n  /POSTHOC=TUKEY GH ALPHA(0.05).`, nota: 'La palabra WELCH funciona en SPSS pero no en PSPP: allí bórrala antes de ejecutar. Desde SPSS 27 también puedes pedir el tamaño del efecto marcando su casilla en el mismo cuadro.' },
  js: { pasos: [
    ['Pulsa <b>ANOVA</b> (1) y elige <b>ANOVA</b> (2), en la parte Clásico.', ['js-anova-1']],
    ['Pasa <code>ansiedad</code> a Variable Dependiente (1) y <code>grupo</code> a Factores Fijos (2).', ['js-anova-2']],
    ['Marca los descriptivos (1) y ω² (2). Abre Verificaciones de supuestos y marca Contrastes de Homogeneidad (3) y la corrección de <b>Welch</b> (4).', ['js-anova-3']],
    ['Abre Contrastes Post-hoc, pasa <code>grupo</code> a la derecha (1) y marca <b>Games-Howell</b> (2) y los intervalos (3).', ['js-anova-4']],
    ['La primera tabla trae las dos versiones. La fila Welch da F(2, 45.80) = 8.63, p &lt; .001, y ω² = .17.', ['js-anova-5']],
    ['Games-Howell compara cada par de grupos. <i>Mean Difference</i> es la diferencia de medias.', ['js-anova-6']]] },
  ja: { pasos: [
    ['Pulsa <b>ANOVA</b> (1) y elige <b>ANOVA de Un Factor</b> (2).', ['ja-anova-1']],
    ['Coloca la dependiente (1) y la agrupación (2). Deja marcada <b>Welch</b> (3), y pide las descriptivas (4), los supuestos (5) y, en Pruebas Post-Hoc, <b>Games-Howell</b> (6).', ['ja-anova-2']],
    ['La F de Welch y las medias de cada grupo.', ['ja-anova-3']],
    ['Normalidad de los residuos (p = .117) y Levene (p = .766), sin señales de problema.', ['ja-anova-4']],
    ['Cada celda compara el grupo de la fila con el de la columna. Esta ventana no da el tamaño del efecto: para obtener ω² usa el menú ANOVA → ANOVA, o el <a href="#lab-datos">analizador del laboratorio</a>.', ['ja-anova-5']]] },
  rs: { pasos: [
    ['Pega el código, selecciónalo todo y pulsa <b>Run</b>.', ['rs-4-1']],
    ['Primero sale Welch, después el ANOVA clásico y al final η² y ω² con sus intervalos.', ['rs-4-2']],
    ['Las comparaciones entre pares. R resta en el orden contrario, por eso el signo es negativo; el tamaño es el mismo.', ['rs-4-3']],
    ['La figura con las medias y sus intervalos.', ['rs-4-f']]], arch: 4 },
  dif: 'F, p y comparaciones coinciden. PSPP no calcula la F de Welch, pero SPSS sí. En Levene, <code>leveneTest</code> de R usa la mediana (p = .872) y los otros tres la media (p = .766).',
  texto: 'La ansiedad difirió entre los tres grupos según el ANOVA de Welch, <i>F</i>(2, 45.80) = 8.63, <i>p</i> &lt; .001, ω² = .17, IC 95 % [.03, .32] (véanse la Tabla 1 y la Figura 1). Las comparaciones de Games-Howell mostraron menos ansiedad en el taller que en el control, diferencia = 8.96, IC 95 % [2.02, 15.90], <i>p</i> = .008, y en el taller con tutoría que en el control, diferencia = 11.79, IC 95 % [4.43, 19.16], <i>p</i> &lt; .001. No se detectaron diferencias entre los dos talleres, diferencia = 2.83, IC 95 % [−4.71, 10.38], <i>p</i> = .637 (Tabla 2).',
  tabla: () => APA(1, 'Ansiedad según el grupo y ANOVA de Welch', ['Grupo', '<i>n</i>', '<i>M</i>', '<i>DT</i>', '<i>F</i>(2, 45.80)', '<i>p</i>', 'ω²'], [['Control', 24, '57.2', '9.6', '8.63', '&lt; .001', '.17'], ['Taller', 24, '48.2', '10.2', '', '', ''], ['Taller con tutoría', 24, '45.4', '11.3', '', '', '']], 'ω² calculado a partir del ANOVA clásico.') + APA(2, 'Comparaciones de Games-Howell entre pares de grupos', ['Comparación', 'Diferencia', 'IC 95 %', '<i>p</i>'], [['Control − Taller', '8.96', '[2.02, 15.90]', '.008'], ['Control − Taller con tutoría', '11.79', '[4.43, 19.16]', '&lt; .001'], ['Taller − Taller con tutoría', '2.83', '[−4.71, 10.38]', '.637']], 'Valores <i>p</i> e intervalos ajustados por comparaciones múltiples.'),
  fig: () => FIG('anova', 'Ansiedad media en los tres grupos', 'Medias con intervalo: control 57, taller 48 y taller con tutoría 45, con los puntos de cada persona.', 'Los puntos negros son las medias; las líneas verticales, sus intervalos de confianza del 95 %. Cada punto gris es una persona.'), gr: ['ps', 'Gráfico de las medias, en Opciones', 'js', 'Gráficos descriptivos, con intervalo de confianza', 'ja', 'Gráficas descriptivas'] });

TUT.push({ id: 'tu-correlacion', n: 5, t: 'Relacionar dos variables: correlación', sub: 'Pearson con su intervalo, Spearman y diagrama de dispersión.', datos: 'horas_ansiedad', mod: 'correlacion', intro: '<p><b>Pregunta:</b> ¿se relacionan las horas de estudio por semana con la ansiedad? Mira siempre el gráfico antes que el número.</p>',
  ps: { pasos: [
    ['Haz primero el gráfico, en <b>Gráficos → Dispersión</b>, para ver si la relación es lineal. Después ve a <b>Analizar → Correlacionar → Bivariadas</b>. En PSPP el menú se llama Correlación Bivariada.', ['ps-cor-1']],
    ['Pasa las dos variables a la derecha (1). En SPSS marca Pearson y, si quieres, <b>Spearman</b>. Pulsa Aceptar (2).', ['ps-cor-2']],
    ['Busca el cruce de las dos variables: r = −.609, con N = 40. La tabla es simétrica, así que el dato sale dos veces.', ['ps-cor-3']],
    ['Las versiones recientes de SPSS tienen un botón para el intervalo de confianza. Si no lo ves, escribe r y n en el <a href="#lab-efecto">conversor del laboratorio</a>.', []]],
    cod: `CORRELATIONS /VARIABLES=horas ansiedad\n  /PRINT=TWOTAIL NOSIG.\n\nGRAPH /SCATTERPLOT(BIVAR)=horas WITH ansiedad.\n\n* Spearman (solo en SPSS, PSPP no lo tiene).\nNONPAR CORR /VARIABLES=horas ansiedad\n  /PRINT=SPEARMAN TWOTAIL.`, carga: `SET DECIMAL=DOT.\n${CARGA('horas_ansiedad', 'id F4.0 horas F4.1 ansiedad F4.0')}` },
  js: { pasos: [
    ['Pulsa <b>Regresión</b> (1) y elige <b>Correlación</b> (2), en la parte Clásico.', ['js-cor-1']],
    ['Pasa las dos variables (1). Marca Pearson y Spearman (2), los intervalos (3), el tamaño de la muestra (4) y el gráfico de dispersión (5).', ['js-cor-2']],
    ['r = −.609, IC 95 % de −.774 a −.367. La rho de Spearman es −.618.', ['js-cor-3']],
    ['La nube baja de izquierda a derecha y sigue una recta, así que Pearson es adecuada.', ['js-cor-4']]] },
  ja: { pasos: [
    ['Pulsa <b>Regresión</b> (1) y elige <b>Matriz de correlación</b> (2).', ['ja-cor-1']],
    ['Pasa las dos variables (1). Marca Pearson y Spearman (2), N (3) e Intervalos de confianza (4). Para ver el gráfico, marca Matriz de correlación en Gráfica.', ['ja-cor-2']],
    ['Lee solo la mitad de abajo, donde se cruzan <code>ansiedad</code> y <code>horas</code>.', ['ja-cor-3']]] },
  rs: { pasos: [
    ['Pega el código, selecciónalo todo y pulsa <b>Run</b>.', ['rs-5-1']],
    ['Empieza por la figura, en el panel Plots. La banda gris es el IC 95 % de la recta.', ['rs-5-f']],
    ['En la consola, <code>cor</code> es la r de Pearson y <code>rho</code>, la de Spearman.', ['rs-5-2']]], arch: 5 },
  dif: 'Pearson coincide en los cuatro, y Spearman en JASP, jamovi y R (PSPP no la calcula). El valor p de Spearman puede variar un poco según el método de cálculo.',
  texto: 'Las horas de estudio por semana se relacionaron de forma negativa con la ansiedad, <i>r</i>(38) = −.61, IC 95 % [−.77, −.37], <i>p</i> &lt; .001: quienes estudiaban más horas tendían a mostrar menos ansiedad (véanse la Tabla 1 y la Figura 1). Al ser un diseño correlacional, este resultado no permite afirmar que estudiar más reduzca la ansiedad.',
  tabla: () => APA(1, 'Descriptivos y correlación entre horas de estudio y ansiedad', ['Variable', '<i>M</i>', '<i>DT</i>', '1', '2'], [['1. Horas de estudio por semana', '8.11', '3.62', '—', ''], ['2. Ansiedad ante los exámenes', '57.9', '9.9', '−.61***', '—']], '<i>N</i> = 40. Correlación de Pearson, IC 95 % [−.77, −.37].<br>***<i>p</i> &lt; .001.'),
  fig: () => FIG('correlacion', 'Relación entre horas de estudio y ansiedad', 'Nube de 40 puntos con una recta que baja desde 67 puntos de ansiedad con 2 horas hasta 47 con 15 horas.', 'La recta es el ajuste lineal; la banda gris, su intervalo de confianza del 95 %. <i>N</i> = 40.'), gr: ['ps', 'Gráficos → Dispersión', 'js', 'Gráficos de dispersión', 'ja', 'Gráfica: Matriz de correlación'] });

TUT.push({ id: 'tu-chi', n: 6, t: 'Relacionar dos categorías: ji cuadrado', sub: 'Tabla cruzada, porcentajes, frecuencias esperadas y V de Cramer.', datos: 'tres_grupos', mod: 'dos-grupos', intro: '<p><b>Pregunta:</b> ¿depende aprobar del grupo al que se pertenece? Las dos variables son categorías.</p>',
  ps: { pasos: [
    ['Ve a <b>Analizar → Estadísticos descriptivos → Tablas cruzadas</b>.', ['ps-chi-1']],
    ['Pasa <code>grupo_n</code> a filas (1) y <code>aprueba</code> a columnas (2). Abrirás <b>Estadísticos</b> (3) y <b>Casillas</b> (4), que en PSPP se llama Celdas.', ['ps-chi-2']],
    ['En Estadísticos, marca <b>Chi-cuadrado</b> y <b>Phi y V de Cramer</b>.', ['ps-chi-3']],
    ['En Casillas, marca el recuento y el porcentaje por <b>fila</b>. Marca también Esperado para revisar el supuesto.', ['ps-chi-4']],
    ['Aprueba el 41.7 % del control, el 62.5 % del taller y el 75.0 % de la tutoría.', ['ps-chi-5']],
    ['χ² = 5.66 con 2 grados de libertad, p = .059 y V = .28. SPSS indica bajo la tabla cuántas casillas esperan menos de 5; aquí, ninguna.', ['ps-chi-6']]],
    cod: `CROSSTABS /TABLES=grupo_n BY aprueba\n  /STATISTICS=CHISQ PHI\n  /CELLS=COUNT ROW EXPECTED.`, nota: 'PSPP calcula bien las frecuencias esperadas de cada casilla, pero en la fila y la columna de totales pone un dato que no corresponde. No lo uses.' },
  js: { pasos: [
    ['Pulsa <b>Frecuencias</b> (1) y elige <b>Tablas de Contingencia</b> (2), en la parte Clásico.', ['js-chi-1']],
    ['Pasa <code>grupo</code> a Filas (1) y <code>aprueba</code> a Columnas (2). Abre Estadísticos (3); χ² ya viene marcado.', ['js-chi-2']],
    ['Marca <b>Phi y V de Cramer</b> (1). En Celdas, marca Esperado (2) y el porcentaje por Fila (3).', ['js-chi-3']],
    ['<i>Expected count</i> es la frecuencia esperada. Todas superan 5, así que χ² es adecuado. <i>% within row</i> es el porcentaje por fila.', ['js-chi-4']],
    ['χ² = 5.66, p = .059 y V = .28. Phi sale NaN porque solo se calcula en tablas de 2 × 2.', ['js-chi-5']]] },
  ja: { pasos: [
    ['Pulsa <b>Recuento</b> (1) y, bajo Tablas de Contingencia, elige <b>Muestras Independientes</b> (2).', ['ja-chi-1']],
    ['Pasa <code>grupo</code> a Filas y <code>aprueba</code> a Columnas. Abre Estadísticas y marca Phi y V de Cramer (1). Abre Celdas y marca las frecuencias esperadas (2) y el porcentaje por Fila (3).', ['ja-chi-2']],
    ['Revisa que ninguna frecuencia esperada baje de 5 y lee los porcentajes por fila.', ['ja-chi-3']],
    ['Debajo están χ² y la V de Cramer. Phi sale NaN porque solo se calcula en tablas de 2 × 2.', ['ja-chi-4']]] },
  rs: { pasos: [
    ['Pega el código, selecciónalo todo y pulsa <b>Run</b>.', ['rs-6-1']],
    ['La consola muestra la tabla, los porcentajes por fila, χ² y las frecuencias esperadas, todas por encima de 5. La última línea calcula la V de Cramer: 0.28, IC 95 % [0.00, 0.49].', ['rs-6-2']],
    ['La figura compara el porcentaje que aprueba en cada grupo.', ['rs-6-f']]], arch: 6 },
  dif: 'Los cuatro coinciden. En tablas de 2 × 2, R aplica por defecto la corrección de Yates y los demás la dan aparte.',
  texto: 'Aprobó el 41.7 % del grupo control, el 62.5 % del taller y el 75.0 % del taller con tutoría (véanse la Tabla 1 y la Figura 1). No se detectó una asociación estadísticamente significativa entre el grupo y aprobar, χ²(2, <i>N</i> = 72) = 5.66, <i>p</i> = .059, <i>V</i> = .28, IC 95 % [.00, .49]. El intervalo es amplio y va desde ninguna asociación hasta una considerable, por lo que el resultado no demuestra que el grupo no influya.',
  tabla: () => APA(1, 'Personas que aprueban según el grupo', ['Grupo', 'No aprueba<br><i>n</i> (%)', 'Aprueba<br><i>n</i> (%)', 'Total'], [['Control', '14 (58.3)', '10 (41.7)', 24], ['Taller', '9 (37.5)', '15 (62.5)', 24], ['Taller con tutoría', '6 (25.0)', '18 (75.0)', 24]], 'Porcentajes por fila. χ²(2, <i>N</i> = 72) = 5.66, <i>p</i> = .059, <i>V</i> = .28.'),
  fig: () => FIG('chi', 'Porcentaje que aprueba en cada grupo', 'Barras apiladas al 100 %. Aprueba el 42 % del control, el 63 % del taller y el 75 % del taller con tutoría.', '<i>n</i> = 24 en cada grupo.'), gr: ['ps', 'Mostrar los gráficos de barras agrupadas, en el mismo cuadro', 'js', 'Gráficos de barras, en Descriptivos', 'ja', 'Gráficas de barras, en la misma ventana'] });

const GUIA_APA = `<h2>Llevar tablas y figuras a tu tesis en APA 7</h2>
<div class="dosc"><div><h3>Tabla</h3><ol class="pasos"><li>El número va en negrita, encima: <b>Tabla 1</b>.</li><li>El título va debajo del número, en cursiva y sin punto final.</li><li>Solo líneas horizontales: arriba, bajo los encabezados y al final. Ninguna vertical.</li><li>La nota va debajo y empieza por <i>Nota.</i> Explica abreviaturas y asteriscos. La desviación típica se abrevia <i>DT</i> o <i>DE</i>; usa siempre la misma.</li><li>Cada tabla se menciona en el texto antes de aparecer, sin repetir todos sus números.</li></ol></div>
<div><h3>Figura</h3><ol class="pasos"><li>Lleva número, título y nota en el mismo orden que la tabla.</li><li>Los dos ejes llevan nombre y, si la hay, unidad.</li><li>Di en la nota qué son las barras de error: IC 95 %, <i>DT</i> o error estándar.</li><li>Debe entenderse en blanco y negro.</li><li>Guárdala a 300 ppp para imprimir.</li></ol></div></div>
<h3>Sacar la tabla o el gráfico de cada programa</h3>
${T(['Programa', 'Tabla', 'Gráfico'], [['SPSS', 'Clic derecho sobre la tabla en el visor, Copiar, y pegar en Word. Después borra las líneas verticales', 'Clic derecho, Exportar o Copiar como imagen'], ['JASP', 'Flecha junto al título de la tabla, Copiar. Ya sale casi en formato APA, pero en inglés: traduce los encabezados', 'Flecha junto al gráfico, Guardar imagen como'], ['jamovi', 'Clic derecho sobre la tabla, Tabla, Copiar', 'Clic derecho sobre el gráfico, Imagen, Exportar'], ['R', 'Copia los valores a tu tabla de Word, o crea la tabla con el paquete <code>flextable</code>', '<code>ggsave("figura1.png", width = 5.5, height = 4, dpi = 300)</code>']])}
<p>Escribe las tildes en las etiquetas del gráfico aunque tus datos no las lleven. En R: <code>+ scale_x_discrete(labels = c(Tutoria = "Taller con tutoría"))</code>.</p>`;

// ---- vistas ----
const CSV = {}, RCOD = {};
const pide = (url, c, k) => c[k] ? Promise.resolve(c[k]) : fetch(url).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => c[k] = t);
const ARCHR = ['', '1_describir', '2_t_independiente', '3_t_relacionada', '4_anova', '5_correlacion', '6_chi_cuadrado'];
const capt = (n, alt) => { const [w, h] = TAM[n]; return `<button type="button" class="cap" data-amp="${n}" style="max-width:${w}px" aria-label="Ampliar la captura"><img src="img/${n}.webp" width="${w}" height="${h}" loading="lazy" alt="${esc(alt)}"></button>`; };
const codigo = (t, id, extra = '') => `<div class="cod"><pre id="${id}">${esc(t)}</pre><button type="button" class="btn sec" data-copia="${id}">Copiar código</button>${extra}</div>`;
const progr = () => PROG[st.v['tu-p']] ? st.v['tu-p'] : 'ps';
function tuPasos(t) {
  const p = progr(), x = t[p], sint = p === 'ps' && x.cod ? (t.id === 'tu-abrir' ? x.cod : `${x.carga || CARGA(t.datos, VG) + '\n' + RECOD(t.datos === 'dos_grupos' ? 2 : 3)}\n\n${x.cod}`) : x.cod;
  return (p === 'ps' ? '<p class="ojo"><b>Estas capturas son de PSPP, no de SPSS</b>SPSS necesita una licencia de pago. PSPP es un programa libre que imita sus menús y ejecuta su sintaxis, así que los pasos y los números son los mismos aunque la ventana se vea distinta. Los nombres del texto son los de SPSS. Desde la versión 29, «Comparar medias» se llama «Comparar medias y proporciones».</p>' : '')
    + `<ol class="tpasos">${x.pasos.map(([s, c]) => `<li><div class="tx">${s}</div>${c.length ? `<div class="cs">${c.map(n => capt(n, `Captura de ${p === 'ps' ? 'PSPP' : PROG[p]}: ${s.replace(/<[^>]+>/g, '')}`)).join('')}</div>` : ''}</li>`).join('')}</ol>`
    + (x.arch ? `<h3>Código completo</h3><div class="cod"><pre id="tu-cod" data-r="${x.arch}">Cargando…</pre><button type="button" class="btn sec" data-copia="tu-cod">Copiar código</button></div><p class="nota">Ejecutado en R 4.6.2 con estos mismos datos. La primera vez, instala los paquetes: <code>install.packages(c("rstatix", "effectsize", "ggplot2", "car"))</code>.</p>` : sint ? `<h3>${p === 'ps' ? 'Lo mismo con sintaxis' : 'Código'}</h3>${codigo(sint, 'tu-cod')}${p === 'ps' ? `<p class="nota">Cambia <code>C:\\tesis</code> por tu carpeta. ${x.nota || ''}</p>` : ''}` : '');
}
function tuVista(t) {
  const p = progr(), i = TUT.indexOf(t), a = TUT[i - 1], b = TUT[i + 1];
  return `<section class="band tut" data-tut="${t.id}"><div><p style="margin:0 0 8px"><a href="#tutoriales">Tutoriales</a></p><h1>${t.t}</h1><p class="sub">${t.sub}</p>${t.intro}
<div class="btns"><button type="button" class="btn sec" data-csv="${t.datos}">Copiar los datos</button><button type="button" class="btn sec baja" data-baja="datos/${t.datos}.csv" hidden>Descargar ${t.datos}.csv</button></div><p class="nota">Para usarlos, pégalos en un archivo de texto y guárdalo como <code>${t.datos}.csv</code>. Son datos ficticios.</p>
<div class="sel" role="group" aria-label="Programa">${Object.entries(PROG).map(([k, n]) => `<button type="button" data-prog="${k}" aria-pressed="${k === p}">${n}</button>`).join('')}</div>
<p class="nota">Los recuadros rojos y los números están añadidos sobre las capturas. Toca una para ampliarla.</p><div id="tu-pasos">${tuPasos(t)}</div>${t.dif ? `<aside class="ej"><b>¿Dan lo mismo los cuatro?</b><p>${t.dif}</p></aside>` : ''}${t.ojo ? OJO(`<p>${t.ojo}</p>`) : ''}</div></section>`
    + (t.texto ? `<section class="band celeste"><div><h2>Cómo queda en tu tesis (APA 7)</h2><p class="hojaapa" id="tu-tx">${t.texto}</p><div class="btns"><button type="button" class="btn" data-rico="tu-tx">Copiar el texto</button><button type="button" class="btn" data-rico="tu-ta">Copiar la tabla</button><button type="button" class="btn sec baja" data-baja="img/fig-${t.id.slice(3)}.png" hidden>Descargar la figura</button></div><div class="apas"><div id="tu-ta">${t.tabla()}</div><div>${t.fig()}</div></div>
<p>La figura se hizo con el código de R de este tutorial. En los otros programas está en: ${[0, 2, 4].map(k => `<b>${PROG[t.gr[k]]}</b>, ${t.gr[k + 1]}`).join('; ')}.</p><p><a href="#tu-apa">Cómo dar formato a tus tablas y figuras</a></p></div></section>` : '')
    + `<section class="band"><div><div class="btns">${t.mod ? `<a class="btn sec" href="#${t.mod}">Repasar la teoría</a>` : ''}<a class="btn sec" href="#lab-datos">Probar con mis datos aquí</a></div><div class="sig">${a ? `<a href="#${a.id}">Anterior: ${a.t}</a>` : '<span></span>'}${b ? `<a href="#${b.id}">Siguiente: ${b.t}</a>` : '<a href="#tu-apa">Siguiente: tablas y figuras en APA</a>'}</div></div></section>`;
}
const listaTut = () => `<ul class="mods">${TUT.map(t => `<li><a href="#${t.id}"><b>${t.t}</b><small>${t.sub}</small></a></li>`).join('')}<li><a href="#tu-apa"><b>Tablas y figuras en APA</b><small>Las reglas de formato y cómo sacar cada tabla o gráfico del programa.</small></a></li></ul>`;
function tuMonta() {
  const c = $('#tu-cod[data-r]'); if (c) { const n = +c.dataset.r; pide(`datos/${ARCHR[n]}.txt`, RCOD, n).then(t => { if (c.isConnected) c.textContent = t; }, () => { if (c.isConnected) c.textContent = 'No se pudo cargar el código. Vuelve a abrir el tutorial.'; }); }
  if (window.claude?.use) window.claude.use('downloads').then(d => { if (d) { tuMonta.d = d; $$('.baja').forEach(b => b.hidden = false); } });
  else if (!window.claude) $$('.baja').forEach(b => b.hidden = false); // fuera de Claude basta con un enlace de descarga
  const w = $('.tut'); if (w) pide(`datos/${TUT.find(t => t.id === w.dataset.tut).datos}.csv`, CSV, TUT.find(t => t.id === w.dataset.tut).datos).catch(() => { });
}
// copia con formato, para que Word conserve la tabla y las cursivas
function copiaRico(b, el) {
  const h = el.cloneNode(true); h.querySelectorAll('table').forEach(t => { t.setAttribute('style', 'border-collapse:collapse;font-family:Times New Roman;font-size:12pt'); const F = [...t.rows]; F.forEach((r, i) => [...r.cells].forEach((c, j) => c.setAttribute('style', `padding:4px 10px;font-weight:normal;text-align:${j ? 'center' : 'left'};${i === 0 ? 'border-top:1px solid black;border-bottom:1px solid black;' : ''}${i === F.length - 1 ? 'border-bottom:1px solid black;' : ''}`))); });
  h.querySelectorAll('.an').forEach(p => p.innerHTML = `<b>${p.innerHTML}</b>`); h.querySelectorAll('.at').forEach(p => p.innerHTML = `<i>${p.innerHTML}</i>`); h.querySelectorAll('p').forEach(p => p.setAttribute('style', 'font-family:Times New Roman;font-size:12pt')); h.querySelectorAll('sub').forEach(() => { });
  let ok = false; const on = e => { e.preventDefault(); e.clipboardData.setData('text/html', el.tagName === 'P' ? `<p style="font-family:Times New Roman;font-size:12pt">${el.innerHTML}</p>` : h.innerHTML); e.clipboardData.setData('text/plain', el.innerText); ok = true; };
  document.addEventListener('copy', on); try { document.execCommand('copy'); } catch (e) { } document.removeEventListener('copy', on);
  if (ok) avisa(b, 'Copiado'); else copiar(b, el.innerText);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.prog) { st.v['tu-p'] = d.prog; guardar(); const w = b.closest('.tut'), t = TUT.find(x => x.id === w.dataset.tut); $$('[data-prog]', w).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#tu-pasos').innerHTML = tuPasos(t); tuMonta(); const s = $('.sel', w); if (s.getBoundingClientRect().top < 70) scrollTo(0, s.parentElement.querySelector('#tu-pasos').getBoundingClientRect().top + scrollY - 130); }
  else if (d.amp) { const g = $('#amp'), i = $('img', g), [w, h] = TAM[d.amp]; i.src = `img/${d.amp}.webp`; i.alt = $('img', b).alt; i.width = w; i.height = h; const v = innerWidth - 32; i.style.width = Math.max(w, Math.min(v, w * 1.6)) + 'px'; g.showModal(); $('.scroll', g).scrollTo(0, 0); }
  else if (b.closest('#amp')) $('#amp').close();
  else if (d.copia) copiar(b, document.getElementById(d.copia).textContent);
  else if (d.csv) { if (CSV[d.csv]) copiar(b, CSV[d.csv]); else pide(`datos/${d.csv}.csv`, CSV, d.csv).then(t => copiar(b, t), () => avisa(b, 'No se pudo cargar')); }
  else if (d.rico) copiaRico(b, document.getElementById(d.rico));
  else if (d.baja && !window.claude) { const a = document.createElement('a'); a.href = d.baja; a.download = d.baja.split('/').pop(); a.click(); avisa(b, 'Descargado'); }
  else if (d.baja && tuMonta.d) fetch(d.baja).then(r => r.blob()).then(data => tuMonta.d.save({ filename: d.baja.split('/').pop(), data })).then(() => avisa(b, 'Descargado'), () => avisa(b, 'No se descargó'));
});
$('#amp').addEventListener('click', e => { if (e.target.id === 'amp') e.target.close(); });
