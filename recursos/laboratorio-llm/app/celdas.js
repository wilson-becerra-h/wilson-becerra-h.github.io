// Una celda de NumPy por capítulo. Cada una construye la idea desde cero y se puede cambiar y ejecutar.
const CELDAS = {
neurona: { t: 'Entrena una neurona', p: 'Regresión logística con descenso de gradiente. Cambia <code>paso</code> y compara.', py: `import numpy as np

# Horas de estudio y de sueño; 1 = aprobó
X = np.array([[1, 5], [2, 8], [3, 4], [5, 7], [6, 5], [7, 8], [8, 6], [4, 3]], float)
y = np.array([0, 0, 0, 1, 1, 1, 1, 0], float)
X = (X - X.mean(0)) / X.std(0)          # misma escala para las dos entradas

w, b, paso = np.zeros(2), 0.0, 0.5
for vuelta in range(201):
    z = X @ w + b                       # multiplicar y sumar
    p = 1 / (1 + np.exp(-z))            # activación sigmoide
    perdida = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
    error = p - y                       # derivada de la pérdida respecto a z
    w -= paso * X.T @ error / len(y)    # corregir pesos
    b -= paso * error.mean()            # corregir sesgo
    if vuelta % 50 == 0:
        print(f"vuelta {vuelta:3d}  pérdida {perdida:.3f}  pesos {w.round(2)}")

print("predice:", (p > 0.5).astype(int), " real:", y.astype(int))` },
red: { t: 'Una red con dos capas, sin librerías', p: 'Retropropagación escrita a mano. Prueba a cambiar <code>ocultas</code> o a sustituir <code>np.tanh(z1)</code> por <code>z1</code>.', py: `import numpy as np
rng = np.random.default_rng(0)

# XOR: dos signos iguales, clase 1. Ninguna recta lo resuelve
X = rng.uniform(-1, 1, (300, 2))
y = (X[:, :1] * X[:, 1:] > 0).astype(float)

ocultas = 8
W1, b1 = rng.normal(0, 1, (2, ocultas)), np.zeros(ocultas)
W2, b2 = rng.normal(0, 1, (ocultas, 1)), np.zeros(1)

for vuelta in range(3001):
    # Hacia delante
    z1 = X @ W1 + b1
    h = np.tanh(z1)                     # (300, ocultas)
    p = 1 / (1 + np.exp(-(h @ W2 + b2)))  # (300, 1)
    # Hacia atrás: la regla de la cadena, capa a capa
    d2 = (p - y) / len(X)
    d1 = (d2 @ W2.T) * (1 - h**2)
    for peso, grad in [(W2, h.T @ d2), (b2, d2.sum(0)), (W1, X.T @ d1), (b1, d1.sum(0))]:
        peso -= 1.0 * grad
    if vuelta % 1000 == 0:
        print(f"vuelta {vuelta:4d}  acierto {((p > 0.5) == y).mean():.0%}")

print("parámetros:", W1.size + b1.size + W2.size + b2.size)` },
familias: { t: 'La máscara que separa BERT de GPT', p: 'La misma atención con dos reglas distintas. Pon <code>leer = True</code> para convertirlo en BERT.', py: `import numpy as np
rng = np.random.default_rng(1)

palabras = "la niña dejó el banco del parque".split()
n = len(palabras)
puntos = rng.normal(size=(n, n))        # puntuación de cada palabra con cada una

leer = False                            # False: GPT.  True: BERT
if not leer:
    futuro = np.triu(np.ones((n, n), bool), k=1)
    puntos[futuro] = -np.inf            # lo que aún no existe no se puede mirar

pesos = np.exp(puntos - puntos.max(1, keepdims=True))
pesos /= pesos.sum(1, keepdims=True)

for palabra, fila in zip(palabras, pesos):
    print(f"{palabra:>7}", " ".join(f"{v:4.0%}" if v else "   ·" for v in fila))` },
tokens: { t: 'Un tokenizador BPE en veinte líneas', p: 'Une una y otra vez el par más frecuente. Cambia el texto o el número de <code>uniones</code>.', py: `from collections import Counter

texto = "la medida mide lo que dice medir y la media resume la medida medida a medida"
uniones = 12
palabras = [["▁"] + list(p) for p in texto.split()]

def unir(tokens, par):
    salida, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == par:
            salida.append("".join(par)); i += 2
        else:
            salida.append(tokens[i]); i += 1
    return salida

reglas = []
for _ in range(uniones):
    pares = Counter(p for t in palabras for p in zip(t, t[1:]))
    par, veces = pares.most_common(1)[0]
    if veces < 2: break
    reglas.append(par)
    palabras = [unir(t, par) for t in palabras]
    print(f"{par[0]} + {par[1]}  →  {''.join(par)}   ({veces} veces)")

nueva = ["▁"] + list("medidor")
for par in reglas: nueva = unir(nueva, par)
print("\\n'medidor', que no estaba, queda en:", nueva)` },
transformer: { t: 'Un bloque Transformer completo', p: 'Atención con varias cabezas, conexión residual, normalización y red neuronal. Sigue las formas de cada matriz.', py: `import numpy as np
rng = np.random.default_rng(0)

n, d, cabezas = 5, 16, 4                # 5 palabras, vectores de 16
dk = d // cabezas
x = rng.normal(size=(n, d))
P = {k: rng.normal(0, d**-0.5, (d, d)) for k in ["Q", "K", "V", "O"]}
A, B = rng.normal(0, d**-0.5, (d, 4 * d)), rng.normal(0, (4 * d)**-0.5, (4 * d, d))

def softmax(z):
    e = np.exp(z - z.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)

def norma(x):                           # RMSNorm
    return x / np.sqrt((x**2).mean(-1, keepdims=True))

def atencion(x):
    partir = lambda M: (x @ M).reshape(n, cabezas, dk).transpose(1, 0, 2)
    Q, K, V = partir(P["Q"]), partir(P["K"]), partir(P["V"])
    puntos = Q @ K.transpose(0, 2, 1) / np.sqrt(dk)      # (cabezas, n, n)
    puntos[:, np.triu(np.ones((n, n), bool), 1)] = -np.inf
    pesos = softmax(puntos)
    print("Q por cabeza:", Q.shape, "  pesos:", pesos.shape)
    return (pesos @ V).transpose(1, 0, 2).reshape(n, d) @ P["O"]

def red(x):
    return np.maximum(0, x @ A) @ B      # ensanchar, activar, volver

x = x + atencion(norma(x))               # residual 1
x = x + red(norma(x))                    # residual 2
print("salida:", x.shape, " igual que la entrada, lista para otro bloque")
print("parámetros:", sum(m.size for m in P.values()) + A.size + B.size)` },
minigpt: { t: 'El mini-GPT entero, con sus pesos', p: 'Es el modelo de las figuras. <code>W</code> guarda las matrices entrenadas y <code>voc</code> el vocabulario. Cambia la frase.', pesos: true, py: `import numpy as np

def softmax(z):
    e = np.exp(z - z.max(-1, keepdims=True)); return e / e.sum(-1, keepdims=True)

def norma(x, g): return x * g / np.sqrt((x**2).mean(-1, keepdims=True) + 1e-6)

def girar(x):                            # posición rotatoria (RoPE)
    n, m = x.shape[-2], x.shape[-1] // 2
    t = np.arange(n)[:, None] / 100 ** (np.arange(m) / m)
    a, b = x[..., :m], x[..., m:]
    return np.concatenate([a*np.cos(t) - b*np.sin(t), a*np.sin(t) + b*np.cos(t)], -1)

def modelo(ids, d=48, cab=4, capas=3):
    n, x = len(ids), W["E.weight"][ids]
    for c in range(capas):
        w = lambda k: W[f"B.{c}.{k}"]
        h = norma(x, w("n1.g"))
        q, k, v = ((h @ w(m + ".weight").T).reshape(n, cab, d // cab).transpose(1, 0, 2) for m in "qkv")
        s = girar(q) @ girar(k).transpose(0, 2, 1) / (d // cab) ** 0.5
        s[:, np.triu(np.ones((n, n), bool), 1)] = -1e9
        x = x + (softmax(s) @ v).transpose(1, 0, 2).reshape(n, d) @ w("o.weight").T
        h = norma(x, w("n2.g"))
        x = x + np.maximum(0, h @ w("a.weight").T + w("a.bias")) @ w("b.weight").T + w("b.bias")
    return softmax(norma(x, W["n.g"]) @ W["E.weight"].T)[-1]

frase = "elena tiene dolor . pablo tiene fatiga . elena tiene"
ids = [0] + [voc.index(p) for p in frase.split()]
while voc[ids[-1]] != "." or len(ids) == len(frase.split()) + 1:
    p = modelo(ids); mejor = int(p.argmax())
    print(f"{voc[mejor]:>10}  {p[mejor]:.1%}")
    ids.append(mejor)
    if len(ids) > 24: break` },
clasificar: { t: 'Matriz de confusión y F1 a mano', p: 'Por qué el acierto engaña cuando una clase es rara. Mueve el <code>umbral</code>.', py: `import numpy as np
rng = np.random.default_rng(4)

# 1.000 textos; solo 50 son de la clase que buscas
real = np.r_[np.ones(50), np.zeros(950)].astype(int)
prob = np.clip(np.r_[rng.normal(.62, .18, 50), rng.normal(.25, .15, 950)], 0, 1)

def medir(pred):
    vp = ((pred == 1) & (real == 1)).sum(); fp = ((pred == 1) & (real == 0)).sum()
    fn = ((pred == 0) & (real == 1)).sum()
    precision = vp / (vp + fp) if vp + fp else 0
    sensibilidad = vp / (vp + fn)
    f1 = 2 * precision * sensibilidad / (precision + sensibilidad) if vp else 0
    return (pred == real).mean(), precision, sensibilidad, f1

print("                 acierto  precisión  sensib.     F1")
print("decir siempre no " + "".join(f"{v:8.2f} " for v in medir(np.zeros(1000, int))))
for umbral in [0.3, 0.5, 0.7]:
    print(f"umbral {umbral}       " + "".join(f"{v:8.2f} " for v in medir((prob > umbral).astype(int))))` },
temas: { t: 'Agrupar y poner nombre a los grupos', p: 'K-means sobre recuentos y después c-TF-IDF, la fórmula que usa BERTopic para nombrar temas.', py: `import numpy as np

docs = ["duermo mal por la noche", "no duermo casi nada", "la noche sin dormir me agota",
        "el examen me pone nervioso", "nervioso antes del examen", "suspendí el examen otra vez",
        "mi familia me apoya", "hablo con mi familia", "la familia ayuda mucho"]
vacias = set("mal por la no casi nada sin me el antes del otra vez mi con mucho pone".split())
voc = sorted({p for d in docs for p in d.split()} - vacias)
X = np.array([[d.split().count(p) for p in voc] for d in docs], float)
N = X / np.linalg.norm(X, axis=1, keepdims=True)

centros = N[[0, 3, 6]]                   # tres documentos como punto de partida
for _ in range(10):
    grupo = (N @ centros.T).argmax(1)    # al centro más parecido
    centros = np.array([N[grupo == g].mean(0) for g in range(3)])

# c-TF-IDF: cada grupo se trata como un solo documento
tf = np.array([X[grupo == g].sum(0) for g in range(3)])
peso = tf / tf.sum(1, keepdims=True) * np.log(1 + tf.sum() / 3 / tf.sum(0))
for g in range(3):
    print(f"Tema {g}:", ", ".join(voc[i] for i in (-peso[g].round(6)).argsort(kind='stable')[:3]))
    for d, k in zip(docs, grupo):
        if k == g: print("   ", d)` },
prompts: { t: 'Temperatura, top-k y top-p', p: 'Lo que ocurre entre las puntuaciones del modelo y la palabra elegida. Cambia los tres ajustes.', py: `import numpy as np
rng = np.random.default_rng(0)

palabras = np.array(["fiable", "válido", "útil", "largo", "azul"])
puntos = np.array([3.2, 2.9, 1.8, 0.4, -2.0])     # lo que da el modelo

def elegir(puntos, temperatura=1.0, top_k=5, top_p=1.0):
    z = puntos / temperatura
    p = np.exp(z - z.max()); p /= p.sum()
    orden = p.argsort()[::-1]
    dentro = orden[:top_k]                        # solo las k mejores
    acum = p[dentro].cumsum()
    dentro = dentro[: np.searchsorted(acum, top_p) + 1]   # hasta sumar top_p
    q = np.zeros_like(p); q[dentro] = p[dentro] / p[dentro].sum()
    return q

for t, k, tp in [(0.3, 5, 1.0), (1.0, 5, 1.0), (2.0, 5, 1.0), (1.0, 2, 1.0), (1.0, 5, 0.9)]:
    q = elegir(puntos, t, k, tp)
    print(f"T={t} k={k} p={tp}  ", "  ".join(f"{w} {v:.0%}" for w, v in zip(palabras, q)))

q = elegir(puntos, 1.0, 5, 0.9)
print("\\nDiez tiradas:", " ".join(rng.choice(palabras, 10, p=q)))` },
agentes: { t: 'El bucle de un agente, sin magia', p: 'El modelo está simulado con una función. El bucle, la lectura de la acción y la herramienta son reales.', py: `import re

def alfa(k, r):                          # alfa estandarizado
    return round(k * r / (1 + (k - 1) * r), 3)
HERRAMIENTAS = {"alfa": alfa}

def modelo(texto):                       # aquí iría la llamada a un LLM
    datos = re.findall(r"Observación: ([\\d.]+)", texto)
    if len(datos) == 0: return "Pienso: calculo el alfa actual.\\nAcción: alfa(10, 0.2)"
    if len(datos) == 1: return "Pienso: ahora con el doble de ítems.\\nAcción: alfa(20, 0.2)"
    return f"Respuesta: sube de {datos[0]} a {datos[1]} al pasar de 10 a 20 ítems."

historial = "Pregunta: ¿cuánto sube el alfa si duplico 10 ítems con correlación media 0,2?"
print(historial)
for vuelta in range(5):                  # un límite evita bucles sin fin
    salida = modelo(historial)
    print(salida)
    historial += "\\n" + salida
    accion = re.search(r"Acción: (\\w+)\\((.*)\\)", salida)
    if not accion: break
    nombre, args = accion.group(1), [float(a) for a in accion.group(2).split(",")]
    observacion = f"Observación: {HERRAMIENTAS[nombre](*args)}"
    print(observacion)
    historial += "\\n" + observacion` },
rag: { t: 'Un buscador BM25 y cómo medirlo', p: 'La búsqueda por palabras que acompaña a los vectores en un RAG híbrido. Cambia la pregunta.', py: `import numpy as np, re

docs = ["Si repites la prueba y sale casi lo mismo, el instrumento es estable.",
        "La fiabilidad es la consistencia de las puntuaciones de un test.",
        "La validez depende del uso y la interpretación de las puntuaciones.",
        "El alfa de Cronbach estima la fiabilidad por consistencia interna.",
        "El análisis factorial estudia la estructura de un cuestionario.",
        "Una fiabilidad de 0,70 suele considerarse aceptable en investigación."]
relevantes = {0, 1, 3, 5}               # el primero habla de fiabilidad sin nombrarla
pregunta = "¿Qué es la fiabilidad y cómo se estima?"

vacias = set("la el de un una es y se los las por qué cómo en del".split())
partir = lambda t: [p for p in re.findall(r"\\w+", t.lower()) if p not in vacias]
T = [partir(d) for d in docs]; media = np.mean([len(t) for t in T])

def bm25(q, t, k1=1.5, b=0.75):
    s = 0
    for p in partir(q):
        n = sum(p in u for u in T); f = t.count(p)
        idf = np.log(1 + (len(T) - n + .5) / (n + .5))
        s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * len(t) / media))
    return s

notas = np.array([bm25(pregunta, t) for t in T]); orden = notas.argsort(kind="stable")[::-1]
aciertos, precisiones = 0, []
for puesto, i in enumerate(orden, 1):
    ok = i in relevantes
    if ok: aciertos += 1; precisiones.append(aciertos / puesto)
    print(f"{puesto}. {notas[i]:.2f} {'✓' if ok else ' '} {docs[i]}")
print(f"\\nPrecisión media: {np.mean(precisiones):.2f}")` },
multimodal: { t: 'De una imagen a una fila de tokens', p: 'Lo primero que hace un ViT: partir, aplanar y proyectar. Cambia el tamaño de <code>lado</code> a 4 u 16.', py: `import numpy as np
rng = np.random.default_rng(0)

# Imagen de 32×32 con un círculo claro
y, x = np.mgrid[:32, :32]
img = ((x - 16)**2 + (y - 14)**2 < 80).astype(float)
print("\\n".join("".join("█" if v else "·" for v in fila) for fila in img[::2]))

lado = 8
n = 32 // lado
parches = img.reshape(n, lado, n, lado).transpose(0, 2, 1, 3).reshape(n * n, lado * lado)
print("\\nparches:", parches.shape, "  claridad media de cada uno:")
print(parches.mean(1).reshape(n, n).round(2))

d = 24
proyeccion = rng.normal(0, 0.1, (lado * lado, d))   # se aprende al entrenar
posicion = rng.normal(0, 0.1, (n * n + 1, d))
cls = np.zeros((1, d))
tokens = np.vstack([cls, parches @ proyeccion]) + posicion
print("\\nentrada del Transformer:", tokens.shape, "  un token de resumen +", n * n, "parches")` },
contraste: { t: 'La pérdida contrastiva, entrenando', p: 'Seis preguntas y seis respuestas que al principio no se parecen. La pérdida MNR las empareja.', py: `import numpy as np
rng = np.random.default_rng(2)
n, d, escala = 6, 12, 10

P, R = rng.normal(size=(n, d)), rng.normal(size=(n, d))   # textos ya vectorizados
A, B = np.eye(d), np.eye(d)                               # lo que se entrena
unidad = lambda v: v / np.linalg.norm(v, axis=1, keepdims=True)

for vuelta in range(301):
    a, b = P @ A, R @ B
    ua, ub = unidad(a), unidad(b)
    s = ua @ ub.T                                         # coseno de todos con todos
    e = np.exp(escala * (s - s.max(1, keepdims=True)))
    p = e / e.sum(1, keepdims=True)
    perdida = -np.log(np.diag(p)).mean()                  # la pareja está en la diagonal
    g = escala * (p - np.eye(n)) / n
    ga = (g @ ub - (g * s).sum(1, keepdims=True) * ua) / np.linalg.norm(a, axis=1, keepdims=True)
    gb = (g.T @ ua - (g * s).sum(0)[:, None] * ub) / np.linalg.norm(b, axis=1, keepdims=True)
    if vuelta in (0, 20, 300):
        print(f"vuelta {vuelta:3d}  pérdida {perdida:.2f}  pareja correcta la primera: {(s.argmax(1) == np.arange(n)).mean():.0%}")
        print(s.round(1), "\\n")
    A -= 0.3 * P.T @ ga; B -= 0.3 * R.T @ gb` },
bert: { t: 'Tapar palabras, como hace BERT', p: 'El 15 % de las palabras se elige. De ellas, el 80 % se tapa, el 10 % se cambia y el 10 % se deja.', py: `import numpy as np
rng = np.random.default_rng(3)

frase = ("la validez de un test no es una propiedad del test sino de la "
         "interpretación que se hace de sus puntuaciones en un uso concreto").split()
voc = sorted(set(frase))

entrada, objetivo = list(frase), ["·"] * len(frase)
for i, palabra in enumerate(frase):
    if rng.random() < 0.15:              # ¿se usa para aprender?
        objetivo[i] = palabra
        azar = rng.random()
        if azar < 0.8:   entrada[i] = "[MASK]"
        elif azar < 0.9: entrada[i] = str(rng.choice(voc))
print("entrada: ", " ".join(entrada))
print("objetivo:", " ".join(objetivo))

# Parámetros de BERT base y lo que entrenas si congelas capas
d, f, V = 768, 3072, 30522
emb = V * d + 512 * d + 2 * d + 2 * d
capa = 4 * (d * d + d) + (d * f + f) + (f * d + d) + 4 * d
total = emb + 12 * capa + (d * d + d)
print(f"\\ntotal {total/1e6:.1f} M,  por capa {capa/1e6:.2f} M")
for libres in [0, 2, 12]:
    print(f"{libres:2d} capas libres: entrenas el {(libres * capa + d * d + d) / total:.1%}")` },
llm: { t: 'LoRA y cuantización en pequeño', p: 'Una matriz congelada aprende un cambio con dos tiras finas. Prueba otro rango <code>r</code>.', py: `import numpy as np
rng = np.random.default_rng(0)

d, r = 64, 4
W = rng.normal(0, 0.1, (d, d))                                   # pesos congelados
cambio = rng.normal(0, .1, (d, 4)) @ rng.normal(0, .1, (4, d))   # lo que hay que aprender
X = rng.normal(size=(512, d)); Y = X @ (W + cambio)

A, B = rng.normal(0, 0.1, (d, r)), np.zeros((r, d))              # B en cero: al principio no cambia nada
for vuelta in range(121):
    error = X @ W + X @ A @ B - Y
    gB, gA = A.T @ X.T @ error / 512, X.T @ error @ B.T / 512
    A -= 0.3 * gA; B -= 0.3 * gB
    if vuelta % 40 == 0: print(f"vuelta {vuelta:3d}  error {np.mean(error**2):.5f}")
print(f"entrenas {A.size + B.size} números en lugar de {W.size}\\n")

for bits in [8, 4, 2]:                                           # cuantizar W
    niveles = 2 ** (bits - 1) - 1
    paso = np.abs(W).max() / niveles
    enteros = np.round(W / paso).astype(int)
    print(f"{bits} bits: {len(np.unique(enteros)):3d} valores distintos, "
          f"error medio {np.abs(enteros * paso - W).mean():.4f}")` },
};
