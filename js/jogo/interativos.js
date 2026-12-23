// Nautilus.math: os laboratórios manipuláveis. Cada um devolve { el, conferir(), travar(sim) }.
//  - venn:   classificar itens nas 4 regiões ou pintar as regiões de uma expressão;
//  - vetor:  arrastar a ponta de setas numa grade (ou digitar coordenadas) até atender uma condição;
//  - matriz: arrastar î e ĵ (ou digitar a matriz) até a concha coincidir com a silhueta, ou jogar cartas em ordem.
// Tudo o que se arrasta também se faz pelo teclado (setas) e por campos numéricos, com descrição em texto.
import { tx, L, getLang } from './i18n.js';
import { h, s, anunciar, limpar, semMovimento, matrizTexto } from './ui.js';
import * as M from './logica.js';

const f = v => M.fmt(v, getLang());
const par = v => `(${f(v[0])}, ${f(v[1])})`;
let serie = 0;

function pontoSvg(svg, e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

// Arrastar com o ponteiro (mouse, toque ou caneta). aoMover recebe o ponto em coordenadas do SVG.
function arrastavel(svg, alvo, { aoMover, aoSoltar, aoIniciar }) {
  alvo.addEventListener('pointerdown', e => {
    if (svg.closest('[inert]')) return;
    e.preventDefault();
    alvo.setPointerCapture(e.pointerId);
    aoIniciar?.();
    const mover = ev => aoMover(pontoSvg(svg, ev));
    const soltar = ev => {
      alvo.removeEventListener('pointermove', mover);
      alvo.removeEventListener('pointerup', soltar);
      alvo.removeEventListener('pointercancel', soltar);
      aoSoltar?.(pontoSvg(svg, ev));
    };
    alvo.addEventListener('pointermove', mover);
    alvo.addEventListener('pointerup', soltar);
    alvo.addEventListener('pointercancel', soltar);
  });
}

function seta(x0, y0, x1, y1, classe, larg = 3) {
  const ang = Math.atan2(y1 - y0, x1 - x0), cab = 9 + larg * 1.5;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const g = s('g', { class: `seta ${classe}` });
  if (len < 1) return g;
  const xe = x1 - Math.cos(ang) * Math.min(cab * 0.7, len), ye = y1 - Math.sin(ang) * Math.min(cab * 0.7, len);
  g.append(s('line', { x1: x0, y1: y0, x2: xe, y2: ye, 'stroke-width': larg, 'stroke-linecap': 'round' }),
    s('polygon', { points: [[x1, y1], [x1 - cab * Math.cos(ang - 0.4), y1 - cab * Math.sin(ang - 0.4)], [x1 - cab * Math.cos(ang + 0.4), y1 - cab * Math.sin(ang + 0.4)]].map(p => p.join(',')).join(' ') }));
  return g;
}

// ====================================================================================
// Venn
// ====================================================================================
const VA = { x: 175, y: 125, r: 105 }, VB = { x: 305, y: 125, r: 105 }, VU = { x: 10, y: 10, w: 460, h: 230 };
const SLOTS = {
  a: [[112, 92], [112, 160], [160, 125], [166, 60], [166, 190], [100, 126], [140, 92], [140, 160]],
  ab: [[240, 82], [240, 126], [240, 170], [222, 104], [258, 148], [222, 148], [258, 104], [240, 62]],
  b: [[368, 92], [368, 160], [320, 125], [314, 60], [314, 190], [380, 126], [340, 92], [340, 160]],
  fora: [[54, 206], [104, 214], [36, 164], [444, 164], [398, 214], [240, 220], [240, 34], [434, 204]],
};
const CENTRO = { a: [112, 128], ab: [240, 128], b: [368, 128], fora: [438, 222] };
export const nomeRegiao = r => ({ a: L('Só A', 'Only A'), ab: L('A e B', 'A and B'), b: L('Só B', 'Only B'), fora: L('Fora dos dois', 'Outside both') }[r]);
function regiaoNoPonto(x, y) {
  if (x < VU.x || x > VU.x + VU.w || y < VU.y || y > VU.y + VU.h) return null;
  return M.regiaoDe(Math.hypot(x - VA.x, y - VA.y) <= VA.r, Math.hypot(x - VB.x, y - VB.y) <= VB.r);
}

function baseVenn(rotulos, altura) {
  const id = `v${++serie}`;
  const svg = s('svg', { viewBox: `0 -14 480 ${altura + 14}`, class: 'lab-svg venn', role: 'img' });
  const circ = (c, extra = {}) => s('circle', { cx: c.x, cy: c.y, r: c.r, ...extra });
  const ret = (extra = {}) => s('rect', { x: VU.x, y: VU.y, width: VU.w, height: VU.h, rx: 14, ...extra });
  svg.append(s('defs', {},
    s('clipPath', { id: `${id}-cA` }, circ(VA)),
    s('mask', { id: `${id}-nA` }, ret({ fill: '#fff' }), circ(VA, { fill: '#000' })),
    s('mask', { id: `${id}-nB` }, ret({ fill: '#fff' }), circ(VB, { fill: '#000' })),
    s('mask', { id: `${id}-nAB` }, ret({ fill: '#fff' }), circ(VA, { fill: '#000' }), circ(VB, { fill: '#000' }))));
  const regioes = {
    fora: ret({ mask: `url(#${id}-nAB)` }),
    a: circ(VA, { mask: `url(#${id}-nB)` }),
    b: circ(VB, { mask: `url(#${id}-nA)` }),
    ab: circ(VB, { 'clip-path': `url(#${id}-cA)` }),
  };
  Object.entries(regioes).forEach(([k, el]) => { el.setAttribute('class', `regiao r-${k}`); el.dataset.regiao = k; svg.append(el); });
  svg.append(ret({ class: 'contorno u' }), circ(VA, { class: 'contorno ca' }), circ(VB, { class: 'contorno cb' }),
    s('text', { x: 14, y: 1, class: 'v-rot ra' }, `A · ${tx(rotulos.a)}`),
    s('text', { x: 466, y: 1, class: 'v-rot rb', 'text-anchor': 'end' }, `B · ${tx(rotulos.b)}`),
    s('text', { x: 456, y: 232, class: 'v-rot ru', 'text-anchor': 'end' }, 'U'));
  return { svg, regioes };
}

export function venn(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  const rot = et.rotulos || { a: 'A', b: 'B' };
  if (et.modo === 'classificar') return vennClassificar(et, rot, aoMudar);
  const { svg, regioes } = baseVenn(rot, 250);
  const pintadas = new Set(et.sombra || []);
  const pintar = () => Object.entries(regioes).forEach(([k, el]) => el.classList.toggle('pintada', pintadas.has(k)));
  const descrever = () => svg.setAttribute('aria-label', L(
    `Diagrama de Venn com os conjuntos A (${tx(rot.a)}) e B (${tx(rot.b)}). ${pintadas.size ? `Regiões pintadas: ${[...pintadas].map(nomeRegiao).join(', ')}.` : 'Nenhuma região pintada.'}`,
    `Venn diagram with sets A (${tx(rot.a)}) and B (${tx(rot.b)}). ${pintadas.size ? `Shaded regions: ${[...pintadas].map(nomeRegiao).join(', ')}.` : 'No region shaded.'}`));
  if (et.contagens) Object.entries(et.contagens).forEach(([k, n]) => svg.append(s('text', { x: CENTRO[k][0], y: CENTRO[k][1] + 10, class: 'v-num', 'text-anchor': 'middle' }, String(n))));
  if (et.contagens) svg.setAttribute('aria-label', L(
    `Diagrama de Venn. Só A: ${et.contagens.a}. A e B: ${et.contagens.ab}. Só B: ${et.contagens.b}. Fora dos dois: ${et.contagens.fora}.`,
    `Venn diagram. Only A: ${et.contagens.a}. A and B: ${et.contagens.ab}. Only B: ${et.contagens.b}. Outside both: ${et.contagens.fora}.`));
  else descrever();
  pintar();
  if (somenteLeitura) return { el: h('div', { class: 'lab-figura' }, svg) };

  // modo sombrear: tocar numa região pinta/despinta; os botões fazem o mesmo pelo teclado
  const botoes = {};
  const alternar = k => {
    pintadas.has(k) ? pintadas.delete(k) : pintadas.add(k);
    pintar(); descrever();
    botoes[k].setAttribute('aria-pressed', String(pintadas.has(k)));
    aoMudar();
  };
  svg.addEventListener('click', e => {
    if (svg.closest('[inert]')) return;
    const p = pontoSvg(svg, e);
    const k = regiaoNoPonto(p.x, p.y);
    if (k) { alternar(k); anunciar(`${nomeRegiao(k)}: ${pintadas.has(k) ? L('pintada', 'shaded') : L('sem pintura', 'unshaded')}`); }
  });
  svg.classList.add('clicavel');
  const grupo = h('div', { class: 'regioes-botoes', role: 'group', 'aria-label': L('Pintar regiões', 'Shade regions') },
    M.REGIOES.map(k => (botoes[k] = h('button', { type: 'button', class: `regiao-btn rb-${k}`, 'aria-pressed': String(pintadas.has(k)), onclick: () => alternar(k) }, h('i', { 'aria-hidden': 'true' }), nomeRegiao(k)))));
  const alvoR = M.regioesDe(et.alvo);
  return {
    el: h('div', { class: 'oficina venn-lab' }, h('p', { class: 'lab-expr', 'aria-hidden': 'true' }, et.alvo), svg, grupo),
    conferir() {
      if (M.mesmasRegioes([...pintadas], alvoR)) return { ok: true };
      if (!pintadas.size) return { ok: false, msg: L('Nenhuma região pintada ainda.', 'No region shaded yet.'), detalhe: 'vazio' };
      const sobra = [...pintadas].filter(r => !alvoR.includes(r)), falta = alvoR.filter(r => !pintadas.has(r));
      const partes = [];
      if (sobra.length) partes.push(L(`${sobra.map(nomeRegiao).join(', ')} não ${sobra.length > 1 ? 'fazem' : 'faz'} parte de ${et.alvo}.`, `${sobra.map(nomeRegiao).join(', ')} ${sobra.length > 1 ? 'are' : 'is'} not part of ${et.alvo}.`));
      if (falta.length) partes.push(L(`Ainda falta ${falta.length === 1 ? 'uma região' : `${falta.length} regiões`}.`, `${falta.length === 1 ? 'One region is' : `${falta.length} regions are`} still missing.`));
      return { ok: false, msg: partes.join(' '), detalhe: `regioes:+${sobra.join('+')}-${falta.join('-')}` };
    },
    travar(sim) { grupo.querySelectorAll('button').forEach(b => { b.disabled = sim; }); svg.classList.toggle('clicavel', !sim); },
  };
}

// as criaturas saem de ferramentas/criaturas.js
const imgCriatura = nome => `img/generativa/criatura-${nome}.webp`;

function vennClassificar(et, rot, aoMudar) {
  const { svg } = baseVenn(rot, 330);
  const itens = et.itens.map((it, i) => ({ ...it, i, regiao: null }));
  const legenda = s('text', { x: 20, y: 262, class: 'v-bandeja' });
  svg.append(legenda);
  const fichas = itens.map(it => {
    const g = s('g', { class: 'ficha-svg', 'aria-hidden': 'true' }, s('circle', { class: 'ficha-disco', r: 20 }), s('image', { href: imgCriatura(it.img), x: -18, y: -13, width: 36, height: 26 }),
      s('circle', { class: 'ficha-num', cx: 15, cy: -15, r: 8 }), s('text', { 'text-anchor': 'middle', x: 15, y: -11.4 }, String(it.i + 1)));
    svg.append(g);
    return g;
  });
  const posicionar = () => {
    const usados = { a: 0, ab: 0, b: 0, fora: 0 };
    let bandeja = 0;
    itens.forEach((it, k) => {
      let x, y;
      if (it.regiao) { const sl = SLOTS[it.regiao]; const n = usados[it.regiao]++; [x, y] = sl[n % sl.length]; if (n >= sl.length) { x += 6; y += 6; } }
      else { x = 40 + (bandeja++) * 54; y = 298; }
      fichas[k].setAttribute('transform', `translate(${x} ${y})`);
      fichas[k].classList.toggle('na-bandeja', !it.regiao);
    });
    legenda.textContent = bandeja ? L('Fichas para posicionar', 'Cards to place') : L('Todas no diagrama', 'All on the diagram');
    const n = M.contarRegioes(itens.filter(i => i.regiao).map(i => ({ a: i.regiao === 'a' || i.regiao === 'ab', b: i.regiao === 'b' || i.regiao === 'ab' })));
    svg.setAttribute('aria-label', L(
      `Diagrama de Venn: A (${tx(rot.a)}) e B (${tx(rot.b)}). Só A: ${n.a}, A e B: ${n.ab}, só B: ${n.b}, fora: ${n.fora}. ${itens.filter(i => !i.regiao).length} por posicionar.`,
      `Venn diagram: A (${tx(rot.a)}) and B (${tx(rot.b)}). Only A: ${n.a}, A and B: ${n.ab}, only B: ${n.b}, outside: ${n.fora}. ${itens.filter(i => !i.regiao).length} left to place.`));
  };
  const sim = v => v ? L('sim', 'yes') : L('não', 'no');
  const botoes = [];
  const definir = (it, r) => {
    it.regiao = r;
    botoes[it.i].forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === r)));
    posicionar(); aoMudar();
  };
  itens.forEach((it, k) => arrastavel(svg, fichas[k], {
    aoIniciar: () => fichas[k].classList.add('arrastando'),
    aoMover: p => fichas[k].setAttribute('transform', `translate(${p.x} ${p.y})`),
    aoSoltar: p => {
      fichas[k].classList.remove('arrastando');
      const r = regiaoNoPonto(p.x, p.y);
      definir(it, r);
      anunciar(r ? `${tx(it.nome)}: ${nomeRegiao(r)}` : L(`${tx(it.nome)} voltou para a bandeja`, `${tx(it.nome)} went back to the tray`));
    },
  }));
  const lista = h('ul', { class: 'fichas' }, itens.map(it => {
    botoes[it.i] = M.REGIOES.map(k => [k, h('button', { type: 'button', class: 'mini-reg', 'aria-pressed': 'false', onclick: () => { definir(it, k); anunciar(`${tx(it.nome)}: ${nomeRegiao(k)}`); } }, nomeRegiao(k))]);
    return h('li', { class: 'ficha' },
      h('span', { class: 'ficha-foto', 'aria-hidden': 'true' }, h('img', { src: imgCriatura(it.img), alt: '', width: 300, height: 220 })),
      h('div', { class: 'ficha-txt' }, h('div', { class: 'ficha-nome' }, h('span', { class: 'ficha-n', 'aria-hidden': 'true' }, String(it.i + 1)), h('b', {}, tx(it.nome))), h('span', { class: 'ficha-attr' }, `A · ${tx(rot.a)}: ${sim(it.a)}`), h('span', { class: 'ficha-attr' }, `B · ${tx(rot.b)}: ${sim(it.b)}`)),
      h('div', { class: 'ficha-reg', role: 'group', 'aria-label': L(`Onde fica: ${tx(it.nome)}`, `Where it goes: ${tx(it.nome)}`) }, botoes[it.i].map(([, b]) => b)));
  }));
  posicionar();
  return {
    el: h('div', { class: 'oficina venn-lab' }, svg, lista),
    conferir() {
      const falta = itens.filter(i => !i.regiao).length;
      if (falta) return { ok: false, msg: L(`Ainda ${falta === 1 ? 'falta 1 ficha' : `faltam ${falta} fichas`} para posicionar.`, `${falta === 1 ? '1 card is' : `${falta} cards are`} still unplaced.`), detalhe: 'faltam' };
      const erradas = itens.filter(i => i.regiao !== M.regiaoDe(i.a, i.b));
      if (!erradas.length) return { ok: true };
      const e = erradas[0];
      return { ok: false, detalhe: `erradas:${erradas.length}`,
        msg: L(`${erradas.length === 1 ? '1 ficha está' : `${erradas.length} fichas estão`} no lugar errado. Olhe ${tx(e.nome)}: ${tx(rot.a).toLowerCase()}, ${sim(e.a)}; ${tx(rot.b).toLowerCase()}, ${sim(e.b)}. Em que região ficam os que têm essa combinação?`,
          `${erradas.length === 1 ? '1 card is' : `${erradas.length} cards are`} in the wrong place. Look at ${tx(e.nome)}: ${tx(rot.a).toLowerCase()}, ${sim(e.a)}; ${tx(rot.b).toLowerCase()}, ${sim(e.b)}. Which region holds that combination?`) };
    },
    travar(simT) { lista.querySelectorAll('button').forEach(b => { b.disabled = simT; }); svg.classList.toggle('travado', simT); },
  };
}

// ====================================================================================
// Grade cartesiana comum a vetores e matrizes
// ====================================================================================
function grade({ xmin, xmax, ymin, ymax, u, uy = u, pad = 18, rotulosCada = 1 }) {
  const W = (xmax - xmin) * u + pad * 2, H = (ymax - ymin) * uy + pad * 2;
  const X = x => pad + (x - xmin) * u, Y = y => pad + (ymax - y) * uy;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lab-svg grade', role: 'group' });
  const g = s('g', { class: 'g-linhas' });
  for (let x = Math.ceil(xmin); x <= xmax; x++) g.append(s('line', { x1: X(x), y1: Y(ymin), x2: X(x), y2: Y(ymax), class: x === 0 ? 'eixo' : '' }));
  for (let y = Math.ceil(ymin); y <= ymax; y++) g.append(s('line', { x1: X(xmin), y1: Y(y), x2: X(xmax), y2: Y(y), class: y === 0 ? 'eixo' : '' }));
  const r = s('g', { class: 'g-rotulos', 'aria-hidden': 'true' });
  for (let x = Math.ceil(xmin); x <= xmax; x++) if (x && x % rotulosCada === 0 && ymin <= 0 && ymax >= 0) r.append(s('text', { x: X(x), y: Y(0) + 14, 'text-anchor': 'middle' }, f(x)));
  for (let y = Math.ceil(ymin); y <= ymax; y++) if (y && y % rotulosCada === 0 && xmin <= 0 && xmax >= 0) r.append(s('text', { x: X(0) - 6, y: Y(y) + 4, 'text-anchor': 'end' }, f(y)));
  svg.append(g, r);
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  return { svg, X, Y, W, H, deTela: p => [limitar(xmin + (p.x - pad) / u, xmin, xmax), limitar(ymax - (p.y - pad) / uy, ymin, ymax)] };
}

// Alça arrastável que também anda pelas setas do teclado (papel de controle deslizante, valor = coordenada x)
function alca({ svg, classe, rotulo, passo, lim, obter, definir, aoSoltar }) {
  const g = s('g', { class: `alca ${classe}`, tabindex: '0', role: 'slider', 'aria-valuemin': -lim, 'aria-valuemax': lim },
    s('circle', { r: 20, class: 'alca-area' }), s('circle', { r: 8, class: 'alca-ponto' }));
  const atualizarAria = () => {
    const v = obter();
    g.setAttribute('aria-valuenow', v[0]);
    g.setAttribute('aria-valuetext', `${rotulo()} ${par(v)}`);
    g.setAttribute('aria-label', L(`Ponta de ${rotulo()}. Setas movem.`, `Tip of ${rotulo()}. Arrow keys move it.`));
  };
  g.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d || svg.closest('[inert]')) return;
    e.preventDefault();
    const v = obter();
    definir([Math.max(-lim, Math.min(lim, v[0] + d[0] * passo)), Math.max(-lim, Math.min(lim, v[1] + d[1] * passo))]);
    atualizarAria();
    aoSoltar?.();
  });
  return { g, atualizarAria };
}

function campoNumero(rotulo, valor, aoMudar, { passo = 1, lim = 6 } = {}) {
  const inp = h('input', { type: 'number', step: String(passo), min: String(-lim), max: String(lim), value: String(valor), inputmode: 'decimal', 'aria-label': rotulo });
  inp.addEventListener('change', () => {
    const v = M.lerNumero(inp.value);
    if (v == null) return;
    aoMudar(Math.max(-lim, Math.min(lim, Math.round(v / passo) * passo)));
  });
  return inp;
}

// ====================================================================================
// Vetores
// ====================================================================================
export function vetor(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  if (somenteLeitura) return figuraVetores(et);
  const lim = et.limite || 6;
  const fixos = (et.fixos || []).map(x => ({ ...x }));
  const livres = (et.livres || []).map(x => ({ ...x, v: [...x.inicio] }));
  const encadeado = et.condicao === 'soma_alvo';
  const gr = grade({ xmin: -lim, xmax: lim, ymin: -lim, ymax: lim, u: 30, rotulosCada: 2 });
  const { svg, X, Y } = gr;
  const camada = s('g'), alcas = s('g');
  svg.append(camada, alcas);
  const leituras = h('dl', { class: 'leituras' });
  const campos = [];

  const caudas = () => {
    let acc = [0, 0];
    const fx = fixos.map(v => { const de = encadeado ? acc : v.de || [0, 0]; if (encadeado) acc = M.soma(acc, v.v); return de; });
    const lv = livres.map(v => { const de = encadeado ? acc : [0, 0]; if (encadeado) acc = M.soma(acc, v.v); return de; });
    return { fx, lv, fim: acc };
  };
  const ctrl = livres.map((lv, k) => alca({
    svg, classe: `cor-${k}`, rotulo: () => lv.nome, passo: 1, lim,
    obter: () => lv.v,
    definir: v => { lv.v = v; desenhar(); },
    aoSoltar: () => { anunciarLeitura(); aoMudar(); },
  }));
  ctrl.forEach((c, k) => {
    alcas.append(c.g);
    arrastavel(svg, c.g, {
      aoMover: p => {
        const de = caudas().lv[k];
        const [x, y] = gr.deTela(p);
        const v = [Math.round(x - de[0]), Math.round(y - de[1])].map(n => Math.max(-lim, Math.min(lim, n)));
        if (!M.iguaisV(v, livres[k].v)) { livres[k].v = v; desenhar(); }
      },
      aoSoltar: () => { anunciarLeitura(); aoMudar(); },
    });
  });

  function textoLeituras() {
    const u = livres[0]?.v, ref = fixos[0]?.v, out = [];
    const mostrar = et.mostrar || [];
    if (mostrar.includes('norma')) livres.forEach(lv => { const n2 = M.norma2(lv.v); const ex = M.raizExata(n2); out.push([`‖${lv.nome}‖`, ex && ex !== f(Math.sqrt(n2)) ? `${ex} ≈ ${f(Math.sqrt(n2))}` : f(Math.sqrt(n2))]); });
    if (mostrar.includes('soma')) out.push([[...fixos, ...livres].map(v => v.nome).join(' + '), par(M.soma(...fixos.map(v => v.v), ...livres.map(v => v.v)))]);
    if (mostrar.includes('escalar') && ref) out.push([`${fixos[0].nome} · ${livres[0].nome}`, f(M.escalar(ref, u))]);
    if (mostrar.includes('cosseno') && ref) { const c = M.cosseno(u, ref); out.push([`cos(${livres[0].nome}, ${fixos[0].nome})`, c == null ? L('indefinido (vetor nulo)', 'undefined (zero vector)') : f(c)]); }
    const raizTxt = d2 => { const ex = M.raizExata(d2); return ex && ex !== f(Math.sqrt(d2)) ? `${ex} ≈ ${f(Math.sqrt(d2))}` : f(Math.sqrt(d2)); };
    const nomeP = livres[0]?.nome;
    if (mostrar.includes('taxi')) fixos.forEach(fx => { const q = M.pontaDe(fx); out.push([L(`táxi(${nomeP}, ${fx.nome})`, `taxi(${nomeP}, ${fx.nome})`), f(M.distL1(u, q))], [`d(${nomeP}, ${fx.nome})`, raizTxt(M.norma2(M.sub(u, q)))]); });
    if (mostrar.includes('pontas')) fixos.forEach(fx => { const q = M.pontaDe(fx); out.push([`d(${nomeP}, ${fx.nome})`, raizTxt(M.norma2(M.sub(u, q)))]); });
    if (mostrar.includes('base') && fixos.length >= 2) {
      const [b1, b2] = fixos.map(x => x.v), d = M.vetorial(b1, b2);
      if (d) out.push([L(`${nomeP} na base (${fixos[0].nome}, ${fixos[1].nome})`, `${nomeP} in basis (${fixos[0].nome}, ${fixos[1].nome})`), par([M.vetorial(u, b2) / d, M.vetorial(b1, u) / d])]);
    }
    if (mostrar.includes('lado') && fixos[0]) { const a = fixos[0].de || [0, 0], c = M.vetorial(fixos[0].v, M.sub(u, a)); out.push([L(`lado de ${fixos[0].nome}`, `side of ${fixos[0].nome}`), c > 0 ? L('esquerda', 'left') : c < 0 ? L('direita', 'right') : L('em cima da reta', 'on the line')], [L(`distância à reta ${fixos[0].nome}`, `distance to line ${fixos[0].nome}`), f(M.distanciaReta(u, a, M.pontaDe(fixos[0])))]); }
    if (mostrar.includes('distancia') && ref) { const d2 = M.norma2(M.sub(u, ref)); const ex = M.raizExata(d2); out.push([`d(${livres[0].nome}, ${fixos[0].nome})`, ex && ex !== f(Math.sqrt(d2)) ? `${ex} ≈ ${f(Math.sqrt(d2))}` : f(Math.sqrt(d2))]); }
    return out;
  }
  const anunciarLeitura = () => anunciar([...livres.map(lv => `${lv.nome} = ${par(lv.v)}`), ...textoLeituras().map(([a, b]) => `${a} = ${b}`)].join('. '));

  function desenhar() {
    const { fx, lv, fim } = caudas();
    limpar(camada);
    {
      const a = et.alvo;
      if (a) camada.append(s('g', { class: 'alvo' }, s('circle', { cx: X(a[0]), cy: Y(a[1]), r: 13 }), s('circle', { cx: X(a[0]), cy: Y(a[1]), r: 4 })),
        s('text', { x: X(a[0]) + 16, y: Y(a[1]) - 10, class: 'v-nome alvo-txt' }, encadeado ? L('gruta', 'cave') : L('alvo', 'target')));
    }
    if (encadeado && livres.length) camada.append(seta(X(0), Y(0), X(fim[0]), Y(fim[1]), 'resultante', 2.5));
    fixos.forEach((v, k) => {
      const de = fx[k], ate = M.soma(de, v.v);
      if (v.segmento) {
        camada.append(s('line', { x1: X(de[0]), y1: Y(de[1]), x2: X(ate[0]), y2: Y(ate[1]), class: 'segmento' }),
          s('circle', { cx: X(de[0]), cy: Y(de[1]), r: 4.5, class: 'seg-ponta' }), s('circle', { cx: X(ate[0]), cy: Y(ate[1]), r: 4.5, class: 'seg-ponta' }),
          s('text', { x: X(ate[0]) + 8, y: Y(ate[1]) - 8, class: 'v-nome fixo-txt' }, v.nome));
        return;
      }
      if (v.ponto) {
        camada.append(s('circle', { cx: X(ate[0]), cy: Y(ate[1]), r: 6, class: 'seg-ponta marco' }), s('text', { x: X(ate[0]) + 10, y: Y(ate[1]) - 10, class: 'v-nome fixo-txt' }, v.nome));
        return;
      }
      camada.append(seta(X(de[0]), Y(de[1]), X(ate[0]), Y(ate[1]), 'fixo'),
        s('text', { x: X((de[0] + ate[0]) / 2) + 8, y: Y((de[1] + ate[1]) / 2) - 8, class: 'v-nome fixo-txt' }, v.nome));
    });
    livres.forEach((v, k) => {
      const de = lv[k], ate = M.soma(de, v.v);
      camada.append(et.comoPonto ? s('circle', { cx: X(ate[0]), cy: Y(ate[1]), r: 7, class: `ponto-livre cor-${k}` }) : seta(X(de[0]), Y(de[1]), X(ate[0]), Y(ate[1]), `livre cor-${k}`, 3.5),
        s('text', { x: X(ate[0]) + (ate[0] > lim - 3 ? -12 : 12), y: Y(ate[1]) + (v.v[1] >= 0 ? -12 : 22), 'text-anchor': ate[0] > lim - 3 ? 'end' : 'start', class: `v-nome cor-${k}` }, `${v.nome} ${par(v.v)}`));
      ctrl[k].g.setAttribute('transform', `translate(${X(ate[0])} ${Y(ate[1])})`);
      ctrl[k].atualizarAria();
      if (campos[k] && document.activeElement !== campos[k][0]) campos[k][0].value = v.v[0];
      if (campos[k] && document.activeElement !== campos[k][1]) campos[k][1].value = v.v[1];
    });
    limpar(leituras).append(...textoLeituras().flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
    svg.setAttribute('aria-label', L(
      `Grade de −${lim} a ${lim}. ${fixos.map(v => `${v.nome} = ${par(v.v)} (fixo)`).join('. ')}${fixos.length ? '. ' : ''}${livres.map(v => `${v.nome} = ${par(v.v)}`).join('. ')}${et.alvo ? `. Alvo em ${par(et.alvo)}` : ''}.`,
      `Grid from −${lim} to ${lim}. ${fixos.map(v => `${v.nome} = ${par(v.v)} (fixed)`).join('. ')}${fixos.length ? '. ' : ''}${livres.map(v => `${v.nome} = ${par(v.v)}`).join('. ')}${et.alvo ? `. Target at ${par(et.alvo)}` : ''}.`));
  }

  const entradas = h('div', { class: 'coords' }, livres.map((lv, k) => {
    const cx = campoNumero(L(`${lv.nome}, coordenada x`, `${lv.nome}, x coordinate`), lv.v[0], x => { lv.v = [x, lv.v[1]]; desenhar(); anunciarLeitura(); aoMudar(); }, { lim });
    const cy = campoNumero(L(`${lv.nome}, coordenada y`, `${lv.nome}, y coordinate`), lv.v[1], y => { lv.v = [lv.v[0], y]; desenhar(); anunciarLeitura(); aoMudar(); }, { lim });
    campos[k] = [cx, cy];
    return h('div', { class: `coord cor-${k}` }, h('span', { class: 'coord-nome' }, `${lv.nome} = (`), cx, h('span', {}, ','), cy, h('span', {}, ')'));
  }));
  desenhar();

  const args = () => ({ livres: livres.map(v => v.v), fixos: fixos.map(v => v.v), segs: fixos, alvo: et.alvo, valor: et.valor });
  return {
    el: h('div', { class: 'oficina vetor-lab' }, h('div', { class: 'lab-grade' }, svg), h('div', { class: 'lab-lado' }, entradas, leituras)),
    conferir() {
      const a = args();
      if (M.CONDICOES[et.condicao](a)) return { ok: true };
      const u = a.livres[0];
      const msg = {
        igual: () => {
          const ex = u[0] === et.alvo[0], ey = u[1] === et.alvo[1];
          return ex ? L('O x já está certo; confira o y.', 'x is already right; check y.') : ey ? L('O y já está certo; confira o x.', 'y is already right; check x.') : L(`${livres[0].nome} está em ${par(u)}. Nenhuma das duas coordenadas bate ainda.`, `${livres[0].nome} is at ${par(u)}. Neither coordinate matches yet.`);
        },
        soma_alvo: () => L(`A soma chegou a ${par(M.soma(...a.fixos, ...a.livres))}; ${encadeado ? 'a gruta' : 'o alvo'} está em ${par(et.alvo)}.`, `The sum reached ${par(M.soma(...a.fixos, ...a.livres))}; the ${encadeado ? 'cave' : 'target'} is at ${par(et.alvo)}.`),
        norma: () => L(`‖${livres[0].nome}‖ = ${f(M.norma(u))}; precisa ser ${f(et.valor)}.`, `‖${livres[0].nome}‖ = ${f(M.norma(u))}; it needs to be ${f(et.valor)}.`),
        mesma_direcao_longe: () => {
          const c = M.cosseno(u, a.fixos[0]);
          if (c == null) return L('O vetor nulo não tem direção.', 'The zero vector has no direction.');
          if (!M.perto(c, 1, 1e-9)) return L(`cos = ${f(c)}: ainda não aponta exatamente como ${fixos[0].nome}.`, `cos = ${f(c)}: it doesn't point exactly like ${fixos[0].nome} yet.`);
          return L(`Aponta como ${fixos[0].nome} (cos = 1), mas está a só ${f(M.distancia(u, a.fixos[0]))} de distância.`, `It points like ${fixos[0].nome} (cos = 1), but it's only ${f(M.distancia(u, a.fixos[0]))} away.`);
        },
        ortogonal: () => M.norma(u) === 0 ? L('O vetor nulo não vale: ele não tem direção.', 'The zero vector doesn\'t count: it has no direction.') : L(`${fixos[0].nome} · ${livres[0].nome} = ${f(M.escalar(a.fixos[0], u))}; para ser perpendicular, precisa dar 0.`, `${fixos[0].nome} · ${livres[0].nome} = ${f(M.escalar(a.fixos[0], u))}; to be perpendicular it must be 0.`),
        na_base: () => {
          const [b1, b2] = a.fixos, d = M.vetorial(b1, b2), c = [M.vetorial(u, b2) / d, M.vetorial(a.fixos[0], u) / d];
          return L(`Hoje ${livres[0].nome} = ${f(c[0])}·${fixos[0].nome} + ${f(c[1])}·${fixos[1].nome}. Pedido: ${f(et.alvo[0])}·${fixos[0].nome} + ${f(et.alvo[1])}·${fixos[1].nome}.`, `Right now ${livres[0].nome} = ${f(c[0])}·${fixos[0].nome} + ${f(c[1])}·${fixos[1].nome}. Asked: ${f(et.alvo[0])}·${fixos[0].nome} + ${f(et.alvo[1])}·${fixos[1].nome}.`);
        },
        taxi: () => {
          const q = M.pontaDe(et.fixos[0]), t = M.distL1(u, q);
          return M.perto(t, et.valor, 1e-9) ? L(`A distância de táxi é ${f(t)}, mas a reta também mede ${f(M.distancia(u, q))}. Saia da linha reta: ande nas duas direções.`, `The taxi distance is ${f(t)}, but the straight line also measures ${f(M.distancia(u, q))}. Leave the straight line: move in both directions.`) : L(`Distância de táxi agora: ${f(t)}. Precisa ser ${f(et.valor)}.`, `Taxi distance now: ${f(t)}. It needs to be ${f(et.valor)}.`);
        },
        ordem_muda: () => L('Ainda não: pela régua e pelo táxi, o mesmo marco continua sendo o mais perto. Procure um ponto onde as duas medidas discordem.', 'Not yet: by ruler and by taxi, the same marker is still the closest. Look for a point where both measures disagree.'),
        cruzamento: () => {
          const dentro = et.fixos.slice(0, 2).map(fx => M.noSegmento(u, fx.de, M.pontaDe(fx)));
          return dentro[0] || dentro[1] ? L(`${livres[0].nome} já está sobre ${dentro[0] ? et.fixos[0].nome : et.fixos[1].nome}, mas não sobre o outro.`, `${livres[0].nome} is already on ${dentro[0] ? et.fixos[0].nome : et.fixos[1].nome}, but not on the other one.`) : L(`${livres[0].nome} = ${par(u)} não está sobre nenhum dos dois segmentos.`, `${livres[0].nome} = ${par(u)} is on neither segment.`);
        },
        a_esquerda: () => {
          const fx = et.fixos[0], c = M.vetorial(fx.v, M.sub(u, fx.de || [0, 0]));
          return c <= 0 ? L(`Andando de ${fx.nome} na direção da seta, ${livres[0].nome} está ${c < 0 ? 'à direita' : 'em cima da reta'}.`, `Walking along ${fx.nome} in the arrow's direction, ${livres[0].nome} is ${c < 0 ? 'to the right' : 'on the line'}.`) : L(`Está à esquerda, mas a só ${f(M.distanciaReta(u, fx.de || [0, 0], M.pontaDe(fx)))} da reta. Precisa de ${f(et.valor)}.`, `It's on the left, but only ${f(M.distanciaReta(u, fx.de || [0, 0], M.pontaDe(fx)))} from the line. It needs ${f(et.valor)}.`);
        },
        equidistante: () => {
          const A = M.pontaDe(et.fixos[0]), B = M.pontaDe(et.fixos[1]);
          if (M.iguaisV(u, M.escala(0.5, M.soma(A, B)))) return L('O ponto médio vale, mas é o caso óbvio. Ache outro ponto com a mesma distância às duas antenas.', 'The midpoint works, but it is the obvious case. Find another point at the same distance from both antennas.');
          return L(`d até ${et.fixos[0].nome} = ${f(M.distancia(u, A))}; d até ${et.fixos[1].nome} = ${f(M.distancia(u, B))}.`, `d to ${et.fixos[0].nome} = ${f(M.distancia(u, A))}; d to ${et.fixos[1].nome} = ${f(M.distancia(u, B))}.`);
        },
        perto_mas_girado: () => L('Ainda não atende às duas condições ao mesmo tempo.', 'It doesn\'t meet both conditions at once yet.'),
      }[et.condicao]();
      return { ok: false, msg, detalhe: `${et.condicao}:${a.livres.map(v => v.join(',')).join('|')}` };
    },
    travar(sim) { entradas.querySelectorAll('input').forEach(i => { i.disabled = sim; }); alcas.querySelectorAll('.alca').forEach(g => g.setAttribute('tabindex', sim ? '-1' : '0')); svg.classList.toggle('travado', sim); },
  };
}

function figuraVetores(fig) {
  const vs = fig.vetores.map(v => ({ ...v, de: v.de || [0, 0] }));
  const pts = vs.flatMap(v => [v.de, M.soma(v.de, v.v)]).concat([[0, 0]]);
  const xmin = Math.min(...pts.map(p => p[0])) - 1, xmax = Math.max(...pts.map(p => p[0])) + 1;
  const ymin = Math.min(...pts.map(p => p[1])) - 1, ymax = Math.max(...pts.map(p => p[1])) + 1;
  const gr = grade({ xmin, xmax, ymin, ymax, u: 44, rotulosCada: 1 });
  const { svg, X, Y } = gr;
  vs.forEach(v => {
    const ate = M.soma(v.de, v.v);
    const mx = X((v.de[0] + ate[0]) / 2), my = Y((v.de[1] + ate[1]) / 2);
    const comp = Math.hypot(v.v[0], v.v[1]) || 1, nx = -v.v[1] / comp, ny = v.v[0] / comp;
    const lado = v.lado ?? (v.destaque ? 1 : -1);
    const tx0 = mx + lado * nx * 16, ty0 = my - lado * ny * 16;
    svg.append(seta(X(v.de[0]), Y(v.de[1]), X(ate[0]), Y(ate[1]), v.destaque ? 'livre cor-0' : 'fixo', v.destaque ? 3.5 : 3),
      s('text', { x: tx0, y: ty0 + 4, 'text-anchor': Math.abs(nx) < 0.3 ? 'middle' : (lado * nx > 0 ? 'start' : 'end'), class: `v-nome fig ${v.destaque ? 'cor-0' : 'fixo-txt'}` }, v.nome));
  });
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', vs.map(v => `${v.nome} = ${par(v.v)}${v.de[0] || v.de[1] ? L(`, começando em ${par(v.de)}`, `, starting at ${par(v.de)}`) : ''}`).join('. '));
  return { el: h('div', { class: 'lab-figura' }, svg) };
}

// ====================================================================================
// Matrizes
// ====================================================================================
// A concha de Nautilus em coordenadas da unidade: espiral logarítmica (última volta como contorno,
// voltas internas como septos) e um olho perto da abertura, para mostrar orientação e espelho.
const CONCHA = (() => {
  const b = 0.2, fim = 4 * Math.PI, a = 0.66 / Math.exp(b * fim), c = [0.69, 0.63];
  const P = th => [c[0] + a * Math.exp(b * th) * Math.cos(th), c[1] + a * Math.exp(b * th) * Math.sin(th)];
  const contorno = [], septo = [];
  for (let th = fim - 2 * Math.PI; th <= fim + 1e-9; th += 0.12) contorno.push(P(th));
  for (let th = 0.5; th <= fim - 2 * Math.PI + 1e-9; th += 0.12) septo.push(P(th));
  const listras = [0.6, 1.2, 1.8, 2.4].map(k => [P(fim - k), P(fim - k - 2 * Math.PI)]);
  return { contorno, septo, listras, olho: P(fim - 0.35).map((v, i) => v + (c[i] - v) * 0.22) };
})();

export function matriz(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  const lim = 3;
  const gr = grade({ xmin: -lim, xmax: lim, ymin: -lim, ymax: lim, u: 56, rotulosCada: 1 });
  const { svg, X, Y } = gr;
  const id = `m${++serie}`;
  svg.append(s('defs', {}, s('clipPath', { id: `${id}-cl` }, s('rect', { x: X(-lim), y: Y(lim), width: X(lim) - X(-lim), height: Y(-lim) - Y(lim) }))));
  const deformada = s('g', { class: 'm-grade', 'clip-path': `url(#${id}-cl)` });
  const silhueta = s('g', { class: 'm-silhueta' });
  const forma = s('g', { class: 'm-forma' });
  const setas = s('g');
  const alcas = s('g');
  svg.insertBefore(deformada, svg.querySelector('.g-rotulos'));
  svg.append(silhueta, forma, setas, alcas);

  const sequencia = et.modo === 'sequencia';
  const alvo = et.alvoSequencia ? M.sequencia(et.alvoSequencia.map(k => M.TRANSFORMACOES[k])) : et.alvo;
  let atual = [[1, 0], [0, 1]];
  let mostrado = atual, anim = null;
  const cartasUsadas = [];
  let ctrl = null, painel;

  const caminho = (pts, Mx, fechar) => pts.map((p, i) => { const q = M.aplicar(Mx, p); return `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`; }).join(' ') + (fechar ? ' Z' : '');
  function desenharConcha(alvoEl, Mx, classe) {
    limpar(alvoEl).append(
      s('path', { d: caminho(CONCHA.contorno, Mx, true), class: `${classe}-corpo` }),
      s('path', { d: caminho(CONCHA.septo, Mx, false), class: `${classe}-septo` }),
      ...CONCHA.listras.map(([p, q]) => s('path', { d: caminho([p, q], Mx, false), class: `${classe}-listra` })));
    if (classe === 'forma') { const o = M.aplicar(Mx, CONCHA.olho); alvoEl.append(s('circle', { cx: X(o[0]), cy: Y(o[1]), r: 4.5, class: 'forma-olho' })); }
  }
  function desenhar(Mx) {
    mostrado = Mx;
    limpar(deformada);
    for (let k = -2 * lim; k <= 2 * lim; k++) {
      const a1 = M.aplicar(Mx, [k, -3 * lim]), a2 = M.aplicar(Mx, [k, 3 * lim]), b1 = M.aplicar(Mx, [-3 * lim, k]), b2 = M.aplicar(Mx, [3 * lim, k]);
      deformada.append(s('line', { x1: X(a1[0]), y1: Y(a1[1]), x2: X(a2[0]), y2: Y(a2[1]) }), s('line', { x1: X(b1[0]), y1: Y(b1[1]), x2: X(b2[0]), y2: Y(b2[1]) }));
    }
    desenharConcha(forma, Mx, 'forma');
    const [ci, cj] = M.colunas(Mx);
    limpar(setas).append(seta(X(0), Y(0), X(ci[0]), Y(ci[1]), 'livre cor-0', 3.5), seta(X(0), Y(0), X(cj[0]), Y(cj[1]), 'livre cor-1', 3.5),
      s('text', { x: X(ci[0]) + (ci[0] >= 0 ? 10 : -10), y: Y(ci[1]) + (ci[1] >= 0 ? -10 : 18), class: 'v-nome cor-0', 'text-anchor': ci[0] >= 0 ? 'start' : 'end' }, 'î'),
      s('text', { x: X(cj[0]) + (cj[0] >= 0 ? 10 : -10), y: Y(cj[1]) + (cj[1] >= 0 ? -10 : 18), class: 'v-nome cor-1', 'text-anchor': cj[0] >= 0 ? 'start' : 'end' }, 'ĵ'));
    if (ctrl) { ctrl[0].g.setAttribute('transform', `translate(${X(ci[0])} ${Y(ci[1])})`); ctrl[1].g.setAttribute('transform', `translate(${X(cj[0])} ${Y(cj[1])})`); }
  }
  function animarAte(Mx) {
    atual = Mx;
    if (anim) cancelAnimationFrame(anim);
    if (semMovimento()) { desenhar(Mx); depois(); return; }
    const de = mostrado, t0 = performance.now(), dur = 480;
    const passo = agora => {
      const t = Math.min(1, (agora - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      desenhar(M.interpolar(de, Mx, e));
      if (t < 1) anim = requestAnimationFrame(passo); else { anim = null; depois(); }
    };
    anim = requestAnimationFrame(passo);
  }
  const descrever = () => svg.setAttribute('aria-label', L(
    `Plano de −3 a 3. A concha está transformada pela matriz com î em ${par(M.colunas(atual)[0])} e ĵ em ${par(M.colunas(atual)[1])}. Determinante ${f(M.det(atual))}.${!somenteLeitura && !et.semSilhueta ? ` A silhueta tracejada mostra o alvo.` : ''}`,
    `Plane from −3 to 3. The shell is transformed by the matrix with î at ${par(M.colunas(atual)[0])} and ĵ at ${par(M.colunas(atual)[1])}. Determinant ${f(M.det(atual))}.${!somenteLeitura && !et.semSilhueta ? ' The dashed outline shows the target.' : ''}`));

  if (somenteLeitura) {
    atual = et.matriz;
    desenharConcha(silhueta, [[1, 0], [0, 1]], 'silhueta');
    silhueta.classList.add('original');
    desenhar(atual); descrever();
    return { el: h('div', { class: 'lab-figura matriz-fig' }, svg, h('p', { class: 'mat-linha' }, 'M = ', matrizTexto(atual, f), ` · det = ${f(M.det(atual))}`)) };
  }
  if (!et.semSilhueta) desenharConcha(silhueta, alvo, 'silhueta');

  // leitura: matriz atual e determinante
  const leitura = h('div', { class: 'mat-leitura' });
  const campos = [[null, null], [null, null]];
  function depois() {
    descrever();
    if (!sequencia) campos.forEach((l, r) => l.forEach((c, k) => { if (c && document.activeElement !== c) c.value = String(atual[r][k]); }));
    limpar(leitura).append(h('p', { class: 'mat-linha' }, sequencia && cartasUsadas.length ? `${[...cartasUsadas].reverse().join('·')} = ` : 'M = ', matrizTexto(atual, f)), h('p', { class: 'small' }, `det = ${f(M.det(atual))}`));
  }
  const anunciarM = () => anunciar(L(`î em ${par(M.colunas(atual)[0])}, ĵ em ${par(M.colunas(atual)[1])}`, `î at ${par(M.colunas(atual)[0])}, ĵ at ${par(M.colunas(atual)[1])}`));

  if (!sequencia) {
    const nomes = ['î', 'ĵ'];
    ctrl = [0, 1].map(k => alca({
      svg, classe: `cor-${k}`, rotulo: () => nomes[k], passo: 0.5, lim,
      obter: () => M.colunas(atual)[k],
      definir: v => { const c = M.colunas(atual); c[k] = v; atual = M.deColunas(c[0], c[1]); desenhar(atual); depois(); },
      aoSoltar: () => { anunciarM(); aoMudar(); },
    }));
    ctrl.forEach((c, k) => {
      alcas.append(c.g);
      c.atualizarAria();
      arrastavel(svg, c.g, {
        aoMover: p => {
          const v = gr.deTela(p).map(n => Math.round(n * 2) / 2);
          const cols = M.colunas(atual);
          if (!M.iguaisV(v, cols[k])) { cols[k] = v; atual = M.deColunas(cols[0], cols[1]); desenhar(atual); depois(); }
        },
        aoSoltar: () => { c.atualizarAria(); anunciarM(); aoMudar(); },
      });
    });
    const celula = (r, k) => (campos[r][k] = campoNumero(L(`linha ${r + 1}, coluna ${k + 1}`, `row ${r + 1}, column ${k + 1}`), atual[r][k], v => {
      const n = atual.map(l => [...l]); n[r][k] = v; animarAte(n); anunciarM(); aoMudar();
    }, { passo: 0.5, lim }));
    painel = h('div', { class: 'mat-editor' },
      h('p', { class: 'small' }, L('Digite a matriz (coluna 1 = î, coluna 2 = ĵ):', 'Type the matrix (column 1 = î, column 2 = ĵ):')),
      h('div', { class: 'mat-campos', role: 'group', 'aria-label': L('Matriz M', 'Matrix M') },
        h('div', { class: 'mat-col c1' }, celula(0, 0), celula(1, 0)), h('div', { class: 'mat-col c2' }, celula(0, 1), celula(1, 1))),
      leitura);
  } else {
    const NOMES = { R: L('girar 90°', 'rotate 90°'), S: L('cisalhar', 'shear'), E: L('esticar 2× na horizontal', 'stretch 2× horizontally'), F: L('espelhar no eixo vertical', 'reflect in the vertical axis'), D: L('achatar ½ na vertical', 'squash ½ vertically') };
    const max = et.maxCartas || 3;
    const fila = h('ol', { class: 'seq-fila', 'aria-label': L('Cartas jogadas, na ordem', 'Cards played, in order') });
    const botoes = et.cartas.map(k => h('button', { type: 'button', class: 'carta', onclick: () => jogar(k) }, h('b', {}, k), h('span', {}, NOMES[k])));
    const desfazer = h('button', { type: 'button', class: 'btn alt mini', onclick: () => { cartasUsadas.pop(); refazer(); } }, '↶ ', L('Desfazer', 'Undo'));
    const recomecar = h('button', { type: 'button', class: 'btn alt mini', onclick: () => { cartasUsadas.length = 0; refazer(); } }, '↺ ', L('Recomeçar', 'Start over'));
    const pintarFila = () => {
      limpar(fila).append(...(cartasUsadas.length ? cartasUsadas.map((k, i) => h('li', {}, h('b', {}, k), ` ${NOMES[k]}`, i < cartasUsadas.length - 1 ? h('span', { class: 'seq-seta', 'aria-hidden': 'true' }, ' → ') : '')) : [h('li', { class: 'vazia' }, L('Nenhuma carta ainda.', 'No cards yet.'))]));
      botoes.forEach(b => { b.disabled = cartasUsadas.length >= max; });
      desfazer.disabled = recomecar.disabled = !cartasUsadas.length;
    };
    const refazer = () => { animarAte(M.sequencia(cartasUsadas.map(k => M.TRANSFORMACOES[k]))); pintarFila(); aoMudar(); };
    function jogar(k) {
      if (cartasUsadas.length >= max) return;
      cartasUsadas.push(k);
      refazer();
      anunciar(L(`Carta ${k}: ${NOMES[k]}. Sequência: ${cartasUsadas.join(', ')}.`, `Card ${k}: ${NOMES[k]}. Sequence: ${cartasUsadas.join(', ')}.`));
    }
    painel = h('div', { class: 'seq' },
      h('div', { class: 'cartas', role: 'group', 'aria-label': L(`Cartas (até ${max})`, `Cards (up to ${max})`) }, botoes),
      h('p', { class: 'small' }, L(`Até ${max} cartas. A primeira jogada age primeiro.`, `Up to ${max} cards. The first one played acts first.`)),
      fila, h('div', { class: 'acoes esq' }, desfazer, recomecar), leitura);
    pintarFila();
  }
  desenhar(atual); depois();

  return {
    el: h('div', { class: 'oficina matriz-lab' }, h('div', { class: 'lab-grade' }, svg), h('div', { class: 'lab-lado' }, painel)),
    conferir() {
      if (M.iguaisM(atual, alvo)) return { ok: true };
      if (sequencia) {
        if (!cartasUsadas.length) return { ok: false, msg: L('Jogue pelo menos uma carta.', 'Play at least one card.'), detalhe: 'sem_cartas' };
        const inv = M.sequencia([...cartasUsadas].reverse().map(k => M.TRANSFORMACOES[k]));
        if (cartasUsadas.length > 1 && M.iguaisM(inv, alvo)) return { ok: false, quase: true, msg: L('As cartas são essas, mas a ordem não. Troque quem vem primeiro.', 'Those are the right cards, but not the order. Swap which comes first.'), detalhe: `ordem:${cartasUsadas.join('')}` };
        return { ok: false, msg: L('A concha não chegou à silhueta. Compare: ela está girada, espelhada, entortada ou esticada?', 'The shell didn\'t reach the outline. Compare: is it rotated, reflected, slanted or stretched?'), detalhe: `seq:${cartasUsadas.join('')}` };
      }
      const [ci, cj] = M.colunas(atual), [ai, aj] = M.colunas(alvo);
      const oki = M.iguaisV(ci, ai), okj = M.iguaisV(cj, aj);
      const msg = oki ? L('î já está no lugar; falta ajustar ĵ.', 'î is already in place; ĵ still needs adjusting.')
        : okj ? L('ĵ já está no lugar; falta ajustar î.', 'ĵ is already in place; î still needs adjusting.')
          : L('Nenhuma das duas setas está no lugar ainda. Ajuste uma de cada vez.', 'Neither arrow is in place yet. Adjust one at a time.');
      return { ok: false, quase: oki || okj, msg, detalhe: `mat:${atual.flat().join(',')}` };
    },
    travar(sim) {
      painel.querySelectorAll('input,button').forEach(b => { b.disabled = sim; });
      alcas.querySelectorAll('.alca').forEach(g => g.setAttribute('tabindex', sim ? '-1' : '0'));
      svg.classList.toggle('travado', sim);
    },
  };
}

// Figura somente leitura para lições e etapas numéricas
export function figuraBase(fig) {
  if (!fig) return null;
  if (fig.tipo === 'venn') return venn(fig, { somenteLeitura: true }).el;
  if (fig.tipo === 'vetores') return vetor(fig, { somenteLeitura: true }).el;
  if (fig.tipo === 'matriz') return matriz(fig, { somenteLeitura: true }).el;
  return null;
}

export const LABS_BASE = { venn, vetor, matriz };
export { grade, alca, campoNumero, arrastavel, seta };
