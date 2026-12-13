// Nautilus.math: tela inicial no formato dos outros jogos da Code Fauna (Coral, Silk):
// cena viva (a concha com dez câmaras, uma por mundo, que se acendem conforme você avança) + cartão
// "Começar a jornada" com nível, XP e atalhos; depois os dez mundos, com os futuros como "em breve".
import { t, tx, L } from './i18n.js';
import { h, s, limpar, fala, retrato } from './ui.js';
import * as E from './estado.js';
import { nivel, xp } from './logica.js';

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

// ---------- a cena: concha em corte, dez câmaras numa espiral logarítmica ----------
function cena(C, st) {
  const W = 420, H = 300, cx = 268, cy = 146, b = 0.2;
  // a abertura da concha fica virada para a esquerda, onde o Nautilus sai nadando
  const voltas = 1.3, th1 = 2 * Math.PI * 3 + Math.PI, th0 = th1 - 2 * Math.PI * voltas;
  const a = 146 / Math.exp(b * th1);
  const R = th => a * Math.exp(b * th);
  const P = (th, r = R(th)) => [cx + Math.cos(th) * r, cy + Math.sin(th) * r];
  const n = 10;
  const pts = arr => arr.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const feitos = mundoFeito(C, st);
  const atual = mundoAtual(C, st);
  const svg = s('svg', { class: 'cena-mar', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' });
  let defs = '<defs><radialGradient id="cm-fundo" cx="0.6" cy="0.45" r="0.75"><stop offset="0" stop-color="#25446d"/><stop offset="1" stop-color="#101d33"/></radialGradient>' +
    '<linearGradient id="cm-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DCA0"/><stop offset="1" stop-color="#C19C55"/></linearGradient>' +
    '<linearGradient id="cm-vazio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c4a72"/><stop offset="1" stop-color="#1c3150"/></linearGradient></defs>';
  let corpo = `<rect width="${W}" height="${H}" rx="18" fill="url(#cm-fundo)"/>`;
  // raios de luz e partículas (símbolos matemáticos que sobem devagar)
  corpo += '<g class="cm-luz" fill="#fff" opacity="0.05"><path d="M60 0 L120 0 L40 300 L-20 300Z"/><path d="M190 0 L230 0 L170 300 L130 300Z"/></g>';
  const simbolos = ['∪', '∩', '→', 'Σ', 'π', '∞', '√', 'Δ'];
  corpo += '<g class="cm-simbolos" fill="#E8C46A" font-family="serif">' + simbolos.map((c, i) =>
    `<text class="cm-s cm-s${i}" x="${20 + i * 50}" y="${280 - (i % 3) * 30}" font-size="${12 + (i % 3) * 4}" opacity="0.35">${c}</text>`).join('') + '</g>';
  // câmaras
  for (let k = 0; k < n; k++) {
    const ta = th0 + (th1 - th0) * k / n, tb = th0 + (th1 - th0) * (k + 1) / n;
    const fora = [], dentro = [];
    for (let j = 0; j <= 8; j++) { const th = ta + (tb - ta) * j / 8; fora.push(P(th)); dentro.push(P(th, R(th - 2 * Math.PI))); }
    const d = 'M' + pts(fora) + ' L' + pts(dentro.reverse()) + 'Z';
    const mundo = C.mundos[k];
    const feito = feitos.has(mundo.numero), ehAtual = atual === mundo.numero, futuro = !mundo.lab;
    const cls = feito ? 'cm-camara acesa' : ehAtual ? 'cm-camara atual' : futuro ? 'cm-camara futura' : 'cm-camara';
    const fill = feito ? 'url(#cm-ouro)' : 'url(#cm-vazio)';
    corpo += `<path class="${cls}" d="${d}" fill="${fill}" stroke="#E8D5A8" stroke-opacity="${futuro ? 0.25 : 0.6}" stroke-width="1.6"/>`;
    const tm = (ta + tb) / 2, rm = (R(tm) + R(tm - 2 * Math.PI)) / 2;
    const [x, y] = P(tm, rm);
    const fs = Math.max(8, Math.min(16, (R(tm) - R(tm - 2 * Math.PI)) * 0.42));
    corpo += `<text x="${x.toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="700" font-family="Manrope, sans-serif" fill="${feito ? '#4a3510' : futuro ? '#8aa0bd' : '#F5F0DE'}" opacity="${futuro ? 0.6 : 1}">${mundo.numero}</text>`;
  }
  // borda da concha
  const borda = [];
  for (let j = 0; j <= 160; j++) borda.push(P(th0 - 2 * Math.PI + (th1 - th0 + 2 * Math.PI) * j / 160));
  corpo += `<path d="M${pts(borda)}" fill="none" stroke="#E8C46A" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`;
  corpo += `<path d="M${pts([P(th1), P(th1, R(th1 - 2 * Math.PI))])}" stroke="#E8C46A" stroke-width="2.4" opacity="0.9"/>`;
  svg.innerHTML = defs + corpo;
  // o Nautilus nada na abertura da concha
  const m = window.NMMascotes?.svg('nautilus');
  if (m) {
    const g = s('g', { class: 'mascote m-nautilus cm-mascote' });
    g.innerHTML = m.replace('<svg class="m-svg"', `<svg class="m-svg" x="-6" y="96" width="156" height="144"`);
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

// ---------- cartão "Começar a jornada" ----------
function cartaoJornada(C, st, extras) {
  const prox = proximaMissao(C, st);
  const x = xpTotal(st), nv = nivelDe(x);
  const feitas = C.ordem.filter(id => st.missoes[id]?.concluida).length;
  const pct = nv.prox ? (x - nv.atual.xp) / (nv.prox.xp - nv.atual.xp) * 100 : 100;
  const barra = h('div', { class: 'nivel-barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(pct)), 'aria-label': L('Progresso até o próximo nível', 'Progress to the next level') }, h('span', {}));
  barra.firstChild.style.width = Math.round(pct) + '%';
  let balao, botao;
  if (prox) {
    const def = C.missoes[prox];
    const lab = C.labs.find(l => l.missoes.includes(prox));
    const mundo = C.mundos.find(m => m.lab === lab.id);
    const restam = lab.missoes.filter(id => !st.missoes[id]?.concluida).length;
    const emAndamento = (st.missoes[prox]?.passo || 0) > 0;
    balao = [h('p', { class: 'jr-sobre' }, `${L('Mundo', 'World')} ${mundo.numero} · ${tx(mundo.nome)} · ${L(`uns ${minutos(def)} min`, `about ${minutos(def)} min`)}`),
      h('p', { class: 'jr-titulo' }, tx(def.titulo)),
      h('p', { class: 'jr-falta' }, restam === 1 ? L(`Falta só esta missão para acender ${tx(mundo.nome)}.`, `Just this mission left to light up ${tx(mundo.nome)}.`) : L(`Faltam ${restam} missões para acender ${tx(mundo.nome)}.`, `${restam} missions left to light up ${tx(mundo.nome)}.`))];
    const comecou = Object.keys(st.missoes).length > 0;
    botao = h('a', { class: 'btn primario largo jornada-btn', href: `#/missao/${prox}` }, '▶ ', emAndamento ? L('Continuar de onde parei', 'Continue where I left off') : comecou ? L('Próxima missão', 'Next mission') : L('Começar a jornada', 'Start the journey'));
  } else {
    balao = [h('p', { class: 'jr-titulo' }, L('Os três laboratórios estão acesos!', 'All three labs are lit!')), h('p', { class: 'jr-falta' }, L('Os próximos mundos chegam aos poucos. Enquanto isso, a revisão mantém tudo fresco.', 'The next worlds arrive gradually. Meanwhile, the review keeps it all fresh.'))];
    botao = h('a', { class: 'btn primario largo jornada-btn', href: '#/certificado' }, '🎓 ', L('Ver o certificado', 'See the certificate'));
  }
  return h('section', { class: 'jornada', 'aria-labelledby': 'jr-h' },
    h('h2', { id: 'jr-h', class: 'visualmente-oculto' }, L('Sua jornada', 'Your journey')),
    h('div', { class: 'jr-fala' }, retrato('nautilus', 'jr-mascote'), h('div', { class: 'jr-balao' }, ...balao)),
    botao,
    h('div', { class: 'jr-nivel' }, h('span', { class: 'nivel-selo' }, L(`Nível ${nv.i + 1}`, `Level ${nv.i + 1}`)), h('b', {}, L(nv.atual.pt, nv.atual.en))),
    barra,
    h('p', { class: 'jr-numeros' }, nv.prox ? `${x}/${nv.prox.xp} XP` : `${x} XP`, ' · ', L(`${feitas}/${C.ordem.length} missões`, `${feitas}/${C.ordem.length} missions`)),
    h('div', { class: 'jr-atalhos' }, ...extras.filter(Boolean)));
}

// ---------- os dez mundos ----------
function listaMundos(C, st, statusMissao, bloqueada) {
  const atual = mundoAtual(C, st);
  return h('ol', { class: 'mundos-lista' }, C.mundos.map(m => {
    const lab = m.lab && C.labs.find(l => l.id === m.lab);
    const feitas = lab ? lab.missoes.filter(id => st.missoes[id]?.concluida).length : 0;
    const total = lab ? lab.missoes.length : 0;
    const aberto = lab && (atual === m.numero || (atual == null && m.numero === 1));
    const cab = h('summary', { class: 'mundo-cab' },
      h('span', { class: 'mundo-num', 'aria-hidden': 'true' }, String(m.numero).padStart(2, '0')),
      h('span', { class: 'mundo-tit' },
        h('span', { class: 'mundo-nome' }, h('span', { class: 'visualmente-oculto' }, L(`Mundo ${m.numero}: `, `World ${m.numero}: `)), tx(m.nome)),
        h('span', { class: 'mundo-sub' }, lab ? `${tx(m.competencia)} · ${L(`${feitas}/${total} missões`, `${feitas}/${total} missions`)}` : tx(m.competencia)),
        lab ? (() => { const bb = h('span', { class: 'mundo-barra', 'aria-hidden': 'true' }, h('span', {})); bb.firstChild.style.width = (total ? feitas / total * 100 : 0) + '%'; return bb; })() : null),
      lab ? (feitas === total ? h('span', { class: 'mundo-selo ok' }, '✓ ', L('Acesa', 'Lit')) : null) : h('span', { class: 'mundo-selo breve' }, L('Em breve', 'Coming soon')));
    const det = h('details', { class: `mundo-item ${lab ? '' : 'futuro'} ${feitas === total && lab ? 'aceso' : ''}`, id: `mundo-${m.numero}` }, cab);
    if (aberto) det.open = true;
    if (lab) {
      det.append(h('div', { class: 'mundo-corpo' },
        fala('nautilus', h('p', {}, tx(lab.resumo))),
        h('ol', { class: 'trilha' }, lab.missoes.map((id, k) => {
          const trava = bloqueada(id);
          const stt = statusMissao(id);
          const def = C.missoes[id];
          const icone = trava ? '🔒' : st.missoes[id]?.concluida ? '✓' : '▶';
          const conteudo = [h('span', { class: 'no-icone', 'aria-hidden': 'true' }, icone),
            h('span', { class: 'no-texto' }, h('b', {}, tx(def.titulo)), h('span', { class: 'ml-status' }, trava ? L('Bloqueada · conclua a anterior', 'Locked · finish the previous one') : `${stt.texto} · ${L(`uns ${minutos(def)} min`, `about ${minutos(def)} min`)}`))];
          return h('li', { class: `no ${k % 2 ? 'dir' : 'esq'}` }, trava
            ? h('div', { class: 'missao-link bloqueada', 'aria-disabled': 'true' }, ...conteudo)
            : h('a', { class: `missao-link ${stt.classe}`, href: `#/missao/${id}` }, ...conteudo));
        }))));
    } else {
      det.append(h('div', { class: 'mundo-corpo' },
        h('dl', { class: 'mundo-dl' }, h('div', {}, h('dt', {}, L('Missão', 'Mission')), h('dd', {}, tx(m.missao))), h('div', {}, h('dt', {}, L('Domínio', 'Mastery')), h('dd', {}, tx(m.dominio)))),
        h('p', { class: 'small' }, L('Este mundo ainda está sendo construído. Ele chega numa próxima versão, sem custo.', 'This world is still being built. It arrives in a future version, at no cost.'))));
    }
    return h('li', {}, det);
  }));
}

export function telaInicio(C, raiz, { statusMissao, extrasMapa, depois }) {
  const st = E.estado();
  const feitos = mundoFeito(C, st).size;
  const bloqueada = id => !E.liberada(C, id);
  limpar(raiz).append(h('article', { class: 'mapa-jogo envelope' },
    h('h1', { class: 'visualmente-oculto', tabindex: '-1' }, L('Para onde vamos navegar?', 'Where shall we sail?')),
    h('div', { class: 'heroi-jogo' },
      h('figure', { class: 'cena-cartao' }, cena(C, st),
        h('figcaption', {}, h('b', {}, L('O mar abstrato', 'The abstract sea')), ' · ', L(`${feitos} de 10 câmaras acesas`, `${feitos} of 10 chambers lit`))),
      cartaoJornada(C, st, extrasMapa)),
    ...depois.before,
    h('h2', { class: 'mundos-h' }, L('Os dez mundos', 'The ten worlds')),
    listaMundos(C, st, statusMissao, bloqueada),
    ...depois.after));
}
