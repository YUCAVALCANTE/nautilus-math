// Nautilus.math: teste rápido "Já sei um pouco". Duas perguntas por laboratório;
// acertar as duas de um laboratório libera as missões dele, sem marcar nada como concluído.
import { t, L } from './i18n.js';
import { h, anunciar, limpar, fala, retorno, escolha } from './ui.js';
import * as E from './estado.js';
import { ev } from './metricas.js';

const P = (pt, en) => ({ pt, en });
export const PERGUNTAS = [
  { lab: 'conjuntos', q: P('|A| = 12, |B| = 9 e |A ∩ B| = 4. Quanto vale |A ∪ B|?', '|A| = 12, |B| = 9 and |A ∩ B| = 4. What is |A ∪ B|?'),
    op: ['17', '21', '25', '8'], certa: 0 },
  { lab: 'conjuntos', q: P('Quem está em (A ∪ B)ᶜ?', 'Who is in (A ∪ B)ᶜ?'),
    op: [P('Quem está fora de A e fora de B', 'Whoever is outside A and outside B'), P('Quem está só em A', 'Whoever is only in A'), P('Quem está em A e em B ao mesmo tempo', 'Whoever is in both A and B'), P('Quem está em A ou em B', 'Whoever is in A or in B')], certa: 0 },
  { lab: 'logica', q: P('Quando P → Q ("se P, então Q") é falsa?', 'When is P → Q ("if P, then Q") false?'),
    op: [P('Só quando P é verdadeira e Q é falsa', 'Only when P is true and Q is false'), P('Sempre que P é falsa', 'Whenever P is false'), P('Quando as duas são falsas', 'When both are false'), P('Quando Q é verdadeira', 'When Q is true')], certa: 0 },
  { lab: 'logica', q: P('Quantas duplas (sem ordem) dá para formar com 6 pessoas?', 'How many pairs (without order) can be formed from 6 people?'),
    op: ['30', '15', '12', '36'], certa: 1 },
  { lab: 'vetores', q: P('u = (3, 1) e v = (−1, 2). Quanto é u + v?', 'u = (3, 1) and v = (−1, 2). What is u + v?'),
    op: ['(2, 3)', '(4, −1)', '(−3, 2)', '(2, −1)'], certa: 0 },
  { lab: 'vetores', q: P('Qual é a norma (o comprimento) do vetor (3, 4)?', 'What is the norm (length) of the vector (3, 4)?'),
    op: ['7', '5', '25', '12'], certa: 1 },
  { lab: 'matrizes', q: P('A matriz [[0, −1], [1, 0]] leva î = (1, 0) para onde?', 'Where does the matrix [[0, −1], [1, 0]] send î = (1, 0)?'),
    op: ['(0, −1)', '(−1, 0)', '(0, 1)', '(1, 1)'], certa: 2 },
  { lab: 'matrizes', q: P('Girar e depois esticar dá o mesmo que esticar e depois girar?', 'Does rotating then stretching give the same as stretching then rotating?'),
    op: [P('Sim, sempre', 'Yes, always'), P('Nem sempre: a ordem pode mudar o resultado', 'Not always: the order can change the result'), P('Só com matrizes quadradas', 'Only with square matrices'), P('Nunca', 'Never')], certa: 1 },
  { lab: 'espacos', q: P('Qual a distância de táxi (|Δx| + |Δy|) entre (0, 0) e (3, 4)?', 'What is the taxi distance (|Δx| + |Δy|) between (0, 0) and (3, 4)?'),
    op: ['5', '7', '12', '25'], certa: 1 },
  { lab: 'espacos', q: P('Os vetores (1, 2) e (2, 4) formam uma base do plano?', 'Do the vectors (1, 2) and (2, 4) form a basis of the plane?'),
    op: [P('Sim', 'Yes'), P('Não: estão alinhados', 'No: they are aligned'), P('Só se forem unitários', 'Only if they are unit vectors'), P('Depende do ponto', 'It depends on the point')], certa: 1 },
  { lab: 'geometria', q: P('u × v = uₓ·v_y − u_y·vₓ deu um número negativo. O que isso diz?', 'u × v = uₓ·v_y − u_y·vₓ came out negative. What does that say?'),
    op: [P('v está à direita de u', 'v is to the right of u'), P('v está à esquerda de u', 'v is to the left of u'), P('Estão alinhados', 'They are aligned'), P('São perpendiculares', 'They are perpendicular')], certa: 0 },
  { lab: 'geometria', q: P('Qual a distância do ponto (4, −3) ao eixo x?', 'What is the distance from the point (4, −3) to the x axis?'),
    op: ['4', '5', '3', '−3'], certa: 2 },
  { lab: 'grafos', q: P('Rota A: 2 arestas de peso 6 e 7. Rota B: 4 arestas de peso 2, 3, 2 e 2. Qual é mais barata?', 'Route A: 2 edges weighing 6 and 7. Route B: 4 edges weighing 2, 3, 2 and 2. Which is cheaper?'),
    op: [P('A, porque tem menos arestas', 'A, because it has fewer edges'), P('B, custo 9 contra 13', 'B, cost 9 against 13'), P('Custam o mesmo', 'They cost the same'), P('Não dá para saber', 'Can\'t tell')], certa: 1 },
  { lab: 'grafos', q: P('O algoritmo de Dijkstra pode errar quando…', 'Dijkstra\'s algorithm may fail when…'),
    op: [P('o grafo tem muitos vértices', 'the graph has many vertices'), P('há arestas com peso negativo', 'there are negative-weight edges'), P('há empates de custo', 'there are cost ties'), P('o grafo tem ciclos', 'the graph has cycles')], certa: 1 },
  { lab: 'mudanca', q: P('f(x) = x². Quanto vale a derivada f′(3)?', 'f(x) = x². What is the derivative f′(3)?'),
    op: ['9', '6', '3', '2'], certa: 1 },
  { lab: 'mudanca', q: P('Na descida do gradiente, se f′(x) > 0, o próximo passo vai…', 'In gradient descent, if f′(x) > 0, the next step goes…'),
    op: [P('para a esquerda (x diminui)', 'left (x decreases)'), P('para a direita (x aumenta)', 'right (x increases)'), P('para onde f é maior', 'to where f is larger'), P('a lugar nenhum', 'nowhere')], certa: 0 },
  { lab: 'otimizacao', q: P('Restrição x + y ≤ 7. O candidato (5, 3) é viável?', 'Constraint x + y ≤ 7. Is the candidate (5, 3) feasible?'),
    op: [P('Sim', 'Yes'), P('Não: 5 + 3 = 8 > 7', 'No: 5 + 3 = 8 > 7'), P('Só se o objetivo for alto', 'Only if the objective is high'), P('Depende do objetivo', 'It depends on the objective')], certa: 1 },
  { lab: 'otimizacao', q: P('Num problema linear com região limitada, onde costuma estar o ótimo?', 'In a linear problem with a bounded region, where is the optimum usually?'),
    op: [P('No centro da região', 'In the centre of the region'), P('Num canto (vértice) da região', 'At a corner (vertex) of the region'), P('Fora da região', 'Outside the region'), P('Em qualquer ponto', 'Anywhere')], certa: 1 },
  { lab: 'aproximacao', q: P('Uma bissecção começa com largura 1. Depois de 4 passos, a largura é…', 'A bisection starts with width 1. After 4 steps, the width is…'),
    op: ['0,25', '1/16', '1/8', '0,4'], certa: 1 },
  { lab: 'aproximacao', q: P('Mediu 99 onde o valor real é 100. Qual o erro relativo?', 'Measured 99 where the true value is 100. What is the relative error?'),
    op: ['1', '1%', '99%', '0,99'], certa: 1 },
];

const txt = v => (typeof v === 'string' ? v : L(v.pt, v.en));

export function telaDiagnostico(C, raiz) {
  let i = 0;
  const acertos = {};
  const corpo = h('section', { class: 'cartao diag-corpo' });
  limpar(raiz).append(h('article', { class: 'diagnostico envelope' },
    h('a', { class: 'voltar', href: '#/mapa' }, '← ', t('voltarMapa')),
    h('h1', { tabindex: '-1' }, L('Já sei um pouco', 'I already know some')),
    fala('nautilus', h('p', {}, L('Vinte perguntas rápidas, duas por mundo. Acertou as duas de um mundo? As missões dele abrem na hora. Errar não custa nada: tudo continua em ordem.', 'Twenty quick questions, two per world. Got both right for a world? Its missions open right away. Getting it wrong costs nothing: everything stays in order.'))),
    corpo));

  function mostrar() {
    const p = PERGUNTAS[i];
    const ret = h('div', { class: 'diag-ret', 'aria-live': 'polite' });
    const seguir = h('button', { class: 'btn primario', type: 'button', hidden: true, onclick: () => { i += 1; i < PERGUNTAS.length ? mostrar() : fim(); } },
      i < PERGUNTAS.length - 1 ? L('Próxima pergunta', 'Next question') : L('Ver o resultado', 'See the result'), ' →');
    const grupo = escolha(p.op.map(o => ({ texto: txt(o) })), (o, k) => {
      grupo.querySelectorAll('button').forEach(b => { b.disabled = true; });
      const ok = k === p.certa;
      acertos[p.lab] = (acertos[p.lab] || 0) + (ok ? 1 : 0);
      grupo.children[p.certa].classList.add('certa');
      if (!ok) grupo.children[k].classList.add('errada');
      limpar(ret).append(retorno(ok ? 'ok' : 'nao', ok ? t('ok') : L('Essa ainda não', 'Not this one yet'), ok ? '' : L(`A resposta é ${txt(p.op[p.certa])}.`, `The answer is ${txt(p.op[p.certa])}.`)));
      seguir.hidden = false; seguir.focus();
    });
    limpar(corpo).append(
      h('p', { class: 'sobre' }, L(`Pergunta ${i + 1} de ${PERGUNTAS.length}`, `Question ${i + 1} of ${PERGUNTAS.length}`)),
      h('h2', { tabindex: '-1' }, txt(p.q)), grupo, ret, h('div', { class: 'acoes' }, seguir));
    if (i > 0) corpo.querySelector('h2').focus();
  }

  function fim() {
    const labs = C.labs.filter(l => acertos[l.id] === 2);
    const ids = labs.flatMap(l => l.missoes);
    if (ids.length) E.liberar(ids);
    E.marcarDiagnostico();
    ev('treino', { licao: 'diagnostico', detalhe: labs.map(l => l.id).join(',') || 'nenhum' });
    limpar(corpo).append(
      h('h2', { tabindex: '-1' }, ids.length ? L('Pronto! Liberado:', 'Done! Unlocked:') : L('Vamos começar do começo', 'Let\'s start from the start')),
      ids.length
        ? h('ul', { class: 'diag-lista' }, labs.map(l => h('li', {}, L(l.nome.pt, l.nome.en))))
        : h('p', {}, L('Nenhum laboratório ficou com as duas certas, e tudo bem: as missões em ordem foram feitas para isso.', 'No lab got both right, and that is fine: the missions in order are made for this.')),
      h('div', { class: 'acoes' }, h('a', { class: 'btn primario', href: '#/mapa' }, L('Ir para o mapa', 'Go to the map'), ' →')));
    corpo.querySelector('h2').focus();
    anunciar(ids.length ? L('Laboratórios liberados.', 'Labs unlocked.') : L('Tudo continua em ordem.', 'Everything stays in order.'));
  }
  mostrar();
  return () => {};
}
