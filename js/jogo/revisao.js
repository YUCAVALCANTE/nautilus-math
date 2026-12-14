// Nautilus.math: revisão espaçada e meta semanal.
// As perguntas saem das missões já concluídas: a pergunta "Confira" da lição, as escolhas e as contas das etapas.
// Caixas de Leitner: acertar de primeira empurra a pergunta para mais longe (1, 3, 7, 16 e 35 dias); errar a traz de volta.
import { t, tx, L, getLang } from './i18n.js';
import { h, anunciar, limpar, fala, retorno, escolha } from './ui.js';
import * as E from './estado.js';
import { figura } from './interativos.js';
import { lerNumero, perto } from './logica.js';
import { blocoPistas } from './motor.js';
import { ev } from './metricas.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';
import { instrumento, conchaRevisao, diarioBordo } from './mar.js';

export const INTERV = [1, 1, 3, 7, 16, 35];
const POR_SESSAO = 5;
const diaDe = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

function semente(str) { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => ((x = (x * 1103515245 + 12345) >>> 0) / 2 ** 32); }
const embaralhar = (lista, chave) => { const r = semente(chave); return lista.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]); };

export function itensDisponiveis(C) {
  const st = E.estado();
  const itens = [];
  for (const mid of C.ordem) {
    const def = C.missoes[mid], reg = st.missoes[mid];
    if (!def || !reg?.concluida) continue;
    const desde = reg.concluidaEm ? diaDe(reg.concluidaEm) : E.hoje() - 1;
    const base = { mid, def, desde };
    if (def.licao?.confira) itens.push({ ...base, id: `conf:${mid}`, tipo: 'escolha', quem: def.quem, pergunta: def.licao.confira.pergunta, opcoes: def.licao.confira.opcoes });
    [...def.etapas, { ...def.transferencia, transferencia: true }].forEach((et, i) => {
      if (et.tipo === 'escolha') itens.push({ ...base, id: `esc:${mid}:${i}`, tipo: 'escolha', quem: et.quem || def.quem, pergunta: et.pedido, opcoes: et.opcoes });
      else if (et.tipo === 'numero') itens.push({ ...base, id: `num:${mid}:${i}`, tipo: 'numero', quem: et.quem || def.quem, et });
    });
  }
  return itens;
}

export function itensDevidos(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  return itensDisponiveis(C)
    .filter(i => { const r = rev[i.id]; return r ? d - r.t >= INTERV[r.b] : d - i.desde >= 1; })
    .sort((a, b) => ((rev[a.id]?.b ?? -1) - (rev[b.id]?.b ?? -1)) || ((rev[a.id]?.t ?? a.desde) - (rev[b.id]?.t ?? b.desde)));
}

export function proximaRevisaoEm(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  const prazos = itensDisponiveis(C).map(i => { const r = rev[i.id]; return r ? r.t + INTERV[r.b] - d : i.desde + 1 - d; });
  return prazos.length ? Math.max(0, Math.min(...prazos)) : null;
}

// Uma sessão alterna contas e escolhas, começando pelas mais esquecidas
function montarSessao(C) {
  const dev = itensDevidos(C);
  if (dev.length) {
    const num = dev.filter(i => i.tipo === 'numero'), esc = dev.filter(i => i.tipo !== 'numero');
    const fila = [];
    while (fila.length < POR_SESSAO && (num.length || esc.length)) {
      if (esc.length) fila.push(esc.shift());
      if (fila.length < POR_SESSAO && num.length) fila.push(num.shift());
    }
    return { fila, treino: false };
  }
  return { fila: embaralhar(itensDisponiveis(C), String(Date.now())).slice(0, POR_SESSAO), treino: true };
}

const textoMeta = (meta, feitos) => meta
  ? L(`Esta semana: ${Math.min(feitos, meta)} de ${meta} dias`, `This week: ${Math.min(feitos, meta)} of ${meta} days`) + (feitos >= meta ? L(' · meta batida!', ' · goal reached!') : '')
  : L('Sem meta. Se quiser, escolha quantos dias por semana pretende explorar; ninguém cobra.', 'No goal. If you like, pick how many days a week you plan to explore; nobody keeps score.');

// No painel de bordo, a revisão é uma concha aberta com as pérolas de hoje, e a meta semanal é o diário de bordo.
export function instrumentoRevisao(C) {
  const disp = itensDisponiveis(C);
  const dev = itensDevidos(C);
  let valor, acao;
  const n = Math.min(dev.length, POR_SESSAO);
  if (dev.length) {
    valor = h('span', {}, h('b', {}, L(`${n} ${n === 1 ? 'pergunta' : 'perguntas'} para hoje.`, `${n} ${n === 1 ? 'question' : 'questions'} for today.`)), ' ', L('Lembrar depois de alguns dias é o que faz a matemática ficar.', 'Remembering after a few days is what makes the maths stick.'));
    acao = h('a', { class: 'btn primario mini', href: '#/revisao' }, L('Começar a revisão', 'Start the review'));
  } else if (disp.length) {
    const em = proximaRevisaoEm(C);
    valor = em > 0 ? L(`Nada vence hoje. A próxima volta em ${em} ${em === 1 ? 'dia' : 'dias'}.`, `Nothing is due today. The next comes back in ${em} ${em === 1 ? 'day' : 'days'}.`) : L('Nada vence hoje.', 'Nothing is due today.');
    acao = h('a', { class: 'btn alt mini', href: '#/revisao' }, L('Treinar mesmo assim', 'Practise anyway'));
  } else {
    valor = L('Conclua uma missão: as perguntas dela voltam aqui em intervalos cada vez maiores.', 'Complete a mission: its questions come back here at growing intervals.');
  }
  return instrumento({ classe: 'instr-rev revisao-cartao', desenho: conchaRevisao(n), titulo: h('span', { id: 'rev-t' }, L('Revisão do dia', 'Daily review')), valor, extra: [acao] });
}

export function instrumentoMeta() {
  const meta = E.estado().meta?.porSemana || 0;
  const feitos = E.diasNaSemana();
  const txt = h('span', { class: 'meta-txt' });
  const moldura = h('span', {});
  const desenharMeta = m => {
    txt.textContent = textoMeta(m, feitos);
    moldura.replaceChildren(diarioBordo(m, feitos));
  };
  const sel = h('select', { id: 'meta-semana' },
    [0, 1, 2, 3, 5].map(n => h('option', { value: n, selected: n === meta }, n ? L(`${n} ${n === 1 ? 'dia' : 'dias'} por semana`, `${n} ${n === 1 ? 'day' : 'days'} a week`) : L('Sem meta', 'No goal'))));
  sel.addEventListener('change', () => { const m = Number(sel.value); E.definirMeta(m); desenharMeta(m); anunciar(txt.textContent); });
  desenharMeta(meta);
  return instrumento({ classe: 'instr-meta meta-semana', desenho: moldura, titulo: h('label', { for: 'meta-semana' }, L('Diário de bordo: meta semanal', 'Logbook: weekly goal')), valor: txt, extra: [sel] });
}

export function telaRevisao(C, raiz) {
  const { fila, treino } = montarSessao(C);
  const total = fila.length;
  const antes = idsGanhas(C, E.estado());
  let i = 0, deprimeira = 0;
  const palco = h('div', { class: 'rev-palco' });
  limpar(raiz).append(h('article', { class: 'revisao envelope' },
    h('a', { class: 'voltar', href: '#/mapa' }, '← ', t('voltarMapa')),
    h('p', { class: 'sobre' }, treino ? L('Treino livre', 'Free practice') : L('Revisão espaçada', 'Spaced review')),
    h('h1', { tabindex: '-1' }, treino ? L('Treinar o que já foi visto', 'Practise what you have seen') : L('Revisão do dia', 'Daily review')),
    h('p', { class: 'lead' }, treino
      ? L('Nada vence hoje, então este treino não mexe nos intervalos. Perguntas sorteadas das missões concluídas.', 'Nothing is due today, so this practice does not change the intervals. Random questions from completed missions.')
      : L('Perguntas de missões que você já concluiu. Acertar de primeira empurra a pergunta para mais longe; errar a traz de volta logo.', 'Questions from missions you have completed. Getting it right first time pushes the question further away; a miss brings it back soon.')),
    palco));
  if (!total) {
    palco.append(h('p', {}, L('Ainda não há o que revisar: conclua uma missão primeiro.', 'Nothing to review yet: complete a mission first.')), h('a', { class: 'btn primario', href: '#/mapa' }, t('voltarMapa')));
    return () => {};
  }
  const registrar = (it, ok) => { if (ok) deprimeira++; if (!treino) E.responderRevisao(it.id, ok); };
  const proximo = () => { i++; if (i < total) mostrar(); else fim(); };

  function mostrar() {
    const it = fila[i];
    const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
    const seguir = h('button', { class: 'btn primario', type: 'button', hidden: true, onclick: proximo }, i + 1 < total ? L('Próxima pergunta', 'Next question') : L('Ver como foi', 'See how it went'));
    const cab = h('p', { class: 'rev-prog' }, L(`Pergunta ${i + 1} de ${total}`, `Question ${i + 1} of ${total}`), ' · ', h('span', {}, tx(it.def.titulo)));
    let primeira = true;

    if (it.tipo === 'escolha') {
      const grupo = escolha(it.opcoes, (o, k, b) => {
        if (b.classList.contains('errada') || !seguir.hidden) return;
        if (o.ok) {
          b.classList.add('certa');
          grupo.querySelectorAll('button').forEach(x => x.setAttribute('aria-disabled', 'true'));
          registrar(it, primeira);
          limpar(ret).append(retorno('ok', t('ok'), tx(o.fb)));
          seguir.hidden = false; seguir.focus();
        } else {
          if (primeira) registrar(it, false);
          primeira = false;
          b.classList.add('errada'); b.setAttribute('aria-disabled', 'true');
          limpar(ret).append(retorno('nao', t('nao'), tx(o.fb)));
        }
      });
      limpar(palco).append(h('div', { class: 'rev-item', 'data-item': it.id }, cab, fala(it.quem, h('p', {}, tx(it.pergunta))), grupo, ret, h('div', { class: 'acoes' }, seguir)));
      palco.querySelector('.opcao')?.focus();
      return;
    }

    const et = it.et;
    let demo = false;
    const inp = h('input', { type: 'text', inputmode: 'decimal', id: `rev-resp-${i}`, class: 'resp', autocomplete: 'off' });
    const responder = () => {
      if (!seguir.hidden) return;
      const v = lerNumero(inp.value);
      if (v == null) { limpar(ret).append(retorno('info', t('aviso'), inp.value.trim() ? t('naoNumero', { v: inp.value.trim() }) : t('vazio'))); inp.focus(); return; }
      if (perto(v, et.resposta, et.tolerancia ?? 0.001)) {
        registrar(it, primeira && !demo);
        limpar(ret).append(retorno('ok', t('ok'), et.concluir ? tx(et.concluir) : ''));
        seguir.hidden = false; seguir.focus();
        return;
      }
      if (primeira) registrar(it, false);
      primeira = false;
      const conhecido = (et.erros || []).find(e => perto(v, e.valor, Math.max(0.01, et.tolerancia ?? 0)));
      limpar(ret).append(retorno('nao', t('nao'), conhecido ? tx(conhecido.fb) : t('numeroGenerico')));
      inp.select();
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); responder(); } });
    const pistas = blocoPistas(et.pistas || [], { aoAbrir: (n, ultimo) => { if (ultimo) demo = true; } });
    limpar(palco).append(h('div', { class: 'rev-item', 'data-item': it.id }, cab, fala(it.quem, h('p', {}, tx(et.pedido))), figura(et.figura),
      h('div', { class: 'resp-linha' }, h('label', { for: `rev-resp-${i}` }, t('resposta')), inp, h('button', { class: 'btn primario', type: 'button', onclick: responder }, t('responder'))),
      ret, pistas, h('div', { class: 'acoes' }, seguir)));
    inp.focus();
  }

  function fim() {
    if (!treino) E.concluirRevisao(); else { E.registrarAtividade(); E.salvar(); }
    ev('treino', { acertou: deprimeira === total, detalhe: `${deprimeira}/${total}${treino ? ':livre' : ''}` });
    const em = proximaRevisaoEm(C);
    limpar(palco).append(h('div', { class: 'resultado' },
      h('h2', { tabindex: '-1' }, L('Revisão feita', 'Review done')),
      h('p', { class: 'nivel' }, L(`De primeira: ${deprimeira} de ${total}`, `First time: ${deprimeira} of ${total}`)),
      h('p', {}, deprimeira === total
        ? L('Tudo de primeira. As próximas voltas ficam mais espaçadas.', 'All first time. The next rounds will be further apart.')
        : L('O que escapou volta amanhã. Não é castigo: é assim que a memória firma.', 'What slipped comes back tomorrow. It is not a penalty: that is how memory sets.')),
      em != null ? h('p', { class: 'small' }, em > 0 ? L(`Próxima revisão em ${em} ${em === 1 ? 'dia' : 'dias'}.`, `Next review in ${em} ${em === 1 ? 'day' : 'days'}.`) : L('Ainda há perguntas vencidas para hoje.', 'There are still questions due today.')) : null,
      avisoNovas(novasDesde(C, E.estado(), antes)),
      h('div', { class: 'acoes' }, h('a', { class: 'btn primario', href: '#/mapa' }, t('voltarMapa')))));
    palco.querySelector('h2').focus();
    anunciar(L('Revisão feita', 'Review done'));
  }

  mostrar();
  return () => {};
}
export { getLang };
