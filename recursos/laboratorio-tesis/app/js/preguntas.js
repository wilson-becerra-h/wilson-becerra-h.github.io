/* Banco de preguntas. m: módulo; q: enunciado; o: opciones [texto, retroalimentación, 1 si es correcta] */
const PREGUNTAS = [];
const Q = (m, q, ...o) => PREGUNTAS.push({ m, q, o });

Q('objetivos', '¿Cuál de estos es un objetivo específico bien formulado?',
  ['Aplicar la escala de ansiedad a 72 estudiantes.', 'Es una tarea del procedimiento. Al terminarla no habrías respondido a ninguna pregunta.'],
  ['Comparar la ansiedad ante los exámenes entre estudiantes con y sin taller, en primer curso de Educación.', 'Tiene verbo comprobable, variable, comparación y población. Además anticipa el análisis: dos grupos y un resultado cuantitativo.', 1],
  ['Conocer la importancia de la ansiedad en la universidad.', '«Conocer» no se puede comprobar y faltan variable medible y población.'],
  ['Demostrar que el taller reduce la ansiedad.', 'Da por hecho el resultado. Un objetivo evalúa; no demuestra lo que ya se ha decidido.']);
Q('objetivos', 'Pasas una encuesta única sobre sueño y rendimiento. ¿Qué verbo encaja con ese diseño?',
  ['Determinar el efecto del sueño en el rendimiento.', '«Efecto» implica causa. Una encuesta transversal no la establece.'],
  ['Analizar la relación entre sueño y rendimiento.', 'Un diseño transversal permite hablar de relación o asociación.', 1],
  ['Evaluar la influencia del sueño en el rendimiento.', '«Influencia» también es lenguaje causal, aunque suene más suave.'],
  ['Comprobar cómo el sueño mejora el rendimiento.', 'Afirma causa y dirección antes de tener datos.']);
Q('objetivos', '¿Qué objetivo no necesita hipótesis?',
  ['Comparar la satisfacción entre dos centros.', 'Al comparar esperas algo: que difieran o en qué sentido.'],
  ['Estimar la prevalencia de insomnio en estudiantes de máster.', 'Es descriptivo. Se responde con un porcentaje y su intervalo, sin contrastar nada.', 1],
  ['Relacionar estrés y horas de sueño.', 'Una relación se puede plantear como hipótesis, con su dirección.'],
  ['Evaluar un programa de tutorías.', 'Evaluar un efecto exige una hipótesis sobre ese efecto.']);
Q('objetivos', 'Después de ver los datos descubres una relación que no esperabas entre edad y ansiedad. ¿Qué haces?',
  ['Añado una hipótesis sobre la edad en la introducción.', 'Eso es HARKing: presenta como confirmado algo que solo se ha encontrado.'],
  ['La omito porque no estaba prevista.', 'Ocultarla tampoco ayuda. Puede orientar otro estudio.'],
  ['La informo como análisis exploratorio que habrá que confirmar.', 'Correcto: es transparente y conserva la información sin darle más peso del que tiene.', 1],
  ['Repito la prueba con otra variable hasta entenderla.', 'Multiplica las pruebas y los falsos positivos.']);
Q('objetivos', 'La puntuación total de una escala de ansiedad de 20 ítems se considera habitualmente una variable…',
  ['Nominal', 'Las puntuaciones tienen orden y cantidad; no son etiquetas.'],
  ['De razón', 'Un 0 en la escala no significa ausencia absoluta de ansiedad, así que no se puede decir «el doble de ansiedad».'],
  ['De intervalo, por convenio y si la escala es fiable', 'Es la práctica habitual, y permite medias y pruebas paramétricas. Cada ítem suelto sigue siendo ordinal.', 1],
  ['Dicotómica', 'Solo lo sería si la partieras con un punto de corte, y perderías información.']);

Q('estructura', '¿Dónde va la frase «este resultado coincide con lo hallado por otros autores»?',
  ['Resultados', 'En resultados se presenta lo hallado sin interpretarlo ni compararlo.'],
  ['Discusión', 'Comparar con la bibliografía es una función de la discusión.', 1],
  ['Método', 'El método explica cómo se hizo, no qué salió.'],
  ['Conclusiones', 'Las conclusiones cierran cada objetivo; la comparación ya debería estar hecha.']);
Q('estructura', '¿Qué conviene tener antes de recoger el primer dato?',
  ['El marco teórico terminado y maquetado', 'Hace falta un marco sólido, pero seguirá creciendo hasta el final.'],
  ['Las tablas de resultados vacías', 'Si puedes dibujarlas, sabes qué variables necesitas y con qué análisis. Si no, falta plan.', 1],
  ['El resumen', 'Se escribe al final porque contiene resultados.'],
  ['Las conclusiones provisionales', 'Escribirlas antes invita a forzar los datos.']);
Q('estructura', '¿Qué dato falta en este apartado? «Se utilizó la escala X (20 ítems, de 1 a 5), con α = .91 en el estudio original».',
  ['La fiabilidad en tu propia muestra', 'La fiabilidad depende de las puntuaciones obtenidas en cada muestra, no solo del instrumento.', 1],
  ['El valor p del alfa', 'El alfa no se acompaña de un valor p; en todo caso, de un IC.'],
  ['La media de la muestra', 'Va en resultados.'],
  ['La biografía del autor de la escala', 'Basta con la cita.']);
Q('estructura', '¿Cuál es la mejor limitación?',
  ['La muestra fue pequeña.', 'No dice qué conclusión queda afectada ni cómo.'],
  ['Futuros estudios deberían ampliar la muestra.', 'Es una propuesta, no una limitación explicada.'],
  ['Al no asignar al azar, la motivación previa pudo exagerar la diferencia a favor del taller.', 'Nombra la debilidad, la conclusión afectada y la dirección del sesgo.', 1],
  ['No hubo limitaciones importantes.', 'Todo estudio las tiene, y el tribunal las buscará.']);
Q('estructura', 'Un marco teórico se organiza mejor…',
  ['Por autores, en orden cronológico', 'Produce una lista de resúmenes sin argumento.'],
  ['Por conceptos y relaciones, terminando cada apartado con lo que implica para tu estudio', 'Así cada apartado empuja hacia el vacío que tu tesis aborda.', 1],
  ['Por países', 'Solo tendría sentido si la comparación geográfica fuera tu tema.'],
  ['Por orden alfabético de términos', 'Eso es un glosario.']);

Q('diseno', 'Comparas dos aulas que ya existían: una recibe un método nuevo y la otra no. El diseño es…',
  ['Experimental', 'Falta la asignación aleatoria de las personas.'],
  ['Cuasiexperimental', 'Hay intervención y control, pero los grupos ya estaban formados.', 1],
  ['Transversal descriptivo', 'Sí hay intervención, así que no es solo observar.'],
  ['De casos y controles', 'Ahí se parte del resultado y se busca la exposición pasada.']);
Q('diseno', 'Un único grupo mejora entre pretest y postest, p < .001. ¿Qué puedes afirmar?',
  ['Que la intervención funcionó', 'El cambio pudo deberse al paso del tiempo, a repetir la prueba o a la regresión a la media.'],
  ['Que hubo un cambio, sin poder atribuirlo a la intervención', 'Sin grupo control no se separan las explicaciones alternativas.', 1],
  ['Que no hubo cambio, porque falta el control', 'El cambio sí se observó. Lo que falta es saber por qué.'],
  ['Que el efecto es grande', 'El valor p no informa de la magnitud.']);
Q('diseno', '¿Qué protege mejor frente a variables de confusión que no has medido?',
  ['ANCOVA', 'Solo ajusta por lo que mediste.'],
  ['Una muestra más grande', 'Da precisión, pero estima con más precisión el mismo sesgo.'],
  ['La asignación aleatoria', 'Reparte por azar todas las características, medidas o no.', 1],
  ['Una prueba no paramétrica', 'La confusión es un problema de diseño, no de distribución.']);
Q('diseno', 'Obtienes un alfa de Cronbach de −.12. ¿Qué revisas primero?',
  ['El tamaño de la muestra', 'Puede dar inestabilidad, pero no es la causa típica de un alfa negativo.'],
  ['Si has recodificado los ítems inversos', 'Es la causa más habitual: los ítems en sentido contrario anulan la covarianza.', 1],
  ['La normalidad de los ítems', 'No explica un signo negativo.'],
  ['El nivel de significación', 'El alfa de fiabilidad y el α de significación solo comparten la letra.']);
Q('diseno', '¿Qué validez se daña si el 40 % del grupo de intervención abandona y casi nadie del control?',
  ['Interna', 'Quienes quedan ya no son comparables: el abandono diferencial es una explicación alternativa.', 1],
  ['De constructo', 'El instrumento sigue midiendo lo mismo.'],
  ['Solo la externa', 'También puede sufrir, pero el daño principal está en la comparación entre grupos.'],
  ['Ninguna, si p < .05', 'Un valor p no repara un sesgo.']);

Q('muestra', '¿Cuál es un criterio de exclusión correcto si la inclusión es «mayores de 18 años matriculados en primero»?',
  ['Tener menos de 18 años', 'Es la negación de un criterio de inclusión: esa persona nunca llegó a entrar.'],
  ['No estar matriculado en primero', 'También es la negación de la inclusión.'],
  ['Estar recibiendo tratamiento por ansiedad', 'Se aplica a alguien que sí cumple la inclusión y evita una fuente de confusión.', 1],
  ['No haber sido invitado', 'Eso describe el muestreo, no un criterio.']);
Q('muestra', 'Cuelgas el cuestionario en redes y responden 900 personas. El muestreo es…',
  ['Aleatorio simple, porque responde cualquiera', 'No hay sorteo ni probabilidad conocida. «Al azar» no significa «sin control».'],
  ['Por conveniencia, aunque la muestra sea grande', 'El tamaño reduce el error aleatorio, no el sesgo de quién decide responder.', 1],
  ['Estratificado', 'Habría que sortear dentro de estratos definidos.'],
  ['Por conglomerados', 'Habría que sortear grupos completos.']);
Q('muestra', 'Usas n = 385 por la fórmula de la proporción, pero tu objetivo es comparar dos medias. ¿Qué falla?',
  ['Nada, 385 vale para todo', 'Esa cifra responde a otra pregunta: estimar un porcentaje con ±5 puntos.'],
  ['Hace falta un análisis de potencia con el efecto mínimo que te interesa', 'Comparar exige fijar α, potencia y tamaño del efecto.', 1],
  ['Hay que aplicar la corrección por población finita', 'No arregla que la fórmula sea para otro objetivo.'],
  ['Habría que usar p = 0.8 en vez de 0.5', 'Sigue siendo la fórmula de una proporción.']);
Q('muestra', 'Necesitas 64 personas por grupo y esperas perder al 20 %. ¿Cuántas reclutas por grupo?',
  ['77', 'Has sumado el 20 % de 64. Al perder el 20 % de 77 quedarían unas 61.'],
  ['80', '64 / (1 − 0.20) = 80, y el 80 % de 80 es 64.', 1],
  ['64', 'Acabarías con unas 51.'],
  ['128', 'Es el total de los dos grupos sin pérdidas.']);
Q('muestra', 'Tu muestra quedó cerrada en 24 por grupo. ¿Qué análisis justifica mejor lo que podías detectar?',
  ['La potencia observada con el efecto obtenido', 'Es circular: solo repite lo que ya dice el valor p.'],
  ['Un análisis de sensibilidad: el efecto mínimo detectable con potencia .80', 'Con 24 por grupo es d = 0.83, y ayuda a leer los resultados no significativos.', 1],
  ['Ninguno; ya no tiene sentido hablar de potencia', 'Sí lo tiene, siempre que no uses el efecto observado.'],
  ['Repetir la recogida hasta que p < .05', 'Parar cuando sale significativo dispara los falsos positivos.']);

Q('descriptiva', 'Ingresos mensuales con asimetría de 2.8. ¿Qué resumen eliges?',
  ['Media y desviación típica', 'Unos pocos ingresos altos arrastran a ambas.'],
  ['Mediana y rango intercuartílico', 'Resisten los valores extremos y describen a la persona central.', 1],
  ['Media y error típico', 'El error típico no describe a las personas.'],
  ['Moda y rango', 'La moda apenas informa en una variable continua y el rango depende de dos casos.']);
Q('descriptiva', 'Al pasar de 50 a 500 participantes, ¿qué cambia de forma sistemática?',
  ['La desviación típica disminuye', 'Estima la variabilidad entre personas, que no depende de n.'],
  ['El error típico disminuye', 'Es s/√n: con diez veces más casos, se divide entre 3.2 aproximadamente.', 1],
  ['La media aumenta', 'Se estima mejor, sin tendencia a subir.'],
  ['La asimetría desaparece', 'La forma de los datos no cambia. Cambia la de la distribución de la media.']);
Q('descriptiva', 'Q1 = 40 y Q3 = 60. ¿A partir de qué valor alto se marca un atípico en el diagrama de caja?',
  ['80', 'Has sumado un RIC completo. La regla usa 1.5.'],
  ['90', 'RIC = 20; 60 + 1.5 · 20 = 90.', 1],
  ['100', 'Has sumado dos RIC.'],
  ['120', 'Serían 3 RIC, criterio que algunos programas usan para «extremos».']);
Q('descriptiva', 'Encuentras un valor atípico real, no un error. ¿Qué haces?',
  ['Lo elimino para cumplir la normalidad', 'Eliminar datos válidos para mejorar un supuesto sesga el resultado.'],
  ['Lo sustituyo por la media', 'Inventa un dato y encoge la variabilidad.'],
  ['Lo mantengo y muestro si la conclusión cambia sin él', 'El análisis de sensibilidad informa sin ocultar.', 1],
  ['Lo escondo en una nota al pie', 'Si afecta al resultado, debe explicarse en el texto.']);
Q('descriptiva', 'En una figura con barras de error, lo imprescindible es…',
  ['Que las barras no se solapen', 'El solapamiento es un resultado, no un requisito. Además, dos IC 95 % pueden solaparse algo con p < .05.'],
  ['Decir si representan DT, EE o IC', 'Las tres tienen tamaños muy distintos y se interpretan de otra forma.', 1],
  ['Usar colores vivos', 'No aporta información.'],
  ['Poner el valor p encima', 'Es opcional y no sustituye a la explicación de las barras.']);

Q('supuestos', 'En un ANOVA de un factor, ¿qué debe ser aproximadamente normal?',
  ['La variable dependiente con todos los grupos juntos', 'Si las medias difieren, la mezcla puede no ser normal aunque cada grupo lo sea.'],
  ['Los residuos, o los datos dentro de cada grupo', 'El modelo supone normalidad del error, no de la mezcla.', 1],
  ['La variable independiente', 'Es una categoría: no tiene distribución normal.'],
  ['Las medias de los grupos', 'Son tres números; no se evalúa su normalidad.']);
Q('supuestos', 'Shapiro-Wilk da p = .30 con n = 9. ¿Qué concluyes?',
  ['Los datos son normales', 'No rechazar H₀ no la demuestra, y menos con 9 casos.'],
  ['Hay poca información: la prueba casi no tiene potencia con esa n', 'Decide con el gráfico, el tipo de variable y lo que se sabe de ella.', 1],
  ['Los datos no son normales', 'Tampoco hay evidencia de eso.'],
  ['Hay un 30 % de probabilidad de normalidad', 'El valor p no es la probabilidad de la hipótesis.']);
Q('supuestos', 'n = 400, Shapiro-Wilk p = .002, asimetría 0.3 y un Q-Q casi recto. ¿Qué haces?',
  ['Paso a una prueba no paramétrica', 'La desviación es trivial; con 400 casos la prueba detecta casi cualquier cosa.'],
  ['Sigo con la prueba prevista y lo explico', 'Con esa muestra y esa forma, la media se comporta como una normal.', 1],
  ['Elimino casos hasta que p > .05', 'Manipula los datos para satisfacer un criterio inadecuado.'],
  ['Abandono el análisis', 'No hay ningún problema práctico.']);
Q('supuestos', 'Varianzas distintas y grupos de 15 y 60. La mejor opción para comparar medias es…',
  ['t de Student', 'Es la situación en que más se equivoca.'],
  ['t de Welch', 'No supone varianzas iguales y ajusta los grados de libertad.', 1],
  ['Mann-Whitney', 'También le afectan las varianzas distintas y responde a otra pregunta.'],
  ['Eliminar 45 casos del grupo grande', 'Tira información sin necesidad.']);
Q('supuestos', 'Mides a 30 alumnos de cada una de 6 aulas y las tratas como 180 datos independientes. El problema es que…',
  ['Falta normalidad', 'No se deduce del enunciado y no es lo más grave.'],
  ['Los alumnos de un aula se parecen: el error típico sale demasiado pequeño', 'Se viola la independencia. Hace falta un modelo multinivel o analizar por aulas.', 1],
  ['La muestra es demasiado grande', 'El tamaño no es el problema.'],
  ['Se arregla con Kruskal-Wallis', 'Las pruebas de rangos también exigen independencia.']);

Q('inferencia', 'p = .03 significa que…',
  ['Hay un 3 % de probabilidad de que H₀ sea cierta', 'El valor p se calcula suponiendo que H₀ es cierta.'],
  ['Si H₀ y el modelo fueran ciertos, se verían datos tan extremos o más el 3 % de las veces', 'Es la definición.', 1],
  ['El efecto es del 3 %', 'No informa de la magnitud.'],
  ['Hay un 97 % de probabilidad de replicar el resultado', 'La probabilidad de replicar depende de la potencia, y suele ser bastante menor.']);
Q('inferencia', 'Diferencia = 4, IC 95 % [−1, 9]. ¿Qué lectura es correcta?',
  ['No hay efecto', 'El intervalo incluye 0, pero también 8 o 9.'],
  ['Los datos son compatibles desde una ligera desventaja hasta una ventaja de 9 puntos', 'Es un resultado no concluyente y el IC lo muestra mejor que el valor p.', 1],
  ['Hay un 95 % de probabilidad de que la diferencia sea 4', 'El 95 % se refiere al método que construye intervalos.'],
  ['El efecto es significativo porque 4 es mayor que 0', 'Al incluir el 0, la prueba bilateral da p > .05.']);
Q('inferencia', 'Con n = 20 000 obtienes d = 0.04 y p = .005. Lo sensato es…',
  ['Destacar el efecto porque es muy significativo', 'Significativo no quiere decir importante.'],
  ['Decir que hay una diferencia muy pequeña y valorar si importa', 'La muestra enorme detecta diferencias mínimas. El juicio depende del contexto.', 1],
  ['Decir que no hay diferencia', 'Los datos sí indican una, aunque diminuta.'],
  ['Reducir la muestra', 'La precisión nunca es el problema.']);
Q('inferencia', '¿Qué aumenta la potencia sin cambiar el tamaño de la muestra?',
  ['Usar un instrumento más fiable', 'Menos ruido de medida aumenta el efecto estandarizado.', 1],
  ['Bajar α a .01', 'Hace más difícil rechazar H₀: reduce la potencia.'],
  ['Dividir la variable continua por la mediana', 'Pierde información y potencia.'],
  ['Añadir más comparaciones', 'Al corregir, cada una tiene menos potencia.']);
Q('inferencia', 'Tres comparaciones con p = .010, .030 y .040. Con Holm, los valores ajustados son…',
  ['.030, .060 y .060', '.010 · 3 = .030; .030 · 2 = .060; .040 · 1 = .040, que sube a .060 porque no puede ser menor que el anterior.', 1],
  ['.030, .090 y .120', 'Eso es Bonferroni: multiplica todos por 3.'],
  ['.030, .060 y .040', 'Falta el último paso: los valores ajustados no pueden decrecer.'],
  ['.010, .030 y .040', 'Son los valores sin ajustar.']);

Q('dos-grupos', 'Las mismas 30 personas valoran dos aplicaciones de 0 a 100. ¿Qué prueba usas para comparar medias?',
  ['t de Welch', 'Es para personas distintas en cada grupo.'],
  ['t para muestras relacionadas', 'Cada persona aporta dos puntuaciones y se analiza su diferencia.', 1],
  ['ANOVA de un factor entre grupos', 'Trata las medidas como si fueran independientes.'],
  ['χ²', 'El resultado es cuantitativo.']);
Q('dos-grupos', 'Mann-Whitney compara, en general…',
  ['Las medias', 'Trabaja con rangos.'],
  ['Las medianas, siempre', 'Solo si las dos distribuciones tienen la misma forma y dispersión.'],
  ['Si las puntuaciones de un grupo tienden a superar a las del otro', 'Se expresa bien con la correlación biserial de rangos.', 1],
  ['Las varianzas', 'Para eso está Levene.']);
Q('dos-grupos', 'El grupo A mejora (p = .01) y el B no (p = .15). ¿Es mejor A?',
  ['Sí, uno es significativo y el otro no', 'Comparar valores p no es comparar efectos.'],
  ['Hay que contrastar la diferencia de cambio entre A y B', 'Con ANCOVA o con la interacción grupo × momento.', 1],
  ['No, porque B no cambió', '«No significativo» no equivale a «sin cambio».'],
  ['Sí, si las muestras son iguales', 'Tampoco basta: falta la comparación directa.']);
Q('dos-grupos', 'Tabla 2 × 2 con una frecuencia esperada de 3. ¿Qué usas?',
  ['χ² sin más', 'En una tabla 2 × 2, una casilla es el 25 %, por encima del 20 % recomendado.'],
  ['Prueba exacta de Fisher', 'Calcula la probabilidad exacta y no depende de la aproximación.', 1],
  ['t de Welch', 'Los datos son frecuencias, no medias.'],
  ['McNemar', 'Es para datos relacionados.']);
Q('dos-grupos', 'Una odds ratio de 3 en un resultado frecuente (60 %) significa que…',
  ['Es tres veces más probable', 'Eso sería un riesgo relativo de 3, imposible desde un 60 %: superaría el 100 %.'],
  ['Las ventajas (odds) son tres veces mayores', 'Del 60 % se pasa a cerca del 82 %, no al 180 %.', 1],
  ['Hay un 3 % más de casos', 'La odds ratio es un cociente, no una diferencia.'],
  ['El efecto no es significativo', 'Para eso hay que ver si el IC incluye el 1.']);

Q('anova', 'ANOVA con 3 grupos: F(2, 87) = 6.2, p = .003. ¿Qué sabes?',
  ['Que los tres grupos difieren entre sí', 'La prueba global no indica cuáles.'],
  ['Que al menos una media es distinta', 'Faltan las comparaciones por pares o los contrastes.', 1],
  ['Que el grupo 3 es el mejor', 'F no informa de la dirección.'],
  ['Que el efecto es grande', 'Con esos datos, η² es aproximadamente .12. Hay que calcularlo.']);
Q('anova', 'F cercana a 1 indica que…',
  ['Las medias son idénticas', 'Pueden variar algo por azar.'],
  ['La variación entre grupos es la que cabe esperar solo por azar', 'Numerador y denominador estiman la misma varianza de error.', 1],
  ['Hay un error de cálculo', 'Es lo esperable cuando H₀ es cierta.'],
  ['Las varianzas son iguales', 'Eso lo examina Levene.']);
Q('anova', 'Has usado el ANOVA de Welch porque las varianzas difieren. ¿Qué comparaciones lo acompañan?',
  ['Tukey HSD', 'Supone varianzas iguales.'],
  ['Games-Howell', 'Usa las varianzas de cada pareja y grados de libertad propios.', 1],
  ['Dunn', 'Acompaña a Kruskal-Wallis.'],
  ['Pruebas t sin ajustar', 'No controlan el error acumulado.']);
Q('anova', 'En un ANOVA 2 × 2 la interacción es clara. ¿Qué interpretas primero?',
  ['Los efectos principales', 'Un promedio puede ocultar que el efecto cambia de un nivel a otro.'],
  ['El efecto de un factor en cada nivel del otro', 'Son los efectos simples, que describen la interacción.', 1],
  ['Solo el R² del modelo', 'No explica el patrón.'],
  ['Nada: la interacción invalida el ANOVA', 'Es un resultado, y a menudo el más interesante.']);
Q('anova', 'Medidas repetidas con 4 momentos y ε de Greenhouse-Geisser = .62. ¿Qué haces?',
  ['Ignorarla, porque p < .05', 'Sin corregir hay demasiados falsos positivos.'],
  ['Multiplicar ambos grados de libertad por .62 y usar ese valor p', 'Es justo la corrección. La F no cambia.', 1],
  ['Multiplicar F por .62', 'Se corrigen los grados de libertad, no F.'],
  ['Pasar a un ANOVA entre grupos', 'Los datos siguen siendo de las mismas personas.']);

Q('correlacion', 'r = .02 entre estrés y rendimiento, y el gráfico dibuja una U invertida. Concluyes que…',
  ['No están relacionadas', 'Sí lo están; no lo están en línea recta.'],
  ['Hay relación curva que Pearson no recoge', 'Conviene un término cuadrático o describir la curva.', 1],
  ['Spearman lo resolverá', 'Spearman detecta relaciones monótonas. La U sube y baja.'],
  ['Hay un atípico', 'El patrón es de todos los datos, no de uno.']);
Q('correlacion', 'r = .50. ¿Qué porcentaje de varianza comparten las variables?',
  ['50 %', 'Hay que elevar al cuadrado.'],
  ['25 %', 'r² = .50² = .25.', 1],
  ['5 %', 'Revisa el cuadrado de 0.5.'],
  ['75 %', 'Es la parte no compartida.']);
Q('correlacion', 'r = .60 en universitarios de alto rendimiento es menor que en la población general. ¿Una causa probable?',
  ['Restricción de rango', 'Al estudiar solo una franja, la variación se recorta y r baja.', 1],
  ['Multicolinealidad', 'Atañe a varios predictores en una regresión.'],
  ['Error tipo I', 'No explica una reducción sistemática.'],
  ['Exceso de muestra', 'n afecta a la precisión, no baja r.']);
Q('correlacion', 'El IC 95 % de r es [.05, .62]. ¿Qué transmite?',
  ['Una relación fuerte y bien establecida', 'El límite inferior es casi nulo.'],
  ['Una relación positiva cuya fuerza se conoce muy mal', 'Puede ser desde trivial hasta fuerte. Hace falta más muestra.', 1],
  ['Que no es significativa', 'No incluye 0, así que p < .05.'],
  ['Que hay que usar Spearman', 'La anchura depende sobre todo de n.']);
Q('correlacion', 'Correlacionas «sexo» (dos categorías) con una puntuación cuantitativa. El coeficiente es…',
  ['Biserial puntual, equivalente a comparar dos medias', 'Da el mismo valor p que la t de Student.', 1],
  ['Tau de Kendall', 'Está pensada para dos variables ordenables.'],
  ['V de Cramér', 'Exige dos variables categóricas.'],
  ['No se puede calcular', 'Sí se puede con una dicotomía codificada como 0 y 1.']);

Q('elegir', 'Caso: 3 centros, satisfacción medida con un solo ítem de 1 a 5, 20 personas por centro.',
  ['ANOVA de un factor', 'Un único ítem es ordinal y con solo cinco valores la media dice poco.'],
  ['Kruskal-Wallis y Dunn con ajuste', 'Resultado ordinal y tres grupos independientes.', 1],
  ['Friedman', 'Es para las mismas personas en varias condiciones.'],
  ['Pearson', 'El centro es una categoría sin orden.']);
Q('elegir', 'Caso: ¿predicen la edad, las horas de estudio y la asistencia que el alumno apruebe o no?',
  ['Regresión lineal múltiple', 'El resultado es sí o no; la recta daría valores imposibles.'],
  ['Regresión logística', 'Resultado binario y varios predictores.', 1],
  ['ANOVA de tres factores', 'Los predictores son cuantitativos y el resultado, categórico.'],
  ['Tres pruebas χ²', 'Obligan a categorizar y no ajustan unas variables por otras.']);
Q('elegir', 'Caso: 50 pacientes, dolor de 0 a 10 al ingreso, a la semana y al mes, con distribución muy asimétrica.',
  ['Kruskal-Wallis', 'Las tres medidas son de las mismas personas.'],
  ['Friedman y Wilcoxon con ajuste', 'Tres medidas relacionadas y resultado ordinal o muy asimétrico.', 1],
  ['ANOVA de un factor', 'Ignora que las medidas están relacionadas.'],
  ['Q de Cochran', 'Es para respuestas de sí o no.']);
Q('elegir', 'Caso: 80 personas dicen si fuman antes y después de una campaña.',
  ['χ² de independencia', 'Las dos respuestas son de la misma persona.'],
  ['McNemar', 'Resultado dicotómico y dos medidas relacionadas.', 1],
  ['t relacionada', 'El resultado no es cuantitativo.'],
  ['Wilcoxon', 'Es para resultados ordinales o cuantitativos.']);
Q('elegir', 'Caso: dos grupos asignados al azar, con pretest y postest de la misma escala. La pregunta es si el tratamiento funciona.',
  ['Dos t relacionadas, una por grupo', 'No compara los grupos entre sí.'],
  ['ANCOVA del postest con el pretest como covariable', 'Compara los grupos y aprovecha el pretest para ganar potencia.', 1],
  ['Una correlación entre pretest y postest', 'Informa de estabilidad, no del efecto.'],
  ['Mann-Whitney en el pretest', 'Solo compararía el punto de partida.']);
Q('elegir', 'Caso: titulación (4 categorías) y tipo de vivienda (3 categorías), 300 estudiantes.',
  ['Spearman', 'Ninguna de las dos variables tiene orden.'],
  ['χ² de independencia con V de Cramér', 'Dos variables nominales. Los residuos corregidos señalan dónde está la asociación.', 1],
  ['ANOVA factorial', 'No hay un resultado cuantitativo.'],
  ['McNemar', 'Es para una respuesta dicotómica medida dos veces.']);

Q('reportar', '¿Qué redacción sigue APA 7?',
  ['p = 0.000', 'Falta quitar el cero inicial, y p nunca es exactamente 0.'],
  ['p < .001', 'Es la forma de informar valores muy pequeños.', 1],
  ['p < .05', 'Hay que dar el valor exacto cuando es .001 o mayor.'],
  ['P=0,00001', 'Símbolo en minúscula y cursiva, espacios alrededor del signo y un límite de .001.']);
Q('reportar', '¿Qué falta en «El grupo A puntuó más que el B, t(58) = 2.31, p = .024»?',
  ['Nada', 'Faltan los descriptivos y la magnitud del efecto.'],
  ['Medias, desviaciones típicas y tamaño del efecto con IC', 'Sin ellos nadie sabe cuánto más ni con qué precisión.', 1],
  ['La fórmula de t', 'No se incluyen fórmulas de pruebas conocidas.'],
  ['El valor crítico de la tabla', 'Con el valor p exacto no hace falta.']);
Q('reportar', 'p = .07. ¿Cómo lo cuentas?',
  ['Resultado marginalmente significativo', 'Cambia la regla después de ver el dato.'],
  ['No se detectaron diferencias; doy el IC y comento qué valores no descarta', 'Respeta el α fijado y muestra la incertidumbre.', 1],
  ['Queda demostrado que son iguales', 'No rechazar H₀ no prueba la igualdad.'],
  ['Cambio a una prueba unilateral', 'Hacerlo después de mirar es una trampa.']);
Q('reportar', 'Ya tienes las medias de los grupos en la Tabla 3. En el texto…',
  ['Repito todas las medias', 'APA pide no duplicar la información.'],
  ['Señalo el patrón principal y remito a la tabla', 'El texto interpreta y la tabla da el detalle.', 1],
  ['No menciono la tabla', 'Toda tabla debe citarse en el texto.'],
  ['Pego la salida del programa', 'Incluye datos innecesarios y no sigue el formato.']);
Q('reportar', 'Estudio sin asignación al azar. ¿Qué conclusión es defendible?',
  ['El programa mejora el rendimiento', 'Atribuye causa sin un diseño que la sostenga.'],
  ['Participar en el programa se asoció con mayor rendimiento', 'Describe lo observado sin afirmar causa.', 1],
  ['El programa garantiza mejores notas', 'Ningún estudio garantiza resultados individuales.'],
  ['No se puede concluir nada', 'Una asociación bien estimada sí informa.']);
