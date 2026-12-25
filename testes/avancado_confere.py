"""Confere os gabaritos do nível avançado por outro caminho: aqui cada exercício é resolvido de novo, a partir só dos dados
sorteados, com álgebra simbólica (sympy), força bruta ou conta numérica, sem usar nada do código do jogo.

Uso: node testes/avancado-amostras.mjs 20 > amostras.json && python3 testes/avancado_confere.py amostras.json
"""
import functools
import json
import math
import re
import sys
from decimal import Decimal, getcontext
from fractions import Fraction

import numpy as np
import sympy as sp

getcontext().prec = 60
x, y, t, n, h, a, E, L = sp.symbols("x y t n h a E L", real=True)
R = lambda v: sp.nsimplify(str(v), rational=True)
Mat = lambda M: sp.Matrix([[R(v) for v in l] for l in M])
CASOS = {}


def caso(nome):
    def dec(f):
        CASOS[nome] = f
        return f
    return dec


def f(expr, *simbolos):  # expressão simbólica avaliada nos pontos que o exportador escolheu
    return lambda env: float(sp.N(expr.subs({s: R(env[str(s)]) for s in simbolos}), 30))


# ---------- sistemas e inversa ----------
@caso("av-sistemas.multiplicador")
def _(p, c):
    A = Mat(p["A"]).row_join(Mat([[v] for v in p["s"]]))
    k = -A[1, 0] / A[0, 0]
    nova = A[1, :] + k * A[0, :]
    assert nova[0] == 0
    return {"k": k, "lin": list(nova[1:]), "s": list(Mat(p["A"]).LUsolve(A[:, 2]))}


@caso("av-sistemas.escada")
def _(p, c):
    return {"s": list(Mat(p["A"]).LUsolve(Mat([[v] for v in p["b"]])))}


@caso("av-sistemas.parametro")
def _(p, c):
    k, d = sp.symbols("k d")
    k0 = sp.solve(sp.Matrix([[1, p["a"]], [p["c"], k]]).det(), k)[0]
    d0 = sp.solve(sp.Matrix([[1, p["b"]], [p["c"], d]]).det(), d)[0]
    assert sp.linsolve([x + p["a"] * y - p["b"], p["c"] * x + k0 * y - d0 - 1], x, y) == sp.EmptySet
    return {"k": k0, "d": d0, "q": "nenhuma"}


@caso("av-sistemas.mistura")
def _(p, c):
    V = p["V"]
    M = Mat([[1, 1, 1, V], p["s"] + [R(p["S"]) * V], p["t"] + [R(p["T"]) * V]])
    return {"M": list(M), "x": list(M[:, :3].LUsolve(M[:, 3]))}


@caso("av-sistemas.infinitas")
def _(p, c):
    A = Mat(p["A"])
    assert A * sp.Matrix([R(v) for v in c["P"]]) == Mat([[v] for v in p["b"]])
    assert any(c["v"]) and A * sp.Matrix([R(v) for v in c["v"]]) == sp.zeros(2, 1)
    assert A.rank() == 2


@caso("av-inversa.dois-por-dois")
def _(p, c):
    return {"d": Mat(p["A"]).det(), "I": list(Mat(p["A"]).inv())}


@caso("av-inversa.giro-e-escala")
def _(p, c):
    s = 1 if p["anti"] else -1  # rotação de +90° ou −90° e depois a escala
    giro = sp.Matrix([[sp.cos(s * sp.pi / 2), -sp.sin(s * sp.pi / 2)], [sp.sin(s * sp.pi / 2), sp.cos(s * sp.pi / 2)]])
    return {"R": list((sp.diag(p["k"], p["h"]) * giro).inv())}


@caso("av-inversa.sem-volta")
def _(p, c):
    k = R(p["b"]) * p["c"] / p["a"]
    A = sp.Matrix([[p["a"], p["b"]], [p["c"], k]])
    assert A.det() == 0 and any(c["n"]) and A * sp.Matrix([R(v) for v in c["n"]]) == sp.zeros(2, 1)
    return {"k": k}


@caso("av-inversa.quase-singular")
def _(p, c):
    A = Mat([[1, 1], [1, R(1) + R(p["e"])]])
    um, dois = (A.LUsolve(sp.Matrix([R(p["s"]), R(v)])) for v in (p["t"], p["t2"]))
    return {"a": list(um), "b": list(dois), "f": (dois[1] - um[1]) / (R(p["t2"]) - R(p["t"]))}


@caso("av-inversa.tres-canais")
def _(p, c):
    I = Mat(p["A"]).inv()
    return {"I": list(I), "c": list(I * Mat([[v] for v in p["m"]]))}


# ---------- contagem e chance ----------
@caso("av-contagem.senhas")
def _(p, c):  # soma por número de dígitos, em vez do complemento
    return {"q": sum(math.comb(p["n"], k) * 10**k * p["l"] ** (p["n"] - k) for k in range(1, p["n"] + 1))}


def filas(grupos):  # conta filas por programação dinâmica, sem fatorial
    @functools.lru_cache(None)
    def g(q):
        return 1 if not any(q) else sum(g(q[:i] + (v - 1,) + q[i + 1:]) for i, v in enumerate(q) if v)
    return g(tuple(grupos))


@caso("av-contagem.bandeiras")
def _(p, c):
    return {"t": filas([p["v"], p["a"], p["b"]]), "j": filas([1, p["a"], p["b"]])}


def caminhos(m, k):
    g = [[1] * (k + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, k + 1):
            g[i][j] = g[i - 1][j] + g[i][j - 1]
    return g[m][k]


@caso("av-contagem.caminhos")
def _(p, c):
    return {"f": lambda e: caminhos(e["m"], e["n"]), "q": caminhos(p["a"], p["b"]) * caminhos(p["M"] - p["a"], p["N"] - p["b"])}


@caso("av-contagem.pombos")
def _(p, c):
    cheia = lambda q: max(np.bincount(np.arange(q) % p["m"]))  # a distribuição mais equilibrada possível
    return {"n": next(q for q in range(1, 10**5) if cheia(q) >= p["k"]), "c": cheia(p["N"])}


@caso("av-contagem.divisao")
def _(p, c):
    def partes(q, k, minimo):
        return int(q == 0) if k == 0 else sum(partes(q - v, k - 1, minimo) for v in range(minimo, q + 1))
    return {"a": lambda e: partes(e["n"], e["k"], 1), "z": lambda e: partes(e["n"], e["k"], 0),
            "q": sum(partes(p["n"] - v, p["k"] - 1, 1) for v in range(1, p["c"] + 1))}


@caso("av-bayes.tabela")
def _(p, c):
    v = 10000 * R(p["p"])
    va, ba = v * R(p["s"]), (10000 - v) * R(p["f"])
    return {"va": va, "vs": v - va, "ba": ba, "bs": 10000 - v - ba, "q": va / (va + ba)}


@caso("av-bayes.formula")
def _(p, c):
    def q(e):
        s, g = (e["s"], e["f"]) if p["alvo"] == "apito" else (1 - e["s"], 1 - e["f"])
        return 1 / (1 + g * (1 - e["p"]) / (s * e["p"]))
    return {"q": q}


@caso("av-bayes.dois-sensores")
def _(p, c):  # em chances relativas (odds), passo a passo
    o1 = R(p["p"]) / (1 - R(p["p"])) * R(p["s"]) / R(p["f"])
    pr = lambda o: o / (1 + o)
    return {"a": pr(o1), "b": pr(o1 * R(p["s2"]) / R(p["f2"])), "c": pr(o1 * (1 - R(p["s2"])) / (1 - R(p["f2"])))}


@caso("av-bayes.decidir")
def _(p, c):
    pp, s, g = R(p["p"]), R(p["s"]), R(p["f"])
    return {"i": [[sp.solve(p["L"] * x - p["C"], x)[0], 1, False, True]], "c": pp * (s * p["C"] + (1 - s) * p["L"]) + (1 - pp) * g * p["C"]}


@caso("av-bayes.aniversario")
def _(p, c):
    def livre(k):
        r = Fraction(1)
        for i in range(k):
            r *= Fraction(p["m"] - i, p["m"])
        return r
    return {"q": 1 - livre(p["n"]), "k": next(k for k in range(1, 9999) if 1 - livre(k) >= Fraction(1, 2)), "e": lambda e: sum(1 / e["m"] for i in range(round(e["n"])) for j in range(i)) if e["n"] == round(e["n"]) else e["n"] * (e["n"] - 1) / 2 / e["m"]}


# ---------- provas ----------
@caso("av-quantificadores.cobertura")
def _(p, c):
    T, v = p["R"], lambda b: "v" if b else "f"
    col = list(zip(*T))
    return {"n": sum(map(all, T)), "p1": v(all(map(any, T))), "p2": v(any(map(all, T))), "p3": v(all(map(any, col))), "p4": v(any(map(all, col)))}


@caso("av-quantificadores.contraexemplos")
def _(p, c):
    q = x**2 - (p["a"] + p["b"]) * x + p["a"] * p["b"]
    I = sp.solveset(q <= 0 if p["estrito"] else q < 0, x, sp.S.Reals)
    return {"i": [[I.start, I.end, not I.left_open, not I.right_open]], "neg": c["neg"]}


@caso("av-quantificadores.colisoes")
def _(p, c):
    g = lambda v: (p["a"] * v + p["b"]) % p["m"]
    u, w = c["par"]
    assert u != w and 0 <= u < p["m"] and 0 <= w < p["m"] and g(u) == g(w)
    assert c["g"] not in {g(v) for v in range(p["m"])} and 0 <= c["g"] < p["m"]


@caso("av-quantificadores.tolerancia")
def _(p, c):
    maior = math.sqrt(p["c"] ** 2 + p["e"]) - p["c"]
    assert maior / 2 <= c["q"] <= maior
    return {"d": lambda e: e["E"] / abs(p["a"])}


@caso("av-inducao.soma")
def _(p, c):
    term = lambda k: p["a"] * k + p["b"]
    k = sp.symbols("k")
    S = sp.summation(term(k), (k, 1, n))
    return {"s": f(S, n), "t": f(sp.expand(S.subs(n, n + 1) - S), n)}


@caso("av-inducao.geometrica")
def _(p, c):
    T = lambda q: sum(p["c"] * p["r"] ** i for i in range(q + 1))
    return {"s": lambda e: T(round(e["n"])), "t": lambda e: T(round(e["n"]) + 1) - T(round(e["n"])), "q": T(5)}


@caso("av-inducao.desigualdade")
def _(p, c):
    ultimo = lambda ruim: max([0] + [q for q in range(1, 400) if ruim(q)]) + 1
    return {"p": ultimo(lambda q: (q + 1) ** 2 > p["a"] * q * q), "b": ultimo(lambda q: p["a"] ** q <= p["c"] * q * q)}


@caso("av-inducao.quebradas")
def _(p, c):
    P = lambda q: q * q + q + p["c"]
    base, passo = P(1) % 2 == 0, all((P(q + 1) - P(q)) % 2 == 0 for q in range(1, 99))
    return {"d": lambda e: P(e["n"] + 1) - P(e["n"]), "q": "ok" if base and passo else "base" if passo else "passo", "n": 1}


@caso("av-inducao.troco")
def _(p, c):
    paga = lambda v: any((v - p["q"] * j) % p["p"] == 0 for j in range(v // p["q"] + 1))
    u, w = c["t"]
    assert u >= 0 and w >= 0 and u * p["p"] + w * p["q"] == p["T"]
    return {"N": max(v for v in range(2 * p["p"] * p["q"]) if not paga(v)) + 1, "k": p["p"]}


# ---------- derivada, gradiente, integral ----------
@caso("av-derivada.quociente")
def _(p, c):
    g = lambda z: p["a"] * z**2 + p["b"] * z + p["c"]
    q = sp.cancel((g(x + h) - g(x)) / h)
    return {"q": f(q, x, h), "d": f(sp.limit(q, h, 0), x)}


@caso("av-derivada.cadeia")
def _(p, c):
    d = lambda e, s: f(sp.diff(e, s), s)
    return {"p": d((p["a"] * x**2 + p["b"]) ** p["n"], x), "q": d(sp.exp(-p["k"] * x**2), x), "w": d((sp.sin if p["s"] else sp.cos)(p["m"] * t + 1), t)}


@caso("av-derivada.produto")
def _(p, c):
    d = sp.diff((p["a"] * t + p["b"]) * sp.exp(-t / p["k"]), t)
    return {"d": f(d, t), "t": sp.solve(sp.simplify(d * sp.exp(t / p["k"])), t)[0]}


@caso("av-derivada.tangente")
def _(p, c):
    x0 = p["n"] ** 2
    r = sp.sqrt(x0) + sp.diff(sp.sqrt(a), a).subs(a, x0) * (x - x0)
    v = r.subs(x, p["x"])
    return {"r": f(r, x), "v": v, "o": "passa" if v > sp.sqrt(p["x"]) else "falta"}


@caso("av-derivada.velocidade")
def _(p, c):
    v = sp.symbols("v", positive=True)
    G = (R(p["a"]) * v**3 + p["b"]) / v
    v0 = [s for s in sp.solve(sp.diff(G, v), v) if s.is_positive][0]
    assert sp.diff(G, v, 2).subs(v, v0) > 0
    return {"G": lambda e: float(G.subs(v, R(e["v"]))), "v": v0, "L": p["D"] * G.subs(v, v0)}


@caso("av-gradiente.parciais")
def _(p, c):
    g = p["a"] * x**2 + p["b"] * x * y + p["c"] * y**2 + p["d"] * x + p["e"] * y
    fx, fy = sp.diff(g, x), sp.diff(g, y)
    em = {x: p["P"][0], y: p["P"][1]}
    return {"fx": f(fx, x, y), "fy": f(fy, x, y), "g": [fx.subs(em), fy.subs(em)]}


@caso("av-gradiente.direcao")
def _(p, c):
    g = np.array(p["g"], float)
    ang = np.linspace(0, 2 * np.pi, 720001)
    todas = g[0] * np.cos(ang) + g[1] * np.sin(ang)  # procura a pior queda em todas as direções
    k = ang[todas.argmin()]
    d = np.array(c["d"], float)
    assert np.allclose(d / np.linalg.norm(d), [np.cos(k), np.sin(k)], atol=1e-4)
    return {"m": Perto(todas.min(), 1e-6), "c": float(g @ p["u"]) / np.linalg.norm(p["u"])}


@caso("av-gradiente.passos")
def _(p, c):
    g = (p["a"] * x**2 + p["b"] * y**2) / 2
    P, out = [R(p["x"]), R(p["y"])], {}
    for i in (1, 2, 3):
        P = [q - R(p["n"]) * sp.diff(g, s).subs({x: P[0], y: P[1]}) for q, s in zip(P, (x, y))]
        out[f"p{i}"] = P
    return out


def fator(eta, p):
    return max(abs(1 - eta * p["a"]), abs(1 - eta * p["b"]))


@caso("av-gradiente.limite")
def _(p, c):
    etas = np.linspace(0, 2 / p["b"] * 1.2, 1200001)
    fs = np.maximum(abs(1 - etas * p["a"]), abs(1 - etas * p["b"]))
    o = etas[fs.argmin()]
    assert abs(fator(2 / p["b"], p) - 1) < 1e-12 and fator(1.99 / p["b"], p) < 1 < fator(2.01 / p["b"], p)
    return {"i": [[0, 2 / p["b"], False, False]], "o": Perto(o, 1e-4), "q": Perto(fs.min(), 1e-4)}


@caso("av-gradiente.vale-errado")
def _(p, c):
    k3, k2 = [int(v) for v in re.findall(r"x\^4 (-?\d+)x\^3 \+ (\d+)x\^2", p["_pedido"])[0]]
    H = 3 * x**4 + k3 * x**3 + k2 * x**2
    z = sorted(sp.solve(sp.diff(H, x), x))
    fundo = min(z, key=lambda v: H.subs(x, v))
    dh = sp.lambdify(x, sp.diff(H, x))
    def chega(v):
        for _ in range(60000):
            v -= 2e-4 * dh(v)
        return v
    i = c["i"][0]
    borda = i[1] if i[0] == "-inf" else i[0]
    for passo in (-.3, .3):
        errado = abs(chega(float(borda) + passo) - float(fundo)) > .01
        assert errado == ((passo < 0) == (i[0] == "-inf"))
    assert borda in z
    return {"c": z, "g": fundo}


@caso("av-gradiente.bateria")
def _(p, c):
    X = [p["x"], p["y"]]
    passos = int(re.search(r"dá para (\d+) passos", p["_pedido"])[1])
    for _ in range(passos):
        X = [X[0] - c["n"] * p["a"] * X[0], X[1] - c["n"] * p["b"] * X[1]]
    assert abs(X[0]) < .01 * abs(p["x"]) and abs(X[1]) < .01 * abs(p["y"])
    return {"m": R(2) / max(p["a"], p["b"])}


@caso("av-integral.vazao")
def _(p, c):
    v = np.array(p["v"], float); d = p["d"] * 60
    return {"e": v[:-1].sum() * d, "d": v[1:].sum() * d, "t": np.interp(np.arange(0, (len(v) - 1) * d) + .5, np.arange(len(v)) * d, v).sum()}


@caso("av-integral.limite")
def _(p, c):
    S = lambda q: sum(Fraction(p["a"] * p["b"] * i, q) * Fraction(p["b"], q) for i in range(1, q + 1))
    l = Fraction(p["a"] * p["b"] ** 2, 2)
    return {"s": lambda e: float(S(round(e["n"]))), "l": sp.integrate(p["a"] * x, (x, 0, p["b"])), "n": next(q for q in range(1, 999) if abs(S(q) - l) < l / 100)}


@caso("av-integral.primitiva")
def _(p, c):
    q, sinal, l = re.findall(r"v\(t\) = (-?\d+)t\^2 ([+-]) (\d*)t", p["_pedido"])[0]  # a velocidade que a pessoa lê
    v = int(q) * t**2 + int(sinal + (l or "1")) * t
    i, j = map(int, re.findall(r"entre \$t = (\d+)\$ e \$t = (\d+)\$", p["_pedido"])[0])
    return {"s": f(p["c"] + sp.integrate(v, (t, 0, t)), t), "d": sp.integrate(v, (t, i, j)), "e": sp.integrate(p["m"] * sp.exp(-x), (x, 0, p["k"]))}


@caso("av-integral.precisao")
def _(p, c):
    M = abs(sp.diff(p["a"] * x**2 + 1, x, 2))
    erro = lambda q: M * R(p["b"]) ** 3 / (12 * q**2)
    m = re.findall(r"quando \$n\$ (\w+)", p["_pedido"])[0]
    k = {"dobra": 2, "triplica": 3, "quadruplica": 4}.get(m, 10)
    return {"M": M, "n": next(q for q in range(1, 99999) if erro(q) <= R(p["e"])), "k": k * k}


@caso("av-integral.tanque")
def _(p, c):
    e, s2, s0 = map(int, re.findall(r"põe \$(\d+)t\$ litros por hora e o ralo tira \$(\d+)t\^2 \+ (\d+)\$", p["_pedido"])[0])
    V = p["V"] + sp.integrate(e * t - s2 * t**2 - s0, (t, 0, t))
    pts = [0, p["T"]] + [z for z in sp.solve(sp.diff(V, t), t) if 0 < z < p["T"]]
    mx, mn = max(pts, key=lambda z: V.subs(t, z)), min(pts, key=lambda z: V.subs(t, z))
    return {"M": mx, "m": mn, "v": V.subs(t, mx)}


# ---------- métodos ----------
@caso("av-newton.deduzir")
def _(p, c):
    X, A = sp.symbols("X A", positive=True)
    g = X ** p["n"] - A
    N = X - g / sp.diff(g, X)
    x1 = N.subs({X: p["x0"], A: p["a"]})
    return {"N": lambda e: float(N.subs({X: R(e["x"]), A: R(e["a"])})), "x1": x1, "x2": N.subs({X: x1, A: p["a"]})}


@caso("av-newton.corrida")
def _(p, c):
    alvo, tam, b = Fraction(1, 10 ** p["k"]), Fraction(p["L"]), 0
    while tam > alvo:
        tam /= 2; b += 1
    e, q = Decimal(str(p["e0"])), 0
    while e > Decimal(10) ** -p["k"]:
        e = p["K"] * e * e; q += 1
    return {"b": b, "n": q, "c": math.log(10) / math.log(2)}


@caso("av-newton.ciclo")
def _(p, c):
    g = x**3 - 2 * p["c"] ** 2 * x + 2 * p["c"] ** 3
    N = x - g / sp.diff(g, x)
    x1 = N.subs(x, 0); x2 = N.subs(x, x1)
    return {"x1": x1, "x2": x2, "o": "ciclo" if x2 == 0 else "?", "z": sp.solve(sp.diff(g, x), x)}


@caso("av-newton.boia")
def _(p, c):
    r, d = p["R"], p["d"]
    lo, hi = 0.0, 2.0 * r  # bissecção direto na fração submersa
    frac = lambda q: (math.pi * q * q * (3 * r - q) / 3) / (4 * math.pi * r**3 / 3)
    for _ in range(80):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if frac(m) < d else (lo, m)
    vals = [v / (frac(e["h"]) - d) for e, v in c["f"]["em"]]
    assert np.allclose(vals, vals[0], rtol=1e-6), "f(h) não é múltiplo da equação de equilíbrio"
    return {"h": Perto(lo, 6e-6)}


@caso("av-flutuante.binario")
def _(p, c):
    q = Fraction(p["_pedido"].split("Escreva ")[1].split(" ")[0])
    pot = lambda v: v & (v - 1) == 0
    return {"m": q.numerator, "k": int(math.log2(q.denominator)), "c": [d for d in p["D"] if pot(d)]}


@caso("av-flutuante.vaos")
def _(p, c):
    maquina = sorted(Fraction(2) ** e * (1 + Fraction(i, 2 ** p["p"])) for e in range(-2, 11) for i in range(2 ** p["p"]))
    X = Fraction(str(p["x"]))
    j = next(i for i, v in enumerate(maquina) if v > X)
    pior = max(max((X2 - u) / X2 for X2 in [(u + w) / 2]) for u, w in zip(maquina, maquina[1:]))
    e = next(Fraction(1, 2**k) for k in range(30, -1, -1) if Fraction(1, 2**k) >= pior)
    return {"u": maquina[j] - maquina[j - 1], "g": min(maquina, key=lambda v: abs(v - X)), "e": e}


@caso("av-flutuante.relogio")
def _(p, c):
    tipo = {23: np.float32, 52: np.float64, 10: np.float16}.get(p["p"])
    s = Fraction(2) ** (p["p"] + 1 - p["m"])
    if tipo is not None:
        d = tipo(2.0 ** -p["m"]); v = tipo(float(s))
        assert v + d == v and np.nextafter(v, tipo(0)) + d != np.nextafter(v, tipo(0))
        q = 2 ** (p["p"] + 1)
        assert int(tipo(q)) == q and int(tipo(q + 1)) != q + 1
    return {"s": s, "h": s / 3600, "n": 2 ** (p["p"] + 1) + 1}


@caso("av-flutuante.cancelamento")
def _(p, c):
    k = p["a"]
    g = {"raiz": lambda v: (v + k).sqrt() - v.sqrt(), "frac": lambda v: 1 / v - 1 / (v + k), "ln": lambda v: (v + k) ** 2 - v**2}[p["q"]]
    return {"f": lambda e: float(g(Decimal(e["x"])))}


@caso("av-flutuante.bhaskara")
def _(p, c):
    raiz = lambda b, q: (b - (b * b - 4 * q).sqrt()) / 2
    return {"f": lambda e: float(raiz(Decimal(e["b"]), Decimal(e["c"]))), "x": Perto(float(raiz(Decimal(p["b"]), Decimal(p["c"]))), 1e-4)}


# ---------- estrutura ----------
def par(M, v, l):
    M, v = np.array(M, float), np.array(v, float)
    assert np.linalg.norm(v) > 0 and np.allclose(M @ v, l * v)


@caso("av-autovetores.procurar")
def _(p, c):
    par(p["A"], c["v"], c["l"])
    assert min(abs(np.linalg.eigvals(np.array(p["A"], float)) - c["l"])) < 1e-6


@caso("av-autovetores.equacao")
def _(p, c):
    A = Mat(p["A"]); q = sp.expand((A - L * sp.eye(2)).det())
    v = sp.solve(q, L)
    par(p["A"], c["v"], float(max(v)))
    return {"q": f(q, L), "l": v}


@caso("av-autovetores.praias")
def _(p, c):
    A = Mat([[1 - R(p["p"]), p["q"]], [p["p"], 1 - R(p["q"])]])
    M = np.array(A, float); v = np.array([p["N"], 0.0])
    fim = np.linalg.matrix_power(M, 4000) @ v
    d0, k = np.linalg.norm(v - fim), 0
    while np.linalg.norm(v - fim) >= .01 * d0:
        v = M @ v; k += 1
    return {"A": list(A), "e": Perto(fim, 1e-7), "l": min(A.eigenvals()), "t": k}


@caso("av-autovetores.potencia")
def _(p, c):
    B = sp.Matrix([p["u"], p["v"]]).T
    X = [p["c"] * p["u"][i] + p["d"] * p["v"][i] for i in (0, 1)]
    A = Mat(p["A"])
    um = lambda k: (A**k * sp.Matrix(X))
    g = um(200)
    return {"c": list(B.LUsolve(sp.Matrix(X))), "f": lambda e: float(um(round(e["n"]))[0]), "r": Perto(float(g[1] / g[0]), 1e-9)}


@caso("av-autovetores.projetar")
def _(p, c):
    P = sp.Matrix([p["u"], p["v"]]).T
    A = P * sp.diag(R(p["l"]), R(p["m"])) * P.inv()
    return {"A": list(A), "d": abs(A.det())}  # área não tem sinal


@caso("av-restos.reduzir")
def _(p, c):
    dia = p["d"]
    for _ in range(p["k"]):
        dia = dia % 7 + 1
    return {"q": p["a"] * p["b"] % p["m"], "n": -p["c"] % p["m"], "w": dia}


@caso("av-restos.potencia")
def _(p, c):
    q = lambda e: math.prod([p["a"]] * e) % p["m"]
    return {"q": [q(2), q(4), q(8)], "f": q(p["e"]), "n": 5 + bin(p["e"]).count("1") - 1}


@caso("av-restos.inverso")
def _(p, c):
    u, w = c["b"]
    assert p["a"] * u + p["m"] * w == 1
    return {"i": next(k for k in range(1, p["m"]) if k * p["a"] % p["m"] == 1), "z": next(k for k in range(p["m"]) if k * p["a"] % p["m"] == p["c"])}


@caso("av-restos.quebrar")
def _(p, c):
    pares = [(int(u), int(w)) for u, w in re.findall(r"\((\d+)\) virou \*\*\w\*\* \((\d+)\)", p["_pedido"])]
    cif = re.findall(r"palavra \*\*(\w+)\*\*", p["_pedido"])[0]
    assert len(pares) == 2
    boas = [(i, j) for i in range(26) for j in range(26) if all((i * u + j) % 26 == w for u, w in pares) and math.gcd(i, 26) == 1]
    assert len(boas) == 1, boas
    i, j = boas[0]
    volta = {chr(97 + (i * k + j) % 26): chr(97 + k) for k in range(26)}
    return {"a": i, "b": j, "w": "".join(volta[l] for l in cif)}


@caso("av-restos.publica")
def _(p, c):
    nn, e = map(int, re.findall(r"n = (\d+)\$, \$e = (\d+)", p["_pedido"])[0])
    C = int(re.findall(r"interceptou \$C = (\d+)", p["_pedido"])[0])
    f1 = next(d for d in range(2, nn) if nn % d == 0)
    phi = (f1 - 1) * (nn // f1 - 1)
    d = next(k for k in range(1, phi) if k * e % phi == 1)
    M = [m for m in range(nn) if pow(m, e, nn) == C]
    assert len(M) == 1
    return {"f": [f1, nn // f1], "d": d, "M": M[0]}


# ---------- projeto ----------
T = np.arange(0, 11, 2.0)


@caso("av-projeto.reta")
def _(p, c):
    X = np.column_stack([T, np.ones(6)]); Y = np.array(p["y"], float)
    s = np.linalg.lstsq(X, Y, rcond=None)[0]
    return {"N": np.column_stack([X.T @ X, X.T @ Y]).ravel(), "a": Perto(s[0], 1e-3), "b": Perto(s[1], 1e-2)}


@caso("av-projeto.residuos")
def _(p, c):
    Y = np.array(p["y"], float); s = np.polyfit(T, Y, 1); e = Y - np.polyval(s, T)
    s2 = np.polyfit(T, Y, 2)  # um arco quer dizer: a parábola explica bem mais que a reta
    ganho = (e**2).sum() / ((Y - np.polyval(s2, T)) ** 2).sum()
    assert (ganho > 8) == (p["tipo"] != "reta"), ganho
    return {"e": Perto(e, .11), "o": "reta" if p["tipo"] == "reta" else "arco"}


@caso("av-projeto.descida")
def _(p, c):
    A_, B_ = sp.symbols("A_ B_")
    S = sum((A_ * i + B_ - v) ** 2 for i, v in zip((-1, 0, 1), p["y"]))
    em = {A_: p["a"], B_: p["b"]}
    g = [sp.diff(S, s).subs(em) for s in (A_, B_)]
    maior = max(sp.hessian(S, (A_, B_)).eigenvals())
    return {"g": g, "q": [p["a"] - R(p["n"]) * g[0], p["b"] - R(p["n"]) * g[1]], "i": [[0, sp.Rational(2) / maior, False, False]]}


@caso("av-projeto.modelo")
def _(p, c):
    lei = {"reta": lambda q: p["A"] + p["k"] * q, "quad": lambda q: p["A"] + p["k"] * q * q, "exp": lambda q: p["A"] * np.exp(-p["k"] * q)}[p["tipo"]]
    assert np.allclose(lei(T), p["y"], rtol=.012), "as medidas não seguem a lei com ruído de até 1%"
    q = np.linspace(0, 20, 4000001); v = lei(q)
    acha = lambda alvo: q[abs(v - alvo).argmin()]
    ate = q <= acha(p["L"])
    pontas = sorted([acha(p["L"] / 1.05), acha(p["L"] / .95)])
    return {"T": Perto(acha(p["L"]), 1e-3), "V": Perto(np.trapezoid(v[ate], q[ate]) if hasattr(np, "trapezoid") else np.trapz(v[ate], q[ate]), .5), "I": [[Perto(pontas[0], 1e-3), Perto(pontas[1], 1e-3), True, True]],
            "f": lambda e: float(lei(e["t"]))}


# ---------- comparação ----------
class Perto:  # valor com tolerância absoluta própria, quando o caminho é numérico
    def __init__(self, v, tol): self.v, self.tol = v, tol


def num(v):
    return {"inf": math.inf, "-inf": -math.inf}.get(v, v) if isinstance(v, str) else float(v)


def igual(meu, dele):
    if isinstance(meu, Perto):
        return np.allclose(np.array(meu.v, float).ravel(), np.array(dele, float).ravel(), rtol=0, atol=meu.tol)
    if callable(meu):
        return all(abs(meu(e) - v) <= 1e-7 * max(1, abs(v), abs(meu(e))) for e, v in dele["em"])
    if isinstance(meu, bool) or isinstance(dele, bool):
        return bool(meu) == dele
    if isinstance(meu, str):
        return meu == dele
    if isinstance(meu, (list, tuple, np.ndarray)):
        return len(meu) == len(dele) and all(map(igual, meu, dele))
    a1, b1 = num(meu), num(dele)
    return a1 == b1 or abs(a1 - b1) <= 1e-7 * max(1, abs(a1), abs(b1))


amostras = json.load(open(sys.argv[1], encoding="utf-8"))
CONJ = {("av-gradiente.vale-errado", "c"), ("av-newton.ciclo", "z"), ("av-flutuante.binario", "c"), ("av-autovetores.equacao", "l"), ("av-restos.publica", "f")}
contas, falhas = {}, []
for s in amostras:
    nome, p, certo = s["ex"], {**s["p"], "_pedido": s["pedido"]}, s["certo"]
    if nome.split(".")[1] in ("irracional", "divisivel"):
        continue  # provas: a ordem das linhas é conferida em avancado.test.mjs
    if nome not in CASOS:
        falhas.append(f"{nome}: sem conferência independente"); continue
    try:
        meu = CASOS[nome](p, certo) or {}
        for k, v in meu.items():
            d = certo[k]
            if (nome, k) in CONJ:
                v, d = sorted(map(num, v)), sorted(map(num, d))
            if not igual(v, d):
                falhas.append(f"{nome}.{k}: aqui {v}, no jogo {d}, dados {s['p']}")
    except Exception as e:  # uma conta que não fecha também é falha
        falhas.append(f"{nome}: {type(e).__name__} {e} dados {s['p']}")
    contas[nome] = contas.get(nome, 0) + 1
print(f"{len(contas)} exercícios refeitos por outro caminho, {sum(contas.values())} sorteios")
for m in falhas[:40]:
    print("✗", m)
sys.exit(1 if falhas else 0)
