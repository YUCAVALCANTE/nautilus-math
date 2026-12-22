// Nautilus.math: o projeto final do GDD. Abre depois das 20 missões.
// A pessoa escolhe um problema (geometria, grafos ou otimização), resolve as etapas no mesmo motor das missões
// (representação formal, cálculo, visualização com hipótese, caso-limite, limitações) e escreve um relatório curto,
// que fica salvo no progresso e pode ser impresso.
import { tx, L } from './i18n.js';
import { h, s, anunciar, limpar, fala, retrato } from './ui.js';
import * as E from './estado.js';
import { abrirMissao } from './motor.js';
import { figura } from './oficinas.js';
import { ev } from './metricas.js';

export const MIN_RELATORIO = 30;
export const projetoFeito = st => !!st.projeto?.concluidoEm;
const todasMissoes = (C, st) => C.ordem.every(id => st.missoes[id]?.concluida);

// Monta o conteúdo como o motor espera: cada problema vira uma "missão" fora da ordem do mapa.
export function comProjetos(C) {
  if (!C.projeto) return C;
  const extra = Object.fromEntries(C.projeto.problemas.map(p => [p.id, p]));
  return { ...C, missoes: { ...C.missoes, ...extra } };
}
const problemaDe = (C, id) => C.projeto.problemas.find(p => p.id === id);

// ícones das três portas, no traço de latão do jogo
function iconeProblema(tipo) {
  const svg = s('svg', { viewBox: '0 0 64 64', class: 'pj-icone', 'aria-hidden': 'true', focusable: 'false' });
  const linha = (d, cls = '') => s('path', { d, class: `pj-traco ${cls}` });
  if (tipo === 'antenas') svg.append(linha('M14 50 L20 20 L26 50 M17 36 H23'), linha('M38 50 L44 26 L50 50 M41 40 H47'), linha('M32 10 V58', 'pj-tracejado'), s('circle', { cx: 20, cy: 18, r: 3, class: 'pj-ponto' }), s('circle', { cx: 44, cy: 24, r: 3, class: 'pj-ponto' }));
  else if (tipo === 'rotas') svg.append(linha('M10 32 L26 14 L46 22 L56 40 L34 50 Z'), linha('M26 14 L34 50'), ...[[10, 32], [26, 14], [46, 22], [56, 40], [34, 50]].map(([x, y]) => s('circle', { cx: x, cy: y, r: 4, class: 'pj-ponto' })));
  else svg.append(linha('M10 54 V10 M10 54 H56'), s('path', { d: 'M10 54 V22 L30 30 L48 54 Z', class: 'pj-regiao' }), linha('M6 38 L52 14', 'pj-tracejado'), s('circle', { cx: 30, cy: 30, r: 4, class: 'pj-ponto' }));
  return svg;
}

export function telaProjeto(C, raiz, sub) {
  const st = E.estado();
  const P = C.projeto;
  const voltar = h('a', { class: 'voltar', href: '#/mapa' }, '← ', L('Voltar ao mapa', 'Back to the map'));
  const art = h('article', { class: 'projeto envelope' });
  limpar(raiz).append(art);
  const cab = (titulo, ...resto) => art.append(voltar, h('p', { class: 'sobre' }, 'Nautilus.math · ', L('a câmara mais funda', 'the deepest chamber')), h('h1', { tabindex: '-1' }, titulo), ...resto);

  // 1. ainda faltam missões
  if (!todasMissoes(C, st)) {
    const faltam = C.ordem.filter(id => !st.missoes[id]?.concluida).length;
    cab(tx(P.titulo),
      fala('axiom', h('p', {}, L(`O projeto final abre quando as ${C.ordem.length} missões estiverem concluídas. Faltam ${faltam}.`, `The final project opens once all ${C.ordem.length} missions are complete. ${faltam} to go.`))),
      h('p', { class: 'lead' }, tx(P.intro)),
      h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/mapa' }, L('Voltar às missões', 'Back to the missions'))));
    return () => {};
  }

  const escolhido = st.projeto?.problema && problemaDe(C, st.projeto.problema);
  // 2. escolher um problema
  if (!escolhido || sub === 'escolher') {
    const portas = h('ul', { class: 'pj-portas' }, P.problemas.map(p => h('li', {},
      h('button', { type: 'button', class: `pj-porta ${escolhido?.id === p.id ? 'atual' : ''}`, onclick: () => {
        E.escolherProjeto(p.id);
        ev('treino', { licao: 'projeto', detalhe: `escolheu:${p.id}` });
        location.hash = '#/projeto';
      } },
      h('span', { class: 'pj-vigia' }, iconeProblema(p.icone)),
      h('span', { class: 'pj-area' }, tx(p.area), ' · ', L(`liga com ${p.liga}`, `links to ${p.liga}`)),
      h('b', { class: 'pj-titulo' }, (t => t.charAt(0).toUpperCase() + t.slice(1))(tx(p.titulo).replace(/^Projeto: |^Project: /, ''))),
      h('span', { class: 'pj-resumo' }, tx(p.resumo))))));
    cab(tx(P.titulo),
      fala('nautilus', h('p', {}, tx(P.intro))),
      h('h2', {}, L('Escolha o seu problema', 'Choose your problem')),
      portas);
    return () => {};
  }

  const reg = st.missoes[escolhido.id];
  // 3. resolver as etapas (no motor das missões)
  if (sub === 'missao') {
    const C2 = comProjetos(C);
    return abrirMissao(C2, escolhido.id, raiz, { aoTerminar: () => { location.hash = '#/projeto'; }, aoProxima: () => { location.hash = '#/projeto'; } });
  }
  if (!reg?.concluida) {
    const emAndamento = (reg?.passo || 0) > 0;
    cab(tx(escolhido.titulo),
      fala(escolhido.quem, h('p', {}, tx(escolhido.abertura))),
      h('section', { class: 'pj-formal' }, h('h2', {}, L('Representação formal', 'Formal representation')), h('p', {}, tx(escolhido.formal)), figura(escolhido.figura)),
      h('ol', { class: 'pj-etapas' },
        [L('Representação formal', 'Formal representation'), L('Cálculo', 'Calculation'), L('Visualização e hipótese', 'Visualisation and hypothesis'), L('Validação por casos-limite', 'Validation with edge cases'), L('Erros e limitações', 'Errors and limitations'), L('Relatório', 'Report')].map(x => h('li', {}, x))),
      h('div', { class: 'acoes esq' },
        h('a', { class: 'btn primario', href: '#/projeto/missao' }, emAndamento ? L('Continuar o projeto', 'Continue the project') : L('Começar o projeto', 'Start the project'), ' →'),
        h('a', { class: 'btn alt', href: '#/projeto/escolher' }, L('Trocar de problema', 'Change problem'))));
    return () => {};
  }

  // 4. relatório
  const rel = st.projeto.relatorio || {};
  if (!projetoFeito(st) || sub === 'editar') {
    const campos = {};
    const aviso = h('p', { class: 'pj-aviso', role: 'status' });
    const form = h('form', { class: 'pj-form', novalidate: true },
      ...P.relatorio.map(q => {
        const id = `pj-${q.id}`;
        const ta = campos[q.id] = h('textarea', { id, rows: '4', maxlength: '1200', 'aria-describedby': `${id}-ajuda` });
        ta.value = rel[q.id] || '';
        ta.addEventListener('input', () => E.salvarRelatorio(q.id, ta.value));
        return h('div', { class: 'pj-campo' }, h('label', { for: id }, tx(q.rotulo)), h('p', { class: 'small', id: `${id}-ajuda` }, tx(q.ajuda)), ta);
      }),
      h('div', { class: 'acoes esq' }, h('button', { class: 'btn primario', type: 'submit' }, L('Concluir o projeto', 'Finish the project'), ' ✓')),
      aviso);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const curtos = P.relatorio.filter(q => (campos[q.id].value || '').trim().length < MIN_RELATORIO);
      if (curtos.length) {
        aviso.textContent = L(`Escreva pelo menos ${MIN_RELATORIO} caracteres em: ${curtos.map(q => tx(q.rotulo)).join(', ')}.`, `Write at least ${MIN_RELATORIO} characters in: ${curtos.map(q => tx(q.rotulo)).join(', ')}.`);
        campos[curtos[0].id].focus();
        return;
      }
      P.relatorio.forEach(q => E.salvarRelatorio(q.id, campos[q.id].value.trim()));
      E.concluirProjeto();
      ev('licao_fim', { licao: 'projeto', acertou: true, detalhe: escolhido.id });
      location.hash = '#/projeto/feito';
    });
    cab(L('Relatório do projeto', 'Project report'),
      fala('axiom', h('p', {}, L('As contas você já fez. Agora diga, com as suas palavras, o que elas significam e onde podem falhar. Não existe resposta única aqui: existe argumento.', 'You have done the maths. Now say, in your own words, what it means and where it can fail. There is no single answer here: there is argument.'))),
      h('p', { class: 'small' }, tx(escolhido.titulo), ' · ', L('o texto fica salvo enquanto você escreve.', 'your text is saved as you type.')),
      form);
    return () => {};
  }

  // 5. projeto concluído: o relatório pronto para imprimir
  const quando = new Date(st.projeto.concluidoEm).toLocaleDateString(L('pt-BR', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' });
  const festa = retrato('nautilus', 'pj-festa');
  cab(L('Projeto final concluído', 'Final project complete'),
    h('div', { class: 'pj-selo' }, festa, h('p', {}, L('Os dez mundos e o projeto final: a concha inteira está acesa.', 'All ten worlds and the final project: the whole shell is lit.'))),
    h('section', { class: 'pj-relatorio' },
      h('p', { class: 'sobre' }, `${tx(escolhido.area)} · ${L('liga com', 'links to')} ${escolhido.liga} · ${quando}`),
      h('h2', {}, tx(escolhido.titulo)),
      h('h3', {}, L('Representação formal', 'Formal representation')), h('p', {}, tx(escolhido.formal)),
      figura(escolhido.figura),
      ...P.relatorio.flatMap(q => [h('h3', {}, tx(q.rotulo)), h('p', { class: 'pj-texto' }, rel[q.id] || '')])),
    h('div', { class: 'acoes esq nao-imprimir' },
      h('button', { class: 'btn primario', type: 'button', onclick: () => print() }, '🖨 ', L('Imprimir ou salvar em PDF', 'Print or save as PDF')),
      h('a', { class: 'btn alt', href: '#/certificado' }, '🎓 ', L('Ver o certificado', 'See the certificate')),
      h('a', { class: 'btn alt', href: '#/projeto/editar' }, L('Editar o relatório', 'Edit the report'))));
  if (sub === 'feito') { anunciar(L('Projeto final concluído.', 'Final project complete.')); window.NMMascotes?.reagir(festa, 'feliz', 2600); }
  return () => {};
}
