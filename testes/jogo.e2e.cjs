// Testes do jogo no Chromium: joga as 6 missões resolvendo cada etapa a partir do próprio conteúdo
// (prova que toda etapa tem solução e que o laboratório aceita), mais erros comentados, revisão, certificado,
// idioma, celular, teclado e acessibilidade (axe).
// Uso: python3 -m http.server 8765 &  node testes/jogo.e2e.cjs http://localhost:8765/
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:8765/';
const RAIZ = path.resolve(__dirname, '..');
const ler = p => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'));
const labs = ler('conteudo/laboratorios.json').laboratorios;
const ordem = labs.flatMap(l => l.missoes);
const missoes = Object.fromEntries(ordem.map(id => [id, ler(`conteudo/missoes/${id}.json`)]));
let falhas = 0;
const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { falhas++; console.log('  FALHOU  ' + m); } };
const REG = { a: 0, ab: 1, b: 2, fora: 3 };
const regiaoDe = (a, b) => (a && b ? 'ab' : a ? 'a' : b ? 'b' : 'fora');

function solucaoVetor(et) {
  const soma = vs => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
  const f = (et.fixos || []).map(x => x.v);
  if (et.condicao === 'igual') return [et.alvo];
  if (et.condicao === 'soma_alvo') { const r = soma(f); return et.livres.map((_, k) => k ? [0, 0] : [et.alvo[0] - r[0], et.alvo[1] - r[1]]); }
  if (et.condicao === 'mesma_direcao_longe') return [[f[0][0] * 2, f[0][1] * 2]];
  if (et.condicao === 'ortogonal') return [[-f[0][1], f[0][0]]];
  // condições de espaços e geometria: procura um ponto inteiro que atenda, pela própria regra do jogo
  const lim = et.limite || 6;
  for (let x = -lim; x <= lim; x++) for (let y = -lim; y <= lim; y++) {
    if (M.CONDICOES[et.condicao]({ livres: [[x, y]], fixos: (et.fixos || []).map(f => f.v), segs: et.fixos || [], alvo: et.alvo, valor: et.valor })) return [[x, y]];
  }
  throw new Error('condição sem solução no teste: ' + et.condicao);
}
let M = null;
const grafoSem = et => (et.evitar ? { nos: et.grafo.nos.filter(n => !et.evitar.includes(n.id)), arestas: et.grafo.arestas.filter(([a, b]) => !et.evitar.includes(a) && !et.evitar.includes(b)) } : et.grafo);

const carta = (p, k) => p.locator('.carta').filter({ has: p.locator('b', { hasText: new RegExp(`^${k}$`) }) });

async function resolverEtapa(p, et) {
  if (et.previsao) {
    if (et.previsao.opcoes) await p.locator(`.prev-opcoes [data-op="${et.previsao.resposta}"]`).click();
    else { await p.fill('.previsao input', String(et.previsao.resposta)); await p.click('.previsao button'); }
  }
  if (et.tipo === 'escolha') {
    const certa = et.opcoes.findIndex(o => o.ok);
    const errada = et.opcoes.findIndex(o => !o.ok);
    await p.locator(`.bancada .opcoes .opcao[data-op="${errada}"]`).click();
    await p.locator(`.bancada .opcoes .opcao[data-op="${certa}"]`).click();
  } else if (et.tipo === 'numero') {
    if (et.erros?.length) {
      await p.fill('.resp', String(et.erros[0].valor).replace('.', ','));
      await p.click('.resp-linha button');
      const t = await p.textContent('.retorno-area');
      ok(t.includes(et.erros[0].fb.pt.slice(0, 25)), `erro comentado reconhecido (${et.erros[0].valor})`);
    }
    await p.fill('.resp', String(Math.round(et.resposta * 1000) / 1000).replace('.', ','));
    await p.click('.resp-linha button');
  } else if (et.tipo === 'venn' && et.modo === 'classificar') {
    const fichas = p.locator('.ficha');
    for (let i = 0; i < et.itens.length; i++) await fichas.nth(i).locator('.mini-reg').nth(REG[regiaoDe(et.itens[i].a, et.itens[i].b)]).click();
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'venn') {
    await p.click('.lab-bloco > .acoes button');
    ok((await p.textContent('.retorno-area')).length > 0, 'conferir sem pintar avisa');
    for (const r of M.regioesDe(et.alvo)) await p.click(`.regiao-btn.rb-${r}`);
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'vetor') {
    const sol = solucaoVetor(et);
    const coords = p.locator('.coord');
    for (let k = 0; k < sol.length; k++) {
      for (const j of [0, 1]) { const inp = coords.nth(k).locator('input').nth(j); await inp.fill(String(sol[k][j])); await inp.press('Tab'); }
    }
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'tabela') {
    const col = M.tabelaVerdade(et.expr);
    const cel = p.locator('.celula-vf');
    await cel.nth(0).click(); // marca V na primeira
    if (!col[0]) await cel.nth(0).click();
    if (col.length > 1) { await cel.nth(1).click(); if (!col[1]) await cel.nth(1).click(); }
    await p.click('.lab-bloco > .acoes button');
    if (col.length > 2) ok((await p.textContent('.retorno-area')).includes('Falta'), 'tabela incompleta avisa quantas linhas faltam');
    for (let k = 2; k < col.length; k++) { await cel.nth(k).click(); if (!col[k]) await cel.nth(k).click(); }
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'grafo') {
    const best = M.menorCaminho(grafoSem(et), et.origem, et.destino).caminho;
    const curto = M.menosArestas(et.grafo, et.origem, et.destino);
    const custoCurto = M.custoCaminho(et.grafo, curto);
    if (!et.evitar && curto.length < best.length && custoCurto > M.custoCaminho(et.grafo, best)) {
      for (const v of curto.slice(1)) await p.locator('.grafo-vizinhos button').filter({ hasText: `→ ${v} ` }).click();
      await p.click('.lab-bloco > .acoes button');
      ok((await p.textContent('.retorno-area')).includes('Poucas etapas'), 'rota com menos arestas e custo maior: avisa que poucas etapas não garantem custo baixo');
      await p.click('.grafo-lab button:has-text("Recomeçar")');
    }
    for (const v of best.slice(1)) await p.locator('.grafo-vizinhos button').filter({ hasText: `→ ${v} ` }).click();
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'curva') {
    const C = M.CONDICOES_CURVA[et.condicao], passo = et.passo || 0.5;
    let sol = null;
    for (let x = et.x[0]; x <= et.x[1] + 1e-9 && sol == null; x += passo) { const xr = Math.round(x / passo) * passo; if (C({ coef: et.coef, x: xr, valor: et.valor, de: et.de })) sol = xr; }
    await p.click('.lab-bloco > .acoes button');
    ok((await p.textContent('.retorno-area')).length > 0, 'curva: conferir fora do lugar explica o que falta');
    const inp = p.locator('.curva-lab .coord input');
    await inp.fill(String(sol)); await inp.press('Tab');
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'regiao') {
    const alvo = M.otimoInteiro(et.restricoes, et.objetivo, et.lim, et.min).p;
    const ins = p.locator('.regiao-lab .coord input');
    // primeiro um candidato fora da região (se houver um canto fora dela)
    const fora = [[et.lim, et.lim], [0, 0], [et.lim, 0]].find(q => !M.viavel(et.restricoes, q));
    if (fora) {
      for (const j of [0, 1]) { await ins.nth(j).fill(String(fora[j])); await ins.nth(j).press('Tab'); }
      await p.click('.lab-bloco > .acoes button');
      ok((await p.textContent('.retorno-area')).includes('fura'), 'região: candidato fora da região é recusado e diz qual restrição fura');
    }
    for (const j of [0, 1]) { await ins.nth(j).fill(String(alvo[j])); await ins.nth(j).press('Tab'); }
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'iteracao') {
    let I = [...et.intervalo], errouUma = false;
    while (I[1] - I[0] > et.tolerancia + 1e-12) {
      const lado = M.ladoCerto(et.coef, I);
      const btn = p.locator('.bis-botoes button');
      if (!errouUma) {
        await btn.nth(lado === 'esq' ? 1 : 0).click();
        ok((await p.textContent('.lab-status')).includes('sinal'), 'bissecção: metade errada é recusada pelo sinal');
        errouUma = true;
      }
      await btn.nth(lado === 'esq' ? 0 : 1).click();
      I = M.passoBisseccao(et.coef, I, lado);
    }
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'matriz' && et.modo === 'construir') {
    const ins = p.locator('.mat-campos input');
    const vals = [et.alvo[0][0], et.alvo[1][0], et.alvo[0][1], et.alvo[1][1]];
    for (let k = 0; k < 4; k++) { await ins.nth(k).fill(String(vals[k])); await ins.nth(k).press('Tab'); }
    await p.waitForTimeout(100);
    await p.click('.lab-bloco > .acoes button');
  } else if (et.tipo === 'matriz') {
    const [a, b] = et.alvoSequencia;
    if (b && a !== b) {
      await carta(p, b).click();
      await carta(p, a).click();
      await p.click('.lab-bloco > .acoes button');
      ok((await p.textContent('.retorno-area')).includes('ordem'), 'cartas certas na ordem errada: avisa que é a ordem');
      await p.click('.seq button:has-text("Recomeçar")');
    }
    for (const k of et.alvoSequencia) await carta(p, k).click();
    await p.click('.lab-bloco > .acoes button');
  }
  await p.waitForSelector('.retorno-ok', { timeout: 3000 });
}

(async () => {
  M = await import(path.join(RAIZ, 'js/jogo/logica.js'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
  const erros = [];
  p.on('console', m => { if (m.type() === 'error' && !/code-fauna|404/.test(m.text())) erros.push(m.text()); });
  p.on('pageerror', e => erros.push(e.message));

  console.log('Abertura');
  await p.goto(BASE);
  await p.waitForSelector('.jornada');
  ok(await p.locator('.jornada-btn').textContent().then(x => x.includes('Começar a jornada')), 'primeira visita abre direto o jogo com "Começar a jornada"');
  ok(await p.locator('.camaras .mundo-item').count() === 10, 'os dez mundos aparecem no mapa');
  ok(await p.locator('.mundo-item.futuro').count() === 0, 'nenhum mundo fica "em breve": os dez são jogáveis');
  ok(await p.locator('#projeto-final').count() === 1, 'a câmara do projeto final aparece no fundo da descida');
  ok(await p.locator('.cena-mar .cm-camara').count() === 10, 'a cena tem as dez câmaras da concha');
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.className) === 'pular', 'primeiro Tab vai para "Pular para o conteúdo"');
  ok(await p.locator('.cm-mascote svg .m-palpebra').count() === 1, 'o Nautilus aparece na cena, com pálpebras que piscam');
  await p.goto(BASE + '#/antes'); await p.waitForSelector('.antes h1');
  ok(await p.textContent('.antes h1') === 'Antes de começar', '"Antes de começar" continua no menu');

  console.log('Ordem das missões');
  await p.goto(BASE + '#/mapa'); await p.waitForSelector('.mapa-jogo');
  ok(await p.locator('.missao-link.bloqueada').count() === ordem.length - 1, 'só a primeira missão começa liberada');
  await p.goto(BASE + '#/missao/' + ordem[1]); await p.waitForSelector('.mapa-jogo');
  ok(/#\/mapa$/.test(p.url()), 'missão bloqueada pelo endereço volta para o mapa');
  ok(await p.locator('.diag-cta').count() === 1, 'o mapa oferece o teste "Já sei um pouco"');

  {
    const cd = await b.newContext({ locale: 'pt-BR' });
    const pd = await cd.newPage();
    await pd.goto(BASE + '#/diagnostico'); await pd.waitForSelector('.diag-corpo h2');
    // acerta conjuntos e vetores e erra pelo menos uma de cada outro mundo
    const certas = [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const k of certas) {
      await pd.locator(`.diag-corpo .opcao[data-op="${k}"]`).click();
      await pd.locator('.diag-corpo .acoes .btn').click();
    }
    await pd.waitForSelector('.diag-lista');
    ok(await pd.locator('.diag-lista li').count() === 2, 'teste rápido libera os 2 laboratórios acertados');
    await pd.goto(BASE + '#/mapa'); await pd.waitForSelector('.mapa-jogo');
    ok(await pd.locator('.missao-link.bloqueada').count() === ordem.length - 4, 'depois do teste só conjuntos e vetores ficam livres');
    await cd.close();
  }

  for (const id of ordem) {
    const def = missoes[id];
    console.log(`Missão ${id}`);
    await p.goto(BASE + '#/missao/' + id);
    await p.waitForSelector('.licao h1');
    ok(await p.locator('.player .pl-fechar').count() === 1 && await p.locator('#topo').isHidden(), 'missão nova abre a lição antes, em tela focada');
    await p.click('.pl-rodape .btn'); // abertura → nova ideia
    await p.click('.pl-rodape .btn'); // nova ideia → confira
    ok(await p.locator('.pl-corpo .opcao').count() >= 2, 'a primeira pergunta chega em dois cliques');
    ok((await p.locator('.confira-figura svg').count() === 1) === !!def.licao.confira.comFigura, 'a figura acompanha a pergunta que depende dela');
    await p.click('.pl-rodape .btn'); // confira → exemplo resolvido
    const passos = def.licao.exemplo.passos.length;
    for (let i = 1; i < passos; i++) await p.click('.pl-rodape .btn:has-text("Mostrar o próximo passo")');
    ok(await p.locator('.passos-exemplo li').count() === passos, `exemplo resolvido mostra os ${passos} passos`);
    await p.click('.pl-rodape .btn:has-text("Começar a missão")');
    await p.waitForSelector('.bancada');
    const etapas = [...def.etapas, def.transferencia];
    for (let i = 0; i < etapas.length; i++) {
      const et = etapas[i];
      if (et.previsao) ok(await p.locator('.oficina, .numero-bloco, .opcoes').first().evaluate(e => !!e.closest('[inert]')), `etapa ${i + 1}: laboratório travado até registrar o palpite`);
      await resolverEtapa(p, et);
      ok(!(await p.innerText('main')).includes('undefined'), `etapa ${i + 1}: nenhum "undefined" na tela`);
      ok(true, `etapa ${i + 1} (${et.tipo}${et.modo ? '/' + et.modo : ''}${et.condicao ? '/' + et.condicao : ''}) resolvida`);
      await p.click('.pl-rodape .btn');
      await p.waitForTimeout(50);
    }
    await p.waitForSelector('.resultado h2');
    ok((await p.textContent('.resultado .nivel')).includes('Transferir'), 'conclui no nível Transferir sem abrir exemplos');
  }

  console.log('Mapa, conquistas e certificado');
  await p.goto(BASE + '#/mapa');
  await p.waitForSelector('.mapa-jogo');
  ok(await p.locator('.perolas .missao-link.concluida').count() === ordem.length, `as ${ordem.length} missões aparecem concluídas`);
  ok(await p.locator('.cert-cta').count() === 0, 'sem o projeto final, ainda não há certificado');

  console.log('Projeto final');
  const projeto = ler('conteudo/projeto.json');
  await p.goto(BASE + '#/projeto'); await p.waitForSelector('.pj-portas');
  ok(await p.locator('.pj-porta').count() === 3, 'três problemas para escolher (geometria, grafos, otimização)');
  for (const prob of projeto.problemas) {
    await p.goto(BASE + '#/projeto/escolher'); await p.waitForSelector('.pj-portas');
    await p.locator('.pj-porta').filter({ hasText: prob.titulo.pt.replace('Projeto: ', '') }).click();
    await p.waitForSelector('.pj-formal');
    await p.click('a:has-text("Começar o projeto")');
    await p.waitForSelector('.bancada');
    const etapas = [...prob.etapas, prob.transferencia];
    for (let i = 0; i < etapas.length; i++) { await resolverEtapa(p, etapas[i]); await p.click('.pl-rodape .btn'); await p.waitForTimeout(50); }
    await p.waitForSelector('.resultado h2');
    ok(true, `projeto ${prob.id}: as ${etapas.length} etapas resolvidas`);
  }
  await p.goto(BASE + '#/projeto'); await p.waitForSelector('.pj-form');
  await p.click('.pj-form button[type=submit]');
  ok((await p.textContent('.pj-aviso')).includes('pelo menos'), 'relatório vazio não conclui o projeto');
  for (const q of projeto.relatorio) await p.fill(`#pj-${q.id}`, `Texto de teste para ${q.rotulo.pt}, com mais de trinta caracteres.`);
  await p.click('.pj-form button[type=submit]');
  await p.waitForSelector('.pj-relatorio');
  ok((await p.textContent('.pj-relatorio')).includes('Texto de teste para Hipótese'), 'o relatório pronto mostra o texto escrito');
  await p.goto(BASE + '#/mapa'); await p.waitForSelector('.mapa-jogo');
  ok(await p.locator('.conq.ganha').count() >= 4, 'conquistas dos 3 laboratórios e de autonomia ganhas');
  ok(await p.locator('.cert-cta').count() === 1, 'chamada para o certificado aparece');
  await p.click('.cert-cta');
  await p.waitForSelector('.certificado');
  await p.fill('#cert-nome', 'Ada Lovelace');
  ok((await p.textContent('.cert-nome')) === 'Ada Lovelace', 'o nome digitado vai para o certificado');
  ok((await p.textContent('.cert-carga')).includes('12'), 'carga horária aparece');

  console.log('Revisão');
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('nautilus-math:v1')); for (const m of Object.values(s.missoes)) m.concluidaEm -= 3 * 86400000; localStorage.setItem('nautilus-math:v1', JSON.stringify(s)); });
  await p.goto(BASE + '#/mapa'); await p.reload();
  await p.waitForSelector('.revisao-cartao');
  ok((await p.textContent('.revisao-cartao')).includes('para hoje'), 'perguntas vencidas aparecem no cartão de revisão');
  await p.goto(BASE + '#/revisao');
  await p.waitForSelector('.rev-item');
  ok(await p.locator('.rev-item').count() === 1, 'a revisão mostra uma pergunta por vez');

  console.log('Idioma e teclado');
  await p.goto(BASE + '#/mapa');
  await p.click('.idioma button:has-text("EN")');
  ok(await p.evaluate(() => document.documentElement.lang) === 'en', 'troca para inglês');
  ok((await p.textContent('.mapa-jogo h1')) === 'Where shall we sail?', 'o mapa muda de idioma');
  ok(await p.evaluate(() => localStorage.getItem('code-fauna-idioma')) === 'en', 'idioma salvo na chave comum da Code Fauna');
  await p.click('.idioma button:has-text("PT")');
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('nautilus-math:v1')); s.missoes.correntes.passo = 0; localStorage.setItem('nautilus-math:v1', JSON.stringify(s)); });
  await p.goto(BASE + '#/missao/correntes'); await p.reload();
  await p.waitForSelector('.alca');
  await p.focus('.alca');
  for (let k = 0; k < 3; k++) await p.keyboard.press('ArrowRight');
  ok((await p.inputValue('.coord input >> nth=0')) === '4', 'setas do teclado movem a ponta do vetor');

  console.log('Acessibilidade (axe)');
  const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const ctxA = await b.newContext({ bypassCSP: true, viewport: { width: 1280, height: 900 } });
  const pa = await ctxA.newPage();
  for (const hash of ['', '#/mapa', '#/licao/cardumes', '#/missao/cardumes', '#/missao/regioes', '#/missao/correntes', '#/missao/transforma', '#/missao/ordem', '#/missao/proposicoes', '#/missao/rotas', '#/missao/viaveis', '#/missao/bisseccao', '#/projeto', '#/certificado']) {
    await pa.goto(BASE + hash); await pa.waitForTimeout(500);
    await pa.evaluate(ids => { const s = JSON.parse(localStorage.getItem('nautilus-math:v1') || 'null'); if (s) { ids.forEach(i => { s.licoes[i] = true; }); localStorage.setItem('nautilus-math:v1', JSON.stringify(s)); } }, ordem);
    await pa.addScriptTag({ content: axe });
    const r = await pa.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(v => `${v.id}: ${v.nodes.length}`));
    ok(!r.length, `axe sem violações em ${hash || 'início'}${r.length ? ' → ' + r.join(', ') : ''}`);
  }

  console.log('Celular');
  const cel = await b.newContext({ ...devices['iPhone 13'], locale: 'pt-BR' });
  const pc = await cel.newPage();
  await pc.goto(BASE + '#/mapa'); await pc.waitForSelector('.mapa-jogo');
  ok(await pc.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolagem lateral no celular (mapa)');
  await pc.evaluate(() => localStorage.setItem('nautilus-math:v1', JSON.stringify({ v: 1, ajustes: {}, missoes: {}, licoes: { transforma: true, cardumes: true }, dias: [], meta: {}, revisao: {}, revisoes: [], antesVisto: true })));
  for (const id of ['cardumes', 'transforma']) {
    await pc.goto(BASE + '#/missao/' + id); await pc.reload(); await pc.waitForTimeout(500);
    ok(await pc.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `sem rolagem lateral no celular (${id})`);
  }

  ok(!erros.length, 'nenhum erro no console' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await b.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes do jogo passaram');
  process.exit(falhas ? 1 : 0);
})();
