// Nautilus.math · nível avançado: a tela de uma missão. O caso, a ideia com o porquê, um exemplo resolvido, os exercícios de
// resposta livre e o fecho. O conteúdo vem de conteudo/avancado, e quem corrige é conferir.js (o mesmo código dos testes).
import { tx, L, getLang } from '../i18n.js';
import { h, limpar, retorno, retrato, anunciar, nomeQuem, reagir } from '../ui.js';
import { som } from '../audio.js';
import { ev } from '../metricas.js';
import { ordemNaTela } from '../ordem.js';
import * as E from '../estado.js';
import { ler } from './algebra.js';
import * as K from './conferir.js';
import { rico, corrido, daArvore, numeros, caberNaLinha } from './formula.js';
import { desenhar, figura } from './figura.js';
import { fossil, fracao, seguinte } from './parede.js';
import { CAMADAS, FOSSEIS } from '../../../conteudo/avancado/indice.js';

const R = b => rico(tx(b), getLang());
const resolve = (x, p) => (typeof x === 'function' ? x(p) : x);
const fecharCaixa = (rotulo, ...f) => h('details', { class: 'av-rever' }, h('summary', {}, rotulo), ...f);
// fórmula em rótulo não vira nome para o leitor de tela em todo navegador: nesses casos o nome vai por escrito
const nomeDe = b => (tx(b).includes('$') ? corrido(tx(b), getLang()) : null);
const falado = b => (nomeDe(b) ? [h('span', { 'aria-hidden': 'true' }, R(b)), h('span', { class: 'visualmente-oculto' }, nomeDe(b))] : R(b));
const letras = v => v.map(x => String(x)).join(', ');
const AJUDA = {
  num: () => L('Um número. Fração, raiz e potência valem: 3/4, sqrt(2), 2^10.', 'A number. Fractions, roots and powers count: 3/4, sqrt(2), 2^10.'),
  expr: c => L(`Uma expressão em ${letras(c.vars)}. Qualquer forma equivalente vale.`, `An expression in ${letras(c.vars)}. Any equivalent form counts.`),
  int: () => L('Um intervalo: [0; 5], ]0; 5], x > 3 ou 0 < x ≤ 5. Junte dois com U.', 'An interval: [0; 5], (0; 5], x > 3 or 0 < x ≤ 5. Join two with U.'),
  conj: () => L('Todos os valores, separados por ponto e vírgula: 1; 2; 5.', 'All the values, separated by semicolons: 1; 2; 5.'),
};
const TECLAS = {
  num: [['√', 'sqrt('], ['^', '^'], ['/', '/'], ['(', '('], [')', ')'], ['π', 'π'], ['e', 'e']],
  int: [['[', '['], [']', ']'], [';', '; '], ['∞', '∞'], ['−', '-'], ['U', ' U ']],
  conj: [[';', '; '], ['√', 'sqrt('], ['/', '/'], ['−', '-']],
};

// ---------- os campos ----------
// cada um devolve { el, valor(), por(v), marcar(ok) }; `aoMudar` guarda o rascunho e refaz a figura
function campo(c, valor, aoMudar, uid) {
  const rot = c.rot ? corrido(tx(c.rot), getLang()) : '';
  const entrada = (v, rotulo, classe = '') => {
    const i = h('input', { type: 'text', class: `av-in ${classe}`, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': rotulo || null });
    i.value = v ?? '';
    return i;
  };
  if (c.t === 'vet' || c.t === 'mat') {
    const l = c.t === 'mat' ? c.l : 1, k = c.t === 'mat' ? c.k : c.n, ins = [];
    const grade = h('div', { class: `av-grade ${c.t}`, role: 'group', 'aria-label': rot });
    for (let i = 0; i < l; i++) {
      const linha = h('div', { class: 'av-gl' });
      for (let j = 0; j < k; j++) {
        const e = entrada(valor?.[i * k + j], c.t === 'mat' ? L(`linha ${i + 1}, coluna ${j + 1}`, `row ${i + 1}, column ${j + 1}`) : L(`${j + 1}º número`, `number ${j + 1}`), c.div === j ? 'div' : '');
        e.dataset.t = 'num'; ins.push(e); linha.append(e);
      }
      grade.append(linha);
    }
    ins.forEach(e => e.addEventListener('input', aoMudar));
    return { el: h('div', { class: 'av-campo largo', 'data-campo': c.id }, h('div', { class: 'av-rot', 'aria-hidden': 'true' }, R(c.rot)), h('div', { class: 'av-rola' }, grade)), valor: () => ins.map(e => e.value), foco: ins[0], marcar: ok => ins.forEach(e => (ok === false ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid'))) };
  }
  if (c.t === 'op') {
    const nome = `${uid}-${c.id}`, ins = [];
    const caixa = h('fieldset', { class: 'av-campo av-op largo', 'data-campo': c.id }, h('legend', { class: 'av-rot' }, R(c.rot)), ordemNaTela(c.ops).map(i => {
      const e = h('input', { type: 'radio', 'aria-label': nomeDe(c.ops[i][1]), name: nome, value: c.ops[i][0], checked: valor === c.ops[i][0], onchange: aoMudar }); ins.push(e);
      return h('label', { 'data-op': i }, e, h('span', {}, R(c.ops[i][1])));
    }));
    return { el: caixa, valor: () => ins.find(e => e.checked)?.value || '', foco: ins[0], marcar: ok => caixa.classList.toggle('errado', ok === false) };
  }
  if (c.t === 'regua') {
    const saida = h('output', { class: 'av-regua-v' }), e = h('input', { type: 'range', class: 'av-regua', min: c.min, max: c.max, step: c.passo, 'aria-label': nomeDe(c.rot), id: `${uid}-${c.id}` });
    e.value = valor === undefined || valor === '' ? c.inicio : valor;
    const diz = () => { const t = numeros(e.value, getLang()) + (c.sufixo || ''); saida.textContent = t; e.setAttribute('aria-valuetext', t); };
    diz(); e.addEventListener('input', () => { diz(); aoMudar(); });
    return { el: h('div', { class: 'av-campo largo', 'data-campo': c.id }, h('label', { class: 'av-rot', for: e.id }, R(c.rot)), h('div', { class: 'av-regua-l' }, e, saida)), valor: () => e.value, foco: e, marcar() {} };
  }
  if (c.t === 'area') {
    const id = `${uid}-${c.id}`, e = h('textarea', { id, class: 'av-area', rows: 4, maxlength: 1500, 'aria-label': nomeDe(c.rot), 'aria-describedby': c.ajuda ? `${id}-a` : null });
    e.value = valor ?? ''; e.addEventListener('input', aoMudar);
    return { el: h('div', { class: 'av-campo largo', 'data-campo': c.id }, h('label', { class: 'av-rot', for: id }, R(c.rot)), c.ajuda ? h('p', { class: 'av-ajuda', id: `${id}-a` }, R(c.ajuda)) : null, e), valor: () => e.value, foco: e, marcar: ok => (ok === false ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid')) };
  }
  // num, expr, int, conj, txt: uma linha de texto, com a leitura da conta desenhada embaixo
  const id = `${uid}-${c.id}`, e = entrada(valor, c.rot ? nomeDe(c.rot) : null, c.t === 'num' ? '' : 'longo'); e.id = id; e.dataset.t = c.t;
  if (c.vars) e.dataset.vars = c.vars.join('');
  const previa = h('span', { class: 'av-previa', id: `${id}-p` });
  e.setAttribute('aria-describedby', previa.id);
  const reler = () => {
    previa.replaceChildren();
    if (!e.value.trim() || !['num', 'expr'].includes(c.t) || (c.t === 'num' && /^[\s\d.,+\-−]*$/.test(e.value))) return;
    try { previa.append(L('Li: ', 'I read: '), daArvore(ler(e.value, { vars: c.vars }), getLang())); } catch { /* ainda digitando */ }
  };
  reler(); e.addEventListener('input', () => { reler(); aoMudar(); });
  return { el: h('div', { class: `av-campo ${c.t === 'num' ? '' : 'medio'}`, 'data-campo': c.id }, h('label', { class: 'av-rot', for: id }, R(c.rot)), e, previa), valor: () => e.value, foco: e, solto: e, rot, marcar: ok => (ok === false ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid')) };
}

// ---------- escalonamento por operações de linha ----------
function escalonador({ M, colunas }, ops0, aoMudar) {
  let ops = [...(ops0 || [])];
  const caixa = h('div', { class: 'av-escada', role: 'group', 'aria-label': L('Matriz e operações de linha', 'Matrix and row operations') });
  const n = M.length, sel = (rot, v) => { const e = h('select', { 'aria-label': rot }, M.map((_, i) => h('option', { value: i }, `L${i + 1}`))); e.value = v; return e; };
  const alvo = sel(L('linha que muda', 'row that changes'), 1), tipo = h('select', { 'aria-label': L('operação', 'operation') }, [['soma', L('recebe mais', 'plus')], ['vezes', L('é multiplicada por', 'times')], ['troca', L('troca com', 'swaps with')]].map(([v, t]) => h('option', { value: v }, t)));
  const fator = h('input', { type: 'text', class: 'av-in', 'aria-label': L('número', 'number'), autocomplete: 'off' }), outra = sel(L('outra linha', 'other row'), 0), vez = h('span', {}, '×'), aviso = h('p', { class: 'av-ajuda', role: 'status' });
  const ver = () => { const t = tipo.value; fator.hidden = t === 'troca'; outra.hidden = t === 'vezes'; vez.hidden = t !== 'soma'; };
  tipo.addEventListener('change', ver); ver();
  const quadro = h('div', { class: 'av-rola' }), lista = h('ol', { class: 'av-ops' });
  const nomeOp = ([t, i, j, k]) => (t === 'troca' ? `L${i + 1} ↔ L${j + 1}` : t === 'vezes' ? `L${i + 1} ← ${k} · L${i + 1}` : `L${i + 1} ← L${i + 1} + (${k}) · L${j + 1}`);
  function pintar(falar) {
    let N = K.matrizFr(M); for (const o of ops) N = K.aplicarLinha(N, o);
    quadro.replaceChildren(h('table', { class: 'av-matriz' }, h('caption', { class: 'visualmente-oculto' }, L('Matriz atual; a última coluna é o lado direito', 'Current matrix; the last column is the right-hand side')),
      h('tbody', {}, N.map((l, i) => h('tr', {}, h('th', { scope: 'row' }, `L${i + 1}`), l.map((x, j) => h('td', { class: `${j === colunas ? 'dir' : ''}${x.zero ? ' zero' : ''}` }, x.toString().replace('-', '−'))))))));
    lista.replaceChildren(...ops.map(o => h('li', {}, nomeOp(o).replace(/-/g, '−'))));
    volta.disabled = !ops.length;
    if (falar) anunciar(N.map((l, i) => `L${i + 1}: ${l.join(', ')}`).join('; '));
  }
  const aplicar = h('button', { class: 'btn alt mini', type: 'button', onclick: () => {
    const t = tipo.value, i = +alvo.value, j = +outra.value; aviso.textContent = '';
    if (t !== 'vezes' && i === j) { aviso.textContent = L('Escolha duas linhas diferentes.', 'Pick two different rows.'); return; }
    let k;
    if (t !== 'troca') { try { k = K.UTIL.exato(ler(fator.value)); if (!k) throw 0; } catch (e) { aviso.textContent = e?.msg ? tx(e.msg) : L('Use um número inteiro ou uma fração, como −3/2.', 'Use a whole number or a fraction, like −3/2.'); return; } if (t === 'vezes' && k.zero) { aviso.textContent = L('Multiplicar por zero apagaria a equação.', 'Multiplying by zero would erase the equation.'); return; } }
    ops.push(t === 'soma' ? ['soma', i, j, k.toString()] : t === 'vezes' ? ['vezes', i, null, k.toString()] : ['troca', i, j]);
    som.encaixe(); pintar(true); aoMudar();
  } }, L('Aplicar', 'Apply'));
  const volta = h('button', { class: 'btn alt mini', type: 'button', onclick: () => { ops.pop(); pintar(true); aoMudar(); } }, L('Desfazer', 'Undo'));
  fator.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aplicar.click(); } });
  caixa.append(quadro, h('div', { class: 'av-op-linha' }, alvo, tipo, fator, vez, outra, h('span', { class: 'av-par' }, aplicar, volta)), aviso, lista);
  pintar();
  return { el: caixa, valor: () => ops.map(o => [...o]), n };
}

// ---------- montador de prova ----------
function montador(pr, r0, aoMudar) {
  let r = (r0 || []).map(x => [...x]);
  const por = Object.fromEntries(pr.linhas.map(l => [l.id, l])), ordem = ordemNaTela(pr.linhas), razoes = ordemNaTela(pr.razoes);
  const banco = h('ul', { class: 'pv-banco' }), prova = h('ol', { class: 'pv-prova' });
  const conta = h('p', { class: 'av-ajuda pv-guia' });
  // no celular a prova fica embaixo das linhas: o botão leva de volta a elas
  const mais = h('button', { type: 'button', class: 'btn alt mini pv-mais', onclick: () => { banco.querySelector('button')?.focus({ preventScroll: true }); caixa.scrollIntoView({ block: 'start' }); } });
  const caixa = h('div', { class: 'av-prova' }, h('div', { class: 'pv-esq' }, h('h3', {}, L('Linhas disponíveis', 'Available lines')), conta, banco), h('div', {}, h('h3', {}, L('Sua prova', 'Your proof')), prova, mais));
  function pintar(foco) {
    banco.replaceChildren(...ordem.map(i => pr.linhas[i]).filter(l => !r.some(x => x[0] === l.id)).map(l => h('li', {}, h('button', { type: 'button', class: 'pv-linha', 'data-linha': l.id, onclick: () => { r.push([l.id, '']); som.encaixe(); pintar(`r-${l.id}`); aoMudar(); } }, falado(l.tx)))));
    prova.replaceChildren(...(r.length ? r.map(([id, z], k) => {
      const texto = corrido(tx(por[id].tx), getLang());
      const mover = (d, s, rot) => h('button', { type: 'button', class: 'pv-b', 'data-foco': `${d}-${id}`, disabled: k + d < 0 || k + d >= r.length, 'aria-label': `${rot}: ${texto}`, onclick: () => { [r[k], r[k + d]] = [r[k + d], r[k]]; pintar(`${d}-${id}`); aoMudar(); } }, s);
      const sel = h('select', { 'aria-label': L(`Por que a linha ${k + 1} vale?`, `Why does line ${k + 1} hold?`), 'data-foco': `r-${id}`, onchange: e => { r[k][1] = e.target.value; aoMudar(); } }, h('option', { value: '' }, L('Por quê?', 'Why?')), razoes.map(i => h('option', { value: pr.razoes[i][0] }, corrido(tx(pr.razoes[i][1]), getLang()))));
      sel.value = z;
      return h('li', { 'data-linha': id }, h('span', { class: 'pv-tx' }, R(por[id].tx)), sel, h('span', { class: 'pv-bs' }, mover(-1, '↑', L('Subir', 'Move up')), mover(1, '↓', L('Descer', 'Move down')), h('button', { type: 'button', class: 'pv-b', 'aria-label': `${L('Tirar', 'Remove')}: ${texto}`, onclick: () => { r.splice(k, 1); pintar('banco'); aoMudar(); } }, '✕')));
    }) : [h('li', { class: 'pv-vazia' }, L('Vazia por enquanto. As linhas que você escolher aparecem aqui, na ordem em que foram tocadas.', 'Empty for now. The lines you pick appear here, in the order you tapped them.'))]));
    const sobra = pr.linhas.length - r.length;
    conta.textContent = sobra ? L(`Toque numa linha para levá-la para a sua prova${r.length ? `, que já tem ${r.length}` : ''}. Nem todas servem.`, `Tap a line to move it to your proof${r.length ? `, which already has ${r.length}` : ''}. Not all of them belong.`) : L('Você usou todas as linhas, e nem todas servem.', 'You used every line, and not all of them belong.');
    mais.textContent = L(`↑ Escolher outra linha (${sobra === 1 ? 'resta 1' : `restam ${sobra}`})`, `↑ Pick another line (${sobra} left)`); mais.hidden = !r.length || !sobra;
    if (foco) (foco === 'banco' ? banco.querySelector('button') : caixa.querySelector(`[data-foco="${foco}"]:not(:disabled)`) || prova.querySelector('select'))?.focus();
  }
  pintar();
  return { el: caixa, valor: () => r.map(x => [...x]), marcar: k => [...prova.children].forEach((li, i) => li.classList.toggle('errado', i === k)) };
}

function tabela(t, camposUI) {
  const cel = (x, tag, at = {}) => h(tag, at, x && x.campo ? camposUI[x.campo]?.solto : R(x));
  return h('div', { class: 'av-rola', tabindex: '0', role: 'group', 'aria-label': L('Tabela de dados', 'Data table') }, h('table', { class: 'av-tabela' }, h('thead', {}, h('tr', {}, t.cab.map(c => cel(c, 'th', { scope: 'col' })))), h('tbody', {}, t.linhas.map(l => h('tr', {}, l.map((c, j) => cel(c, j ? 'td' : 'th', j ? {} : { scope: 'row' })))))));
}

// a resposta certa por escrito, depois de três dicas (e aí os números mudam)
function gabarito(ex, p) {
  const r = K.respostaCerta(ex, p), itens = K.camposDe(ex, p).filter(c => c.t !== 'regua').map(c => {
    const v = r[c.id]; let mostra;
    if (c.t === 'op') mostra = R(c.ops.find(o => o[0] === v)[1]);
    else if (c.t === 'mat') mostra = rico(`$[${Array.from({ length: c.l }, (_, i) => v.slice(i * c.k, i * c.k + c.k).join(', ')).join('; ')}]$`, getLang());
    else if (c.t === 'vet') mostra = rico(`$(${v.join('; ')})$`.replace(/; /g, ', '), getLang());
    else if (c.t === 'num' || c.t === 'expr') { try { mostra = daArvore(ler(v, { vars: c.vars }), getLang()); } catch { mostra = v; } } else mostra = numeros(Array.isArray(v) ? v.join('; ') : String(v), getLang());
    return h('li', {}, R(c.rot), ': ', mostra);
  });
  if (r.prova) { const pr = resolve(ex.prova, p); r.prova.forEach(([id, z]) => itens.push(h('li', {}, R(pr.linhas.find(l => l.id === id).tx), ' (', R(pr.razoes.find(q => q[0] === z)[1]), ')'))); }
  return h('ol', { class: 'av-gabarito' }, itens);
}

// ---------- a missão ----------
export async function abrirAvancada(C, id, pagina, montar) {
  const F = FOSSEIS[id], nivel = CAMADAS.findIndex(c => c.missoes.includes(id));
  const m = (await import(`../../../conteudo/avancado/${id}.js`)).default;
  const reg = E.avancado(id), novo = !Object.keys(reg.ex).length && !reg.passo;
  const exs = m.exercicios, paginas = ['caso', 'ideia', 'exemplo', ...exs.map(e => e.id), 'fecho'];
  let atual = Math.max(0, paginas.indexOf(pagina)); if (!pagina) atual = Math.min(paginas.length - 1, reg.passo || 0);
  if (novo) ev('licao_inicio', { licao: id });
  const concha = fossil(id, fracao(id), 'av-concha');
  const corpo = h('div', { class: 'av-pagina' }), trilho = h('ol', { class: 'av-trilho' });
  const artigo = h('article', { class: 'av-missao missao envelope' },
    h('header', { class: 'av-cab' },
      concha,
      h('div', {}, h('p', { class: 'sobre' }, h('a', { href: '#/avancado' }, L('A parede dos amonites', 'The ammonite wall')), ' · ', tx(CAMADAS[nivel].nome), ' · ', h('i', { lang: 'la' }, F.especie)),
        h('h1', { tabindex: '-1' }, tx(m.titulo)),
        h('nav', { 'aria-label': L('Partes da missão', 'Parts of the mission') }, trilho))),
    corpo);
  let rascunho = null;
  const guardar = () => { if (rascunho) { clearTimeout(rascunho.t); rascunho.f(); rascunho = null; } };
  const nomes = [L('Caso', 'Case'), L('Ideia', 'Idea'), L('Exemplo', 'Example'), ...exs.map((_, i) => String(i + 1)), L('Fecho', 'Wrap-up')];
  function pintarTrilho() {
    trilho.replaceChildren(...paginas.map((pg, i) => {
      const e = exs[i - 3], feito = e && reg.ex[e.id];
      return h('li', { class: `${e ? 'ex' : 'tx'}${feito ? ' feito' : ''}` }, h('button', { type: 'button', 'aria-current': i === atual ? 'step' : null, 'aria-label': e ? `${L('Exercício', 'Exercise')} ${i - 2}: ${corrido(tx(e.titulo), getLang())}${feito ? L(', resolvido', ', solved') : ''}` : null, onclick: () => ir(i) }, nomes[i]));
    }));
  }
  function ir(i, focar = true) {
    guardar();
    atual = i; reg.passo = i; reg.passoEm = Date.now(); E.salvar();
    history.replaceState(null, '', `#/avancado/${id}/${paginas[i]}`);
    pintarTrilho();
    limpar(corpo).append(i === 0 ? caso() : i === 1 ? ideia() : i === 2 ? exemplo() : i === paginas.length - 1 ? fecho() : exercicio(exs[i - 3], i - 3));
    if (focar) { const t = corpo.querySelector('h2'); t?.focus({ preventScroll: true }); artigo.scrollIntoView({ block: 'start' }); }
  }
  const adiante = (rot, i = atual + 1, classe = 'primario') => h('button', { type: 'button', class: `btn ${classe} av-seguir`, onclick: () => ir(i) }, rot);
  const voz = (...f) => h('div', { class: `fala fala-${m.quem} av-voz` }, retrato(m.quem), h('div', { class: 'fala-balao' }, h('p', { class: 'fala-quem' }, nomeQuem(m.quem)), ...f));
  const caso = () => h('section', { class: 'av-leitura av-caso' }, h('div', {}, h('h2', { tabindex: '-1' }, L('O caso', 'The case')), voz(m.caso.map(x => h('p', {}, R(x)))),
    h('p', { class: 'av-resumo' }, h('b', {}, L('Nesta missão: ', 'In this mission: ')), R(m.resumo), ' ', L(`${exs.length} exercícios, uns ${m.minutos} minutos com papel e lápis.`, `${exs.length} exercises, about ${m.minutos} minutes with pencil and paper.`)),
    adiante(L('Ver a ideia', 'See the idea'))),
    especie());
  const textoIdeia = () => m.ideia.map(x => h('p', {}, R(x)));
  const textoExemplo = () => h('ol', { class: 'av-passos' }, m.exemplo.passos.map(x => h('li', {}, R(x))));
  // no computador, a leitura divide a tela: a ideia ao lado do fóssil, e o exemplo ao lado das regras que ele usa
  const larga = matchMedia('(min-width: 961px)');
  const especie = () => h('figure', { class: 'av-especie' }, fossil(id, fracao(id), 'av-grande'), h('figcaption', {}, h('i', { lang: 'la' }, F.especie), tx(F.nota)));
  const ideia = () => h('section', { class: 'av-leitura av-duas' }, h('div', {}, h('h2', { tabindex: '-1' }, L('A ideia e o porquê', 'The idea and the reason')), h('div', { class: 'av-corrido' }, textoIdeia()), adiante(L('Ver um exemplo resolvido', 'See a worked example'))), h('aside', { class: 'av-lado so-larga', 'aria-label': L('O fóssil da missão', 'The mission fossil') }, especie()));
  const exemplo = () => {
    const regras = fecharCaixa(L('As regras usadas aqui', 'The rules used here'), textoIdeia()); regras.open = larga.matches;
    return h('section', { class: 'av-leitura av-duas' }, h('div', {}, h('p', { class: 'sobre' }, L('Exemplo resolvido', 'Worked example')), h('h2', { tabindex: '-1' }, R(m.exemplo.titulo)), textoExemplo(), adiante(L('Agora eu', 'Now me'))), h('aside', { class: 'av-lado av-regras', 'aria-label': L('Consulta', 'Reference') }, regras));
  };

  function exercicio(ex, n) {
    let rod = reg.rod[ex.id] || 0, revelado = false;
    const p = K.sortear(ex, reg.s, rod), uid = `${ex.id}-${n}`;
    let resp = reg.resp[ex.id] || {}, dicas = reg.dica?.[ex.id] || 0;
    const U = {}, saida = h('div', { class: 'retorno-area' }), depois = h('div', { class: 'av-depois' }), pistas = h('ol', { class: 'av-dicas' });
    const podeSortear = !!ex.gerar && !ex.dados;
    const coletar = () => { const r = {}; for (const [k, u] of Object.entries(U)) r[k] = u.valor(); if (linhas) r.ops = linhas.valor(); if (prova) r.prova = prova.valor(); if (crit) r.criterios = [...crit.querySelectorAll('input')].flatMap((e, i) => (e.checked ? [i] : [])); return r; };
    const fig = ex.figura ? figura(ex.figura(p, valores(resp))) : null;
    function valores(r) { const v = {}; for (const c of K.camposDe(ex, p)) { try { const l = K.lerCampo(c, r[c.id] === undefined && c.t === 'regua' ? c.inicio : r[c.id]); v[c.id] = l.v ?? l.arv; } catch { /* ainda vazio */ } } return v; }
    const mudou = () => {
      const r = coletar(); resp = r;
      if (fig) try { desenhar(fig, ex.figura(p, valores(r))); } catch { /* valor pela metade: a figura espera */ }
      clearTimeout(rascunho?.t);
      const f = () => { reg.resp[ex.id] = r; E.salvar(); };
      rascunho = { f, t: setTimeout(() => { f(); rascunho = null; }, 500) };
    };
    const linhas = ex.linhas ? escalonador(resolve(ex.linhas, p), resp.ops, mudou) : null;
    const prova = ex.prova ? montador(resolve(ex.prova, p), resp.prova, mudou) : null;
    const lista = K.camposDe(ex, p);
    lista.forEach(c => { U[c.id] = campo(c, resp[c.id], mudou, uid); });
    const t = ex.tabela?.(p), naTabela = new Set(t ? t.linhas.flat().filter(x => x?.campo).map(x => x.campo) : []);
    naTabela.forEach(k => U[k].solto.setAttribute('aria-label', U[k].rot));
    const tipos = [...new Set(lista.map(c => (c.t === 'vet' || c.t === 'mat' ? 'num' : c.t)).filter(x => AJUDA[x]))];
    const conferir = h('button', { class: 'btn primario', type: 'submit' }, ex.tipo === 'relatorio' ? L('Conferir números e perguntas', 'Check numbers and questions') : L('Conferir', 'Check'));
    const crit = ex.criterios ? h('fieldset', { class: 'av-campo av-op av-crit largo' }, h('legend', { class: 'av-rot' }, L('Releia e marque o que o seu texto já cumpre. O jogo não confere esta parte.', 'Reread and tick what your text already does. The game does not check this part.')),
      ex.criterios.map((c, i) => h('label', {}, h('input', { type: 'checkbox', value: i, checked: (resp.criterios || []).includes(i), onchange: mudou }), h('span', {}, R(c))))) : null;
    const teclado = h('div', { class: 'av-teclas', role: 'group', 'aria-label': L('Símbolos para o campo em uso', 'Symbols for the current field'), hidden: true });
    let foco = null;
    const form = h('form', { class: 'av-form', novalidate: true, onsubmit: e => { e.preventDefault(); corrigir(); } },
      t ? tabela(t, U) : null, linhas?.el, prova?.el, h('div', { class: 'av-campos' }, lista.filter(c => !naTabela.has(c.id)).map(c => U[c.id].el)), teclado, crit,
      tipos.length ? h('p', { class: 'av-ajuda' }, tipos.map((q, i) => [i ? h('br') : null, AJUDA[q](lista.find(c => c.t === q) || {})])) : null,
      h('div', { class: 'av-botoes' }, conferir, h('button', { type: 'button', class: 'btn alt av-dica', onclick: dar }, ''), podeSortear ? h('button', { type: 'button', class: 'btn alt av-outros', onclick: () => sortearOutro() }, L('Outros números', 'Other numbers')) : null));
    form.addEventListener('focusin', e => {
      const alvo = e.target; if (!alvo.matches?.('.av-in') || !alvo.dataset.t) return;
      foco = alvo;
      const tc = [...(alvo.dataset.vars ? [...alvo.dataset.vars].map(v => [v, v]) : []), ...(TECLAS[alvo.dataset.t] || (alvo.dataset.t === 'expr' ? TECLAS.num : []))];
      teclado.hidden = !tc.length;
      teclado.replaceChildren(...tc.map(([r, ins]) => h('button', { type: 'button', tabindex: '-1', 'data-tecla': r, onpointerdown: q => q.preventDefault(), onclick: () => { const a = foco.selectionStart ?? foco.value.length, b = foco.selectionEnd ?? a; foco.setRangeText(ins, a, b, 'end'); foco.focus(); foco.dispatchEvent(new Event('input', { bubbles: true })); } }, r)));
    });
    const btDica = form.querySelector('.av-dica');
    function verDicas(foco) {
      const todas = ex.dicas(p).slice(0, dicas);
      pistas.replaceChildren(...todas.map(d => h('li', {}, R(d)))); pistas.hidden = !dicas;
      btDica.textContent = dicas < 3 ? L(`Dica ${dicas + 1} de 3`, `Hint ${dicas + 1} of 3`) : L('Ver uma resposta e trocar os números', 'See an answer and change the numbers');
      btDica.hidden = dicas >= 3 && !podeSortear;
      if (foco) anunciar(corrido(tx(ex.dicas(p)[dicas - 1]), getLang()));
    }
    function dar() {
      if (dicas < 3) { dicas++; (reg.dica || (reg.dica = {}))[ex.id] = dicas; E.salvar(); verDicas(true); return; }
      revelado = true; conferir.disabled = true; btDica.hidden = true;
      limpar(saida).append(h('div', { class: 'retorno retorno-info', role: 'status' }, h('p', { class: 'retorno-titulo' }, L('Uma resposta para estes números', 'An answer for these numbers')), gabarito(ex, p), h('p', {}, L('Refaça a conta até chegar nela. Para valer, resolva com outros números.', 'Redo the calculation until you reach it. For it to count, solve it with other numbers.'))),
        h('button', { type: 'button', class: 'btn primario', onclick: () => sortearOutro() }, L('Tentar com outros números', 'Try with other numbers')));
    }
    function sortearOutro() { guardar(); reg.rod[ex.id] = rod + 1; delete reg.resp[ex.id]; if (reg.dica) delete reg.dica[ex.id]; E.salvar(); ir(atual); anunciar(L('Números novos.', 'New numbers.')); }
    function corrigir() {
      if (revelado) return;
      guardar(); resp = coletar(); reg.resp[ex.id] = resp; E.salvar();
      const r = K.corrigir(ex, p, resp);
      lista.forEach(c => U[c.id].marcar(r.ok ? true : c.id === r.campo ? false : r.campos[c.id]));
      prova?.marcar(r.linha ?? -1);
      if (!r.leitura) ev('resposta', { licao: id, exercicio: `${n + 1}.${ex.id}`, acertou: r.ok, detalhe: r.ok ? undefined : r.motivo });
      limpar(depois);
      if (!r.ok) { limpar(saida).append(retorno('nao', r.leitura ? L('Não consegui ler', 'I could not read it') : L('Ainda não', 'Not yet'), h('p', {}, R(r.fb)))); if (r.campo) U[r.campo]?.foco?.focus({ preventScroll: true }); reagir('nao', artigo); return; }
      const antes = !!reg.concluidaEm;
      E.resolverAvancado(id, ex.id, dicas, exs.length);
      concha.revelar(fracao(id)); lateral?.revelar(fracao(id)); pintarTrilho();
      const fim = ex.concluir ? resolve(ex.concluir, p) : null;
      limpar(saida).append(retorno('ok', ex.tipo === 'relatorio' ? L('Números e perguntas conferidos', 'Numbers and questions checked') : L('Certo!', 'Right!'), crit ? h('p', {}, L(`Pela sua própria avaliação: ${resp.criterios.length} de ${ex.criterios.length} critérios.`, `By your own assessment: ${resp.criterios.length} of ${ex.criterios.length} criteria.`)) : null, fim ? h('p', {}, R(fim)) : null));
      if (!antes && reg.concluidaEm) { ev('licao_fim', { licao: id }); som.concluir(); }
      acoesDepois();
    }
    function acoesDepois() {
      const falta = exs.findIndex(e => !reg.ex[e.id]);
      limpar(depois).append(adiante(falta < 0 ? L('Ver o fecho', 'See the wrap-up') : n + 1 < exs.length ? L('Próximo exercício', 'Next exercise') : L('Ir para o que falta', 'Go to what is left'), falta < 0 ? paginas.length - 1 : n + 1 < exs.length ? atual + 1 : falta + 3));
      if (ex.tipo === 'relatorio') depois.append(...copias(ex, p, resp));
    }
    verDicas();
    if (reg.ex[ex.id]) { limpar(saida).append(h('p', { class: 'av-ja' }, L('✓ Você já resolveu este exercício.', '✓ You have already solved this exercise.'))); acoesDepois(); }
    const lateral = fig ? null : fossil(id, fracao(id), 'av-grande');
    return h('section', { class: `av-ex${fig ? ' com-fig' : ''}` },
      h('div', { class: 'av-enunciado' }, h('p', { class: 'sobre' }, L(`Exercício ${n + 1} de ${exs.length}`, `Exercise ${n + 1} of ${exs.length}`)), h('h2', { tabindex: '-1' }, R(ex.titulo)), h('p', { class: 'av-pedido' }, R(ex.pedido(p)))),
      h('div', { class: 'av-mesa' }, form, pistas, saida, depois),
      h('aside', { class: 'av-lado', 'aria-label': L('Figura e consulta', 'Figure and reference') }, fig ? h('div', { class: 'av-vidro' }, fig) : lateral,
        fecharCaixa(L('Rever a ideia', 'Review the idea'), textoIdeia()), fecharCaixa(L('Rever o exemplo resolvido', 'Review the worked example'), h('p', {}, h('b', {}, R(m.exemplo.titulo))), textoExemplo())));
  }
  function copias(ex, p, resp) {
    const texto = () => [`${corrido(tx(m.titulo), getLang())} · Nautilus.math`, ...K.camposDe(ex, p).filter(c => c.t === 'area').flatMap(c => ['', corrido(tx(c.rot), getLang()), resp[c.id]])].join('\n');
    const copiar = h('button', { type: 'button', class: 'btn alt', onclick: async () => { try { await navigator.clipboard.writeText(texto()); copiar.textContent = L('Copiado', 'Copied'); } catch { copiar.textContent = L('Não deu para copiar', 'Could not copy'); } } }, L('Copiar o relatório', 'Copy the report'));
    return [copiar, h('button', { type: 'button', class: 'btn alt', onclick: () => print() }, L('Imprimir', 'Print')), h('div', { class: 'av-impresso', 'aria-hidden': 'true' }, h('h2', {}, tx(m.titulo)), t0(ex, p), K.camposDe(ex, p).filter(c => c.t === 'area').map(c => [h('h3', {}, R(c.rot)), h('p', {}, resp[c.id])]))];
  }
  const t0 = (ex, p) => (ex.tabela ? tabela(ex.tabela(p), {}) : null);
  function fecho() {
    const faltam = exs.filter(e => !reg.ex[e.id]).length, prox = seguinte(C);
    return h('section', { class: 'av-leitura av-fecho' }, h('h2', { tabindex: '-1' }, faltam ? L('Para levar', 'To take away') : L('Fóssil opalizado', 'Fossil opalised')),
      h('div', { class: 'av-fecho-l' }, fossil(id, fracao(id), 'av-grande'), h('div', { class: 'av-corrido' },
        faltam ? h('p', {}, h('b', {}, L(`${faltam === 1 ? 'Falta 1 exercício' : `Faltam ${faltam} exercícios`} para o fóssil ficar inteiro.`, `${faltam} ${faltam === 1 ? 'exercise is' : 'exercises are'} left to complete the fossil.`))) : h('p', {}, h('b', {}, L('Você resolveu todos os exercícios desta missão.', 'You solved every exercise in this mission.'))),
        h('h3', {}, L('Até onde vai', 'How far it goes')), h('p', {}, R(m.fecho.limites)),
        h('h3', {}, L('No trabalho', 'At work')), h('p', {}, R(m.fecho.trabalho)),
        m.fecho.ponte ? [h('h3', {}, L('Para seguir', 'Where to go next')), h('p', {}, R(m.fecho.ponte))] : null,
        h('p', { class: 'av-botoes' }, faltam ? adiante(L('Voltar aos exercícios', 'Back to the exercises'), exs.findIndex(e => !reg.ex[e.id]) + 3) : prox && prox !== id ? h('a', { class: 'btn primario', href: `#/avancado/${prox}` }, L('Próximo fóssil: ', 'Next fossil: '), tx(FOSSEIS[prox].titulo)) : null,
          h('a', { class: 'btn alt', href: '#/avancado' }, L('Voltar à parede', 'Back to the wall'))))));
  }
  ir(atual, false);
  montar(artigo);
  // dicas, retornos e consultas abertas também trazem fórmulas; e o celular pode virar de lado
  const ajustar = () => { vez = 0; caberNaLinha(artigo); };
  let vez = 0; const marcar = () => { vez ||= requestAnimationFrame(ajustar); };
  const olho = new MutationObserver(marcar), regua = new ResizeObserver(marcar);
  olho.observe(artigo, { childList: true, subtree: true }); regua.observe(artigo);
  artigo.addEventListener('toggle', marcar, true); document.fonts?.ready.then(marcar);
  ajustar();
  return () => { guardar(); olho.disconnect(); regua.disconnect(); cancelAnimationFrame(vez); };
}
