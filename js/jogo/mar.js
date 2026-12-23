// Nautilus.math: o mar abstrato como lugar. Este módulo desenha o que dá identidade a todas as telas:
// - o oceano de fundo (correntes em arte generativa e o quadro de cada mundo), fixo atrás da página;
// - os instrumentos náuticos de latão (profundímetro de nível, cronômetro de dias, concha de revisão, diário de bordo, medalhão);
// - a descida pela concha: cada mundo é uma câmara que cresce como a espiral, as missões são pérolas no sifão
//   (o tubo que atravessa as câmaras de um náutilo de verdade), os mundos futuros são câmaras seladas.
// Tudo o que é desenho fica com aria-hidden; o significado está sempre no texto e nos rótulos.
import { L } from './i18n.js';
import { h, s, semMovimento } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const f1 = n => Math.round(n * 10) / 10;

// ---------- definições comuns (gradientes de latão, nácar e vidro), uma vez por documento ----------
const DEFS = `
<linearGradient id="nm-latao" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dd9c"/><stop offset=".35" stop-color="#c9a15a"/><stop offset=".7" stop-color="#8a6428"/><stop offset="1" stop-color="#e1bd72"/></linearGradient>
<linearGradient id="nm-latao-borda" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#5b3f14"/><stop offset=".5" stop-color="#b48a45"/><stop offset="1" stop-color="#f1d48e"/></linearGradient>
<radialGradient id="nm-vidro" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#2f5a86"/><stop offset=".55" stop-color="#132a48"/><stop offset="1" stop-color="#08152a"/></radialGradient>
<radialGradient id="nm-mostrador" cx=".45" cy=".35" r=".85"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f1e6c8"/><stop offset="1" stop-color="#d9c79c"/></radialGradient>
<radialGradient id="nm-perola" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#f7efe4"/><stop offset=".7" stop-color="#e5d3cf"/><stop offset="1" stop-color="#b8c8cf"/></radialGradient>
<linearGradient id="nm-nacar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7e6"/><stop offset=".3" stop-color="#f6e2cf"/><stop offset=".55" stop-color="#e3d4e2"/><stop offset=".8" stop-color="#cfe3df"/><stop offset="1" stop-color="#f3dfb2"/></linearGradient>
<linearGradient id="nm-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6d97" stop-opacity=".9"/><stop offset="1" stop-color="#173456" stop-opacity=".95"/></linearGradient>
<linearGradient id="nm-selada" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132238"/><stop offset="1" stop-color="#0a1424"/></linearGradient>
<radialGradient id="nm-acesa" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#c08a3c"/><stop offset=".6" stop-color="#7d5426"/><stop offset="1" stop-color="#4a3524"/></radialGradient>
<radialGradient id="nm-brilho" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>`;

// ---------- o oceano de fundo ----------
// Uma camada fixa, atrás de tudo: as correntes do mar em arte generativa, o quadro do mundo quando há uma missão aberta
// (body[data-mundo]) e neve marinha que desce devagar. Com "Animações" desligado, fica parada.
export function montarOceano() {
  if (document.querySelector('.oceano')) return;
  const camada = h('div', { class: 'oceano', 'aria-hidden': 'true' });
  camada.innerHTML = `<svg class="oc-defs" width="0" height="0" focusable="false"><defs>${DEFS}</defs></svg><div class="oc-luz"></div><div class="oc-mar"></div><div class="oc-mundo"></div>`;
  // a página não aceita estilo escrito no HTML (CSP), então posição e ritmo vão pelo CSSOM
  const neve = h('div', { class: 'oc-neve' });
  for (let i = 0; i < 26; i++) {
    const d = 14 + (i * 7) % 16, tam = 1.5 + (i % 4) * .8;
    const el = h('i');
    Object.assign(el.style, { left: `${f1((i * 37.7) % 100)}%`, width: `${tam}px`, height: `${tam}px`, animationDuration: `${d}s`, animationDelay: `${f1(-((i * 3.1) % d))}s` });
    neve.append(el);
  }
  camada.append(neve);
  document.body.prepend(camada);
}
// o fundo da lição e da missão é o quadro do mundo (1 a 10; 11 é o projeto final); sem número, volta o mar
export function mundoNoFundo(n) {
  if (n) document.body.dataset.mundo = String(n); else delete document.body.dataset.mundo;
}
const quadro = n => `img/generativa/camara-${String(n).padStart(2, '0')}.webp`;
export const quadroDaCamara = quadro;

// ---------- instrumentos de latão ----------
function aro(r = 54, cy = 60) {
  // aro de latão com parafusos, como nos instrumentos de um submarino
  const parafusos = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4 + Math.PI / 8;
    return `<circle cx="${f1(60 + Math.cos(a) * (r - 4))}" cy="${f1(cy + Math.sin(a) * (r - 4))}" r="1.9" fill="#5b3f14"/><circle cx="${f1(60 + Math.cos(a) * (r - 4) - .5)}" cy="${f1(cy + Math.sin(a) * (r - 4) - .5)}" r=".8" fill="#fbe7b0"/>`;
  }).join('');
  return `<circle cx="60" cy="${cy + 1.5}" r="${r + 1}" fill="#000" opacity=".35"/><circle cx="60" cy="${cy}" r="${r}" fill="url(#nm-latao)" stroke="url(#nm-latao-borda)" stroke-width="2"/>${parafusos}`;
}
const svgInstr = corpo => {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 120 120'); el.setAttribute('class', 'instr-svg'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('focusable', 'false');
  el.innerHTML = corpo;
  return el;
};

// profundímetro: o ponteiro mostra quanto falta para o próximo nível
export function profundimetro(frac, nivelN) {
  const a0 = 135, a1 = 405, raio = 38;
  const pt = (a, r) => [60 + Math.cos(a * Math.PI / 180) * r, 60 + Math.sin(a * Math.PI / 180) * r];
  let marcas = '';
  for (let i = 0; i <= 20; i++) {
    const a = a0 + (a1 - a0) * i / 20, longa = i % 5 === 0;
    const [x1, y1] = pt(a, raio + 6), [x2, y2] = pt(a, raio + (longa ? -1 : 2));
    marcas += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#1b2d49" stroke-width="${longa ? 1.8 : .9}"/>`;
  }
  const af = a0 + (a1 - a0) * Math.max(0, Math.min(1, frac));
  const [ax, ay] = pt(a0, raio + 2), [bx, by] = pt(af, raio + 2);
  const arco = frac > 0.002 ? `<path d="M${f1(ax)} ${f1(ay)} A${raio + 2} ${raio + 2} 0 ${af - a0 > 180 ? 1 : 0} 1 ${f1(bx)} ${f1(by)}" fill="none" stroke="#2f7f74" stroke-width="5" stroke-linecap="round" opacity=".85"/>` : '';
  return svgInstr(aro() + `<circle cx="60" cy="60" r="46" fill="url(#nm-mostrador)"/>${arco}${marcas}` +
    `<text x="60" y="84" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="1.2" fill="#5a4116">NÍVEL</text>` +
    `<text x="60" y="44" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="600" font-size="22" fill="#1b2d49">${nivelN}</text>` +
    `<g class="instr-ponteiro" transform="rotate(${f1(af - 90)} 60 60)"><path d="M60 60 L58.2 58 L60 22 L61.8 58Z" fill="#8f3b2b"/><path d="M60 60 L58.6 62 L60 70 L61.4 62Z" fill="#1b2d49"/></g>` +
    '<circle cx="60" cy="60" r="4.2" fill="url(#nm-latao)" stroke="#5b3f14" stroke-width=".8"/>' +
    '<path d="M24 40 A40 40 0 0 1 70 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>');
}

// cronômetro de bordo: os dias seguidos
export function cronometro(dias) {
  return svgInstr(`<rect x="53" y="0" width="14" height="10" rx="3" fill="url(#nm-latao)" stroke="#5b3f14" stroke-width=".8"/>` + aro(52, 62) +
    `<circle cx="60" cy="62" r="42" fill="url(#nm-vidro)"/>` +
    Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${f1(60 + Math.cos(a) * 35)}" cy="${f1(62 + Math.sin(a) * 35)}" r="${i % 3 ? 1 : 1.8}" fill="#e8c46a" opacity="${i < Math.min(dias, 12) ? 1 : .3}"/>`; }).join('') +
    `<text x="60" y="72" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="600" font-size="${dias > 99 ? 24 : 32}" fill="#f5f0de">${dias}</text>` +
    `<text x="60" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.5" letter-spacing="1.2" fill="#a6cbc5">${dias === 1 ? 'DIA' : 'DIAS'}</text>` +
    '<path d="M30 44 A36 36 0 0 1 62 26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".25"/>');
}

// concha aberta com as pérolas da revisão de hoje (até cinco desenhadas)
export function conchaRevisao(n) {
  const k = Math.min(n, 5);
  const pos = [[60, 80], [45, 81], [75, 81], [53, 70], [67, 70]];
  const perolas = pos.slice(0, k).map(([x, y], i) => `<circle class="instr-perola ip${i}" cx="${x}" cy="${y}" r="7" fill="url(#nm-perola)" stroke="#9aa9b3" stroke-width=".5"/><circle cx="${x - 2.4}" cy="${y - 2.6}" r="1.8" fill="#fff"/>`).join('');
  // vieira aberta: a valva de trás em leque, com gomos, e a da frente rasa, segurando as pérolas
  const gomos = 9, cxv = 60, cyv = 88, borda = [];
  const pt = (a, r) => `${f1(cxv - Math.cos(a) * r)} ${f1(cyv - Math.sin(a) * r)}`;
  let leque = `M${pt(.12, 20)}`;
  for (let i = 0; i < gomos; i++) {
    const a0 = .12 + (Math.PI - .24) * i / gomos, a1 = .12 + (Math.PI - .24) * (i + 1) / gomos, r = 52 + 26 * Math.sin((a0 + a1) / 2);
    if (!i) leque += ` L${pt(a0, 50)}`;
    leque += ` Q${pt((a0 + a1) / 2, r * 1.12)} ${pt(a1, i === gomos - 1 ? 50 : 50 + 26 * Math.sin(a1))}`;
    if (i) borda.push(`<path d="M${pt(a0, 16)} L${pt(a0, 48 + 26 * Math.sin(a0))}" stroke="#a0623a" stroke-width="1.1" opacity=".6"/>`);
  }
  leque += ` L${pt(Math.PI - .12, 20)}Z`;
  return svgInstr(
    `<g class="instr-tampa"><path d="${leque}" fill="url(#nm-nacar)" stroke="#7a5c24" stroke-width="1.6" stroke-linejoin="round"/>${borda.join('')}</g>` +
    '<path d="M8 80 Q60 66 112 80 Q100 112 60 114 Q20 112 8 80Z" fill="#f1e2c6" stroke="#7a5c24" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M16 82 Q60 70 104 82 Q60 96 16 82Z" fill="#d9b7a6"/>' +
    [-34, -20, -7, 7, 20, 34].map(x => `<path d="M${60 + x} ${f1(91 - Math.abs(x) * .08)} Q${60 + x * .8} 102 ${60 + x * .45} 111" fill="none" stroke="#a0623a" stroke-width="1" opacity=".45"/>`).join('') + perolas +
    (k ? '' : '<path d="M44 82 q16 -5 32 0" fill="none" stroke="#7a5c24" stroke-width="1.4" stroke-dasharray="2 3"/>'));
}

// diário de bordo: uma escotilha por dia da meta semanal
export function diarioBordo(meta, feitos) {
  const m = meta || 0;
  const n = m || 3;
  const vigias = Array.from({ length: n }, (_, i) => {
    const x = 60 + (i - (n - 1) / 2) * (n > 3 ? 19 : 24);
    const on = m && i < feitos;
    return `<circle cx="${f1(x)}" cy="66" r="9" fill="url(#nm-latao)" stroke="#5b3f14" stroke-width=".8"/><circle cx="${f1(x)}" cy="66" r="6.4" fill="${on ? '#7aa9a2' : '#0c1a2e'}"${m ? '' : ' opacity=".45"'}/>${on ? `<path d="M${f1(x - 3)} 66 l2.2 2.4 l4 -4.6" stroke="#0c1a2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ''}`;
  }).join('');
  return svgInstr(`<path d="M14 26 Q14 18 22 18 H98 Q106 18 106 26 V100 Q106 108 98 108 H22 Q14 108 14 100Z" fill="#6b4524" stroke="#3a2412" stroke-width="1.5"/>` +
    '<path d="M20 24 H100 V102 H20Z" fill="#f1e6c8"/><path d="M60 24 V102" stroke="#c9b48a" stroke-width="1.2"/>' +
    Array.from({ length: 5 }, (_, i) => `<path d="M26 ${34 + i * 7} H${i % 2 ? 50 : 54} M66 ${34 + i * 7} H${i % 2 ? 92 : 88}" stroke="#a89470" stroke-width="1" stroke-linecap="round"/>`).join('') +
    `<rect x="20" y="54" width="80" height="24" fill="#f1e6c8"/>${vigias}` +
    '<path d="M28 108 V118 l5 -4 l5 4 V108" fill="#8f3b2b"/>' +
    `<text x="60" y="96" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#5a4116">${m ? `${Math.min(feitos, m)}/${m}` : '—'}</text>`);
}

// medalhão de latão das conquistas
export function medalhao(ganhas, total) {
  const raios = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${f1(60 + Math.cos(a) * 30)} ${f1(64 + Math.sin(a) * 30)} L${f1(60 + Math.cos(a + .2) * 40)} ${f1(64 + Math.sin(a + .2) * 40)}" stroke="#7a5c24" stroke-width="1"/>`; }).join('');
  return svgInstr('<path d="M42 4 L52 34 L60 26 L68 34 L78 4Z" fill="#2f6b55"/><path d="M50 4 L56 22 L60 18 L64 22 L70 4Z" fill="#7aa9a2"/>' +
    '<circle cx="60" cy="65" r="45" fill="#000" opacity=".3"/><circle cx="60" cy="64" r="44" fill="url(#nm-latao)" stroke="url(#nm-latao-borda)" stroke-width="2"/>' +
    `<circle cx="60" cy="64" r="34" fill="none" stroke="#7a5c24" stroke-width="1.2"/>${raios}` +
    '<path d="M60 44 l5.6 11.6 l12.8 1.6 l-9.4 8.8 l2.4 12.6 l-11.4 -6.2 l-11.4 6.2 l2.4 -12.6 l-9.4 -8.8 l12.8 -1.6Z" fill="#fff3cf" stroke="#7a5c24" stroke-width="1"/>' +
    `<text x="60" y="98" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="10" fill="#2a1a04" stroke="#f3dca0" stroke-width="2.4" paint-order="stroke">${ganhas}/${total}</text>`);
}

// um instrumento do painel: desenho + legenda (o texto é o que um leitor de tela lê)
export function instrumento({ classe = '', desenho, titulo, valor, extra = [] }) {
  return h('div', { class: `instrumento ${classe}` },
    h('div', { class: 'instr-moldura' }, desenho),
    h('p', { class: 'instr-titulo' }, titulo),
    valor ? h('p', { class: 'instr-valor' }, valor) : null,
    ...extra);
}

// ---------- a descida pela concha ----------
// Forma de uma câmara em corte (setor de coroa com septos curvos, como na concha serrada ao meio).
export function camaraSVG(estado, numero) {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 200 150'); el.setAttribute('class', 'cam-svg'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('focusable', 'false');
  const cx = 100, cy = 230, R = 215, r = 108, a0 = -118, a1 = -62;
  const P = (a, rr) => [cx + Math.cos(a * Math.PI / 180) * rr, cy + Math.sin(a * Math.PI / 180) * rr];
  const [o0x, o0y] = P(a0, R), [o1x, o1y] = P(a1, R), [i1x, i1y] = P(a1, r), [i0x, i0y] = P(a0, r);
  // septos levemente côncavos (a sutura do náutilo)
  const sep = (x1, y1, x2, y2, k) => `Q${f1((x1 + x2) / 2 + k)} ${f1((y1 + y2) / 2)} ${f1(x2)} ${f1(y2)}`;
  const d = `M${f1(o0x)} ${f1(o0y)} A${R} ${R} 0 0 1 ${f1(o1x)} ${f1(o1y)} ${sep(o1x, o1y, i1x, i1y, -16)} A${r} ${r} 0 0 0 ${f1(i0x)} ${f1(i0y)} ${sep(i0x, i0y, o0x, o0y, -16)}Z`;
  const fill = { acesa: 'url(#nm-acesa)', atual: 'url(#nm-agua)', aberta: 'url(#nm-agua)', selada: 'url(#nm-selada)' }[estado];
  const borda = { acesa: '#f0cf85', atual: '#e8c46a', aberta: '#a3b5c8', selada: '#3a4d68' }[estado];
  // dentro da câmara, o quadro do mundo: aceso quando concluído, apagado enquanto não chega a vez
  const n = typeof numero === 'number' ? numero : 11, id = `nm-cam-${n}`;
  const estrias = `<clipPath id="${id}"><path d="${d}"/></clipPath><image class="cam-quadro" href="${quadro(n)}" x="-4" y="6" width="208" height="124" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})" opacity="${{ acesa: 1, atual: .95, aberta: .42, selada: .3 }[estado]}"/>`;
  const [sx, sy] = P(-90, (R + r) / 2 + 6);
  el.innerHTML = (estado === 'atual' ? `<ellipse class="cam-aura" cx="100" cy="78" rx="110" ry="80" fill="url(#nm-brilho)"/>` : '') +
    `<path d="${d}" fill="${fill}" stroke="${borda}" stroke-width="${estado === 'atual' ? 3 : 2}" stroke-linejoin="round"/>${estrias}` +
    // furo do sifão nos dois septos
    `<circle cx="${f1((o0x + i0x) / 2 - 6)}" cy="${f1((o0y + i0y) / 2)}" r="4" fill="${estado === 'selada' ? '#0a1424' : '#0f2036'}" stroke="${borda}" stroke-width="1.2"/>` +
    `<circle cx="${f1((o1x + i1x) / 2 + 6)}" cy="${f1((o1y + i1y) / 2)}" r="4" fill="${estado === 'selada' ? '#0a1424' : '#0f2036'}" stroke="${borda}" stroke-width="1.2"/>` +
    (estado === 'acesa' ? `<path d="M${f1(o0x + 18)} ${f1(o0y + 14)} A${R - 14} ${R - 14} 0 0 1 ${f1(cx)} ${f1(cy - R + 14)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>` : '') +
    (estado === 'selada' ? `<g transform="translate(${f1(sx - 9)} ${f1(sy - 34)})" opacity=".6"><rect x="1" y="9" width="16" height="12" rx="3" fill="#3a4d68"/><path d="M4 9 V6 a5 5 0 0 1 10 0 V9" fill="none" stroke="#3a4d68" stroke-width="2.4"/></g>` : '') +
    `<text x="100" y="${estado === 'selada' ? 88 : 70}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="600" font-size="${estado === 'selada' ? 28 : 34}" fill="${estado === 'selada' ? '#8ba0bc' : '#fffaf0'}" stroke="#0b1830" stroke-width="5" stroke-opacity=".7" paint-order="stroke" stroke-linejoin="round">${typeof numero === 'number' ? String(numero).padStart(2, '0') : numero}</text>`;
  return el;
}

// pérola de missão (só desenho; o link e o texto ficam no HTML)
export function perolaSVG(estado) {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 40 40'); el.setAttribute('class', 'perola-svg'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('focusable', 'false');
  const marca = {
    concluida: '<path d="M13 20.5 l4.5 4.8 l9 -10" fill="none" stroke="#2f6b55" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    andamento: '<path d="M16 13 L28 20 L16 27Z" fill="#7a5c24"/>',
    nova: '<path d="M16 13 L28 20 L16 27Z" fill="#7a5c24"/>',
    bloqueada: '<rect x="13.5" y="18.5" width="13" height="10" rx="2.5" fill="#6d84a3"/><path d="M16.3 18.5 V15.5 a3.7 3.7 0 0 1 7.4 0 V18.5" fill="none" stroke="#6d84a3" stroke-width="2.2"/>',
  }[estado];
  el.innerHTML = estado === 'bloqueada'
    ? `<circle cx="20" cy="20" r="17" fill="rgba(163,181,200,.10)" stroke="#6d84a3" stroke-width="1.5" stroke-dasharray="3 3"/>${marca}`
    : `${estado !== 'concluida' ? '<circle class="perola-halo" cx="20" cy="20" r="19.5" fill="url(#nm-brilho)"/>' : ''}<circle cx="20" cy="20" r="16" fill="${estado === 'concluida' ? 'url(#nm-perola)' : '#f7e7b6'}" stroke="${estado === 'concluida' ? '#9aa9b3' : '#c19c55'}" stroke-width="1.6"/><ellipse cx="14" cy="13" rx="4" ry="2.6" fill="#fff" opacity=".9" transform="rotate(-30 14 13)"/>${marca}`;
  return el;
}

// O sifão: um tubo de nácar que liga as câmaras e passa por todas as pérolas, desenhado pela posição real dos elementos.
export function desenharSifao(corpo) {
  const svg = corpo.querySelector('.sifao');
  if (!svg) return;
  const base = corpo.getBoundingClientRect();
  if (!base.width) return;
  const rel = r => ({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
  const itens = [...corpo.querySelectorAll('.mundo-item')];
  const cams = itens.map(li => { const r = rel(li.querySelector('.cam-svg').getBoundingClientRect()); const l = rel(li.getBoundingClientRect()); return { cx: r.x + r.w / 2, cy: r.y + r.h * .45, topo: l.y, fundo: l.y + l.h }; });
  svg.setAttribute('viewBox', `0 0 ${f1(base.width)} ${f1(base.height)}`);
  if (cams.length < 2) { svg.innerHTML = ''; return; }
  // tubo principal: desce da câmara, cruza no vão entre os mundos e entra na próxima (nunca passa por cima do texto)
  let d = `M${f1(cams[0].cx)} ${f1(cams[0].cy)}`;
  for (let i = 0; i < cams.length - 1; i++) {
    const a = cams[i], b = cams[i + 1];
    const meio = (a.fundo + b.topo) / 2;
    const dir = Math.sign(b.cx - a.cx) || 1;
    // curvas largas e uma ondulação leve no vão: um tubo vivo, não um encanamento
    const r1 = Math.min(92, Math.abs(b.cx - a.cx) / 3, (meio - a.cy) * .8), r2 = Math.min(92, Math.abs(b.cx - a.cx) / 3, (b.cy - meio) * .8), vao = (b.cx - a.cx - dir * (r1 + r2)) / 3, onda = Math.min(9, Math.abs(vao) * .12);
    d += ` L${f1(a.cx)} ${f1(meio - r1)} Q${f1(a.cx)} ${f1(meio)} ${f1(a.cx + dir * r1)} ${f1(meio)} C${f1(a.cx + dir * r1 + vao)} ${f1(meio + onda)} ${f1(b.cx - dir * r2 - vao)} ${f1(meio - onda)} ${f1(b.cx - dir * r2)} ${f1(meio)} Q${f1(b.cx)} ${f1(meio)} ${f1(b.cx)} ${f1(meio + r2)} L${f1(b.cx)} ${f1(b.cy)}`;
  }
  // fio de pérolas: da câmara até cada missão do mundo
  let fios = '';
  itens.forEach((li, i) => {
    const ps = [...li.querySelectorAll('.perola-svg')].map(el => { const r = rel(el.getBoundingClientRect()); return [r.x + r.w / 2, r.y + r.h / 2]; });
    if (!ps.length) return;
    const c = cams[i];
    let fd = `M${f1(c.cx)} ${f1(c.cy)}`;
    ps.forEach(([x, y], k) => { const [px, py] = k ? ps[k - 1] : [c.cx, c.cy]; fd += ` Q${f1((px + x) / 2)} ${f1(Math.max(py, y) + 14)} ${f1(x)} ${f1(y)}`; });
    fios += `<path d="${fd}" fill="none" stroke="${li.classList.contains('acesa') || li.classList.contains('atual') ? '#f1d48e' : '#6d84a3'}" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round" opacity=".8"/>`;
  });
  // até onde o caminho já foi percorrido: o tubo acende até a câmara atual
  const iAtual = itens.findIndex(li => li.classList.contains('atual'));
  const ate = iAtual >= 0 ? cams[iAtual].cy : (itens.some(li => li.classList.contains('acesa')) ? base.height : 0);
  const fr = Math.max(0.001, Math.min(.998, ate / base.height));
  svg.innerHTML = `<defs><linearGradient id="sf-luz" x1="0" y1="0" x2="0" y2="${f1(base.height)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f3dca0"/><stop offset="${f1(fr * 1000) / 1000}" stop-color="#e8c46a"/><stop offset="${f1(Math.min(.999, fr + .015) * 1000) / 1000}" stop-color="#3b5170"/><stop offset="1" stop-color="#22344e"/></linearGradient></defs>` +
    `<path d="${d}" fill="none" stroke="#06101f" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>` +
    `<path d="${d}" fill="none" stroke="url(#sf-luz)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` +
    `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35" stroke-dasharray="1 12" class="sifao-fluxo"/>` + fios;
}

// Mantém o sifão certo quando a largura muda (gira o celular, abre a barra lateral, troca o tamanho do texto).
export function vigiarSifao(corpo) {
  const ro = new ResizeObserver(() => desenharSifao(corpo));
  ro.observe(corpo);
  requestAnimationFrame(() => desenharSifao(corpo));
  document.fonts?.ready?.then(() => desenharSifao(corpo));
  return () => ro.disconnect();
}

// O mascote reage quando a pessoa passa o mouse ou o foco numa pérola da câmara dele
export function reagirAoRedor(area, mascote) {
  if (!mascote || !window.NMMascotes) return;
  area.addEventListener('pointerover', e => { if (e.target.closest('a.missao-link')) window.NMMascotes.reagir(mascote, 'feliz', 1400); });
  area.addEventListener('focusin', e => { if (e.target.closest('a.missao-link')) window.NMMascotes.reagir(mascote, 'feliz', 1400); });
  area.addEventListener('pointerover', e => { if (e.target.closest('.missao-link.bloqueada')) window.NMMascotes.reagir(mascote, 'hmm', 1200); });
}
export { semMovimento, s, L };
