"""Gera img/icone.svg: concha de náutilo em espiral logarítmica, com câmaras.

r = a·e^(bθ). As paredes das câmaras (septos) ligam um ponto da espiral ao ponto
uma volta para dentro. Uso: python3 ferramentas/gerar_icone.py
"""
import math, pathlib

FUNDO, OURO, BRUMA, MARFIM = "#233C61", "#C19C55", "#7089A3", "#F5F0DE"
CX, CY, A, B = 30.0, 33.0, 1.05, 0.165
VOLTAS = 3.05

def ponto(t):
    r = A * math.exp(B * t)
    return CX + r * math.cos(t), CY - r * math.sin(t)

def espiral(t0, t1, passos=260):
    pts = [ponto(t0 + (t1 - t0) * i / passos) for i in range(passos + 1)]
    return "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in pts)

fim = VOLTAS * 2 * math.pi
septos = []
n = 16
for i in range(n):
    t = fim - 2 * math.pi * 0.95 * i / n
    if t - 2 * math.pi < 0.6:
        break
    (x1, y1), (x2, y2) = ponto(t), ponto(t - 2 * math.pi)
    septos.append(f'<path d="M{x1:.2f} {y1:.2f} Q{(x1+x2)/2+ (y1-y2)*0.12:.2f} {(y1+y2)/2 - (x1-x2)*0.12:.2f} {x2:.2f} {y2:.2f}"/>')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><symbol id="i" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{FUNDO}"/><g stroke="{MARFIM}" stroke-opacity=".10" stroke-width=".6"><path d="M8 16h48M8 32h48M8 48h48M16 8v48M32 8v48M48 8v48"/></g><g fill="none" stroke="{BRUMA}" stroke-width="1.1" stroke-linecap="round">{"".join(septos)}</g><path d="{espiral(0.3, fim)}" fill="none" stroke="{OURO}" stroke-width="2.6" stroke-linecap="round"/><path d="{espiral(fim - 2*math.pi, fim, 120)}" fill="none" stroke="{MARFIM}" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/></symbol><use href="#i"/></svg>
'''
pathlib.Path(__file__).resolve().parent.parent.joinpath("img/icone.svg").write_text(svg)
print("img/icone.svg gerado")
