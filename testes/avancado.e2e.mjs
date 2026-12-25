// Nível avançado no Chromium: joga as 14 missões digitando as respostas nos campos de verdade (com os números que saíram no
// sorteio daquela pessoa), erra de propósito e lê o retorno, recarrega no meio, confere o que abre e o que falta para cada
// fóssil, e audita todas as telas novas com axe no computador, no celular e em 320 px.
// Uso: python3 -m http.server 8765 &  node testes/avancado.e2e.mjs http://localhost:8765/ [jogar] [regras] [telas]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import * as K from '../js/jogo/avancado/conferir.js';
import { CAMADAS, FOSSEIS, ORDEM } from '../conteudo/avancado/indice.js';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765/';
const partes = process.argv.slice(3), roda = x => !partes.length || partes.includes(x);
const lerJ = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const labs = lerJ('conteudo/laboratorios.json').laboratorios, curso = labs.flatMap(l => l.missoes);
const missoes = {};
for (const id of ORDEM) missoes[id] = (await import(`../conteudo/avancado/${id}.js`)).default;
const CHAVE = 'nautilus-math:v1';
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log(`  ${c ? 'ok ' : 'FALHOU '} ${m}`); };

const estado = (n, extra = {}) => ({ v: 1, ajustes: {}, missoes: Object.fromEntries(curso.slice(0, n).map(id => [id, { etapas: {}, transf: { pista: 0, demo: false }, concluida: true, concluidaEm: 1.7e12, passo: 0, previsoes: {}, erros: [] }])),
  licoes: Object.fromEntries(curso.slice(0, n).map(id => [id, true])), dias: [], meta: { porSemana: 0 }, revisao: {}, revisoes: [], antesVisto: true, liberadas: [], diagnostico: false, projeto: null, ...extra });
const avancadoFeito = Object.fromEntries(ORDEM.map(id => [id, { s: 'feito', passo: 3, ex: Object.fromEntries(missoes[id].exercicios.map(e => [e.id, { em: 1, d: 0 }])), rod: {}, resp: {}, concluidaEm: 5 }]));

const b = await chromium.launch();
async function abrir(st, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR', ...opts });
  await ctx.addInitScript(([k, s]) => { if (location.protocol !== 'about:' && !localStorage.getItem(k)) localStorage.setItem(k, s); }, [CHAVE, JSON.stringify(st)]);
  const p = await ctx.newPage();
  p.erros = [];
  p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) p.erros.push(m.text()); });
  p.on('pageerror', e => p.erros.push(e.message));
  p.salvo = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE);
  p.ir = async (hash, sel) => { await p.goto('about:blank'); await p.goto(BASE + hash); await p.waitForSelector(sel); };
  return p;
}

// digita uma resposta como a pessoa faria
async function digitar(p, ex, dados, r) {
  if (r.ops) for (const [t, i, j, k] of r.ops) {
    const l = p.locator('.av-op-linha');
    await l.locator('select').nth(0).selectOption(String(i)); await l.locator('select').nth(1).selectOption(t);
    if (t !== 'troca') await l.locator('input').fill(String(k));
    if (t !== 'vezes') await l.locator('select').nth(2).selectOption(String(j));
    await l.locator('button').first().click();
  }
  if (r.prova) for (const [linha, razao] of r.prova) { await p.click(`.pv-banco [data-linha="${linha}"]`); await p.locator(`.pv-prova [data-linha="${linha}"] select`).selectOption(razao); }
  for (const c of K.camposDe(ex, dados)) {
    const v = r[c.id], campo = p.locator(`[data-campo="${c.id}"]`);
    if (c.t === 'regua') continue;
    if (c.t === 'op') { if (v !== '') await campo.locator(`[data-op="${c.ops.findIndex(o => o[0] === v)}"]`).click(); }
    else if (c.t === 'vet' || c.t === 'mat') for (let i = 0; i < v.length; i++) await campo.locator('input').nth(i).fill(v[i]);
    else if (c.t === 'area') await campo.locator('textarea').fill(v);
    else await p.locator(`.av-form input[id$="-${c.id}"]`).fill(v);
  }
}
const conferir = p => p.click('.av-form [type=submit]');
const dadosDe = async (p, id, ex) => { const m = (await p.salvo()).avancado[id]; return K.sortear(ex, m.s, m.rod[ex.id] || 0); };

// ---------- as 14 missões, do caso ao fecho ----------
if (roda('jogar')) {
  const p = await abrir(estado(20));
  for (const id of ORDEM) {
    const m = missoes[id];
    console.log(`Missão ${id}`);
    await p.ir(`#/avancado/${id}`, '.av-caso');
    for (const sel of ['.av-corrido', '.av-passos', '.av-form']) { await p.click('.av-pagina > * .av-seguir'); await p.waitForSelector(`.av-pagina > section ${sel}`); }
    let retornos = 0;
    for (const [n, ex] of m.exercicios.entries()) {
      await p.waitForSelector(`.av-trilho li:nth-child(${n + 4}) [aria-current]`);
      const d = await dadosDe(p, id, ex), certa = K.respostaCerta(ex, d);
      // em branco não passa
      await conferir(p); await p.waitForSelector('.retorno-area .retorno-nao');
      // um erro típico recebe o retorno dele
      const e = (ex.erros?.(d) || []).find(x => !['mat', 'vet'].includes(K.camposDe(ex, d).find(c => c.id === x.c).t));
      if (e) {
        await digitar(p, ex, d, { ...certa, [e.c]: K.texto(e.v) }); await conferir(p);
        const lido = await p.textContent('.retorno-area'), esperado = (e.fb.pt.match(/^[^$*`\d]{6,}/) || [''])[0].slice(0, 40);
        if (!lido.includes(esperado)) ok(false, `${ex.id}: retorno do erro ${e.c}=${e.v}: ${lido}`); else retornos++;
        await digitar(p, ex, d, { [e.c]: certa[e.c], ...Object.fromEntries(K.camposDe(ex, d).filter(c => c.id !== e.c).map(c => [c.id, certa[c.id]])) });
      } else await digitar(p, ex, d, certa);
      await conferir(p);
      const passou = await p.waitForSelector('.retorno-area .retorno-ok', { timeout: 4000 }).then(() => true, () => false);
      if (!passou) ok(false, `${ex.id}: ${JSON.stringify(certa)} → ${await p.textContent('.retorno-area')}`);
      const txt = await p.innerText('main');
      if (/undefined|NaN|\[object|\$/.test(txt)) ok(false, `${ex.id}: sobra de código na tela: ${txt.match(/.{20}(undefined|NaN|\[object|\$).{20}/)?.[0]}`);
      await p.click('.av-depois .av-seguir');
    }
    ok(await p.locator('.av-fecho').count() === 1 && (await p.salvo()).avancado[id].concluidaEm > 0, `${m.exercicios.length} exercícios resolvidos na tela, ${retornos} erros típicos com retorno próprio, fecho aberto`);
  }
  await p.ir('#/avancado', '.parede');
  ok(await p.locator('.fo-link.pronto').count() === 14 && await p.locator('.av-selo.ganho').count() === 1, 'os 14 fósseis ficam opalizados e o selo próprio acende');
  const s = await p.salvo();
  const { avancado: _, dias: __, ...resto } = s, { dias: ___, ...antes } = estado(20);
  ok(JSON.stringify(resto.missoes) === JSON.stringify(antes.missoes) && JSON.stringify(resto.licoes) === JSON.stringify(antes.licoes) && resto.projeto === null, 'as 20 missões, as lições e o projeto ficaram como estavam');
  ok(!p.erros.length, `sem erro no console ${p.erros.slice(0, 3).join(' | ')}`);
  await p.context().close();
}

// ---------- o que abre, o que falta, o que não muda ----------
if (roda('regras')) {
  console.log('Regras');
  let p = await abrir(estado(0));
  await p.ir('#/mapa', '.jornada');
  ok(await p.locator('.av-entrada').isVisible() && await p.locator('.av-cta').isVisible(), 'quem acabou de chegar já vê a entrada do nível avançado');
  await p.click('.av-cta'); await p.waitForSelector('.parede');
  ok(await p.locator('.fo-link.fechado').count() === 14 && await p.locator('a.fo-link').count() === 0, 'os 14 fósseis aparecem, ainda na rocha');
  const faltas = await p.locator('.fo-estado').allTextContents();
  ok(faltas.every(t => /Abre (quando|com).*(falta|faltam) \d+/.test(t)), 'cada um diz o que falta');
  await p.ir('#/avancado/av-sistemas', '.parede');
  ok(/#\/avancado$/.test(p.url()), 'endereço de missão fechada leva à parede');
  await p.context().close();

  for (const lab of labs) {
    const mundo = lerJ('conteudo/mundos.json').mundos.find(m => m.lab === lab.id).numero;
    p = await abrir({ ...estado(0), missoes: Object.fromEntries(lab.missoes.map(id => [id, estado(20).missoes[id]])) });
    await p.ir('#/avancado', '.parede');
    const abertas = await p.locator('a.fo-link').evaluateAll(l => l.map(a => a.hash.split('/')[2]));
    const devem = ORDEM.filter(id => FOSSEIS[id].mundo === mundo);
    ok(JSON.stringify(abertas) === JSON.stringify(devem), `mundo ${mundo} aceso abre ${devem.length ? devem.join(', ') : 'nada novo'}`);
    await p.context().close();
  }

  // fechar o nível avançado não dá certificado, XP nem selo antigo
  const ler = async st => { const q = await abrir(st); await q.ir('#/mapa', '.jornada'); const r = await q.evaluate(() => ({ hud: document.querySelector('.hud').textContent, cert: !!document.querySelector('.cert-cta'), conq: document.querySelectorAll('.conquista.ganha, .medalhao.ganha').length, liga: document.querySelectorAll('.missao-link.bloqueada').length })); await q.ir('#/certificado', 'main h1, main h2'); r.pagina = await q.locator('.certificado').count(); await q.context().close(); return JSON.stringify(r); };
  for (const n of [0, 7, 20]) ok(await ler(estado(n)) === await ler(estado(n, { avancado: avancadoFeito })), `com ${n} missões do curso, ter as 14 avançadas não muda XP, selos, travas nem certificado`);

  // a parede não deixa vão entre as camadas, e no celular dá para voltar às linhas da prova
  for (const w of [320, 768, 961, 1440]) {
    p = await abrir(estado(20), { viewport: { width: w, height: 900 } }); await p.ir('#/avancado', '.parede');
    ok(await p.locator('.estrato').evaluateAll(l => l.slice(1).every(e => -parseFloat(getComputedStyle(e, '::before').top) > .09 * e.offsetHeight)), `${w} px: a borda de cada camada cobre a de cima`);
    await p.context().close();
  }
  p = await abrir(estado(20), { viewport: { width: 390, height: 844 } }); await p.ir('#/avancado/av-quantificadores/irracional', '.av-prova');
  ok(!await p.locator('.pv-mais').isVisible(), 'prova vazia: sem botão de voltar às linhas');
  const antesB = await p.locator('.pv-banco button').count(); await p.locator('.pv-banco button').first().click();
  ok(await p.locator('.pv-banco button').count() === antesB - 1 && (await p.textContent('.pv-mais')).includes(String(antesB - 1)), 'linha escolhida vai para a prova, e o botão diz quantas restam');
  await p.click('.pv-mais');
  ok(await p.evaluate(() => { const q = document.querySelector('.pv-banco').getBoundingClientRect(); return !!document.activeElement.closest('.pv-banco') && q.top > 0 && q.top < innerHeight / 2; }), 'o botão leva de volta às linhas, com o foco nelas');
  await p.context().close();

  // relatório: os critérios marcados ficam guardados e não mudam a correção
  p = await abrir(estado(20)); await p.ir('#/avancado/av-projeto/defesa', '.av-form');
  await p.locator('.av-crit input').nth(1).check(); await p.waitForTimeout(700); await p.reload(); await p.waitForSelector('.av-crit');
  ok(await p.locator('.av-crit input:checked').count() === 1 && await p.locator('.av-crit input').nth(1).isChecked(), 'critério marcado no relatório continua marcado depois de recarregar');
  await p.context().close();

  // persistência, dicas, outros números e resposta alheia
  p = await abrir(estado(20)); const id = 'av-sistemas', ex = missoes[id].exercicios[1];
  await p.ir(`#/avancado/${id}/${ex.id}`, '.av-form');
  const d = await dadosDe(p, id, ex), c = K.respostaCerta(ex, d);
  await digitar(p, ex, d, c); await p.waitForTimeout(700); await p.reload(); await p.waitForSelector('.av-form');
  ok(await p.locator('.av-ops li').count() === c.ops.length, 'recarregar no meio guarda as operações e os campos digitados');
  await conferir(p); await p.waitForSelector('.retorno-ok');
  await p.reload(); await p.waitForSelector('.av-ja');
  ok(await p.locator('.av-trilho .feito').count() === 1, 'o exercício resolvido continua resolvido');
  await p.click('.av-outros'); await p.waitForTimeout(100);
  ok(JSON.stringify(await dadosDe(p, id, ex)) !== JSON.stringify(d), '“Outros números” sorteia de novo');
  for (let k = 1; k <= 3; k++) { await p.click('.av-dica'); ok(await p.locator('.av-dicas li').count() === k, `dica ${k} aparece`); }
  await p.click('.av-dica');
  ok(await p.locator('.av-gabarito').isVisible() && await p.locator('.av-form [type=submit]').isDisabled(), 'depois da terceira dica dá para ver uma resposta, e ela não vale para aqueles números');
  ok(!p.erros.length, `sem erro no console ${p.erros[0] || ''}`);

  // só teclado: chega ao campo, escreve e confere com Enter
  const e1 = missoes['av-derivada'].exercicios[0];
  await p.ir(`#/avancado/av-derivada/${e1.id}`, '.av-form');
  const d1 = await dadosDe(p, 'av-derivada', e1), c1 = K.respostaCerta(e1, d1), lista = K.camposDe(e1, d1).filter(x => x.t !== 'regua');
  await p.locator('.av-enunciado h2').focus();
  for (const campo of lista) {
    for (let k = 0; k < 40 && !(await p.evaluate(q => document.activeElement.closest(`[data-campo="${q}"]`) && /INPUT|TEXTAREA/.test(document.activeElement.tagName), campo.id)); k++) await p.keyboard.press('Tab');
    if (campo.t === 'op') { const alvo = campo.ops.findIndex(o => o[0] === c1[campo.id]); await p.keyboard.press('Space'); for (let k = 0; k < 6 && !(await p.evaluate(q => document.activeElement.closest('[data-op]').dataset.op === String(q), alvo)); k++) await p.keyboard.press('ArrowDown'); }
    else await p.keyboard.type([].concat(c1[campo.id]).join('\t'));
  }
  await p.keyboard.press('Enter');
  ok(await p.waitForSelector('.retorno-ok', { timeout: 4000 }).then(() => true, () => false), 'um exercício inteiro só com o teclado');
  await p.context().close();

  // idioma
  p = await abrir(estado(20), { locale: 'en-US' });
  for (const q of ORDEM) { await p.ir(`#/avancado/${q}/ideia`, '.av-corrido'); if ((await p.textContent('.av-cab h1')) !== missoes[q].titulo.en) ok(false, `${q} em inglês`); }
  ok(true, 'as 14 missões abrem em inglês');
  await p.context().close();
}

// ---------- axe, rolagem lateral e alvos de toque em todas as telas novas ----------
if (roda('telas')) {
  const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const modos = [['computador', { viewport: { width: 1280, height: 900 } }], ['celular', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 } }]];
  for (const [modo, opts] of modos) {
    console.log(`Telas · ${modo}`);
    let n = 0;
    const auditar = async (p, nome) => {
      n++;
      await p.waitForTimeout(150); await p.evaluate(AXE);
      // do começo da página, para o topo fixo não contar como cobertura de um botão no meio da rolagem
      await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); });
      const r = await p.evaluate(async () => {
        const v = (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(q => q.target.join(' ')).join(', ')}`);
        const sobra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        if (sobra > 0) v.push(`rolagem lateral de ${sobra}px`);
        // o que passa da borda e fica cortado também conta, menos dentro de uma caixa que rola
        for (const e of document.querySelectorAll('main p, main li, main math, main h1, main h2, main b, main label, main input, main button')) { const q = e.getBoundingClientRect(); if (q.width && q.right > innerWidth + 1 && !e.closest('.av-rola, .f-bloco, .av-previa, .ave-fosseis, .av-impresso')) { v.push(`passa da borda: ${e.tagName} ${e.textContent.slice(0, 40)}`); break; } }
        for (const e of document.querySelectorAll('main button, main a, main summary, main input, main select')) { const q = e.getBoundingClientRect(); if (q.width && (q.width < 24 || q.height < 24) && !e.closest('p, li, td, dd, label')) v.push(`alvo menor que 24px: ${e.textContent.slice(0, 30)}`); }
        return v;
      });
      if (r.length) { ok(false, nome); r.forEach(x => console.log('      ' + x)); }
    };
    const cheio = Object.fromEntries(ORDEM.slice(0, 6).map(id => [id, avancadoFeito[id]]));
    let p = await abrir(estado(0), { ...opts, bypassCSP: true });
    await p.ir('#/avancado', '.parede'); await auditar(p, 'parede fechada');
    await p.context().close();
    // os números das telas auditadas são sempre os mesmos, para o resultado não depender do sorteio do dia
    p = await abrir(estado(20, { avancado: { ...Object.fromEntries(ORDEM.map(id => [id, { s: `tela-${id}`, passo: 0, ex: {}, rod: {}, resp: {} }])), ...cheio } }), { ...opts, bypassCSP: true });
    await p.ir('#/avancado', '.parede'); await auditar(p, 'parede com fósseis prontos');
    await p.ir('#/mapa', '.jornada'); await auditar(p, 'início com a entrada');
    for (const id of ORDEM) {
      const m = missoes[id];
      for (const [pg, sel] of [['caso', '.av-caso'], ['ideia', '.av-corrido'], ['exemplo', '.av-passos'], ['fecho', '.av-fecho']]) { await p.ir(`#/avancado/${id}/${pg}`, sel); await auditar(p, `${id}: ${pg}`); }
      for (const ex of m.exercicios) {
        await p.ir(`#/avancado/${id}/${ex.id}`, '.av-form'); await auditar(p, `${id}: ${ex.id}`);
        // com tudo preenchido, corrigido e as dicas abertas
        const d = await dadosDe(p, id, ex);
        for (let k = 0; k < 3; k++) await p.click('.av-dica');
        await digitar(p, ex, d, K.respostaCerta(ex, d)); await conferir(p); await p.waitForSelector('.retorno-ok');
        await p.evaluate(() => document.querySelectorAll('.av-rever').forEach(x => { x.open = true; }));
        await auditar(p, `${id}: ${ex.id} resolvido, com dicas e consulta abertas`);
      }
    }
    await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.ajustes.contraste = true; s.ajustes.textoMaior = true; localStorage.setItem(k, JSON.stringify(s)); }, CHAVE);
    for (const [hash, sel] of [['#/avancado', '.parede'], ['#/avancado/av-sistemas/escada', '.av-form'], ['#/avancado/av-inducao/caso', '.av-caso'], [`#/avancado/av-inducao/${missoes['av-inducao'].exercicios.find(e => e.prova).id}`, '.av-form']]) { await p.ir(hash, sel); await auditar(p, `${hash} com alto contraste e texto maior`); }
    ok(true, `${n} telas auditadas`);
    ok(!p.erros.length, `sem erro no console ${p.erros[0] || ''}`);
    await p.context().close();
  }
}
await b.close();
console.log(falhas ? `\n${falhas} falha(s).` : '\nNível avançado: tudo certo.');
process.exit(falhas ? 1 : 0);
