// Módulos 5 a 8
// 5 ─ Valores atípicos
C('05-01',1,'Los límites de Tukey','Para <code>O3</code>, guarda el límite inferior (Q1 − 1,5·IQR) y el superior (Q3 + 1,5·IQR).','Calcula Q1 y Q3 con <code>quantile</code>, réstalos para el IQR y aplica las dos fórmulas.','Un valor fuera de estos límites merece una mirada. No es automáticamente un error.',`
q <- quantile(aire$O3, c(0.25, 0.75), na.rm = TRUE)
iqr <- q[2] - q[1]
respuesta <- c(q[1] - 1.5 * iqr, q[2] + 1.5 * iqr)`,`
q1, q3 = aire["O3"].quantile([0.25, 0.75])
iqr = q3 - q1
respuesta = [q1 - 1.5 * iqr, q3 + 1.5 * iqr]`,{noms:0,ri:'q <- quantile(aire$O3, c(0.25, 0.75), na.rm = TRUE)\niqr <- q[2] - q[1]\nrespuesta <- c(q[1] - ___ * iqr, q[2] ___ 1.5 * iqr)',pi:'q1, q3 = aire["O3"].quantile([0.25, 0.75])\niqr = q3 - q1\nrespuesta = [q1 - ___ * iqr, q3 ___ 1.5 * iqr]'});
C('05-02',2,'Contar atípicos de PM10','¿Cuántos valores de <code>PM10</code> superan el límite superior de Tukey?','Calcula el límite y suma la comparación. En R recuerda <code>na.rm = TRUE</code>.','PM10 tiene cola larga a la derecha, así que la regla marca bastantes valores que son reales. Con datos asimétricos, la regla de Tukey se pasa de estricta.',`
q <- quantile(aire$PM10, c(0.25, 0.75), na.rm = TRUE)
lim <- q[2] + 1.5 * (q[2] - q[1])
respuesta <- sum(aire$PM10 > lim, na.rm = TRUE)`,`
q1, q3 = aire["PM10"].quantile([0.25, 0.75])
lim = q3 + 1.5 * (q3 - q1)
respuesta = (aire["PM10"] > lim).sum()`);
C('05-03',2,'Puntuaciones z','¿Cuántos valores de <code>ingreso</code> (tabla <code>alumnos</code>) están a más de 3 desviaciones estándar de la media?','z = (x − media) / desviación. Cuenta los |z| &gt; 3 con <code>abs()</code>.','La regla z tiene un defecto: los propios atípicos inflan la desviación y se esconden entre sí.',`
z <- (alumnos$ingreso - mean(alumnos$ingreso)) / sd(alumnos$ingreso)
respuesta <- sum(abs(z) > 3)`,`
x = alumnos["ingreso"]
z = (x - x.mean()) / x.std()
respuesta = (z.abs() > 3).sum()`);
C('05-04',3,'La z robusta (MAD)','Repite la detección con la z robusta: 0,6745·(x − mediana) / MAD, donde MAD es la mediana de |x − mediana|. ¿Cuántos <code>ingreso</code> cumplen |z| &gt; 3,5?',['Calcula la MAD a mano: así sabes qué hace.','La función <code>mad()</code> de R ya multiplica por 1,4826. Si la usas, no apliques además el 0,6745.'],'La mediana y la MAD no se dejan arrastrar, así que descubren atípicos que la z clásica no ve.',`
x <- alumnos$ingreso
m <- median(x)
MAD <- median(abs(x - m))
respuesta <- sum(abs(0.6745 * (x - m) / MAD) > 3.5)`,`
x = alumnos["ingreso"]
m = x.median()
MAD = (x - m).abs().median()
respuesta = ((0.6745 * (x - m) / MAD).abs() > 3.5).sum()`);
C('05-05',1,'Un pedido sospechoso','Encuentra el <code>id</code> del pedido de <code>ventas</code> con la <code>cantidad</code> más alta.','R: <code>which.max()</code> da la posición. Python: <code>idxmax()</code> da el índice.','Un pedido de 500 unidades cuando lo normal son 1 a 5 puede ser un error de tecleo o una venta a una empresa. Se comprueba y luego se decide.','respuesta <- ventas$id[which.max(ventas$cantidad)]','respuesta = ventas.loc[ventas["cantidad"].idxmax(), "id"]');
C('05-06',2,'Con y sin el atípico','Trabaja con las <code>cantidad</code> mayores que 0. Guarda la media con todos esos pedidos y la media sin los de más de 100 unidades.','Filtra primero los positivos y guárdalos en una variable. Filtra después otra vez.','Es la recomendación de tus dos guías: repetir el análisis con y sin atípicos. Si cambia mucho, la decisión hay que justificarla.',`
x <- ventas$cantidad[ventas$cantidad > 0]
respuesta <- c(mean(x), mean(x[x <= 100]))`,`
x = ventas.loc[ventas["cantidad"] > 0, "cantidad"]
respuesta = [x.mean(), x[x <= 100].mean()]`);
C('05-07',2,'Una categoría intrusa','Una provincia de <code>aire</code> tiene muy pocas filas. Encuéntrala con código: guarda el nombre de las provincias con <b>menos de 50</b> filas.','Cuenta con <code>table()</code> o <code>value_counts()</code> y filtra por el conteo.','Es el caso de Madrid de tus guías. En las categorías, el atípico no es un valor extremo sino uno raro o imposible.','n <- table(aire$Provincia)\nrespuesta <- names(n)[n < 50]','n = aire["Provincia"].value_counts()\nrespuesta = n[n < 50].index');
C('05-08',2,'Eliminar la categoría de verdad','<code>Provincia</code> ya es categórica. Quita las filas de Madrid <b>y también</b> la categoría vacía que queda. Guarda la lista de categorías.','R: <code>droplevels()</code>. Python: <code>.cat.remove_unused_categories()</code>.','Al filtrar, la categoría sigue registrada aunque no tenga filas, y aparece en tablas y gráficos con un cero.',`
sin_m <- aire[aire$Provincia != "Madrid", ]
sin_m$Provincia <- droplevels(sin_m$Provincia)
respuesta <- levels(sin_m$Provincia)`,`
sin_m = aire[aire["Provincia"] != "Madrid"].copy()
sin_m["Provincia"] = sin_m["Provincia"].cat.remove_unused_categories()
respuesta = sin_m["Provincia"].cat.categories`,{pre:['aire$Provincia <- as.factor(aire$Provincia)','aire["Provincia"] = aire["Provincia"].astype("category")']});
C('05-09',3,'Recortar extremos (winsorizar)','En <code>ingreso</code>, sustituye lo que esté por debajo del percentil 5 por ese percentil, y lo que esté por encima del 95 por el 95. Guarda la columna resultante.','R: combina <code>pmin()</code> y <code>pmax()</code>. Python: <code>.clip(lower=, upper=)</code>.','Winsorizar conserva todas las filas y limita la influencia de los extremos. Es un término medio entre borrar y no hacer nada.',`
x <- alumnos$ingreso
lim <- quantile(x, c(0.05, 0.95))
respuesta <- pmin(pmax(x, lim[1]), lim[2])`,`
x = alumnos["ingreso"]
respuesta = x.clip(lower=x.quantile(0.05), upper=x.quantile(0.95))`);
W('05-10',2,'¿Dónde pones el límite?','El control cambia el multiplicador del IQR. Encuentra un valor que marque <b>solo los tres puntos aislados</b> de la derecha.',{w:'cerca'},'El 1,5 es una convención y no una ley. Con colas largas suele usarse 3 para señalar solo los casos extremos.');

// 6 ─ Gráficos de una variable
const G={plot:1};
C('06-01',1,'Tu primer histograma','Dibuja el histograma de <code>nota</code>.','R: <code>hist(x)</code>. Python: <code>plt.hist(x)</code>.','El histograma reparte los valores en intervalos y cuenta cuántos caen en cada uno. Mira el centro, la anchura, los picos y las colas.','hist(alumnos$nota)','plt.hist(alumnos["nota"])\nplt.show()',{...G,need:['hist\\(','hist\\('],ri:'___(alumnos$nota)',pi:'plt.___(alumnos["nota"])\nplt.show()'});
C('06-02',1,'Con título y ejes','Dibuja el histograma de <code>PM10</code> con unos 40 intervalos, título y nombre en el eje horizontal con su unidad (µg/m³).','R: <code>breaks</code>, <code>main</code>, <code>xlab</code>. Python: <code>bins</code>, <code>plt.title()</code>, <code>plt.xlabel()</code>.','PM10 está muy sesgada a la derecha: muchos días tranquilos y unos pocos con mucho polvo.','hist(aire$PM10, breaks = 40, main = "Partículas PM10 en 2023",\n     xlab = "PM10 (µg/m³)", ylab = "Frecuencia")','plt.hist(aire["PM10"].dropna(), bins=40)\nplt.title("Partículas PM10 en 2023")\nplt.xlabel("PM10 (µg/m³)")\nplt.ylabel("Frecuencia")\nplt.show()',{...G,need:['main\\s*=[\\s\\S]*xlab\\s*=|xlab\\s*=[\\s\\S]*main\\s*=','title[\\s\\S]*xlabel|xlabel[\\s\\S]*title']});
C('06-03',1,'Diagrama de caja','Dibuja un boxplot horizontal de <code>O3</code>.','R: <code>boxplot(x, horizontal = TRUE)</code>. Python: quita los huecos y usa <code>plt.boxplot(x, orientation="horizontal")</code>.','La caja es la mitad central de los datos y la línea interior es la mediana. Los bigotes llegan al último dato dentro de 1,5·IQR, no al límite teórico.','boxplot(aire$O3, horizontal = TRUE, xlab = "O3 (µg/m³)")','plt.boxplot(aire["O3"].dropna(), orientation="horizontal")\nplt.xlabel("O3 (µg/m³)")\nplt.show()',{...G,need:['boxplot\\(','boxplot\\(|kind\\s*=\\s*.box']});
C('06-04',2,'Los cinco números de la caja','Guarda los cinco valores que dibuja el boxplot de <code>nota</code>: bigote inferior, Q1, mediana, Q3 y bigote superior.',['El bigote llega al dato más extremo que sigue <b>dentro</b> del límite, no al límite.','Calcula los cuartiles con <code>quantile</code>, y luego el mínimo y el máximo de los datos que están entre los límites.'],'<code>boxplot.stats()</code> de R usa las bisagras de Tukey, que pueden diferir un poco de <code>quantile()</code>. Aquí se pide la versión con cuantiles, igual en los dos lenguajes.',`
x <- alumnos$nota
q <- quantile(x, c(0.25, 0.5, 0.75))
iqr <- q[3] - q[1]
dentro <- x[x >= q[1] - 1.5 * iqr & x <= q[3] + 1.5 * iqr]
respuesta <- c(min(dentro), q, max(dentro))`,`
x = alumnos["nota"]
q1, q2, q3 = x.quantile([0.25, 0.5, 0.75])
iqr = q3 - q1
dentro = x[(x >= q1 - 1.5 * iqr) & (x <= q3 + 1.5 * iqr)]
respuesta = [dentro.min(), q1, q2, q3, dentro.max()]`,{noms:0});
C('06-05',1,'Barras para categorías','Dibuja un gráfico de barras con el número de pedidos por <code>categoria</code> en <code>ventas</code>, de más a menos.','Cuenta primero. R: <code>barplot(sort(table(x), decreasing = TRUE))</code>. Python: <code>value_counts().plot.bar()</code>.','Barras para categorías, histograma para números. Ordenar las barras hace la lectura inmediata.','barplot(sort(table(ventas$categoria), decreasing = TRUE), ylab = "Pedidos")','ventas["categoria"].value_counts().plot.bar(rot=0)\nplt.ylabel("Pedidos")\nplt.show()',{...G,need:['barplot\\(','bar']});
C('06-06',2,'Curva de densidad','Dibuja la densidad de <code>nota</code>: el histograma en escala de densidad y la curva encima.','R: <code>hist(x, freq = FALSE)</code> y luego <code>lines(density(x))</code>. En Python aquí no está SciPy: haz el histograma con <code>density=True</code> y suma campanas gaussianas con NumPy.','La densidad es un histograma suavizado: el área total vale 1. El ancho de banda hace el mismo papel que el número de intervalos.',`
hist(alumnos$nota, freq = FALSE, main = "Notas", xlab = "Nota")
lines(density(alumnos$nota), lwd = 2)`,`
x = alumnos["nota"].to_numpy()
h = 0.9 * x.std(ddof=1) * len(x) ** (-1/5)      # ancho de banda
eje = np.linspace(0, 10, 200)
campanas = np.exp(-0.5 * ((eje[:, None] - x) / h) ** 2)
densidad = campanas.sum(axis=1) / (len(x) * h * np.sqrt(2 * np.pi))

plt.hist(x, bins=15, density=True, alpha=0.5)
plt.plot(eje, densidad)
plt.xlabel("Nota")
plt.show()`,{...G,need:['density\\(','density\\s*=\\s*True'],pi:'x = alumnos["nota"].to_numpy()\nh = 0.9 * x.std(ddof=1) * len(x) ** (-1/5)      # ancho de banda\neje = np.linspace(0, 10, 200)\ncampanas = np.exp(-0.5 * ((eje[:, None] - x) / h) ** 2)\ndensidad = campanas.sum(axis=1) / (len(x) * h * np.sqrt(2 * np.pi))\n\n# dibuja el histograma en escala de densidad y la curva encima\n'});
C('06-07',2,'Cajas por grupo','Dibuja un boxplot de <code>nota</code> por cada <code>facultad</code>, todos en el mismo gráfico.','R usa una fórmula: <code>boxplot(nota ~ facultad, data = alumnos)</code>. Python: <code>alumnos.boxplot(column=, by=)</code>.','Poner las cajas lado a lado compara centro, dispersión y atípicos de un vistazo.','boxplot(nota ~ facultad, data = alumnos)','alumnos.boxplot(column="nota", by="facultad")\nplt.show()',{...G,need:['~','boxplot|box']});
C('06-08',2,'Todos los histogramas de golpe','Dibuja en una sola figura los histogramas de <code>horas</code>, <code>sueno</code>, <code>asistencia</code> y <code>nota</code>.','R: <code>par(mfrow = c(2, 2))</code> y un bucle. Python: <code>tabla[columnas].hist()</code>.','Automatizar este panel es una de las primeras cosas que conviene hacer con una tabla nueva.',`
par(mfrow = c(2, 2))
for (v in c("horas", "sueno", "asistencia", "nota")) {
  hist(alumnos[[v]], main = v, xlab = "")
}`,`
alumnos[["horas", "sueno", "asistencia", "nota"]].hist(bins=15)
plt.tight_layout()
plt.show()`,{...G,need:['mfrow|layout\\(|mfcol','hist|subplots']});
W('06-09',2,'El número de intervalos importa','Estos datos mezclan dos grupos. Mueve el control hasta que el histograma muestre <b>dos picos claros</b> y sin ruido.',{w:'bins'},'Con pocos intervalos los dos grupos se funden; con demasiados, todo es ruido. Prueba siempre varios valores antes de concluir.');
W('06-10',1,'¿Qué gráfico usarías?','Une cada pregunta con el gráfico que mejor la responde.',{w:'une',op:['Histograma','Barras','Dispersión','Líneas','Cajas por grupo'],par:[['¿Cómo se reparten las notas?',0],['¿Qué categoría vende más?',1],['¿Quien estudia más horas saca mejor nota?',2],['¿Cómo cambió el ozono durante el año?',3],['¿Difieren las notas entre facultades?',4]]},'La pregunta manda: una variable numérica, conteos, dos numéricas, el tiempo o una numérica frente a una categoría.');

// 7 ─ Agrupar y comparar
C('07-01',1,'Media por grupo','Calcula la <code>nota</code> media de cada <code>facultad</code>.','R: <code>tapply(valor, grupo, mean)</code>. Python: <code>tabla.groupby(grupo)[valor].mean()</code>.','Dividir, aplicar y combinar: es el patrón que más vas a usar en EDA.','respuesta <- tapply(alumnos$nota, alumnos$facultad, mean)','respuesta = alumnos.groupby("facultad")["nota"].mean()',{ri:'respuesta <- tapply(alumnos$nota, alumnos$___, mean)',pi:'respuesta = alumnos.groupby("___")["nota"].mean()'});
C('07-02',2,'Varios resúmenes a la vez','Crea una tabla por <code>facultad</code> con las columnas <code>n</code>, <code>media</code> y <code>desv</code> de <code>nota</code>. En R, incluye también la columna <code>facultad</code>.','R: construye un <code>data.frame</code> con tres <code>tapply()</code>. Python: <code>.agg(n="count", media="mean", desv="std")</code>.','Nunca enseñes una media por grupo sin su n: un grupo de 4 personas no pesa lo mismo que uno de 100.',`
g <- alumnos$facultad
respuesta <- data.frame(
  facultad = sort(unique(g)),
  n     = as.vector(tapply(alumnos$nota, g, length)),
  media = as.vector(tapply(alumnos$nota, g, mean)),
  desv  = as.vector(tapply(alumnos$nota, g, sd))
)`,'respuesta = alumnos.groupby("facultad")["nota"].agg(n="count", media="mean", desv="std")');
C('07-03',2,'Dos grupos a la vez','Calcula la <code>nota</code> media por cada combinación de <code>facultad</code> (filas) y <code>metodo</code> (columnas).','R: pasa una lista de grupos a <code>tapply()</code>. Python: <code>pivot_table(index=, columns=, values=)</code>.','Con dos factores puedes ver si el efecto del método es parecido en todas las facultades.','respuesta <- tapply(alumnos$nota, list(alumnos$facultad, alumnos$metodo), mean)','respuesta = alumnos.pivot_table(index="facultad", columns="metodo", values="nota", aggfunc="mean")');
C('07-04',1,'Tabla de contingencia','Cruza <code>facultad</code> (filas) con <code>trabaja</code> (columnas) y cuenta estudiantes.','R: <code>table(a, b)</code>. Python: <code>pd.crosstab(a, b)</code>.','La tabla cruzada es a dos categorías lo que la dispersión es a dos números.','respuesta <- table(alumnos$facultad, alumnos$trabaja)','respuesta = pd.crosstab(alumnos["facultad"], alumnos["trabaja"])');
C('07-05',2,'Porcentajes por fila','Con la misma tabla, calcula qué <b>proporción</b> (0 a 1) de cada facultad trabaja y no trabaja. Cada fila debe sumar 1.','R: <code>prop.table(tabla, margin = 1)</code>. Python: <code>pd.crosstab(..., normalize="index")</code>.','Elegir mal el margen cambia la pregunta: «de los de Artes, cuántos trabajan» no es «de los que trabajan, cuántos son de Artes».','respuesta <- prop.table(table(alumnos$facultad, alumnos$trabaja), margin = 1)','respuesta = pd.crosstab(alumnos["facultad"], alumnos["trabaja"], normalize="index")');
C('07-06',2,'Ingresos por categoría','<code>ventas</code> ya está limpia y <code>precio</code> es numérico. Calcula el ingreso total (<code>precio × cantidad</code>) por <code>categoria</code>.','Crea primero la columna <code>importe</code>. Después suma por grupo.','La categoría con más pedidos no tiene por qué ser la que más ingresa. Compáralo con el conteo del módulo 6.','ventas$importe <- ventas$precio * ventas$cantidad\nrespuesta <- tapply(ventas$importe, ventas$categoria, sum)','ventas["importe"] = ventas["precio"] * ventas["cantidad"]\nrespuesta = ventas.groupby("categoria")["importe"].sum()',{pre:'V'});
C('07-07',2,'Unir dos tablas','<code>paises</code> relaciona cada ciudad con su país. Únela a <code>ventas</code> y cuenta los pedidos por <code>pais</code>.','La función es <code>merge</code> en los dos lenguajes. Indica la columna común con <code>by</code> o <code>on</code>.','Comprueba siempre el número de filas tras unir: si crece, había claves repetidas; si baja, claves sin pareja.','unida <- merge(ventas, paises, by = "ciudad")\nrespuesta <- table(unida$pais)','unida = ventas.merge(paises, on="ciudad")\nrespuesta = unida["pais"].value_counts()',{pre:'V'});
C('07-08',3,'El mejor de cada grupo','Para cada <code>facultad</code>, en orden alfabético, guarda el <code>id</code> del estudiante con mayor <code>ingreso</code>.',['Ordena la tabla por facultad y por ingreso descendente, y quédate con la primera fila de cada facultad.','R: <code>!duplicated(x)</code> marca la primera aparición. Python: <code>groupby(...)["ingreso"].idxmax()</code>.'],'«El primero de cada grupo» aparece por todas partes: último pedido de cada cliente, peor día de cada estación…',`
o <- alumnos[order(alumnos$facultad, -alumnos$ingreso), ]
respuesta <- o$id[!duplicated(o$facultad)]`,`
pos = alumnos.groupby("facultad")["ingreso"].idxmax()
respuesta = alumnos.loc[pos, "id"]`);
C('07-09',3,'De ancho a largo','Pasa <code>nota_previa</code> y <code>nota</code> a formato largo: una columna <code>momento</code> con el nombre de la variable y otra <code>valor</code> con el dato. Guarda la media de <code>valor</code> por <code>momento</code>.','R: <code>stack(tabla[, columnas])</code> da las columnas <code>values</code> e <code>ind</code>; renómbralas. Python: <code>.melt(var_name=, value_name=)</code>.','El formato largo, con una fila por observación, es el que esperan ggplot2 y seaborn.',`
largo <- stack(alumnos[, c("nota_previa", "nota")])
names(largo) <- c("valor", "momento")
respuesta <- tapply(largo$valor, largo$momento, mean)`,`
largo = alumnos[["nota_previa", "nota"]].melt(var_name="momento", value_name="valor")
respuesta = largo.groupby("momento")["valor"].mean()`);
Z('07-10',2,'Cuidado con la media de medias','Tienes la nota media de tres facultades con 20, 80 y 140 estudiantes. ¿Cómo obtienes la media general?',['Sumando las tres medias y dividiendo entre 3','Con la mediana de las tres medias','Ponderando cada media por su número de estudiantes','No se puede calcular'],2,'La media simple daría a la facultad de 20 el mismo peso que a la de 140. Se multiplica cada media por su n, se suma y se divide entre el total.');

// 8 ─ Relaciones y correlación
C('08-01',1,'Diagrama de dispersión','Dibuja <code>NO</code> (horizontal) frente a <code>NO2</code> (vertical), con nombre en los ejes.','R: <code>plot(x, y)</code>. Python: <code>plt.scatter(x, y)</code>.','Antes de calcular una correlación, míralo. Con miles de puntos, la transparencia evita que se tapen.','plot(aire$NO, aire$NO2, pch = 16, col = rgb(0, 0, 0, 0.2),\n     xlab = "NO (µg/m³)", ylab = "NO2 (µg/m³)")','plt.scatter(aire["NO"], aire["NO2"], s=8, alpha=0.2)\nplt.xlabel("NO (µg/m³)")\nplt.ylabel("NO2 (µg/m³)")\nplt.show()',{...G,need:['plot\\([\\s\\S]*lab','scatter[\\s\\S]*label']});
C('08-02',1,'Correlación de Pearson','Calcula la correlación entre <code>NO</code> y <code>NO2</code>, usando solo los pares completos.','R: <code>cor(x, y, use = "complete.obs")</code>. Python: <code>x.corr(y)</code>.','Es alta y positiva: los dos óxidos salen de los mismos motores. En los datos reales de tu guía vale 0,73.','respuesta <- cor(aire$NO, aire$NO2, use = "complete.obs")','respuesta = aire["NO"].corr(aire["NO2"])',{ri:'respuesta <- cor(aire$NO, aire$___, use = "complete.obs")',pi:'respuesta = aire["NO"].corr(aire["___"])'});
C('08-03',2,'Correlación de Spearman','Calcula la correlación de Spearman entre las mismas dos variables, haciendo tú los rangos: quita los pares incompletos, pasa cada variable a rangos y aplica Pearson.','R: <code>complete.cases()</code> y <code>rank()</code>. Python: <code>.dropna()</code> y <code>.rank()</code>.','Spearman es Pearson sobre rangos. Mide si una sube cuando sube la otra, aunque no sea en línea recta, y resiste a los atípicos.',`
d <- na.omit(aire[, c("NO", "NO2")])
respuesta <- cor(rank(d$NO), rank(d$NO2))`,`
d = aire[["NO", "NO2"]].dropna().rank()
respuesta = d["NO"].corr(d["NO2"])`);
C('08-04',2,'Matriz de correlaciones','Calcula la matriz de correlación de <code>NO</code>, <code>NO2</code>, <code>O3</code>, <code>PM10</code> y <code>SO2</code>, por pares completos.','R: <code>use = "pairwise.complete.obs"</code>. pandas trabaja por pares de forma predeterminada.','Cada celda puede usar un número distinto de filas. Tenlo en cuenta si faltan muchos datos.','v <- c("NO", "NO2", "O3", "PM10", "SO2")\nrespuesta <- cor(aire[, v], use = "pairwise.complete.obs")','v = ["NO", "NO2", "O3", "PM10", "SO2"]\nrespuesta = aire[v].corr()');
C('08-05',2,'Mapa de calor','Dibuja esa matriz como mapa de calor, con una escala de −1 a 1.','R: <code>image(m, zlim = c(-1, 1))</code>. Python: <code>plt.imshow(m, vmin=-1, vmax=1)</code>.','Usa una paleta con el centro neutro en 0. Si dejas la escala automática, una correlación de 0,3 puede parecer altísima.',`
v <- c("NO", "NO2", "O3", "PM10", "SO2")
m <- cor(aire[, v], use = "pairwise.complete.obs")
image(m, zlim = c(-1, 1), col = hcl.colors(21, "Blue-Red"), axes = FALSE)
pos <- seq(0, 1, length.out = 5)
axis(1, at = pos, labels = v)
axis(2, at = pos, labels = v)
text(rep(pos, 5), rep(pos, each = 5), round(m, 2))`,`
v = ["NO", "NO2", "O3", "PM10", "SO2"]
m = aire[v].corr()
plt.imshow(m, vmin=-1, vmax=1, cmap="coolwarm")
plt.colorbar()
plt.xticks(range(5), v)
plt.yticks(range(5), v)
for i in range(5):
    for j in range(5):
        plt.text(j, i, f"{m.iloc[i, j]:.2f}", ha="center", va="center")
plt.show()`,{...G,need:['image\\(|heatmap\\(','imshow|matshow|pcolor']});
C('08-06',3,'La pareja más correlacionada','De esa matriz, guarda los dos nombres de la pareja con mayor correlación <b>en valor absoluto</b>, sin contar la diagonal.',['Pon la diagonal a 0 y busca el máximo de los valores absolutos.','R: <code>which(m == max(m), arr.ind = TRUE)</code>. Python: <code>m.stack().idxmax()</code>, o recorre las columnas con dos bucles.'],'Con 5 variables basta mirar. Con 50 hay 1225 parejas y necesitas que el código las ordene por ti.',`
v <- c("NO", "NO2", "O3", "PM10", "SO2")
m <- abs(cor(aire[, v], use = "pairwise.complete.obs"))
diag(m) <- 0
pos <- which(m == max(m), arr.ind = TRUE)[1, ]
respuesta <- sort(v[pos])`,`
v = ["NO", "NO2", "O3", "PM10", "SO2"]
m = aire[v].corr().abs()
parejas = [(m.loc[a, b], a, b) for i, a in enumerate(v) for b in v[i + 1:]]
respuesta = sorted(max(parejas)[1:])`,{set:1});
C('08-07',2,'Correlación cero, relación clara','Calcula la correlación entre <code>estres</code> y <code>rendimiento</code> en <code>alumnos</code> y dibuja la dispersión.','Necesitas las dos cosas: guardar el número en <code>respuesta</code> y hacer el gráfico.','La correlación es casi nula y sin embargo la relación es fortísima: sube hasta un estrés medio y luego baja. Pearson solo ve líneas rectas.','respuesta <- cor(alumnos$estres, alumnos$rendimiento)\nplot(alumnos$estres, alumnos$rendimiento)','respuesta = alumnos["estres"].corr(alumnos["rendimiento"])\nplt.scatter(alumnos["estres"], alumnos["rendimiento"])\nplt.show()',{...G});
C('08-08',2,'La recta de regresión','Ajusta la recta <code>nota = a + b · nota_previa</code>. Guarda <code>a</code> (ordenada) y <code>b</code> (pendiente), en ese orden.','R: <code>coef(lm(y ~ x))</code>. Python: <code>np.polyfit(x, y, 1)</code>, que devuelve primero la pendiente.','La pendiente dice cuántos puntos sube de media la nota por cada punto de la nota previa. Describe una asociación, no una causa.','respuesta <- coef(lm(nota ~ nota_previa, data = alumnos))','b, a = np.polyfit(alumnos["nota_previa"], alumnos["nota"], 1)\nrespuesta = [a, b]',{noms:0});
W('08-09',2,'Adivina la correlación','Mira la nube y estima r con el control. Necesitas <b>3 aciertos</b> con un error menor de 0,15.',{w:'corr'},'Con práctica se afina el ojo. Fíjate en lo estrecha que es la nube y no en lo inclinada que está.');
Z('08-10',1,'Helados y ahogamientos','En una ciudad, las ventas de helado y los ahogamientos tienen r = 0,8. ¿Qué concluyes?',['Comer helado provoca ahogamientos','El calor probablemente explica las dos cosas','El cálculo tiene que estar mal','Hay que prohibir los helados cerca del agua'],1,'El calor es una variable de confusión: hace que se venda más helado y que haya más gente en el agua. Correlación no implica causalidad.');
