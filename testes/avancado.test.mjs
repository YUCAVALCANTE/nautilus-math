// Nível avançado: para cada exercício e muitos sorteios, a resposta certa passa (e as outras formas de escrevê-la também), cada
// erro típico falha com o retorno dele, as fórmulas se leem e há texto nos dois idiomas. E o progresso antigo não muda em nada.
// Uso: node --test testes/avancado.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as K from '../js/jogo/avancado/conferir.js';
import { ler } from '../js/jogo/avancado/algebra.js';
import { ordemNaTela } from '../js/jogo/ordem.js';
import { CAMADAS, FOSSEIS, ORDEM } from '../conteudo/avancado/indice.js';

const SORTEIOS = 120;
const lerJ = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const missoes = {};
for (const id of ORDEM) missoes[id] = (await import(`../conteudo/avancado/${id}.js`)).default;
const comoTela = v => (Array.isArray(v) ? v.flat().map(K.texto) : K.texto(v));
const resolve = (x, p) => (typeof x === 'function' ? x(p) : x);

function texto(o, onde) {
  assert.ok(o && typeof o.pt === 'string' && o.pt.trim() && typeof o.en === 'string' && o.en.trim(), `${onde}: falta PT ou EN`);
  for (const t of [o.pt, o.en]) {
    assert.ok(!/undefined|NaN|Infinity|\[object/.test(t), `${onde}: sobra de conta no texto: ${t}`);
    assert.equal((t.match(/\$/g) || []).length % 2, 0, `${onde}: cifrão sem par: ${t}`);
    for (const f of t.match(/\$+[^$]+\$+/g) || []) assert.doesNotThrow(() => ler(f.replace(/\$/g, ''), { exib: true }), `${onde}: fórmula ilegível: ${f}`);
  }
}

test('14 missões em 7 camadas, e o índice repete os dados de cada uma', () => {
  assert.equal(ORDEM.length, 14);
  assert.equal(CAMADAS.length, 7);
  assert.deepEqual([...ORDEM].sort(), Object.keys(FOSSEIS).sort());
  assert.deepEqual(fs.readdirSync(new URL('../conteudo/avancado/', import.meta.url)).filter(f => f.startsWith('av-')).map(f => f.slice(0, -3)).sort(), [...ORDEM].sort());
  for (const c of CAMADAS) for (const id of c.missoes) {
    const m = missoes[id], F = FOSSEIS[id];
    assert.equal(m.id, id); assert.equal(m.estrato, c.id); assert.equal(m.mundo, F.mundo); assert.equal(m.minutos, F.minutos); assert.equal(m.exercicios.length, F.n);
    assert.deepEqual(m.titulo, F.titulo);
    texto(F.nota, `${id} nota`);
    for (const op of ['', '-opala']) assert.ok(fs.existsSync(new URL(`../img/generativa/amonite-${F.arte}${op}.webp`, import.meta.url)), `${id}: falta o desenho`);
    assert.ok(id.length <= 20, `${id}: não cabe na coluna das métricas`);
  }
  const antigas = lerJ('conteudo/laboratorios.json').laboratorios.flatMap(l => l.missoes);
  ORDEM.forEach(id => assert.ok(!antigas.includes(id), `${id} se confunde com uma missão do curso`));
});

for (const id of ORDEM) test(`missão ${id}`, () => {
  const m = missoes[id];
  [m.titulo, m.resumo, ...m.caso, ...m.ideia, m.exemplo.titulo, ...m.exemplo.passos, m.fecho.limites, m.fecho.trabalho, ...(m.fecho.ponte ? [m.fecho.ponte] : [])].forEach((t, i) => texto(t, `${id} texto ${i}`));
  assert.ok(m.exercicios.length >= 3 && m.exercicios.length <= 6);
  assert.equal(new Set(m.exercicios.map(e => e.id)).size, m.exercicios.length);
  for (const ex of m.exercicios) {
    const vistos = new Set();
    for (let s = 0; s < SORTEIOS; s++) {
      const p = K.sortear(ex, `t${s}`, s % 3), onde = `${id}/${ex.id} ${JSON.stringify(p)}`;
      vistos.add(JSON.stringify(p));
      const certa = K.respostaCerta(ex, p), r = K.corrigir(ex, p, certa);
      assert.ok(r.ok, `${onde}: a resposta certa não passou: ${JSON.stringify(certa)} ${JSON.stringify(r.fb)}`);
      const campos = K.camposDe(ex, p);
      for (const e of ex.erros?.(p) || []) {
        const x = K.corrigir(ex, p, { ...certa, [e.c]: comoTela(e.v) });
        assert.ok(!x.ok, `${onde}: aceitou o erro ${e.c} = ${e.v}`);
        assert.equal(x.fb.pt, e.fb.pt, `${onde}: retorno trocado para ${e.c} = ${e.v}`);
        texto(e.fb, onde);
      }
      for (const a of ex.aceita?.(p) || []) assert.ok(K.corrigir(ex, p, { ...certa, ...a }).ok, `${onde}: não aceitou a forma ${JSON.stringify(a)}`);
      for (const f of ex.falha?.(p) || []) { const x = K.corrigir(ex, p, { ...certa, ...f }); assert.ok(!x.ok, `${onde}: aceitou ${JSON.stringify(f)}`); texto(x.fb, onde); }
      // deixar em branco nunca passa, em campo nenhum
      for (const c of campos.filter(c => c.t !== 'regua')) { const x = K.corrigir(ex, p, { ...certa, [c.id]: c.t === 'vet' || c.t === 'mat' ? [] : '' }); assert.ok(!x.ok, `${onde}: ${c.id} em branco passou`); }
      if (s >= 25) continue;
      texto(ex.titulo, onde); texto(ex.pedido(p), onde);
      const dicas = ex.dicas(p); assert.equal(dicas.length, 3, `${onde}: três dicas`); dicas.forEach(d => texto(d, onde));
      if (ex.concluir) texto(resolve(ex.concluir, p), onde);
      campos.forEach(c => { if (c.rot) texto(c.rot, onde); (c.ops || []).forEach(o => texto(o[1], onde)); });
      if (ex.figura) {
        const v = {}; for (const c of campos) { const l = K.lerCampo(c, certa[c.id]); v[c.id] = l.v ?? l.arv; }
        for (const f of [ex.figura(p, {}), ex.figura(p, v)]) { texto(f.desc, onde); assert.ok(f.x[0] < f.x[1] && f.y[0] < f.y[1], `${onde}: eixos da figura`); }
      }
      if (ex.prova) {
        const pr = resolve(ex.prova, p);
        pr.linhas.forEach(l => { texto(l.tx, onde); if (l.falsa) texto(l.falsa, onde); });
        const boa = K.provaCerta(pr);
        assert.ok(K.conferirProva(pr, boa.slice(0, -1)), `${onde}: prova sem conclusão passou`);
        assert.ok(K.conferirProva(pr, [...boa].reverse()), `${onde}: prova de trás para a frente passou`);
        for (const l of pr.linhas.filter(l => l.falsa)) assert.ok(K.conferirProva(pr, [...boa, [l.id, pr.razoes[0][0]]]), `${onde}: linha falsa passou`);
      }
      if (ex.linhas) assert.ok(!K.corrigir(ex, p, { ...certa, ops: [] }).ok, `${onde}: passou sem escalonar`);
    }
    if (ex.gerar || ex.dados) assert.ok(vistos.size >= 2, `${id}/${ex.id}: o sorteio não muda`);
  }
});

test('o projeto não passa com a resposta de outra pessoa', () => {
  const m = missoes['av-projeto'];
  let trocas = 0, passou = 0;
  for (const ex of m.exercicios) for (let s = 0; s < 80; s++) {
    const p = K.sortear(ex, `a${s}`), q = K.sortear(ex, `b${s}`);
    if (JSON.stringify(p) === JSON.stringify(q)) continue;
    trocas++; if (K.corrigir(ex, p, K.respostaCerta(ex, q)).ok) passou++;
  }
  assert.ok(trocas > 300);
  assert.equal(passou, 0, `${passou} de ${trocas} respostas alheias passaram`);
});

test('listas de opções: a certa não se entrega pela posição nem pelo tamanho', () => {
  let n = 0, comTexto = 0; const longas = { pt: 0, en: 0 }; const pos = {};
  for (const m of Object.values(missoes)) for (const ex of m.exercicios) for (let s = 0; s < 12; s++) {
    const p = K.sortear(ex, `o${s}`), certo = ex.certo?.(p) || {};
    for (const c of K.camposDe(ex, p).filter(c => c.t === 'op')) {
      const i = c.ops.findIndex(o => o[0] === certo[c.id]);
      assert.ok(i >= 0, `${m.id}/${ex.id}: a certa não está na lista`);
      n++;
      // “verdadeira ou falsa” usa sempre as mesmas duas palavras: ali só a posição importa
      if (!c.ops.every(o => ['v', 'f'].includes(o[0]))) { comTexto++; for (const l of ['pt', 'en']) if (c.ops.every((o, k) => k === i || o[1][l].length < c.ops[i][1][l].length)) longas[l]++; }
      const q = (pos[c.ops.length] ??= Array(c.ops.length).fill(0));
      for (let v = 0; v < 60; v++) q[ordemNaTela(c.ops, v * 7919).indexOf(i)]++;
    }
  }
  assert.ok(n > 60);
  for (const l of ['pt', 'en']) assert.ok(longas[l] / comTexto <= .4, `${l}: a certa é a mais longa em ${Math.round(longas[l] / comTexto * 100)}%`);
  for (const [k, q] of Object.entries(pos)) { const t = q.reduce((a, b) => a + b); q.forEach((x, i) => assert.ok(x / t > .75 / k, `com ${k} opções, a posição ${i + 1} quase nunca é a certa`)); }
  assert.match(fs.readFileSync(new URL('../js/jogo/avancado/missao.js', import.meta.url), 'utf8'), /ordemNaTela\(c\.ops\)/);
});

// ---------- progresso ----------
const guarda = {};
globalThis.localStorage = { getItem: k => guarda[k] ?? null, setItem: (k, v) => { guarda[k] = String(v); }, removeItem: k => { delete guarda[k]; } };
const CHAVE = 'nautilus-math:v1';
const ordem = lerJ('conteudo/laboratorios.json').laboratorios.flatMap(l => l.missoes);
const antigo = n => ({ v: 1, ajustes: { idioma: 'pt', textoMaior: true, contraste: false, animacoes: null, metricas: true },
  missoes: Object.fromEntries(ordem.slice(0, n).map(id => [id, { etapas: { 0: { pista: 1, demo: false, em: 5 } }, transf: { pista: 0, demo: false }, concluida: true, concluidaEm: 1700000000000, passo: 0, previsoes: { 0: 1 }, erros: ['x'] }])),
  licoes: Object.fromEntries(ordem.slice(0, n).map(id => [id, true])), dias: [19000, 19001], meta: { porSemana: 3 }, revisao: { a: { b: 2, t: 19001 } }, revisoes: [19001], antesVisto: true, liberadas: [], diagnostico: false,
  projeto: n === 20 ? { problema: 'projeto-rotas', relatorio: { hipotese: 'h' }, concluidoEm: 1700000000001 } : null, ultima: ordem[Math.min(n, 19)] });

for (const [nome, n] of [['concluído', 20], ['no meio', 7]]) test(`progresso antigo ${nome} carrega igual, sem a chave nova`, async () => {
  const velho = antigo(n);
  guarda[CHAVE] = JSON.stringify(velho);
  const E = await import(`../js/jogo/estado.js?${nome}`);
  const { avancado, ...resto } = E.carregar();
  assert.deepEqual(avancado, {});
  assert.deepEqual(resto, velho);
  E.salvar();
  const { avancado: a2, ...salvo } = JSON.parse(guarda[CHAVE]);
  assert.deepEqual(salvo, velho);
  // resolver no nível avançado só mexe na chave dele e nos dias de atividade
  E.avancado('av-sistemas'); E.resolverAvancado('av-sistemas', 'escada', 0, 5);
  const { avancado: a3, dias, ...depois } = JSON.parse(guarda[CHAVE]);
  const { dias: d0, ...antes } = velho;
  assert.deepEqual(depois, antes);
  assert.deepEqual(dias.slice(0, 2), d0);
  assert.ok(a3['av-sistemas'].ex.escada);
  assert.equal(E.progresso().avancado, E.estado().avancado, 'vai para a conta');
});

test('conta: o avançado dos dois lados se soma, e nuvem antiga não apaga nada', async () => {
  guarda[CHAVE] = JSON.stringify(antigo(20));
  const E = await import('../js/jogo/estado.js?conta');
  E.carregar();
  const m = E.avancado('av-bayes'); E.resolverAvancado('av-bayes', 'tabela', 1, 2);
  const { avancado: _, ...semChave } = structuredClone(E.progresso());
  E.juntarProgresso(semChave);
  assert.ok(E.estado().avancado['av-bayes'].ex.tabela, 'nuvem sem a chave não apaga');
  E.juntarProgresso({ ...semChave, avancado: { 'av-bayes': { s: 'nuvem', passo: 4, ex: { formula: { em: 1 }, decidir: { em: 2 } }, rod: { formula: 2 }, resp: {}, concluidaEm: 9 }, 'av-restos': { s: 'z', ex: {}, passo: 1 } } });
  const b = E.estado().avancado['av-bayes'];
  assert.deepEqual(Object.keys(b.ex).sort(), ['decidir', 'formula', 'tabela']);
  assert.equal(b.s, 'nuvem', 'os números sorteados acompanham quem resolveu mais'); assert.equal(b.concluidaEm, 9); assert.equal(b.passo, 4);
  assert.ok(E.estado().avancado['av-restos']);
  assert.notEqual(m.s, undefined);
  E.limparProgresso(); assert.deepEqual(E.estado().avancado, {});
});

// ---------- o que a pessoa digita de verdade ----------
const vale = (certo, escrito, vars = []) => { const c = { id: 'a', t: vars.length ? 'expr' : 'num', vars }; try { return K.corrigir({ gerar: () => ({}), campos: [c], certo: () => ({ a: certo }) }, {}, { a: escrito }).ok; } catch (e) { return `estourou: ${e.message}`; } };

test('respostas digitadas de outros jeitos valem, e as parecidas mas erradas não', () => {
  for (const [certo, escrito, v] of [
    ['x*e^(-2x)', 'xe^(-2x)', ['x']], ['x*e^(-2x)', 'x exp(-2x)', ['x']], ['-4x*e^(-2x^2)', '-4xe^(-2x^2)', ['x']],
    ['5!/(2!3!)', '10'], ['10', '5!/(2!3!)'], ['7464720', '7 464 720'], ['7464720', '7.464.720'], ['0.154', '15,4%'], ['1/3', '0,33'], ['2/3', '0.667'], ['sqrt(2)', '1,41'], ['sqrt(2)', '√2'],
  ]) assert.equal(vale(certo, escrito, v), true, `${escrito} devia valer ${certo}`);
  for (const [certo, escrito, v] of [
    ['x*e^(-2x)', 'e^(-2x)', ['x']], ['x*e^(-2x)', 'x e^(2x)', ['x']], ['7464720', '7464721'], ['0.154', '15,4'], ['0.154', '1,54%'], ['1/3', '0,3'], ['1/3', '0,34'], ['10', '10,4'],
    ['10', ''], ['10', '   '], ['10', 'abc'], ['10', '1/0'], ['10', '((10'], ['10', '9^9^9^9^9'], ['10', '99999!'], ['10', '1'.repeat(5000)], ['10', '(' .repeat(300)], ['10', '∞'], ['10', '<b>10</b>'],
  ]) assert.equal(vale(certo, escrito, v), false, `${escrito.slice(0, 30)} não devia valer ${certo}`);
});

test('numa prova, toda ordem em que cada linha já tem do que depende é aceita, e nenhuma outra', () => {
  let provas = 0, ordens = 0;
  for (const m of Object.values(missoes)) for (const ex of m.exercicios) {
    if (!ex.prova) continue; provas++;
    const p = K.sortear(ex, 'ordens'), certa = K.respostaCerta(ex, p), linhas = certa.prova;
    const passa = l => K.corrigir(ex, p, { ...certa, prova: l }).ok;
    // todas as permutações quando dá; senão, uma amostra fixa delas
    const todas = []; const perm = (feito, resto) => { if (todas.length >= 5040) return; if (!resto.length) { todas.push(feito); return; } resto.forEach((x, i) => perm([...feito, x], resto.filter((_, j) => j !== i))); };
    perm([], linhas);
    const boas = todas.filter(passa);
    assert.ok(boas.length >= 1 && passa(linhas), `${m.id}/${ex.id}`);
    // coerência: trocar duas linhas vizinhas só pode falhar por dependência, e então a ordem trocada falha em toda prova que a contém
    const antes = (a, b) => boas.every(o => o.findIndex(x => x[0] === a) < o.findIndex(x => x[0] === b));
    for (const o of todas) { const segue = linhas.every(([a]) => linhas.every(([b]) => a === b || !antes(a, b) || o.findIndex(x => x[0] === a) < o.findIndex(x => x[0] === b))); assert.equal(passa(o), segue, `${m.id}/${ex.id}: ${o.map(x => x[0])}`); }
    for (let i = 0; i < linhas.length; i++) assert.ok(!passa(linhas.filter((_, j) => j !== i)), `${m.id}/${ex.id}: passou sem a linha ${linhas[i][0]}`);
    ordens += boas.length;
  }
  assert.ok(provas >= 2 && ordens > provas, `${provas} provas, ${ordens} ordens aceitas`);
});

test('o relatório confere números, margem e perguntas, e diz que não lê o texto', () => {
  const ex = missoes['av-projeto'].exercicios.find(e => e.tipo === 'relatorio'), txt = ex.pedido;
  for (let s = 0; s < 80; s++) {
    const p = K.sortear(ex, `rel${s}`), certa = K.respostaCerta(ex, p), pede = resolve(txt, p);
    assert.match(pede.pt, /não lê nem julga/); assert.match(pede.en, /does not read or judge/);
    assert.ok(K.corrigir(ex, p, certa).ok);
    for (const c of K.camposDe(ex, p)) {
      if (c.t === 'op') for (const [v] of c.ops) { const r = K.corrigir(ex, p, { ...certa, [c.id]: v }); assert.equal(r.ok, v === certa[c.id]); if (!r.ok) assert.ok(r.fb.pt && r.fb.en && r.motivo === `erro:${c.id}`); }
      else { assert.ok(!K.corrigir(ex, p, { ...certa, [c.id]: '' }).ok); assert.ok(!K.corrigir(ex, p, { ...certa, [c.id]: 'texto comprido sem conta nenhuma, só para encher a caixa até o tamanho mínimo '.repeat(3) }).ok, `${c.id}: texto sem número passou`); }
      if (c.t === 'op') assert.ok(K.corrigir(ex, p, { ...certa, [c.id]: '' }).leitura);
    }
    // marcar ou não os critérios não muda a correção
    assert.ok(K.corrigir(ex, p, { ...certa, criterios: [] }).ok && K.corrigir(ex, p, { ...certa, criterios: [0, 3] }).ok);
  }
  assert.ok(ex.criterios.length >= 5); ex.criterios.forEach((c, i) => texto(c, `critério ${i}`));
  assert.ok(K.numerosDe('pede 1.200 litros, 1 200 litros ou 12,5').filter(n => n === 1200).length === 2);
});

test('número grande aparece com espaço, nunca com vírgula de milhar que vira decimal', () => {
  for (const m of Object.values(missoes)) for (const ex of m.exercicios) for (let s = 0; s < 40; s++) {
    const t = JSON.stringify([resolve(ex.pedido, K.sortear(ex, `g${s}`))]);
    assert.ok(!/\d{1,3}(,\d{3}){2,}|\d\.\d{3}\.\d{3}/.test(t.replace(/\([^()]*\)/g, '')), `${m.id}/${ex.id}: ${t.slice(0, 200)}`);
  }
});
