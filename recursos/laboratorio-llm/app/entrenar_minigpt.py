"""Entrena el mini-GPT del laboratorio con frases generadas por plantillas y guarda los pesos.
Uso: python entrenar_minigpt.py salida.js   (PyTorch, CPU, unos minutos)"""
import base64, json, random, sys
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F

SEM = int(sys.argv[3]) if len(sys.argv) > 3 else 8; random.seed(SEM); torch.manual_seed(SEM)
PERS = [("la paciente", "a"), ("el paciente", "o"), ("la alumna", "a"), ("el alumno", "o"), ("la psicóloga", "a"), ("el psicólogo", "o"), ("la profesora", "a"), ("el profesor", "o")]
ADJ = ["cansad", "tranquil", "preocupad", "nervios", "content"]
VERB = ["habló con", "ayudó a", "llamó a", "escuchó a"]
NOM = ["ana", "luis", "marta", "pablo", "elena", "diego"]
SINT = ["ansiedad", "insomnio", "estrés", "miedo", "dolor", "fatiga"]
DEF = ["la fiabilidad indica consistencia .", "la validez apoya la interpretación .", "el baremo permite comparar .", "el ítem mide un rasgo .", "la ansiedad activa el cuerpo .", "el insomnio quita el sueño ."]

def concordancia():
    (s, g), (o, _) = random.sample(PERS, 2)
    return f"{s} que {random.choice(VERB)} {o} está {random.choice(ADJ)}{g} .".replace(" a el ", " al ")
def recuerdo():
    n, s = random.sample(NOM, 3), random.sample(SINT, 3); k = random.choice([2, 3]); r = random.choices(range(k), k=random.choice([1, 2, 3]))
    return " ".join(f"{n[i]} tiene {s[i]} ." for i in [*range(k), *r])
def frase():
    r = random.random()
    return recuerdo() if r < .7 else concordancia() if r < .85 else random.choice(DEF)

T = 28
voc = ["<ini>"] + sorted({w for _ in range(6000) for w in frase().split()}); ix = {w: i for i, w in enumerate(voc)}
def lote(n):
    X = torch.zeros(n, T + 1, dtype=torch.long); M = torch.zeros(n, T)
    for i in range(n):
        t = [0] + [ix[w] for w in frase().split()]
        X[i, :len(t)] = torch.tensor(t); M[i, :len(t) - 1] = 1
    return X[:, :-1], X[:, 1:], M

D, H, L = 48, 4, 3
class Norma(nn.Module):
    def __init__(s): super().__init__(); s.g = nn.Parameter(torch.ones(D))
    def forward(s, x): return x * s.g / (x.pow(2).mean(-1, keepdim=True) + 1e-6).sqrt()
def gira(x):  # posición rotatoria (RoPE): gira consultas y claves según su lugar
    n, d = x.shape[-2], x.shape[-1] // 2; t = torch.arange(n)[:, None] / 100 ** (torch.arange(d) / d); a, b = x[..., :d], x[..., d:]
    return torch.cat([a * t.cos() - b * t.sin(), a * t.sin() + b * t.cos()], -1)
class Bloque(nn.Module):
    def __init__(s):
        super().__init__(); s.n1, s.n2 = Norma(), Norma()
        s.q, s.k, s.v, s.o = (nn.Linear(D, D, bias=False) for _ in range(4)); s.a, s.b = nn.Linear(D, 4 * D), nn.Linear(4 * D, D)
    def forward(s, x):
        B, N, _ = x.shape; h = s.n1(x); q, k, v = (f(h).view(B, N, H, D // H).transpose(1, 2) for f in (s.q, s.k, s.v))
        q, k = gira(q), gira(k); a = (q @ k.transpose(-1, -2) / (D // H) ** .5).masked_fill(~torch.tril(torch.ones(N, N, dtype=torch.bool)), -1e9).softmax(-1)
        x = x + s.o((a @ v).transpose(1, 2).reshape(B, N, D))
        return x + s.b(F.relu(s.a(s.n2(x))))
class GPT(nn.Module):
    def __init__(s):
        super().__init__(); s.E = nn.Embedding(len(voc), D)
        nn.init.normal_(s.E.weight, std=.1)
        s.B = nn.ModuleList(Bloque() for _ in range(L)); s.n = Norma()
    def forward(s, i):
        x = s.E(i)
        for b in s.B: x = b(x)
        return s.n(x) @ s.E.weight.T

def ids(t): return torch.tensor([[0] + [ix[w] for w in t.split()]])
def sigue(m, t, n=6):
    i = ids(t); out = []
    with torch.no_grad():
        for _ in range(n):
            j = m(i[:, -T:])[0, -1].argmax().item(); out.append(voc[j]); i = torch.cat([i, torch.tensor([[j]])], 1)
            if voc[j] == ".": break
    return " ".join(out)
def aciertos(m, f, n=300):
    ok = 0
    with torch.no_grad():
        for _ in range(n):
            w = f().split(); ok += voc[m(ids(" ".join(w[:-2])))[0, -1].argmax()] == w[-2] if f is recuerdo else voc[m(ids(" ".join(w[:-2])))[0, -1].argmax()][-1:] == w[-2][-1:]
    return ok / n

m = GPT(); PASOS = int(sys.argv[2]) if len(sys.argv) > 2 else 3000; opt = torch.optim.AdamW(m.parameters(), 3e-3, weight_decay=.01); sch = torch.optim.lr_scheduler.OneCycleLR(opt, 3e-3, total_steps=PASOS, pct_start=.05)
SEMI = ["ana tiene miedo . luis tiene insomnio . ana tiene", "la alumna que ayudó al profesor está", "la fiabilidad"]
hist, fotos = [], []; corte = {0, 50, 100, 200, 400, 800, 1200, 1400, 1600, 2000, PASOS}
for t in range(PASOS + 1):
    x, y, k = lote(64); l = (F.cross_entropy(m(x).transpose(1, 2), y, reduction="none") * k).sum() / k.sum()
    if t % 50 == 0: hist.append([t, round(l.item(), 3)])
    if t in corte: fotos.append(dict(paso=t, perdida=round(l.item(), 3), textos=[sigue(m, s) for s in SEMI], recuerdo=aciertos(m, recuerdo), concordancia=aciertos(m, concordancia))); print(fotos[-1], flush=True)
    if t == PASOS: break
    opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.); opt.step(); sch.step()

W = {}
for n, p in m.state_dict().items():
    a = p.numpy(); e = float(np.abs(a).max()) / 32767; W[n] = dict(f=list(a.shape), e=e, b=base64.b64encode(np.round(a / e).astype("<i2").tobytes()).decode())
np_ = sum(p.numel() for p in m.parameters()); print("parámetros", np_, "vocabulario", len(voc))
json_ = json.dumps(dict(voc=voc, D=D, H=H, L=L, T=T, parametros=np_, hist=hist, fotos=fotos, semillas=SEMI, W=W), ensure_ascii=False, separators=(",", ":"))
open(sys.argv[1], "w").write("// Pesos reales del mini-GPT (enteros de 16 bits). Generado por entrenar_minigpt.py\nconst MINIGPT = " + json_ + ";\n")
i = ids("ana tiene miedo . luis tiene insomnio . ana tiene"); print({voc[j]: round(p, 3) for p, j in zip(*[z.tolist() for z in m(i)[0, -1].softmax(-1).topk(4)])})
