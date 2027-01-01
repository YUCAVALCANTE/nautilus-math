// Nautilus.math: tela inicial, no formato dos outros jogos da Code Fauna (Coral, Silk), como um lugar do mar abstrato:
// no alto, o Nautilus com a concha serrada ao meio, dez câmaras (uma por mundo), chamando para a próxima missão;
// depois o painel de bordo (instrumentos de latão: nível, dias seguidos, revisão, meta, conquistas)
// e a descida pela concha, com cada mundo como uma câmara e as missões como pérolas no sifão.
import { t, tx, L } from './i18n.js';
import { h, s, limpar, fala, retrato } from './ui.js';
import * as E from './estado.js';
import { nivel, xp } from './logica.js';
import { quadroDaCamara, instrumento, profundimetro, cronometro, camaraSVG, perolaSVG, vigiarSifao, reagirAoRedor } from './mar.js';
import { andarNoMapa } from './caminho.js';

export const NIVEIS = [
  { xp: 0, pt: 'Primeira câmara', en: 'First chamber' },
  { xp: 60, pt: 'Concha jovem', en: 'Young shell' },
  { xp: 140, pt: 'Espiral crescente', en: 'Growing spiral' },
  { xp: 240, pt: 'Câmara dourada', en: 'Golden chamber' },
  { xp: 340, pt: 'Mar aberto', en: 'Open sea' },
];
export const xpTotal = st => Object.values(st.missoes).reduce((a, r) => a + xp(r), 0);
export function nivelDe(x) {
  let i = 0;
  while (i + 1 < NIVEIS.length && x >= NIVEIS[i + 1].xp) i++;
  return { i, atual: NIVEIS[i], prox: NIVEIS[i + 1] || null };
}
// dias seguidos com atividade, contando hoje ou ontem como ponta
export function sequencia(st) {
  const dias = new Set(st.dias || []);
  let d = E.hoje();
  if (!dias.has(d)) d -= 1;
  let n = 0;
  while (dias.has(d)) { n++; d--; }
  return n;
}
export const minutos = def => 6 + def.etapas.length * 3;

// ---------- a cena: a concha do próprio Nautilus, serrada ao meio, com dez câmaras ----------
// As câmaras seguem a mesma espiral do desenho do bicho (ver ferramentas/generativa.js: r = R·e^(b·θ)). A maior, junto da
// cabeça, é a câmara de moradia, onde ele vive; atrás dela, uma câmara por mundo, da mais nova (10) à mais antiga (1).
// Cada uma mostra o quadro do seu mundo: aceso quando concluído, apagado enquanto não chega a vez.
function cena(C, st) {
  const cx = 300, cy = 196, R0 = 206, b = 0.172, f1 = 112 * Math.PI / 180, G = Math.PI / 180;
  const R = f => R0 * Math.exp(b * (f - f1));
  const P = (f, r) => [cx + Math.cos(f) * r, cy + Math.sin(f) * r];
  const pts = arr => arr.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const feitos = mundoFeito(C, st), atual = mundoAtual(C, st);
  const ini = 38 * G, fim = -300 * G, n = 10;
  const dentroDe = f => Math.max(15, R(f - 2 * Math.PI) * 1.02), foraDe = f => R(f) * .93;
  // septos curvos, como na concha de verdade: a parede avança para a abertura no meio
  const septo = (f, ida) => { const l = []; for (let j = 0; j <= 10; j++) { const u = ida ? j / 10 : 1 - j / 10; l.push(P(f - Math.sin(u * Math.PI) * .13, dentroDe(f) + (foraDe(f) - dentroDe(f)) * u)); } return l; };
  let corpo = '';
  const centros = [];
  for (let k = 0; k < n; k++) {
    const ta = fim + (ini - fim) * k / n, tb = fim + (ini - fim) * (k + 1) / n;
    const fora = [], dentro = [];
    for (let j = 0; j <= 12; j++) { const f = ta + (tb - ta) * j / 12; fora.push(P(f, foraDe(f))); dentro.push(P(f, dentroDe(f))); }
    const contorno = [...septo(ta, true), ...fora, ...septo(tb, false), ...dentro.reverse()];
    const d = 'M' + pts(contorno) + 'Z';
    const mundo = C.mundos[k];
    const feito = feitos.has(mundo.numero), ehAtual = atual === mundo.numero;
    const cls = feito ? 'cm-camara acesa' : ehAtual ? 'cm-camara atual' : 'cm-camara';
    corpo += `<path class="${cls}" d="${d}" fill="${feito ? 'url(#nm-acesa)' : ehAtual ? 'url(#nm-agua)' : '#1b3a5c'}"/>`;
    const xs = contorno.map(p => p[0]), ys = contorno.map(p => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), lx = Math.max(...xs) - x0, ly = Math.max(...ys) - y0;
    corpo += `<clipPath id="nm-cm-${k}"><path d="${d}"/></clipPath><image class="cam-quadro" href="${quadroDaCamara(k + 1)}" x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${lx.toFixed(1)}" height="${ly.toFixed(1)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#nm-cm-${k})" opacity="${feito ? 1 : ehAtual ? .95 : .5}"/>`;
    corpo += `<path d="${d}" fill="none" stroke="#fbf0d8" stroke-width="3.4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#8a5a34" stroke-width=".8" stroke-linejoin="round" opacity=".7"/>`;
    const tm = (ta + tb) / 2 - .09, larg = foraDe(tm) - dentroDe(tm), rm = dentroDe(tm) + larg * .56;
    centros.push(P(tb - .13 * .7, dentroDe(tb) + (foraDe(tb) - dentroDe(tb)) * .3));
    const [x, y] = P(tm, rm), fs = Math.max(13, Math.min(24, larg * .3));
    corpo += `<text x="${x.toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="600" font-family="Cormorant Garamond, Georgia, serif" fill="#FFFAF0" stroke="#0b1830" stroke-width="${(fs * .2).toFixed(1)}" stroke-opacity=".75" paint-order="stroke" stroke-linejoin="round">${mundo.numero}</text>`;
  }
  // os furos do sifão em cada septo
  corpo += centros.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#0f2036" stroke="#f3dca0" stroke-width="1.6"/>`).join('');
  const fig = h('div', { class: 'cena-mar mascote m-nautilus cm-mascote', 'aria-hidden': 'true' });
  const bicho = window.NMMascotes?.svg('nautilus') || '<svg class="m-svg" viewBox="4 62 456 382"><g class="m-corpo"><g class="m-palpebra"></g></g></svg>';
  fig.innerHTML = bicho.replace('nautilus.webp', 'nautilus-serrado.webp').replace('<g class="m-palpebra">', `<g class="cm-camaras">${corpo}</g><g class="m-palpebra">`);
  return fig;
}

function mundoFeito(C, st) {
  const out = new Set();
  for (const m of C.mundos) {
    if (!m.lab) continue;
    const lab = C.labs.find(l => l.id === m.lab);
    if (lab.missoes.every(id => st.missoes[id]?.concluida)) out.add(m.numero);
  }
  return out;
}
function mundoAtual(C, st) {
  const prox = proximaMissao(C, st);
  if (!prox) return null;
  const lab = C.labs.find(l => l.missoes.includes(prox));
  return C.mundos.find(m => m.lab === lab.id)?.numero ?? null;
}
export function proximaMissao(C, st) {
  const ult = st.ultima && C.missoes[st.ultima] && !st.missoes[st.ultima]?.concluida ? st.ultima : null;
  return ult || C.ordem.find(id => !st.missoes[id]?.concluida && E.liberada(C, id)) || null;
}


// ---------- "Começar a jornada": o Nautilus fala da próxima missão, e o botão grande leva até ela ----------
function jornada(C, st, atalhos) {
  const prox = proximaMissao(C, st);
  let balao, botao;
  if (prox) {
    const def = C.missoes[prox];
    const lab = C.labs.find(l => l.missoes.includes(prox));
    const mundo = C.mundos.find(m => m.lab === lab.id);
    const restam = lab.missoes.filter(id => !st.missoes[id]?.concluida).length;
    const emAndamento = (st.missoes[prox]?.passo || 0) > 0;
    const comecou = Object.keys(st.missoes).length > 0;
    balao = [h('p', { class: 'jr-sobre' }, `${L('Mundo', 'World')} ${mundo.numero} · ${tx(mundo.nome)} · ${comecou ? L(`uns ${minutos(def)} min`, `about ${minutos(def)} min`) : L(`1ª pergunta em 1 min · missão de uns ${minutos(def)} min`, `first question in 1 min · mission of about ${minutos(def)} min`)}`),
      h('p', { class: 'jr-titulo' }, tx(def.titulo)),
      h('p', { class: 'jr-falta' }, !comecou
        ? L('Eu guardo uma câmara para cada ideia. Vamos acender a primeira juntos?', 'I keep one chamber for every idea. Shall we light the first one together?')
        : restam === 1 ? L(`Falta só esta missão para acender ${tx(mundo.nome)}.`, `Just this mission left to light up ${tx(mundo.nome)}.`)
          : L(`Faltam ${restam} missões para acender ${tx(mundo.nome)}.`, `${restam} missions left to light up ${tx(mundo.nome)}.`))];
    botao = h('a', { class: 'btn primario largo jornada-btn', href: `#/missao/${prox}` }, h('span', { class: 'jb-icone', 'aria-hidden': 'true' }, '▶'), emAndamento ? L('Continuar de onde parei', 'Continue where I left off') : comecou ? L('Próxima missão', 'Next mission') : L('Começar a jornada', 'Start the journey'));
  } else if (!st.projeto?.concluidoEm) {
    const andamento = !!st.projeto?.problema;
    balao = [h('p', { class: 'jr-sobre' }, L('A câmara mais funda', 'The deepest chamber')), h('p', { class: 'jr-titulo' }, L('As dez câmaras estão acesas!', 'All ten chambers are lit!')), h('p', { class: 'jr-falta' }, L('Falta o projeto final: escolha um problema de geometria, grafos ou otimização e trate-o como um profissional.', 'The final project is left: pick a geometry, graphs or optimisation problem and treat it like a professional.'))];
    botao = h('a', { class: 'btn primario largo jornada-btn', href: '#/projeto' }, h('span', { class: 'jb-icone', 'aria-hidden': 'true' }, '✦'), andamento ? L('Continuar o projeto final', 'Continue the final project') : L('Começar o projeto final', 'Start the final project'));
  } else {
    balao = [h('p', { class: 'jr-titulo' }, L('A concha inteira está acesa!', 'The whole shell is lit!')), h('p', { class: 'jr-falta' }, L('Dez mundos e o projeto final. A revisão do dia mantém tudo fresco.', 'Ten worlds and the final project. The daily review keeps it all fresh.'))];
    botao = h('a', { class: 'btn primario largo jornada-btn', href: '#/certificado' }, h('span', { class: 'jb-icone', 'aria-hidden': 'true' }, '🎓'), L('Ver o certificado', 'See the certificate'));
  }
  const mascote = retrato('nautilus', 'jr-mascote');
  botao.addEventListener('pointerenter', () => window.NMMascotes?.reagir(mascote, 'feliz', 1400));
  botao.addEventListener('focus', () => window.NMMascotes?.reagir(mascote, 'feliz', 1400));
  return h('section', { class: 'jornada', 'aria-labelledby': 'jr-h' },
    h('h2', { id: 'jr-h', class: 'visualmente-oculto' }, L('Sua jornada', 'Your journey')),
    h('div', { class: 'jr-fala' }, mascote, h('div', { class: 'jr-balao' }, ...balao)),
    botao,
    atalhos.length ? h('div', { class: 'jr-atalhos' }, ...atalhos) : null);
}

// ---------- painel de bordo: instrumentos de latão ----------
function painel(C, st, extras) {
  const x = xpTotal(st), nv = nivelDe(x);
  const frac = nv.prox ? (x - nv.atual.xp) / (nv.prox.xp - nv.atual.xp) : 1;
  const feitas = C.ordem.filter(id => st.missoes[id]?.concluida).length;
  const seq = sequencia(st);
  const nivelEl = instrumento({
    classe: 'instr-nivel',
    desenho: profundimetro(frac, nv.i + 1),
    titulo: h('span', {}, h('span', { class: 'nivel-selo' }, L(`Nível ${nv.i + 1}`, `Level ${nv.i + 1}`)), ' ', L(nv.atual.pt, nv.atual.en)),
    valor: `${nv.prox ? `${x}/${nv.prox.xp}` : x} XP · ${L(`${feitas}/${C.ordem.length} missões`, `${feitas}/${C.ordem.length} missions`)}`,
  });
  const moldura = nivelEl.querySelector('.instr-moldura');
  moldura.setAttribute('role', 'progressbar');
  moldura.setAttribute('aria-valuemin', '0'); moldura.setAttribute('aria-valuemax', '100'); moldura.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
  moldura.setAttribute('aria-label', L('Progresso até o próximo nível', 'Progress to the next level'));
  const seqEl = instrumento({
    classe: 'instr-seq', desenho: cronometro(seq),
    titulo: L('Dias seguidos', 'Days in a row'),
    valor: seq ? L(`${seq} ${seq === 1 ? 'dia' : 'dias'} navegando`, `${seq} ${seq === 1 ? 'day' : 'days'} at sea`) : L('Comece hoje', 'Start today'),
  });
  return h('section', { class: 'painel', 'aria-labelledby': 'painel-h' },
    h('h2', { id: 'painel-h', class: 'visualmente-oculto' }, L('Painel de bordo', 'Ship console')),
    h('div', { class: 'instrumentos' }, nivelEl, seqEl, ...extras));
}

// ---------- a descida pela concha ----------
function descida(C, st, statusMissao, bloqueada) {
  const feitos = mundoFeito(C, st);
  const atual = mundoAtual(C, st);
  const corpo = h('div', { class: 'descida-corpo' });
  const sif = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sif.setAttribute('class', 'sifao'); sif.setAttribute('aria-hidden', 'true'); sif.setAttribute('focusable', 'false');
  corpo.append(sif);
  let mascote = null, areaMascote = null;
  const lista = h('ol', { class: 'camaras' }, C.mundos.map((m, k) => {
    const lab = m.lab && C.labs.find(l => l.id === m.lab);
    const feitas = lab ? lab.missoes.filter(id => st.missoes[id]?.concluida).length : 0;
    const total = lab ? lab.missoes.length : 0;
    const estado = !lab ? 'selada' : feitos.has(m.numero) ? 'acesa' : (atual === m.numero || (atual == null && k === 0)) ? 'atual' : 'aberta';
    const li = h('li', { class: `mundo-item ${estado} ${lab ? '' : 'futuro'} ${estado === 'acesa' ? 'aceso' : ''} ${k % 2 ? 'par' : 'impar'}`, id: `mundo-${m.numero}` });
    li.style.setProperty('--k', String(k));
    const arte = h('div', { class: 'cam-arte' }, camaraSVG(estado, m.numero));
    const prof = h('span', { class: 'cam-prof', 'aria-hidden': 'true' }, `−${(k + 1) * 40} m`);
    const titulo = h('h3', { class: 'mundo-nome' }, h('span', { class: 'visualmente-oculto' }, L(`Mundo ${m.numero}: `, `World ${m.numero}: `)), tx(m.nome));
    const sub = h('p', { class: 'mundo-sub' }, tx(m.competencia),
      lab ? ` · ${L(`${feitas}/${total} missões`, `${feitas}/${total} missions`)}` : null,
      estado === 'acesa' ? h('span', { class: 'mundo-selo ok' }, ' · ✓ ', L('Acesa', 'Lit')) : null,
      !lab ? h('span', { class: 'mundo-selo breve' }, ' · ', L('Em breve', 'Coming soon')) : null);
    const texto = h('div', { class: 'cam-texto' }, titulo, sub);
    if (lab) {
      texto.append(h('ol', { class: 'perolas', 'aria-label': L(`Missões de ${tx(m.nome)}`, `${tx(m.nome)} missions`) }, lab.missoes.map(id => {
        const trava = bloqueada(id);
        const stt = statusMissao(id);
        const def = C.missoes[id];
        const est = trava ? 'bloqueada' : st.missoes[id]?.concluida ? 'concluida' : stt.classe === 'andamento' ? 'andamento' : 'nova';
        const conteudo = [perolaSVG(est),
          h('span', { class: 'no-texto' }, h('b', {}, tx(def.titulo)), h('span', { class: 'ml-status' }, trava ? L('Bloqueada · conclua a anterior', 'Locked · finish the previous one') : `${stt.texto} · ${L(`uns ${minutos(def)} min`, `about ${minutos(def)} min`)}`))];
        return h('li', {}, trava
          ? h('div', { class: 'missao-link bloqueada', 'aria-disabled': 'true' }, ...conteudo)
          : h('a', { class: `missao-link ${stt.classe}`, href: `#/missao/${id}` }, ...conteudo));
      })));
      if (estado === 'atual') {
        texto.append(h('p', { class: 'cam-fala' }, tx(lab.resumo)));
        mascote = retrato('nautilus', 'desc-mascote');
        areaMascote = li;
        arte.append(h('span', { class: 'marco-anda', 'aria-hidden': 'true' }, mascote)); // quem nada pela concha até a câmara da vez
      }
    } else {
      texto.append(h('p', { class: 'cam-futuro' }, tx(m.missao), ' ', L('Esta câmara ainda está selada: chega numa próxima versão, sem custo.', 'This chamber is still sealed: it arrives in a future version, at no cost.')));
    }
    arte.append(prof);
    li.append(arte, texto);
    return li;
  }));
  corpo.append(lista);
  // a câmara mais funda: o projeto final
  {
    const todas = C.ordem.every(id => st.missoes[id]?.concluida), feito = !!st.projeto?.concluidoEm;
    const est = feito ? 'acesa' : todas ? 'atual' : 'selada';
    const arte = h('div', { class: 'cam-arte' }, camaraSVG(est, '✦'), h('span', { class: 'cam-prof', 'aria-hidden': 'true' }, '−440 m'));
    const texto = h('div', { class: 'cam-texto' },
      h('h3', { class: 'mundo-nome' }, L('Projeto final', 'Final project')),
      h('p', { class: 'mundo-sub' }, L('Geometria, grafos ou otimização, com relatório', 'Geometry, graphs or optimisation, with a report'),
        feito ? h('span', { class: 'mundo-selo ok' }, ' · ✓ ', L('Concluído', 'Complete')) : null),
      todas || feito
        ? h('a', { class: `missao-link ${feito ? 'concluida' : 'nova'} projeto-link`, href: '#/projeto' }, perolaSVG(feito ? 'concluida' : 'nova'),
          h('span', { class: 'no-texto' }, h('b', {}, feito ? L('Ver o relatório', 'See the report') : st.projeto?.problema ? L('Continuar o projeto', 'Continue the project') : L('Escolher o problema', 'Choose the problem')), h('span', { class: 'ml-status' }, L('a câmara mais funda', 'the deepest chamber'))))
        : h('p', { class: 'cam-futuro' }, L('Abre quando as 20 missões estiverem concluídas.', 'Opens once all 20 missions are complete.')));
    const li = h('div', { class: `projeto-camara mundo-item ${est} ${lista.children.length % 2 ? 'par' : 'impar'}`, id: 'projeto-final' }, arte, texto);
    li.style.setProperty('--k', String(lista.children.length));
    corpo.append(li);
  }
  if (areaMascote) reagirAoRedor(areaMascote, mascote);
  const parar = vigiarSifao(corpo);
  return { el: h('section', { class: 'descida', 'aria-labelledby': 'desc-h' },
    h('div', { class: 'descida-cab' },
      h('p', { class: 'sobre' }, L(`${feitos.size} de 10 câmaras acesas`, `${feitos.size} of 10 chambers lit`)),
      h('h2', { id: 'desc-h', class: 'mundos-h' }, L('A descida pela concha', 'The dive through the shell')),
      h('p', { class: 'lead' }, L('Cada mundo é uma câmara da concha, e a espiral cresce a cada um. As missões são as pérolas do caminho; no fundo, a câmara do projeto final.', 'Each world is a chamber of the shell, and the spiral grows with each one. Missions are the pearls along the way; at the bottom, the final project chamber.'))),
    corpo), parar };
}

export function telaInicio(C, raiz, { statusMissao, atalhos, instrumentos, depois }) {
  const st = E.estado();
  const feitos = mundoFeito(C, st).size;
  const bloqueada = id => !E.liberada(C, id);
  const d = descida(C, st, statusMissao, bloqueada);
  limpar(raiz).append(h('article', { class: 'mapa-jogo' },
    h('div', { class: 'heroi-mar envelope' },
      h('div', { class: 'hm-texto' },
        h('p', { class: 'sobre' }, L('O mar abstrato', 'The abstract sea'), ' · ', L(`${feitos} de 10 câmaras acesas`, `${feitos} of 10 chambers lit`)),
        h('h1', { tabindex: '-1' }, L('Para onde vamos navegar?', 'Where shall we sail?')),
        jornada(C, st, atalhos.filter(Boolean))),
      h('figure', { class: 'hm-cena' }, cena(C, st), h('figcaption', { class: 'visualmente-oculto' }, L(`A concha com dez câmaras, ${feitos} acesas`, `The shell with ten chambers, ${feitos} lit`)))),
    h('div', { class: 'envelope' }, painel(C, st, instrumentos), d.el, ...depois)));
  // o Nautilus da cena também reage ao botão
  const cm = raiz.querySelector('.cm-mascote'), bt = raiz.querySelector('.jornada-btn');
  if (cm && bt) ['pointerenter', 'focus'].forEach(ev => bt.addEventListener(ev, () => window.NMMascotes?.reagir(cm, 'feliz', 1400)));
  andarNoMapa(raiz.querySelector('.descida .marco-anda'), [...raiz.querySelectorAll('.descida .mundo-item[id^="mundo-"]')].map(el => ({ id: el.id.slice(6), el: el.querySelector('.cam-arte') })), String(mundoAtual(C, st)), { olha: -1 });
  return d.parar;
}
