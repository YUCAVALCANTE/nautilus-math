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
  { lab: 'vetores', q: P('u = (3, 1) e v = (−1, 2). Quanto é u + v?', 'u = (3, 1) and v = (−1, 2). What is u + v?'),
    op: ['(2, 3)', '(4, −1)', '(−3, 2)', '(2, −1)'], certa: 0 },
  { lab: 'vetores', q: P('Qual é a norma (o comprimento) do vetor (3, 4)?', 'What is the norm (length) of the vector (3, 4)?'),
    op: ['7', '5', '25', '12'], certa: 1 },
  { lab: 'matrizes', q: P('A matriz [[0, −1], [1, 0]] leva î = (1, 0) para onde?', 'Where does the matrix [[0, −1], [1, 0]] send î = (1, 0)?'),
    op: ['(0, −1)', '(−1, 0)', '(0, 1)', '(1, 1)'], certa: 2 },
  { lab: 'matrizes', q: P('Girar e depois esticar dá o mesmo que esticar e depois girar?', 'Does rotating then stretching give the same as stretching then rotating?'),
    op: [P('Sim, sempre', 'Yes, always'), P('Nem sempre: a ordem pode mudar o resultado', 'Not always: the order can change the result'), P('Só com matrizes quadradas', 'Only with square matrices'), P('Nunca', 'Never')], certa: 1 },
];

const txt = v => (typeof v === 'string' ? v : L(v.pt, v.en));

export function telaDiagnostico(C, raiz) {
  let i = 0;
  const acertos = {};
  const corpo = h('section', { class: 'cartao diag-corpo' });
  limpar(raiz).append(h('article', { class: 'diagnostico envelope' },
    h('a', { class: 'voltar', href: '#/mapa' }, '← ', t('voltarMapa')),
    h('h1', { tabindex: '-1' }, L('Já sei um pouco', 'I already know some')),
    fala('nautilus', h('p', {}, L('Seis perguntas rápidas, duas por laboratório. Acertou as duas de um laboratório? As missões dele abrem na hora. Errar não custa nada: tudo continua em ordem.', 'Six quick questions, two per lab. Got both right for a lab? Its missions open right away. Getting it wrong costs nothing: everything stays in order.'))),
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
