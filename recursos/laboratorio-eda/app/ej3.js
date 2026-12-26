// Módulos 9 a 12
const F={pre:[RF,PF]};
// 9 ─ Fechas y series
C('09-01',1,'Extraer el mes','Con <code>Fecha</code> ya convertida, guarda el número de mes (1 a 12) de cada fila.','R: <code>as.integer(format(fecha, "%m"))</code>. Python: <code>fecha.dt.month</code>.','Mes, día de la semana u hora son variables nuevas y gratuitas. Casi siempre esconden un patrón.','respuesta <- as.integer(format(aire$Fecha, "%m"))','respuesta = aire["Fecha"].dt.month',F);
C('09-02',2,'La estacionalidad del ozono','Calcula la media de <code>O3</code> de cada mes, de enero a diciembre.','Agrupa por el mes que sacaste en el ejercicio anterior. Ignora los huecos.','El ozono sube en verano porque se forma con la radiación solar. Una media anual sola ocultaría todo este ciclo.','mes <- as.integer(format(aire$Fecha, "%m"))\nrespuesta <- tapply(aire$O3, mes, mean, na.rm = TRUE)','respuesta = aire.groupby(aire["Fecha"].dt.month)["O3"].mean()',F);
C('09-03',2,'Laborables y fines de semana','Guarda la media de <code>NO2</code> en días laborables y en fines de semana, en ese orden.','R: <code>format(fecha, "%u")</code> da de 1 (lunes) a 7 (domingo). Python: <code>.dt.dayofweek</code> da de 0 (lunes) a 6 (domingo).','El NO2 baja el fin de semana porque hay menos tráfico. Fíjate en que cada lenguaje numera los días a su manera.','finde <- as.integer(format(aire$Fecha, "%u")) >= 6\nrespuesta <- c(mean(aire$NO2[!finde], na.rm = TRUE), mean(aire$NO2[finde], na.rm = TRUE))','finde = aire["Fecha"].dt.dayofweek >= 5\nrespuesta = [aire.loc[~finde, "NO2"].mean(), aire.loc[finde, "NO2"].mean()]',F);
C('09-04',1,'Una serie diaria','Calcula la media diaria de <code>O3</code> entre todas las estaciones y dibújala como línea. Guarda también la serie en <code>respuesta</code>, ordenada por fecha.','Agrupa por <code>Fecha</code> con <code>tapply</code> o <code>groupby</code>. Después dibuja con <code>type = "l"</code> o <code>.plot()</code>.','El gráfico de líneas une puntos vecinos en el tiempo. Solo tiene sentido si el eje horizontal está ordenado.','respuesta <- tapply(aire$O3, aire$Fecha, mean, na.rm = TRUE)\nplot(as.Date(names(respuesta)), respuesta, type = "l", xlab = "", ylab = "O3 medio (µg/m³)")','respuesta = aire.groupby("Fecha")["O3"].mean()\nrespuesta.plot()\nplt.ylabel("O3 medio (µg/m³)")\nplt.show()',{...F,plot:1,noms:0});
const SE=[RF+'\nserie <- tapply(aire$O3, aire$Fecha, mean, na.rm = TRUE)\nserie <- setNames(as.vector(serie), names(serie))',PF+'\nserie = aire.groupby("Fecha")["O3"].mean()'];
C('09-05',2,'Media móvil de 7 días','<code>serie</code> es el ozono medio diario. Calcula su media móvil <b>centrada</b> de 7 días. Los tres primeros y los tres últimos quedan vacíos.','R: <code>stats::filter(x, rep(1/7, 7), sides = 2)</code>. Python: <code>.rolling(7, center=True).mean()</code>.','Suavizar quita el ruido diario y deja ver la tendencia. Centrada, la curva no se retrasa respecto a los datos.','respuesta <- as.numeric(stats::filter(serie, rep(1/7, 7), sides = 2))','respuesta = serie.rolling(7, center=True).mean()',{pre:SE,noms:0});
C('09-06',2,'Cambio de un día a otro','Calcula la diferencia de <code>serie</code> con el día anterior y guarda la <b>mayor subida</b>.','R: <code>diff(x)</code>. Python: <code>.diff()</code>.','Las diferencias eliminan la tendencia y destacan los saltos bruscos, que suelen ser lo interesante.','respuesta <- max(diff(serie))','respuesta = serie.diff().max()',{pre:SE,noms:0});
C('09-07',3,'Autocorrelación de un día','Calcula la correlación entre <code>serie</code> y ella misma desplazada un día (Pearson entre cada día y el anterior).','R: correlaciona <code>x[-1]</code> con <code>x[-length(x)]</code>. Python: <code>.autocorr(1)</code>.','Es alta: hoy se parece a ayer. Por eso los datos diarios no son independientes, y muchas pruebas estadísticas exageran su certeza con ellos.','n <- length(serie)\nrespuesta <- cor(serie[-1], serie[-n])','respuesta = serie.autocorr(1)',{pre:SE});
C('09-08',2,'El peor día','Calcula la media diaria de <code>PM10</code> y guarda la <b>fecha</b> del día más alto, como texto <code>AAAA-MM-DD</code>.','R: <code>names(which.max(...))</code>. Python: <code>idxmax()</code> y luego <code>.strftime("%Y-%m-%d")</code>.','Con la fecha puedes investigar qué pasó. Si todas las estaciones suben a la vez, no es un sensor roto: es un episodio real, como la llegada de polvo.','dia <- tapply(aire$PM10, aire$Fecha, mean, na.rm = TRUE)\nrespuesta <- names(which.max(dia))','dia = aire.groupby("Fecha")["PM10"].mean()\nrespuesta = dia.idxmax().strftime("%Y-%m-%d")',F);
C('09-09',3,'La racha más larga sin datos','En la estación <b>Soria 1</b>, ¿cuántos días seguidos como máximo faltó <code>O3</code>? Las filas ya están en orden de fecha.',['Pasa la columna a verdaderos y falsos, y busca el tramo más largo de verdaderos.','R: <code>rle()</code>. Python: numera los bloques con <code>(f != f.shift()).cumsum()</code> y suma dentro de cada bloque.'],'Un tramo largo sin datos no se rellena con interpolación: apunta a una avería y hay que contarlo.',`
falta <- is.na(aire$O3[aire$Estacion == "Soria 1"])
r <- rle(falta)
respuesta <- max(r$lengths[r$values])`,`
falta = aire.loc[aire["Estacion"] == "Soria 1", "O3"].isna()
bloque = (falta != falta.shift()).cumsum()
respuesta = falta.groupby(bloque).sum().max()`);
W('09-10',2,'¿Cuánto suavizas?','Ajusta la ventana de la media móvil. Busca que se vea <b>la ola anual</b> sin ruido y sin aplanarla.',{w:'movil'},'Ventana corta: queda ruido. Ventana larga: borras lo que buscabas. La ventana adecuada depende de lo que quieras ver.');

// 10 ─ Transformar y distribuir
C('10-01',1,'Estandarizar','Transforma <code>nota</code> en puntuaciones z (media 0 y desviación 1) y guarda la columna.','Resta la media y divide entre la desviación. En R también vale <code>scale()</code>.','Estandarizar pone en la misma escala variables con unidades distintas. No cambia la forma de la distribución.','respuesta <- (alumnos$nota - mean(alumnos$nota)) / sd(alumnos$nota)','respuesta = (alumnos["nota"] - alumnos["nota"].mean()) / alumnos["nota"].std()');
C('10-02',1,'Escalar de 0 a 1','Reescala <code>horas</code> con la fórmula (x − mín) / (máx − mín) y guarda la columna.','Usa <code>min</code> y <code>max</code> de la columna.','Es fácil de interpretar pero frágil: un solo atípico comprime al resto en un rincón.','x <- alumnos$horas\nrespuesta <- (x - min(x)) / (max(x) - min(x))','x = alumnos["horas"]\nrespuesta = (x - x.min()) / (x.max() - x.min())');
C('10-03',2,'Medir la asimetría','Calcula la asimetría de <code>ingreso</code>: la media de z³, usando la desviación que divide entre n.',['z = (x − media) / s, donde s = raíz(media((x − media)²)).','No uses <code>sd()</code> ni <code>.skew()</code>: aplican correcciones y dan un número algo distinto.'],'Positiva: cola a la derecha. Cercana a 0: simétrica. Por encima de 1 se considera muy sesgada.','x <- alumnos$ingreso\nd <- x - mean(x)\nrespuesta <- mean(d^3) / mean(d^2)^1.5','x = alumnos["ingreso"]\nd = x - x.mean()\nrespuesta = (d**3).mean() / (d**2).mean() ** 1.5',{tol:1e-6});
C('10-04',2,'El efecto del logaritmo','Calcula la misma asimetría antes y después de aplicar el logaritmo natural a <code>ingreso</code>. Guarda las dos.','Escribe una función <code>asim(x)</code> y úsala dos veces.','El logaritmo encoge la cola larga y la distribución queda casi simétrica. Si hay ceros, se usa log(1 + x).',`
asim <- function(x) {
  d <- x - mean(x)
  mean(d^3) / mean(d^2)^1.5
}
respuesta <- c(asim(alumnos$ingreso), asim(log(alumnos$ingreso)))`,`
def asim(x):
    d = x - x.mean()
    return (d**3).mean() / (d**2).mean() ** 1.5

respuesta = [asim(alumnos["ingreso"]), asim(np.log(alumnos["ingreso"]))]`,{tol:1e-6});
C('10-05',2,'Convertir números en tramos','Agrupa <code>nota</code> en tres tramos: <b>bajo</b> [0, 5), <b>medio</b> [5, 7) y <b>alto</b> [7, 10]. Cuenta cuántos hay en cada uno.','La función es <code>cut</code> en los dos lenguajes. Usa <code>right = FALSE</code> y un último corte mayor que 10, por ejemplo 10.1.','Decide con cuidado a qué lado cae el límite: un 5 exacto, ¿aprueba o no? Por defecto los dos lenguajes lo pondrían en el tramo de abajo.','tramo <- cut(alumnos$nota, breaks = c(0, 5, 7, 10.1), right = FALSE,\n             labels = c("bajo", "medio", "alto"))\nrespuesta <- table(tramo)','tramo = pd.cut(alumnos["nota"], bins=[0, 5, 7, 10.1], right=False,\n               labels=["bajo", "medio", "alto"])\nrespuesta = tramo.value_counts()');
C('10-06',2,'Cuatro grupos iguales','Divide <code>ingreso</code> en cuartiles y calcula la <code>nota</code> media en cada uno, del cuartil más bajo al más alto.','R: <code>cut()</code> con <code>quantile()</code> como cortes e <code>include.lowest = TRUE</code>. Python: <code>pd.qcut(x, 4)</code>.','Agrupar por cuantiles permite ver una relación sin suponer que sea una línea recta. Aquí las diferencias son pequeñas y sin un patrón claro: el ingreso no ayuda a explicar la nota.','q <- cut(alumnos$ingreso, quantile(alumnos$ingreso), include.lowest = TRUE)\nrespuesta <- tapply(alumnos$nota, q, mean)','q = pd.qcut(alumnos["ingreso"], 4)\nrespuesta = alumnos.groupby(q, observed=True)["nota"].mean()',{noms:0});
C('10-07',2,'Distribución acumulada','¿Qué proporción de días y estaciones tiene <code>PM10</code> menor o igual que 45 µg/m³? No cuentes los huecos.','En R, <code>ecdf(x)(45)</code> o una media de comparaciones. En Python, quita antes los huecos: NaN &lt;= 45 da False y falsea la proporción.','En pandas, comparar un hueco devuelve False sin avisar. Es uno de los errores silenciosos más frecuentes. (45 µg/m³ es la guía diaria de la OMS de 2021.)','respuesta <- mean(aire$PM10 <= 45, na.rm = TRUE)','x = aire["PM10"].dropna()\nrespuesta = (x <= 45).mean()');
C('10-08',3,'Gráfico Q-Q','Compara <code>log(ingreso)</code> con una distribución normal mediante un gráfico Q-Q.','R: <code>qqnorm()</code> y <code>qqline()</code>. En Python usa <code>NormalDist().inv_cdf</code> del módulo <code>statistics</code> para los cuantiles teóricos.','Si los puntos siguen la recta, la normal es buena descripción. Los extremos que se despegan revelan colas más largas o más cortas.',`
x <- log(alumnos$ingreso)
qqnorm(x)
qqline(x)`,`
from statistics import NormalDist
x = np.sort(np.log(alumnos["ingreso"]))
p = (np.arange(1, len(x) + 1) - 0.5) / len(x)
teoricos = [NormalDist().inv_cdf(v) for v in p]
plt.scatter(teoricos, x, s=10)
plt.axline((0, x.mean()), slope=x.std())
plt.xlabel("Cuantiles teóricos")
plt.ylabel("log(ingreso)")
plt.show()`,{plot:1,need:['qqnorm|qqplot|plot\\(','scatter|plot']});
C('10-09',2,'Variables indicadoras','Convierte <code>metodo</code> en una columna de unos y ceros: 1 si es <code>"Taller"</code> y 0 si no. Guarda su correlación con <code>nota</code>.','Compara con <code>==</code> y pasa a número: <code>as.integer()</code> en R, <code>.astype(int)</code> en Python.','Así puedes meter una categoría de dos valores en una correlación. El signo indica qué grupo tiene la media más alta.','taller <- as.integer(alumnos$metodo == "Taller")\nrespuesta <- cor(taller, alumnos$nota)','taller = (alumnos["metodo"] == "Taller").astype(int)\nrespuesta = taller.corr(alumnos["nota"])');
W('10-10',2,'Endereza la distribución','El control cambia la potencia λ (0 equivale al logaritmo). Consigue una asimetría entre <b>−0,1 y 0,1</b>.',{w:'potencia'},'Es la familia de Box-Cox. λ = 1 deja los datos igual, 0,5 es la raíz cuadrada y 0 es el logaritmo.');

// 11 ─ EDA avanzado
C('11-01',2,'La paradoja de Simpson, parte 1','Guarda la correlación entre <code>horas</code> y <code>nota</code> con <b>todos</b> los estudiantes juntos.','Es una sola correlación de Pearson.','Sale negativa: parece que estudiar más empeora la nota. No te lo creas todavía y pasa al siguiente.','respuesta <- cor(alumnos$horas, alumnos$nota)','respuesta = alumnos["horas"].corr(alumnos["nota"])');
C('11-02',3,'La paradoja de Simpson, parte 2','Ahora calcula esa correlación <b>dentro</b> de cada <code>facultad</code>.','R: <code>sapply(split(alumnos, alumnos$facultad), function(d) ...)</code>. Python: recorre <code>groupby</code> con un bucle o un diccionario.','Dentro de cada facultad es positiva. Las facultades más exigentes piden más horas y ponen notas más bajas, y al mezclarlas el signo se invierte.','respuesta <- sapply(split(alumnos, alumnos$facultad), function(d) cor(d$horas, d$nota))','respuesta = pd.Series({f: d["horas"].corr(d["nota"]) for f, d in alumnos.groupby("facultad")})');
C('11-03',3,'Correlación parcial','Calcula la correlación entre <code>horas</code> y <code>nota</code> descontando la facultad: resta a cada variable la media de su facultad y correlaciona lo que queda.','R: <code>x - ave(x, grupo)</code>. Python: <code>x - x.groupby(grupo).transform("mean")</code>.','Centrar por grupo elimina las diferencias entre facultades y deja solo la relación interna, resumida en un número.',`
h <- alumnos$horas - ave(alumnos$horas, alumnos$facultad)
n <- alumnos$nota - ave(alumnos$nota, alumnos$facultad)
respuesta <- cor(h, n)`,`
g = alumnos.groupby("facultad")
h = alumnos["horas"] - g["horas"].transform("mean")
n = alumnos["nota"] - g["nota"].transform("mean")
respuesta = h.corr(n)`);
C('11-04',3,'Tamaño del efecto','Calcula la d de Cohen entre los métodos <b>Taller</b> y <b>Clase</b> para <code>nota</code>: diferencia de medias (Taller − Clase) dividida entre la raíz de la media de las dos varianzas.','d = (m₁ − m₂) / √((s₁² + s₂²) / 2). Usa <code>var()</code> en los dos lenguajes.','La diferencia en desviaciones permite comparar efectos entre variables. Como orientación: 0,2 pequeño, 0,5 mediano, 0,8 grande.',`
a <- alumnos$nota[alumnos$metodo == "Taller"]
b <- alumnos$nota[alumnos$metodo == "Clase"]
respuesta <- (mean(a) - mean(b)) / sqrt((var(a) + var(b)) / 2)`,`
a = alumnos.loc[alumnos["metodo"] == "Taller", "nota"]
b = alumnos.loc[alumnos["metodo"] == "Clase", "nota"]
respuesta = (a.mean() - b.mean()) / np.sqrt((a.var() + b.var()) / 2)`);
C('11-05',3,'Intervalo por bootstrap','Estima un intervalo del 95 % para la <b>mediana</b> de <code>ingreso</code>: 2000 remuestreos con reemplazo, y percentiles 2,5 y 97,5 de sus medianas.',['R: <code>replicate(2000, median(sample(x, replace = TRUE)))</code>.','Python: <code>rng.choice(x, size=(2000, len(x)))</code> y la mediana por filas.'],'El bootstrap imita repetir el estudio miles de veces. Como es aleatorio, aquí se acepta un pequeño margen de diferencia.',`
x <- alumnos$ingreso
med <- replicate(2000, median(sample(x, replace = TRUE)))
respuesta <- quantile(med, c(0.025, 0.975))`,`
rng = np.random.default_rng(1)
x = alumnos["ingreso"].to_numpy()
med = np.median(rng.choice(x, size=(2000, len(x))), axis=1)
respuesta = np.quantile(med, [0.025, 0.975])`,{tol:.05,noms:0});
C('11-06',3,'Prueba de permutación','¿Podría ser azar la diferencia de <code>nota</code> entre métodos? Baraja las etiquetas 2000 veces y guarda la proporción de diferencias (en valor absoluto) iguales o mayores que la real.',['Calcula la diferencia real de medias. En cada vuelta, baraja <code>metodo</code> y recalcula.','R: <code>sample(x)</code> baraja. Python: <code>rng.permutation(x)</code>.'],'Esa proporción es un valor p, obtenido sin fórmulas ni suponer normalidad. Si es pequeña, el azar por sí solo rara vez produce tanta diferencia.',`
taller <- alumnos$metodo == "Taller"
dif <- function(t) mean(alumnos$nota[t]) - mean(alumnos$nota[!t])
real <- dif(taller)
azar <- replicate(2000, dif(sample(taller)))
respuesta <- mean(abs(azar) >= abs(real))`,`
rng = np.random.default_rng(1)
nota = alumnos["nota"].to_numpy()
taller = (alumnos["metodo"] == "Taller").to_numpy()

def dif(t):
    return nota[t].mean() - nota[~t].mean()

real = dif(taller)
azar = np.array([dif(rng.permutation(taller)) for _ in range(2000)])
respuesta = (np.abs(azar) >= abs(real)).mean()`,{abs:.05});
const X4=['X <- alumnos[, c("horas", "sueno", "asistencia", "nota_previa", "nota")]','X = alumnos[["horas", "sueno", "asistencia", "nota_previa", "nota"]]'];
C('11-07',3,'Componentes principales','Haz un PCA de <code>X</code> con las variables <b>estandarizadas</b>. Guarda la proporción de varianza que explica cada componente, de mayor a menor.',['La varianza de cada componente es un valor propio de la matriz de correlaciones.','R: <code>prcomp(X, scale. = TRUE)</code> o <code>eigen(cor(X))$values</code>. Python: <code>np.linalg.eigvalsh(X.corr())</code>, que ordena de menor a mayor.'],'La primera componente resume las variables ligadas entre sí. Sin estandarizar mandaría la variable con números más grandes, solo por sus unidades.','p <- prcomp(X, scale. = TRUE)\nrespuesta <- p$sdev^2 / sum(p$sdev^2)','val = np.linalg.eigvalsh(X.corr())[::-1]\nrespuesta = val / val.sum()',{pre:X4});
C('11-08',3,'Atípicos en varias dimensiones','Calcula la distancia de Mahalanobis <b>al cuadrado</b> de cada estudiante al centro de <code>X</code> y guarda el <code>id</code> de los 3 más alejados, del más raro al menos.',['R: <code>mahalanobis(X, colMeans(X), cov(X))</code>.','Python: con D = X − media y S⁻¹ la inversa de la covarianza, suma por filas <code>(D @ Sinv) * D</code>.'],'Alguien puede ser normal en cada variable por separado y muy raro en la combinación. Los boxplots uno a uno no lo ven.',`
d2 <- mahalanobis(X, colMeans(X), cov(X))
respuesta <- alumnos$id[order(-d2)[1:3]]`,`
D = (X - X.mean()).to_numpy()
Sinv = np.linalg.inv(X.cov())
d2 = ((D @ Sinv) * D).sum(axis=1)
respuesta = alumnos["id"].to_numpy()[np.argsort(-d2)[:3]]`,{pre:X4});
C('11-09',3,'Asociación entre categorías','Calcula la V de Cramér entre <code>facultad</code> y <code>trabaja</code>: √(χ² / (n · (k − 1))), con k el menor número de filas o columnas.',['Esperados = total de fila × total de columna / n. χ² = suma de (observado − esperado)² / esperado.','R: <code>outer(rowSums(t), colSums(t)) / n</code>. Python: <code>np.outer(...)</code>.'],'Va de 0 (sin asociación) a 1 (total). Es lo más parecido a una correlación entre categorías.',`
t <- table(alumnos$facultad, alumnos$trabaja)
n <- sum(t)
esp <- outer(rowSums(t), colSums(t)) / n
chi <- sum((t - esp)^2 / esp)
respuesta <- sqrt(chi / (n * (min(dim(t)) - 1)))`,`
t = pd.crosstab(alumnos["facultad"], alumnos["trabaja"]).to_numpy()
n = t.sum()
esp = np.outer(t.sum(axis=1), t.sum(axis=0)) / n
chi = ((t - esp) ** 2 / esp).sum()
respuesta = np.sqrt(chi / (n * (min(t.shape) - 1)))`);
W('11-10',2,'Separa los grupos','Aquí están las horas y la nota de todos. Estima primero la tendencia y luego pulsa <b>Separar por facultad</b> para verla por dentro.',{w:'simpson'},'Mismos puntos, conclusión contraria. Ante una relación sorprendente, pregúntate siempre qué grupo falta por separar.');

// 12 ─ Proyecto final
W('12-01',2,'Ordena el plan','Coloca los pasos de un EDA en el orden que proponen tus guías.',{w:'orden',pasos:['Describir la tabla','Ajustar los tipos de variable','Tratar los datos ausentes','Tratar los valores atípicos','Analizar la correlación','Escribir las conclusiones']},'El orden no es capricho: no puedes buscar atípicos en un precio que todavía es texto. En la práctica irás y volverás entre pasos.');
C('12-02',2,'Ficha de la tabla','Empieza el proyecto con <code>ventas</code> en bruto. Guarda tres números: filas, columnas y total de celdas ausentes. Cuidado: en R una celda de texto vacía se lee como <code>""</code>, pero aquí ya se ha cargado como ausente.','Combina lo de los módulos 1 y 4.','Tres números que deberían abrir cualquier informe de datos.','respuesta <- c(nrow(ventas), ncol(ventas), sum(is.na(ventas)))','respuesta = [len(ventas), ventas.shape[1], ventas.isna().sum().sum()]');
C('12-03',3,'Una función que limpia todo','Escribe la función <code>limpiar</code>, que reciba <code>ventas</code> y: quite duplicados; deje <code>ciudad</code> en minúsculas y sin espacios; pase <code>precio</code> a número; cambie el −1 de <code>cantidad</code> por ausente. Guarda la tabla limpia.','Son cuatro ejercicios del módulo 3 en una función. Hazlo línea a línea y mira el resultado.','Una función de limpieza se puede repetir cuando llegue el archivo del mes que viene, y deja escrita cada decisión.',`
limpiar <- function(d) {
  d <- unique(d)
  d$ciudad <- tolower(trimws(d$ciudad))
  d$precio <- gsub(".", "", d$precio, fixed = TRUE)
  d$precio <- as.numeric(gsub(",", ".", d$precio, fixed = TRUE))
  d$cantidad[d$cantidad == -1] <- NA
  d
}
respuesta <- limpiar(ventas)`,`
def limpiar(d):
    d = d.drop_duplicates().copy()
    d["ciudad"] = d["ciudad"].str.strip().str.lower()
    d["precio"] = (d["precio"].str.replace(".", "", regex=False)
                              .str.replace(",", ".", regex=False).astype(float))
    d["cantidad"] = d["cantidad"].replace(-1, np.nan)
    return d

respuesta = limpiar(ventas)`,{ri:'limpiar <- function(d) {\n  # 1. duplicados\n  # 2. ciudad\n  # 3. precio\n  # 4. cantidad\n  d\n}\nrespuesta <- limpiar(ventas)',pi:'def limpiar(d):\n    d = d.copy()\n    # 1. duplicados\n    # 2. ciudad\n    # 3. precio\n    # 4. cantidad\n    return d\n\nrespuesta = limpiar(ventas)'});
C('12-04',3,'Comprueba tu limpieza','<code>ventas</code> ya está limpia. Guarda cuatro verdaderos o falsos, en este orden: no hay duplicados; hay exactamente 4 ciudades; todos los precios son positivos; ninguna cantidad es negativa.','R: <code>anyDuplicated(x) == 0</code>, <code>all(...)</code>. Python: <code>.duplicated().any()</code>, <code>.all()</code>.','Estas comprobaciones automáticas se llaman aserciones. Avisan el día que los datos cambian y rompen tus supuestos.','respuesta <- c(anyDuplicated(ventas) == 0,\n               length(unique(ventas$ciudad)) == 4,\n               all(ventas$precio > 0),\n               all(ventas$cantidad >= 0, na.rm = TRUE))','respuesta = [not ventas.duplicated().any(),\n             ventas["ciudad"].nunique() == 4,\n             (ventas["precio"] > 0).all(),\n             not (ventas["cantidad"] < 0).any()]',{pre:'V'});
C('12-05',2,'¿Dónde se gana el dinero?','Calcula el porcentaje del ingreso total que aporta cada <code>categoria</code> (un decimal). Excluye los pedidos de más de 100 unidades.','Filtra, crea <code>importe</code>, suma por grupo y divide entre el total.','El pedido de 500 unidades cambiaba esta tabla por sí solo. Dejar escrita la exclusión forma parte del resultado.',`
d <- ventas[ventas$cantidad <= 100, ]
imp <- tapply(d$precio * d$cantidad, d$categoria, sum)
respuesta <- round(100 * imp / sum(imp), 1)`,`
d = ventas[ventas["cantidad"] <= 100].copy()
d["importe"] = d["precio"] * d["cantidad"]
imp = d.groupby("categoria")["importe"].sum()
respuesta = (100 * imp / imp.sum()).round(1)`,{pre:'V'});
C('12-06',3,'¿Cuántos pedidos hacen el 80 %?','Análisis de Pareto. Sin los pedidos de más de 100 unidades, ordena los importes de mayor a menor. ¿Qué <b>porcentaje</b> de los pedidos basta para llegar al 80 % del ingreso? Redondea a un decimal.',['La suma acumulada es <code>cumsum</code> en los dos lenguajes.','Cuenta cuántos acumulados están por debajo del 80 % y suma 1: ese es el pedido que cruza la línea.'],'Suele bastar con una parte pequeña. Saber cuál es orienta dónde poner la atención.',`
imp <- sort(with(ventas[ventas$cantidad <= 100, ], precio * cantidad), decreasing = TRUE)
acum <- cumsum(imp) / sum(imp)
k <- sum(acum < 0.8) + 1
respuesta <- round(100 * k / length(imp), 1)`,`
d = ventas[ventas["cantidad"] <= 100]
imp = (d["precio"] * d["cantidad"]).sort_values(ascending=False)
acum = imp.cumsum() / imp.sum()
k = (acum < 0.8).sum() + 1
respuesta = round(100 * k / len(imp), 1)`,{pre:'V'});
C('12-07',3,'Un perfil automático','Escribe una función que reciba <code>alumnos</code> y devuelva una tabla con una fila por columna <b>numérica</b> y estas columnas: <code>variable</code>, <code>media</code>, <code>mediana</code>, <code>desv</code>, <code>atipicos</code> (los que quedan fuera de 1,5·IQR).',['Selecciona las numéricas: <code>sapply(d, is.numeric)</code> en R, <code>select_dtypes("number")</code> en Python.','Construye una fila por variable y júntalas: <code>do.call(rbind, lapply(...))</code> en R, una lista de diccionarios en Python.'],'Has escrito una versión mínima de ydata-profiling. Lo automático da el mapa; la interpretación sigue siendo tuya.',`
perfil <- function(d) {
  num <- names(d)[sapply(d, is.numeric)]
  do.call(rbind, lapply(num, function(v) {
    x <- d[[v]]
    q <- quantile(x, c(0.25, 0.75), na.rm = TRUE)
    m <- 1.5 * (q[2] - q[1])
    data.frame(variable = v, media = mean(x, na.rm = TRUE), mediana = median(x, na.rm = TRUE),
               desv = sd(x, na.rm = TRUE),
               atipicos = sum(x < q[1] - m | x > q[2] + m, na.rm = TRUE))
  }))
}
respuesta <- perfil(alumnos)`,`
def perfil(d):
    filas = []
    for v in d.select_dtypes("number").columns:
        x = d[v]
        q1, q3 = x.quantile([0.25, 0.75])
        m = 1.5 * (q3 - q1)
        filas.append({"variable": v, "media": x.mean(), "mediana": x.median(),
                      "desv": x.std(), "atipicos": ((x < q1 - m) | (x > q3 + m)).sum()})
    return pd.DataFrame(filas)

respuesta = perfil(alumnos)`);
C('12-08',3,'El gráfico que lo cuenta','Dibuja <code>horas</code> frente a <code>nota</code> con un <b>color por facultad</b> y leyenda. Es el gráfico que resuelve la paradoja del módulo 11.','R: <code>col = as.factor(grupo)</code> y <code>legend()</code>. Python: un <code>scatter</code> por grupo con <code>label=</code> y <code>plt.legend()</code>.','Un buen gráfico final contiene el hallazgo: quien lo mira ve los tres grupos y la tendencia dentro de cada uno.',`
f <- as.factor(alumnos$facultad)
plot(alumnos$horas, alumnos$nota, col = c("#0b1f4b", "#e0115f", "#d99000")[f], pch = 16,
     xlab = "Horas de estudio por semana", ylab = "Nota")
legend("topright", legend = levels(f), col = c("#0b1f4b", "#e0115f", "#d99000"), pch = 16)`,`
for f, d in alumnos.groupby("facultad"):
    plt.scatter(d["horas"], d["nota"], label=f, s=16)
plt.xlabel("Horas de estudio por semana")
plt.ylabel("Nota")
plt.legend()
plt.show()`,{plot:1,need:['legend\\(','legend\\(']});
Z('12-09',2,'Escribe la conclusión','¿Cuál de estas frases describe mejor lo que has visto en <code>alumnos</code>?',['Estudiar más horas baja la nota','Dentro de cada facultad, quienes estudian más horas tienden a sacar mejor nota; al mezclarlas, la relación se invierte','Las horas de estudio causan mejores notas en todas las facultades','No hay ninguna relación entre horas y nota'],1,'Dice el qué, el dónde y el matiz. No afirma causa, porque son datos observados y no un experimento.');
C('12-10',3,'Reto final','Sin plantilla ni pistas de función. En <code>aire</code>: quita Madrid, calcula la media de <code>NO2</code> por <code>Estacion</code> <b>solo de noviembre a febrero</b>, y guarda las 3 estaciones más altas con su media, de mayor a menor.','Fecha, filtro, agrupación, orden y selección: todo lo has hecho ya por separado.','Si lo has resuelto sin mirar, ya puedes hacer un EDA por tu cuenta. El siguiente paso es repetirlo con una tabla que te interese.',`
aire$Fecha <- as.Date(aire$Fecha, format = "%d/%m/%Y")
mes <- as.integer(format(aire$Fecha, "%m"))
d <- aire[aire$Provincia != "Madrid" & mes %in% c(11, 12, 1, 2), ]
m <- tapply(d$NO2, d$Estacion, mean, na.rm = TRUE)
respuesta <- head(sort(m, decreasing = TRUE), 3)`,`
fecha = pd.to_datetime(aire["Fecha"], format="%d/%m/%Y")
d = aire[(aire["Provincia"] != "Madrid") & fecha.dt.month.isin([11, 12, 1, 2])]
respuesta = d.groupby("Estacion")["NO2"].mean().sort_values(ascending=False).head(3)`,{orden:1});

// Tabla ventas ya limpia, para los ejercicios que no tratan de limpieza
const PV=[`ventas <- unique(ventas)
ventas$ciudad <- tolower(trimws(ventas$ciudad))
ventas$precio <- as.numeric(gsub(",", ".", gsub(".", "", ventas$precio, fixed = TRUE), fixed = TRUE))
ventas <- ventas[ventas$cantidad > 0, ]
paises <- data.frame(ciudad = c("bogotá", "lima", "quito", "madrid"),
                     pais = c("Colombia", "Perú", "Ecuador", "España"))`,`ventas = ventas.drop_duplicates()
ventas["ciudad"] = ventas["ciudad"].str.strip().str.lower()
ventas["precio"] = ventas["precio"].str.replace(".", "", regex=False).str.replace(",", ".", regex=False).astype(float)
ventas = ventas[ventas["cantidad"] > 0].reset_index(drop=True)
paises = pd.DataFrame({"ciudad": ["bogotá", "lima", "quito", "madrid"],
                       "pais": ["Colombia", "Perú", "Ecuador", "España"]})`];
EJ.forEach(e=>{if(e.pre==='V')e.pre=PV});
