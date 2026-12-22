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

// ---------- lógica proposicional ----------
// Avalia uma fórmula com P, Q, R e os conectivos ¬ (ou ~), ∧, ∨, → e ↔, com parênteses.
// Precedência: ¬ > ∧ > ∨ > → > ↔ (→ associa à direita).
export const VARIAVEIS = ['P', 'Q', 'R'];
export function avaliarLogica(expr, val) {
  const fichas = String(expr).replace(/\s+/g, '').replace(/~/g, '¬').replace(/->/g, '→').replace(/<->/g, '↔').split('');
  let i = 0;
  const olhar = () => fichas[i];
  function atomo() {
    const f = fichas[i++];
    if (f === '¬') return !atomo();
    if (f === '(') { const v = bicond(); if (fichas[i++] !== ')') throw new Error('falta )'); return v; }
    if (VARIAVEIS.includes(f)) return !!val[f];
    if (f === 'V' || f === 'T') return true;
    if (f === 'F') return false;
    throw new Error(`símbolo inesperado: ${f}`);
  }
  function e() { let v = atomo(); while (olhar() === '∧') { i++; const d = atomo(); v = v && d; } return v; }
  function ou() { let v = e(); while (olhar() === '∨') { i++; const d = e(); v = v || d; } return v; }
  function implica() { const v = ou(); if (olhar() === '→') { i++; const d = implica(); return !v || d; } return v; }
  function bicond() { let v = implica(); while (olhar() === '↔') { i++; const d = implica(); v = v === d; } return v; }
  const r = bicond();
  if (i !== fichas.length) throw new Error('fórmula incompleta');
  return r;
}
// Variáveis usadas, na ordem P, Q, R
export const variaveisDe = expr => VARIAVEIS.filter(v => String(expr).includes(v));
// Linhas da tabela-verdade na ordem clássica: V antes de F, a última variável alterna mais rápido.
export function linhasVerdade(vars) {
  const n = vars.length;
  return Array.from({ length: 2 ** n }, (_, k) => Object.fromEntries(vars.map((v, j) => [v, !((k >> (n - 1 - j)) & 1)])));
}
export const tabelaVerdade = (expr, vars = variaveisDe(expr)) => linhasVerdade(vars).map(l => avaliarLogica(expr, l));
export const equivalentes = (a, b) => {
  const vars = VARIAVEIS.filter(v => String(a).includes(v) || String(b).includes(v));
  return linhasVerdade(vars).every(l => avaliarLogica(a, l) === avaliarLogica(b, l));
};

// ---------- contagem ----------
export const fatorial = n => (n <= 1 ? 1 : n * fatorial(n - 1));
export const arranjos = (n, k) => (k > n ? 0 : fatorial(n) / fatorial(n - k));
export const combinacoes = (n, k) => (k > n ? 0 : arranjos(n, k) / fatorial(k));

// ---------- espaços e geometria ----------
export const distL1 = (u, v) => Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]);
export const distMax = (u, v) => Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1]));
export const escala = (k, v) => [k * v[0], k * v[1]];
// Produto vetorial 2D (o "z" de u × v): > 0 se v está à esquerda de u, < 0 à direita, 0 se alinhados.
export const vetorial = (u, v) => u[0] * v[1] - u[1] * v[0];
// O ponto p está no segmento de a até b (pontas incluídas)?
export function noSegmento(p, a, b, tol = 1e-9) {
  if (Math.abs(vetorial(sub(b, a), sub(p, a))) > tol) return false;
  return Math.min(a[0], b[0]) - tol <= p[0] && p[0] <= Math.max(a[0], b[0]) + tol && Math.min(a[1], b[1]) - tol <= p[1] && p[1] <= Math.max(a[1], b[1]) + tol;
}
// Interseção dos segmentos ab e cd: { tipo: 'ponto', p } | { tipo: 'nenhuma' } | { tipo: 'sobreposicao' }
export function intersecao(a, b, c, d) {
  const r = sub(b, a), s = sub(d, c), den = vetorial(r, s), ca = sub(c, a);
  if (Math.abs(den) < 1e-12) {
    if (Math.abs(vetorial(r, ca)) > 1e-12) return { tipo: 'nenhuma' };
    return noSegmento(c, a, b) || noSegmento(d, a, b) || noSegmento(a, c, d) ? { tipo: 'sobreposicao' } : { tipo: 'nenhuma' };
  }
  const t = vetorial(ca, s) / den, u = vetorial(ca, r) / den;
  if (t < -1e-12 || t > 1 + 1e-12 || u < -1e-12 || u > 1 + 1e-12) return { tipo: 'nenhuma' };
  return { tipo: 'ponto', p: [a[0] + t * r[0], a[1] + t * r[1]] };
}
// Distância do ponto p à reta que passa por a e b
export const distanciaReta = (p, a, b) => Math.abs(vetorial(sub(b, a), sub(p, a))) / norma(sub(b, a));
const pontaDe = f => soma(f.de || [0, 0], f.v);
export { pontaDe };

// Condições novas da grade (espaços e geometria). `segs` são os fixos completos ({ v, de }); a ponta do livre é o ponto P.
Object.assign(CONDICOES, {
  // o livre tem as coordenadas `alvo` = [a, b] na base formada pelos dois fixos: livre = a·b₁ + b·b₂
  na_base: ({ livres, fixos, alvo }) => iguaisV(livres[0], soma(escala(alvo[0], fixos[0]), escala(alvo[1], fixos[1]))),
  // distância "de táxi" (soma dos desvios) até a ponta do primeiro fixo vale `valor`, mas a euclidiana não
  taxi: ({ livres, segs, valor }) => { const q = pontaDe(segs[0]); return perto(distL1(livres[0], q), valor, 1e-9) && !perto(distancia(livres[0], q), valor, 1e-9); },
  // mais perto do primeiro fixo pela distância euclidiana e mais longe pela de táxi, comparando com o segundo fixo
  ordem_muda: ({ livres, segs }) => {
    const [a, b] = segs.map(pontaDe), u = livres[0];
    return distancia(u, a) < distancia(u, b) - 1e-9 && distL1(u, a) > distL1(u, b) + 1e-9;
  },
  // o ponto está nos dois segmentos ao mesmo tempo (o cruzamento)
  cruzamento: ({ livres, segs }) => segs.length >= 2 && segs.slice(0, 2).every(f => noSegmento(livres[0], f.de || [0, 0], pontaDe(f))),
  // o ponto fica à esquerda do primeiro segmento (vetorial > 0) e a pelo menos `valor` da reta dele
  a_esquerda: ({ livres, segs, valor }) => {
    const f = segs[0], a = f.de || [0, 0], b = pontaDe(f);
    return vetorial(sub(b, a), sub(livres[0], a)) > 1e-9 && distanciaReta(livres[0], a, b) >= (valor || 0) - 1e-9;
  },
  // equidistante das pontas dos dois fixos, sem ser o ponto médio
  equidistante: ({ livres, segs }) => {
    const A = pontaDe(segs[0]), B = pontaDe(segs[1]), u = livres[0];
    return perto(distancia(u, A), distancia(u, B), 1e-9) && !iguaisV(u, escala(0.5, soma(A, B)));
  },
});

// ---------- grafos ----------
// grafo = { nos: [{ id, x, y }], arestas: [[de, para, peso]] } (não dirigido)
export function vizinhos(grafo, id) {
  return grafo.arestas.flatMap(([a, b, w]) => (a === id ? [[b, w]] : b === id ? [[a, w]] : []));
}
export function pesoAresta(grafo, a, b) {
  const e = grafo.arestas.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return e ? e[2] : null;
}
// Custo de um caminho (lista de ids); null se usar aresta que não existe
export function custoCaminho(grafo, caminho) {
  let c = 0;
  for (let k = 1; k < caminho.length; k++) { const w = pesoAresta(grafo, caminho[k - 1], caminho[k]); if (w == null) return null; c += w; }
  return c;
}
// Dijkstra: { custo, caminho } do menor custo de origem a destino (pesos não negativos)
export function menorCaminho(grafo, origem, destino) {
  const dist = Object.fromEntries(grafo.nos.map(n => [n.id, Infinity])), ant = {}, feito = new Set();
  dist[origem] = 0;
  while (feito.size < grafo.nos.length) {
    let u = null;
    for (const n of grafo.nos) if (!feito.has(n.id) && (u == null || dist[n.id] < dist[u])) u = n.id;
    if (u == null || dist[u] === Infinity) break;
    feito.add(u);
    for (const [v, w] of vizinhos(grafo, u)) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; ant[v] = u; }
  }
  if (dist[destino] === Infinity) return { custo: null, caminho: [] };
  const caminho = [destino];
  while (caminho[0] !== origem) caminho.unshift(ant[caminho[0]]);
  return { custo: dist[destino], caminho, dist };
}
// Caminho com menos arestas (busca em largura); em empate, o primeiro encontrado
export function menosArestas(grafo, origem, destino) {
  const ant = { [origem]: null }, fila = [origem];
  while (fila.length) {
    const u = fila.shift();
    if (u === destino) break;
    for (const [v] of vizinhos(grafo, u)) if (!(v in ant)) { ant[v] = u; fila.push(v); }
  }
  if (!(destino in ant)) return [];
  const c = [destino];
  while (ant[c[0]] != null) c.unshift(ant[c[0]]);
  return c;
}

// ---------- funções e variação ----------
// Polinômio por coeficientes [a0, a1, a2, ...]: a0 + a1·x + a2·x² + ...
export const poli = (coef, x) => coef.reduce((s, a, k) => s + a * x ** k, 0);
export const derivadaCoef = coef => coef.slice(1).map((a, k) => a * (k + 1));
export const derivada = (coef, x) => poli(derivadaCoef(coef), x);
export const taxaMedia = (coef, a, b) => (poli(coef, b) - poli(coef, a)) / (b - a);
export const CONDICOES_CURVA = {
  // a inclinação (derivada) no ponto vale `valor`
  inclinacao: ({ coef, x, valor }) => perto(derivada(coef, x), valor, 1e-6),
  // ponto de topo ou de fundo: inclinação zero
  plano: ({ coef, x }) => perto(derivada(coef, x), 0, 1e-6),
  // o valor f(x) é `valor`, mas a inclinação não é zero (valor ≠ taxa)
  valor: ({ coef, x, valor }) => perto(poli(coef, x), valor, 1e-6),
  // a taxa média entre `de` e x vale `valor`
  taxa_media: ({ coef, x, de, valor }) => x !== de && perto(taxaMedia(coef, de, x), valor, 1e-6),
};

// ---------- otimização ----------
// restrições: [[a, b, c]] significa a·x + b·y ≤ c. objetivo: [p, q] → p·x + q·y (maximizar, ou minimizar com `min`)
export const viavel = (restr, p) => restr.every(([a, b, c]) => a * p[0] + b * p[1] <= c + 1e-9);
export const violadas = (restr, p) => restr.map((r, k) => [r, k]).filter(([[a, b, c]]) => a * p[0] + b * p[1] > c + 1e-9).map(([, k]) => k);
export const valorObjetivo = (obj, p) => obj[0] * p[0] + obj[1] * p[1];
// Melhor ponto inteiro viável numa caixa [0, lim]²
export function otimoInteiro(restr, obj, lim, min = false) {
  let melhor = null;
  for (let x = 0; x <= lim; x++) for (let y = 0; y <= lim; y++) {
    if (!viavel(restr, [x, y])) continue;
    const v = valorObjetivo(obj, [x, y]);
    if (!melhor || (min ? v < melhor.valor : v > melhor.valor)) melhor = { p: [x, y], valor: v };
  }
  return melhor;
}
// Corta o polígono (lista de pontos) pelo semiplano a·x + b·y ≤ c (Sutherland–Hodgman)
export function cortar(poligono, [a, b, c]) {
  const dentro = p => a * p[0] + b * p[1] <= c + 1e-9;
  const cruza = (p, q) => { const fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c, t = fp / (fp - fq); return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]; };
  const out = [];
  poligono.forEach((p, k) => {
    const q = poligono[(k + 1) % poligono.length];
    if (dentro(p)) { out.push(p); if (!dentro(q)) out.push(cruza(p, q)); } else if (dentro(q)) out.push(cruza(p, q));
  });
  return out;
}
export const regiaoViavel = (restr, lim) => restr.reduce((pol, r) => (pol.length ? cortar(pol, r) : pol), [[0, 0], [lim, 0], [lim, lim], [0, lim]]);

// ---------- aproximação ----------
// Um passo da bissecção: devolve o novo intervalo, ou null se a metade escolhida não garante a raiz.
export function passoBisseccao(coef, [a, b], lado) {
  const m = (a + b) / 2, fa = poli(coef, a), fm = poli(coef, m), fb = poli(coef, b);
  if (fm === 0) return [m, m];
  if (lado === 'esq') return fa * fm < 0 ? [a, m] : null;
  return fm * fb < 0 ? [m, b] : null;
}
export const ladoCerto = (coef, [a, b]) => (poli(coef, a) * poli(coef, (a + b) / 2) < 0 ? 'esq' : 'dir');
// Quantos passos a bissecção precisa para a largura ficar ≤ tol
export const passosBisseccao = (largura, tol) => Math.max(0, Math.ceil(Math.log2(largura / tol) - 1e-12));
export const erroAbsoluto = (aprox, real) => Math.abs(aprox - real);
export const erroRelativo = (aprox, real) => Math.abs(aprox - real) / Math.abs(real);
