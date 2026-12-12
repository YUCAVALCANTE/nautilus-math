// Nautilus.math: regras puras (sem tela), testadas no Node em testes/logica.test.mjs.
// Conjuntos (regiões do diagrama de Venn), vetores, matrizes 2x2, leitura de números e níveis.

// ---------- números ----------
// Aceita vírgula ou ponto, frações (3/4), raízes (√20, raiz 20, sqrt(20)) e um sinal na frente.
export function lerNumero(texto) {
  let s = String(texto ?? '').trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return null;
  let sinal = 1;
  if (s[0] === '-') { sinal = -1; s = s.slice(1); } else if (s[0] === '+') s = s.slice(1);
  const dec = x => (/^\d+(?:[.,]\d+)?$|^[.,]\d+$/.test(x) ? Number(x.replace(',', '.')) : null);
  let m;
  if ((m = s.match(/^(?:(\d+(?:[.,]\d+)?)\*?)?(?:√|raiz|sqrt)\(?(\d+(?:[.,]\d+)?)\)?$/))) {
    const k = m[1] ? dec(m[1]) : 1;
    return sinal * k * Math.sqrt(dec(m[2]));
  }
  if ((m = s.match(/^(\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)$/))) {
    const b = dec(m[2]);
    return b ? sinal * dec(m[1]) / b : null;
  }
  const v = dec(s);
  return v == null ? null : sinal * v;
}

export const perto = (a, b, tol = 0.01) => a != null && b != null && Math.abs(a - b) <= tol + 1e-9;

// Formata com vírgula em PT e até 2 casas; -0 vira 0.
export function fmt(v, lang = 'pt', casas = 2) {
  if (v == null || !isFinite(v)) return '—';
  const r = Math.round(v * 10 ** casas) / 10 ** casas;
  const s = String(Object.is(r, -0) ? 0 : r);
  return lang === 'en' ? s : s.replace('.', ',');
}

// Raiz exata quando o radicando é inteiro: √25 = 5, √20 = 2√5, √13.
export function raizExata(n) {
  if (!Number.isInteger(n) || n < 0) return null;
  const r = Math.round(Math.sqrt(n));
  if (r * r === n) return String(r);
  let fora = 1, dentro = n;
  for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (dentro % (k * k) === 0) { fora *= k; dentro /= k * k; break; }
  return fora > 1 ? `${fora}√${dentro}` : `√${dentro}`;
}

// ---------- conjuntos ----------
// O diagrama de dois conjuntos tem quatro regiões: só A, A e B, só B, fora dos dois.
export const REGIOES = ['a', 'ab', 'b', 'fora'];
export const regiaoDe = (emA, emB) => (emA && emB ? 'ab' : emA ? 'a' : emB ? 'b' : 'fora');
const MEMBROS = { a: [true, false], ab: [true, true], b: [false, true], fora: [false, false] };

// Avalia uma expressão de conjuntos (A, B, ∪, ∩, ∖, Δ, complemento ᶜ ou ', parênteses) e devolve as regiões que ela cobre.
export function regioesDe(expr) {
  const fichas = String(expr).replace(/\s+/g, '').replace(/[ᶜ']/g, 'c').replace(/\\/g, '∖').replace(/−/g, '∖').split('');
  let i = 0;
  const olhar = () => fichas[i];
  function primario(m) {
    const f = fichas[i++];
    let v;
    if (f === 'A') v = m[0];
    else if (f === 'B') v = m[1];
    else if (f === '(') { v = binario(m); if (fichas[i++] !== ')') throw new Error('falta )'); }
    else throw new Error(`símbolo inesperado: ${f}`);
    while (olhar() === 'c') { i++; v = !v; }
    return v;
  }
  function binario(m) {
    let v = primario(m);
    while (olhar() && '∪∩∖Δ'.includes(olhar())) {
      const op = fichas[i++];
      const d = primario(m);
      v = op === '∪' ? v || d : op === '∩' ? v && d : op === '∖' ? v && !d : v !== d;
    }
    return v;
  }
  return REGIOES.filter(r => {
    i = 0;
    const v = binario(MEMBROS[r]);
    if (i !== fichas.length) throw new Error('expressão incompleta');
    return v;
  });
}

export const mesmasRegioes = (x, y) => x.length === y.length && x.every(r => y.includes(r));

// |A ∪ B| = |A| + |B| − |A ∩ B|
export const uniao = (a, b, ab) => a + b - ab;

// Contagem por região a partir dos itens { a: bool, b: bool }
export function contarRegioes(itens) {
  const n = { a: 0, ab: 0, b: 0, fora: 0 };
  itens.forEach(it => { n[regiaoDe(it.a, it.b)]++; });
  return n;
}

// ---------- vetores ----------
export const soma = (...vs) => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
export const sub = (u, v) => [u[0] - v[0], u[1] - v[1]];
export const escalar = (u, v) => u[0] * v[0] + u[1] * v[1];
export const norma2 = u => escalar(u, u);
export const norma = u => Math.sqrt(norma2(u));
export const distancia = (u, v) => norma(sub(u, v));
// Similaridade de cosseno; indefinida (null) se algum vetor for nulo.
export function cosseno(u, v) {
  const n = norma(u) * norma(v);
  return n === 0 ? null : escalar(u, v) / n;
}
export const iguaisV = (u, v, tol = 1e-6) => Math.abs(u[0] - v[0]) <= tol && Math.abs(u[1] - v[1]) <= tol;

// Condições que uma etapa de vetores pode pedir. Cada uma recebe os vetores livres (e os fixos) e diz se está atendida.
// Aceitam qualquer solução válida, não uma resposta única.
export const CONDICOES = {
  // a soma de todos os vetores (fixos + livres) chega ao alvo
  soma_alvo: ({ livres, fixos, alvo }) => iguaisV(soma(...fixos, ...livres), alvo),
  // o (primeiro) vetor livre é igual ao alvo
  igual: ({ livres, alvo }) => iguaisV(livres[0], alvo),
  // tem a norma pedida (qualquer direção)
  norma: ({ livres, valor }) => perto(norma(livres[0]), valor, 1e-6),
  // mesma direção e sentido do primeiro fixo (cosseno 1), mas pelo menos `valor` de distância dele
  mesma_direcao_longe: ({ livres, fixos, valor }) => {
    const c = cosseno(livres[0], fixos[0]);
    return c != null && perto(c, 1, 1e-9) && distancia(livres[0], fixos[0]) >= valor - 1e-9;
  },
  // perpendicular ao primeiro fixo (produto escalar 0), sem ser o vetor nulo
  ortogonal: ({ livres, fixos }) => norma(livres[0]) > 0 && Math.abs(escalar(livres[0], fixos[0])) < 1e-9,
  // mais perto (distância) do primeiro fixo, porém com cosseno menor que o do segundo fixo em relação ao primeiro
  perto_mas_girado: ({ livres, fixos }) => {
    const [ref, outro] = fixos, u = livres[0];
    const cu = cosseno(u, ref), co = cosseno(outro, ref);
    return cu != null && co != null && distancia(u, ref) < distancia(outro, ref) - 1e-9 && cu < co - 1e-9;
  },
};

// ---------- matrizes 2x2 ----------
// Guardadas como [[a, b], [c, d]]: a primeira coluna (a, c) é onde î vai parar; a segunda (b, d), onde ĵ vai parar.
export const aplicar = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
// compor(A, B) = A·B: primeiro aplica B, depois A.
export const compor = (A, B) => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
];
// Aplica uma sequência na ordem em que acontece: sequencia([R, S]) = primeiro R, depois S = S·R.
export const sequencia = ms => ms.reduce((acc, M) => compor(M, acc), [[1, 0], [0, 1]]);
export const det = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
export const colunas = M => [[M[0][0], M[1][0]], [M[0][1], M[1][1]]];
export const deColunas = (i, j) => [[i[0], j[0]], [i[1], j[1]]];
export const iguaisM = (A, B, tol = 1e-6) => A.every((l, r) => l.every((v, c) => Math.abs(v - B[r][c]) <= tol));
// Interpolação para animar uma transformação (da identidade até M)
export const interpolar = (A, B, t) => A.map((l, r) => l.map((v, c) => v + (B[r][c] - v) * t));

// Transformações nomeadas usadas nas cartas de sequência
export const TRANSFORMACOES = {
  R: [[0, -1], [1, 0]],    // gira 90° no sentido anti-horário
  S: [[1, 1], [0, 1]],     // cisalha na horizontal
  E: [[2, 0], [0, 1]],     // estica 2x na horizontal
  F: [[-1, 0], [0, 1]],    // espelha no eixo vertical
  D: [[1, 0], [0, 0.5]],   // achata pela metade na vertical
};

// ---------- progresso ----------
// Nível da missão (rubrica do GDD, como nos outros jogos):
// 1 Reconhecer: concluiu, mas abriu algum exemplo completo; 2 Aplicar: sem exemplo completo;
// 3 Transferir: e resolveu a transferência sem exemplo completo.
export function nivel(reg, totalEtapas) {
  if (!reg || !reg.concluida) return 0;
  const etapas = Object.values(reg.etapas || {});
  if (etapas.length < totalEtapas) return 0;
  if (etapas.some(e => e.demo)) return 1;
  return reg.transf && !reg.transf.demo ? 3 : 2;
}

// XP: 10 por etapa, 20 pela transferência, só na primeira vez. XP não libera nada.
export function xp(reg) {
  if (!reg) return 0;
  return Object.keys(reg.etapas || {}).length * 10 + (reg.transf ? 20 : 0);
}
