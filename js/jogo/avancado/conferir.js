// Nautilus.math · nível avançado: sorteio dos dados, leitura das respostas e correção. Puro: a tela e os testes usam o mesmo.
//
// Um exercício tem:
//   gerar(r) → p          dados sorteados (a semente fica no progresso, então a pessoa volta e acha os mesmos)
//   campos(p)             o que se preenche: num, expr, vet, mat, int (intervalo), conj, txt, op (lista curta), regua
//   certo(p)              uma resposta certa por campo, escrita como a pessoa escreveria (o teste digita isto)
//   conferir(p, v, U)     só quando há mais de uma resposta certa: devolve null (certo) ou { c, fb } com o que falta
//   erros(p)              erros típicos: { c, v, fb } (o valor errado que cada engano produz)
//   aceita(p)             outras formas de escrever a resposta certa (o teste digita todas)
import { ler, avaliar, exato, equivalentes, numeroBate, pertoDe, lerIntervalo, compararIntervalos, lerConjunto, sorteador, mod, curtoDemais, Fr, B } from './algebra.js';

const resolve = (x, p) => (typeof x === 'function' ? x(p) : x);
export const camposDe = (ex, p) => resolve(ex.campos, p) || [];
export const normaliza = s => String(s ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

// ---------- leitura de um campo ----------
// Devolve { v, arv } ou lança erro com mensagem. Vetor e matriz chegam como lista de textos, linha a linha.
export function lerCampo(c, bruto) {
  const um = (s, vars) => { const arv = ler(s, { vars }); if (!vars?.length && Number.isNaN(avaliar(arv))) throw Object.assign(new Error('nan'), { msg: B('Essa conta não dá um número.', 'That calculation does not give a number.') }); return arv; };
  if (c.t === 'num') { const arv = um(bruto); return { arv, v: avaliar(arv), bruto: String(bruto) }; }
  if (c.t === 'expr') return { arv: um(bruto, c.vars), v: null };
  if (c.t === 'vet' || c.t === 'mat') { const arvs = Array.from({ length: c.t === 'vet' ? c.n : c.l * c.k }, (_, i) => um(bruto?.[i])); return { arv: arvs, v: arvs.map(a => avaliar(a)) }; }
  if (c.t === 'int') return { v: lerIntervalo(bruto) };
  if (c.t === 'conj') return { v: lerConjunto(bruto) };
  if (c.t === 'regua') return { v: Number(bruto) };
  if (!String(bruto ?? '').trim()) throw Object.assign(new Error('vazio'), { msg: c.t === 'op' ? B('Escolha uma opção.', 'Pick an option.') : B('Falta preencher.', 'This is still empty.') });
  return { v: normaliza(bruto) };
}
const comoLista = v => (Array.isArray(v) ? v.flat() : [v]);
const val = s => (typeof s === 'number' ? s : avaliar(ler(String(s))));
// o mesmo valor escrito duas vezes conta uma vez só; arredondar para duas casas vale
const semRepetir = l => [...l].sort((p, q) => p - q).filter((x, i, o) => !i || !pertoDe(x, o[i - 1]));
const listaIgual = (x, y) => { const a = semRepetir(x), b = semRepetir(y); return a.length === b.length && a.every((k, i) => Math.abs(k - b[i]) < (Number.isInteger(b[i]) ? 1e-9 : 6e-3)); };

// A resposta lida bate com este valor (o certo, ou o de um erro típico)?
export function bate(c, lido, valor) {
  if (c.t === 'num') {
    // racional contra racional se compara exatamente: 62^7 e 62^7 + 1 são respostas diferentes
    if (!c.tol && (typeof valor === 'string' || Number.isInteger(valor))) { const a = exato(lido.arv), b = exato(ler(String(valor))); if (a && b && b.d === 1n) return a.igual(b); }
    return numeroBate(lido.arv, val(valor), c);
  }
  if (c.t === 'expr') return equivalentes(lido.arv, ler(String(valor), { vars: c.vars }), c.vars, c);
  if (c.t === 'vet' || c.t === 'mat') { const l = comoLista(valor); return l.length === lido.arv.length && lido.arv.every((a, i) => numeroBate(a, val(l[i]), c)); }
  if (c.t === 'int') return compararIntervalos(lido.v, lerIntervalo(valor)) === 'igual';
  if (c.t === 'conj') return listaIgual(lido.v, comoLista(valor).map(val));
  if (c.t === 'regua') return Math.abs(lido.v - Number(valor)) < 1e-9;
  return lido.v === normaliza(valor);
}

// Enganos que aparecem em qualquer conta, quando o exercício não tem um retorno mais específico
function engano(c, lido, certo) {
  if (c.t === 'num') {
    const v = lido.v, k = val(certo);
    if (c.mod && Number.isInteger(v) && v !== k && mod(v - k, c.mod) === 0) return B(`É congruente à resposta. Falta reduzir: dê o resto entre 0 e ${c.mod - 1}.`, `It is congruent to the answer. Now reduce it: give the remainder between 0 and ${c.mod - 1}.`);
    if (!Number.isFinite(k) || !Number.isFinite(v) || k === 0) return null;
    if (pertoDe(v, -k)) return B('O tamanho está certo e o sinal está trocado. Refaça olhando cada menos.', 'The size is right and the sign is flipped. Go again watching every minus.');
    if (Math.abs(k) !== 1 && pertoDe(v * k, 1)) return B('Esse é o inverso da resposta: a divisão ficou de cabeça para baixo.', 'That is the reciprocal of the answer: the division is upside down.');
    if (pertoDe(v, k * 100) || pertoDe(v * 100, k)) return B('Está cem vezes fora: confira se a pergunta pede fração (0,25) ou porcentagem (25%).', 'It is off by a factor of one hundred: check whether the question asks for a fraction (0.25) or a percentage (25%).');
    if (pertoDe(v, k * 60) || pertoDe(v * 60, k)) return B('Está sessenta vezes fora: confira a unidade de tempo.', 'It is off by a factor of sixty: check the unit of time.');
    // milhar com um ponto só (9.900) foi lido como 9,9
    if (/^\s*-?\d{1,3}[.,]\d{3}\s*$/.test(lido.bruto || '') && pertoDe(v * 1000, k)) return B(`Li esse número com casas decimais. Escreva sem separador de milhar: ${texto(k)}.`, `I read that number as a decimal. Write it with no thousands separator: ${texto(k)}.`);
    if (curtoDemais(lido.arv, k)) return B('O caminho está certo, mas arredondou demais. Dê a fração ou pelo menos duas casas decimais.', 'You are on the right track, but you rounded too much. Give the fraction or at least two decimal places.');
    if (Math.abs(v - k) <= 0.01 * Math.abs(k)) return B('Está muito perto, mas ainda não é o valor. Se você arredondou no meio, guarde as frações até o fim; se não, confira a última conta.', 'Very close, but not the value yet. If you rounded halfway through, keep the fractions until the end; if not, check the last step.');
  }
  if (c.t === 'expr') {
    const o = { ...c }, k = ler(String(certo), { vars: c.vars });
    if (equivalentes(lido.arv, k, c.vars, { ...o, tol: .015 })) return B('A forma está certa, mas algum número foi arredondado. Dentro de uma expressão, use a fração exata.', 'The form is right, but some number was rounded. Inside an expression, use the exact fraction.');
    if (equivalentes(lido.arv, { t: 'neg', a: k }, c.vars, o)) return B('A expressão é essa com o sinal trocado.', 'It is that expression with the sign flipped.');
  }
  if (c.t === 'vet' || c.t === 'mat') {
    const v = lido.v, k = comoLista(certo).map(val), ig = (x, y) => x.every((q, i) => pertoDe(q, y[i]));
    if (ig(v.map(x => -x), k)) return B('Todos os sinais estão trocados.', 'Every sign is flipped.');
    if (c.t === 'vet' && c.n === 2 && ig([v[1], v[0]], k)) return B('Os dois números estão certos e fora de ordem: confira quem é o primeiro.', 'Both numbers are right but out of order: check which one comes first.');
    if (c.t === 'mat' && c.l === c.k && ig(v, Array.from({ length: c.l * c.k }, (_, i) => k[(i % c.k) * c.k + Math.floor(i / c.k)]))) return B('Essa é a transposta: linhas e colunas estão trocadas.', 'That is the transpose: rows and columns are swapped.');
    const n = v.filter((x, i) => !pertoDe(x, k[i])).length;
    if (n < v.length) return B(n === 1 ? 'Só uma das entradas não bate. Refaça uma por uma.' : `${n} das ${v.length} entradas não batem. Refaça uma por uma.`, n === 1 ? 'Only one entry is off. Redo them one by one.' : `${n} of the ${v.length} entries are off. Redo them one by one.`);
  }
  if (c.t === 'int' && compararIntervalos(lido.v, lerIntervalo(certo)) === 'pontas') return B('Os números das pontas estão certos. Falta decidir se cada ponta entra: teste o valor exato da ponta.', 'The end values are right. What is left is whether each end is included: test the exact end value.');
  if (c.t === 'conj') { const k = comoLista(certo).map(val), a = lido.v.filter(x => k.some(y => Math.abs(x - y) < 6e-3)).length; if (a) return B(`${a} de ${k.length} ${a === 1 ? 'está' : 'estão'} na lista certa. ${lido.v.length < k.length ? 'Falta mais.' : 'Há valor sobrando ou errado.'}`, `${a} of ${k.length} ${a === 1 ? 'is' : 'are'} on the right list. ${lido.v.length < k.length ? 'There are more.' : 'There is an extra or wrong value.'}`); }
  return null;
}
const GENERICO = B('Ainda não. Refaça essa parte passo a passo ou abra uma dica.', 'Not yet. Redo this part step by step or open a hint.');

export const UTIL = { ler, avaliar, exato, equivalentes, pertoDe, Fr, val };

// ---------- escalonamento: refaz as operações em frações exatas ----------
export function aplicarLinha(M, op) {
  const N = M.map(l => [...l]);
  const [tipo, i, j, k] = op;
  if (tipo === 'troca') [N[i], N[j]] = [N[j], N[i]];
  else if (tipo === 'vezes') { const c = Fr.de(k); if (c.zero) throw new RangeError('zero'); N[i] = N[i].map(x => x.vezes(c)); }
  else { const c = Fr.de(k); N[i] = N[i].map((x, q) => x.mais(N[j][q].vezes(c))); }
  return N;
}
export const matrizFr = M => M.map(l => l.map(x => Fr.de(x)));
// primeira entrada que impede a forma escalonada, ou null
export function foraDaEscada(M, colunas) {
  let antes = -1;
  for (let i = 0; i < M.length; i++) {
    const p = M[i].slice(0, colunas).findIndex(x => !x.zero);
    if (p < 0) { antes = colunas; continue; }
    if (p <= antes) return [i, p];
    antes = p;
  }
  return null;
}

// ---------- prova em passos ----------
// r = [[idDaLinha, idDaRazao], …]. Vale qualquer ordem em que cada linha venha depois das que ela usa.
export function conferirProva(pr, r) {
  const linhas = Object.fromEntries(pr.linhas.map(l => [l.id, l]));
  if (!r?.length) return { fb: B('Escolha as linhas da prova, na ordem em que uma sustenta a outra.', 'Pick the lines of the proof, in the order in which each supports the next.'), motivo: 'prova:vazia' };
  const vistas = new Set();
  for (let k = 0; k < r.length; k++) {
    const l = linhas[r[k][0]];
    if (l.falsa) return { linha: k, fb: l.falsa, motivo: `prova:falsa-${l.id}` };
    const falta = (l.usa || []).find(u => !vistas.has(u));
    if (falta) return { linha: k, fb: B(`A linha ${k + 1} usa algo que ainda não foi dito antes dela. O que precisa vir primeiro?`, `Line ${k + 1} uses something not yet stated before it. What has to come first?`), motivo: `prova:ordem-${l.id}` };
    if (!r[k][1]) return { linha: k, fb: B(`Falta dizer por que a linha ${k + 1} vale.`, `You still need to say why line ${k + 1} holds.`), motivo: 'prova:sem-razao' };
    if (![].concat(l.razao).includes(r[k][1])) return { linha: k, fb: l.fbRazao || B(`A linha ${k + 1} está no lugar, mas a razão dela é outra.`, `Line ${k + 1} is in place, but its reason is a different one.`), motivo: `prova:razao-${l.id}` };
    vistas.add(l.id);
  }
  const faltam = pr.linhas.filter(l => !l.falsa && !l.opcional && !vistas.has(l.id));
  if (faltam.length) return { fb: B(`Até aqui está certo, mas a prova ainda não chega à conclusão: ${faltam.length === 1 ? 'falta 1 linha' : `faltam ${faltam.length} linhas`}.`, `So far so good, but the proof does not reach the conclusion yet: ${faltam.length} ${faltam.length === 1 ? 'line is' : 'lines are'} missing.`), motivo: 'prova:incompleta' };
  return null;
}
export const provaCerta = pr => { const l = pr.linhas.filter(x => !x.falsa && !x.opcional), out = [], v = new Set(); while (out.length < l.length) { const n = l.find(x => !v.has(x.id) && (x.usa || []).every(u => v.has(u))); if (!n) throw new Error('prova sem ordem possível'); v.add(n.id); out.push([n.id, [].concat(n.razao)[0]]); } return out; };

// ---------- a correção ----------
// resp: { campo: texto | [textos], ops: [...], prova: [...], op: índice da escolha }
export function corrigir(ex, p, resp) {
  if (ex.tipo === 'escolha') { const o = resolve(ex.opcoes, p)[resp.op]; return o?.ok ? { ok: true, fb: o.fb, campos: {} } : { ok: false, fb: o?.fb || GENERICO, campos: {}, motivo: `escolha:${resp.op}` }; }
  if (ex.tipo === 'relatorio') return corrigirRelatorio(ex, p, resp);
  const marcas = {};
  if (ex.linhas) {
    const L = resolve(ex.linhas, p);
    let M = matrizFr(L.M);
    for (const op of resp.ops || []) M = aplicarLinha(M, op);
    const f = foraDaEscada(M, L.colunas);
    if (f) return { ok: false, campos: marcas, motivo: 'linhas', fb: B(`A matriz ainda não está em escada: a linha ${f[0] + 1} tem ${M[f[0]][f[1]]} na coluna ${f[1] + 1}, onde precisa haver zero.`, `The matrix is not in echelon form yet: row ${f[0] + 1} has ${M[f[0]][f[1]]} in column ${f[1] + 1}, where a zero is needed.`) };
  }
  if (ex.prova) { const f = conferirProva(resolve(ex.prova, p), resp.prova); if (f) return { ok: false, campos: marcas, ...f }; }
  const campos = camposDe(ex, p), lidos = {};
  for (const c of campos) {
    try { lidos[c.id] = lerCampo(c, resp[c.id]); }
    catch (e) { if (!e.msg) throw e; marcas[c.id] = false; return { ok: false, leitura: true, campo: c.id, campos: marcas, fb: e.msg, motivo: 'leitura' }; }
  }
  const certo = ex.certo?.(p) || {}, erros = ex.erros?.(p) || [];
  const livres = new Set(ex.livres || []);
  let ruim = null;
  for (const c of campos) {
    if (livres.has(c.id) || !(c.id in certo) || c.t === 'regua') continue;
    marcas[c.id] = bate(c, lidos[c.id], certo[c.id]);
    if (!marcas[c.id] && !ruim) ruim = c;
  }
  if (ruim) {
    const n = erros.findIndex(e => e.c === ruim.id && bate(ruim, lidos[ruim.id], e.v));
    return { ok: false, campo: ruim.id, campos: marcas, fb: n >= 0 ? erros[n].fb : engano(ruim, lidos[ruim.id], certo[ruim.id]) || ruim.fb || GENERICO, motivo: n >= 0 ? `erro:${ruim.id}${n}` : `campo:${ruim.id}` };
  }
  const f = ex.conferir?.(p, Object.fromEntries(Object.entries(lidos).map(([k, x]) => [k, x.arv && x.v == null ? x.arv : x.v])), { ...UTIL, lidos });
  if (f) { if (f.c) marcas[f.c] = false; return { ok: false, campo: f.c, campos: marcas, fb: f.fb, motivo: f.motivo || `regra:${f.c || ''}` }; }
  campos.forEach(c => { marcas[c.id] = true; });
  return { ok: true, campos: marcas };
}

// ---------- relatório ----------
// O texto é livre, e o jogo não o julga. O que se confere são os números (cada campo pede que certos valores do caso da pessoa
// estejam lá), um tamanho mínimo e as perguntas de escolha que acompanham o texto.
// "1.200" num texto pode ser mil e duzentos ou 1,2: valem as duas leituras
export const numerosDe = s => { const t = String(s ?? '').replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1.'); return (t.match(/\d+(?:[.,]\d+)?/g) || []).flatMap(x => [Number(x.replace(',', '.')), ...(/^\d{1,3}[.,]\d{3}$/.test(x) ? [Number(x.replace(/[.,]/, ''))] : [])]); };
function corrigirRelatorio(ex, p, resp) {
  const marcas = {}, certo = ex.certo(p), erros = ex.erros?.(p) || [];
  for (const c of camposDe(ex, p)) {
    if (c.t !== 'area') {
      let l; try { l = lerCampo(c, resp[c.id]); } catch (e) { if (!e.msg) throw e; marcas[c.id] = false; return { ok: false, leitura: true, campo: c.id, campos: marcas, fb: e.msg, motivo: 'leitura' }; }
      marcas[c.id] = bate(c, l, certo[c.id]);
      if (!marcas[c.id]) return { ok: false, campo: c.id, campos: marcas, motivo: `erro:${c.id}`, fb: erros.find(e => e.c === c.id && bate(c, l, e.v))?.fb || GENERICO };
      continue;
    }
    const t = String(resp[c.id] ?? '').trim(), palavras = new Set(normaliza(t).match(/\p{L}{3,}/gu) || []);
    marcas[c.id] = false;
    if (palavras.size < 12) return { ok: false, campo: c.id, campos: marcas, motivo: `curto:${c.id}`, fb: B('Está curto demais para convencer alguém. Escreva pelo menos duas frases com as suas palavras.', 'That is too short to convince anyone. Write at least two sentences in your own words.') };
    const f = c.exige?.(p, numerosDe(t));
    if (f) return { ok: false, campo: c.id, campos: marcas, motivo: `numeros:${c.id}`, fb: f };
    marcas[c.id] = true;
  }
  return { ok: true, campos: marcas };
}

// ---------- sorteio ----------
// Refaz o sorteio quando um erro típico dá, por acaso, o mesmo valor da resposta: aí o retorno enganaria.
// `dados`: sorteio comum a vários exercícios (o projeto usa a mesma tabela do começo ao fim).
export function sortear(ex, semente, rodada = 0) {
  if (ex.dados) return { ...sortear(ex.dados, semente, 0), ...(ex.gerar ? sortear({ id: ex.id, gerar: ex.gerar }, semente, rodada) : {}) };
  if (!ex.gerar) return {};
  for (let k = 0; k < 400; k++) {
    const p = ex.gerar(sorteador(`${semente}:${ex.id}:${rodada}:${k}`));
    if (p && (!ex.vale || ex.vale(p)) && semColisao(ex, p)) return p;
  }
  throw new Error(`sorteio sem saída: ${ex.id}`);
}
const escrito = (c, v) => (c.t === 'vet' || c.t === 'mat' ? comoLista(v).map(texto) : texto(v));
export const texto = v => (typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(15)))) : String(v));
function semColisao(ex, p) {
  const erros = ex.erros?.(p) || [], certo = ex.certo?.(p) || {};
  return ex.tipo === 'relatorio' || camposDe(ex, p).every(c => {
    const seus = erros.filter(e => e.c === c.id);
    return seus.every((e, i) => {
      let l; try { l = lerCampo(c, escrito(c, e.v)); } catch { return false; }
      return !(c.id in certo && bate(c, l, certo[c.id])) && !seus.slice(0, i).some(o => bate(c, l, o.v));
    });
  });
}
// Uma resposta certa completa, no formato da tela (testes e exemplo comentado)
export function respostaCerta(ex, p) {
  if (ex.tipo === 'escolha') return { op: resolve(ex.opcoes, p).findIndex(o => o.ok) };
  const certo = ex.certo?.(p) || {}, r = {};
  if (ex.tipo === 'relatorio') return { ...certo };
  for (const c of camposDe(ex, p)) r[c.id] = c.id in certo ? escrito(c, certo[c.id]) : c.t === 'regua' ? String(c.inicio) : '';
  if (ex.linhas) r.ops = escalonar(resolve(ex.linhas, p));
  if (ex.prova) r.prova = provaCerta(resolve(ex.prova, p));
  return r;
}
export function escalonar({ M, colunas }) {
  let N = matrizFr(M); const ops = [];
  for (let c = 0, l = 0; c < colunas && l < N.length; c++) {
    const q = N.findIndex((x, i) => i >= l && !x[c].zero);
    if (q < 0) continue;
    if (q !== l) { ops.push(['troca', l, q]); N = aplicarLinha(N, ops.at(-1)); }
    for (let i = l + 1; i < N.length; i++) if (!N[i][c].zero) { ops.push(['soma', i, l, new Fr(-1).vezes(N[i][c]).por(N[l][c]).toString()]); N = aplicarLinha(N, ops.at(-1)); }
    l++;
  }
  return ops;
}
