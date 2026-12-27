// Celdas de NumPy que se ejecutan en la página. «usa» indica qué datos reciben ya cargados.
const CELDAS = {
semantica: { t: 'Calcula tú el parecido', usa: ['E_cinco', 'textos_cinco'], p: '<code>E_cinco</code> ya está cargada: una fila por ítem y 384 coordenadas. Mira qué pasa con los contrarios al restar lo que tienen en común.', py: `import numpy as np

E = E_cinco
for letra, t in zip("ABCDE", textos_cinco):
    print(letra, t)

# 1) dividir cada fila por su longitud  2) multiplicar filas por filas
U = E / np.linalg.norm(E, axis=1, keepdims=True)
S = U @ U.T
print(S.round(2))

print("A-B, dicen lo mismo:    ", S[0, 1].round(2))
print("A-C, dicen lo contrario:", S[0, 2].round(2))

# SQuID: quitar lo que tienen en común los cinco ítems
C = E - E.mean(axis=0)
C = C / np.linalg.norm(C, axis=1, keepdims=True)
print("Sin la parte común, A-B:", (C[0] @ C[1]).round(2))
print("Sin la parte común, A-C:", (C[0] @ C[2]).round(2))` },
estructura: { t: 'Dentro del rasgo y fuera de él', usa: ['E_bf', 'rasgo_bf'], p: 'Una comprobación rápida de estructura, sin estimar ninguna red. Cambia <code>centrar</code> a <code>False</code> y compara.', py: `import numpy as np

centrar = True                          # True es SQuID, False es coseno
r = np.array(rasgo_bf)

E = E_bf - E_bf.mean(axis=0) if centrar else E_bf
U = E / np.linalg.norm(E, axis=1, keepdims=True)
S = U @ U.T

mismo = r[:, None] == r[None, :]        # parejas del mismo rasgo
fuera_diag = ~np.eye(50, dtype=bool)    # sin comparar un ítem consigo mismo

dentro = S[mismo & fuera_diag].mean()
entre = S[~mismo].mean()
print(f"media dentro del rasgo: {dentro:.3f}")
print(f"media entre rasgos:     {entre:.3f}")

# ¿El vecino más cercano de cada ítem es de su rasgo?
np.fill_diagonal(S, -9)
print(f"vecino del mismo rasgo: {(r[S.argmax(axis=1)] == r).mean():.0%} (al azar, 18 %)")` },
jueces: { t: 'Alfa de Krippendorff con votos reales', usa: ['votos', 'rasgo'], p: '<code>votos</code> tiene 180 filas, una por ítem, y 5 columnas, una por rasgo. Cambia la última parte para ver el acuerdo de otro rasgo.', py: `import numpy as np

V = np.array(votos)                     # 180 ítems x 5 rasgos
r = np.array(rasgo)
nombres = ["Neuroticismo", "Extraversión", "Apertura", "Cordialidad", "Responsabilidad"]

def alfa(V):
    m = V.sum(axis=1)                   # votos de cada ítem
    N = m.sum()
    observado = ((m**2 - (V**2).sum(axis=1)) / (m - 1)).sum() / N
    total = V.sum(axis=0)
    esperado = (N**2 - (total**2).sum()) / (N * (N - 1))
    return 1 - observado / esperado

print(f"alfa con los 180 ítems: {alfa(V):.3f}")

# Votos que recibió el rasgo para el que se escribió cada ítem
aciertos = V[np.arange(180), r] / 7
for k, n in enumerate(nombres):
    print(f"{n:16s} {aciertos[r == k].mean():.0%} de los votos")` },
personas: { t: '¿Es casualidad? Compruébalo barajando', p: 'Baraja las etiquetas de rasgo muchas veces y mira si la diferencia real podría salir por azar. Es una prueba de permutación.', usa: ['E_bf', 'rasgo_bf'], py: `import numpy as np
rng = np.random.default_rng(1)

E = E_bf - E_bf.mean(axis=0)
U = E / np.linalg.norm(E, axis=1, keepdims=True)
S = U @ U.T
r = np.array(rasgo_bf)
libre = ~np.eye(50, dtype=bool)

def diferencia(r):
    mismo = r[:, None] == r[None, :]
    return S[mismo & libre].mean() - S[~mismo].mean()

real = diferencia(r)
azar = np.array([diferencia(rng.permutation(r)) for _ in range(2000)])

print(f"diferencia real:           {real:.3f}")
print(f"la mayor barajando:        {azar.max():.3f}")
print(f"p de la permutación:       {((azar >= real).sum() + 1) / 2001:.4f}")
print("Se barajan los ítems, no las parejas: así se respeta que no son independientes.")` },
predecir: { t: 'Ridge y validación cruzada desde cero', p: 'Datos simulados: 180 ítems, 400 pistas y solo 5 que sirven. Cambia <code>lam</code> a 0.01 para ver cómo se aprende los datos de memoria.', py: `import numpy as np
rng = np.random.default_rng(3)

n, p, lam = 180, 400, 300.0
X = rng.normal(size=(n, p))
beta = np.zeros(p); beta[:5] = 0.5      # solo cinco pistas informan
y = X @ beta + rng.normal(size=n)

def ridge(X, y, lam):
    # forma dual: resolver 180x180 en vez de 400x400
    return X.T @ np.linalg.solve(X @ X.T + lam * np.eye(len(X)), y)

def r2(y, pred, media):
    return 1 - ((y - pred)**2).sum() / ((y - media)**2).sum()

# Dentro: el modelo predice lo mismo con lo que ha aprendido
b = ridge(X, y - y.mean(), lam)
print(f"R² con los datos de entrenar: {r2(y, X @ b + y.mean(), y.mean()):.2f}")

# Fuera: diez grupos, y cada uno se predice sin haberlo visto
grupo = rng.permutation(n) % 10
pred = np.empty(n)
for g in range(10):
    a, t = grupo != g, grupo == g
    m = y[a].mean()
    pred[t] = X[t] @ ridge(X[a], y[a] - m, lam) + m
print(f"R²p con ítems no vistos:      {r2(y, pred, y.mean()):.2f}")` },
calibrar: { t: 'Calibra un ítem con y sin predicción', p: 'Simula muchos ítems, estima su dificultad de las dos formas y compara el error. Cambia <code>personas</code> y <code>R2</code>.', py: `import numpy as np
rng = np.random.default_rng(33)

personas, R2, a = 40, 0.34, 1.2         # muestra, calidad de la predicción, discriminación
items = 4000

# Proporción de aciertos esperada para cada dificultad b
theta = np.linspace(-5, 5, 61)
peso = np.exp(-theta**2 / 2); peso /= peso.sum()
b = np.linspace(-4, 4, 201)
P = (peso[:, None] / (1 + np.exp(-a * (theta[:, None] - b)))).sum(axis=0)

b_real = rng.normal(size=items)
aciertos = rng.binomial(personas, np.interp(b_real, b, P))
prediccion = R2 * b_real + rng.normal(size=items) * np.sqrt(R2 * (1 - R2))

logver = aciertos[:, None] * np.log(P) + (personas - aciertos[:, None]) * np.log(1 - P)

def estimar(media, varianza):           # MAP: respuestas + información previa
    prior = -(b - media)**2 / (2 * varianza)
    return b[(logver + prior).argmax(axis=1)]

def rmse(x):
    return np.sqrt(((x - b_real)**2).mean())

print(f"sin predicción: {rmse(estimar(0, 1)):.3f}")
print(f"con predicción: {rmse(estimar(prediccion[:, None], 1 - R2)):.3f}")` }
};
