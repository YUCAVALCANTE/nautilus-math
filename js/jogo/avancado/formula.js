// Nautilus.math · nível avançado: fórmulas na tela em MathML nativo (o navegador desenha e o leitor de tela lê a conta).
// Nos textos do curso, o que está entre cifrões é fórmula: "a inclinação é $f'(x) = 2x$". A gramática é a mesma das
// respostas (algebra.js), então a leitura do que a pessoa digitou sai desenhada do mesmo jeito.
import { ler } from './algebra.js';

const NS = 'http://www.w3.org/1998/Math/MathML';
const m = (tag, attrs, ...f) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v); for (const x of f.flat()) if (x != null) el.append(x); return el; };
const mo = (s, a) => m('mo', a, s);
const mi = s => m('mi', [...s].length > 1 ? { mathvariant: 'normal' } : null, s);
const NOME = { sin: 'sen', cos: 'cos', tan: 'tan', exp: 'exp', ln: 'ln', log2: 'log', log10: 'log', det: 'det' };
const PALAVRAS = { sen: { en: 'sin' }, mod: { en: 'mod' } };
let idioma = 'pt';

const nu = s => m('mn', null, idioma === 'en' ? s : s.replace('.', ','));
const semPar = a => (a.t === 'par' ? a.a : a);
const paren = x => m('mrow', null, mo('('), x, mo(')'));
const forca = a => (a.t === 'op' ? { '+': 1, '-': 1, '*': 2, '/': 3, '^': 4 }[a.o] : a.t === 'neg' ? 1 : a.t === 'seq' ? 0 : 5);
const dentro = (a, min) => (forca(a) < min ? paren(no(a)) : no(a));

function no(a) {
  switch (a.t) {
    case 'num': return nu(a.s);
    case 'txt': return m('mtext', null, a.s);
    case 'var': if (a.n === 'mod') return mo('mod', { lspace: '0.3em', rspace: '0.3em' }); return mi(PALAVRAS[a.n]?.[idioma] || a.n);
    case 'cte': return mi(a.n);
    case 'par': return paren(no(a.a));
    case 'chaves': return m('mrow', null, mo('{'), no(a.a), mo('}'));
    case 'neg': return m('mrow', null, mo('−', { form: 'prefix' }), dentro(a.a, 2));
    case 'fat': return m('mrow', null, dentro(a.a, 5), mo('!', { form: 'postfix' }));
    case 'pct': return m('mrow', null, no(a.a), mo('%', { form: 'postfix' }));
    case 'linha': return m('mrow', null, no(a.a), mo('′', { class: 'f-linha', form: 'postfix', lspace: '0', rspace: '0.08em' }));
    case 'sub': return m('msub', null, no(a.a), no(a.b));
    case 'seq': return m('mrow', null, a.itens.map(x => (x.t === 'sep' ? mo(x.s, x.s === ',' ? { separator: 'true' } : null) : no(x))));
    case 'mat': return m('mtable', { class: 'f-mat' }, a.linhas.map(l => m('mtr', null, l.map(c => m('mtd', null, no(c))))));
    case 'fn':
      if (a.n === 'sqrt') return m('msqrt', null, no(semPar(a.args[0])));
      if (a.n === 'abs') return m('mrow', null, mo('|', { form: 'prefix' }), no(semPar(a.args[0])), mo('|', { form: 'postfix' }));
      if (a.n === 'ceil') return m('mrow', null, mo('⌈'), no(semPar(a.args[0])), mo('⌉'));
      if (a.n === 'floor') return m('mrow', null, mo('⌊'), no(semPar(a.args[0])), mo('⌋'));
      if (a.n === 'C') return m('mrow', null, mo('('), m('mfrac', { linethickness: '0' }, no(a.args[0]), no(a.args[1])), mo(')'));
      if (a.n === 'exp') return m('msup', null, mi('e'), no(semPar(a.args[0])));
      { const nome = a.n === 'sin' && idioma === 'en' ? 'sin' : NOME[a.n], base = { log2: '2', log10: '10' }[a.n];
        return m('mrow', null, base ? m('msub', null, mi(nome), nu(base)) : mi(nome), mo('\u2061'), paren(no(semPar(a.args[0])))); }
    case 'esp': {
      const [x, y, z, w] = a.args.map(no);
      if (a.n === 'soma' && !a.args[0].itens?.length && a.args[0].t === 'seq') return m('mrow', null, mo('∑'), z);
      if (a.n === 'soma') return m('mrow', null, m('munderover', null, mo('∑'), x, y), z);
      if (a.n === 'int') return m('mrow', null, m('msubsup', null, mo('∫'), x, y), z, m('mspace', { width: '0.17em' }), mi('d'), w);
      if (a.n === 'lim') return m('mrow', null, m('munder', null, mo('lim'), x), y);
      if (a.n === 'vec') return m('mover', { accent: 'true' }, x, mo('→'));
      if (a.n === 'antes') return m('mmultiscripts', null, y, m('mprescripts'), x, m('none'));
      return m('mover', { accent: 'true' }, x, mo('^'));
    }
    case 'op': {
      const { o, a: x, b: y } = a;
      if ((o === '*' || o === '/') && x.t === 'neg') return m('mrow', null, mo('−', { form: 'prefix' }), no({ ...a, a: x.a }));
      if (o === '/') return m('mfrac', null, no(semPar(x)), no(semPar(y)));
      if (o === '^') return m('msup', null, x.t === 'fn' && x.n !== 'C' ? paren(no(x)) : dentro(x, 5), no(semPar(y)));
      if (o === '*') return m('mrow', null, dentro(x, 2), mo(a.imp ? '\u2062' : '·'), y.t === 'neg' ? paren(no(y)) : dentro(y, 2));
      return m('mrow', null, no(x), mo(o === '-' ? '−' : '+', { form: 'infix' }), o === '-' ? dentro(y, 2) : y.t === 'neg' ? paren(no(y)) : no(y));
    }
    default: return m('mtext', null, '?');
  }
}

export function daArvore(arv, lang, bloco = false) {
  idioma = lang;
  return m('math', bloco ? { display: 'block' } : null, no(arv));
}
export function formula(texto, lang, bloco = false) {
  try { return daArvore(ler(texto, { exib: true }), lang, bloco); }
  catch (e) { throw new Error(`fórmula do conteúdo com erro: ${texto} (${e.msg?.pt || e.message})`); }
}

// no texto corrido em português, 0.5 aparece como 0,5
export const numeros = (s, lang) => (lang === 'en' ? s : s.replace(/(\d)\.(?=\d)/g, '$1,'));
// O navegador não quebra linha dentro de uma fórmula. Uma conta comprida vira pedaços, um por sinal de igual (e por parcela,
// se ainda assim for longa), e no celular ela desce para a linha seguinte em vez de vazar da tela.
function cortar(f, sinais) {
  const ps = [['', '']]; let nivel = 0;
  for (const x of f.split(/( [=+-] |[()[\]{}])/)) {
    if ('([{'.includes(x) && x) nivel++; else if (')]}'.includes(x) && x) nivel--;
    if (!nivel && x.length === 3 && sinais.includes(x[1]) && x[0] === ' ') ps.push([x[1], '']); else ps[ps.length - 1][1] += x;
  }
  return ps;
}
function emPedacos(f, lang) {
  if (f.length < 24 && (f.match(/\[/g) || []).length < 2) return formula(f, lang);
  const ps = cortar(f, '=').flatMap(([s, x]) => (x.length > 20 ? cortar(x, '+-').map(([t, y], i) => [i ? t : s, y]) : [[s, x]]));
  try { return ps.flatMap(([s, x], i) => { const el = formula(x, lang); if (i) el.prepend(mo(s === '-' ? '−' : s, { form: 'infix' })); return i ? [document.createElement('wbr'), el] : [el]; }); }
  catch { return formula(f, lang); }
}
// Texto rico: $fórmula$, $$fórmula em destaque$$ e **negrito**. Devolve nós prontos para o h().
export function rico(texto, lang) {
  return String(texto ?? '').split(/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*|`[^`]+`)/).filter(Boolean).flatMap(p => {
    if (p.startsWith('$$')) { const d = document.createElement('span'); d.className = 'f-bloco'; d.append(formula(p.slice(2, -2), lang, true)); return d; }
    if (p.startsWith('$')) return emPedacos(p.slice(1, -1), lang);
    if (p.startsWith('**')) { const b = document.createElement('b'); b.textContent = numeros(p.slice(2, -2), lang); return b; }
    if (p.startsWith('`')) { const c = document.createElement('code'); c.textContent = p.slice(1, -1); return c; }
    return document.createTextNode(numeros(p, lang));
  });
}
// A largura de uma fórmula depende da fonte que o aparelho tem. A que ainda não couber na linha encolhe até caber.
export function caberNaLinha(raiz) {
  const larga = [];
  for (const el of raiz.querySelectorAll('math')) {
    if (el.style.fontSize) el.style.fontSize = '';
    const caixa = el.closest('.f-bloco, p, li, h2, h3, legend, label, button, td, th');
    if (!caixa || el.closest('.av-rola, .av-previa')) continue;
    const c = getComputedStyle(caixa), cabe = caixa.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), w = caixa.classList.contains('f-bloco') ? caixa.scrollWidth : el.getBoundingClientRect().width;
    if (cabe > 0 && w > cabe) larga.push([el, parseFloat(getComputedStyle(el).fontSize) * cabe / w * .97]);
  }
  for (const [el, px] of larga) el.style.fontSize = `${px.toFixed(2)}px`;
}
// Para avisos falados e títulos: a fórmula em texto corrido
export const corrido = (texto, lang = 'en') => numeros(String(texto ?? ''), lang).replace(/\$+([^$]+)\$+/g, (_, f) => f.replace(/\*/g, '·').replace(/-/g, '−')).replace(/\*\*|`/g, '');
