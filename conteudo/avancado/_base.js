// Peças comuns das missões avançadas: texto nos dois idiomas e escrita de polinômios e matrizes para as fórmulas.
export { B } from '../../js/jogo/avancado/algebra.js';

// pol([[2, 'x^2'], [-1, 'x'], [3, '']]) → "2x^2 - x + 3"
export function pol(termos) {
  let s = '';
  for (const [c, q] of termos) {
    if (!c) continue;
    const a = Math.abs(c), corpo = q ? (a === 1 ? q : `${a}${/^\d/.test(q) ? '*' : ''}${q}`) : String(a);
    s += s ? ` ${c < 0 ? '-' : '+'} ${corpo}` : `${c < 0 ? '-' : ''}${corpo}`;
  }
  return s || '0';
}
export const mat = M => `[${M.map(l => l.join(', ')).join('; ')}]`;
export const col = v => `[${v.join('; ')}]`;
export const par = v => `(${v.join(', ')})`;
// arredonda sem sobras do binário: 0.1 + 0.2 → 0.3
export const r = (v, c = 6) => Number(v.toFixed(c));
export const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
export const aplica = (M, v) => M.map(l => l.reduce((s, x, i) => s + x * v[i], 0));
export const vezes = (A, Bm) => A.map(l => Bm[0].map((_, j) => l.reduce((s, x, k) => s + x * Bm[k][j], 0)));
// inteiro grande com espaço fino a cada três algarismos: serve nos dois idiomas e não se confunde com casa decimal
export const milhar = v => String(v).replace(/\B(?=(\d{3})+$)/g, '\u202f');
export const faixa = (n, f) => Array.from({ length: n }, (_, i) => f(i));
