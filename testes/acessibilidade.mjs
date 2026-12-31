// Auditoria automática de acessibilidade do Nautilus.math com axe-core (regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas),
// no mesmo molde da do Silk.web. Abre todas as telas no Chromium, no computador e num celular emulado, e confere também
// rolagem horizontal (reflow) e alvos de toque menores que 24 px (links no meio do texto são exceção da WCAG 2.5.8).
// Não substitui teste com leitor de tela nem com pessoas (ver ACESSIBILIDADE.md).
//
// Uso, com o site servido localmente (python3 -m http.server 8000):
//   npm i --no-save playwright axe-core
//   node testes/acessibilidade.mjs [http://localhost:8000/]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.argv[2] || 'http://localhost:8000/';
const RAIZ = new URL('..', import.meta.url);
const ler = c => JSON.parse(readFileSync(new URL(c, RAIZ), 'utf8'));
const labs = ler('conteudo/laboratorios.json').laboratorios;
const ordem = labs.flatMap(l => l.missoes);
const missoes = Object.fromEntries(ordem.map(id => [id, ler(`conteudo/missoes/${id}.json`)]));
const CHAVE = 'nautilus-math:v1';

// Estado de teste: as 4 primeiras missões concluídas (mapa com todos os estados), lições vistas e palpites feitos.
const hoje = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
function estado({ todas = false } = {}) {
  const m = {};
  ordem.forEach((id, k) => {
    const def = missoes[id];
    const prev = {};
    def.etapas.forEach((e, i) => { if (e.previsao) prev[i] = e.previsao.opcoes ? 0 : 1; });
    if (def.transferencia.previsao) prev[def.etapas.length] = 1;
    const feita = todas || k < 4;
    m[id] = { etapas: feita ? Object.fromEntries(def.etapas.map((_, i) => [i, { pista: 0, demo: false, em: Date.now() - 3 * 864e5 }])) : {}, transf: feita ? { pista: 0, demo: false } : null, concluida: feita, concluidaEm: feita ? Date.now() - 3 * 864e5 : undefined, passo: 0, previsoes: prev, erros: [] };
  });
  const projeto = todas ? { problema: 'projeto-rotas', relatorio: { hipotese: 'Achei que menos saltos seria mais rápido, e não era.', casos: 'Testei a queda do roteador R4 e a rota mudou para 14 ms.', limites: 'A latência muda com o tráfego; os pesos são uma foto.', conexao: 'Roteamento na Tern.net usa essa mesma ideia.' }, concluidoEm: Date.now() } : null;
  if (todas) m['projeto-rotas'] = { etapas: {}, transf: { pista: 0, demo: false }, concluida: true, concluidaEm: Date.now(), passo: 0, previsoes: {}, erros: [] };
  return { v: 1, ajustes: {}, missoes: m, licoes: Object.fromEntries(ordem.map(id => [id, true])), dias: [hoje - 1], meta: { porSemana: 3 }, revisao: {}, revisoes: [], antesVisto: true, liberadas: ordem, diagnostico: false, projeto };
}

let problemas = 0;
async function auditar(p, nome) {
  await p.waitForTimeout(350);
  await p.addScriptTag({ content: AXE });
  const v = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`));
  const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const pequenos = await p.evaluate(() => [...document.querySelectorAll('button,a,summary,input,select,[role=slider]')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.width < 24 || r.height < 24) && !e.closest('p, li, td, dd') && getComputedStyle(e).visibility !== 'hidden';
  }).map(e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30)));
  // foco à vista (WCAG 2.4.11): o que recebe foco não pode ficar atrás do topo nem da barra do botão, e a barra só fica
  // presa embaixo depois que há para onde seguir (antes disso, fica no fim da página e não cobre nada)
  const cobertos = await p.evaluate(async () => {
    const barras = [...document.querySelectorAll('.pl-rodape, .pl-topo, .pl-barra, #topo')].filter(e => e.getBoundingClientRect().height && ['sticky', 'fixed'].includes(getComputedStyle(e).position));
    const antes = document.activeElement, y = scrollY, out = [];
    document.documentElement.style.scrollBehavior = 'auto';
    for (const e of document.querySelectorAll('.player a, .player button, .player input, .player select, .player summary, .player [tabindex="0"]')) {
      if (e.disabled || !e.getClientRects().length) continue;
      e.focus();
      if (document.activeElement !== e) continue;
      const r = e.getBoundingClientRect(), meio = r.top + r.height / 2;
      if (barras.some(b => { const q = b.getBoundingClientRect(); return !b.contains(e) && meio > q.top && meio < q.bottom; })) out.push((e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30));
    }
    antes?.focus?.(); scrollTo(0, y); document.documentElement.style.scrollBehavior = '';
    const bt = document.querySelector('.missao .pl-rodape .btn');
    if (bt?.disabled && getComputedStyle(bt.closest('.pl-rodape')).position !== 'static') out.push('barra do botão desligado presa sobre a missão');
    return out;
  });
  const erros = [...v, ...cobertos.map(x => `foco coberto: ${x}`), ...(sobra > 0 ? [`rolagem horizontal de ${sobra}px`] : []), ...pequenos.map(x => `alvo menor que 24px: ${x}`)];
  problemas += erros.length;
  console.log(`${erros.length ? '✗' : '✓'} ${nome}`); erros.forEach(e => console.log('    ' + e));
}

const b = await chromium.launch();
for (const [modo, opts] of [['computador', { viewport: { width: 1280, height: 900 } }], ['celular', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 } }]]) {
  console.log(`\n== ${modo}`);
  const ctx = await b.newContext({ ...opts, locale: 'pt-BR', bypassCSP: true });
  const p = await ctx.newPage();
  const ir = async (hash, sel) => { await p.goto(BASE + hash); await p.reload(); if (sel) await p.waitForSelector(sel); };
  const pr = async s => { await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [CHAVE, s]); };

  await ir('', '.jornada'); await auditar(p, 'início (primeira visita)');
  await ir('#/antes', '.antes h1'); await auditar(p, 'antes de começar');
  await ir('#/diagnostico', '.diag-corpo h2'); await auditar(p, 'teste "Já sei um pouco"');
  await p.locator('.diag-corpo .opcao').first().click(); await auditar(p, 'teste com resposta');
  await ir('#/licao/cardumes', '.licao h1'); await auditar(p, 'lição: abertura');
  await p.click('.pl-rodape .btn'); await auditar(p, 'lição: nova ideia');
  await p.click('.pl-rodape .btn'); await p.locator('.pl-corpo .opcao').first().click(); await auditar(p, 'lição: confira');
  await p.click('.pl-rodape .btn');
  while ((await p.textContent('.pl-rodape .btn')).includes('próximo')) await p.click('.pl-rodape .btn');
  await auditar(p, 'lição: exemplo resolvido');

  await pr(estado());
  await ir('#/mapa', '.jornada'); await p.reload(); await p.waitForSelector('.jornada'); await auditar(p, 'início com progresso');
  await p.evaluate(() => document.querySelectorAll('.mundo-item').forEach(d => { d.open = true; })); await auditar(p, 'os dez mundos abertos');
  // uma etapa de cada laboratório, travada (antes do palpite) e liberada
  const vistos = new Set();
  for (const id of ordem) {
    const def = missoes[id];
    for (let i = 0; i < def.etapas.length; i++) {
      const et = def.etapas[i];
      const chave = `${et.tipo}/${et.modo || ''}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      await pr({ ...estado(), missoes: { ...estado().missoes, [id]: { ...estado().missoes[id], passo: i, concluida: false } } });
      await ir(`#/missao/${id}`, '.bancada'); await p.reload(); await p.waitForSelector('.bancada');
      await auditar(p, `missão ${id}, etapa ${i + 1} (${chave})`);
    }
  }
  await pr(estado());
  await ir('#/revisao', '.rev-item'); await p.reload(); await p.waitForSelector('.rev-item'); await auditar(p, 'revisão do dia');
  // projeto final: escolher, apresentação, relatório e relatório pronto
  {
    const st = estado({ todas: true });
    await pr({ ...st, projeto: null, missoes: Object.fromEntries(Object.entries(st.missoes).filter(([k]) => k !== 'projeto-rotas')) });
    await ir('#/projeto', '.pj-portas'); await p.reload(); await p.waitForSelector('.pj-portas'); await auditar(p, 'projeto final: escolher o problema');
    await pr({ ...st, projeto: { problema: 'projeto-amostras', relatorio: {}, concluidoEm: null }, missoes: Object.fromEntries(Object.entries(st.missoes).filter(([k]) => k !== 'projeto-rotas')) });
    await ir('#/projeto', '.pj-formal'); await p.reload(); await p.waitForSelector('.pj-formal'); await auditar(p, 'projeto final: apresentação do problema');
    await pr({ ...st, projeto: { problema: 'projeto-rotas', relatorio: {}, concluidoEm: null } });
    await ir('#/projeto', '.pj-form'); await p.reload(); await p.waitForSelector('.pj-form'); await auditar(p, 'projeto final: relatório');
    await pr(st);
    await ir('#/projeto', '.pj-relatorio'); await p.reload(); await p.waitForSelector('.pj-relatorio'); await auditar(p, 'projeto final: relatório pronto');
  }
  await pr(estado({ todas: true }));
  await ir('#/certificado', '.certificado'); await p.reload(); await p.waitForSelector('.certificado'); await auditar(p, 'certificado');
  await ir('#/mapa', '.jornada'); await p.click('.controles .botao-icone'); await p.waitForSelector('dialog.ajustes'); await auditar(p, 'ajustes');
  await p.keyboard.press('Escape');
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('nautilus-math:v1')); s.ajustes.contraste = true; s.ajustes.textoMaior = true; localStorage.setItem('nautilus-math:v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForSelector('.jornada'); await auditar(p, 'início com alto contraste e texto maior');
  await ir('#/missao/correntes', '.bancada'); await auditar(p, 'missão com alto contraste e texto maior');

  // páginas de texto: rola até o fim para todos os blocos que aparecem com animação ficarem visíveis
  for (const pg of ['ementa/', `aulas/${missoes.cardumes.seo.slug}/`, `aulas/${missoes.ordem.seo.slug}/`, '404.html']) {
    await p.goto(BASE + pg);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
    await p.waitForTimeout(1200);
    await auditar(p, pg);
  }
  await ctx.close();
}
await b.close();
console.log(`\n${problemas} problema(s).`);
process.exit(problemas ? 1 : 0);
