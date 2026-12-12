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

test('3 laboratórios e 6 missões, ids batendo com os arquivos', () => {
  assert.equal(labs.length, 3);
  assert.equal(ordem.length, 6);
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
        const ini = { livres: e.livres.map(l => l.inicio), fixos: (e.fixos || []).map(f => f.v), alvo: e.alvo, valor: e.valor };
        assert.ok(!M.CONDICOES[e.condicao](ini), `${onde}: já começa resolvida`);
      } else if (e.tipo === 'matriz') {
        if (e.modo === 'sequencia') {
          const T = M.TRANSFORMACOES;
          e.alvoSequencia.forEach(k => assert.ok(e.cartas.includes(k), `${onde}: carta ${k} não está no baralho`));
          const alvo = M.sequencia(e.alvoSequencia.map(k => T[k]));
          if (e.alvoSequencia.length > 1) assert.ok(!M.iguaisM(alvo, M.sequencia([...e.alvoSequencia].reverse().map(k => T[k]))), `${onde}: a ordem precisa importar`);
        } else assert.ok(!M.iguaisM(e.alvo, [[1, 0], [0, 1]]), `${onde}: alvo é a identidade`);
      } else assert.fail(`${onde}: tipo desconhecido ${e.tipo}`);
    });
  });
}

test('slugs de SEO únicos e páginas geradas', () => {
  const slugs = missoes.map(m => m.seo.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  slugs.forEach(s => assert.ok(fs.existsSync(new URL(`../aulas/${s}/index.html`, import.meta.url)), `falta aulas/${s}/`));
});
