// Teoría, demostraciones, código y ejercicios de cada módulo.
// Texto con $LaTeX$; \cA azul, \cB rojo, \cC dorado, \cD verde, igual que en los gráficos.
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)], nz = (a, b) => { let x; do x = ri(a, b); while (!x); return x; };
const paren = x => x < 0 ? `(${x})` : `${x}`;
const MODS = [
{ id: 'algebra', n: 'Álgebra lineal', s: 'Álgebra lineal', part: 1, f: R`\cA{\v A}\,\v x=\cB{\v b}`, q: 'Una matriz no es una tabla de números: es una acción que estira, gira y aplasta el espacio.',
  sims: [{ k: 'transforma', t: 'Mueve las columnas y mira el plano', d: 'Las columnas de $\\boldsymbol A$ son los lugares adonde van los vectores $\\boldsymbol e_1$ y $\\boldsymbol e_2$. Arrástralas: el resto del plano las sigue.', g: ['Arrastra las flechas hasta que $\\det\\boldsymbol A=0$.', 'Voltea el plano: consigue un determinante negativo.', 'Duplica las áreas: $\\det\\boldsymbol A=2$.'] },
    { k: 'gauss', t: 'Resuelve un sistema por eliminación', d: 'Cada ecuación es una recta. Las operaciones de fila cambian las rectas sin cambiar la solución.', g: ['Lleva el sistema con una solución hasta su forma reducida.', 'Encuentra la fila que delata los otros dos casos.'] }],
  ideas: [
    ['Definición', 'Aplicación lineal', R`$\Phi:V\to W$ es lineal si respeta sumas y escalas:
$$\Phi(\lambda\v x+\psi\v y)=\lambda\,\Phi(\v x)+\psi\,\Phi(\v y).$$
Fijadas las bases, toda aplicación lineal entre espacios de dimensión finita es una matriz, y el producto es una combinación de sus columnas:
$$\v A\v x=x_1\cA{\v a_1}+x_2\cB{\v a_2}+\dots+x_n\v a_n.$$`],
    ['Definición', 'Independencia, base y rango', R`$\v x_1,\dots,\v x_k$ son linealmente independientes si
$$\sum_{i=1}^{k}\lambda_i\v x_i=\v 0\ \Longrightarrow\ \lambda_1=\dots=\lambda_k=0.$$
Una **base** es un conjunto independiente que genera todo el espacio. El **rango** $\operatorname{rk}(\v A)$ es el número de columnas independientes, y siempre coincide con el de filas.`],
    ['Teorema', 'Rango y núcleo', R`Para $\v A\in\R^{m\times n}$, lo que sobrevive más lo que se aplasta da la dimensión de entrada:
$$\underbrace{\dim\operatorname{Im}(\v A)}_{\operatorname{rk}(\v A)}+\dim\ker(\v A)=n.$$
En datos: si una columna repite información de otras, el núcleo deja de ser $\{\v 0\}$.`],
    ['Teorema', 'Cuándo existe la inversa', R`Para $\v A\in\R^{n\times n}$ son equivalentes:
$$\begin{aligned}\det\v A\neq0&\iff\operatorname{rk}(\v A)=n\\&\iff\ker(\v A)=\{\v 0\}\iff\exists\,\v A^{-1}.\end{aligned}$$
En $2\times2$:
$$\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}.$$`]],
  pt: 'Toda solución es una particular más el núcleo', proof: [
    ['Supón que $\\boldsymbol x_p$ resuelve el sistema y que $\\boldsymbol z$ está en el núcleo.', R`\v A\v x_p=\v b,\qquad\v A\v z=\v 0`],
    ['Por linealidad, la suma también es solución.', R`\v A(\v x_p+\v z)=\v A\v x_p+\v A\v z=\v b+\v 0=\v b`],
    ['Al revés: si $\\boldsymbol x$ es otra solución cualquiera, su diferencia con $\\boldsymbol x_p$ cae en el núcleo.', R`\v A(\v x-\v x_p)=\v b-\v b=\v 0\ \Rightarrow\ \v x-\v x_p\in\ker(\v A)`],
    ['Las dos inclusiones juntas dan el conjunto completo de soluciones.', R`\{\v x:\v A\v x=\v b\}=\v x_p+\ker(\v A)`]],
  ml: 'Cada fila de tu tabla de datos es un vector $\\boldsymbol x_n\\in\\R^D$. Una capa de una red neuronal es $\\boldsymbol W\\boldsymbol x+\\boldsymbol b$: una matriz y un desplazamiento.',
  code: `import numpy as np

A = np.array([[2., 1.], [1., -1.]])
b = np.array([4., -1.])

print("det  =", round(np.linalg.det(A), 4))
print("rango =", np.linalg.matrix_rank(A))
print("x    =", np.linalg.solve(A, b))   # mejor que inv(A) @ b

# Una matriz de rango 1 y su núcleo
B = np.array([[1., 2.], [2., 4.]])
U, s, Vt = np.linalg.svd(B)
nucleo = Vt[s < 1e-10][0]
print("B z  =", (B @ nucleo).round(10) + 0)`,
  quiz: [['Una matriz $5\\times3$ tiene rango 2. ¿Qué dimensión tiene su núcleo?', ['0', '1', '3'], 1, 'Rango más núcleo suman el número de columnas: $3-2=1$.'], ['Si $\\det\\boldsymbol A=-3$ en $\\R^{2\\times2}$, la transformación…', ['multiplica las áreas por 3 y voltea el plano', 'no tiene inversa', 'reduce las áreas a un tercio'], 0, 'El valor absoluto escala las áreas; el signo indica la orientación.'], ['Un sistema con más incógnitas que ecuaciones…', ['siempre tiene infinitas soluciones', 'tiene una única solución', 'nunca tiene una única solución'], 2, 'El núcleo no es trivial, así que hay infinitas soluciones o ninguna (si las ecuaciones se contradicen).']],
  gen: () => { let a, b, c, d; do { a = nz(-4, 4); b = nz(-4, 4); c = nz(-4, 4); d = nz(-4, 4); } while (a * d - b * c === 0); const x = ri(-5, 5), y = ri(-5, 5), D = a * d - b * c, e = a * x + b * y, f = c * x + d * y; return { q: R`Resuelve el sistema y escribe $x_1$:$$\begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}\begin{bmatrix}x_1\\x_2\end{bmatrix}=\begin{bmatrix}${e}\\${f}\end{bmatrix}$$`, a: x, t: .01, s: R`$\det=${a}\cdot${paren(d)}-${paren(b)}\cdot${paren(c)}=${D}$, y por la inversa $x_1=\dfrac{${d}\cdot${paren(e)}-${paren(b)}\cdot${paren(f)}}{${D}}=${x}$. Además, $x_2=${y}$.` }; },
  book: 'capítulo 2, páginas 17 a 69, y sección 4.1, páginas 99 a 104' },

{ id: 'geometria', n: 'Geometría analítica', s: 'Geometría', part: 1, f: R`\cB{\pi_U(\v x)}=\v B(\v B\T\v B)^{-1}\v B\T\cA{\v x}`, q: 'Con un producto interior, los datos ganan longitudes, ángulos y sombras. Aprender suele ser buscar la mejor sombra.',
  sims: [{ k: 'proyecta', t: 'La sombra de un vector sobre otro', d: 'Arrastra $\\boldsymbol x$ y $\\boldsymbol b$. En rojo, el punto de la recta de $\\boldsymbol b$ más cercano a $\\boldsymbol x$.', g: ['Haz que sean ortogonales.', 'Alinéalos: $\\cos\\omega=1$.', 'Consigue un $\\cos\\omega$ menor que $-0.5$.'] },
    { k: 'normas', t: 'La forma de cada norma', d: 'El conjunto $\\lVert\\boldsymbol x\\rVert_p\\le1$ cambia de figura con $p$. El punto rojo es el de la figura que queda más cerca de $\\boldsymbol m$.', g: ['Con $p=1$, consigue una solución con una coordenada en 0.', 'Con $p=1$, mueve $\\boldsymbol m$ hasta que ninguna coordenada sea 0.', 'Llega a $p=\\infty$.'] }],
  ideas: [
    ['Definición', 'Norma', R`Una función $\norm{\cdot}:V\to\R$ tal que, para todo $\lambda\in\R$:
$$\begin{aligned}&\norm{\lambda\v x}=|\lambda|\,\norm{\v x}\\&\norm{\v x+\v y}\le\norm{\v x}+\norm{\v y}\\&\norm{\v x}\ge0,\quad\norm{\v x}=0\iff\v x=\v 0\end{aligned}$$
Las más usadas son $\norm{\v x}_1=\sum_i|x_i|$ y $\norm{\v x}_2=\sqrt{\v x\T\v x}$.`],
    ['Definición', 'Producto interior', R`Una forma bilineal, simétrica y definida positiva. En $\R^n$ todas se escriben con una matriz $\v M$ simétrica definida positiva:
$$\langle\v x,\v y\rangle=\v x\T\v M\v y,\qquad\norm{\v x}=\sqrt{\langle\v x,\v x\rangle}.$$
Con $\v M=\v I$ es el producto escalar de siempre.`],
    ['Teorema', 'Cauchy–Schwarz', R`El producto interior nunca supera al producto de las longitudes:
$$|\langle\v x,\v y\rangle|\le\norm{\v x}\,\norm{\v y}.$$
Por eso el ángulo está bien definido:
$$\cos\omega=\frac{\langle\v x,\v y\rangle}{\norm{\v x}\,\norm{\v y}}\in[-1,1].$$`],
    ['Definición', 'Proyección ortogonal', R`Si las columnas de $\v B$ son una base del subespacio $U$:
$$\v P_\pi=\v B(\v B\T\v B)^{-1}\v B\T,\qquad\v P_\pi^2=\v P_\pi.$$
Proyectar dos veces no cambia nada. El residuo $\v x-\v P_\pi\v x$ es ortogonal a todo $U$.`]],
  pt: 'De dónde sale la fórmula de la proyección', proof: [
    ['La proyección vive en la recta de $\\boldsymbol b$, así que es un múltiplo suyo. Falta el número $\\lambda$.', R`\cB{\pi_U(\v x)}=\lambda\,\cC{\v b}`],
    ['El punto más cercano deja un residuo ortogonal a la recta.', R`\langle\cA{\v x}-\lambda\cC{\v b},\,\cC{\v b}\rangle=0`],
    ['Usa la bilinealidad y despeja.', R`\langle\v x,\v b\rangle-\lambda\langle\v b,\v b\rangle=0\ \Rightarrow\ \lambda=\frac{\langle\v x,\v b\rangle}{\norm{\v b}^2}`],
    ['Con el producto escalar, el resultado es una matriz que actúa sobre $\\boldsymbol x$.', R`\pi_U(\v x)=\v b\,\frac{\v b\T\v x}{\v b\T\v b}=\underbrace{\frac{\v b\v b\T}{\v b\T\v b}}_{\v P_\pi}\,\v x`],
    ['En varias dimensiones se repite el argumento con cada columna de $\\boldsymbol B$: son las ecuaciones normales.', R`\v B\T(\v x-\v B\v\lambda)=\v 0\ \Rightarrow\ \v\lambda=(\v B\T\v B)^{-1}\v B\T\v x`]],
  ml: 'La similitud coseno compara textos e imágenes por el ángulo de sus vectores. La regresión lineal proyecta $\\boldsymbol y$ sobre las columnas de los datos, y las normas 1 y 2 son las penalizaciones de LASSO y Ridge.',
  code: `import numpy as np

x = np.array([1., 2., 3.])
B = np.array([[1., 0.], [1., 1.], [1., 2.]])   # base de un plano

P = B @ np.linalg.inv(B.T @ B) @ B.T
p = P @ np.array([6., 0., 0.])
print("proyección    =", p)
print("residuo ⟂ U?  =", np.allclose(B.T @ (np.array([6., 0., 0.]) - p), 0))
print("P² = P?       =", np.allclose(P @ P, P))

y = np.array([2., 4., 6.5])
cos = x @ y / (np.linalg.norm(x) * np.linalg.norm(y))
print("similitud cos =", round(cos, 4))`,
  quiz: [['$\\boldsymbol x$ ya está en el subespacio $U$. ¿Cuál es su proyección sobre $U$?', ['El vector cero', 'El propio $\\boldsymbol x$', 'Depende de la base elegida'], 1, 'Es el punto de $U$ más cercano a sí mismo, a distancia 0. Por eso $\\boldsymbol P^2=\\boldsymbol P$.'], ['¿Por qué la penalización $\\lVert\\cdot\\rVert_1$ anula coeficientes?', ['Porque su bola tiene esquinas sobre los ejes', 'Porque siempre es menor que la norma 2', 'Porque es derivable en 0'], 0, 'El contacto cae a menudo en una esquina, donde alguna coordenada vale 0. De hecho, no es derivable en 0 y siempre $\\lVert\\boldsymbol x\\rVert_1\\ge\\lVert\\boldsymbol x\\rVert_2$.'], ['Dos vectores ortogonales con un producto interior…', ['lo son con cualquier otro', 'tienen siempre la misma longitud', 'pueden no serlo con otro producto interior'], 2, 'La ortogonalidad depende de $\\boldsymbol M$: cambiarla cambia los ángulos.']],
  gen: () => { const [u, v, n] = pick([[1, 2, 5], [2, 1, 5], [1, -2, 5], [3, 1, 10], [1, 3, 10], [1, 1, 2], [3, 4, 25]]), x = nz(-6, 6), y = nz(-6, 6), d = x * u + y * v; return { q: R`Proyecta $\v x=\begin{bmatrix}${x}\\${y}\end{bmatrix}$ sobre la recta de $\v b=\begin{bmatrix}${u}\\${v}\end{bmatrix}$. ¿Cuánto vale $\lambda$ en $\pi(\v x)=\lambda\v b$?`, a: d / n, t: .011, s: R`$\lambda=\dfrac{\v b\T\v x}{\v b\T\v b}=\dfrac{${u}\cdot${paren(x)}+${paren(v)}\cdot${paren(y)}}{${n}}=\dfrac{${d}}{${n}}=${nf(d / n)}$.` }; },
  book: 'capítulo 3, páginas 70 a 97' },

{ id: 'descomposiciones', n: 'Autovalores y SVD', s: 'Autovalores y SVD', part: 1, f: R`\v A=\cA{\v U}\,\cC{\v\Sigma}\,\cB{\v V\T}`, q: 'Toda matriz, por complicada que sea, es un giro, un estiramiento por ejes y otro giro.',
  sims: [{ k: 'auto', t: 'Busca las direcciones que no giran', d: 'Mueve $\\boldsymbol x$ por el círculo azul. Casi siempre $\\boldsymbol{Ax}$ apunta a otro lado; en un autovector, no.', g: ['Encuentra los dos autovectores de la matriz simétrica. ¿Qué ángulo forman?', 'Encuentra los dos de la no simétrica.', 'En la diagonal, encuentra el autovector de autovalor negativo.'] },
    { k: 'svd', t: 'Comprime una imagen con la SVD', d: 'Una imagen en grises es una matriz. Conserva solo los valores singulares mayores y mira cuánto se entiende.', g: ['Conserva el 99 % de la energía con 12 valores o menos.', 'Busca desde qué $k$ comprimir ya no ahorra espacio.', 'Comprime una foto tuya.'] }],
  ideas: [
    ['Definición', 'Autovalor y autovector', R`También llamados valor y vector propios. $\lambda$ es autovalor de $\v A\in\R^{n\times n}$ si hay un $\v x\neq\v 0$ con
$$\v A\cA{\v x}=\cC{\lambda}\cA{\v x}\iff\det(\v A-\cC{\lambda}\v I)=0.$$
Sirven de control rápido:
$$\det\v A=\prod_i\lambda_i,\qquad\tr\v A=\sum_i\lambda_i.$$`],
    ['Teorema', 'Espectral', R`Si $\v A$ es simétrica, tiene autovalores reales y una base ortonormal de autovectores:
$$\v A=\v P\v D\v P\T,\qquad\v P\T\v P=\v I.$$
Es el caso de toda matriz de covarianza, y por eso PCA siempre funciona.`],
    ['Teorema', 'Descomposición en valores singulares', R`Para **cualquier** $\v A\in\R^{m\times n}$:
$$\v A=\cA{\v U}\cC{\v\Sigma}\cB{\v V\T}=\sum_{i=1}^{r}\cC{\sigma_i}\,\cA{\v u_i}\cB{\v v_i\T},$$
con $\v U,\v V$ ortogonales y $\cC{\sigma_1\ge\dots\ge\sigma_r>0}$, donde $r$ es el rango.`],
    ['Teorema', 'Eckart–Young', R`Cortar la suma en $k$ términos da la mejor aproximación de rango $k$:
$$\widehat{\v A}(k)=\arg\min_{\operatorname{rk}(\v B)=k}\norm{\v A-\v B}_2,$$
$$\norm{\v A-\widehat{\v A}(k)}_2=\sigma_{k+1}.$$`]],
  pt: 'En una matriz simétrica, los autovectores son perpendiculares', proof: [
    ['Toma dos autovectores con autovalores distintos.', R`\v A\v x=\lambda\v x,\quad\v A\v y=\mu\v y,\quad\lambda\neq\mu`],
    ['Calcula $\\boldsymbol y^\\top\\boldsymbol A\\boldsymbol x$ usando el primero.', R`\v y\T(\v A\v x)=\lambda\,\v y\T\v x`],
    ['Calcúlalo otra vez, pasando $\\boldsymbol A$ al otro lado: aquí se usa que $\\boldsymbol A=\\boldsymbol A^\\top$.', R`(\v A\v y)\T\v x=\mu\,\v y\T\v x`],
    ['Es el mismo número, así que la resta es cero.', R`(\lambda-\mu)\,\v y\T\v x=0\ \Rightarrow\ \v y\T\v x=0`],
    ['La SVD sale de aquí: $\\boldsymbol A^\\top\\boldsymbol A$ es simétrica, y sus autovectores son las columnas de $\\boldsymbol V$.', R`\v A\T\v A=\v V\v\Sigma\T\v U\T\v U\v\Sigma\v V\T=\v V(\v\Sigma\T\v\Sigma)\v V\T,\quad\sigma_i=\sqrt{\lambda_i}`]],
  ml: 'PCA, los sistemas de recomendación, la compresión de modelos con LoRA (matrices de rango bajo) y PageRank son autovectores o SVD con otro nombre.',
  code: `import numpy as np

A = np.array([[2., 1.], [1., 2.]])
lam, P = np.linalg.eigh(A)              # eigh: para simétricas
print("autovalores =", lam)
print("PDPᵀ = A?   =", np.allclose(P @ np.diag(lam) @ P.T, A))

M = np.array([[5., 5., 0., 1.],         # películas × personas
              [4., 5., 1., 0.],
              [0., 1., 5., 4.]])
U, s, Vt = np.linalg.svd(M, full_matrices=False)
print("σ           =", s.round(3))
M2 = (U[:, :2] * s[:2]) @ Vt[:2]        # rango 2
print("‖M − M₂‖₂   =", round(np.linalg.norm(M - M2, 2), 3))`,
  quiz: [['$\\boldsymbol A$ tiene autovalores 2 y 0. Entonces…', ['$\\boldsymbol A$ es la matriz cero', 'su determinante es 2', '$\\boldsymbol A$ no es invertible'], 2, 'El determinante es el producto de los autovalores: $2\\cdot0=0$.'], ['¿Qué matrices tienen SVD?', ['Todas, también las rectangulares', 'Solo las cuadradas', 'Solo las simétricas'], 0, 'Es su gran ventaja sobre la descomposición en autovalores.'], ['$\\sigma=(10,3,0.5)$. ¿Qué error en norma espectral deja la aproximación de rango 1?', ['10', '3', '0.5'], 1, 'Según Eckart–Young, el error es el primer valor singular que descartas, $\\sigma_2=3$.']],
  gen: () => { const a = ri(-4, 8), b = nz(-6, 6), v = a + Math.abs(b); return { q: R`¿Cuál es el mayor autovalor de $\v A=\begin{bmatrix}${a}&${b}\\${b}&${a}\end{bmatrix}$?`, a: v, t: .01, s: R`$(${a}-\lambda)^2-${paren(b)}^2=0$ da $\lambda=${a}\pm${Math.abs(b)}$. El mayor es $${v}$. Comprueba que los dos suman la traza, $${2 * a}$.` }; },
  book: 'capítulo 4, páginas 98 a 138' },

{ id: 'calculo', n: 'Cálculo vectorial', s: 'Cálculo', part: 1, f: R`\frac{\partial\cA L}{\partial\v\theta}=\frac{\partial L}{\partial\v f_K}\,\frac{\partial\v f_K}{\partial\v f_{K-1}}\cdots\cB{\frac{\partial\v f_1}{\partial\v\theta}}`.replace(R`\cA L`, R`\cA{L}`), q: 'La derivada responde la única pregunta del entrenamiento: si muevo este peso un poco, ¿el error sube o baja?',
  sims: [{ k: 'taylor', t: 'Copia una función con sus derivadas', d: 'El polinomio rojo usa solo las derivadas en un punto. Muévelo y sube el grado.', g: ['Con grado 1, busca un punto donde la tangente sea horizontal.', 'Copia el seno con un error menor que 0.01.', 'Copia la cúbica exactamente con el menor grado posible.'] },
    { k: 'backprop', t: 'Retropropagación en una neurona', d: 'Una neurona completa: $z=wx+b$, $a=\\sigma(z)$, $L=(a-y)^2$. Mueve los valores y mira viajar el gradiente.', g: ['Entrena la neurona hasta que $L<0.01$.', 'Satúrala: que se equivoque mucho y casi no aprenda.', 'Pon $x=0$ y mira el gradiente de $w$.'] }],
  ideas: [
    ['Definición', 'Gradiente', R`La fila de derivadas parciales de $f:\R^n\to\R$:
$$\nabla_{\v x}f=\frac{\mathrm df}{\mathrm d\v x}=\left[\frac{\partial f}{\partial x_1}\ \cdots\ \frac{\partial f}{\partial x_n}\right]\in\R^{1\times n}.$$
Señala la dirección en que $f$ crece más rápido.`],
    ['Definición', 'Jacobiana', R`Para $\v f:\R^n\to\R^m$, una fila por salida y una columna por entrada:
$$\v J=\frac{\mathrm d\v f}{\mathrm d\v x}\in\R^{m\times n},\qquad J_{ij}=\frac{\partial f_i}{\partial x_j}.$$
Cerca de un punto, toda función suave es esta matriz: $\v f(\v x+\v\delta)\approx\v f(\v x)+\v J\v\delta$.`],
    ['Teorema', 'Regla de la cadena', R`La derivada de una composición es el **producto** de las jacobianas:
$$\frac{\mathrm d(\v g\circ\v f)}{\mathrm d\v x}=\underbrace{\frac{\partial\v g}{\partial\v f}}_{p\times m}\;\underbrace{\frac{\partial\v f}{\partial\v x}}_{m\times n}.$$
Si las dimensiones encajan, casi seguro que la derivada está bien.`],
    ['Definición', 'Taylor y hessiana', R`A segundo orden, la curvatura es una matriz simétrica:
$$f(\v x+\v\delta)\approx f(\v x)+\nabla f\,\v\delta+\tfrac12\v\delta\T\v H\v\delta,$$
$$H_{ij}=\frac{\partial^2f}{\partial x_i\partial x_j}.$$`],
    ['Formulario', 'Gradientes que usarás siempre', R`$$\begin{aligned}\frac{\partial\,\v a\T\v x}{\partial\v x}&=\v a\T\\[2pt]\frac{\partial\,\v x\T\v B\v x}{\partial\v x}&=\v x\T(\v B+\v B\T)\\[2pt]\frac{\partial\,\norm{\v y-\v A\v x}^2}{\partial\v x}&=-2(\v y-\v A\v x)\T\v A\end{aligned}$$`],
    ['Método', 'Diferenciación automática', R`Con $x_i=g_i(x_{\text{Pa}(x_i)})$, cada nodo suma lo que le llega de sus hijos:
$$\frac{\partial L}{\partial x_i}=\sum_{j:\,x_i\in\text{Pa}(x_j)}\frac{\partial L}{\partial x_j}\,\frac{\partial g_j}{\partial x_i}.$$
Un solo recorrido hacia atrás calcula **todos** los gradientes.`]],
  pt: 'El gradiente de una neurona sigmoide', proof: [
    ['La derivada de la sigmoide se escribe con la propia sigmoide.', R`\sigma'(z)=\frac{e^{-z}}{(1+e^{-z})^2}=\sigma(z)\bigl(1-\sigma(z)\bigr)`],
    ['Deriva cada eslabón por separado.', R`\frac{\partial L}{\partial a}=2(a-y),\quad\frac{\partial a}{\partial z}=a(1-a),\quad\frac{\partial z}{\partial w}=x`],
    ['La regla de la cadena los multiplica.', R`\cB{\frac{\partial L}{\partial w}}=2(a-y)\,a(1-a)\,x`],
    ['Para $b$ solo cambia el último eslabón, $\\partial z/\\partial b=1$: el resto se reutiliza.', R`\cB{\frac{\partial L}{\partial b}}=\underbrace{2(a-y)\,a(1-a)}_{\delta},\qquad\frac{\partial L}{\partial w}=\delta\,x`],
    ['Cada sigmoide multiplica por un número pequeño. Con muchas capas seguidas, el gradiente se desvanece.', R`a(1-a)\le\tfrac14`]],
  ml: '`loss.backward()` en PyTorch es exactamente esta regla de la cadena, recorrida de derecha a izquierda.',
  code: `import numpy as np

sig = lambda z: 1 / (1 + np.exp(-z))
x, y = 1.5, 1.0
L = lambda w, b: (sig(w * x + b) - y) ** 2

def gradiente(w, b):
    a = sig(w * x + b)
    d = 2 * (a - y) * a * (1 - a)
    return np.array([d * x, d])

w, b, h = 0.8, -0.5, 1e-6
num = np.array([(L(w+h, b) - L(w-h, b)) / (2*h),
                (L(w, b+h) - L(w, b-h)) / (2*h)])
print("regla de la cadena =", gradiente(w, b).round(6))
print("numérico           =", num.round(6))

for _ in range(200):
    w, b = np.array([w, b]) - 2.0 * gradiente(w, b)
print("L tras 200 pasos   =", round(L(w, b), 5))`,
  quiz: [['$\\boldsymbol f:\\R^3\\to\\R^2$. ¿De qué tamaño es su jacobiana?', ['$3\\times2$', '$2\\times3$', '$3\\times3$'], 1, 'Filas: salidas. Columnas: entradas.'], ['¿Por qué se recorre la red hacia atrás y no hacia delante?', ['Hay muchos parámetros y una sola salida, $L$', 'Porque hacia delante daría otro resultado', 'Porque evita calcular las activaciones'], 0, 'El resultado es el mismo, pero el modo inverso obtiene todos los gradientes con un recorrido. Las activaciones sí hacen falta.'], ['Con activación sigmoide, el gradiente se desvanece cuando…', ['$z$ está cerca de 0', 'el error es grande', '$|z|$ es grande'], 2, 'Ahí la curva es plana: $a(1-a)\\approx0$, aunque el error sea grande.']],
  gen: () => { const w = nz(-3, 4), x = nz(-3, 4), y = ri(-5, 8), v = 2 * (w * x - y) * x; return { q: R`Con $L=(wx-y)^2$, calcula $\dfrac{\partial L}{\partial w}$ en $w=${w},\ x=${x},\ y=${y}$.`, a: v, t: .01, s: R`$\dfrac{\partial L}{\partial w}=2(wx-y)\,x=2\cdot(${w * x - y})\cdot${paren(x)}=${v}$.` }; },
  book: 'capítulo 5, páginas 139 a 171' },

{ id: 'probabilidad', n: 'Probabilidad', s: 'Probabilidad', part: 1, f: R`\cB{p(\v x\mid\v y)}=\frac{\cA{p(\v y\mid\v x)}\,\cC{p(\v x)}}{p(\v y)}`, q: 'Los datos tienen ruido y los modelos, dudas. La probabilidad permite hacer cuentas con las dos cosas.',
  sims: [{ k: 'bayes', t: '¿Qué significa dar positivo?', d: 'Una prueba médica muy buena puede equivocarse en la mayoría de sus positivos. Cuéntalo persona por persona.', g: ['Con sensibilidad de 95 % o más, consigue que un positivo signifique menos del 20 %.', 'Con 2 % de enfermos o menos, consigue que un positivo signifique más del 90 %.', 'Haz que la prueba no aporte ninguna información.'] },
    { k: 'normal2', t: 'Una gaussiana en dos dimensiones', d: 'Arrastra el punto rojo de abajo para fijar $x_1$. La curva roja es lo que pasas a saber sobre $x_2$.', g: ['Haz que $x_1$ no diga nada sobre $x_2$.', 'Consigue una correlación menor que $-0.9$.', 'Deja la varianza condicional por debajo de 0.05.'] }],
  ideas: [
    ['Reglas', 'De la suma y del producto', R`Toda la inferencia sale de dos reglas:
$$p(\v x)=\int p(\v x,\v y)\,\mathrm d\v y,$$
$$p(\v x,\v y)=p(\v y\mid\v x)\,p(\v x).$$
Si $\v y$ es discreta, la integral es una suma.`],
    ['Teorema', 'Bayes', R`Invierte la pregunta: de causa a efecto, a efecto a causa.
$$\underbrace{\cB{p(\v x\mid\v y)}}_{\text{posterior}}=\frac{\overbrace{\cA{p(\v y\mid\v x)}}^{\text{verosimilitud}}\ \overbrace{\cC{p(\v x)}}^{\text{a priori}}}{\underbrace{p(\v y)}_{\text{evidencia}}}$$`],
    ['Definición', 'Media y covarianza', R`$$\v\mu=\E[\v x],\qquad\v\Sigma=\E\bigl[(\v x-\v\mu)(\v x-\v\mu)\T\bigr].$$
Independencia implica covarianza 0, pero **no al revés**: con $x\sim\N(0,1)$ e $y=x^2$, la covarianza es 0 y la dependencia, total.`],
    ['Definición', 'Gaussiana multivariante', R`$$\N(\v x\mid\v\mu,\v\Sigma)=\frac{\exp\!\bigl(-\tfrac12(\v x-\v\mu)\T\v\Sigma^{-1}(\v x-\v\mu)\bigr)}{(2\pi)^{D/2}\,|\v\Sigma|^{1/2}}$$
Sus curvas de nivel son elipses cuyos ejes son los autovectores de $\v\Sigma$.`],
    ['Propiedad', 'Condicionar conserva la forma', R`La condicional de una gaussiana es otra gaussiana:
$$\begin{aligned}\cB{\v\mu_{x\mid y}}&=\v\mu_x+\v\Sigma_{xy}\v\Sigma_{yy}^{-1}(\v y-\v\mu_y)\\\cB{\v\Sigma_{x\mid y}}&=\v\Sigma_{xx}-\v\Sigma_{xy}\v\Sigma_{yy}^{-1}\v\Sigma_{yx}\end{aligned}$$
Es el motor de los procesos gaussianos y del filtro de Kalman.`],
    ['Propiedad', 'Familias conjugadas', R`Con una a priori conjugada, la posterior se queda en la misma familia y actualizar es sumar:
$$\text{Beta}(\alpha,\beta)\ \xrightarrow{\ h\text{ caras},\,t\text{ cruces}\ }\ \text{Beta}(\alpha+h,\,\beta+t).$$`]],
  pt: 'Cómo cambia la covarianza al aplicar una matriz', proof: [
    ['Sea $\\boldsymbol y=\\boldsymbol A\\boldsymbol x+\\boldsymbol b$. La media es lineal.', R`\E[\v y]=\v A\,\E[\v x]+\v b=\v A\v\mu+\v b`],
    ['Al restar la media, el desplazamiento $\\boldsymbol b$ desaparece.', R`\v y-\E[\v y]=\v A(\v x-\v\mu)`],
    ['Mete esto en la definición de covarianza y saca $\\boldsymbol A$ de la esperanza.', R`\V[\v y]=\E\bigl[\v A(\v x-\v\mu)(\v x-\v\mu)\T\v A\T\bigr]=\v A\v\Sigma\v A\T`],
    ['Así se fabrican muestras de cualquier gaussiana: factoriza $\\boldsymbol\\Sigma=\\boldsymbol L\\boldsymbol L^\\top$ (Cholesky) y transforma ruido estándar.', R`\v z\sim\N(\v 0,\v I)\ \Rightarrow\ \v\mu+\v L\v z\sim\N(\v\mu,\v\Sigma)`]],
  ml: 'Un clasificador estima $p(y\\mid\\boldsymbol x)$; un modelo generativo, $p(\\boldsymbol x)$. Y los autocodificadores variacionales toman muestras con el mismo truco, $\\boldsymbol\\mu+\\boldsymbol L\\boldsymbol z$.',
  code: `import numpy as np

# Bayes: 2 % de enfermos, sensibilidad 95 %, especificidad 90 %
pE, sens, esp = 0.02, 0.95, 0.90
post = sens * pE / (sens * pE + (1 - esp) * (1 - pE))
print("p(E | +)     =", round(post, 4))

# Muestras de una gaussiana con Cholesky
rng = np.random.default_rng(0)
S = np.array([[1.96, 1.12], [1.12, 1.0]])
X = rng.standard_normal((100_000, 2)) @ np.linalg.cholesky(S).T
print("Σ estimada   =", np.cov(X.T).round(2).tolist())

# Condicional p(x2 | x1 = 1.2): fórmula y simulación
cerca = X[np.abs(X[:, 0] - 1.2) < 0.05, 1]
print("media, var   =", round(1.12 / 1.96 * 1.2, 3), round(1 - 1.12**2 / 1.96, 3))
print("simulación   =", round(cerca.mean(), 3), round(cerca.var(), 3))`,
  quiz: [['Covarianza cero entre $x$ e $y$ significa que…', ['son independientes', 'no tienen relación lineal', 'una de las dos es constante'], 1, 'Puede quedar una dependencia no lineal, como $y=x^2$.'], ['Una enfermedad se vuelve más rara y la prueba no cambia. La probabilidad de estar enfermo tras un positivo…', ['sube', 'no cambia', 'baja'], 2, 'Baja la a priori $p(E)$, y con ella la posterior: los falsos positivos dominan.'], ['Si $\\V[\\boldsymbol x]=\\boldsymbol\\Sigma$, ¿cuál es la covarianza de $2\\boldsymbol x+\\boldsymbol b$?', ['$4\\boldsymbol\\Sigma$', '$2\\boldsymbol\\Sigma$', '$2\\boldsymbol\\Sigma+\\boldsymbol b$'], 0, '$\\boldsymbol A=2\\boldsymbol I$ aparece dos veces en $\\boldsymbol A\\boldsymbol\\Sigma\\boldsymbol A^\\top$, y $\\boldsymbol b$ no afecta.']],
  gen: () => { const a = pick([1, 2, 5, 10, 20]), s = pick([80, 90, 95, 99]), e = pick([80, 90, 95, 98]), A = a / 100, S = s / 100, F = (100 - e) / 100, v = S * A / (S * A + F * (1 - A)); return { q: R`El $${a}\,\%$ de los correos es spam. El filtro marca el $${s}\,\%$ del spam y, por error, el $${100 - e}\,\%$ de los correos buenos. Un correo ha sido marcado: ¿qué **porcentaje** de probabilidad tiene de ser spam?`, a: 100 * v, t: .6, s: R`$p(S\mid M)=\dfrac{${S}\cdot${A}}{${S}\cdot${A}+${F}\cdot${nf(1 - A)}}=\dfrac{${nf(S * A, 4)}}{${nf(S * A + F * (1 - A), 4)}}\approx${nf(100 * v, 1)}\,\%$.` }; },
  book: 'capítulo 6, páginas 172 a 224' },

{ id: 'optimizacion', n: 'Optimización', s: 'Optimización', part: 1, f: R`\cB{\v x_{i+1}}=\v x_i-\cC{\gamma_i}\,\cA{\nabla f(\v x_i)\T}`, q: 'Entrenar un modelo es bajar una montaña con niebla: solo sientes la pendiente bajo tus pies.',
  sims: [{ k: 'descenso', t: 'Descenso por gradiente', d: 'Arrastra el punto dorado para elegir la salida y pulsa Correr. La flecha oscura es $-\\nabla f$.', g: ['En el valle alargado, haz que el método diverja.', 'En el valle alargado, llega al mínimo en 60 pasos o menos.', 'Con dos mínimos, sal con $x>0$ y acaba en el mínimo de la izquierda.', 'Escapa del punto de silla.'] },
    { k: 'lagrange', t: 'Optimizar con una restricción', d: 'Busca el punto del círculo azul más cercano a $\\boldsymbol c$. Arrastra el punto azul y también $\\boldsymbol c$.', g: ['Encuentra el mínimo: los dos gradientes paralelos.', 'Encuentra el máximo sobre el círculo.', 'Mete $\\boldsymbol c$ dentro del círculo y vuelve al mínimo: $\\lambda$ cambia de signo.'] }],
  ideas: [
    ['Algoritmo', 'Descenso con momento', R`El paso guarda memoria del anterior:
$$\begin{aligned}\Delta\v x_i&=\alpha\,\Delta\v x_{i-1}-\cC{\gamma}\,\cA{\nabla f(\v x_i)\T}\\\v x_{i+1}&=\v x_i+\Delta\v x_i\end{aligned}$$
Con $\alpha=0$ es el descenso clásico. El momento amortigua el zigzag en valles alargados.`],
    ['Algoritmo', 'Gradiente estocástico', R`Si $L(\v\theta)=\sum_{n=1}^{N}L_n(\v\theta)$, basta un minilote $\mathcal B$ para estimar la dirección:
$$\E\Bigl[\tfrac{N}{|\mathcal B|}\sum_{n\in\mathcal B}\nabla L_n\Bigr]=\nabla L.$$
Es ruidoso pero insesgado, y mucho más barato por paso.`],
    ['Definición', 'Convexidad', R`$f$ es convexa si la cuerda nunca queda por debajo de la curva, para $\theta\in[0,1]$:
$$f(\theta\v x+(1-\theta)\v y)\le\theta f(\v x)+(1-\theta)f(\v y).$$
Con dos derivadas, equivale a $\v H\succeq0$. Entonces todo mínimo local es **global**.`],
    ['Teorema', 'Condiciones de Lagrange y KKT', R`Para $\min f(\v x)$ con $g(\v x)\le0$, el lagrangiano es $\mathfrak L=f+\lambda g$. En el óptimo de un problema regular:
$$\begin{aligned}&\nabla f+\lambda\nabla g=\v 0&&\lambda\ge0\\&g(\v x)\le0&&\lambda\,g(\v x)=0\end{aligned}$$
O la restricción aprieta, o su $\lambda$ es 0. Con igualdad, $\lambda$ puede tener cualquier signo.`]],
  pt: 'Por qué el gradiente negativo, y cuánto avanzar', proof: [
    ['Da un paso pequeño en una dirección $\\boldsymbol d$ de longitud 1.', R`f(\v x+\gamma\v d)\approx f(\v x)+\gamma\,\nabla f\,\v d`],
    ['Cauchy–Schwarz limita cuánto puede bajar, y el límite se alcanza justo en contra del gradiente.', R`\nabla f\,\v d\ge-\norm{\nabla f}\quad\text{con igualdad si}\quad\v d=-\frac{\nabla f\T}{\norm{\nabla f}}`],
    ['¿Y el tamaño del paso? En una parábola de curvatura $\\lambda$, cada paso multiplica la distancia al mínimo por un factor fijo.', R`f=\tfrac{\lambda}{2}x^2\ \Rightarrow\ x_{i+1}=(1-\gamma\lambda)\,x_i`],
    ['Solo converge si ese factor es menor que 1 en tamaño. Manda la mayor curvatura.', R`|1-\gamma\lambda|<1\iff0<\gamma<\frac{2}{\lambda_{\max}}`],
    ['En el valle del simulador $\\lambda_{\\max}=10$: por encima de $\\gamma=0.2$ diverge. Y cuanto más distintas son las curvaturas, más lento es.', R`\kappa=\frac{\lambda_{\max}}{\lambda_{\min}}=\frac{10}{1}=10`]],
  ml: 'Adam, RMSProp y compañía son este mismo paso con una tasa propia para cada parámetro. Los multiplicadores de Lagrange reaparecen en PCA y en SVM.',
  code: `import numpy as np

grad = lambda x: np.array([x[0], 10 * x[1]])   # f = (x² + 10y²)/2

def descenso(gamma, alpha=0.0, max_it=2000):
    x, v = np.array([-3.4, 1.1]), np.zeros(2)
    for i in range(1, max_it + 1):
        v = alpha * v - gamma * grad(x)
        x = x + v
        if np.linalg.norm(x) > 1e3:
            return f"diverge en el paso {i}"
        if np.linalg.norm(grad(x)) < 1e-6 and np.linalg.norm(v) < 1e-6:
            return f"converge en {i} pasos"

for g, a in [(0.01, 0), (0.10, 0), (0.18, 0), (0.21, 0), (0.10, 0.5)]:
    print(f"γ = {g:.2f}, α = {a:.1f}:", descenso(g, a))`,
  quiz: [['El error sube en cada iteración. Lo primero que pruebas es…', ['bajar la tasa de aprendizaje', 'hacer más iteraciones', 'cambiar el punto inicial'], 0, 'Es el síntoma de $\\gamma>2/\\lambda_{\\max}$.'], ['Una función convexa y derivable tiene $\\nabla f(\\boldsymbol x)=\\boldsymbol0$. Entonces $\\boldsymbol x$ es…', ['un punto de silla', 'un mínimo local que quizá no sea global', 'un mínimo global'], 2, 'En funciones convexas, gradiente nulo basta.'], ['En KKT, $\\lambda=0$ para una restricción indica que…', ['el problema no tiene solución', 'quitarla no cambiaría la condición de óptimo', 'la restricción se incumple'], 1, 'No empuja: es lo que pasa con los puntos que no son vectores soporte en una SVM.']],
  gen: () => { const a = pick([1, 2, 3, 4]), g = pick([.05, .1, .2]), x = nz(-5, 5), c = ri(-3, 3), d = 2 * a * (x - c), v = x - g * d; return { q: R`Da un paso de descenso sobre $f(x)=${a === 1 ? '' : a}(x${c > 0 ? '-' + c : c < 0 ? '+' + -c : ''})^2$ desde $x_0=${x}$ con $\gamma=${g}$. ¿Cuánto vale $x_1$?`, a: v, t: .011, s: R`$f'(x_0)=${2 * a}\cdot(${x - c})=${d}$, luego $x_1=${x}-${g}\cdot${paren(d)}=${nf(v)}$.` }; },
  book: 'capítulo 7, páginas 225 a 248' },

{ id: 'verosimilitud', n: 'Cuando los modelos ven datos', s: 'Verosimilitud', part: 2, use: 'Probabilidad y Optimización', f: R`\cB{\v\theta_{\text{MAP}}}=\arg\max_{\v\theta}\ \cA{\log p(\mathcal D\mid\v\theta)}+\cC{\log p(\v\theta)}`, q: 'Aprender es elegir los parámetros que mejor explican lo que viste, sin olvidar lo que aún no has visto.',
  sims: [{ k: 'verosimil', t: 'Ajusta una gaussiana a mano', d: 'Mueve $\\mu$ y $\\sigma$ para que las barras rojas sean, juntas, lo más altas posible.', g: ['Llega al máximo con los deslizadores, sin el botón.', 'Arrastra los datos hasta que $\\sigma_{\\text{ML}}<1$.'] },
    { k: 'moneda', t: 'Una moneda y tus creencias', d: 'Has visto 3 caras de 3. ¿La moneda siempre cae en cara? Compara la máxima verosimilitud con la posterior.', g: ['Elige una a priori con la que MAP y máxima verosimilitud coincidan.', 'Con más de 20 lanzamientos, haz que difieran menos de 0.01.'] }],
  ideas: [
    ['Principio', 'Riesgo empírico', R`Quieres poco error en datos nuevos, pero solo puedes medirlo en los tuyos:
$$\underbrace{\E_{\v x,y}\bigl[\ell(y,f(\v x))\bigr]}_{\text{riesgo verdadero}}\approx\underbrace{\frac1N\sum_{n=1}^{N}\ell\bigl(y_n,f(\v x_n,\v\theta)\bigr)}_{\text{riesgo empírico}}$$
Por eso se reservan datos de prueba o se usa validación cruzada.`],
    ['Definición', 'Máxima verosimilitud', R`Con datos independientes, se minimiza el logaritmo negativo:
$$\cA{\v\theta_{\text{ML}}}=\arg\min_{\v\theta}-\sum_{n=1}^{N}\log p(y_n\mid\v x_n,\v\theta).$$
Con ruido gaussiano sale el error cuadrático; con una Bernoulli, la entropía cruzada.`],
    ['Definición', 'Máximo a posteriori', R`La a priori se suma como una penalización:
$$-\log p(\v\theta\mid\mathcal D)=\cA{-\log p(\mathcal D\mid\v\theta)}\,\cC{-\log p(\v\theta)}+c.$$
Una a priori gaussiana es la penalización de Ridge; una de Laplace, la de LASSO.`],
    ['Definición', 'Inferencia bayesiana', R`En vez de un solo $\v\theta$, usa todos, cada uno con su peso:
$$p(y_*\mid\v x_*,\mathcal D)=\int p(y_*\mid\v x_*,\v\theta)\,\cB{p(\v\theta\mid\mathcal D)}\,\mathrm d\v\theta.$$`]],
  pt: 'La media y la varianza de máxima verosimilitud', proof: [
    ['Escribe la log-verosimilitud de $N$ datos gaussianos independientes.', R`\ell(\mu,\sigma^2)=-\frac N2\log(2\pi\sigma^2)-\frac{1}{2\sigma^2}\sum_{n=1}^{N}(x_n-\mu)^2`],
    ['Deriva respecto a $\\mu$ e iguala a 0.', R`\frac{\partial\ell}{\partial\mu}=\frac{1}{\sigma^2}\sum_n(x_n-\mu)=0\ \Rightarrow\ \cA{\mu_{\text{ML}}}=\frac1N\sum_nx_n`],
    ['Deriva respecto a $\\sigma^2$ e iguala a 0.', R`\frac{\partial\ell}{\partial\sigma^2}=-\frac{N}{2\sigma^2}+\frac{1}{2\sigma^4}\sum_n(x_n-\mu)^2=0`],
    ['Despeja: es la varianza que divide entre $N$.', R`\cB{\sigma^2_{\text{ML}}}=\frac1N\sum_n(x_n-\mu_{\text{ML}})^2`],
    ['Ojo: está sesgada hacia abajo, porque usa la media estimada con los mismos datos. Por eso existe la versión con $N-1$.', R`\E[\sigma^2_{\text{ML}}]=\frac{N-1}{N}\,\sigma^2`]],
  ml: 'La función de pérdida de casi cualquier red es una log-verosimilitud negativa, y el `weight_decay` del optimizador hace el papel de una a priori gaussiana.',
  code: `import numpy as np

x = np.array([-0.6, 0.3, 0.9, 1.2, 1.7, 2.1, 2.9, 3.6])
mu, s2 = x.mean(), x.var()               # np.var divide entre N
print("μ_ML, σ²_ML  =", round(mu, 4), round(s2, 4))

nll = lambda m, v: 0.5 * np.sum(np.log(2*np.pi*v) + (x - m)**2 / v)
print("NLL óptima   =", round(nll(mu, s2), 4))
print("NLL (1, 1)   =", round(nll(1, 1), 4))

# El sesgo de la varianza, por simulación (σ² = 1, N = 5)
r = np.random.default_rng(1).standard_normal((200_000, 5))
print("E[σ²_ML]     =", round(r.var(axis=1).mean(), 3), "  teoría: 0.8")`,
  quiz: [['Minimizar el error cuadrático equivale a máxima verosimilitud si el ruido es…', ['uniforme', 'gaussiano de varianza constante', 'de Laplace'], 1, 'El cuadrado está en el exponente de la gaussiana. Con ruido de Laplace saldría el valor absoluto.'], ['Con muchísimos datos, MAP y máxima verosimilitud…', ['tienden a coincidir', 'se separan cada vez más', 'dan siempre 0.5'], 0, 'La verosimilitud crece con $N$ y la a priori no, siempre que no dé probabilidad 0 al valor verdadero.'], ['Error de entrenamiento casi 0 y error de prueba alto: hay…', ['subajuste', 'un modelo perfecto', 'sobreajuste'], 2, 'El modelo memorizó los datos, ruido incluido.']],
  gen: () => { const m = ri(1, 8), d = pick([[-2, -1, 1, 2], [-3, 0, 1, 2], [-3, -1, 1, 3], [-1, -1, 0, 2], [-4, 0, 1, 3]]), x = d.map(v => v + m), v = d.reduce((s, q) => s + q * q, 0) / 4; return { q: R`Observas $${x.join(',\\ ')}$. Supón una gaussiana: ¿cuánto vale $\sigma^2_{\text{ML}}$?`, a: v, t: .011, s: R`$\mu_{\text{ML}}=${m}$ y $\sigma^2_{\text{ML}}=\tfrac14(${d.map(q => paren(q) + '^2').join('+')})=${nf(v)}$. Se divide entre $N=4$, no entre 3.` }; },
  book: 'capítulo 8, páginas 251 a 288' },

{ id: 'regresion', n: 'Regresión lineal', s: 'Regresión', part: 2, use: 'Álgebra, Geometría y Probabilidad', f: R`\cA{\v\theta_{\text{ML}}}=(\v\Phi\T\v\Phi)^{-1}\v\Phi\T\cC{\v y}`, q: 'Cuatro miradas al mismo problema: mínimos cuadrados, proyección, verosimilitud y Bayes.',
  sims: [{ k: 'polinomio', t: 'Ajusta, sobreajusta y corrige', d: 'Doce puntos con ruido y un polinomio. Sube el grado y compara los dos errores.', g: ['Encuentra el grado con menor error de prueba.', 'Sobreajusta: error de prueba más del doble que el de entrenamiento, con un grado mayor que el óptimo.', 'Deja el grado en 10 y dómalo con $\\lambda$: error de prueba menor que 0.3.'] },
    { k: 'bayesreg', t: 'Una regresión que sabe lo que ignora', d: 'La versión bayesiana no da una curva, sino todas las plausibles.', g: ['Borra los datos y mira solo la a priori.', 'Añade puntos hasta que la función esté clara también en los extremos.'] }],
  ideas: [
    ['Modelo', 'Lineal en los parámetros', R`$$y=\v\phi(\v x)\T\cA{\v\theta}+\epsilon,\qquad\epsilon\sim\N(0,\sigma^2).$$
Las características $\v\phi$ pueden ser no lineales, como $[1,x,x^2,\dots]$. Lo lineal es $\v\theta$. La matriz de diseño $\v\Phi\in\R^{N\times K}$ tiene una fila por dato.`],
    ['Teorema', 'Ecuaciones normales', R`Si $\operatorname{rk}(\v\Phi)=K$, el mínimo de $\norm{\v y-\v\Phi\v\theta}^2$ es único:
$$\v\Phi\T\v\Phi\,\cA{\v\theta}=\v\Phi\T\cC{\v y}.$$
En geometría: $\v\Phi\v\theta_{\text{ML}}$ es la **proyección ortogonal** de $\v y$ sobre las columnas de $\v\Phi$.`],
    ['Propiedad', 'Regularización', R`Con a priori $\v\theta\sim\N(\v 0,b^2\v I)$:
$$\v\theta_{\text{MAP}}=\Bigl(\v\Phi\T\v\Phi+\frac{\sigma^2}{b^2}\v I\Bigr)^{-1}\v\Phi\T\v y.$$
Es Ridge con $\lambda=\sigma^2/b^2$. Además, con $\lambda>0$ la inversa existe siempre.`],
    ['Teorema', 'Posterior de los pesos', R`Con a priori $\N(\v m_0,\v S_0)$, la posterior es $\N(\v m_N,\v S_N)$:
$$\begin{aligned}\v S_N&=(\v S_0^{-1}+\sigma^{-2}\v\Phi\T\v\Phi)^{-1}\\\v m_N&=\v S_N(\v S_0^{-1}\v m_0+\sigma^{-2}\v\Phi\T\v y)\end{aligned}$$
Predicción: $\N\bigl(\v\phi_*\T\v m_N,\ \v\phi_*\T\v S_N\v\phi_*+\sigma^2\bigr)$.`]],
  pt: 'Las ecuaciones normales, con derivadas y sin ellas', proof: [
    ['Desarrolla el error cuadrático.', R`E(\v\theta)=\norm{\v y-\v\Phi\v\theta}^2=\v y\T\v y-2\v y\T\v\Phi\v\theta+\v\theta\T\v\Phi\T\v\Phi\v\theta`],
    ['Deriva con las dos primeras fórmulas del módulo de cálculo.', R`\frac{\mathrm dE}{\mathrm d\v\theta}=-2\v y\T\v\Phi+2\v\theta\T\v\Phi\T\v\Phi`],
    ['Iguala a cero y traspón.', R`\v\Phi\T\v\Phi\,\v\theta=\v\Phi\T\v y`],
    ['Es un mínimo porque la hessiana es semidefinida positiva: el problema es convexo.', R`\v H=2\v\Phi\T\v\Phi,\qquad\v v\T\v H\v v=2\norm{\v\Phi\v v}^2\ge0`],
    ['Sin derivadas: el residuo del punto más cercano es ortogonal a todas las columnas. Es la misma ecuación.', R`\v\Phi\T(\v y-\v\Phi\v\theta)=\v 0`]],
  ml: 'Es la línea base de cualquier problema numérico. La última capa de una red con pérdida cuadrática es una regresión lineal sobre características aprendidas.',
  code: `import numpy as np

rng = np.random.default_rng(3)
f = lambda x: 0.9 * np.sin(3.1 * x)
x, xt = np.linspace(-.95, .95, 12), rng.uniform(-.95, .95, 500)
y, yt = f(x) + .2 * rng.normal(size=12), f(xt) + .2 * rng.normal(size=500)

def ajuste(grado, lam=0.0):
    F, Ft = np.vander(x, grado + 1), np.vander(xt, grado + 1)
    # Ridge como mínimos cuadrados ampliados: más estable que invertir
    A = np.vstack([F, np.sqrt(lam) * np.eye(grado + 1)])
    th = np.linalg.lstsq(A, np.r_[y, np.zeros(grado + 1)], rcond=None)[0]
    rmse = lambda F, y: np.sqrt(np.mean((F @ th - y) ** 2))
    return rmse(F, y), rmse(Ft, yt)

print("grado  λ      entrena  prueba")
for g, l in [(1, 0), (3, 0), (10, 0), (10, 0.01)]:
    print(f"{g:>5}  {l:<5}  {ajuste(g, l)[0]:.3f}    {ajuste(g, l)[1]:.3f}")`,
  quiz: [['¿Cuál de estos modelos es regresión lineal?', ['$y=\\theta_0e^{\\theta_1x}$', '$y=\\sin(\\theta_1x)$', '$y=\\theta_0+\\theta_1x^2$'], 2, 'Es lineal en $\\boldsymbol\\theta$, aunque la curva no sea una recta.'], ['Dos columnas de $\\boldsymbol\\Phi$ son idénticas. Sin regularizar…', ['hay infinitas soluciones óptimas', 'no hay ninguna solución', 'la solución es $\\boldsymbol\\theta=\\boldsymbol 0$'], 0, '$\\boldsymbol\\Phi^\\top\\boldsymbol\\Phi$ deja de ser invertible: puedes repartir el peso entre las dos columnas como quieras.'], ['Al subir el grado del polinomio, el error de entrenamiento óptimo…', ['siempre sube', 'nunca sube', 'baja y luego sube'], 1, 'El grado mayor contiene al menor. El que baja y luego suele subir es el de prueba.']],
  gen: () => { const x = [ri(1, 3), ri(1, 4), ri(2, 5)], y = x.map(v => 2 * v + ri(-2, 3)), a = x.reduce((s, v, i) => s + v * y[i], 0), b = x.reduce((s, v) => s + v * v, 0); return { q: R`Ajusta $y=\theta x$, sin término constante, a los puntos $${x.map((v, i) => `(${v},\\,${y[i]})`).join(',\\ ')}$. ¿Cuánto vale $\theta_{\text{ML}}$?`, a: a / b, t: .011, s: R`$\theta=\dfrac{\sum x_ny_n}{\sum x_n^2}=\dfrac{${x.map((v, i) => `${v}\\cdot${paren(y[i])}`).join('+')}}{${x.map(v => v + '^2').join('+')}}=\dfrac{${a}}{${b}}=${nf(a / b)}$.` }; },
  book: 'capítulo 9, páginas 289 a 316' },

{ id: 'pca', n: 'PCA', s: 'PCA', part: 2, use: 'Autovalores, Geometría y Optimización', f: R`\v S\,\cB{\v b_m}=\cC{\lambda_m}\,\cB{\v b_m}`, q: 'Resumir muchas variables en pocas, perdiendo lo menos posible. La respuesta son autovectores.',
  sims: [{ k: 'pca', t: 'Busca la mejor dirección', d: 'Arrastra la punta roja. Los puntos rojos son las sombras de los datos: busca que queden lo más separadas posible.', g: ['Encuentra a mano la dirección de máxima varianza.', 'Encuentra la peor dirección.', 'Con los datos redondos, comprueba que ni la mejor dirección llega al 60 %.'] }],
  ideas: [
    ['Planteamiento', 'Codificar y decodificar', R`Con datos centrados y $\v B\in\R^{D\times M}$ de columnas ortonormales:
$$\underbrace{\cA{\v z_n}=\v B\T\v x_n}_{\text{código, }M\text{ números}},\qquad\underbrace{\cB{\tilde{\v x}_n}=\v B\v z_n}_{\text{reconstrucción}}.$$`],
    ['Teorema', 'Máxima varianza', R`La varianza proyectada sobre $\v b$ unitario es $\v b\T\v S\v b$, con
$$\v S=\frac1N\sum_{n=1}^{N}\v x_n\v x_n\T.$$
Las $M$ mejores direcciones son los autovectores de $\v S$ con mayor autovalor, y la varianza que capturan es $\sum_{m=1}^{M}\lambda_m$.`],
    ['Teorema', 'Mínimo error', R`La misma $\v B$ minimiza el error de reconstrucción:
$$\frac1N\sum_{n=1}^{N}\norm{\v x_n-\tilde{\v x}_n}^2=\sum_{j=M+1}^{D}\lambda_j.$$
Ganar varianza y perder error son el mismo problema, por Pitágoras.`],
    ['Método', 'PCA en la práctica', R`Centra cada columna, divide entre su desviación típica si las unidades son distintas, y usa la SVD de los datos:
$$\v X=\v U\v\Sigma\v V\T\in\R^{D\times N}\ \Rightarrow\ \v B=\v U_{[:,1:M]},\quad\lambda_m=\frac{\sigma_m^2}{N}.$$`]],
  pt: 'La mejor dirección es un autovector', proof: [
    ['La varianza de las proyecciones es una forma cuadrática.', R`V=\frac1N\sum_n(\cB{\v b}\T\v x_n)^2=\cB{\v b}\T\v S\cB{\v b}`],
    ['Sin límite crecería con la longitud de $\\boldsymbol b$, así que se fija en 1.', R`\max_{\v b}\ \v b\T\v S\v b\quad\text{con}\quad\v b\T\v b=1`],
    ['Lagrangiano.', R`\mathfrak L(\v b,\lambda)=\v b\T\v S\v b+\cC{\lambda}(1-\v b\T\v b)`],
    ['Derivar e igualar a cero deja la ecuación de autovectores.', R`2\v b\T\v S-2\lambda\v b\T=\v 0\T\ \Rightarrow\ \v S\cB{\v b}=\cC{\lambda}\cB{\v b}`],
    ['¿Cuál de ellos? La varianza es el propio autovalor: elige el mayor.', R`V=\v b\T\v S\v b=\lambda\,\v b\T\v b=\cC{\lambda}`]],
  ml: 'Se usa para visualizar datos de muchas dimensiones, quitar ruido y acelerar otros modelos. Un autocodificador lineal con error cuadrático aprende el mismo subespacio.',
  code: `import numpy as np

rng = np.random.default_rng(0)
Z = rng.normal(size=(300, 2)) * [3.0, 1.0]           # 2 factores ocultos
W = np.linalg.qr(rng.normal(size=(5, 2)))[0]
X = Z @ W.T + 0.2 * rng.normal(size=(300, 5))        # 5 variables

Xc = X - X.mean(axis=0)
U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
lam = s**2 / len(X)
print("λ             =", lam.round(3))
print("% acumulado   =", (100 * lam.cumsum() / lam.sum()).round(1))

B = Vt[:2].T
error = np.mean(np.sum((Xc - Xc @ B @ B.T)**2, axis=1))
print("error con M=2 =", round(error, 4))
print("λ3+λ4+λ5      =", round(lam[2:].sum(), 4))`,
  quiz: [['Mides altura en milímetros y peso en kilos. Antes de PCA conviene…', ['estandarizar las variables', 'pasar el peso a toneladas', 'nada, PCA no depende de las unidades'], 0, 'Si no, la altura domina solo porque sus números son más grandes.'], ['Las componentes principales son entre sí…', ['paralelas', 'estadísticamente independientes siempre', 'ortogonales'], 2, 'Son autovectores de una matriz simétrica. Las proyecciones quedan incorreladas; la independencia exige más, como datos gaussianos.'], ['Los autovalores son 6, 3 y 1. ¿Qué error medio queda si conservas 2 componentes?', ['9', '1', '3'], 1, 'La suma de los autovalores descartados.']],
  gen: () => { const l = [ri(8, 20), ri(3, 7), ri(1, 3), 1], M = pick([1, 2]), T = l.reduce((a, b) => a + b), k = l.slice(0, M).reduce((a, b) => a + b), v = 100 * k / T; return { q: R`La covarianza tiene autovalores $${l.join(',\\ ')}$. ¿Qué **porcentaje** de la varianza conservas con ${M === 1 ? 'la primera componente' : 'las dos primeras componentes'}?`, a: v, t: .6, s: R`$\dfrac{${l.slice(0, M).join('+')}}{${l.join('+')}}=\dfrac{${k}}{${T}}\approx${nf(v, 1)}\,\%$.` }; },
  book: 'capítulo 10, páginas 317 a 347' },

{ id: 'mezclas', n: 'Mezclas gaussianas y EM', s: 'Mezclas y EM', part: 2, use: 'Probabilidad y Optimización', f: R`p(\v x)=\sum_{k=1}^{K}\cC{\pi_k}\,\N(\v x\mid\cA{\v\mu_k},\cB{\v\Sigma_k})`, q: 'Si no sabes a qué grupo pertenece cada punto, repártelo entre todos y corrige. Después, repite.',
  sims: [{ k: 'em', t: 'El algoritmo EM, paso a paso', d: 'El paso E colorea los puntos según quién los explica mejor. El paso M mueve las gaussianas. También puedes arrastrar los centros.', g: ['Haz converger $K=3$.', 'Haz converger $K=2$ y $K=4$, y compara sus log-verosimilitudes.'] }],
  ideas: [
    ['Modelo', 'Mezcla de gaussianas', R`$$p(\v x\mid\v\theta)=\sum_{k=1}^{K}\cC{\pi_k}\,\N(\v x\mid\cA{\v\mu_k},\cB{\v\Sigma_k}),$$
$$0\le\pi_k\le1,\qquad\sum_k\pi_k=1.$$
Con suficientes componentes puede aproximar casi cualquier densidad.`],
    ['Definición', 'Responsabilidad', R`La probabilidad de que el grupo $k$ haya generado $\v x_n$, por Bayes:
$$r_{nk}=\frac{\pi_k\,\N(\v x_n\mid\v\mu_k,\v\Sigma_k)}{\sum_{j}\pi_j\,\N(\v x_n\mid\v\mu_j,\v\Sigma_j)}.$$
Es una asignación blanda: cada fila suma 1.`],
    ['Algoritmo', 'Paso M', R`Con $N_k=\sum_nr_{nk}$, son medias ponderadas:
$$\begin{aligned}\v\mu_k&=\frac1{N_k}\sum_nr_{nk}\v x_n,\qquad\pi_k=\frac{N_k}{N}\\\v\Sigma_k&=\frac1{N_k}\sum_nr_{nk}(\v x_n-\v\mu_k)(\v x_n-\v\mu_k)\T\end{aligned}$$`],
    ['Propiedad', 'Lo que EM garantiza', R`La log-verosimilitud **nunca baja** de una iteración a otra:
$$\log p(\v X\mid\v\theta^{(t+1)})\ge\log p(\v X\mid\v\theta^{(t)}).$$
No garantiza el máximo global. Prueba varios inicios y vigila que ninguna $\v\Sigma_k$ se encoja sobre un solo punto.`]],
  pt: 'Por qué la media se actualiza así', proof: [
    ['La log-verosimilitud tiene una suma dentro del logaritmo, y por eso no hay fórmula directa.', R`\mathcal L=\sum_{n=1}^{N}\log\sum_{k=1}^{K}\pi_k\,\N(\v x_n\mid\v\mu_k,\v\Sigma_k)`],
    ['Deriva respecto a $\\boldsymbol\\mu_k$. La derivada del logaritmo pone la mezcla entera en el denominador.', R`\frac{\partial\mathcal L}{\partial\v\mu_k}=\sum_n\frac{\pi_k\,\N(\v x_n\mid\v\mu_k,\v\Sigma_k)}{\sum_j\pi_j\,\N(\v x_n\mid\v\mu_j,\v\Sigma_j)}\,(\v x_n-\v\mu_k)\T\v\Sigma_k^{-1}`],
    ['La fracción es justo la responsabilidad.', R`\sum_nr_{nk}\,(\v x_n-\v\mu_k)\T\v\Sigma_k^{-1}=\v 0\T`],
    ['Multiplica por $\\boldsymbol\\Sigma_k$ y despeja.', R`\cA{\v\mu_k}=\frac{\sum_nr_{nk}\v x_n}{\sum_nr_{nk}}`],
    ['No está resuelto: $r_{nk}$ depende de $\\boldsymbol\\mu_k$. EM rompe el círculo fijando una cosa mientras calcula la otra.', R`\text{E: }\v\theta\mapsto r_{nk}\qquad\text{M: }r_{nk}\mapsto\v\theta`]],
  ml: 'K-means es un caso límite: covarianzas $\\epsilon\\boldsymbol I$ con $\\epsilon\\to0$, donde las responsabilidades pasan a ser 0 o 1. La idea de variable oculta continúa en los autocodificadores variacionales.',
  code: `import numpy as np

rng = np.random.default_rng(4)
x = np.r_[rng.normal(-2, .6, 150), rng.normal(1.5, 1., 250)]
N = lambda x, m, v: np.exp(-(x - m)**2 / (2*v)) / np.sqrt(2*np.pi*v)

pi, mu, v = np.array([.5, .5]), np.array([-1., 0.]), np.array([1., 1.])
L = []
for it in range(200):
    d = pi * N(x[:, None], mu, v)                 # N × K
    L.append(np.log(d.sum(axis=1)).sum())
    if it and L[-1] - L[-2] < 1e-6: break
    r = d / d.sum(axis=1, keepdims=True)          # paso E
    Nk = r.sum(axis=0)                            # paso M
    mu = r.T @ x / Nk
    v = (r * (x[:, None] - mu)**2).sum(axis=0) / Nk
    pi = Nk / len(x)

print("iteraciones =", it)
print("π =", pi.round(3), " μ =", mu.round(3), " σ =", np.sqrt(v).round(3))
print("¿L nunca baja? =", bool(np.all(np.diff(L) > -1e-9)))`,
  quiz: [['¿Qué calcula el paso E?', ['Las medias y las covarianzas', 'Las responsabilidades $r_{nk}$', 'El número óptimo de grupos'], 1, 'Las medias, covarianzas y pesos se calculan en el paso M. El número $K$ lo eliges tú.'], ['Ejecutas EM dos veces y salen grupos distintos. Lo más probable es que…', ['haya un error en el código', 'los datos no sean gaussianos', 'cada inicio llegara a un máximo local distinto'], 2, 'Compara las log-verosimilitudes y quédate con la mayor.'], ['¿Puedes elegir $K$ maximizando la verosimilitud de entrenamiento?', ['No: casi siempre prefiere más componentes', 'Sí, es su uso principal', 'Solo si los grupos son redondos'], 0, 'Añadir componentes no empeora el máximo. Usa BIC, AIC o validación.']],
  gen: () => { const p = pick([.3, .4, .5, .6, .7]), a = pick([.1, .2, .3, .4]), b = pick([.05, .15, .25, .35]), v = p * a / (p * a + (1 - p) * b), q = +(1 - p).toFixed(1); return { q: R`Dos gaussianas con $\pi_1=${p}$ y $\pi_2=${q}$. Para un punto $x$, sus densidades son $\N_1(x)=${a}$ y $\N_2(x)=${b}$. ¿Cuánto vale la responsabilidad $r_1$?`, a: v, t: .011, s: R`$r_1=\dfrac{${p}\cdot${a}}{${p}\cdot${a}+${q}\cdot${b}}=\dfrac{${nf(p * a, 3)}}{${nf(p * a + q * b, 3)}}\approx${nf(v)}$.` }; },
  book: 'capítulo 11, páginas 348 a 369' },

{ id: 'svm', n: 'Máquinas de vectores soporte', s: 'SVM', part: 2, use: 'Geometría y Optimización', f: R`\min_{\v w,b,\v\xi}\ \tfrac12\norm{\v w}^2+\cC{C}\sum_n\cB{\xi_n}`, q: 'Entre todas las fronteras que separan dos clases, la más segura es la que deja la calle más ancha.',
  sims: [{ k: 'svm', t: 'La calle más ancha', d: 'La línea gruesa es la frontera $f(\\boldsymbol x)=0$; las finas, $f(\\boldsymbol x)=\\pm1$. Solo importan los puntos con anillo.', g: ['Con datos separables y kernel lineal, consigue un margen de más de 3.2.', 'Separa los círculos sin ningún error.', 'Con RBF, haz que casi todos los puntos (90 %) sean vectores soporte.'] }],
  ideas: [
    ['Definición', 'Hiperplano separador', R`$$f(\v x)=\langle\cA{\v w},\v x\rangle+b,\qquad\hat y=\sgn f(\v x).$$
$\v w$ es perpendicular a la frontera y la distancia de un punto a ella es
$$\frac{|f(\v x)|}{\norm{\v w}}.$$`],
    ['Problema', 'Primal con margen blando', R`$$\begin{aligned}\min_{\v w,b,\v\xi}\ &\tfrac12\norm{\v w}^2+\cC{C}\sum_{n=1}^{N}\cB{\xi_n}\\\text{con }\ &y_n(\langle\v w,\v x_n\rangle+b)\ge1-\cB{\xi_n},\quad\xi_n\ge0\end{aligned}$$
$C$ grande castiga cada infracción; $C$ pequeño prefiere una calle ancha.`],
    ['Problema', 'Dual', R`$$\begin{aligned}\max_{\v\alpha}\ &\sum_n\alpha_n-\frac12\sum_{n,m}y_ny_m\alpha_n\alpha_m\,\cD{\langle\v x_n,\v x_m\rangle}\\\text{con }\ &\sum_ny_n\alpha_n=0,\quad0\le\alpha_n\le C\end{aligned}$$
Los datos solo aparecen dentro de productos interiores.`],
    ['Propiedad', 'El truco del kernel', R`Cambia ese producto por un kernel y trabajarás en otro espacio sin calcularlo:
$$\cD{k(\v x,\v x')}=\langle\v\phi(\v x),\v\phi(\v x')\rangle,$$
$$k_{\text{RBF}}(\v x,\v x')=\exp\bigl(-\gamma\norm{\v x-\v x'}^2\bigr).$$
El del RBF tiene dimensión infinita.`]],
  pt: 'Del margen al problema dual', proof: [
    ['Escala $\\boldsymbol w$ y $b$ para que el punto más cercano cumpla $|f(\\boldsymbol x)|=1$. Su distancia a la frontera es el margen.', R`r=\frac{|f(\v x)|}{\norm{\v w}}=\frac{1}{\norm{\v w}}\quad(\text{ancho total }2/\norm{\v w})`],
    ['Maximizar $1/\\lVert\\boldsymbol w\\rVert$ es minimizar $\\tfrac12\\lVert\\boldsymbol w\\rVert^2$, que es convexo. Lagrangiano, para el caso separable:', R`\mathfrak L=\tfrac12\norm{\v w}^2-\sum_n\alpha_n\bigl(y_n(\langle\v w,\v x_n\rangle+b)-1\bigr)`],
    ['Derivar respecto a $\\boldsymbol w$ muestra que la solución es una combinación de los datos.', R`\v w=\sum_{n=1}^{N}\alpha_ny_n\v x_n`],
    ['Derivar respecto a $b$ da la restricción del dual.', R`\sum_{n=1}^{N}\alpha_ny_n=0`],
    ['KKT: si un punto está fuera de la calle, su $\\alpha_n$ es 0. Los que quedan son los vectores soporte.', R`\alpha_n\bigl(y_nf(\v x_n)-1\bigr)=0`]],
  ml: 'Con pocos datos y muchas variables siguen siendo una opción fuerte. Su pérdida bisagra, $\\max(0,1-yf)$, también se usa para entrenar otros clasificadores.',
  code: `import numpy as np

rng = np.random.default_rng(2)
X = np.r_[rng.normal([-2, 1], .6, (40, 2)), rng.normal([2, -1], .6, (40, 2))]
y = np.r_[np.ones(40), -np.ones(40)]
C, w, b = 1.0, np.zeros(2), 0.0
J = lambda w, b: .5 * w @ w + C * np.maximum(0, 1 - y * (X @ w + b)).sum()

mejor = (np.inf, w, b)
for t in range(1, 20001):                     # subgradiente del primal
    dentro = y * (X @ w + b) < 1
    gw = w - C * (y[dentro, None] * X[dentro]).sum(axis=0)
    gb = -C * y[dentro].sum()
    w, b = w - gw / (t + 50), b - gb / (t + 50)
    if J(w, b) < mejor[0]: mejor = (J(w, b), w, b)

_, w, b = mejor
print("w, b      =", w.round(2), round(b, 2))
print("ancho     =", round(2 / np.linalg.norm(w), 2))
print("aciertos  =", np.mean(np.sign(X @ w + b) == y))
print("en la calle o su borde =", int((y * (X @ w + b) < 1.02).sum()), "de 80")`,
  quiz: [['Borras un punto que no es vector soporte y vuelves a entrenar. La frontera…', ['no cambia', 'se acerca a ese punto', 'desaparece'], 0, 'Su $\\alpha_n$ era 0: no participaba en la solución.'], ['Hay sobreajuste con kernel RBF. ¿Qué pruebas?', ['Subir $C$ y subir $\\gamma$', 'Bajar $C$ o bajar $\\gamma$', 'Quitar los vectores soporte'], 1, 'Un $C$ menor tolera errores y una $\\gamma$ menor suaviza la frontera.'], ['¿Qué permite el truco del kernel?', ['Entrenar sin etiquetas', 'Evitar el cálculo de productos interiores', 'Fronteras curvas sin construir las características'], 2, 'Solo hace falta $k(\\boldsymbol x,\\boldsymbol x^\\prime)$, nunca $\\boldsymbol\\phi(\\boldsymbol x)$.']],
  gen: () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [.6, .8, 1], [.3, .4, .5], [5, 12, 13], [1.2, 1.6, 2]]), s = pick([1, -1]), v = 2 / c; return { q: R`Una SVM lineal aprende $\v w=\begin{bmatrix}${a}\\${s * b}\end{bmatrix}$ y $b=${ri(-3, 3)}$. ¿Cuál es el ancho total de la calle, $2/\norm{\v w}$?`, a: v, t: .006, s: R`$\norm{\v w}=\sqrt{${a}^2+${paren(s * b)}^2}=${c}$, y $2/${c}=${nf(v, 3)}$. El valor de $b$ solo desplaza la frontera.` }; },
  book: 'capítulo 12, páginas 370 a 394' }
];

const NOTA = [[R`x,\ \v x,\ \v X`, 'escalar, vector columna, matriz'], [R`\v x\T,\ \v A^{-1}`, 'traspuesta, inversa'], [R`\R^n,\ \R^{m\times n}`, 'vectores de $n$ números, matrices de $m$ filas y $n$ columnas'], [R`\langle\v x,\v y\rangle`, 'producto interior'], [R`\norm{\v x}_p`, 'norma $p$; sin subíndice, la euclídea'], [R`\operatorname{rk},\ \det,\ \tr`, 'rango, determinante, traza'], [R`\nabla_{\v x}f`, 'gradiente de $f$ respecto a $\\boldsymbol x$'], [R`\v\theta`, 'parámetros del modelo'], [R`\E[x],\ \V[x]`, 'esperanza, varianza'], [R`\N(\v\mu,\v\Sigma)`, 'distribución gaussiana'], [R`x\sim p`, '$x$ sigue la distribución $p$'], [R`\v A\succeq0`, 'semidefinida positiva'], [R`\arg\min_xf(x)`, 'el $x$ donde $f$ es mínima'], [R`N,\ D,\ M,\ K`, 'número de datos, dimensión, dimensión reducida, número de grupos']];
