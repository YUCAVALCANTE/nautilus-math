// Confere o conteúdo das missões: formato, PT e EN completos, respostas coerentes com as regras e SEO.
// Uso: node --test testes/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as M from '../js/jogo/logica.js';

const ler = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const labs = ler('conteudo/laboratorios.json').laboratorios;
const ordem = labs.flatMap(l => l.missoes);
const missoes = ordem.map(id => ler(`conteudo/missoes/${id}.json`));
const QUEM = ['nautilus', 'axiom', 'delta'];

function bilingue(o, onde) {
  if (o && typeof o === 'object' && !Array.isArray(o)) {
    const ch = Object.keys(o);
    if (ch.includes('pt') || ch.includes('en')) {
      assert.ok(typeof o.pt === 'string' && o.pt.trim(), `${onde}: falta PT`);
      assert.ok(typeof o.en === 'string' && o.en.trim(), `${onde}: falta EN`);
      return;
    }
    for (const [k, v] of Object.entries(o)) bilingue(v, `${onde}.${k}`);
  } else if (Array.isArray(o)) o.forEach((v, i) => bilingue(v, `${onde}[${i}]`));
}

test('10 laboratórios (um por mundo) e 20 missões, ids batendo com os arquivos', () => {
  assert.equal(labs.length, 10);
  assert.equal(ordem.length, 20);
  labs.forEach((l, i) => assert.equal(l.numero, i + 1, `${l.id}: numeração dos laboratórios segue os mundos`));
  const mundos = ler('conteudo/mundos.json').mundos;
  mundos.forEach(m => assert.ok(labs.some(l => l.id === m.lab), `mundo ${m.numero} sem laboratório`));
  missoes.forEach((m, i) => assert.equal(m.id, ordem[i]));
});

test('todo texto tem PT e EN', () => { bilingue(labs, 'labs'); missoes.forEach(m => bilingue(m, m.id)); });

for (const m of missoes) {
  test(`missão ${m.id}`, () => {
    assert.ok(QUEM.includes(m.quem));
    assert.ok(m.seo.slug && /^[a-z0-9-]+$/.test(m.seo.slug));
    assert.ok(m.seo.descricao.pt.length <= 200, 'descrição de SEO cabe no resultado de busca');
    assert.equal(m.licao.confira.opcoes.filter(o => o.ok).length, 1);
    const etapas = [...m.etapas, m.transferencia];
    etapas.forEach((e, i) => {
      const onde = `${m.id} etapa ${i + 1}`;
      assert.ok(e.pedido, `${onde}: sem pedido`);
      assert.equal((e.pistas || []).length, 3, `${onde}: três pistas em degraus`);
      if (e.quem) assert.ok(QUEM.includes(e.quem));
      if (e.previsao) {
        if (e.previsao.opcoes) assert.ok(e.previsao.resposta >= 0 && e.previsao.resposta < e.previsao.opcoes.length, onde);
        else assert.equal(typeof e.previsao.resposta, 'number', onde);
      }
      if (e.tipo === 'escolha') assert.equal(e.opcoes.filter(o => o.ok).length, 1, `${onde}: uma alternativa certa`);
      else if (e.tipo === 'numero') {
        assert.equal(typeof e.resposta, 'number');
        (e.erros || []).forEach(er => assert.ok(!M.perto(er.valor, e.resposta, Math.max(0.01, e.tolerancia ?? 0)), `${onde}: erro comentado igual à resposta`));
      } else if (e.tipo === 'venn') {
        if (e.modo === 'classificar') assert.ok(e.itens.length >= 4 && e.itens.length <= 8);
        else assert.ok(M.regioesDe(e.alvo).length > 0, `${onde}: expressão inválida`);
      } else if (e.tipo === 'vetor') {
        assert.ok(M.CONDICOES[e.condicao], `${onde}: condição desconhecida`);
        const args = l => ({ livres: [l], fixos: (e.fixos || []).map(f => f.v), segs: e.fixos || [], alvo: e.alvo, valor: e.valor });
        assert.ok(!M.CONDICOES[e.condicao]({ ...args(e.livres[0].inicio), livres: e.livres.map(l => l.inicio) }), `${onde}: já começa resolvida`);
        if (e.livres.length === 1) {
          const lim = e.limite || 6, sol = [];
          for (let x = -lim; x <= lim; x++) for (let y = -lim; y <= lim; y++) if (M.CONDICOES[e.condicao](args([x, y]))) sol.push([x, y]);
          assert.ok(sol.length > 0, `${onde}: nenhuma solução inteira na grade`);
        }
      } else if (e.tipo === 'matriz') {
        if (e.modo === 'sequencia') {
          const T = M.TRANSFORMACOES;
          e.alvoSequencia.forEach(k => assert.ok(e.cartas.includes(k), `${onde}: carta ${k} não está no baralho`));
          const alvo = M.sequencia(e.alvoSequencia.map(k => T[k]));
          if (e.alvoSequencia.length > 1) assert.ok(!M.iguaisM(alvo, M.sequencia([...e.alvoSequencia].reverse().map(k => T[k]))), `${onde}: a ordem precisa importar`);
        } else assert.ok(!M.iguaisM(e.alvo, [[1, 0], [0, 1]]), `${onde}: alvo é a identidade`);
      } else if (e.tipo === 'tabela') {
        const col = M.tabelaVerdade(e.expr);
        assert.ok(col.length === 4 || col.length === 8, `${onde}: tabela com 2 ou 3 variáveis`);
        (e.auxiliares || []).forEach(x => M.tabelaVerdade(x));
      } else if (e.tipo === 'grafo') {
        const ids = e.grafo.nos.map(n => n.id);
        e.grafo.arestas.forEach(([a, b, w]) => assert.ok(ids.includes(a) && ids.includes(b) && w >= 0, `${onde}: aresta ${a}-${b}`));
        let G = e.grafo;
        if (e.evitar) G = { nos: G.nos.filter(n => !e.evitar.includes(n.id)), arestas: G.arestas.filter(([a, b]) => !e.evitar.includes(a) && !e.evitar.includes(b)) };
        assert.ok(M.menorCaminho(G, e.origem, e.destino).custo != null, `${onde}: destino inalcançável`);
      } else if (e.tipo === 'curva') {
        const C = M.CONDICOES_CURVA[e.condicao];
        assert.ok(C, `${onde}: condição de curva desconhecida`);
        const a = x => ({ coef: e.coef, x, valor: e.valor, de: e.de });
        assert.ok(!C(a(e.inicio ?? 0)), `${onde}: já começa resolvida`);
        const passo = e.passo || 0.5, sol = [];
        for (let x = e.x[0]; x <= e.x[1] + 1e-9; x += passo) if (C(a(Math.round(x / passo) * passo))) sol.push(x);
        assert.ok(sol.length, `${onde}: nenhuma solução nos passos do controle`);
      } else if (e.tipo === 'regiao') {
        const b = M.otimoInteiro(e.restricoes, e.objetivo, e.lim, e.min);
        assert.ok(b, `${onde}: região sem ponto inteiro viável`);
        const v0 = M.valorObjetivo(e.objetivo, e.inicio);
        const resolvida = M.viavel(e.restricoes, e.inicio) && (e.condicao === 'otimo' ? v0 === b.valor : (e.min ? v0 <= e.valor : v0 >= e.valor));
        assert.ok(!resolvida, `${onde}: já começa resolvida`);
        if (e.condicao === 'viavel_valor') assert.ok(e.min ? b.valor <= e.valor : b.valor >= e.valor, `${onde}: valor pedido impossível`);
      } else if (e.tipo === 'iteracao') {
        const [a, b] = e.intervalo;
        assert.ok(M.poli(e.coef, a) * M.poli(e.coef, b) < 0, `${onde}: sem troca de sinal nas pontas`);
        assert.ok(e.tolerancia < b - a, `${onde}: já começa abaixo da tolerância`);
        if (e.previsao && !e.previsao.opcoes) assert.equal(e.previsao.resposta, M.passosBisseccao(b - a, e.tolerancia), `${onde}: palpite de passos coerente`);
      } else assert.fail(`${onde}: tipo desconhecido ${e.tipo}`);
    });
  });
}

test('slugs de SEO únicos e páginas geradas', () => {
  const slugs = missoes.map(m => m.seo.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  slugs.forEach(s => assert.ok(fs.existsSync(new URL(`../aulas/${s}/index.html`, import.meta.url)), `falta aulas/${s}/`));
});
