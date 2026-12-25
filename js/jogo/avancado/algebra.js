// Nautilus.math · nível avançado: a matemática que confere as respostas. Tudo puro (sem tela), testado no Node.
// - lê o que a pessoa escreve (expressões, frações, intervalos, conjuntos) e devolve uma árvore ou uma mensagem clara;
// - compara por valor, nunca por texto: (x+1)², x²+2x+1 e 1+2x+x² são a mesma resposta;
// - a mesma gramática, com alguns sinais a mais, escreve as fórmulas dos textos (ver formula.js).

export const B = (pt, en) => ({ pt, en });

// ---------- frações exatas (para o escalonamento e para números racionais) ----------
const mdc = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export class Fr {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new RangeError('denominador zero');
    if (d < 0n) { n = -n; d = -d; }
    const g = mdc(n, d) || 1n;
    this.n = n / g; this.d = d / g;
  }
  static de(v) {
    if (v instanceof Fr) return v;
    if (typeof v === 'bigint' || Number.isInteger(v)) return new Fr(v);
    const m = String(v).trim().match(/^(-?)(\d*)(?:[.,](\d+))?(?:\/(\d+))?$/);
    if (!m || (m[2] === '' && !m[3])) throw new RangeError(`não é fração: ${v}`);
    const casas = m[3] || '';
    return new Fr((m[1] ? -1n : 1n) * BigInt((m[2] || '0') + casas), 10n ** BigInt(casas.length) * BigInt(m[4] || 1));
  }
  mais(o) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  menos(o) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  vezes(o) { return new Fr(this.n * o.n, this.d * o.d); }
  por(o) { return new Fr(this.n * o.d, this.d * o.n); }
  get zero() { return this.n === 0n; }
  igual(o) { return this.n === o.n && this.d === o.d; }
  valor() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
}

// ---------- leitura ----------
const FUNCOES = { sin: 'sin', sen: 'sin', cos: 'cos', tan: 'tan', tg: 'tan', exp: 'exp', ln: 'ln', log2: 'log2', log10: 'log10', sqrt: 'sqrt', raiz: 'sqrt', abs: 'abs', teto: 'ceil', ceil: 'ceil', piso: 'floor', floor: 'floor', c: 'C', comb: 'C', binom: 'C' };
// só nos textos do curso (não na resposta): somatório, integral e limite
const SO_TEXTO = new Set(['soma', 'int', 'lim', 'vec', 'chapeu', 'antes']);
const SOBRE = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', 'ⁿ': 'n' };
const SEPARADORES = '=≠<>≤≥≡≈→⇒⇔∈∉⊂⊆∀∃∧∨¬|:∪∩…±↦∘';

class Erro extends Error { constructor(pt, en) { super(pt); this.msg = { pt, en }; } }
export const erroDe = (pt, en) => new Erro(pt, en);

function fichas(texto, exib) {
  let t = String(texto ?? '').replace(/[−–—]/g, '-').replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/√/g, ' sqrt').replace(/π/g, ' pi ').replace(/\*\*/g, '^').replace(/\u00a0/g, ' ');
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+/g, m => `^(${[...m].map(c => SOBRE[c]).join('')})`);
  // milhar escrito com espaço (10 000) ou com dois pontos ou mais (1.234.567) não deixa dúvida e vale como inteiro
  if (!exib) t = t.replace(/(?<![\d.,]\s?)\d{1,3}(?:[ \u202f]\d{3})+(?![\d.,]|\s\d)/g, m => m.replace(/\s/g, '')).replace(/(?<![\d.,])\d{1,3}(?:([.,])\d{3})(?:\1\d{3})+(?![\d.,])/g, m => m.replace(/[.,]/g, ''));
  const out = [], pilha = [];
  let i = 0;
  while (i < t.length) {
    const c = t[i];
    if (/\s/.test(c)) { i++; if (out.length) out[out.length - 1].esp = true; continue; }
    if (/\d/.test(c) || ((c === '.' || (c === ',' && !exib && !pilha.includes('C'))) && /\d/.test(t[i + 1] || ''))) {
      // na resposta, vírgula e ponto valem como decimal; dentro de C(n, k) a vírgula separa
      const re = exib || pilha[pilha.length - 1] === 'C' ? /^\d*\.?\d+|^\d+/ : /^\d*[.,]?\d+|^\d+/;
      const m = t.slice(i).match(re)[0];
      out.push({ t: 'num', s: m.replace(',', '.') }); i += m.length; continue;
    }
    if (c === '"') { const f = t.indexOf('"', i + 1); out.push({ t: 'txt', s: t.slice(i + 1, f) }); i = f + 1; continue; }
    if (/[\p{L}∞]/u.test(c)) {
      let m = t.slice(i).match(/^(?:∞|\p{L}+\d*(?=\s*\()|\p{L}+)/u)[0];
      if (/\d$/.test(m) && !FUNCOES[m.toLowerCase()]) m = m.replace(/\d+$/, '');
      out.push({ t: 'id', s: m }); i += m.length; continue;
    }
    if (c === '(' || c === '[' || c === '{') { const a = out[out.length - 1]; pilha.push(a?.t === 'id' && FUNCOES[a.s.toLowerCase()] === 'C' ? 'C' : c); out.push({ t: c }); i++; continue; }
    if (c === ')' || c === ']' || c === '}') { pilha.pop(); out.push({ t: c }); i++; continue; }
    if ("+-*/^!%;,_'".includes(c)) { out.push({ t: c }); i++; continue; }
    if (exib && SEPARADORES.includes(c)) { out.push({ t: 'sep', s: c }); i++; continue; }
    if (c === '=') throw new Erro('Escreva só a expressão, sem o sinal de igual.', 'Write only the expression, without the equals sign.');
    throw new Erro(`Não sei ler o símbolo “${c}” aqui.`, `I can't read the symbol “${c}” here.`);
  }
  return out;
}

// Precedência: + −  <  * / (e a multiplicação sem sinal, 2x)  <  menos unário  <  ^  <  ! % '
export function ler(texto, { vars = [], exib = false } = {}) {
  if (!String(texto ?? '').trim()) throw new Erro('Falta preencher.', 'This is still empty.');
  if (!exib && String(texto).length > 240) throw new Erro('Essa conta está comprida demais. Simplifique antes de escrever.', 'That calculation is too long. Simplify before writing it.');
  const F = fichas(texto, exib);
  let i = 0;
  const ve = t => F[i]?.t === t;
  const come = t => { if (!ve(t)) throw new Erro(t === ')' ? 'Falta fechar um parêntese.' : `Falta “${t}”.`, t === ')' ? 'A closing parenthesis is missing.' : `“${t}” is missing.`); return F[i++]; };
  const comecaFator = () => { const f = F[i]; return f && (['num', 'id', '(', 'txt'].includes(f.t) || (exib && f.t === '[')); };

  function lista(fim) { // no texto, sequência com relações: x < 3, a ∈ A, y = 2x + 1
    const itens = [];
    while (F[i] && F[i].t !== fim && F[i].t !== ';') {
      if (F[i].t === 'sep' || F[i].t === ',') { itens.push({ t: 'sep', s: F[i].s || ',' }); i++; } else itens.push(soma());
    }
    return itens.length === 1 ? itens[0] : { t: 'seq', itens };
  }
  function soma() {
    let a = termo();
    while (ve('+') || ve('-')) { const o = F[i++].t; a = { t: 'op', o, a, b: termo() }; }
    return a;
  }
  function termo() {
    let a = unario();
    for (;;) {
      if (ve('*') || ve('/')) { const o = F[i++].t; a = { t: 'op', o, a, b: unario() }; }
      else if (!exib && ve('num') && F[i - 1].t === 'num') throw new Erro('Há dois números seguidos sem sinal entre eles.', 'There are two numbers in a row with no sign between them.');
      else if (comecaFator()) a = { t: 'op', o: '*', imp: true, a, b: potencia() };
      else return a;
    }
  }
  function unario() {
    if (ve('-')) { i++; return { t: 'neg', a: unario() }; }
    if (ve('+')) { i++; return unario(); }
    return potencia();
  }
  function potencia() {
    const b = posfixo();
    if (!ve('^')) return b;
    i++;
    const k = F[i]?.t === '-' || F[i]?.t === '+' ? i + 1 : i;
    // e^2x é (e^2)·x para a máquina, e quase sempre a pessoa quis e^(2x): melhor perguntar do que corrigir outra conta
    if (!exib && (b.t === 'num' || b.t === 'cte') && F[k]?.t === 'num' && F[k + 1]?.t === 'id' && !F[k].esp) throw new Erro('Ponha o expoente inteiro entre parênteses: e^(2x), 3^(2n).', 'Put the whole exponent in parentheses: e^(2x), 3^(2n).');
    return { t: 'op', o: '^', a: b, b: ve('-') || ve('+') ? unario() : potencia() };
  }
  function posfixo() {
    let a = primario();
    for (;;) {
      if (ve('!')) { i++; a = { t: 'fat', a }; }
      else if (ve('%')) { i++; a = { t: 'pct', a }; }
      else if (exib && ve("'")) { i++; a = { t: 'linha', a }; }
      else if (exib && ve('_')) { i++; const b = ve('{') ? (i++, (() => { const r = lista('}'); come('}'); return r; })()) : primario(); a = { t: 'sub', a, b }; }
      else return a;
    }
  }
  function argumentos() {
    const args = [];
    come('(');
    if (!ve(')')) for (;;) { args.push(exib ? lista(')') : soma()); if (ve(';') || ve(',')) { i++; continue; } break; }
    come(')');
    return args;
  }
  function primario() {
    const f = F[i++];
    if (!f) throw new Erro('A expressão termina no meio. Falta um número ou uma letra.', 'The expression stops halfway. A number or a letter is missing.');
    if (f.t === 'num') return { t: 'num', s: f.s, v: Number(f.s) };
    if (f.t === 'txt') return { t: 'txt', s: f.s };
    if (f.t === '(') { const r = exib ? lista(')') : soma(); come(')'); return { t: 'par', a: r }; }
    if (exib && f.t === '{') { const r = lista('}'); come('}'); return { t: 'chaves', a: r }; }
    if (exib && f.t === '[') {
      const linhas = [[]];
      for (;;) {
        if (ve(']')) { i++; break; }
        if (ve(';')) { i++; linhas.push([]); continue; }
        if (ve(',')) { i++; continue; }
        if (!F[i]) come(']');
        linhas[linhas.length - 1].push(soma());
      }
      return { t: 'mat', linhas };
    }
    if (f.t === 'id') return identificador(f.s);
    if (f.t === ')') throw new Erro('Há um parêntese fechando sem abrir.', 'A parenthesis closes without opening.');
    if (exib && f.t === 'sep' && f.s === '…') return { t: 'cte', n: '…', v: NaN };
    if (f.t === 'sep') throw new Erro(`Falta algo antes de “${f.s}”.`, `Something is missing before “${f.s}”.`);
    throw new Erro(`Falta algo antes de “${f.t}”.`, `Something is missing before “${f.t}”.`);
  }
  // "xsqrt" → x, sqrt: letras daqui, e, pi e nomes de função
  function separar(nome) {
    if (!nome) return [];
    const min = nome.toLowerCase(), pedacos = [...Object.keys(FUNCOES).filter(f => f.length > 1), 'pi', ...vars, 'e'].filter(q => (vars.includes(q) || q === 'e' ? nome : min).startsWith(q)).sort((a, b) => b.length - a.length);
    for (const q of pedacos) { const resto = separar(nome.slice(q.length)); if (resto) return [q, ...resto]; }
    return null;
  }
  function identificador(nome) {
    const min = nome.toLowerCase();
    if (vars.includes(nome)) return { t: 'var', n: nome };
    if (exib && SO_TEXTO.has(min) && ve('(')) return { t: 'esp', n: min, args: argumentos() };
    const fn = FUNCOES[min];
    if (fn && !(min === 'c' && !ve('(')) && !(exib && nome === 'c')) {
      if (fn === 'C') { const args = argumentos(); if (args.length !== 2 && exib) return { t: 'op', o: '*', imp: true, a: { t: 'var', n: nome }, b: { t: 'par', a: args[0] } }; if (args.length !== 2) throw new Erro('C pede dois números: C(n; k).', 'C needs two numbers: C(n; k).'); return { t: 'fn', n: 'C', args }; }
      if (ve('^') && !exib) throw new Erro(`Escreva a potência por fora: (${nome}(x))^2.`, `Write the power outside: (${nome}(x))^2.`);
      if (ve('(')) { const args = argumentos(); if (args.length !== 1) throw new Erro(`${nome} pede um valor só.`, `${nome} takes a single value.`); return { t: 'fn', n: fn, args }; }
      if (!comecaFator() && !ve('-')) throw new Erro(`Falta o valor dentro de ${nome}.`, `The value inside ${nome} is missing.`);
      const dentro = potencia();
      if (!exib && comecaFator()) throw new Erro(`Não sei até onde vai ${nome}. Use parênteses: ${nome}(…).`, `I can't tell where ${nome} ends. Use parentheses: ${nome}(…).`);
      return { t: 'fn', n: fn, args: [dentro] };
    }
    if (min === 'log') throw new Erro('“log” tem mais de uma base. Use ln, log2 ou log10.', '“log” has more than one base. Use ln, log2 or log10.');
    if (min === 'pi') return { t: 'cte', n: 'π', v: Math.PI };
    if (nome === 'e' && !exib) return { t: 'cte', n: 'e', v: Math.E };
    if (exib) return { t: 'var', n: nome };
    if (nome === '∞' || min === 'inf') return { t: 'cte', n: '∞', v: Infinity };
    // letras juntas: xy vira x·y quando as duas são variáveis daqui
    if (nome.length > 1) {
      // devolve as letras à fila, uma a uma, para o que vem depois valer só para a última: em xe^(2x) a base é e, em mn! o fatorial é de n
      const partes = separar(nome);
      if (partes?.length > 1) { F.splice(--i, 1, ...partes.map(q => ({ t: 'id', s: q }))); return primario(); }
    }
    const outra = vars.find(v => v.toLowerCase() === min);
    if (outra) return { t: 'var', n: outra };
    throw new Erro(vars.length ? `Aqui a letra é ${vars.join(', ')}. Não conheço “${nome}”.` : `Aqui a resposta é um número. Não conheço “${nome}”.`, vars.length ? `Here the letter is ${vars.join(', ')}. I don't know “${nome}”.` : `The answer here is a number. I don't know “${nome}”.`);
  }
  const r = exib ? lista(null) : soma();
  if (i < F.length) {
    if (F[i].t === ')') throw new Erro('Há um parêntese fechando sem abrir.', 'A parenthesis closes without opening.');
    throw new Erro('Sobrou algo no fim da expressão.', 'There is something left at the end of the expression.');
  }
  return r;
}

// ---------- valor ----------
export function fatorial(n) { if (n < 0 || !Number.isInteger(n) || n > 170) return NaN; let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }
export function binomial(n, k) { if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return n >= 0 && Number.isInteger(n) && Number.isInteger(k) ? 0 : NaN; let r = 1; for (let j = 1; j <= Math.min(k, n - k); j++) r = r * (n - j + 1) / j; return Math.round(r); }
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log2: Math.log2, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs, ceil: x => Math.ceil(x - 1e-12), floor: x => Math.floor(x + 1e-12), C: binomial };
export function avaliar(a, env = {}) {
  switch (a.t) {
    case 'num': case 'cte': return a.v;
    case 'var': return a.n in env ? env[a.n] : NaN;
    case 'par': return avaliar(a.a, env);
    case 'neg': return -avaliar(a.a, env);
    case 'fat': return fatorial(avaliar(a.a, env));
    case 'pct': return avaliar(a.a, env) / 100;
    case 'fn': return FN[a.n](...a.args.map(x => avaliar(x, env)));
    case 'op': {
      const x = avaliar(a.a, env), y = avaliar(a.b, env);
      return a.o === '+' ? x + y : a.o === '-' ? x - y : a.o === '*' ? x * y : a.o === '/' ? (y === 0 ? NaN : x / y) : x ** y;
    }
    default: return NaN;
  }
}
// Fração exata, quando a resposta é um número racional escrito sem raiz nem função
export function exato(a) {
  switch (a.t) {
    case 'num': return Fr.de(a.s);
    case 'par': return exato(a.a);
    case 'neg': { const v = exato(a.a); return v && new Fr(-v.n, v.d); }
    case 'pct': { const v = exato(a.a); return v && v.por(new Fr(100)); }
    case 'op': {
      const x = exato(a.a), y = exato(a.b);
      if (!x || !y) return null;
      if (a.o === '^') { if (y.d !== 1n || y.n > 400n || y.n < -400n || (x.zero && y.n <= 0n)) return null; if ((x.n.toString(16).length + x.d.toString(16).length) * Math.abs(Number(y.n)) > 4000) return null; const k = y.n < 0n ? -y.n : y.n, r = new Fr(x.n ** k, x.d ** k); return y.n < 0n ? new Fr(r.d, r.n) : r; }
      if (a.o === '/' && y.zero) return null;
      return { '+': 'mais', '-': 'menos', '*': 'vezes', '/': 'por' }[a.o] && x[{ '+': 'mais', '-': 'menos', '*': 'vezes', '/': 'por' }[a.o]](y);
    }
    default: return null;
  }
}
export const literal = a => (a.t === 'num' ? a : a.t === 'neg' || a.t === 'par' ? literal(a.a) : null);
// o decimal que a pessoa escreveu e quantas casas ele tem de verdade: 15,4% são três casas (0,154)
const decimalDe = a => { const pct = a.t === 'pct', l = literal(pct ? a.a : a); return l && { sig: l.s.replace('.', '').replace(/^0+/, '').length, casas: (l.s.split('.')[1]?.length || 0) + (pct ? 2 : 0), zero: Number(l.s) === 0 }; };
// arredondou certo, mas com casas de menos (0,3 para 1/3)
export function curtoDemais(arv, certo) { const d = decimalDe(arv); return !!d && !d.zero && !Number.isInteger(certo) && (d.casas < 2 || d.sig < 2) && Math.abs(avaliar(arv) - certo) <= 0.5 * 10 ** -d.casas * (1 + 1e-9); }

// ---------- comparação ----------
export const pertoDe = (a, b, tol = 1e-9) => Number.isFinite(a) && Number.isFinite(b) ? Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)) : a === b;

// Número da pessoa contra o certo. Vale a forma exata (2/3, √2/2, 1 − 1/3) e a decimal arredondada direito:
// 0,67 serve para 2/3 porque é 2/3 arredondado em duas casas; 0,66 não serve.
export function numeroBate(arv, certo, { tol = 0, exato: soExato = false } = {}) {
  const v = avaliar(arv);
  if (!Number.isFinite(certo)) return v === certo;
  if (!Number.isFinite(v)) return false;
  if (pertoDe(v, certo, 1e-10) || Math.abs(v - certo) <= tol) return true;
  if (soExato) return false;
  const d = decimalDe(arv);
  if (!d || d.zero || d.casas < 2 || d.sig < 2 || Number.isInteger(certo)) return false;
  if (d.sig >= 4 && Math.abs(v - certo) < 10 ** -d.casas) return true; // copiou da calculadora e cortou o fim em vez de arredondar
  return Math.abs(v - certo) <= 0.5 * 10 ** -d.casas * (1 + 1e-9);
}

// Pontos fixos para comparar expressões: longe de zeros comuns, com sinais dos dois lados.
const PONTOS = [0.7310, 1.6180, 2.2360, 0.3179, -0.8413, 3.1470, -1.3660, 1.1210, -2.4550, 4.0930, 0.0570, -3.5210, 5.5190, 2.7770, -0.2930, 1.9130];
const SALTO = [1, 1.37, 0.71, 1.83, 0.53];
export function amostras(vars, { inteiro = false, dominio } = {}) {
  const n = inteiro ? 12 : PONTOS.length, out = [];
  for (let k = 0; k < n; k++) {
    const env = {};
    vars.forEach((v, j) => {
      const d = dominio?.[v] || (Array.isArray(dominio) ? dominio : null);
      if (inteiro) { const [a, b] = d || [1, 12]; env[v] = a + ((k * (2 * j + 1) + j * 3) % (b - a + 1)); }
      else if (d) { const f = (PONTOS[(k + 3 * j) % PONTOS.length] * 7.31) % 1; env[v] = d[0] + (d[1] - d[0]) * Math.abs(f); }
      else env[v] = PONTOS[(k * (j + 1) + j * 5) % PONTOS.length] * SALTO[j % SALTO.length];
    });
    out.push(env);
  }
  return out;
}
export function equivalentes(a, b, vars, op = {}) {
  let bons = 0;
  for (const env of amostras(vars, op)) {
    const x = avaliar(a, env), y = avaliar(b, env);
    if (!Number.isFinite(x) && !Number.isFinite(y)) continue;
    if (!Number.isFinite(y)) continue;
    if (!Number.isFinite(x) || !pertoDe(x, y, op.tol || 1e-8)) return false;
    bons++;
  }
  return bons >= 4;
}

// ---------- intervalos ----------
// Aceita ]2; 5], (2, 5], [0, +∞), x > 3, 2 < x ≤ 5, união com ∪ ou "ou", e vazio. Devolve pedaços ordenados e juntos.
export function lerIntervalo(texto) {
  const t = String(texto ?? '').trim().replace(/[−–]/g, '-').replace(/<=/g, '≤').replace(/>=/g, '≥');
  if (!t) throw new Erro('Falta preencher.', 'This is still empty.');
  const num = s => { const u = s.trim(); if (/^\+?\s*(∞|inf\w*|oo)$/i.test(u)) return Infinity; if (/^-\s*(∞|inf\w*|oo)$/i.test(u)) return -Infinity; const v = avaliar(ler(u)); if (!Number.isFinite(v)) throw new Erro(`Não consegui calcular “${u}”.`, `I could not calculate “${u}”.`); return v; };
  if (/^(∅|\{\}|vazio|empty)$/i.test(t)) return [];
  if (/^(r|ℝ|reais|reals|todos|all)$/i.test(t)) return [{ a: -Infinity, b: Infinity, fa: false, fb: false }];
  const partes = t.split(/\s*(?:∪|\bou\b|\bor\b|\bU\b)\s*/).filter(Boolean).map(p => {
    let m = p.match(/^([\][(])\s*(.+?)\s*([\][)])$/);
    if (m) {
      let dentro = m[2].split(';');
      if (dentro.length !== 2) dentro = m[2].split(/,\s+/);
      if (dentro.length !== 2) { const v = m[2].split(','); if (v.length === 2) dentro = v; else if (v.length === 4) dentro = [v.slice(0, 2).join(','), v.slice(2).join(',')]; }
      if (dentro.length !== 2) throw new Erro('Um intervalo tem duas pontas, separadas por ponto e vírgula: [0; 5].', 'An interval has two ends separated by a semicolon: [0; 5].');
      const a = num(dentro[0]), b = num(dentro[1]);
      if (a > b) throw new Erro('A ponta da esquerda precisa ser a menor.', 'The left end must be the smaller one.');
      return { a, b, fa: m[1] === '[' && Number.isFinite(a), fb: m[3] === ']' && Number.isFinite(b) };
    }
    m = p.match(/^(.+?)\s*([<≤>≥])\s*[a-zληp]\s*([<≤>≥])\s*(.+)$/iu);
    if (m) {
      let [, x, o1, o2, y] = m;
      if ('>≥'.includes(o1) !== '>≥'.includes(o2)) throw new Erro('Os dois sinais precisam apontar para o mesmo lado.', 'Both signs must point the same way.');
      if ('>≥'.includes(o1)) [x, y, o1, o2] = [y, x, o2, o1];
      const a = num(x), b = num(y);
      return { a, b, fa: '≤≥'.includes(o1), fb: '≤≥'.includes(o2) };
    }
    m = p.match(/^([^<≤>≥]*[\d)∞])\s*([<≤>≥])\s*[a-zλη]$/iu); // 5 > x
    if (m) p = `x ${{ '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[m[2]]} ${m[1]}`;
    m = p.match(/^[a-zλη]\s*([<≤>≥])\s*(.+)$/iu);
    if (m) { const v = num(m[2]), f = '≤≥'.includes(m[1]); return '<≤'.includes(m[1]) ? { a: -Infinity, b: v, fa: false, fb: f } : { a: v, b: Infinity, fa: f, fb: false }; }
    throw new Erro('Escreva como intervalo, por exemplo ]0; 5] ou 0 < x ≤ 5.', 'Write it as an interval, for example (0; 5] or 0 < x ≤ 5.');
  });
  const ord = partes.filter(p => p.a < p.b || (p.a === p.b && p.fa && p.fb)).sort((p, q) => p.a - q.a);
  const out = [];
  for (const p of ord) {
    const u = out[out.length - 1];
    if (u && (p.a < u.b || (p.a === u.b && (p.fa || u.fb)))) { if (p.b > u.b) { u.b = p.b; u.fb = p.fb; } else if (p.b === u.b) u.fb = u.fb || p.fb; } else out.push({ ...p });
  }
  return out;
}
export function compararIntervalos(x, y) { // 'igual' | 'pontas' (mesmos números, abertura trocada) | 'outro'
  // decimal arredondado vale, mas a folga encolhe com o número: 0,048 não passa por 0,05
  const ponta = (a, b) => pertoDe(a, b) || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.min(5e-3, .012 * Math.abs(b)));
  const mesmos = x.length === y.length && x.every((p, k) => ponta(p.a, y[k].a) && ponta(p.b, y[k].b));
  if (!mesmos) return 'outro';
  return x.every((p, k) => p.fa === y[k].fa && p.fb === y[k].fb) ? 'igual' : 'pontas';
}

// ---------- listas ({1; 2; 5}) ----------
export function lerConjunto(texto) {
  const t = String(texto ?? '').trim().replace(/^\{|\}$/g, '');
  if (!t) throw new Erro('Falta preencher.', 'This is still empty.');
  const partes = t.includes(';') ? t.split(';') : /,\s/.test(t) ? t.split(/,\s+/) : /\se\s|\sand\s/.test(t) ? t.split(/\s(?:e|and)\s/) : t.startsWith('±') ? [t] : t.split(',');
  return partes.map(p => p.trim().replace(/^[a-zλη]\s*=\s*/iu, '')).filter(Boolean).flatMap(p => (/^(±|\+\/?-)/.test(p) ? [p.replace(/^(±|\+\/?-)/, ''), `-(${p.replace(/^(±|\+\/?-)/, '')})`] : [p])).map(p => avaliar(ler(p)));
}

// ---------- inteiros ----------
export const mod = (a, m) => ((a % m) + m) % m;
export const mdcN = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export function potMod(b, e, m) { let r = 1 % m; b = mod(b, m); while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e >>= 1; } return r; }
export function inversoMod(a, m) { for (let k = 1; k < m; k++) if (mod(a * k, m) === 1) return k; return null; }
export const primo = n => { if (n < 2 || !Number.isInteger(n)) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

// ---------- sorteio com semente (os mesmos dados sempre que a pessoa volta) ----------
export function sorteador(texto) {
  let a = 2166136261;
  for (const c of String(texto)) a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32; };
  const r = {
    f,
    int: (de, ate) => de + Math.floor(f() * (ate - de + 1)),
    um: l => l[Math.floor(f() * l.length)],
    sinal: () => (f() < .5 ? -1 : 1),
    naoZero: (de, ate) => { let v; do v = r.int(de, ate); while (v === 0); return v; },
    varios: (l, n) => { const c = [...l]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, n); },
    distintos: (n, de, ate) => { const s = new Set(); while (s.size < n) s.add(r.int(de, ate)); return [...s]; },
  };
  return r;
}
