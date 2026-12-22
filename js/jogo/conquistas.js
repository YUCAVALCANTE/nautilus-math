// Nautilus.math: conquistas. Celebram competências que o jogo consegue observar
// (concluir um laboratório, palpitar bem antes de calcular, transferir sem ajuda, revisar).
// Não liberam nada e não substituem os critérios de conclusão do GDD.
import { L } from './i18n.js';
import { h } from './ui.js';
import { perto } from './logica.js';

const doLab = (labId, cor, icone, nome, desc) => ({
  id: `lab-${labId}`, cor, icone, nome, desc,
  medir: (C, st) => {
    const ids = C.labs.find(l => l.id === labId)?.missoes || [];
    return { feitos: ids.filter(id => st.missoes[id]?.concluida).length, total: ids.length };
  },
});

export const CONQUISTAS = [
  doLab('conjuntos', '#4f8a83', 'M9 12a5 5 0 1 0 0 .01M15 12a5 5 0 1 0 0 .01',
    { pt: 'Contador de cardumes', en: 'Shoal counter' },
    { pt: 'Concluiu o Laboratório 1: conjuntos e De Morgan.', en: 'Completed Lab 1: sets and De Morgan.' }),
  doLab('logica', '#5f7896', 'M5 7h14M5 12h9M5 17h5M17 15l2 2 4-5',
    { pt: 'Guardião das tabelas', en: 'Keeper of tables' },
    { pt: 'Concluiu o Laboratório 2: lógica e contagem.', en: 'Completed Lab 2: logic and counting.' }),
  doLab('vetores', '#9c7a3c', 'M4 20L18 6M18 6h-6M18 6v6',
    { pt: 'Navegador de correntes', en: 'Current navigator' },
    { pt: 'Concluiu o Laboratório 3: vetores, norma e cosseno.', en: 'Completed Lab 3: vectors, norm and cosine.' }),
  doLab('matrizes', '#4d6787', 'M5 19l4-14 10 4-4 10zM5 19l4-14',
    { pt: 'Moldador de conchas', en: 'Shell shaper' },
    { pt: 'Concluiu o Laboratório 4: matrizes e composição.', en: 'Completed Lab 4: matrices and composition.' }),
  doLab('espacos', '#4f8a83', 'M4 20V4M4 20h16M4 20l12-12M10 20l6-6',
    { pt: 'Mestre das réguas', en: 'Master of rulers' },
    { pt: 'Concluiu o Laboratório 5: bases, dimensão e distâncias.', en: 'Completed Lab 5: bases, dimension and distances.' }),
  doLab('geometria', '#9c7a3c', 'M4 4l16 16M4 20L20 4M12 12h.01',
    { pt: 'Caçador de cruzamentos', en: 'Crossing hunter' },
    { pt: 'Concluiu o Laboratório 6: geometria computacional.', en: 'Completed Lab 6: computational geometry.' }),
  doLab('grafos', '#4d6787', 'M5 12l7-7 7 7-7 7zM5 12h14',
    { pt: 'Piloto da malha', en: 'Network pilot' },
    { pt: 'Concluiu o Laboratório 7: grafos e caminho mínimo.', en: 'Completed Lab 7: graphs and shortest paths.' }),
  doLab('mudanca', '#4f8a83', 'M3 19c5 0 7-14 18-14M8 14l8-6',
    { pt: 'Leitor de inclinações', en: 'Slope reader' },
    { pt: 'Concluiu o Laboratório 8: derivadas e gradiente.', en: 'Completed Lab 8: derivatives and gradient.' }),
  doLab('otimizacao', '#9c7a3c', 'M4 20V6l8 4 8 10zM16 6l3-3',
    { pt: 'Achador de cantos', en: 'Corner finder' },
    { pt: 'Concluiu o Laboratório 9: otimização com restrições.', en: 'Completed Lab 9: constrained optimisation.' }),
  doLab('aproximacao', '#4d6787', 'M4 12h16M8 8v8M16 8v8M12 10v4',
    { pt: 'Domador de erros', en: 'Error tamer' },
    { pt: 'Concluiu o Laboratório 10: métodos numéricos e erros.', en: 'Completed Lab 10: numerical methods and errors.' }),
  {
    id: 'projeto', cor: '#b48a45', icone: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
    nome: { pt: 'A concha inteira', en: 'The whole shell' },
    desc: { pt: 'Concluiu o projeto final, com relatório.', en: 'Completed the final project, with a report.' },
    medir: (C, st) => ({ feitos: st.projeto?.concluidoEm ? 1 : 0, total: 1 }),
  },
  {
    id: 'previsor', cor: '#8A6A9E', icone: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    nome: { pt: 'Olho de náutilo', en: 'Nautilus eye' },
    desc: { pt: 'Acertou 5 palpites antes de calcular.', en: 'Got 5 guesses right before calculating.' },
    medir: (C, st) => {
      let certas = 0;
      for (const [id, r] of Object.entries(st.missoes)) {
        const def = C.missoes[id];
        if (!def) continue;
        [...def.etapas, def.transferencia].forEach((e, i) => {
          const v = r.previsoes?.[i], pv = e?.previsao;
          if (pv && v != null && (pv.opcoes ? v === pv.resposta : perto(v, pv.resposta, pv.tolerancia ?? 0))) certas++;
        });
      }
      return { feitos: Math.min(certas, 5), total: 5 };
    },
  },
  {
    id: 'autonomia', cor: '#B5643C', icone: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
    nome: { pt: 'Por conta própria', en: 'On your own' },
    desc: { pt: 'Resolveu 3 transferências sem abrir nenhuma pista.', en: 'Solved 3 transfer tasks without opening any hint.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.transf && !r.transf.pista).length, 3), total: 3 }),
  },
  {
    id: 'memoria', cor: '#5E7FA0', icone: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4M12 8v4l3 2',
    nome: { pt: 'Memória em espiral', en: 'Spiral memory' },
    desc: { pt: 'Fez a revisão em 3 dias diferentes.', en: 'Did the review on 3 different days.' },
    medir: (C, st) => ({ feitos: Math.min((st.revisoes || []).length, 3), total: 3 }),
  },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => {
    const { feitos, total } = c.medir(C, st);
    return { ...c, feitos, total, ganha: total > 0 && feitos >= total };
  });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// Selo em forma de concha: a espiral de fora e o ícone da competência no meio
export function seloSVG(c, ganha = true) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'selo-svg');
  const el = (pai, tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); pai.append(e); return e; };
  const claro = '#F5F0DE';
  el(s, 'circle', { cx: 24, cy: 24, r: 22, fill: ganha ? c.cor : 'none', stroke: ganha ? c.cor : 'currentColor', 'stroke-width': 2, 'stroke-dasharray': ganha ? '' : '4 4', opacity: ganha ? 1 : 0.5 });
  el(s, 'path', { d: 'M24 6a18 18 0 1 1-17.1 23.6A13 13 0 1 1 30.5 18 8 8 0 1 1 19 25', fill: 'none', stroke: ganha ? claro : 'currentColor', 'stroke-width': 1, opacity: ganha ? 0.45 : 0.25 });
  const g = el(s, 'g', { transform: 'translate(12 12)', fill: 'none', stroke: ganha ? claro : 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: ganha ? 1 : 0.5 });
  el(g, 'path', { d: c.icone });
  return s;
}

// largura pelo CSSOM (a CSP não aceita style= no HTML)
const barra = p => { const i = h('i'); i.style.width = `${Math.round(100 * p)}%`; return h('span', { class: 'barra', 'aria-hidden': 'true' }, i); };
const rotuloProgresso = c => c.ganha ? L('Conquistada', 'Earned') : L(`${c.feitos} de ${c.total}`, `${c.feitos} of ${c.total}`);

export function secaoConquistas(C, st) {
  const lista = calcularConquistas(C, st);
  const n = lista.filter(c => c.ganha).length;
  return h('section', { class: 'conquistas', 'aria-labelledby': 'conq-t' },
    h('div', { class: 'conq-cab' }, h('h2', { id: 'conq-t' }, L('Conquistas', 'Achievements')),
      h('p', { class: 'small' }, L(`${n} de ${lista.length}. Marcam o caminho; não liberam nada.`, `${n} of ${lista.length}. They mark the path; they don't unlock anything.`))),
    h('ul', { class: 'conq-lista' }, lista.map(c => h('li', { class: `conq ${c.ganha ? 'ganha' : ''}` },
      seloSVG(c, c.ganha),
      h('div', {}, h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'conq-prog' }, rotuloProgresso(c),
          c.ganha ? null : barra(c.feitos / c.total)))))));
}

export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'conq-nova', role: 'status' },
    ...novas.map(c => h('div', { class: 'conq-nova-item' }, seloSVG(c, true),
      h('div', {}, h('p', { class: 'kicker' }, L('Nova conquista', 'New achievement')), h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en))))));
}
