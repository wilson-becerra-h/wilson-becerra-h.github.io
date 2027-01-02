// Cuadros sinópticos: [texto, aclaración, hijos]
const SINOP={
general:['Análisis de datos','',[
 ['Capa 1. Describir e inferir','la base',[['Medida y muestreo','escalas, probabilidad'],['Descriptivos','frecuencias, media, dispersión'],['Distribuciones','normal, t, χ², muestrales'],['Inferencia básica','intervalos y contrastes'],['Una y dos variables','X², T, Pearson']]],
 ['Capa 2. Comparar y predecir','grupos, momentos y rectas',[['Potencia y efecto','errores I y II'],['No paramétricas','rangos y signos'],['Categóricas avanzadas','McNemar, OR, kappa'],['ANOVA','uno y dos factores, repetidas, mixto'],['Regresión lineal','simple y múltiple']]],
 ['Capa 3. Modelar','un modelo para cada respuesta',[['Lineales','ANCOVA, moderación'],['Mixtos','multinivel, crecimiento'],['Logística','binaria, nominal, ordinal'],['Recuentos','Poisson, loglineal'],['Tiempo','Kaplan-Meier, Cox']]]]],
capa1:['Capa 1','Describir e inferir',[
 ['Medir','',[['Cualitativa','nominal, ordinal'],['Cuantitativa','intervalo, razón']]],
 ['Describir','',[['Categórica','frecuencias, moda, barras'],['Cuantitativa','centro, dispersión, forma, posición']]],
 ['El puente','de la muestra a la población',[['Curva normal','Z y percentiles'],['Distribución muestral','error típico, límite central']]],
 ['Inferir','',[['Estimar','puntual e intervalos'],['Contrastar','H₀, estadístico, p, decisión']]],
 ['Aplicar','',[['Una variable','binomial, X², T'],['Dos categóricas','X² y V de Cramér'],['Categórica y cuantitativa','T de Student y Welch'],['Dos cuantitativas','T relacionadas, Pearson']]]]],
capa2:['Capa 2','Comparar y predecir',[
 ['Planificar','',[['Errores','tipo I y tipo II'],['Potencia','efecto, n y α']]],
 ['Categóricas','',[['Relacionadas','McNemar, Bowker'],['Riesgo','RR, OR, Mantel-Haenszel'],['Acuerdo','kappa'],['Ordinales','gamma, tau-b']]],
 ['Sin normalidad','',[['Una muestra','Wilcoxon, signos'],['Independientes','Mann-Whitney, Kruskal-Wallis'],['Relacionadas','Wilcoxon, Friedman, Cochran'],['Relación','Spearman']]],
 ['ANOVA','',[['Entre sujetos','uno y dos factores'],['Intrasujetos','uno y dos factores'],['Mixto','grupo × tiempo'],['Después','planeadas, post hoc, efectos simples']]],
 ['Regresión','',[['Simple','recta, R², pronóstico'],['Múltiple','supuestos, influyentes, bloques']]],
 ['Equivalencia','',[['TOST','IC del 90 %']]]]],
capa3:['Capa 3','Modelar',[
 ['Respuesta cuantitativa','enlace identidad',[['Casos independientes','ANCOVA, interacción'],['Casos dependientes','mixtos, multinivel, crecimiento']]],
 ['Respuesta categórica','enlace logit',[['Dos categorías','logística binaria, probit'],['Sin orden','nominal'],['Con orden','ordinal'],['Tablas múltiples','loglineal']]],
 ['Recuento','enlace logaritmo',[['Varianza igual a la media','Poisson'],['Varianza mayor','binomial negativa'],['Tiempos distintos','offset']]],
 ['Tiempo hasta un evento','con censura',[['Describir y comparar','Kaplan-Meier, log-rank'],['Explicar','Cox']]]]],
hipotesis:['Contraste de hipótesis','',[
 ['Antes de los datos','',[['Hipótesis','H₀ y H₁'],['Nivel α','.05'],['Muestra','potencia de .80']]],
 ['Con los datos','',[['Supuestos','comprobar'],['Estadístico','señal entre ruido'],['Valor p','rareza bajo H₀']]],
 ['Decisión','',[['p < α','rechazar H₀'],['p ≥ α','mantener H₀, sin «aceptar»']]],
 ['Después','',[['Tamaño del efecto','¿importa?'],['Intervalo','¿con qué precisión?'],['Límites','¿causa o relación?']]]]]};
// Guía: nodo = {q, o:[[texto, aclaración, nodo]]} ; hoja = {r, d, t, alt}
const H=(r,d,t,alt)=>({r,d,t,alt});
const GUIA={q:'¿Qué quieres hacer?',o:[
['Describir una variable','Sin generalizar todavía',{q:'¿De qué tipo es?',o:[['Categórica','Sexo, diagnóstico, nivel de estudios',H('Tabla de frecuencias y barras','Informa n y porcentaje. Si es ordinal, añade los acumulados y la mediana.','c1-t03')],['Cuantitativa simétrica','Media y mediana parecidas',H('Media y desviación típica','Acompáñalas con un histograma.','c1-t04')],['Cuantitativa asimétrica','Cola larga o atípicos',H('Mediana y amplitud intercuartil','Acompáñalas con un diagrama de caja.','c1-t04')]]}],
['Contrastar una sola variable','Frente a un valor o un reparto teórico',{q:'¿De qué tipo es?',o:[['Dicotómica','Sí o no',H('Prueba binomial','Compara tu proporción con un valor teórico.','c1-t09')],['Tres o más categorías','',H('X² de bondad de ajuste','Compara frecuencias observadas y esperadas.','c1-t09')],['Cuantitativa, normal o n grande','',H('T para una muestra','Compara la media con un valor.','c1-t09','Si falla la normalidad: Wilcoxon o signos.')],['Ordinal o muy asimétrica','',H('Wilcoxon o signos','Signos si no hay simetría.','c2-t02')],['Quiero saber si es normal','',H('Gráfico Q-Q y Shapiro-Wilk','Mira primero el gráfico.','c2-t02')]]}],
['Comparar grupos o momentos','¿Difieren? ¿Cambian?',{q:'¿Cómo es la variable que comparas?',o:[
 ['Cuantitativa','',{q:'¿Cuántos grupos o momentos hay?',o:[
  ['Dos','',{q:'¿Son las mismas personas?',o:[['No, son grupos distintos','',{q:'¿Cómo se distribuye?',o:[['Normal, o más de 30 por grupo','',H('T de Welch','Da la diferencia, su intervalo y d.','c1-t11','Con varianzas iguales equivale a la T de Student.')],['Muy asimétrica y pocos casos','',H('Mann-Whitney','Da medianas y r biserial por rangos.','c2-t06')],['Quiero demostrar que son iguales','',H('Equivalencia (TOST)','Fija antes la diferencia que no importa.','c2-t07')]]}],['Sí, o son parejas','',{q:'¿Cómo son las diferencias?',o:[['Casi normales','',H('T para muestras relacionadas','Trabaja con la diferencia de cada persona.','c1-t12')],['Asimétricas u ordinales','',H('Wilcoxon para dos medidas','Signos si solo sabes la dirección.','c2-t08')]]}]]}],
  ['Tres o más, con un solo factor','',{q:'¿Son las mismas personas?',o:[['No','',{q:'¿Se cumplen los supuestos?',o:[['Sí','Normalidad y varianzas iguales',H('ANOVA de un factor','Después, Tukey o comparaciones planeadas.','c2-t09')],['Varianzas distintas','',H('ANOVA de Welch con Games-Howell','','c2-t09')],['Asimetría fuerte u ordinal','',H('Kruskal-Wallis','Pares con corrección de Holm.','c2-t06')]]}],['Sí','',{q:'¿Se distribuye de forma casi normal?',o:[['Sí','',H('ANOVA de medidas repetidas','Revisa épsilon y usa Greenhouse-Geisser.','c2-t11','Con datos incompletos: modelo mixto.')],['No, u ordinal','',H('Friedman','Con W de Kendall como efecto.','c2-t11')],['Faltan datos en algunos momentos','',H('Modelo lineal mixto','Aprovecha a todas las personas.','c3-t04')]]}]]}],
  ['Hay dos factores','',{q:'¿Qué factores son con medidas repetidas?',o:[['Ninguno','',H('ANOVA de dos factores','Mira primero la interacción.','c2-t10')],['Uno: grupo × tiempo','',H('ANOVA mixto','La interacción es la hipótesis principal.','c2-t13')],['Los dos','',H('ANOVA de dos factores con medidas repetidas','Cada efecto tiene su error.','c2-t12')]]}],
  ['Quiero controlar otra variable cuantitativa','Por ejemplo, la puntuación inicial',H('ANCOVA','Comprueba antes que las pendientes son iguales.','c3-t02')]]}],
 ['Categórica','Sí o no, diagnóstico',{q:'¿Son las mismas personas?',o:[['No, grupos distintos','',{q:'¿Cuántos casos esperas por casilla?',o:[['5 o más','',H('X² de independencia','Con V de Cramér y residuos corregidos.','c1-t10','En tablas 2×2, añade la odds ratio.')],['Menos de 5','',H('Prueba exacta de Fisher','','c2-t04')]]}],['Sí, dos veces','',H('McNemar o Bowker','Solo cuentan quienes cambian.','c2-t03')],['Sí, tres o más veces','',H('Q de Cochran','','c2-t11')]]}],
 ['Tiempo hasta un evento','Con personas a las que no les ha ocurrido',H('Kaplan-Meier y log-rank','Informa medianas y curvas.','c3-t13')]]}],
['Relacionar dos variables','¿Van juntas?',{q:'¿De qué tipo son?',o:[['Dos cuantitativas en línea recta','',H('Correlación de Pearson','Empieza por el diagrama de dispersión.','c1-t13')],['Cuantitativas con curva monótona, u ordinales','',H('Correlación de Spearman','En tablas pequeñas, tau-b.','c2-t08')],['Dos categóricas','',H('X² con V de Cramér','','c1-t10')],['Exposición y enfermedad','Riesgo',H('Riesgo relativo u odds ratio','RR en cohortes; solo OR en casos y controles.','c2-t04')],['Dos jueces que clasifican','',H('Kappa de Cohen','Ponderado si las categorías tienen orden.','c2-t05')],['Quiero descontar una tercera','',H('Correlación parcial','Con estratos categóricos: Mantel-Haenszel.','c2-t08')]]}],
['Predecir o explicar con varias variables','Un modelo',{q:'¿Cómo es la respuesta?',o:[
 ['Cuantitativa','',{q:'¿Los casos son independientes?',o:[['Sí','',{q:'¿Qué te interesa?',o:[['El peso de cada predictor','',H('Regresión lineal múltiple','Revisa residuos, VIF y Cook.','c2-t15','Con un solo predictor: regresión simple.')],['Si el efecto de una depende de otra','',H('Regresión con interacción','Centra y estudia las pendientes simples.','c3-t03')]]}],['No: están en equipos, aulas o familias','',H('Modelo multinivel','Empieza por el modelo nulo y la CCI.','c3-t05')],['No: son medidas de las mismas personas','',H('Curva de crecimiento','Cada persona tiene su recta.','c3-t06')]]}],
 ['Dicotómica','',H('Regresión logística binaria','Interpreta odds ratios y probabilidades.','c3-t07')],
 ['Tres o más categorías sin orden','',H('Regresión logística nominal','','c3-t09')],
 ['Categorías ordenadas','',H('Regresión logística ordinal','Comprueba las odds proporcionales.','c3-t10')],
 ['Un recuento','Visitas, recaídas',H('Poisson o binomial negativa','Binomial negativa si la varianza supera a la media.','c3-t11')],
 ['Frecuencias de una tabla múltiple','Sin variable respuesta',H('Análisis loglineal','','c3-t12')],
 ['Tiempo hasta un evento','',H('Regresión de Cox','Comprueba el impacto proporcional.','c3-t14')]]}],
['Planificar un estudio','¿Cuánta gente necesito?',{q:'¿Qué vas a hacer?',o:[['Estimar con una precisión','',H('Tamaño de muestra para un intervalo','','c1-t07')],['Detectar un efecto','',H('Análisis de potencia','Fija α, potencia y tamaño del efecto.','c2-t01')]]}]]};
