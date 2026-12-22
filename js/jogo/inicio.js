// Nautilus.math: tela inicial, no formato dos outros jogos da Code Fauna (Coral, Silk), como um lugar do mar abstrato:
// no alto, a concha serrada ao meio com dez câmaras (uma por mundo) e o Nautilus chamando para a próxima missão;
// depois o painel de bordo (instrumentos de latão: nível, dias seguidos, revisão, meta, conquistas)
// e a descida pela concha, com cada mundo como uma câmara e as missões como pérolas no sifão.
import { t, tx, L } from './i18n.js';
import { h, s, limpar, fala, retrato } from './ui.js';
import * as E from './estado.js';
import { nivel, xp } from './logica.js';
import { instrumento, profundimetro, cronometro, camaraSVG, perolaSVG, vigiarSifao, reagirAoRedor } from './mar.js';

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

// ---------- a cena: a concha serrada ao meio, dez câmaras numa espiral logarítmica ----------
// As câmaras acendem em nácar conforme os mundos são concluídos; a atual brilha como água iluminada; as futuras
// ficam escuras. O sifão (o tubo de verdade que liga as câmaras do náutilo) atravessa todas. O Nautilus nada na abertura.
function cena(C, st) {
  const W = 440, H = 330, cx = 282, cy = 160, b = 0.2;
  const voltas = 1.3, th1 = 2 * Math.PI * 3 + Math.PI, th0 = th1 - 2 * Math.PI * voltas;
  const a = 150 / Math.exp(b * th1);
  const R = th => a * Math.exp(b * th);
  const P = (th, r = R(th)) => [cx + Math.cos(th) * r, cy + Math.sin(th) * r];
  const n = 10;
  const pts = arr => arr.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const feitos = mundoFeito(C, st);
  const atual = mundoAtual(C, st);
  const svg = s('svg', { class: 'cena-mar', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' });
  let corpo = '<g class="cm-luz"><path d="M150 -10 L210 -10 L120 340 L40 340Z"/><path d="M260 -10 L292 -10 L246 340 L196 340Z"/><path d="M360 -10 L380 -10 L360 340 L330 340Z"/></g>';
  // sombra suave sob a concha
  corpo += `<ellipse cx="${cx - 10}" cy="${cy + 150}" rx="140" ry="12" fill="#000" opacity=".22"/>`;
  // parede externa da concha (faixa creme com listras de tigre do lado de fora)
  const voltaExt = th => R(th) * 1.075;
  const ext = [], int_ = [];
  for (let j = 0; j <= 120; j++) { const th = th1 - 2 * Math.PI + 2 * Math.PI * j / 120; ext.push(P(th, voltaExt(th))); int_.push(P(th)); }
  corpo += `<path d="M${pts(ext)} L${pts(int_.slice().reverse())}Z" fill="#f3e6c8" stroke="#7a5c24" stroke-width="1.4"/>`;
  for (let k = 0; k < 16; k++) {
    const th = th1 - 2 * Math.PI + .25 + k * .33;
    if (th > th1 - .9) break;
    const [x1, y1] = P(th, R(th) * 1.0), [x2, y2] = P(th - .12, voltaExt(th) + 1);
    corpo += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#b05a30" stroke-width="${(3 + (k % 3)).toFixed(1)}" stroke-linecap="round" opacity=".8"/>`;
  }
  // miolo: as voltas mais antigas, pequenas e escuras
  for (let k = 0; k < 9; k++) {
    const ta = th0 - 2 * Math.PI + 2 * Math.PI * k / 9, tb = ta + 2 * Math.PI / 9;
    const fora = [], dentro = [];
    for (let j = 0; j <= 6; j++) { const th = ta + (tb - ta) * j / 6; fora.push(P(th)); dentro.push(P(th, R(th - 2 * Math.PI))); }
    corpo += `<path d="M${pts(fora)} L${pts(dentro.reverse())}Z" fill="#d9c7a6" stroke="#9a7a45" stroke-width=".8" opacity=".9"/>`;
  }
  // câmaras dos dez mundos
  const centros = [];
  for (let k = 0; k < n; k++) {
    const ta = th0 + (th1 - th0) * k / n, tb = th0 + (th1 - th0) * (k + 1) / n;
    const fora = [], dentro = [];
    for (let j = 0; j <= 10; j++) { const th = ta + (tb - ta) * j / 10; fora.push(P(th)); dentro.push(P(th, R(th - 2 * Math.PI))); }
    const d = 'M' + pts(fora) + ' L' + pts(dentro.reverse()) + 'Z';
    const mundo = C.mundos[k];
    const feito = feitos.has(mundo.numero), ehAtual = atual === mundo.numero, futuro = !mundo.lab;
    const cls = feito ? 'cm-camara acesa' : ehAtual ? 'cm-camara atual' : futuro ? 'cm-camara futura' : 'cm-camara';
    const fill = feito ? 'url(#nm-nacar)' : ehAtual ? 'url(#nm-agua)' : futuro ? 'url(#nm-selada)' : 'url(#nm-agua)';
    corpo += `<path class="${cls}" d="${d}" fill="${fill}" stroke="${feito ? '#9a7a45' : '#c9b58c'}" stroke-opacity="${futuro ? 0.35 : 0.9}" stroke-width="1.6" stroke-linejoin="round"/>`;
    const tm = (ta + tb) / 2, rm = (R(tm) + R(tm - 2 * Math.PI)) / 2;
    const [x, y] = P(tm, rm);
    centros.push(P(ta, rm - (R(tm) - R(tm - 2 * Math.PI)) * .18));
    const fs = Math.max(8, Math.min(18, (R(tm) - R(tm - 2 * Math.PI)) * 0.4));
    corpo += `<text x="${x.toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="600" font-family="Cormorant Garamond, Georgia, serif" fill="${feito ? '#5a4116' : futuro ? '#4d6382' : '#F5F0DE'}">${mundo.numero}</text>`;
  }
  // sifão
  corpo += `<path d="M${pts(centros)}" fill="none" stroke="#7a5c24" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>`;
  corpo += centros.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#f3dca0" stroke="#7a5c24" stroke-width=".8"/>`).join('');
  // brilho do nácar na borda
  const brilho = [];
  for (let j = 0; j <= 40; j++) brilho.push(P(th1 - 2 * Math.PI + 1.2 + j * .045, R(th1 - 2 * Math.PI + 1.2 + j * .045) * 1.04));
  corpo += `<path d="M${pts(brilho)}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
  corpo += `<path d="M${pts([P(th1, voltaExt(th1)), P(th1, R(th1 - 2 * Math.PI))])}" stroke="#7a5c24" stroke-width="2"/>`;
  // bolhas que sobem da abertura
  corpo += '<g class="cm-bolhas" fill="none" stroke="#dff0f5" stroke-width="1.3">' + [[96, 120, 5], [110, 96, 3.4], [88, 76, 2.4], [104, 52, 4], [92, 30, 2]].map(([x, y, r], i) => `<circle class="cm-b cm-b${i}" cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>';
  svg.innerHTML = corpo;
  // o Nautilus sai nadando da abertura da concha
  const m = window.NMMascotes?.svg('nautilus');
  if (m) {
    const g = s('g', { class: 'mascote m-nautilus cm-mascote' });
    g.innerHTML = m.replace('<svg class="m-svg"', '<svg class="m-svg" x="-4" y="112" width="178" height="164"');
    svg.append(g);
  }
  return svg;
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
    balao = [h('p', { class: 'jr-sobre' }, `${L('Mundo', 'World')} ${mundo.numero} · ${tx(mundo.nome)} · ${L(`uns ${minutos(def)} min`, `about ${minutos(def)} min`)}`),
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
        arte.append(mascote);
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
  return d.parar;
}
