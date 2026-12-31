// Nautilus.math: gera as páginas estáticas de SEO a partir do conteúdo das missões (padrão docs/seo-dos-jogos.md do hub).
//  - aulas/<slug>/index.html: uma aula por missão, com a ideia, o exemplo resolvido, o que se pratica e o botão de jogar;
//  - o bloco de dados estruturados Course e a lista de aulas da página inicial (entre marcadores seo:);
//  - a lista do nível avançado na ementa (entre marcadores seo:avancado), tirada de conteudo/avancado;
//  - sitemap.xml do jogo.
// Uso: node ferramentas/gerar-paginas.mjs            (gera)
//      node ferramentas/gerar-paginas.mjs --verificar (o CI falha se algo estiver desatualizado)
// Rode de novo sempre que mudar o conteúdo de uma missão ou a lista de laboratórios.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMADAS, FOSSEIS, ORDEM } from '../conteudo/avancado/indice.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://yucavalcante.com/nautilus-math/';
const HOJE = process.env.DATA_SITEMAP || '2026-12-25';
const verificar = process.argv.includes('--verificar');

const ler = p => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'));
const labs = ler('conteudo/laboratorios.json').laboratorios;
const ordem = labs.flatMap(l => l.missoes);
const missoes = Object.fromEntries(ordem.map(id => [id, ler(`conteudo/missoes/${id}.json`)]));
const avancadas = {};
for (const id of ORDEM) avancadas[id] = (await import(`../conteudo/avancado/${id}.js`)).default;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bi = (o, tag = 'span', attrs = '') => `<${tag}${attrs} data-pt="${esc(o.pt)}" data-en="${esc(o.en)}">${esc(o.pt)}</${tag}>`;
const labDe = id => labs.find(l => l.missoes.includes(id));
const curto = o => ({ pt: o.pt.split(': ')[0], en: o.en.split(': ')[0] });
const TIPO = {
  escolha: { pt: 'escolha justificada', en: 'justified choice' }, numero: { pt: 'cálculo', en: 'calculation' },
  venn: { pt: 'diagrama de Venn interativo', en: 'interactive Venn diagram' }, vetor: { pt: 'vetores na grade', en: 'vectors on the grid' },
  matriz: { pt: 'transformação da concha', en: 'shell transformation' },
  tabela: { pt: 'tabela-verdade interativa', en: 'interactive truth table' }, grafo: { pt: 'rota num grafo com pesos', en: 'route on a weighted graph' },
  curva: { pt: 'ponto deslizante sobre a curva', en: 'point sliding along the curve' }, regiao: { pt: 'candidato na região viável', en: 'candidate in the feasible region' },
  iteracao: { pt: 'bissecção passo a passo', en: 'step-by-step bisection' },
};

const pendencias = [];
function gravar(rel, conteudo) {
  const alvo = path.join(RAIZ, rel);
  const atual = fs.existsSync(alvo) ? fs.readFileSync(alvo, 'utf8') : null;
  if (atual === conteudo) return;
  if (verificar) { pendencias.push(rel); return; }
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.writeFileSync(alvo, conteudo);
  console.log('gerado:', rel);
}
function trocarEntre(texto, marca, novo) {
  const ini = `<!-- seo:${marca} -->`, fim = `<!-- /seo:${marca} -->`;
  const a = texto.indexOf(ini), b = texto.indexOf(fim);
  if (a < 0 || b < 0) throw new Error(`marcadores seo:${marca} não encontrados`);
  return texto.slice(0, a + ini.length) + '\n' + novo + '\n' + texto.slice(b);
}

// ---------- uma página por missão ----------
function paginaAula(id) {
  const m = missoes[id], lab = labDe(id), s = m.seo;
  const url = `${SITE}aulas/${s.slug}/`;
  const i = ordem.indexOf(id);
  const ant = missoes[ordem[i - 1]], prox = missoes[ordem[i + 1]];
  const etapas = [...m.etapas, m.transferencia].map((e, k) => {
    const rot = k === m.etapas.length ? { pt: 'Transferência', en: 'Transfer' } : { pt: `Etapa ${k + 1}`, en: `Step ${k + 1}` };
    return `        <li>${bi(rot, 'b')} <span class="tipo">(${bi(TIPO[e.tipo])})</span> ${bi(e.pedido)}</li>`;
  }).join('\n');
  const passos = m.licao.exemplo.passos.map(p => `      <li>${bi(p)}</li>`).join('\n');
  const ld = {
    '@context': 'https://schema.org', '@type': 'LearningResource',
    name: s.titulo.pt, description: s.descricao.pt, url, inLanguage: ['pt-BR', 'en'], isAccessibleForFree: true,
    educationalLevel: 'Iniciante', learningResourceType: 'Exercício interativo', teaches: curto(s.titulo).pt,
    image: `${SITE}img/og-nautilus-math.png`,
    isPartOf: { '@type': 'Course', name: 'Matemática para programação grátis · Nautilus.math', url: SITE, provider: { '@type': 'Organization', name: 'Code Fauna', url: 'https://yucavalcante.com/code-fauna/' } },
  };
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Gerado por ferramentas/gerar-paginas.mjs a partir de conteudo/missoes/${id}.json. Não edite à mão. -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; connect-src 'self' https://*.goatcounter.com; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${esc(s.titulo.pt)} · Nautilus.math</title>
<meta name="description" content="${esc(s.descricao.pt)}">
<meta name="theme-color" content="#14233A">
<link rel="canonical" href="${url}">
<link rel="icon" href="../../img/icone.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../../img/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="${esc(s.titulo.pt)} · Nautilus.math">
<meta property="og:description" content="${esc(s.descricao.pt)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}img/og-nautilus-math.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../../css/aula.css?v=1">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<a class="pular" href="#conteudo" data-pt="Pular para o conteúdo" data-en="Skip to content">Pular para o conteúdo</a>
<header class="topo">
  <div class="envelope topo-linha">
    <a class="voltar-cf" href="/code-fauna/"><span aria-hidden="true">&lt;</span> Code Fauna</a>
    <a class="marca" href="../../"><img src="../../img/icone.svg" alt="" width="34" height="34"><span>Nautilus<em>.math</em></span></a>
    <div class="idioma" role="group" aria-label="Idioma / Language"><button type="button" data-lang="pt" aria-pressed="true">PT</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div>
  </div>
</header>
<main id="conteudo" class="envelope aula">
  <nav class="trilha" aria-label="Trilha"><a href="../../">Nautilus.math</a> › ${bi({ pt: `Laboratório ${lab.numero}`, en: `Lab ${lab.numero}` })}: ${bi(lab.nome)}</nav>
  <h1 data-pt="${esc(s.titulo.pt)}" data-en="${esc(s.titulo.en)}">${esc(s.titulo.pt)}</h1>
  <p class="lead" data-pt="${esc(s.descricao.pt)}" data-en="${esc(s.descricao.en)}">${esc(s.descricao.pt)}</p>
  <p class="cta"><a class="botao" href="../../#/licao/${id}">▶ ${bi({ pt: `Jogar a missão “${m.titulo.pt}”`, en: `Play the mission “${m.titulo.en}”` })}</a></p>
  <p class="nota">${bi({ pt: 'Grátis, sem instalar nada e com a primeira missão sem conta. Tudo o que se arrasta também funciona pelo teclado.', en: 'Free, nothing to install, and the first mission needs no account. Everything you can drag also works from the keyboard.' })}</p>

  <section aria-labelledby="t-ideia">
    <h2 id="t-ideia">${bi({ pt: 'A ideia', en: 'The idea' })}</h2>
    <p>${bi(m.licao.ideia)}</p>
  </section>
  <section aria-labelledby="t-exemplo">
    <h2 id="t-exemplo">${bi({ pt: 'Exemplo resolvido', en: 'Worked example' })}</h2>
    <ol class="passos">
${passos}
    </ol>
  </section>
  <section aria-labelledby="t-pratica">
    <h2 id="t-pratica">${bi({ pt: 'O que você pratica na missão', en: 'What you practise in the mission' })}</h2>
    <p>${bi(m.abertura)}</p>
    <ol class="etapas">
${etapas}
    </ol>
    <p>${bi({ pt: 'Antes de manipular, você registra um palpite; depois compara com o resultado. Respostas como √20 ou 4,47 valem as duas, soluções diferentes que atendem ao pedido são aceitas e as pistas vêm em três degraus.', en: 'Before manipulating, you record a guess, then compare it with the result. Answers like √20 or 4.47 both count, different solutions that meet the request are accepted and hints come in three steps.' })}</p>
  </section>
  <p class="cta"><a class="botao" href="../../#/licao/${id}">▶ ${bi({ pt: 'Jogar agora', en: 'Play now' })}</a></p>
  <nav class="vizinhas" aria-label="Outras aulas">
    ${ant ? `<a href="../${ant.seo.slug}/">← ${bi(curto(ant.seo.titulo))}</a>` : '<span></span>'}
    ${prox ? `<a href="../${prox.seo.slug}/">${bi(curto(prox.seo.titulo))} →</a>` : `<a href="../../ementa/#ementa">${bi({ pt: 'Ver a ementa completa →', en: 'See the full syllabus →' })}</a>`}
  </nav>
</main>
<footer class="rodape">
  <div class="envelope"><p><a href="/code-fauna/">Code Fauna</a> · ${bi({ pt: 'Nautilus.math é gratuito e open source.', en: 'Nautilus.math is free and open source.' })} <a href="https://github.com/YUCAVALCANTE/nautilus-math">GitHub</a></p>
  <p><a href="/code-fauna/privacidade/">${bi({ pt: 'Privacidade', en: 'Privacy' })}</a> · <a href="/code-fauna/termos/">${bi({ pt: 'Termos de uso', en: 'Terms of use' })}</a></p></div>
</footer>
<script src="../../js/aula.js?v=1"></script>
</body>
</html>
`;
}

// ---------- página inicial: dados estruturados e lista de aulas ----------
function blocoLd() {
  const ld = {
    '@context': 'https://schema.org', '@type': 'Course',
    name: 'Matemática para programação grátis · Nautilus.math',
    alternateName: 'Nautilus.math · Code Fauna',
    description: 'Matemática computacional jogando: conjuntos, lógica, vetores, matrizes, espaços, geometria, grafos, derivadas, otimização e métodos numéricos, com laboratórios interativos, previsões antes de calcular e pistas em degraus. Dez mundos, vinte missões e um projeto final, mais um nível avançado com 14 missões de resposta livre.',
    url: SITE, inLanguage: ['pt-BR', 'en'], isAccessibleForFree: true, educationalLevel: 'Iniciante',
    teaches: ['conjuntos', 'união e interseção', 'Leis de De Morgan', 'vetores', 'norma', 'produto escalar', 'similaridade de cosseno', 'matrizes', 'transformações lineares', 'determinante', 'composição de transformações', 'sistemas lineares', 'teorema de Bayes', 'prova por indução', 'regra da cadeia', 'integral definida', 'método de Newton', 'autovetores', 'aritmética modular'],
    image: `${SITE}img/og-nautilus-math.png`,
    provider: { '@type': 'Organization', name: 'Code Fauna', url: 'https://yucavalcante.com/code-fauna/' },
    author: { '@type': 'Person', name: 'Yury Cavalcante', url: 'https://yucavalcante.com/' },
    license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'BRL', category: 'Free' },
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT3H' },
    syllabusSections: labs.map(l => ({ '@type': 'Syllabus', name: `Laboratório ${l.numero}: ${l.nome.pt}`, description: l.missoes.map(id => curto(missoes[id].seo.titulo).pt).join('; ') })).concat({ '@type': 'Syllabus', name: 'Nível avançado (extra)', description: ORDEM.map(id => FOSSEIS[id].titulo.pt).join('; ') }),
  };
  return `<script type="application/ld+json">\n${JSON.stringify(ld, null, 1)}\n</script>`;
}
function blocoAulas(pre = '../') {
  return labs.map(l => `        <li>${bi(l.nome, 'b')}<span class="aulas-lab">${l.missoes.map(id => { const c = curto(missoes[id].seo.titulo); return `<a href="${pre}aulas/${missoes[id].seo.slug}/" data-pt="${esc(c.pt)}" data-en="${esc(c.en)}">${esc(c.pt)}</a>`; }).join('')}</span></li>`).join('\n');
}

// texto que aparece enquanto o jogo carrega (e para quem chega pela busca): o que é, o que se aprende e as aulas
function blocoTexto() {
  const itens = labs.map(l => `      <li><b>${esc(l.nome.pt)}</b>: ${l.missoes.map(id => `<a href="aulas/${missoes[id].seo.slug}/">${esc(curto(missoes[id].seo.titulo).pt)}</a>`).join(' · ')}</li>`).join('\n');
  const av = `      <li><b>Nível avançado</b>: ${ORDEM.map(id => esc(FOSSEIS[id].titulo.pt)).join(' · ')}</li>`;
  return `    <ul class="seo-aulas">\n${itens}\n${av}\n    </ul>`;
}

// a parede dos amonites na ementa: uma linha por fóssil, com o que se faz e o que abre a missão
function blocoAvancado() {
  const nomeMundo = Object.fromEntries(ler('conteudo/mundos.json').mundos.map(m => [m.numero, m.nome]));
  return CAMADAS.flatMap(c => c.missoes.map(id => {
    const F = FOSSEIS[id], m = avancadas[id], w = nomeMundo[F.mundo];
    const abre = w ? { pt: `Abre com o mundo ${w.pt}`, en: `Opens with the ${w.en} world` } : { pt: 'Abre com os dez mundos concluídos', en: 'Opens once all ten worlds are complete' };
    return `      <li><img src="../img/generativa/amonite-${F.arte}.webp" alt="" width="96" height="96" loading="lazy"><div><h3 data-pt="${esc(F.titulo.pt)}" data-en="${esc(F.titulo.en)}">${esc(F.titulo.pt)}</h3><p>${bi(m.resumo)}</p><p class="eav-abre">${bi(c.nome)} · ${bi(abre)}</p></div></li>`;
  })).join('\n');
}

function sitemap() {
  const urls = [
    `  <url>\n    <loc>${SITE}</loc>\n    <xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE}"/>\n    <lastmod>${HOJE}</lastmod>\n  </url>`,
    `  <url>\n    <loc>${SITE}ementa/</loc>\n    <lastmod>${HOJE}</lastmod>\n  </url>`,
    ...ordem.map(id => `  <url>\n    <loc>${SITE}aulas/${missoes[id].seo.slug}/</loc>\n    <lastmod>${HOJE}</lastmod>\n  </url>`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

for (const id of ordem) gravar(`aulas/${missoes[id].seo.slug}/index.html`, paginaAula(id));
// o jogo abre direto no endereço (como Coral e Silk): ele leva o Course e um texto estático para os buscadores
let inicio = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
inicio = trocarEntre(inicio, 'ld', blocoLd());
inicio = trocarEntre(inicio, 'texto', blocoTexto());
gravar('index.html', inicio);
let ementa = fs.readFileSync(path.join(RAIZ, 'ementa/index.html'), 'utf8');
ementa = trocarEntre(ementa, 'aulas', blocoAulas('../'));
ementa = trocarEntre(ementa, 'avancado', blocoAvancado());
gravar('ementa/index.html', ementa);
gravar('sitemap.xml', sitemap());

if (verificar) {
  if (pendencias.length) { console.error('Páginas desatualizadas; rode node ferramentas/gerar-paginas.mjs:\n  ' + pendencias.join('\n  ')); process.exit(1); }
  console.log(`ok: ${ordem.length} aulas, página inicial e sitemap em dia`);
}
