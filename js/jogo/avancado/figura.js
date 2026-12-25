// Nautilus.math · nível avançado: a figura de um exercício (eixos, curvas, vetores, regiões), refeita a cada valor digitado.
import { tx, getLang } from '../i18n.js';
import { s } from '../ui.js';
import { avaliar } from './algebra.js';
import { numeros, corrido } from './formula.js';

let W = 520; const M = { e: 46, d: 18, c: 18, b: 34 };
const passoBom = v => { const p = 10 ** Math.floor(Math.log10(v)), q = v / p; return (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10) * p; };
const rotulo = v => numeros(String(Number(v.toPrecision(6))), getLang()).replace('-', '−');
let conta = 0;

export function desenhar(svg, F) {
  let [x0, x1] = F.x, [y0, y1] = F.y;
  // desenhada quase no tamanho em que aparece: no celular os números da figura não encolhem junto com ela
  W = Math.max(250, Math.min(520, svg.clientWidth || (innerWidth <= 960 ? innerWidth - 56 : 480)));
  const larg = W - M.e - M.d;
  let alt = F.iguais ? larg * (y1 - y0) / (x1 - x0) : Math.min(300, W * .72);
  // com escala igual nos dois eixos, uma figura alta demais ganha espaço dos lados em vez de crescer
  if (alt > 440) { const k = alt / 440, meio = (x0 + x1) / 2, r = (x1 - x0) / 2 * k; x0 = meio - r; x1 = meio + r; alt = 440; }
  const H = alt + M.c + M.b, X = x => M.e + (x - x0) / (x1 - x0) * larg, Y = y => M.c + (y1 - y) / (y1 - y0) * alt;
  const f = n => Math.round(Math.max(-4000, Math.min(4000, n)) * 10) / 10, P = p => `${f(X(p[0]))},${f(Y(p[1]))}`;
  const id = `fg-${++conta}`, eixos = s('g', { class: 'fg-eixos' }), corpo = s('g', { 'clip-path': `url(#${id})` }), nomes = s('g', { class: 'fg-nomes' });
  if (!F.semEixos) {
    const px = passoBom((x1 - x0) / Math.min(6, larg / 52)), py = passoBom((y1 - y0) / 5), zx = x0 <= 0 && x1 >= 0 ? 0 : x0, zy = y0 <= 0 && y1 >= 0 ? 0 : y0;
    for (let k = Math.ceil(x0 / px - 1e-9); k * px <= x1 + 1e-9; k++) { const v = k * px; eixos.append(s('line', { x1: f(X(v)), x2: f(X(v)), y1: M.c, y2: M.c + alt }), s('text', { x: f(X(v)), y: M.c + alt + 18, 'text-anchor': 'middle' }, rotulo(v))); }
    for (let k = Math.ceil(y0 / py - 1e-9); k * py <= y1 + 1e-9; k++) { const v = k * py; eixos.append(s('line', { y1: f(Y(v)), y2: f(Y(v)), x1: M.e, x2: M.e + larg }), s('text', { x: M.e - 7, y: f(Y(v)) + 4, 'text-anchor': 'end' }, rotulo(v))); }
    eixos.append(s('line', { class: 'fg-zero', x1: M.e, x2: M.e + larg, y1: f(Y(zy)), y2: f(Y(zy)) }), s('line', { class: 'fg-zero', y1: M.c, y2: M.c + alt, x1: f(X(zx)), x2: f(X(zx)) }));
    if (F.rotX) nomes.append(s('text', { class: 'fg-eixo', x: M.e + larg, y: H - 2, 'text-anchor': 'end' }, corrido(tx(F.rotX), getLang())));
    if (F.rotY) nomes.append(s('text', { class: 'fg-eixo', x: 4, y: 12 }, corrido(tx(F.rotY), getLang())));
  }
  const caminho = (pts, cls) => { let d = '', solto = true; for (const p of pts) { if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) { solto = true; continue; } d += (solto ? 'M' : 'L') + P(p); solto = false; } if (d) corpo.append(s('path', { class: `fg-l ${cls}`, d })); };
  const nome = (p, t, cls, dx = 8, dy = -8) => { if (t && p.every(Number.isFinite)) nomes.append(s('text', { class: `fg-rot ${cls}`, x: Math.max(M.e, Math.min(W - 30, f(X(p[0])) + dx)), y: Math.max(14, Math.min(H - 22, f(Y(p[1])) + dy)) }, corrido(tx(t), getLang()))); };
  for (const it of (F.itens || []).filter(Boolean)) {
    const cls = `c-${it.cor || 'ouro'}${it.trac ? ' trac' : ''}`;
    if (it.k === 'curva' || it.k === 'param') {
      const n = 320, pts = [], g = it.k === 'param' ? it.f : it.arv ? x => [x, avaliar(it.arv, { [Array.isArray(it.vars) ? it.vars[0] : it.vars]: x })] : x => [x, it.f(x)];
      const a = it.k === 'param' ? it.de : x0, b = it.k === 'param' ? it.ate : x1, margem = (y1 - y0) * 3;
      let ant = null;
      for (let i = 0; i <= n; i++) { let p; try { p = g(a + (b - a) * i / n); } catch { p = null; } if (p && ant && Math.abs(p[1] - ant[1]) > margem) pts.push(null); pts.push(p); ant = p; }
      caminho(pts, cls);
      if (it.rot) { const p = pts.filter(Boolean)[Math.round(n * .8)]; if (p) nome(p, it.rot, cls); }
    } else if (it.k === 'seg') { caminho([it.a, it.b], cls); nome([(it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2], it.rot, cls); }
    else if (it.k === 'caminho') { caminho(it.pts, cls); }
    else if (it.k === 'poli') { if (it.pts.every(p => p.every(Number.isFinite))) corpo.append(s('polygon', { class: `fg-p ${cls}${it.cheio ? ' cheio' : ''}`, points: it.pts.map(P).join(' ') })); nome(it.pts[0], it.rot, cls); }
    else if (it.k === 'ponto') { if (it.p.every(Number.isFinite)) corpo.append(s('circle', { class: `fg-o ${cls}`, cx: f(X(it.p[0])), cy: f(Y(it.p[1])), r: 5.5 })); nome(it.p, it.rot, cls); }
    else if (it.k === 'vetor' && it.v.every(Number.isFinite)) {
      const o = it.de || [0, 0], fim = [o[0] + it.v[0], o[1] + it.v[1]], a = Math.atan2(Y(fim[1]) - Y(o[1]), X(fim[0]) - X(o[0])), q = [X(fim[0]), Y(fim[1])];
      if (Math.hypot(it.v[0], it.v[1]) < 1e-9) corpo.append(s('circle', { class: `fg-o ${cls}`, cx: f(q[0]), cy: f(q[1]), r: 4 }));
      else { caminho([o, fim], cls); corpo.append(s('polygon', { class: `fg-s ${cls}`, points: [[0, 0], [-13, 5.5], [-13, -5.5]].map(([u, w]) => `${f(q[0] + u * Math.cos(a) - w * Math.sin(a))},${f(q[1] + u * Math.sin(a) + w * Math.cos(a))}`).join(' ') })); }
      nome(fim, it.rot, cls);
    }
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${Math.round(H)}`);
  svg.setAttribute('aria-label', corrido(tx(F.desc), getLang()));
  svg.replaceChildren(s('clipPath', { id }, s('rect', { x: M.e, y: M.c, width: larg, height: alt })), eixos, corpo, nomes);
  return svg;
}
export const figura = F => desenhar(s('svg', { class: 'av-fig', role: 'img' }), F);
