// Nautilus.math: os laboratórios dos mundos 02 e 06 a 10. Cada um devolve { el, conferir(), travar(sim) },
// como os de interativos.js, e também se usa sem mouse (botões, setas do teclado e campos numéricos).
//  - tabela:   preencher a coluna de uma fórmula numa tabela-verdade (Lógica);
//  - grafo:    montar uma rota clicando nos vértices e comparar custos (Grafos);
//  - curva:    deslizar um ponto sobre o gráfico e ler valor, inclinação e taxa média (Mudança);
//  - regiao:   mover um candidato pela região viável e ler o objetivo (Otimização);
//  - iteracao: fazer a bissecção à mão até a tolerância (Aproximação).
import { L, getLang } from './i18n.js';
import { h, s, anunciar, limpar } from './ui.js';
import * as M from './logica.js';
import { LABS_BASE, figuraBase, grade, campoNumero, arrastavel } from './interativos.js';

const f = (v, casas = 2) => M.fmt(v, getLang(), casas);
const par = v => `(${f(v[0])}, ${f(v[1])})`;
const VF = b => (b ? L('V', 'T') : 'F');
const VFlongo = b => (b ? L('verdadeiro', 'true') : L('falso', 'false'));

// ====================================================================================
// Tabela-verdade
// ====================================================================================
export function tabela(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  const vars = M.VARIAVEIS.filter(v => [et.expr, ...(et.auxiliares || [])].some(e => String(e).includes(v)));
  const linhas = M.linhasVerdade(vars);
  const certo = linhas.map(l => M.avaliarLogica(et.expr, l));
  const marcados = linhas.map((_, k) => (somenteLeitura ? certo[k] : et.inicio?.[k] ?? null));
  const botoes = [];
  const aux = et.auxiliares || [];
  const nomeLinha = (l, k) => L(`Linha ${k + 1}: ${vars.map(v => `${v} ${VFlongo(l[v])}`).join(', ')}`, `Row ${k + 1}: ${vars.map(v => `${v} ${VFlongo(l[v])}`).join(', ')}`);
  const rotuloBotao = k => `${nomeLinha(linhas[k], k)}. ${et.expr}: ${marcados[k] == null ? L('vazio', 'empty') : VFlongo(marcados[k])}`;
  const pintar = k => {
    const b = botoes[k];
    b.textContent = marcados[k] == null ? '?' : VF(marcados[k]);
    b.className = `celula-vf ${marcados[k] == null ? 'vazia' : marcados[k] ? 'v' : 'f'}`;
    b.setAttribute('aria-label', rotuloBotao(k));
  };
  const corpo = h('tbody', {}, linhas.map((l, k) => h('tr', {},
    vars.map(v => h('td', { class: `vf ${l[v] ? 'v' : 'f'}` }, VF(l[v]))),
    aux.map(e => h('td', { class: `vf aux ${M.avaliarLogica(e, l) ? 'v' : 'f'}` }, VF(M.avaliarLogica(e, l)))),
    h('td', { class: 'alvo-col' }, somenteLeitura
      ? h('span', { class: `vf forte ${certo[k] ? 'v' : 'f'}` }, VF(certo[k]))
      : (botoes[k] = h('button', { type: 'button', onclick: () => {
        marcados[k] = marcados[k] == null ? true : !marcados[k];
        pintar(k); anunciar(rotuloBotao(k)); aoMudar();
      } }))))));
  const tab = h('table', { class: 'tabela-verdade' },
    h('caption', {}, L(`Tabela-verdade de ${et.expr}`, `Truth table of ${et.expr}`)),
    h('thead', {}, h('tr', {}, vars.map(v => h('th', { scope: 'col' }, v)), aux.map(e => h('th', { scope: 'col', class: 'aux' }, e)), h('th', { scope: 'col', class: 'alvo-col' }, et.expr))),
    corpo);
  if (!somenteLeitura) botoes.forEach((_, k) => pintar(k));
  const legenda = h('p', { class: 'small tv-legenda' }, somenteLeitura ? L('V = verdadeiro, F = falso. Cada linha é uma combinação possível.', 'T = true, F = false. Each row is one possible combination.') : L(`V = verdadeiro, F = falso. Toque em cada célula da coluna ${et.expr} para alternar.`, `T = true, F = false. Tap each cell in the ${et.expr} column to switch.`));
  const el = h('div', { class: somenteLeitura ? 'lab-figura tv-fig' : 'oficina tv-lab' }, h('div', { class: 'tv-rolagem' }, tab), legenda);
  if (somenteLeitura) return { el };
  return {
    el,
    conferir() {
      const vazias = marcados.filter(m => m == null).length;
      if (vazias) return { ok: false, msg: L(`Faltam ${vazias} ${vazias === 1 ? 'linha' : 'linhas'} para marcar.`, `${vazias} ${vazias === 1 ? 'row' : 'rows'} still unmarked.`), detalhe: 'tabela:vazia' };
      const erradas = marcados.map((m, k) => (m !== certo[k] ? k : -1)).filter(k => k >= 0);
      if (!erradas.length) return { ok: true };
      const k = erradas[0];
      return {
        ok: false, quase: erradas.length === 1,
        msg: L(`${erradas.length === 1 ? 'Só uma linha' : `${erradas.length} linhas`} não ${erradas.length === 1 ? 'bate' : 'batem'}. Releia a linha ${k + 1} (${vars.map(v => `${v} = ${VF(linhas[k][v])}`).join(', ')}).`, `${erradas.length === 1 ? 'Only one row' : `${erradas.length} rows`} ${erradas.length === 1 ? "doesn't" : "don't"} match. Reread row ${k + 1} (${vars.map(v => `${v} = ${VF(linhas[k][v])}`).join(', ')}).`),
        detalhe: `tabela:${marcados.map(m => (m ? 'V' : 'F')).join('')}`,
      };
    },
    travar(sim) { botoes.forEach(b => { b.disabled = sim; }); },
  };
}

// ====================================================================================
// Grafos
// ====================================================================================
export function grafo(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  const G = et.grafo;
  const no = id => G.nos.find(n => n.id === id);
  const W = et.largura || 480, H = et.altura || 300;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lab-svg grafo-svg', role: somenteLeitura ? 'img' : 'group' });
  const camArestas = s('g'), camNos = s('g');
  svg.append(camArestas, camNos);
  const caminho = somenteLeitura ? [...(et.destacar || [])] : [et.origem];
  const proibido = et.evitar || [];
  const usada = (a, b) => caminho.some((x, k) => k && ((caminho[k - 1] === a && x === b) || (caminho[k - 1] === b && x === a)));
  const nosEls = {};
  const lista = h('div', { class: 'grafo-vizinhos', role: 'group', 'aria-label': L('Para onde ir agora', 'Where to go next') });
  const leituras = h('dl', { class: 'leituras' });

  function desenhar() {
    limpar(camArestas);
    G.arestas.forEach(([a, b, w]) => {
      const A = no(a), B = no(b), on = usada(a, b);
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      camArestas.append(s('line', { x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: `aresta ${on ? 'usada' : ''}` }),
        s('g', { class: `peso ${on ? 'usada' : ''}` }, s('circle', { cx: mx, cy: my, r: 13 }), s('text', { x: mx, y: my + 4.5, 'text-anchor': 'middle' }, String(w))));
    });
    const atual = caminho[caminho.length - 1];
    const alcance = somenteLeitura ? [] : M.vizinhos(G, atual).map(([v]) => v);
    G.nos.forEach(n => {
      const g = nosEls[n.id] || (nosEls[n.id] = (() => {
        const el = s('g', { class: 'no-g' }, s('circle', { cx: n.x, cy: n.y, r: 19, class: 'no-c' }), s('text', { x: n.x, y: n.y + 5.5, 'text-anchor': 'middle', class: 'no-t' }, n.id));
        if (n.rotulo) el.append(s('text', { x: n.x, y: n.y + (n.y > H - 50 ? -28 : 36), 'text-anchor': 'middle', class: 'no-rotulo' }, L(n.rotulo.pt, n.rotulo.en)));
        if (!somenteLeitura) {
          el.setAttribute('tabindex', '-1');
          el.addEventListener('click', () => irPara(n.id));
          el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); irPara(n.id); } });
        }
        camNos.append(el);
        return el;
      })());
      g.setAttribute('class', `no-g ${n.id === et.origem ? 'origem' : ''} ${n.id === et.destino ? 'destino' : ''} ${caminho.includes(n.id) ? 'no-caminho' : ''} ${n.id === atual && !somenteLeitura ? 'atual' : ''} ${alcance.includes(n.id) ? 'alcancavel' : ''} ${proibido.includes(n.id) ? 'proibido' : ''}`);
      if (!somenteLeitura) {
        g.setAttribute('role', 'button');
        g.setAttribute('tabindex', alcance.includes(n.id) ? '0' : '-1');
        g.setAttribute('aria-disabled', alcance.includes(n.id) ? 'false' : 'true');
        g.setAttribute('aria-label', L(`Vértice ${n.id}${alcance.includes(n.id) ? `, aresta de peso ${M.pesoAresta(G, atual, n.id)}` : ''}`, `Vertex ${n.id}${alcance.includes(n.id) ? `, edge weight ${M.pesoAresta(G, atual, n.id)}` : ''}`));
      }
    });
    if (somenteLeitura) return;
    limpar(lista).append(...alcance.map(v => h('button', { type: 'button', class: 'btn alt mini ir', onclick: () => irPara(v) }, `→ ${v} `, h('span', { class: 'small' }, L(`(peso ${M.pesoAresta(G, atual, v)})`, `(weight ${M.pesoAresta(G, atual, v)})`)))));
    const custo = M.custoCaminho(G, caminho);
    limpar(leituras).append(h('dt', {}, L('rota', 'route')), h('dd', {}, caminho.join(' → ')),
      h('dt', {}, L('arestas', 'edges')), h('dd', {}, String(caminho.length - 1)),
      h('dt', {}, L('custo', 'cost')), h('dd', {}, caminho.length > 1 ? caminho.slice(1).map((x, k) => M.pesoAresta(G, caminho[k], x)).join(' + ') + ` = ${custo}` : '0'));
    desfazer.disabled = recomecar.disabled = caminho.length < 2;
    svg.setAttribute('aria-label', L(`Grafo com ${G.nos.length} vértices. Saída em ${et.origem}, chegada em ${et.destino}. Rota atual: ${caminho.join(', ')}, custo ${custo}.`, `Graph with ${G.nos.length} vertices. Start at ${et.origem}, finish at ${et.destino}. Current route: ${caminho.join(', ')}, cost ${custo}.`));
  }
  function irPara(v) {
    if (svg.closest('[inert]') || svg.classList.contains('travado')) return;
    const atual = caminho[caminho.length - 1];
    if (M.pesoAresta(G, atual, v) == null) return;
    if (caminho.length > 1 && caminho[caminho.length - 2] === v) caminho.pop(); else caminho.push(v);
    desenhar();
    anunciar(L(`Rota: ${caminho.join(', ')}. Custo ${M.custoCaminho(G, caminho)}.`, `Route: ${caminho.join(', ')}. Cost ${M.custoCaminho(G, caminho)}.`));
    aoMudar();
    lista.querySelector('button')?.focus();
  }
  const desfazer = h('button', { type: 'button', class: 'btn alt mini', onclick: () => { if (caminho.length > 1) caminho.pop(); desenhar(); aoMudar(); } }, '↶ ', L('Desfazer', 'Undo'));
  const recomecar = h('button', { type: 'button', class: 'btn alt mini', onclick: () => { caminho.length = 1; desenhar(); aoMudar(); } }, '↺ ', L('Recomeçar', 'Start over'));
  desenhar();
  if (somenteLeitura) {
    svg.setAttribute('aria-label', L(`Grafo: ${G.arestas.map(([a, b, w]) => `${a}–${b} peso ${w}`).join('; ')}.${caminho.length ? ` Destaque: ${caminho.join(' → ')}.` : ''}`, `Graph: ${G.arestas.map(([a, b, w]) => `${a}–${b} weight ${w}`).join('; ')}.${caminho.length ? ` Highlighted: ${caminho.join(' → ')}.` : ''}`));
    return { el: h('div', { class: 'lab-figura grafo-fig' }, svg) };
  }
  const minimo = () => {
    if (!proibido.length) return M.menorCaminho(G, et.origem, et.destino);
    const sub = { nos: G.nos.filter(n => !proibido.includes(n.id)), arestas: G.arestas.filter(([a, b]) => !proibido.includes(a) && !proibido.includes(b)) };
    return M.menorCaminho(sub, et.origem, et.destino);
  };
  return {
    el: h('div', { class: 'oficina grafo-lab' }, h('div', { class: 'lab-grade' }, svg),
      h('div', { class: 'lab-lado' }, h('p', { class: 'small' }, L(`Saia de ${et.origem} e chegue a ${et.destino}. Toque nos vértices vizinhos ou use os botões.`, `Leave ${et.origem} and reach ${et.destino}. Tap neighbouring vertices or use the buttons.`)), lista, h('div', { class: 'acoes esq' }, desfazer, recomecar), leituras)),
    conferir() {
      const fim = caminho[caminho.length - 1];
      if (fim !== et.destino) return { ok: false, msg: L(`A rota ainda termina em ${fim}. Continue até ${et.destino}.`, `The route still ends at ${fim}. Keep going to ${et.destino}.`), detalhe: 'grafo:incompleta' };
      const pis = caminho.filter(x => proibido.includes(x));
      if (pis.length) return { ok: false, msg: L(`A rota passa por ${pis.join(', ')}, que está fechado.`, `The route goes through ${pis.join(', ')}, which is closed.`), detalhe: 'grafo:proibido' };
      if (new Set(caminho).size !== caminho.length) return { ok: false, msg: L('A rota passa duas vezes pelo mesmo vértice. Uma volta só aumenta o custo.', 'The route visits the same vertex twice. A loop only adds cost.'), detalhe: 'grafo:volta' };
      const custo = M.custoCaminho(G, caminho), best = minimo();
      if (custo === best.custo) return { ok: true };
      const menosArestas = caminho.length <= best.caminho.length;
      return {
        ok: false, quase: custo - best.custo <= 2,
        msg: menosArestas
          ? L(`Custo ${custo}, com só ${caminho.length - 1} arestas. Poucas etapas não garantem custo baixo: existe uma rota mais barata.`, `Cost ${custo}, with only ${caminho.length - 1} edges. Few steps don't guarantee low cost: there's a cheaper route.`)
          : L(`Custo ${custo}. Existe uma rota mais barata. Compare as arestas pesadas.`, `Cost ${custo}. There's a cheaper route. Compare the heavy edges.`),
        detalhe: `grafo:${caminho.join('')}:${custo}`,
      };
    },
    travar(sim) { svg.classList.toggle('travado', sim); lista.querySelectorAll('button').forEach(b => { b.disabled = sim; }); desfazer.disabled = recomecar.disabled = sim || caminho.length < 2; Object.values(nosEls).forEach(g => g.setAttribute('tabindex', '-1')); },
    caminho: () => [...caminho],
  };
}

// ====================================================================================
// Curva: valor, inclinação e taxa média
// ====================================================================================
function eixos(et) {
  const [xmin, xmax] = et.x || [-4, 4], [ymin, ymax] = et.y || [-4, 4];
  // escalas próprias em x e em y (como num gráfico), para a figura caber num retângulo de ~440 × 300
  const u = Math.min(70, Math.floor(440 / (xmax - xmin))), uy = Math.min(70, Math.floor(300 / (ymax - ymin)));
  return grade({ xmin, xmax, ymin, ymax, u, uy, rotulosCada: et.rotulosCada || 1 });
}
// a·x + b·y sem "1x" nem "+ −"
const textoLinear = (a, b) => `${a === 1 ? '' : a === -1 ? '−' : f(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : f(Math.abs(b))}y`;
const restricaoTexto = ([a, b, c]) => (a <= 0 && b <= 0 && c < 0 ? `${textoLinear(-a, -b).replace(/^0x \+ /, '').replace(/ \+ 0y$/, '')} ≥ ${f(-c)}` : `${textoLinear(a, b).replace(/^0x \+ /, '').replace(/ \+ 0y$/, '')} ≤ ${f(c)}`);
const textoPoli = coef => {
  const termos = [];
  for (let k = coef.length - 1; k >= 0; k--) {
    const a = coef[k];
    if (!a) continue;
    const abs = Math.abs(a), num = k === 0 || abs !== 1 ? f(abs) : '';
    termos.push({ sinal: a < 0 ? '−' : '+', t: `${num}${k ? 'x' : ''}${k > 1 ? (k === 2 ? '²' : k === 3 ? '³' : `^${k}`) : ''}` });
  }
  if (!termos.length) return '0';
  return termos.map((x, i) => (i === 0 ? (x.sinal === '−' ? '−' : '') + x.t : ` ${x.sinal} ${x.t}`)).join('');
};
export { textoPoli };

function tracarCurva(gr, coef, [xmin, xmax], classe = 'curva') {
  const pts = [];
  for (let k = 0; k <= 160; k++) { const x = xmin + (xmax - xmin) * k / 160; pts.push([x, M.poli(coef, x)]); }
  return s('path', { class: classe, d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${gr.X(x).toFixed(1)} ${gr.Y(y).toFixed(1)}`).join(' ') });
}
function recorte(gr, svg) {
  const id = `c${Math.random().toString(36).slice(2, 8)}`;
  svg.append(s('defs', {}, s('clipPath', { id }, s('rect', { x: 0, y: 0, width: gr.W, height: gr.H, rx: 16 }))));
  return `url(#${id})`;
}

export function curva(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  const gr = eixos(et), { svg, X, Y } = gr;
  const [xmin, xmax] = et.x || [-4, 4];
  const passo = et.passo || 0.5;
  const clip = recorte(gr, svg);
  const camada = s('g', { 'clip-path': clip }), alca = s('g', { class: 'alca cor-0', tabindex: somenteLeitura ? null : '0', role: somenteLeitura ? null : 'slider' }, s('circle', { r: 26, class: 'alca-area' }), s('circle', { r: 8, class: 'alca-ponto' }));
  svg.append(s('g', { 'clip-path': clip }, tracarCurva(gr, et.coef, [xmin, xmax])), camada);
  if (!somenteLeitura) svg.append(alca);
  let x = somenteLeitura ? et.ponto ?? null : et.inicio ?? 0;
  const esconder = et.esconder || [];
  const leituras = h('dl', { class: 'leituras' });
  const campo = somenteLeitura ? null : campoNumero(L('Posição x do ponto', 'Point x position'), x, v => { x = v; desenhar(); anunciarLeitura(); aoMudar(); }, { passo, lim: Math.max(Math.abs(xmin), Math.abs(xmax)) });
  if (campo) { campo.min = String(xmin); campo.max = String(xmax); }
  const nomeF = et.nome || 'f';
  const linhas = () => {
    const out = [[`${nomeF}(x)`, textoPoli(et.coef)]];
    if (x == null) return out;
    out.push(['x', f(x)]);
    if (!esconder.includes('valor')) out.push([`${nomeF}(${f(x)})`, f(M.poli(et.coef, x))]);
    if (!esconder.includes('inclinacao')) out.push([L('inclinação', 'slope'), f(M.derivada(et.coef, x))]);
    if (et.de != null && x !== et.de) out.push([L(`taxa média de ${f(et.de)} a ${f(x)}`, `average rate from ${f(et.de)} to ${f(x)}`), f(M.taxaMedia(et.coef, et.de, x))]);
    return out;
  };
  const anunciarLeitura = () => anunciar(linhas().slice(1).map(([a, b]) => `${a} = ${b}`).join('. '));
  function desenhar() {
    limpar(camada);
    if (et.de != null) {
      const yd = M.poli(et.coef, et.de);
      camada.append(s('circle', { cx: X(et.de), cy: Y(yd), r: 5.5, class: 'marco-fixo' }));
      if (x != null && x !== et.de) {
        const m = M.taxaMedia(et.coef, et.de, x);
        camada.append(s('line', { x1: X(xmin), y1: Y(yd + m * (xmin - et.de)), x2: X(xmax), y2: Y(yd + m * (xmax - et.de)), class: 'secante' }));
      }
    }
    if (x == null) return;
    const y = M.poli(et.coef, x), d = M.derivada(et.coef, x);
    if (!esconder.includes('tangente')) camada.append(s('line', { x1: X(x - 1.6), y1: Y(y - 1.6 * d), x2: X(x + 1.6), y2: Y(y + 1.6 * d), class: 'tangente' }));
    camada.append(s('line', { x1: X(x), y1: Y(0), x2: X(x), y2: Y(y), class: 'guia' }), s('circle', { cx: X(x), cy: Y(y), r: somenteLeitura ? 6 : 4, class: 'ponto-curva' }));
    alca.setAttribute('transform', `translate(${X(x)} ${Y(y)})`);
    if (!somenteLeitura) {
      alca.setAttribute('aria-valuemin', xmin); alca.setAttribute('aria-valuemax', xmax); alca.setAttribute('aria-valuenow', x);
      alca.setAttribute('aria-valuetext', linhas().slice(1).map(([a, b]) => `${a} = ${b}`).join(', '));
      alca.setAttribute('aria-label', L('Ponto sobre a curva. Setas esquerda e direita movem.', 'Point on the curve. Left and right arrows move it.'));
      if (document.activeElement !== campo) campo.value = String(x);
    }
    limpar(leituras).append(...linhas().flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
    svg.setAttribute('aria-label', L(`Gráfico de ${nomeF}(x) = ${textoPoli(et.coef)} entre x = ${f(xmin)} e x = ${f(xmax)}. Ponto em x = ${f(x)}.`, `Graph of ${nomeF}(x) = ${textoPoli(et.coef)} between x = ${f(xmin)} and x = ${f(xmax)}. Point at x = ${f(x)}.`));
  }
  const mover = v => { const n = Math.max(xmin, Math.min(xmax, Math.round(v / passo) * passo)); if (n !== x) { x = n; desenhar(); } };
  if (!somenteLeitura) {
    alca.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!d || svg.closest('[inert]')) return;
      e.preventDefault(); mover(x + d * passo); anunciarLeitura(); aoMudar();
    });
    arrastavel(svg, alca, { aoMover: p => mover(gr.deTela(p)[0]), aoSoltar: () => { anunciarLeitura(); aoMudar(); } });
    // tocar em qualquer lugar do gráfico também leva o ponto até lá
    svg.addEventListener('click', e => { if (e.target.closest('.alca') || svg.classList.contains('travado') || svg.closest('[inert]')) return; const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; mover(gr.deTela(p.matrixTransform(svg.getScreenCTM().inverse()))[0]); anunciarLeitura(); aoMudar(); });
  }
  desenhar();
  if (x == null) { limpar(leituras).append(...linhas().flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])); svg.setAttribute('aria-label', L(`Gráfico de ${nomeF}(x) = ${textoPoli(et.coef)}.`, `Graph of ${nomeF}(x) = ${textoPoli(et.coef)}.`)); }
  if (somenteLeitura) { svg.setAttribute('role', 'img'); return { el: h('div', { class: 'lab-figura curva-fig' }, svg, leituras) }; }
  return {
    el: h('div', { class: 'oficina curva-lab' }, h('div', { class: 'lab-grade' }, svg),
      h('div', { class: 'lab-lado' }, h('div', { class: 'coord cor-0' }, h('span', { class: 'coord-nome' }, 'x = '), campo), leituras)),
    conferir() {
      const a = { coef: et.coef, x, valor: et.valor, de: et.de };
      if (M.CONDICOES_CURVA[et.condicao](a)) return { ok: true };
      const d = M.derivada(et.coef, x), y = M.poli(et.coef, x);
      const msg = {
        inclinacao: () => L(`Em x = ${f(x)} a inclinação é ${f(d)}. Procure onde ela vale ${f(et.valor)}: ${d < et.valor ? 'a curva precisa subir mais rápido' : 'a curva precisa subir mais devagar'}.`, `At x = ${f(x)} the slope is ${f(d)}. Look for where it is ${f(et.valor)}: ${d < et.valor ? 'the curve must climb faster' : 'the curve must climb more slowly'}.`),
        plano: () => L(`Em x = ${f(x)} a inclinação é ${f(d)}: a tangente ainda ${d > 0 ? 'sobe' : 'desce'}. Procure onde ela fica deitada.`, `At x = ${f(x)} the slope is ${f(d)}: the tangent still ${d > 0 ? 'rises' : 'falls'}. Look for where it lies flat.`),
        valor: () => L(`${nomeF}(${f(x)}) = ${f(y)}. O pedido é a altura ${f(et.valor)}, não a inclinação.`, `${nomeF}(${f(x)}) = ${f(y)}. The request is the height ${f(et.valor)}, not the slope.`),
        taxa_media: () => (x === et.de ? L('O ponto está em cima do marco: a taxa média precisa de dois pontos diferentes.', 'The point is on top of the marker: an average rate needs two different points.') : L(`Taxa média agora: ${f(M.taxaMedia(et.coef, et.de, x))}. Precisa ser ${f(et.valor)}.`, `Average rate now: ${f(M.taxaMedia(et.coef, et.de, x))}. It needs to be ${f(et.valor)}.`)),
      }[et.condicao]();
      return { ok: false, msg, detalhe: `curva:${et.condicao}:${x}` };
    },
    travar(sim) { campo.disabled = sim; alca.setAttribute('tabindex', sim ? '-1' : '0'); svg.classList.toggle('travado', sim); },
  };
}

// ====================================================================================
// Região viável
// ====================================================================================
export function regiao(et, { somenteLeitura = false, aoMudar = () => {} } = {}) {
  const lim = et.lim || 8;
  const gr = grade({ xmin: 0, xmax: lim, ymin: 0, ymax: lim, u: Math.floor(400 / lim), rotulosCada: lim > 8 ? 2 : 1 });
  const { svg, X, Y } = gr;
  const R = et.restricoes, obj = et.objetivo, min = !!et.min;
  const nomesR = et.nomes || R.map((r, k) => ({ pt: `R${k + 1}`, en: `C${k + 1}` }));
  const nomeR = k => L(nomesR[k].pt, nomesR[k].en);
  const pol = M.regiaoViavel(R, lim);
  const clip = recorte(gr, svg);
  const g0 = svg.querySelector('.g-linhas');
  g0.after(s('polygon', { class: 'viavel', points: pol.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ') }));
  const linhasR = s('g', { 'clip-path': clip });
  R.forEach(([a, b, c], k) => {
    // reta a·x + b·y = c dentro da caixa
    const pts = [];
    if (b) { pts.push([0, c / b], [lim, (c - a * lim) / b]); } else pts.push([c / a, 0], [c / a, lim]);
    if (a && b) pts.push([c / a, 0], [(c - b * lim) / a, lim]);
    const dentro = pts.filter(p => p[0] >= -1e-9 && p[0] <= lim + 1e-9 && p[1] >= -1e-9 && p[1] <= lim + 1e-9);
    if (dentro.length < 2) return;
    dentro.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const [p, q] = [dentro[0], dentro[dentro.length - 1]];
    const t = [p[0] + (q[0] - p[0]) * 0.72, p[1] + (q[1] - p[1]) * 0.72];
    linhasR.append(s('line', { x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]), class: `restricao r${k}` }),
      s('text', { x: X(t[0]) + 6, y: Y(t[1]) - 6, class: 'v-nome fixo-txt r-nome' }, nomeR(k)));
  });
  const camada = s('g', { 'clip-path': clip });
  svg.append(linhasR, camada);
  let P = somenteLeitura ? et.ponto || null : [...(et.inicio || [0, 0])];
  const leituras = h('dl', { class: 'leituras' });
  const nomeObj = et.nomeObjetivo ? L(et.nomeObjetivo.pt, et.nomeObjetivo.en) : L('objetivo', 'objective');
  const exprObj = textoLinear(obj[0], obj[1]);
  const linhas = () => {
    const out = [[nomeObj, `${exprObj} (${min ? L('menor é melhor', 'lower is better') : L('maior é melhor', 'higher is better')})`]];
    if (!P) return out;
    const v = M.violadas(R, P);
    out.push(['P', par(P)], [L('viável?', 'feasible?'), v.length ? L(`não: fura ${v.map(nomeR).join(', ')}`, `no: breaks ${v.map(nomeR).join(', ')}`) : L('sim', 'yes')], [L(`${nomeObj} em P`, `${nomeObj} at P`), f(M.valorObjetivo(obj, P))]);
    return out;
  };
  const anunciarLeitura = () => anunciar(linhas().slice(1).map(([a, b]) => `${a} ${b}`).join('. '));
  const alcaG = s('g', { class: 'alca cor-0', tabindex: '0', role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': lim }, s('circle', { r: 26, class: 'alca-area' }), s('circle', { r: 8, class: 'alca-ponto' }));
  const campos = somenteLeitura ? [] : [0, 1].map(j => {
    const c = campoNumero(L(`P, coordenada ${'xy'[j]}`, `P, ${'xy'[j]} coordinate`), P[j], v => { P[j] = Math.max(0, v); desenhar(); anunciarLeitura(); aoMudar(); }, { lim });
    c.min = '0';
    return c;
  });
  function desenhar() {
    limpar(camada);
    if (!P) return;
    const val = M.valorObjetivo(obj, P);
    // linha de nível do objetivo passando por P
    if (obj[1]) camada.append(s('line', { x1: X(0), y1: Y(val / obj[1]), x2: X(lim), y2: Y((val - obj[0] * lim) / obj[1]), class: 'nivel-obj' }));
    else camada.append(s('line', { x1: X(val / obj[0]), y1: Y(0), x2: X(val / obj[0]), y2: Y(lim), class: 'nivel-obj' }));
    const ok = M.viavel(R, P);
    camada.append(s('circle', { cx: X(P[0]), cy: Y(P[1]), r: 7, class: `candidato ${ok ? 'ok' : 'fora'}` }),
      s('text', { x: X(P[0]) + 12, y: Y(P[1]) - 12, class: 'v-nome cor-0' }, `P ${par(P)}`));
    if (!somenteLeitura) {
      alcaG.setAttribute('transform', `translate(${X(P[0])} ${Y(P[1])})`);
      alcaG.setAttribute('aria-valuenow', P[0]);
      alcaG.setAttribute('aria-valuetext', linhas().slice(1).map(([a, b]) => `${a} ${b}`).join(', '));
      alcaG.setAttribute('aria-label', L('Candidato P. Setas movem.', 'Candidate P. Arrow keys move it.'));
      campos.forEach((c, j) => { if (document.activeElement !== c) c.value = String(P[j]); });
    }
    limpar(leituras).append(...linhas().flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
    svg.setAttribute('aria-label', L(`Região viável sombreada, de 0 a ${lim}. Restrições: ${R.map((r, k) => `${nomeR(k)}: ${restricaoTexto(r)}`).join('; ')}. Candidato em ${par(P)}.`, `Shaded feasible region, 0 to ${lim}. Constraints: ${R.map((r, k) => `${nomeR(k)}: ${restricaoTexto(r)}`).join('; ')}. Candidate at ${par(P)}.`));
  }
  const listaR = h('ul', { class: 'restricoes-lista' }, R.map(([a, b, c], k) => h('li', {}, h('b', {}, nomeR(k)), ` ${restricaoTexto([a, b, c])}`)), h('li', {}, 'x ≥ 0, y ≥ 0'));
  if (!somenteLeitura) {
    svg.append(alcaG);
    const mover = v => { const n = v.map(t => Math.max(0, Math.min(lim, Math.round(t)))); if (!M.iguaisV(n, P)) { P = n; desenhar(); } };
    alcaG.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d || svg.closest('[inert]')) return;
      e.preventDefault(); mover([P[0] + d[0], P[1] + d[1]]); anunciarLeitura(); aoMudar();
    });
    arrastavel(svg, alcaG, { aoMover: p => mover(gr.deTela(p)), aoSoltar: () => { anunciarLeitura(); aoMudar(); } });
  }
  desenhar();
  if (somenteLeitura) { svg.setAttribute('role', 'img'); if (!P) svg.setAttribute('aria-label', L(`Região viável: ${R.map((r, k) => `${nomeR(k)}: ${restricaoTexto(r)}`).join('; ')}.`, `Feasible region: ${R.map((r, k) => `${nomeR(k)}: ${restricaoTexto(r)}`).join('; ')}.`)); return { el: h('div', { class: 'lab-figura regiao-fig' }, svg, listaR) }; }
  const melhor = () => M.otimoInteiro(R, obj, lim, min);
  return {
    el: h('div', { class: 'oficina regiao-lab' }, h('div', { class: 'lab-grade' }, svg),
      h('div', { class: 'lab-lado' }, listaR, h('div', { class: 'coord cor-0' }, h('span', { class: 'coord-nome' }, 'P = ('), campos[0], h('span', {}, ','), campos[1], h('span', {}, ')')), leituras)),
    conferir() {
      const v = M.violadas(R, P), val = M.valorObjetivo(obj, P);
      if (v.length) return { ok: false, msg: L(`P = ${par(P)} fura ${v.map(nomeR).join(' e ')}. Um candidato fora da região não serve, por melhor que seja o objetivo.`, `P = ${par(P)} breaks ${v.map(nomeR).join(' and ')}. A candidate outside the region doesn't count, however good its objective.`), detalhe: `regiao:fora:${P}` };
      if (et.condicao === 'viavel_valor') {
        const bom = min ? val <= et.valor + 1e-9 : val >= et.valor - 1e-9;
        return bom ? { ok: true } : { ok: false, quase: true, msg: L(`Viável, com ${nomeObj} = ${f(val)}. Precisa ${min ? 'no máximo' : 'pelo menos'} ${f(et.valor)}.`, `Feasible, with ${nomeObj} = ${f(val)}. It needs ${min ? 'at most' : 'at least'} ${f(et.valor)}.`), detalhe: `regiao:${P}:${val}` };
      }
      const b = melhor();
      if (M.perto(val, b.valor, 1e-9)) return { ok: true };
      return { ok: false, quase: true, msg: L(`Viável, com ${nomeObj} = ${f(val)}. Ainda dá para ${min ? 'baixar' : 'subir'}: arraste a linha tracejada ${min ? 'para baixo' : 'para cima'} até ela quase sair da região.`, `Feasible, with ${nomeObj} = ${f(val)}. You can still ${min ? 'lower' : 'raise'} it: push the dashed line ${min ? 'down' : 'up'} until it almost leaves the region.`), detalhe: `regiao:${P}:${val}` };
    },
    travar(sim) { campos.forEach(c => { c.disabled = sim; }); alcaG.setAttribute('tabindex', sim ? '-1' : '0'); svg.classList.toggle('travado', sim); },
  };
}

// ====================================================================================
// Bissecção
// ====================================================================================
export function iteracao(et, { aoMudar = () => {} } = {}) {
  const [x0, x1] = et.x || [et.intervalo[0] - 0.5, et.intervalo[1] + 0.5];
  const gr = eixos({ ...et, x: [Math.floor(x0), Math.ceil(x1)] }), { svg, X, Y } = gr;
  const clip = recorte(gr, svg);
  svg.append(s('g', { 'clip-path': clip }, tracarCurva(gr, et.coef, [Math.floor(x0), Math.ceil(x1)])));
  const camada = s('g', { 'clip-path': clip });
  svg.append(camada);
  let I = [...et.intervalo];
  const hist = [];
  const status = h('p', { class: 'lab-status', role: 'status' });
  const tabelaH = h('tbody');
  const nomeF = et.nome || 'f';
  const sinal = v => (v > 0 ? '+' : v < 0 ? '−' : '0');
  const largura = () => I[1] - I[0];
  const meio = () => (I[0] + I[1]) / 2;
  const btnE = h('button', { type: 'button', class: 'btn alt mini', onclick: () => escolher('esq') });
  const btnD = h('button', { type: 'button', class: 'btn alt mini', onclick: () => escolher('dir') });
  const desfazer = h('button', { type: 'button', class: 'btn alt mini', onclick: () => { if (hist.length) { I = hist.pop().antes; desenhar(); aoMudar(); } } }, '↶ ', L('Desfazer', 'Undo'));
  const leituras = h('dl', { class: 'leituras' });
  function desenhar() {
    const [a, b] = I, m = meio(), fa = M.poli(et.coef, a), fm = M.poli(et.coef, m), fb = M.poli(et.coef, b);
    limpar(camada).append(s('rect', { x: X(a), y: 0, width: Math.max(1, X(b) - X(a)), height: gr.H, class: 'faixa' }));
    [[a, 'a', fa], [m, 'm', fm], [b, 'b', fb]].forEach(([x, n, y]) => camada.append(
      s('line', { x1: X(x), y1: Y(0), x2: X(x), y2: Y(y), class: `guia g-${n}` }),
      s('circle', { cx: X(x), cy: Y(y), r: n === 'm' ? 6 : 5, class: `marco-${n}` }),
      s('text', { x: X(x), y: n === 'm' ? Y(0) - 10 : 30, 'text-anchor': 'middle', class: `v-nome marco-txt ${n === 'm' ? 'cor-0' : 'fixo-txt'}` }, n)));
    btnE.textContent = L(`Ficar com [a, m] = [${f(a, 4)}, ${f(m, 4)}]`, `Keep [a, m] = [${f(a, 4)}, ${f(m, 4)}]`);
    btnD.textContent = L(`Ficar com [m, b] = [${f(m, 4)}, ${f(b, 4)}]`, `Keep [m, b] = [${f(m, 4)}, ${f(b, 4)}]`);
    limpar(leituras).append(...[
      [`${nomeF}(x)`, textoPoli(et.coef)],
      [`${nomeF}(a) = ${nomeF}(${f(a, 4)})`, `${f(fa, 4)}  (${sinal(fa)})`],
      [`${nomeF}(m) = ${nomeF}(${f(m, 4)})`, `${f(fm, 4)}  (${sinal(fm)})`],
      [`${nomeF}(b) = ${nomeF}(${f(b, 4)})`, `${f(fb, 4)}  (${sinal(fb)})`],
      [L('largura', 'width'), `${f(largura(), 4)} (${L('tolerância', 'tolerance')} ${f(et.tolerancia, 4)})`],
      [L('passos', 'steps'), String(hist.length)],
    ].flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
    limpar(tabelaH).append(...hist.map((p, k) => h('tr', {}, h('td', {}, String(k + 1)), h('td', {}, `[${f(p.antes[0], 4)}, ${f(p.antes[1], 4)}]`), h('td', {}, f((p.antes[0] + p.antes[1]) / 2, 4)), h('td', {}, `[${f(p.depois[0], 4)}, ${f(p.depois[1], 4)}]`))));
    desfazer.disabled = !hist.length;
    const fim = largura() <= et.tolerancia + 1e-12;
    btnE.disabled = btnD.disabled = fim || svg.classList.contains('travado');
    svg.setAttribute('aria-label', L(`Gráfico de ${nomeF}(x) = ${textoPoli(et.coef)}. Intervalo atual [${f(a, 4)}, ${f(b, 4)}], meio ${f(m, 4)}.`, `Graph of ${nomeF}(x) = ${textoPoli(et.coef)}. Current interval [${f(a, 4)}, ${f(b, 4)}], midpoint ${f(m, 4)}.`));
  }
  function escolher(lado) {
    const novo = M.passoBisseccao(et.coef, I, lado);
    if (!novo) {
      status.textContent = L(`Nessa metade ${nomeF} não troca de sinal nas pontas: nada garante que a raiz esteja ali. Compare os sinais de ${nomeF}(a), ${nomeF}(m) e ${nomeF}(b).`, `In that half ${nomeF} doesn't change sign at the ends: nothing guarantees the root is there. Compare the signs of ${nomeF}(a), ${nomeF}(m) and ${nomeF}(b).`);
      status.className = 'lab-status aviso';
      return;
    }
    hist.push({ antes: I, depois: novo });
    I = novo;
    status.className = 'lab-status';
    status.textContent = largura() <= et.tolerancia + 1e-12
      ? L(`Largura ${f(largura(), 4)} ≤ ${f(et.tolerancia, 4)}: critério de parada atingido. Confira.`, `Width ${f(largura(), 4)} ≤ ${f(et.tolerancia, 4)}: stopping criterion reached. Check it.`)
      : L(`Novo intervalo [${f(I[0], 4)}, ${f(I[1], 4)}], largura ${f(largura(), 4)}.`, `New interval [${f(I[0], 4)}, ${f(I[1], 4)}], width ${f(largura(), 4)}.`);
    desenhar(); aoMudar();
  }
  desenhar();
  return {
    el: h('div', { class: 'oficina iteracao-lab' }, h('div', { class: 'lab-grade' }, svg),
      h('div', { class: 'lab-lado' }, h('div', { class: 'acoes esq bis-botoes' }, btnE, btnD, desfazer), status, leituras,
        h('table', { class: 'bis-hist' }, h('caption', {}, L('Passos feitos', 'Steps taken')), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '#'), h('th', { scope: 'col' }, L('antes', 'before')), h('th', { scope: 'col' }, 'm'), h('th', { scope: 'col' }, L('depois', 'after')))), tabelaH))),
    conferir() {
      if (largura() <= et.tolerancia + 1e-12) return { ok: true };
      return { ok: false, quase: largura() <= et.tolerancia * 2 + 1e-12, msg: L(`O intervalo ainda mede ${f(largura(), 4)}; a tolerância pede no máximo ${f(et.tolerancia, 4)}. Continue cortando ao meio.`, `The interval still measures ${f(largura(), 4)}; the tolerance asks for at most ${f(et.tolerancia, 4)}. Keep halving.`), detalhe: `bis:${hist.length}` };
    },
    travar(sim) { svg.classList.toggle('travado', sim); btnE.disabled = btnD.disabled = desfazer.disabled = sim; },
  };
}

export function figura(fig) {
  if (!fig) return null;
  if (fig.tipo === 'tabela') return tabela(fig, { somenteLeitura: true }).el;
  if (fig.tipo === 'grafo') return grafo(fig, { somenteLeitura: true }).el;
  if (fig.tipo === 'curva') return curva(fig, { somenteLeitura: true }).el;
  if (fig.tipo === 'regiao') return regiao(fig, { somenteLeitura: true }).el;
  return figuraBase(fig);
}

export const LABS = { ...LABS_BASE, tabela, grafo, curva, regiao, iteracao };
