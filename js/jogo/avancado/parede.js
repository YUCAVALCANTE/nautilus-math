// Nautilus.math · nível avançado: a parede dos amonites, o paredão de rocha abaixo da câmara mais funda.
// Sete camadas de sedimento, da mais recente à mais antiga, e um amonite de verdade para cada missão. O fóssil começa em pedra
// e ganha a cor da amolita, volta por volta, conforme os exercícios são resolvidos.
import { tx, L } from '../i18n.js';
import { h, limpar } from '../ui.js';
import * as E from '../estado.js';
import { CAMADAS, FOSSEIS, ORDEM } from '../../../conteudo/avancado/indice.js';

export const TOTAL = ORDEM.length;
export const camadaDe = id => CAMADAS.findIndex(c => c.missoes.includes(id));
const feitas = m => Object.keys(m?.ex || {}).length;
export const prontas = (st = E.estado()) => ORDEM.filter(id => st.avancado?.[id]?.concluidaEm).length;

// O que falta para o fóssil abrir: null quando já dá para entrar. Quem já começou nunca perde o acesso.
export function falta(C, id, st = E.estado()) {
  const { mundo } = FOSSEIS[id];
  if (feitas(st.avancado?.[id]) || st.avancado?.[id]?.concluidaEm) return null;
  const alvo = C.mundos.filter(m => m.lab && (mundo > 10 || m.numero === mundo));
  const abertas = alvo.flatMap(m => C.labs.find(l => l.id === m.lab).missoes).filter(x => !st.missoes[x]?.concluida);
  return abertas.length ? { n: abertas.length, mundo: mundo > 10 ? null : alvo[0], proxima: abertas.find(x => E.liberada(C, x)) } : null;
}
export function textoFalta(f) {
  const n = f.n;
  if (!f.mundo) return L(`Abre com os dez mundos acesos (${n === 1 ? 'falta 1 missão' : `faltam ${n} missões`})`, `Opens once all ten worlds are lit (${n} ${n === 1 ? 'mission' : 'missions'} left)`);
  return L(`Abre quando você acender ${tx(f.mundo.nome)} (${n === 1 ? 'falta 1 missão' : `faltam ${n} missões`})`, `Opens when you light up ${tx(f.mundo.nome)} (${n} ${n === 1 ? 'mission' : 'missions'} left)`);
}

// O fóssil: a pedra e, por cima, a mesma concha opalizada, revelada em volta do umbigo conforme a fração resolvida.
export function fossil(id, fracao, classe = '') {
  const { arte } = FOSSEIS[id], src = s => `img/generativa/amonite-${arte}${s}.webp`;
  const cor = h('img', { class: 'fo-cor', src: src('-opala'), alt: '', width: 360, height: 360, loading: 'lazy', decoding: 'async' });
  const el = h('span', { class: `fossil fo-${arte} ${classe}`, 'aria-hidden': 'true' },
    h('img', { class: 'fo-pedra', src: src(''), alt: '', width: 360, height: 360, loading: 'lazy', decoding: 'async' }), cor);
  el.revelar = f => {
    const g = Math.round(f * 360), fim = Math.min(360, g + 24);
    cor.style.opacity = f > 0 ? '1' : '0';
    const m = f >= 1 ? 'none' : `conic-gradient(from 200deg, #000 ${Math.max(0, g - 14)}deg, transparent ${fim}deg)`;
    cor.style.webkitMaskImage = m; cor.style.maskImage = m;
    el.classList.toggle('opalizado', f >= 1);
  };
  el.revelar(fracao);
  return el;
}
export const fracao = (id, st = E.estado()) => (st.avancado?.[id]?.concluidaEm ? 1 : Math.min(1, feitas(st.avancado?.[id]) / FOSSEIS[id].n));

// a missão que o botão grande abre: a que está pela metade, ou a primeira já aberta
export function seguinte(C, st = E.estado()) {
  const livres = ORDEM.filter(id => !falta(C, id, st) && !st.avancado?.[id]?.concluidaEm);
  return livres.find(id => feitas(st.avancado?.[id])) || livres[0] || null;
}

function estadoTexto(C, id, st) {
  const m = st.avancado?.[id], f = falta(C, id, st), F = FOSSEIS[id];
  if (m?.concluidaEm) return { classe: 'pronto', texto: L('✓ Opalizado', '✓ Opalised') };
  if (f) return { classe: 'fechado', texto: textoFalta(f) };
  if (feitas(m)) return { classe: 'andamento', texto: L(`${feitas(m)} de ${F.n} exercícios`, `${feitas(m)} of ${F.n} exercises`) };
  return { classe: 'aberto', texto: L(`${F.n} exercícios · uns\u00a0${F.minutos}\u00a0min`, `${F.n} exercises · about\u00a0${F.minutos}\u00a0min`) };
}

// selo do nível avançado: a concha do Manticoceras num aro de latão, aceso só com as 14
export function selo(n) {
  return h('div', { class: `av-selo${n >= TOTAL ? ' ganho' : ''}` }, fossil('av-projeto', n / TOTAL, 'fo-selo'),
    h('p', {}, h('b', {}, L('Selo do nível avançado', 'Advanced level badge')), h('span', {}, n >= TOTAL ? L('Você opalizou a parede inteira.', 'You opalised the whole wall.') : L(`${n} de ${TOTAL} fósseis opalizados`, `${n} of ${TOTAL} fossils opalised`))));
}

export function telaParede(C, raiz) {
  const st = E.estado(), n = prontas(st), prox = seguinte(C, st);
  const nautilus = h('div', { class: 'pa-nautilus mascote m-nautilus', 'aria-hidden': 'true' });
  nautilus.innerHTML = window.NMMascotes?.svg('nautilus') || '';
  limpar(raiz).append(h('article', { class: 'parede' },
    h('header', { class: 'pa-topo envelope' },
      h('div', { class: 'pa-texto' },
        h('p', { class: 'sobre' }, L('Nível avançado', 'Advanced level'), ' · ', L(`${n} de ${TOTAL} fósseis`, `${n} of ${TOTAL} fossils`)),
        h('h1', { tabindex: '-1' }, L('A parede dos amonites', 'The ammonite wall')),
        h('p', { class: 'lead' }, L('Abaixo da última câmara há um paredão com centenas de milhões de anos. Cada amonite, parente extinto do Nautilus, guarda uma missão de matemática para fazer no papel e responder com as suas contas.', 'Below the last chamber stands a wall hundreds of millions of years old. Each ammonite, an extinct relative of the Nautilus, keeps a maths mission to work out on paper and answer with your own calculations.')),
        h('p', { class: 'pa-acoes' },
          prox ? h('a', { class: 'btn primario', href: `#/avancado/${prox}` }, n || feitas(st.avancado?.[prox]) ? L('Continuar: ', 'Continue: ') : L('Começar: ', 'Start: '), tx(FOSSEIS[prox].titulo)) : null,
          h('a', { class: prox ? 'pa-volta' : 'btn alt', href: '#/mapa' }, L('Voltar à concha', 'Back to the shell')))),
      nautilus),
    h('div', { class: 'pa-rocha' }, CAMADAS.map((c, k) => h('section', { class: `estrato e${k + 1} ${k % 2 ? 'dir' : 'esq'}`, 'aria-labelledby': `est-${c.id}` },
      h('div', { class: 'est-dentro envelope' },
        h('div', { class: 'est-cab' }, h('h2', { id: `est-${c.id}` }, tx(c.nome)), h('p', {}, tx(c.era).split(' · ').flatMap((x, i) => [i ? ' ' : null, h('span', {}, x)]))),
        h('ul', { class: `est-fosseis q${c.missoes.length}` }, c.missoes.map(id => {
          const F = FOSSEIS[id], e = estadoTexto(C, id, st);
          const dentro = [fossil(id, fracao(id, st)), h('span', { class: 'fo-texto' }, h('b', {}, tx(F.titulo)), h('i', { lang: 'la' }, F.especie), h('span', { class: 'fo-estado' }, e.texto))];
          return h('li', {}, e.classe === 'fechado' ? h('div', { class: 'fo-link fechado' }, dentro) : h('a', { class: `fo-link ${e.classe}`, href: `#/avancado/${id}` }, dentro));
        })))))),
    h('footer', { class: 'pa-pe envelope' }, selo(n),
      h('div', { class: 'pa-nota' },
        h('p', {}, L('A parede é um extra. Ela não muda o XP, o certificado, os selos nem a ordem das 20 missões, e pode ser feita na ordem que você quiser.', 'The wall is an extra. It does not change your XP, the certificate, the badges or the order of the 20 missions, and you can take it in any order.')),
        h('p', {}, L('Os números são sorteados para você, então copiar a resposta de alguém não funciona. Frações, raízes e potências valem como resposta.', 'The numbers are drawn for you, so copying someone’s answer does not work. Fractions, roots and powers count as answers.')),
        h('p', {}, L('A parede é inventada, mas os fósseis não: são gêneros reais, cada um na sua idade, com a rocha mais nova em cima.', 'The wall is made up, but the fossils are not: they are real genera, each at its own age, with the youngest rock on top.'))))));
}

// A entrada na tela inicial, logo abaixo da câmara do projeto final: um pedaço da parede, visível para todos.
export function entradaParede(C, st = E.estado()) {
  const n = prontas(st), abertas = ORDEM.filter(id => !falta(C, id, st)).length;
  const mostra = ['av-sistemas', 'av-gradiente', 'av-bayes', 'av-newton', 'av-inversa'];
  return h('section', { class: 'av-entrada', 'aria-labelledby': 'av-ent-t' },
    h('div', { class: 'ave-dentro envelope' },
      h('div', { class: 'ave-texto' },
        h('p', { class: 'sobre' }, L('Nível avançado', 'Advanced level')),
        h('h2', { id: 'av-ent-t' }, L('Abaixo da concha: a parede dos amonites', 'Below the shell: the ammonite wall')),
        h('p', {}, L('Mais 14 missões, com contas de verdade: sistemas, Bayes, provas, gradiente, integral, Newton, autovetores e um projeto com medidas só suas.', '14 more missions with real calculations: systems, Bayes, proofs, gradient, integral, Newton, eigenvectors and a project with measurements of your own.')),
        h('p', { class: 'ave-estado' }, n ? L(`${n} de ${TOTAL} fósseis opalizados. `, `${n} of ${TOTAL} fossils opalised. `) : '',
          abertas ? L(`${abertas} ${abertas === 1 ? 'fóssil aberto' : 'fósseis abertos'} para você.`, `${abertas} ${abertas === 1 ? 'fossil' : 'fossils'} open for you.`) : L('O primeiro fóssil abre quando você acender o mundo Conjuntos. Você já pode olhar a parede.', 'The first fossil opens when you light up the Sets world. You can already look at the wall.')),
        h('a', { class: 'btn primario', href: '#/avancado' }, L('Descer até a parede', 'Dive to the wall'))),
      h('div', { class: 'ave-fosseis', 'aria-hidden': 'true' }, mostra.map(id => fossil(id, fracao(id, st))))));
}
