// Nautilus.math: entrada do jogo. Carrega o conteúdo, aplica os ajustes e troca de tela pelo endereço:
// #/antes, #/mapa, #/revisao, #/certificado, #/projeto[/missao|escolher|editar|feito], #/licao/<missao>, #/missao/<missao>,
// #/avancado[/<missao>[/<parte>]].
import { recado } from './cuidados.js';
import { t, tx, L, setLang, getLang } from './i18n.js';
import { h, anunciar, limpar, retrato, redesenharRetratos, cliqueSeparado } from './ui.js';
import { vozDoBicho, ligarVoz, vozLigada } from './voz.js';
import { telaDiagnostico } from './diagnostico.js';
import * as E from './estado.js';
import { mostrarLicao, abrirMissao } from './motor.js';
import { nivel, xp } from './logica.js';
import { instrumentoRevisao, instrumentoMeta, telaRevisao } from './revisao.js';
import { telaInicio, xpTotal, sequencia } from './inicio.js';
import { secaoConquistas, calcularConquistas } from './conquistas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';
import { iniciarMetricas } from './metricas.js';
import { telaCertificado, cursoCompleto } from './certificado.js';
import { mundoNoFundo, montarOceano, instrumento, medalhao } from './mar.js';
import { telaProjeto } from './projeto.js';
import { telaParede, entradaParede, falta, textoFalta, camadaDe } from './avancado/parede.js';

const raiz = document.getElementById('app');
const GLIFO = { conjuntos: 'sets', vetores: 'vectors', matrizes: 'matrices' };
let C = null, encerrarTela = null, primeiraTela = true;

async function carregarConteudo() {
  const base = new URL('../../conteudo/', import.meta.url);
  const labs = await (await fetch(new URL('laboratorios.json', base))).json();
  const ids = labs.laboratorios.flatMap(l => l.missoes);
  const missoes = Object.fromEntries(await Promise.all(ids.map(async id => [id, await (await fetch(new URL(`missoes/${id}.json`, base))).json()])));
  const mundos = (await (await fetch(new URL('mundos.json', base))).json()).mundos;
  const projeto = await (await fetch(new URL('projeto.json', base))).json();
  return { labs: labs.laboratorios, missoes, ordem: ids, mundos, projeto };
}

// clicar no bicho, em qualquer tela, faz ele falar
document.addEventListener('click', e => { if (e.target.closest?.('.m-nautilus')) vozDoBicho(); });
function aplicarAjustes() {
  const a = E.estado().ajustes;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ligarVoz(a.somBicho ?? a.sons !== false); // quem já jogava sem som continua sem som
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('alto-contraste', !!a.contraste);
  document.documentElement.classList.toggle('sem-movimento', a.animacoes === false || (a.animacoes == null && reduz));
  redesenharRetratos();
}

function idiomaInicial() {
  const url = new URLSearchParams(location.search).get('lang');
  if (url === 'pt' || url === 'en') return url;
  const a = E.estado().ajustes.idioma;
  if (a) return a;
  try { const s = localStorage.getItem('code-fauna-idioma'); if (s === 'pt' || s === 'en') return s; } catch { /* sem armazenamento */ }
  return /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
}

function trocarIdioma(l) {
  setLang(l);
  E.ajustar('idioma', l);
  try { localStorage.setItem('code-fauna-idioma', l); } catch { /* sem armazenamento */ }
  montarTopo();
  rota();
}

// ---------- topo ----------
// Placar como no Coral e no Silk: sequência de dias e XP (atualiza a cada troca de tela)
function hud() {
  const st = E.estado();
  const seq = sequencia(st), x = xpTotal(st);
  return h('div', { class: 'hud', role: 'group', 'aria-label': L('Seu placar', 'Your score') },
    h('span', { class: 'hud-item', title: L('Dias seguidos', 'Days in a row') }, h('span', { 'aria-hidden': 'true' }, '🔥 '), h('span', { class: 'visualmente-oculto' }, L('Dias seguidos: ', 'Days in a row: ')), String(seq)),
    h('span', { class: 'hud-item', title: 'XP' }, h('span', { 'aria-hidden': 'true' }, '✦ '), String(x), ' XP'));
}
function montarTopo() {
  const topo = document.getElementById('topo');
  limpar(topo).append(h('div', { class: 'envelope topo-linha' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/mapa', 'aria-label': L('Nautilus.math, início', 'Nautilus.math, home') }, retrato('nautilus', 'marca-icone'), h('span', {}, 'Nautilus', h('b', {}, '.math'))),
    h('nav', { class: 'menu', 'aria-label': L('Jogo', 'Game') },
      h('a', { href: '#/mapa' }, L('Mapa', 'Map')), h('a', { href: '#/revisao' }, L('Revisão', 'Review')), h('a', { href: '#/antes' }, t('rever')), h('a', { href: '#/avancado' }, L('Avançado', 'Advanced'))),
    h('div', { class: 'controles' },
      hud(),
      botaoConta(),
      h('button', { class: 'botao-icone', type: 'button', onclick: abrirAjustes }, '⚙ ', t('ajustes')),
      h('div', { class: 'idioma', role: 'group', 'aria-label': 'Idioma / Language' },
        ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => trocarIdioma(l) }, l.toUpperCase()))))));
}

function abrirAjustes() {
  const a = E.estado().ajustes;
  const voltar = document.activeElement;
  const caixa = (chave, rotulo, valor, aoMudar) => h('label', { class: 'ajuste' },
    h('input', { type: 'checkbox', checked: valor, onchange: e => { aoMudar(e.target.checked); aplicarAjustes(); } }), h('span', {}, rotulo));
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { class: 'btn perigo mini', type: 'button', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagarProgresso'));
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: () => fechar() }, '✕')),
    caixa('textoMaior', t('textoMaior'), !!a.textoMaior, v => E.ajustar('textoMaior', v)),
    caixa('contraste', t('contraste'), !!a.contraste, v => E.ajustar('contraste', v)),
    caixa('animacoes', t('animacoes'), !document.documentElement.classList.contains('sem-movimento'), v => E.ajustar('animacoes', v)),
    caixa('sons', L('Sons do jogo', 'Game sounds'), a.sons !== false, v => { E.ajustar('somBicho', vozLigada()); E.ajustar('sons', v); }),
    caixa('somBicho', L('Som do bicho', 'Animal sounds'), vozLigada(), v => { E.ajustar('somBicho', v); ligarVoz(v); vozDoBicho(); }),
    caixa('metricas', L('Métricas anônimas', 'Anonymous metrics'), a.metricas !== false, v => E.ajustar('metricas', v)),
    h('p', { class: 'small aj-nota' }, L('Contam, sem nome nem conta, em que etapa as pessoas param e que erro mais confunde, para melhorar as missões. Nada do que você digita é enviado. Com “Não rastrear” ligado no navegador, nada sai.', 'They count, with no name or account, where people stop and which mistake confuses most, to improve the missions. Nothing you type is sent. With “Do Not Track” on in your browser, nothing is sent.')),
    h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// cadeado desenhado (SVG) para as missões bloqueadas
function cadeado() {
  const NS = 'http://www.w3.org/2000/svg';
  const sv = document.createElementNS(NS, 'svg');
  sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('focusable', 'false');
  sv.innerHTML = '<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="15.4" r="1.6" fill="#14233A"/>';
  return sv;
}

// ---------- telas ----------
function telaAntes() {
  limpar(raiz).append(h('article', { class: 'antes envelope' },
    h('div', { class: 'antes-heroi' },
      retrato('nautilus', 'antes-mascote'),
      h('div', {}, h('p', { class: 'sobre' }, 'Nautilus.math'), h('h1', { tabindex: '-1' }, t('antesTitulo')), h('p', { class: 'lead' }, t('antesLead')))),
    h('section', { class: 'cartao' }, h('h2', {}, t('antesComo')),
      h('ol', { class: 'ciclo-lista' }, ['antes1', 'antes2', 'antes3', 'antes4', 'antes5'].map(k => h('li', {}, t(k))))),
    h('section', { class: 'cartao' }, h('h2', {}, t('antesDicas')),
      h('ul', { class: 'dicas-lista' }, ['antesD1', 'antesD2', 'antesD3', 'antesD4'].map(k => h('li', {}, t(k))))),
    h('div', { class: 'acoes' },
      h('a', { class: 'btn primario', href: `#/licao/${C.ordem[0]}`, onclick: () => E.marcarAntes() }, t('comecarZero')),
      h('a', { class: 'btn alt', href: '#/diagnostico', onclick: () => E.marcarAntes() }, L('Já sei um pouco: teste rápido', 'I know some: quick test')),
      h('a', { class: 'btn alt', href: '#/mapa', onclick: () => E.marcarAntes() }, t('jaJoguei')))));
}

function statusMissao(id) {
  const r = E.estado().missoes[id];
  const total = C.missoes[id].etapas.length;
  if (r?.concluida) return { classe: 'concluida', texto: `${t('concluida')} · ${t(`nivel${nivel(r, total) || 1}`)}` };
  if (r && (r.passo > 0 || Object.keys(r.etapas || {}).length)) return { classe: 'andamento', texto: t('emAndamento') };
  return { classe: 'nova', texto: t('nova') };
}

function telaMapa() {
  const st = E.estado();
  const travadas = C.ordem.some(id => !E.liberada(C, id));
  const conq = calcularConquistas(C, st);
  const ganhas = conq.filter(c => c.ganha).length;
  const atalhos = [
    cursoCompleto(C) ? h('a', { class: 'btn alt mini cert-cta', href: '#/certificado' }, '🎓 ', L('Certificado', 'Certificate')) : null,
    h('a', { class: 'btn alt mini av-cta', href: '#/avancado' }, L('Nível avançado', 'Advanced level')),
    travadas && !st.diagnostico ? h('a', { class: 'btn alt mini diag-cta', href: '#/diagnostico' }, L('Já sei um pouco: teste rápido', 'I know some: quick test')) : null,
  ];
  const conquistas = instrumento({
    classe: 'instr-conq', desenho: medalhao(ganhas, conq.length),
    titulo: L('Conquistas', 'Achievements'), valor: L(`${ganhas} de ${conq.length}`, `${ganhas} of ${conq.length}`),
    extra: [h('a', { class: 'btn alt mini', href: '#conq-t', onclick: e => { e.preventDefault(); document.getElementById('conq-t')?.scrollIntoView({ behavior: semMov() ? 'auto' : 'smooth' }); } }, L('Ver o gabinete', 'See the cabinet'))],
  });
  return telaInicio(C, raiz, {
    statusMissao,
    atalhos,
    instrumentos: [instrumentoRevisao(C), instrumentoMeta(), conquistas],
    depois: [entradaParede(C, st), secaoConquistas(C, st),
      h('footer', { class: 'fundo-mar' },
        h('p', { class: 'rodape-jogo' }, t('rodape'), ' ', h('a', { href: 'ementa/' }, L('Ementa completa', 'Full syllabus')), ' · ',
          h('a', { href: '/code-fauna/privacidade/' + L('', '#en') }, L('Privacidade', 'Privacy')), ' · ',
          h('a', { href: '/code-fauna/termos/' + L('', '#en') }, L('Termos de uso', 'Terms of use'))))],
  });
}
const semMov = () => document.documentElement.classList.contains('sem-movimento');

// ---------- rotas ----------
let giro = 0;
function rota() {
  encerrarTela?.(); encerrarTela = null;
  document.body.classList.remove('em-player');
  const hudVelho = document.querySelector('#topo .hud');
  if (hudVelho && C) hudVelho.replaceWith(hud());
  const vez = ++giro;
  const [, tela, id, parte] = (location.hash || '').match(/^#\/([\w-]+)(?:\/([\w-]+))?(?:\/([\w-]+))?/) || [];
  const st = E.estado();
  const doMundo = (tela === 'licao' || tela === 'missao') && C.mundos.find(m => m.lab && C.labs.find(l => l.id === m.lab)?.missoes.includes(id));
  mundoNoFundo(doMundo ? doMundo.numero : tela === 'projeto' ? 11 : 0);
  const camada = tela === 'avancado' && id ? camadaDe(id) : -1;
  if (camada >= 0) document.body.dataset.estrato = String(camada + 1); else delete document.body.dataset.estrato;
  document.title = t('titulo');
  if (tela === 'antes') telaAntes();
  else if ((tela === 'licao' || tela === 'missao') && C.missoes[id] && !E.liberada(C, id)) {
    location.replace('#/mapa');
    recado(L('Essa missão ainda está bloqueada. Conclua a anterior para liberar.', 'That mission is still locked. Finish the previous one to unlock it.'));
    return;
  } else if (tela === 'diagnostico') {
    document.title = `${L('Já sei um pouco', 'I already know some')} · Nautilus.math`;
    encerrarTela = telaDiagnostico(C, raiz);
  } else if (tela === 'licao' && C.missoes[id]) {
    document.title = `${tx(C.missoes[id].titulo)} · Nautilus.math`;
    encerrarTela = mostrarLicao(C, id, raiz, { aoComecar: () => { location.hash = `#/missao/${id}`; } });
  } else if (tela === 'missao' && C.missoes[id]) {
    if (!st.licoes[id] && !st.missoes[id]) { location.replace(`#/licao/${id}`); return; }
    document.title = `${tx(C.missoes[id].titulo)} · Nautilus.math`;
    const prox = C.ordem[C.ordem.indexOf(id) + 1];
    encerrarTela = abrirMissao(C, id, raiz, {
      aoTerminar: () => { location.hash = '#/mapa'; },
      aoProxima: prox ? () => { location.hash = `#/missao/${prox}`; } : null,
    });
  } else if (tela === 'avancado' && camada >= 0) {
    const f = falta(C, id);
    if (f) { location.replace('#/avancado'); anunciar(textoFalta(f)); return; }
    limpar(raiz).append(h('p', { class: 'envelope' }, L('Abrindo o fóssil…', 'Opening the fossil…')));
    // o módulo da missão só é baixado aqui; se a pessoa trocar de tela antes de chegar, ele não entra por cima
    import('./avancado/missao.js').then(async m => {
      if (vez !== giro) return;
      const fim = await m.abrirAvancada(C, id, parte, el => { if (vez === giro) limpar(raiz).append(el); });
      if (vez !== giro) { fim(); return; }
      encerrarTela = fim;
      document.title = `${raiz.querySelector('h1').textContent} · Nautilus.math`;
      if (document.activeElement === document.body) raiz.querySelector('h1').focus();
    }).catch(() => { if (vez === giro) limpar(raiz).append(h('p', { class: 'envelope' }, t('erroCarregar'))); });
    scrollTo(0, 0); primeiraTela = false;
    return;
  } else if (tela === 'avancado') {
    document.title = `${L('A parede dos amonites', 'The ammonite wall')} · Nautilus.math`;
    telaParede(C, raiz);
  } else if (tela === 'projeto') {
    document.title = `${L('Projeto final', 'Final project')} · Nautilus.math`;
    encerrarTela = telaProjeto(C, raiz, id);
  } else if (tela === 'certificado') {
    document.title = `${L('Certificado', 'Certificate')} · Nautilus.math`;
    telaCertificado(C, raiz);
  } else if (tela === 'revisao') {
    document.title = `${L('Revisão', 'Review')} · Nautilus.math`;
    encerrarTela = telaRevisao(C, raiz);
  } else encerrarTela = telaMapa();
  const h1 = raiz.querySelector('h1');
  // na abertura da página o foco fica no começo (o primeiro Tab leva ao "Pular para o conteúdo"); nas trocas de tela, vai ao título
  if (h1 && !primeiraTela && document.activeElement === document.body) h1.focus();
  primeiraTela = false;
  scrollTo(0, 0);
}

async function iniciar() {
  E.carregar();
  montarOceano();
  setLang(idiomaInicial());
  aplicarAjustes();
  montarTopo();
  try { C = await carregarConteudo(); }
  catch { limpar(raiz).append(h('p', { class: 'envelope' }, t('erroCarregar'))); return; }
  addEventListener('hashchange', rota);
  rota();
  iniciarMetricas();
  // Quando a conta entra, sai ou traz progresso da nuvem: redesenha o topo e, fora de uma missão, a tela.
  const aoMudarConta = () => {
    montarTopo();
    const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    if (tela !== 'missao' && tela !== 'revisao' && !/^#\/avancado\/./.test(location.hash)) rota();
  };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
