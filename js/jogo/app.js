// Nautilus.math: entrada do jogo. Carrega o conteúdo, aplica os ajustes e troca de tela pelo endereço:
// #/antes, #/mapa, #/revisao, #/certificado, #/licao/<missao>, #/missao/<missao>.
import { t, tx, L, setLang, getLang } from './i18n.js';
import { h, anunciar, limpar, retrato, redesenharRetratos } from './ui.js';
import { telaDiagnostico } from './diagnostico.js';
import * as E from './estado.js';
import { mostrarLicao, abrirMissao } from './motor.js';
import { nivel, xp } from './logica.js';
import { cartaoRevisao, telaRevisao } from './revisao.js';
import { secaoConquistas } from './conquistas.js';
import { iniciarConta, botaoConta } from './conta.js';
import { iniciarMetricas } from './metricas.js';
import { telaCertificado, cursoCompleto } from './certificado.js';

const raiz = document.getElementById('app');
const GLIFO = { conjuntos: 'sets', vetores: 'vectors', matrizes: 'matrices' };
let C = null, encerrarTela = null, primeiraTela = true;

async function carregarConteudo() {
  const base = new URL('../../conteudo/', import.meta.url);
  const labs = await (await fetch(new URL('laboratorios.json', base))).json();
  const ids = labs.laboratorios.flatMap(l => l.missoes);
  const missoes = Object.fromEntries(await Promise.all(ids.map(async id => [id, await (await fetch(new URL(`missoes/${id}.json`, base))).json()])));
  return { labs: labs.laboratorios, missoes, ordem: ids };
}

function aplicarAjustes() {
  const a = E.estado().ajustes;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
function montarTopo() {
  const topo = document.getElementById('topo');
  limpar(topo).append(h('div', { class: 'envelope topo-linha' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '../' }, retrato('nautilus', 'marca-icone'), h('span', {}, 'Nautilus', h('b', {}, '.math'))),
    h('nav', { class: 'menu', 'aria-label': L('Jogo', 'Game') },
      h('a', { href: '#/mapa' }, L('Mapa', 'Map')), h('a', { href: '#/revisao' }, L('Revisão', 'Review')), h('a', { href: '#/antes' }, t('rever'))),
    h('div', { class: 'controles' },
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
  let confirmar = false;
  const apagar = h('button', { class: 'btn perigo mini', type: 'button', onclick: () => {
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(); anunciar(t('apagado')); fechar(); rota();
  } }, t('apagarProgresso'));
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: () => fechar() }, '✕')),
    caixa('textoMaior', t('textoMaior'), !!a.textoMaior, v => E.ajustar('textoMaior', v)),
    caixa('contraste', t('contraste'), !!a.contraste, v => E.ajustar('contraste', v)),
    caixa('animacoes', t('animacoes'), !document.documentElement.classList.contains('sem-movimento'), v => E.ajustar('animacoes', v)),
    caixa('sons', t('sons'), a.sons !== false, v => E.ajustar('sons', v)),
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
  const ult = st.ultima && C.missoes[st.ultima] && !st.missoes[st.ultima]?.concluida ? st.ultima : null;
  const totalXp = Object.values(st.missoes).reduce((s, r) => s + xp(r), 0);
  limpar(raiz).append(h('article', { class: 'mapa-jogo envelope' },
    h('div', { class: 'mapa-cab' },
      h('div', {}, h('p', { class: 'sobre' }, L('Mapa do mar abstrato', 'Map of the abstract sea')), h('h1', { tabindex: '-1' }, L('Para onde vamos navegar?', 'Where shall we sail?'))),
      totalXp ? h('p', { class: 'xp-total' }, t('xp', { n: totalXp })) : null),
    ult ? h('a', { class: 'continuar', href: `#/missao/${ult}` }, retrato(C.missoes[ult].quem),
      h('span', {}, h('b', {}, t('continuarDeOnde')), h('span', {}, `${tx(C.missoes[ult].titulo)} · ${t('etapaDe', { a: (st.missoes[ult].passo || 0) + 1, b: C.missoes[ult].etapas.length + 1 })}`))) : null,
    cursoCompleto(C)
      ? h('a', { class: 'continuar cert-cta', href: '#/certificado' }, retrato('nautilus', 'cert-cta-mascote'),
          h('span', {}, h('b', {}, L('Você concluiu os três laboratórios!', 'You completed all three labs!')), h('span', {}, L('Ver e emitir o certificado', 'View and issue the certificate'))))
      : null,
    cartaoRevisao(C),
    C.ordem.some(id => !E.liberada(C, id)) && !st.diagnostico
      ? h('a', { class: 'continuar diag-cta', href: '#/diagnostico' }, retrato('delta'),
          h('span', {}, h('b', {}, L('Já sei um pouco', 'I already know some')), h('span', {}, L('Seis perguntas rápidas liberam os laboratórios que você já domina', 'Six quick questions unlock the labs you already master'))))
      : null,
    h('ol', { class: 'labs' }, C.labs.map(lab => h('li', { class: `lab lab-${lab.id}` },
      h('div', { class: 'lab-cab' },
        retrato(GLIFO[lab.id], 'lab-glifo'),
        h('div', {}, h('h2', {}, h('span', { class: 'visualmente-oculto' }, t('laboratorio', { n: lab.numero }), ': '), tx(lab.nome)),
          h('p', { class: 'lab-mundos', lang: 'en' }, lab.mundos.join(' · ')))),
      h('p', {}, tx(lab.resumo)),
      h('ul', { class: 'lab-missoes' }, lab.missoes.map(id => {
        if (!E.liberada(C, id)) {
          const ant = C.missoes[C.ordem[C.ordem.indexOf(id) - 1]];
          return h('li', {}, h('div', { class: 'missao-link bloqueada', 'aria-disabled': 'true' },
            h('span', { class: 'cadeado', 'aria-hidden': 'true' }, cadeado()),
            h('span', { class: 'ml-texto' }, h('b', {}, tx(C.missoes[id].titulo)),
              h('span', { class: 'ml-status' }, L(`Bloqueada · conclua “${tx(ant.titulo)}” para liberar`, `Locked · finish “${tx(ant.titulo)}” to unlock`)))));
        }
        const s = statusMissao(id);
        return h('li', {}, h('a', { class: `missao-link ${s.classe}`, href: `#/missao/${id}` }, retrato(C.missoes[id].quem),
          h('span', { class: 'ml-texto' }, h('b', {}, tx(C.missoes[id].titulo)), h('span', { class: 'ml-status' }, s.texto))));
      }))))),
    secaoConquistas(C, st),
    h('p', { class: 'rodape-jogo' }, t('rodape'), ' ', h('a', { href: '../' }, L('Ementa completa', 'Full syllabus')), ' · ',
      h('a', { href: '/code-fauna/privacidade/' + L('', '#en') }, L('Privacidade', 'Privacy')), ' · ',
      h('a', { href: '/code-fauna/termos/' + L('', '#en') }, L('Termos de uso', 'Terms of use')))));
}

// ---------- rotas ----------
function rota() {
  encerrarTela?.(); encerrarTela = null;
  const [, tela, id] = (location.hash || '').match(/^#\/([\w-]+)(?:\/([\w-]+))?/) || [];
  const st = E.estado();
  const temProgresso = Object.keys(st.missoes).length > 0;
  document.title = t('titulo');
  if (tela === 'antes' || (!tela && !st.antesVisto && !temProgresso)) telaAntes();
  else if ((tela === 'licao' || tela === 'missao') && C.missoes[id] && !E.liberada(C, id)) {
    location.replace('#/mapa');
    anunciar(L('Essa missão ainda está bloqueada. Conclua a anterior para liberar.', 'That mission is still locked. Finish the previous one to unlock it.'));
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
  } else if (tela === 'certificado') {
    document.title = `${L('Certificado', 'Certificate')} · Nautilus.math`;
    telaCertificado(C, raiz);
  } else if (tela === 'revisao') {
    document.title = `${L('Revisão', 'Review')} · Nautilus.math`;
    encerrarTela = telaRevisao(C, raiz);
  } else telaMapa();
  const h1 = raiz.querySelector('h1');
  // na abertura da página o foco fica no começo (o primeiro Tab leva ao "Pular para o conteúdo"); nas trocas de tela, vai ao título
  if (h1 && !primeiraTela && document.activeElement === document.body) h1.focus();
  primeiraTela = false;
  scrollTo(0, 0);
}

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  montarTopo();
  try { C = await carregarConteudo(); }
  catch { limpar(raiz).append(h('p', { class: 'envelope' }, t('erroCarregar'))); return; }
  addEventListener('hashchange', rota);
  rota();
  iniciarMetricas();
  // Quando a conta entra, sai ou traz progresso da nuvem: redesenha o topo e, fora de uma missão, a tela.
  iniciarConta(() => {
    montarTopo();
    const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    if (tela !== 'missao' && tela !== 'revisao') rota();
  });
}
iniciar();
