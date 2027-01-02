// Nautilus.math: peças de tela (HTML e SVG) e os retratos dos personagens, desenhados pela arte da ementa (js/arte.js).
import { t, tx, L } from './i18n.js';
import { som } from './audio.js';
import { ordemNaTela } from './ordem.js';

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

// Mesmo jeito de montar, no namespace do SVG
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

export const limpar = el => { el.replaceChildren(); return el; };
export const semMovimento = () => document.documentElement.classList.contains('sem-movimento');

// ---------- retratos animados (canvas) ----------
// Um laço só para todos os retratos visíveis; com "Animações" desligado, cada um vira um quadro parado.
const telas = new Set();
let laco = null;
function pintar(tela, tempo) {
  const { c, quem } = tela;
  const r = c.getBoundingClientRect();
  if (!r.width) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(r.width * dpr), hh = Math.round(r.height * dpr);
  if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
  const ctx = c.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, hh);
  const f = window.NMArte?.glifos?.[quem];
  if (!f) return;
  // o mascote é desenhado para a ementa, deslocado à direita; nos retratos redondos, centraliza e aproxima
  if (quem === 'nautilus') { ctx.translate(-0.3 * w, -0.08 * hh); ctx.scale(1.33, 1.33); }
  f(ctx, w, hh, tempo);
}
function quadro() {
  for (const tl of telas) if (!tl.c.isConnected) telas.delete(tl);
  const parado = semMovimento();
  const tempo = parado ? 7.5 : performance.now() / 1000;
  telas.forEach(tl => pintar(tl, tempo));
  laco = telas.size && !parado ? requestAnimationFrame(quadro) : null;
}
export function redesenharRetratos() { if (laco) cancelAnimationFrame(laco); laco = null; requestAnimationFrame(quadro); }

// Os três personagens são SVG vetoriais animados por CSS (js/mascotes.js + css/mascotes.css);
// os glifos dos laboratórios seguem no canvas.
const PERSONAGENS = new Set(['nautilus', 'axiom', 'delta']);
export function retrato(quem, classe = '') {
  if (PERSONAGENS.has(quem) && window.NMMascotes) {
    const el = h('span', { class: `retrato retrato-${quem} retrato-svg mascote m-${quem} ${classe}`, 'aria-hidden': 'true' });
    el.innerHTML = window.NMMascotes.svg(quem, true);
    return el;
  }
  const c = h('canvas', { class: 'retrato-tela', 'aria-hidden': 'true' });
  const el = h('span', { class: `retrato retrato-${quem} ${classe}` }, c);
  telas.add({ c, quem });
  if (!laco) laco = requestAnimationFrame(quadro);
  return el;
}

export const nomeQuem = q => t(q === 'axiom' ? 'quemAxiom' : q === 'delta' ? 'quemDelta' : 'quemNautilus');

export function fala(quem, ...conteudo) {
  return h('div', { class: `fala fala-${quem}` }, retrato(quem), h('div', { class: 'fala-balao' }, h('p', { class: 'fala-quem' }, nomeQuem(quem)), ...conteudo));
}

// O personagem da tela reage ao resultado: pulinho feliz no acerto, "hmm" no erro.
export function reagir(tipo, perto) {
  const humor = tipo === 'ok' ? 'feliz' : (tipo === 'nao' || tipo === 'quase') ? 'hmm' : null;
  if (!humor || !window.NMMascotes) return;
  const area = perto?.closest?.('.missao, .licao, .tela, main') || document;
  area.querySelectorAll('.fala .retrato-svg').forEach(el => window.NMMascotes.reagir(el, humor));
}

export function retorno(tipo, titulo, ...texto) {
  setTimeout(() => {
    reagir(tipo);
    const k = { ok: 'acerto', nao: 'erro', quase: 'quase' }[tipo];
    if (k) som[k]();
  }, 0);
  return h('div', { class: `retorno retorno-${tipo}`, role: tipo === 'nao' ? 'alert' : 'status' },
    h('p', { class: 'retorno-titulo' }, titulo), ...texto.filter(Boolean).map(x => typeof x === 'string' ? h('p', {}, x) : x));
}

// ---------- player: a lição e a missão rodam em tela focada, como no Coral e no Silk ----------
// Topo com ✕ (volta ao mapa), "Nautilus.math / Mundo", contador; barra de progresso; corpo; botão fixo embaixo.
export function player({ mundo, titulo }) {
  document.body.classList.add('em-player');
  const fill = h('span', { class: 'pl-fill' });
  const barra = h('div', { class: 'pl-barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': L('Progresso', 'Progress') }, fill);
  const contador = h('span', { class: 'pl-contador' });
  const topo = h('header', { class: 'pl-topo' },
    h('a', { class: 'pl-fechar', href: '#/mapa', 'aria-label': L('Fechar e voltar ao mapa', 'Close and go back to the map') }, '✕'),
    h('p', { class: 'pl-titulo' }, h('span', { class: 'pl-marca' }, 'Nautilus.math'), h('span', { class: 'pl-sep', 'aria-hidden': 'true' }, ' / '), h('span', {}, mundo)),
    contador);
  const corpo = h('div', { class: 'pl-corpo' });
  const rodape = h('div', { class: 'pl-rodape' });
  const el = h('div', { class: 'player' }, topo, barra, corpo, rodape);
  return {
    el, corpo, rodape,
    progresso(a, b, rotulo) {
      const pc = Math.round(Math.max(0, Math.min(1, a / b)) * 100);
      fill.style.width = pc + '%';
      barra.setAttribute('aria-valuenow', String(pc));
      contador.textContent = rotulo;
    },
  };
}
export const chip = (texto, classe = '') => h('p', { class: `chip ${classe}` }, texto);

// Escolha acessível: um grupo de botões; cada um mostra o retorno da alternativa.
export function escolha(opcoes, aoEscolher) {
  const grupo = h('div', { class: 'opcoes', role: 'group' });
  ordemNaTela(opcoes).forEach((i, pos) => {
    const o = opcoes[i];
    const b = h('button', { class: 'opcao', type: 'button', 'data-op': i, onclick: () => aoEscolher(o, i, b) }, h('span', { class: 'opcao-letra', 'aria-hidden': 'true' }, 'ABCD'[pos]), h('span', {}, tx(o.texto ?? o)));
    grupo.append(b);
  });
  return grupo;
}

// Matriz escrita entre colchetes, com a primeira coluna em dourado e a segunda em verde
export function matrizTexto(M, fmt) {
  return h('span', { class: 'mat', role: 'img', 'aria-label': L(`matriz com linhas ${fmt(M[0][0])}, ${fmt(M[0][1])} e ${fmt(M[1][0])}, ${fmt(M[1][1])}`, `matrix with rows ${fmt(M[0][0])}, ${fmt(M[0][1])} and ${fmt(M[1][0])}, ${fmt(M[1][1])}`) },
    h('span', { class: 'mat-col c1', 'aria-hidden': 'true' }, h('span', {}, fmt(M[0][0])), h('span', {}, fmt(M[1][0]))),
    h('span', { class: 'mat-col c2', 'aria-hidden': 'true' }, h('span', {}, fmt(M[0][1])), h('span', {}, fmt(M[1][1]))));
}
export { L };
