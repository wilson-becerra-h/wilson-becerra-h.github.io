/* Chuletas: una idea por ficha, para consulta rápida y para imprimir */
const CHULETAS = [];
const CH = (id, t, tema, html) => CHULETAS.push({ id, t, tema, html });
CH('ch-objetivos', 'Objetivos e hipótesis', 'Metodología', String.raw`
<p class="regla">Verbo + variable o relación + población + lugar y periodo</p>
<dl><dt>Describir</dt><dd>describir, estimar, caracterizar → frecuencias, medias, IC</dd><dt>Comparar</dt><dd>comparar, contrastar → <i>t</i>, ANOVA, χ²</dd><dt>Relacionar</dt><dd>relacionar, asociar → <i>r</i>, <i>r<sub>s</sub></i>, V</dd><dt>Predecir</dt><dd>predecir → regresión</dd><dt>Evaluar un efecto</dt><dd>evaluar → experimento, ANCOVA</dd></dl>
<ul><li>Un objetivo general; de tres a cinco específicos.</li><li>Evita conocer, entender, demostrar y aplicar.</li><li>«Efecto» e «influencia» solo si hay manipulación y azar.</li><li>Sin hipótesis si el objetivo es solo descriptivo.</li></ul>`);
CH('ch-estructura', 'Qué va en cada capítulo', 'Metodología', String.raw`
<dl><dt>Introducción</dt><dd>territorio → lo sabido → vacío → objetivos</dd><dt>Marco</dt><dd>por ideas, no por autores</dd><dt>Método</dt><dd>diseño, participantes, instrumentos, procedimiento, ética, análisis</dd><dt>Resultados</dt><dd>un apartado por objetivo, sin interpretar</dd><dt>Discusión</dt><dd>responde, compara, explica, limita, proyecta</dd><dt>Conclusiones</dt><dd>una respuesta por objetivo, sin datos nuevos</dd></dl>
<p>Orden de escritura: matriz → método → tablas vacías → resultados → discusión → introducción → resumen.</p>`);
CH('ch-muestra', 'Tamaño de la muestra', 'Muestra', String.raw`
<p>Estimar una proporción:</p>\[n_0=\frac{z^2p(1-p)}{e^2}\]<p>Con población finita:</p>\[n=\frac{n_0}{1+\frac{n_0-1}{N}}\]<p>Estimar una media:</p>\[n=\left(\frac{z\sigma}{e}\right)^2\]<p>Dos medias, por grupo:</p>\[n\approx\frac{2(z_{1-\alpha/2}+z_{1-\beta})^2}{d^2}\]
<dl><dt><i>z</i> 95 %</dt><dd>1.96</dd><dt><i>z</i> 99 %</dt><dd>2.576</dd><dt>Potencia .80 / .90</dt><dd>0.842 / 1.282</dd><dt>Pérdidas</dt><dd><i>n</i> / (1 − pérdidas)</dd><dt>Conglomerados</dt><dd>× [1 + (<i>m</i> − 1) ICC]</dd></dl>
<p>Por grupo con potencia .80: <i>d</i> 0.2 → 394, 0.5 → 64, 0.8 → 26.</p>`);
CH('ch-descriptiva', 'Qué descriptivo usar', 'Datos', String.raw`
<dl><dt>Categórica</dt><dd><i>n</i> (%) · barras</dd><dt>Ordinal</dt><dd><i>Mdn</i> [Q1, Q3] · barras apiladas</dd><dt>Simétrica</dt><dd><i>M</i> (<i>DT</i>) · histograma, caja</dd><dt>Asimétrica</dt><dd><i>Mdn</i> [Q1, Q3] · caja con puntos</dd></dl>
\[s=\sqrt{\frac{\sum(x-\bar x)^2}{n-1}}\qquad EE=\frac{s}{\sqrt n}\]
<ul><li><i>DT</i>: cuánto varían las personas.</li><li><i>EE</i>: cuánto variaría la media.</li><li>Atípico: fuera de Q1 − 1.5 RIC o Q3 + 1.5 RIC.</li><li>Media mayor que mediana: suele haber cola a la derecha.</li></ul>`);
CH('ch-supuestos', 'Supuestos y planes B', 'Datos', String.raw`
<dl><dt>Independencia</dt><dd>se revisa en el diseño → multinivel o medidas repetidas</dd><dt>Normalidad</dt><dd>Q-Q de residuos → <i>n</i> grande, <i>bootstrap</i> o rangos</dd><dt>Varianzas</dt><dd>Levene con mediana → Welch, Games-Howell</dd><dt>Esfericidad</dt><dd>ε → Greenhouse-Geisser</dd><dt>Linealidad</dt><dd>dispersión → Spearman o curva</dd><dt>Esperadas ≥ 5</dt><dd>80 % de casillas → Fisher</dd></dl>
<ul><li>Normalidad por grupo o de residuos, nunca con todo junto.</li><li>Relacionadas: normalidad de las diferencias.</li><li>Shapiro-Wilk con <i>p</i> &gt; .05 no demuestra normalidad.</li></ul>`);
CH('ch-prueba', 'Qué prueba usar', 'Pruebas', String.raw`
<dl><dt>2 grupos</dt><dd>Welch · Mann-Whitney · χ²</dd><dt>2 medidas</dt><dd><i>t</i> relacionada · Wilcoxon · McNemar</dd><dt>3+ grupos</dt><dd>ANOVA de Welch · Kruskal-Wallis · χ²</dd><dt>3+ medidas</dt><dd>ANOVA MR · Friedman · Q de Cochran</dd><dt>Relación</dt><dd>Pearson · Spearman · V de Cramér</dd><dt>Predicción</dt><dd>lineal · ordinal · logística</dd></dl>
<p>En cada línea: resultado cuantitativo · ordinal o muy asimétrico · categórico.</p>`);
CH('ch-p', 'Leer p e IC sin equivocarse', 'Inferencia', String.raw`
<ul><li><i>p</i>: probabilidad de datos así o más extremos si H₀ y el modelo fueran ciertos.</li><li>No es la probabilidad de H₀, ni del azar, ni el tamaño del efecto.</li><li><i>p</i> &gt; .05: «no se detectó», nunca «no hay».</li><li>IC 95 % que excluye 0 (o 1 en razones): <i>p</i> &lt; .05 bilateral.</li><li>IC ancho: poca información.</li><li>Mitad de anchura: cuatro veces más muestra.</li></ul>
\[IC=\text{estimación}\pm\text{crítico}\cdot EE\]
<dl><dt>Tipo I (α)</dt><dd>ver un efecto que no existe</dd><dt>Tipo II (β)</dt><dd>no ver uno que existe</dd><dt>Potencia</dt><dd>1 − β; mínimo habitual .80</dd></dl>`);
CH('ch-efecto', 'Tamaños del efecto', 'Inferencia', String.raw`
\[d=\frac{\bar x_1-\bar x_2}{s_p}\qquad \eta^2=\frac{SC_{entre}}{SC_{total}}\]
<p>Desde un artículo que no lo da:</p>
\[d=t\sqrt{\tfrac1{n_1}+\tfrac1{n_2}}\qquad \eta_p^2=\frac{F\,gl_1}{F\,gl_1+gl_2}\]\[r=\frac{d}{\sqrt{d^2+4}}\qquad f=\sqrt{\frac{\eta^2}{1-\eta^2}}\]
<dl><dt><i>d</i></dt><dd>0.20 · 0.50 · 0.80</dd><dt>η²</dt><dd>.01 · .06 · .14</dd><dt><i>r</i></dt><dd>.10 · .30 · .50</dd><dt><i>f</i></dt><dd>.10 · .25 · .40</dd></dl>
<p>La <i>d</i> a partir de <i>t</i> vale para grupos independientes; con medidas relacionadas, <i>d<sub>z</sub></i> = <i>t</i>/√<i>n</i>.</p><p>Son el último recurso: compara antes con tu campo. La fórmula <i>d</i> → <i>r</i> supone grupos iguales.</p>`);
CH('ch-anova', 'ANOVA de un vistazo', 'Pruebas', String.raw`
\[F=\frac{SC_{entre}/(k-1)}{SC_{error}/(N-k)}\qquad \omega^2=\frac{SC_{entre}-gl_{entre}MC_{error}}{SC_{total}+MC_{error}}\]
<dl><dt>Varianzas iguales</dt><dd><i>F</i> clásica → Tukey</dd><dt>Distintas</dt><dd>Welch → Games-Howell</dd><dt>Rangos</dt><dd>Kruskal-Wallis → Dunn con Holm</dd><dt>Repetidas</dt><dd>Greenhouse-Geisser → <i>t</i> relacionadas con Holm</dd></dl>
<ul><li><i>F</i> significativa: alguna media difiere, no se sabe cuál.</li><li>Con interacción: efectos simples primero.</li><li>IC de η² al 90 %.</li></ul>`);
CH('ch-correlacion', 'Correlación', 'Pruebas', String.raw`
\[r=\frac{\sum(x-\bar x)(y-\bar y)}{\sqrt{\sum(x-\bar x)^2\sum(y-\bar y)^2}}\]
<ul><li>Primero el gráfico, luego el número.</li><li><i>r</i>² es la proporción de varianza compartida.</li><li>Recta: Pearson. Monótona, ordinal o con atípicos: Spearman.</li><li>Una U puede dar <i>r</i> = 0.</li><li>No implica causa.</li><li>gl = <i>n</i> − 2.</li></ul>
<p>Muestra para potencia .80: <i>r</i> .10 → 783, .30 → 85, .50 → 30.</p>`);
CH('ch-reporte', 'Frases de resultados en APA 7', 'Redacción', String.raw`
<p class="reporte"><b>Welch.</b> El grupo A (<i>M</i> = __, <i>DT</i> = __) puntuó más que el B (<i>M</i> = __, <i>DT</i> = __), <i>t</i>(gl) = __, <i>p</i> = __, diferencia = __, IC 95 % [__, __], <i>d</i> = __.</p>
<p class="reporte"><b>ANOVA.</b> [Variable] difirió según [factor], <i>F</i>(gl1, gl2) = __, <i>p</i> = __, ω² = __. Las comparaciones de [Tukey] mostraron…</p>
<p class="reporte"><b>Correlación.</b> [X] se relacionó con [Y], <i>r</i>(gl) = __, IC 95 % [__, __], <i>p</i> = __.</p>
<p class="reporte"><b>χ².</b> [Variable] se asoció con [variable], χ²(gl, <i>N</i> = __) = __, <i>p</i> = __, <i>V</i> = __.</p>
<p class="reporte"><b>No significativo.</b> No se detectaron diferencias, [prueba], <i>p</i> = __, diferencia = __, IC 95 % [__, __].</p>`);
CH('ch-formato', 'Formato de los números', 'Redacción', String.raw`
<ul><li><i>p</i> exacta con 2-3 decimales; si es menor, <i>p</i> &lt; .001.</li><li>Sin cero inicial si no puede pasar de 1: <i>p</i>, <i>r</i>, η², α.</li><li>Con cero si puede: <i>d</i> = 0.45, <i>t</i> = 0.91.</li><li>Cursiva en letras latinas; griegas en redonda.</li><li>Espacios alrededor de = y &lt;.</li><li>IC entre corchetes; con coma decimal, separa con punto y coma.</li><li>No repitas en el texto lo que ya está en la tabla.</li><li>Nunca <i>p</i> = .000.</li></ul>`);
CH('ch-software', 'Rutas en los programas', 'Pruebas', String.raw`
<p><b>jamovi</b> (gratuito)</p><ul><li>Pruebas t → Prueba t para Muestras Independientes → Welch</li><li>ANOVA → ANOVA de Un Factor</li><li>Regresión → Matriz de correlación</li><li>Recuento → Muestras Independientes</li></ul>
<p><b>JASP</b> (gratuito)</p><ul><li>Contrastes T → Muestras independientes → Welch</li><li>ANOVA → ANOVA → Verificaciones de supuestos → Welch</li><li>Regresión → Correlación</li><li>Frecuencias → Tablas de Contingencia</li></ul>
<p><b>SPSS</b></p><ul><li>Analizar → Comparar medias → Prueba T para muestras independientes</li><li>Analizar → Comparar medias → ANOVA de un factor</li><li>Analizar → Correlacionar → Bivariadas</li><li>Analizar → Estadísticos descriptivos → Explorar, para Q-Q y Shapiro-Wilk</li></ul>
<p>Los nombres cambian algo según la versión. Con capturas, en <a href="#tutoriales">Tutoriales</a>.</p>`);
CH('ch-articulo', 'Leer un artículo en ocho preguntas', 'Metodología', String.raw`
<ul><li>¿Qué quería saber? Mira el verbo.</li><li>¿Intervino? ¿Hubo sorteo?</li><li>¿A quién midió y cuántas veces?</li><li>¿Qué variables y de qué nivel?</li><li>¿Qué prueba usó y encaja?</li><li>¿Cuánto efecto, con qué IC?</li><li>¿Cuadran texto, tabla, gl y <i>p</i>?</li><li>¿La conclusión cabe en el diseño?</li></ul>
<dl><dt>Student</dt><dd>gl = <i>n</i>₁ + <i>n</i>₂ − 2</dd><dt>ANOVA</dt><dd>gl = <i>k</i> − 1 y <i>N</i> − <i>k</i></dd><dt>Correlación</dt><dd>gl = <i>n</i> − 2</dd><dt>χ²</dt><dd>(filas − 1)(columnas − 1)</dd></dl>`);
CH('ch-lista', 'Lista antes de entregar', 'Redacción', String.raw`
<ul class="check"><li>Cada objetivo tiene su resultado y su conclusión.</li><li>El verbo del objetivo encaja con el diseño.</li><li>El tamaño de la muestra está justificado.</li><li>Se cuentan pérdidas y exclusiones.</li><li>Hay fiabilidad de cada escala en tu muestra.</li><li>Cada prueba lleva tamaño del efecto e IC.</li><li>Las comparaciones múltiples están ajustadas.</li><li>Lo exploratorio está identificado como tal.</li><li>Tablas y texto dan los mismos números.</li><li>No hay lenguaje causal sin experimento.</li><li>Todo lo citado está en referencias, y al revés.</li></ul>`);

const REFERENCIAS = [
  ['Amrhein, V., Greenland, S. y McShane, B. (2019). Scientists rise up against statistical significance.', 'Nature', '10.1038/d41586-019-00857-9'],
  ['Anscombe, F. J. (1973). Graphs in statistical analysis.', 'The American Statistician', '10.1080/00031305.1973.10478966'],
  ['Appelbaum, M., et al. (2018). Journal article reporting standards for quantitative research in psychology: The APA Publications and Communications Board task force report.', 'American Psychologist', '10.1037/amp0000191'],
  ['Ato, M., López, J. J. y Benavente, A. (2013). Un sistema de clasificación de los diseños de investigación en psicología.', 'Anales de Psicología', '10.6018/analesps.29.3.178511'],
  ['Bishara, A. J. y Hittner, J. B. (2012). Testing the significance of a correlation with nonnormal data: Comparison of Pearson, Spearman, transformation, and resampling approaches.', 'Psychological Methods', '10.1037/a0028087'],
  ['Blanca, M. J., et al. (2017). Non-normal data: Is ANOVA still a valid option?', 'Psicothema', '10.7334/psicothema2016.383'],
  ['Bonett, D. G. y Wright, T. A. (2000). Sample size requirements for estimating Pearson, Kendall and Spearman correlations.', 'Psychometrika', '10.1007/bf02294183'],
  ['Button, K. S., et al. (2013). Power failure: why small sample size undermines the reliability of neuroscience.', 'Nature Reviews Neuroscience', '10.1038/nrn3475'],
  ['Cohen, J. (1994). The earth is round (p &lt; .05).', 'American Psychologist', '10.1037/0003-066x.49.12.997'],
  ['Cowles, M. y Davis, C. (1982). On the origins of the .05 level of statistical significance.', 'American Psychologist', '10.1037/0003-066x.37.5.553'],
  ['Cumming, G. (2014). The new statistics: Why and how.', 'Psychological Science', '10.1177/0956797613504966'],
  ['Delacre, M., et al. (2019). Taking parametric assumptions seriously: Arguments for the use of Welch’s F-test instead of the classical F-test in one-way ANOVA.', 'International Review of Social Psychology', '10.5334/irsp.198'],
  ['Delacre, M., Lakens, D. y Leys, C. (2017). Why psychologists should by default use Welch’s t-test instead of Student’s t-test.', 'International Review of Social Psychology', '10.5334/irsp.82'],
  ['Faul, F., et al. (2009). Statistical power analyses using G*Power 3.1: Tests for correlation and regression analyses.', 'Behavior Research Methods', '10.3758/brm.41.4.1149'],
  ['Funder, D. C. y Ozer, D. J. (2019). Evaluating effect size in psychological research: Sense and nonsense.', 'Advances in Methods and Practices in Psychological Science', '10.1177/2515245919847202'],
  ['Games, P. A. y Howell, J. F. (1976). Pairwise multiple comparison procedures with unequal n’s and/or variances: A Monte Carlo study.', 'Journal of Educational Statistics', '10.3102/10769986001002113'],
  ['Gelman, A. y Stern, H. (2006). The difference between “significant” and “not significant” is not itself statistically significant.', 'The American Statistician', '10.1198/000313006x152649'],
  ['Gignac, G. E. y Szodorai, E. T. (2016). Effect size guidelines for individual differences researchers.', 'Personality and Individual Differences', '10.1016/j.paid.2016.06.069'],
  ['Greenland, S., et al. (2016). Statistical tests, P values, confidence intervals, and power: a guide to misinterpretations.', 'European Journal of Epidemiology', '10.1007/s10654-016-0149-3'],
  ['Hoenig, J. M. y Heisey, D. M. (2001). The abuse of power: The pervasive fallacy of power calculations for data analysis.', 'The American Statistician', '10.1198/000313001300339897'],
  ['Holm, S. (1979). A simple sequentially rejective multiple test procedure.', 'Scandinavian Journal of Statistics', ''],
  ['Kerby, D. S. (2014). The simple difference formula: An approach to teaching nonparametric correlation.', 'Comprehensive Psychology', '10.2466/11.it.3.1'],
  ['Kerr, N. L. (1998). HARKing: Hypothesizing after the results are known.', 'Personality and Social Psychology Review', '10.1207/s15327957pspr0203_4'],
  ['Kim, H.-Y. (2013). Statistical notes for clinical researchers: Assessing normal distribution (2) using skewness and kurtosis.', 'Restorative Dentistry & Endodontics', '10.5395/rde.2013.38.1.52'],
  ['Kirk, R. E. (1996). Practical significance: A concept whose time has come.', 'Educational and Psychological Measurement', '10.1177/0013164496056005002'],
  ['Lakens, D. (2013). Calculating and reporting effect sizes to facilitate cumulative science: A practical primer for t-tests and ANOVAs.', 'Frontiers in Psychology', '10.3389/fpsyg.2013.00863'],
  ['Lakens, D. (2022). Sample size justification.', 'Collabra: Psychology', '10.1525/collabra.33267'],
  ['Lakens, D., Scheel, A. M. e Isager, P. M. (2018). Equivalence testing for psychological research: A tutorial.', 'Advances in Methods and Practices in Psychological Science', '10.1177/2515245918770963'],
  ['MacKinnon, D. P., Krull, J. L. y Lockwood, C. M. (2000). Equivalence of the mediation, confounding and suppression effect.', 'Prevention Science', '10.1023/a:1026595011371'],
  ['Nuijten, M. B., et al. (2016). The prevalence of statistical reporting errors in psychology (1985–2013).', 'Behavior Research Methods', '10.3758/s13428-015-0664-2'],
  ['Otzen, T. y Manterola, C. (2017). Técnicas de muestreo sobre una población a estudio.', 'International Journal of Morphology', '10.4067/s0717-95022017000100037'],
  ['Rochon, J., Gondan, M. y Kieser, M. (2012). To test or not to test: Preliminary assessment of normality when comparing two independent samples.', 'BMC Medical Research Methodology', '10.1186/1471-2288-12-81'],
  ['Royston, P. (1995). Remark AS R94: A remark on algorithm AS 181: The W-test for normality.', 'Applied Statistics', '10.2307/2986146'],
  ['Schönbrodt, F. D. y Perugini, M. (2013). At what sample size do correlations stabilize?', 'Journal of Research in Personality', '10.1016/j.jrp.2013.05.009'],
  ['Simmons, J. P., Nelson, L. D. y Simonsohn, U. (2011). False-positive psychology: Undisclosed flexibility in data collection and analysis allows presenting anything as significant.', 'Psychological Science', '10.1177/0956797611417632'],
  ['Steiger, J. H. (2004). Beyond the F test: Effect size confidence intervals and tests of close fit in the analysis of variance and contrast analysis.', 'Psychological Methods', '10.1037/1082-989x.9.2.164'],
  ['Wasserstein, R. L. y Lazar, N. A. (2016). The ASA statement on p-values: Context, process, and purpose.', 'The American Statistician', '10.1080/00031305.2016.1154108'],
  ['Wasserstein, R. L., Schirm, A. L. y Lazar, N. A. (2019). Moving to a world beyond “p &lt; 0.05”.', 'The American Statistician', '10.1080/00031305.2019.1583913']
];
