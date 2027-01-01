// Nautilus.math: a lição (ideia, exemplo resolvido passo a passo, confira) e o fluxo de uma missão:
// contexto → etapas (observar, prever, manipular, comparar) → transferência → resultado.
import { t, tx, L, getLang } from './i18n.js';
import { h, anunciar, limpar, fala, retorno, escolha, retrato, player, chip } from './ui.js';
import { som } from './audio.js';
import { vozDoBicho } from './voz.js';
import * as E from './estado.js';
import { LABS, figura } from './oficinas.js';
import { ev } from './metricas.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';
import { lerNumero, perto, fmt, nivel, xp } from './logica.js';
import { ordemNaTela } from './ordem.js';
import { gestoDeEspera } from './espera.js';

const f = v => fmt(v, getLang());

// ---------- pistas em degraus ----------
export function blocoPistas(pistas, { aoAbrir }) {
  let abertas = 0;
  const lista = h('ol', { class: 'pistas-lista' });
  const botao = h('button', { class: 'btn alt mini', type: 'button' });
  const atualizar = () => {
    botao.textContent = t('pista', { a: Math.min(abertas + 1, pistas.length), b: pistas.length });
    botao.hidden = abertas >= pistas.length;
  };
  botao.addEventListener('click', () => {
    const i = abertas++;
    const ultimo = i === pistas.length - 1;
    const texto = tx(pistas[i]);
    lista.append(h('li', { class: ultimo ? 'pista exemplo' : 'pista' }, h('p', { class: 'pista-rotulo' }, ultimo ? t('exemploComentado') : t('pistaN', { n: i + 1 })), h('p', {}, texto)));
    aoAbrir(abertas, ultimo);
    atualizar();
    anunciar(texto);
    if (!botao.hidden) botao.focus();
  });
  atualizar();
  return h('div', { class: 'pistas' }, lista, botao);
}

// Resposta da previsão em texto (número ou alternativa)
const textoPrevisao = (pv, valor) => pv.opcoes ? tx(pv.opcoes[valor]) : f(valor);
const previsaoCerta = (pv, valor) => pv.opcoes ? valor === pv.resposta : perto(valor, pv.resposta, pv.tolerancia ?? 0);

// ---------- lição ----------
// Em tela focada, um passo por vez (abertura → nova ideia → confira → exemplo resolvido): a primeira pergunta chega em dois cliques, como no Silk.
export function mundoDe(C, id) {
  if (C.projeto?.problemas.some(p => p.id === id)) return L('Projeto final', 'Final project');
  const lab = C.labs.find(l => l.missoes.includes(id));
  const m = (C.mundos || []).find(w => w.lab === lab?.id);
  return m ? `${L('Mundo', 'World')} ${m.numero} · ${tx(m.nome)}` : tx(lab?.nome || { pt: '', en: '' });
}
export function mostrarLicao(C, id, raiz, { aoComecar }) {
  const def = C.missoes[id];
  const L0 = def.licao;
  const passos = L0.exemplo.passos;
  const P = player({ mundo: mundoDe(C, id), titulo: tx(def.titulo) });
  const telas = ['abertura', 'ideia', 'confira', 'exemplo'];
  let k = 0;
  const sair = () => { E.marcarLicao(id); aoComecar(); };
  limpar(raiz).append(h('article', { class: 'licao' }, P.el));

  function mostrar() {
    const tela = telas[k];
    P.progresso(k + 1, telas.length + 1, L(`Lição · ${k + 1}/${telas.length}`, `Lesson · ${k + 1}/${telas.length}`));
    const botao = h('button', { class: 'btn primario largo', type: 'button' });
    const avancar = () => { if (k + 1 < telas.length) { k++; mostrar(); } else sair(); };
    botao.addEventListener('click', avancar);
    const partes = [];
    if (tela === 'abertura') {
      partes.push(chip(`${mundoDe(C, id)} · ${L('Abertura', 'Opening')}`),
        h('h1', { tabindex: '-1' }, tx(def.titulo)),
        fala(def.quem, h('p', {}, tx(def.abertura))),
        h('p', { class: 'pl-nota' }, h('button', { class: 'link', type: 'button', onclick: sair }, t('pularLicao'))));
      botao.textContent = L('Continuar', 'Continue');
    } else if (tela === 'ideia') {
      partes.push(chip('💡 ' + L('Nova ideia', 'New idea')), h('h1', { tabindex: '-1' }, t('licaoIdeia')), fala(def.quem, h('p', {}, tx(L0.ideia))));
      botao.textContent = L('Entendi', 'Got it');
    } else if (tela === 'exemplo') {
      let vistos = 1;
      const lista = h('ol', { class: 'passos-exemplo' });
      const pintar = () => limpar(lista).append(...passos.slice(0, vistos).map(p => h('li', {}, tx(p))));
      pintar();
      partes.push(chip(L('Exemplo resolvido', 'Worked example')), h('h1', { tabindex: '-1' }, t('exemploResolvido')),
        h('div', { class: 'exemplo-grade' }, figura(L0.exemplo.figura), lista));
      const rotulo = () => { botao.textContent = vistos < passos.length ? t('proximoPasso') : t('comecarMissao'); };
      botao.removeEventListener('click', avancar);
      botao.addEventListener('click', () => {
        if (vistos < passos.length) { vistos++; pintar(); anunciar(tx(passos[vistos - 1])); rotulo(); }
        else avancar();
      });
      rotulo();
    } else {
      const confRet = h('div', { 'aria-live': 'polite' });
      partes.push(chip(L('Confira', 'Check')), h('h1', { tabindex: '-1' }, t('confira')), fala(def.quem, h('p', { class: 'pl-pergunta' }, tx(L0.confira.pergunta))),
        L0.confira.comFigura ? h('div', { class: 'confira-figura' }, figura({ ...L0.exemplo.figura, destacar: undefined })) : null,
        escolha(L0.confira.opcoes, (o, i, b) => {
          b.classList.add(o.ok ? 'certa' : 'errada');
          limpar(confRet).append(retorno(o.ok ? 'ok' : 'nao', o.ok ? t('ok') : t('nao'), tx(o.fb)));
        }), confRet);
      botao.textContent = L('Ver o exemplo resolvido', 'See the worked example');
    }
    limpar(P.corpo).append(...partes.filter(Boolean));
    limpar(P.rodape).append(botao);
    const quemFala = P.corpo.querySelector('.fala');
    if (quemFala) gestoDeEspera(quemFala); // dá um oi para quem fica parado
    if (k > 0) P.corpo.querySelector('h1').focus();
  }
  mostrar();
  return () => {};
}

// ---------- missão ----------
export function abrirMissao(C, id, raiz, { aoTerminar, aoProxima }) {
  const def = C.missoes[id];
  const etapas = [...def.etapas, { ...def.transferencia, transferencia: true }];
  const total = def.etapas.length;
  const reg = E.missao(id);
  let passo = reg.passo > 0 && reg.passo < etapas.length ? reg.passo : 0;
  const retomou = passo > 0;
  const conquistasAntes = idsGanhas(C, E.estado());
  const exercicio = i => `${id}.${i < total ? i + 1 : 'T'}`;
  ev('licao_inicio', { licao: id, detalhe: retomou ? 'retomou' : '' });

  const P = player({ mundo: mundoDe(C, id), titulo: tx(def.titulo) });
  const progresso = h('ol', { class: 'passos', 'aria-label': L('Etapas da missão', 'Mission steps') });
  const area = h('section', { class: 'bancada' });
  P.corpo.append(h('header', { class: 'missao-topo' }, h('h1', { tabindex: '-1' }, tx(def.titulo)), progresso), area);
  limpar(raiz).append(h('div', { class: 'missao' }, P.el));

  const atualizarPassos = () => {
    P.progresso(passo, etapas.length, passo >= etapas.length ? L('Missão concluída', 'Mission complete') : etapas[passo].transferencia ? t('transferencia') : L(`Etapa ${passo + 1}/${etapas.length}`, `Step ${passo + 1}/${etapas.length}`));
    limpar(progresso).append(...etapas.map((e, i) => h('li', {
      class: i < passo ? 'feito' : i === passo ? 'atual' : '', 'aria-current': i === passo ? 'step' : null,
    }, h('span', { class: 'visualmente-oculto' }, e.transferencia ? t('transferencia') : t('etapa', { a: i + 1, b: total })),
      h('span', { 'aria-hidden': 'true' }, e.transferencia ? 'T' : String(i + 1)))));
  };

  function mostrar(i) {
    passo = i;
    E.salvarPasso(id, i);
    atualizarPassos();
    const et = etapas[i];
    let pistaMax = 0, demo = false, resolvida = false;
    const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
    const seguir = h('button', { class: 'btn primario largo', type: 'button', disabled: true, onclick: () => (i + 1 < etapas.length ? mostrar(i + 1) : terminar()) }, t('seguir'), ' →');
    const falhou = detalhe => ev('resposta', { licao: id, exercicio: exercicio(i), acertou: false, detalhe });
    const errou = (msg, detalhe, quase = false) => {
      E.registrarErro(id, JSON.stringify({ pt: msg, en: msg }));
      falhou(detalhe);
      limpar(ret).append(retorno(quase ? 'quase' : 'nao', quase ? t('quase') : t('nao'), msg));
    };
    const resolver = (extra = []) => {
      if (resolvida) return;
      resolvida = true;
      E.registrarEtapa(id, i, { pista: pistaMax, demo, transf: !!et.transferencia });
      ev('resposta', { licao: id, exercicio: exercicio(i), acertou: true, detalhe: demo ? 'exemplo' : `pistas:${pistaMax}` });
      const comp = blocoPrev?.comparar();
      limpar(ret).append(retorno('ok', t('ok'), ...extra, comp, et.concluir ? tx(et.concluir) : ''));
      seguir.disabled = false;
      seguir.focus();
    };
    const pistas = blocoPistas(et.pistas || [], { aoAbrir: (n, ultimo) => { pistaMax = n; if (ultimo) demo = true; } });

    const cabeca = [];
    if (et.transferencia) cabeca.push(h('div', { class: 'transf-aviso' }, h('h2', {}, t('transfTitulo')), h('p', {}, t('transfTx'))));
    const rotulo = h('p', { class: 'etapa-rotulo' }, et.transferencia ? t('transferencia') : t('etapa', { a: i + 1, b: total }));
    const pedido = fala(et.quem || def.quem, h('p', {}, tx(et.pedido)));

    // Previsão antes de agir: o laboratório fica travado até registrar o palpite.
    let corpo = null;
    const blocoPrev = et.previsao ? (() => {
      const pv = et.previsao;
      let valor = reg.previsoes?.[i];
      const msg = h('p', { class: 'small', 'aria-live': 'polite' });
      const liberar = () => {
        msg.textContent = t('previsaoFeita', { n: textoPrevisao(pv, valor) });
        corpo?.removeAttribute('inert'); corpo?.classList.remove('travado');
      };
      let controle;
      if (pv.opcoes) {
        controle = h('div', { class: 'prev-opcoes', role: 'group', 'aria-label': tx(pv.pergunta) }, ordemNaTela(pv.opcoes).map(k =>
          h('button', { type: 'button', class: 'opcao mini', 'data-op': k, 'aria-pressed': String(valor === k), onclick: e => {
            valor = k; E.registrarPrevisao(id, i, k);
            controle.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
            liberar(); focarCorpo();
          } }, tx(pv.opcoes[k]))));
      } else {
        const inp = h('input', { type: 'text', inputmode: 'decimal', id: `prev-${i}`, value: valor != null ? f(valor) : '', autocomplete: 'off' });
        const b = h('button', { class: 'btn alt mini', type: 'button', onclick: () => {
          const v = lerNumero(inp.value);
          if (v == null) { inp.focus(); msg.textContent = t('previsaoPede'); return; }
          valor = v; E.registrarPrevisao(id, i, v);
          liberar(); focarCorpo();
        } }, t('registrarPrevisao'));
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); b.click(); } });
        controle = h('div', { class: 'linha' }, inp, b);
      }
      const el = h('div', { class: 'previsao' },
        h(pv.opcoes ? 'p' : 'label', pv.opcoes ? { class: 'prev-pergunta' } : { for: `prev-${i}`, class: 'prev-pergunta' }, h('span', { class: 'prev-selo' }, t('previsao')), ' ', tx(pv.pergunta)),
        controle, msg);
      return {
        el, feita: () => valor != null, liberar,
        comparar: () => valor == null ? null : h('p', {}, previsaoCerta(pv, valor) ? t('mPrevisaoCerta', { p: textoPrevisao(pv, valor) }) : t('mPrevisaoErrada', { p: textoPrevisao(pv, valor), n: textoPrevisao(pv, pv.resposta) })),
      };
    })() : null;
    const focarCorpo = () => (corpo?.querySelector('input:not([disabled]), button:not([disabled]), [tabindex="0"]'))?.focus();

    if (et.tipo === 'escolha') {
      const grupo = escolha(et.opcoes, (o, k, b) => {
        if (b.classList.contains('errada') || resolvida) return;
        if (o.ok) {
          b.classList.add('certa');
          grupo.querySelectorAll('button').forEach(x => x.setAttribute('aria-disabled', 'true'));
          resolver([tx(o.fb)]);
        } else {
          b.classList.add('errada'); b.setAttribute('aria-disabled', 'true');
          errou(tx(o.fb), `escolha:${'ABCD'[k]}`);
        }
      });
      corpo = grupo;
    } else if (et.tipo === 'numero') {
      const inp = h('input', { type: 'text', inputmode: 'decimal', id: `resp-${i}`, class: 'resp', autocomplete: 'off', spellcheck: 'false' });
      const responder = () => {
        if (resolvida) return;
        const bruto = inp.value.trim();
        if (!bruto) { limpar(ret).append(retorno('info', t('aviso'), t('vazio'))); inp.focus(); return; }
        const v = lerNumero(bruto);
        if (v == null) { limpar(ret).append(retorno('info', t('aviso'), t('naoNumero', { v: bruto }))); inp.focus(); return; }
        if (perto(v, et.resposta, et.tolerancia ?? 0.001)) return resolver();
        const conhecido = (et.erros || []).find(e => perto(v, e.valor, Math.max(0.01, et.tolerancia ?? 0)));
        errou(conhecido ? tx(conhecido.fb) : t('numeroGenerico'), conhecido ? `erro:${conhecido.valor}` : 'numero');
        inp.select();
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); responder(); } });
      corpo = h('div', { class: 'numero-bloco' }, figura(et.figura),
        h('div', { class: 'resp-linha' }, h('label', { for: `resp-${i}` }, t('resposta')), inp,
          h('button', { class: 'btn primario', type: 'button', onclick: responder }, t('responder'))));
    } else {
      const lab = LABS[et.tipo](et, { aoMudar: () => { if (!resolvida && ret.querySelector('.retorno-nao, .retorno-quase')) limpar(ret); } });
      const conferir = h('button', { class: 'btn primario', type: 'button', onclick: () => {
        if (resolvida) return;
        const r = lab.conferir();
        if (r.ok) { lab.travar(true); conferir.disabled = true; resolver(); }
        else errou(r.msg, r.detalhe || 'lab', r.quase);
      } }, '✓ ', t('conferir'));
      corpo = h('div', { class: 'lab-bloco' }, lab.el, h('div', { class: 'acoes esq' }, conferir));
    }
    if (blocoPrev && !blocoPrev.feita()) { corpo.setAttribute('inert', ''); corpo.classList.add('travado'); }

    limpar(area).append(...[...cabeca, rotulo, pedido, blocoPrev?.el, corpo, ret, pistas].filter(Boolean));
    gestoDeEspera(pedido);
    limpar(P.rodape).append(seguir);
    if (blocoPrev?.feita()) blocoPrev.liberar();
    if (blocoPrev && !blocoPrev.feita()) blocoPrev.el.querySelector('input, button')?.focus();
    else if (i > 0 || !retomou) focarCorpo();
  }

  function terminar() {
    E.concluirMissao(id);
    const r = E.missao(id);
    const nv = nivel(r, total);
    ev('licao_fim', { licao: id, acertou: nv >= 2, detalhe: `nivel${nv || 1}` });
    const prevs = etapas.map((e, i) => e.previsao && r.previsoes?.[i] != null ? previsaoCerta(e.previsao, r.previsoes[i]) : null).filter(x => x != null);
    let erro = null;
    try { erro = r.erros?.length ? JSON.parse(r.erros[0]) : null; } catch { erro = null; }
    passo = etapas.length;
    atualizarPassos();
    limpar(P.rodape);
    const novas = novasDesde(C, E.estado(), conquistasAntes);
    const festa = retrato(def.quem || 'nautilus', 'festa-mascote');
    const bolhas = h('div', { class: 'festa-bolhas', 'aria-hidden': 'true' }, ...Array.from({ length: 14 }, (_, k) => h('span', { class: `fb fb${k % 7}` })));
    limpar(area).append(h('div', { class: 'resultado' },
      h('div', { class: 'festa' }, bolhas, festa),
      h('h2', { tabindex: '-1' }, t('resultadoTitulo')),
      h('p', { class: 'nivel' }, t('nivelTitulo', { n: t(`nivel${nv || 1}`) }), ' · ', t('xp', { n: xp(r) })),
      h('p', {}, t(`nivelExp${nv || 1}`)),
      prevs.length ? h('p', {}, t('previsoesAcertos', { a: prevs.filter(Boolean).length, b: prevs.length })) : null,
      erro && (erro.pt || erro.en) ? h('div', { class: 'cartao' }, h('h3', {}, t('erroQueEnsinou')), h('p', {}, tx(erro))) : null,
      avisoNovas(novas),
      h('p', { class: 'small' }, L('As perguntas desta missão voltam na revisão do dia a partir de amanhã.', 'This mission\'s questions come back in the daily review from tomorrow.')),
      h('div', { class: 'acoes' },
        aoProxima ? h('button', { class: 'btn primario', type: 'button', onclick: aoProxima }, t('proximaMissao'), ' →') : null,
        h('button', { class: 'btn alt', type: 'button', onclick: aoTerminar }, t('voltarMapa')),
        h('button', { class: 'btn alt', type: 'button', onclick: () => mostrar(0) }, t('jogarDeNovo')))));
    area.querySelector('h2').focus();
    anunciar(t('resultadoTitulo'));
    som.concluir();
    if (novas?.length) setTimeout(() => som.conquista(), 700);
    setTimeout(() => { if (festa.isConnected) vozDoBicho(); }, 2000); // depois da música, o bicho comemora
    window.NMMascotes?.reagir(festa, 'feliz', 2600);
  }

  P.corpo.querySelector('h1').focus();
  mostrar(passo);
  if (retomou) anunciar(t('retomando'));
  return () => {};
}
