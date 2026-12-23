/* Nautilus.math: os três personagens, em arte generativa (linhas calculadas; ver ferramentas/generativa.js).
   Nautilus (náutilo-de-câmaras, Nautilus pompilius), Axiom (peixe-cofre-hexagonal, Acanthostracion polygonius)
   e Delta (jamanta, Mobula birostris). O desenho é imagem; as pálpebras, os brilhos e as bolhas são SVG por cima.
   Sem estilos inline (a CSP só aceita CSS de arquivo): cores por atributo e animações em css/mascotes.css.
   Uso: NMMascotes.svg('nautilus') devolve o texto do SVG; NMMascotes.montar(raiz) preenche [data-mascote]. */
(function () {
  'use strict';
  var aqui = document.currentScript && document.currentScript.src || '';
  var PASTA = aqui.replace(/js\/mascotes\.js.*$/, 'img/generativa/');

  /* olhos: [x, y, raio]; quadro: enquadramento inteiro; perto: enquadramento justo para retratos */
  var BICHOS = {
    nautilus: { quadro: '4 62 456 382', perto: '28 64 428 384', camadas: ['nautilus-tentaculos', 'nautilus'], olhos: [[224, 296, 27]], pele: '#B0694A', risco: '#5E2618', bolhas: [[60, 170, 6], [40, 200, 4], [82, 140, 3]] },
    axiom: { quadro: '26 40 456 382', perto: '34 58 404 330', camadas: ['axiom'], olhos: [[132, 212, 24]], pele: '#E4BA6A', risco: '#7A4A22', bolhas: [[36, 210, 6], [28, 180, 4], [44, 150, 3]] },
    delta: { quadro: '28 66 420 368', perto: '40 80 392 336', camadas: ['delta'], olhos: [[282, 151, 12.5], [190, 197, 12.5]], pele: '#5FA3A2', risco: '#12343F', bolhas: [[130, 150, 6], [112, 126, 4], [146, 106, 3]] }
  };

  function bicho(quem, compacto) {
    var b = BICHOS[quem], camadas = b.camadas.map(function (n) {
      return '<image class="' + (n.indexOf('tentaculos') > 0 ? 'm-tent' : 'm-img') + '" href="' + PASTA + n + '.webp" x="0" y="0" width="500" height="440"/>';
    }).join('');
    /* pálpebra fechada (pisca e sorri): uma tampa da cor da pele com o risco do olho fechado */
    var tampas = b.olhos.map(function (o) {
      var x = o[0], y = o[1], r = o[2];
      return '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 1.2) + '" fill="' + b.pele + '"/>' +
        '<path d="M' + (x - r * .9) + ' ' + (y + r * .25) + ' Q' + x + ' ' + (y - r * .85) + ' ' + (x + r * .9) + ' ' + (y + r * .25) + '" fill="none" stroke="' + b.risco + '" stroke-width="' + (r * .2) + '" stroke-linecap="round"/>';
    }).join('');
    var bolhas = b.bolhas.map(function (o, i) { return '<circle class="m-b m-b' + (i + 1) + '" cx="' + o[0] + '" cy="' + o[1] + '" r="' + o[2] + '"/>'; }).join('');
    return '<svg class="m-svg" viewBox="' + (compacto ? b.perto : b.quadro) + '" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
      '<g class="m-bolhas" fill="none" stroke="#BFD8E6" stroke-width="2.4">' + bolhas + '</g>' +
      '<g class="m-corpo">' + camadas + '<g class="m-palpebra">' + tampas + '</g></g>' +
      '<g class="m-brilhos" fill="#E8C46A"><path d="M90 90 l5 14 l14 5 l-14 5 l-5 14 l-5 -14 l-14 -5 l14 -5z"/><path d="M430 96 l4 11 l11 4 l-11 4 l-4 11 l-4 -11 l-11 -4 l11 -4z"/><path d="M420 370 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z"/></g></svg>';
  }

  function svg(quem, compacto) { return bicho(BICHOS[quem] ? quem : 'nautilus', compacto); }
  function montar(raiz) {
    (raiz || document).querySelectorAll('[data-mascote]').forEach(function (el) {
      if (el.getAttribute('data-montado')) return;
      el.innerHTML = svg(el.getAttribute('data-mascote'), el.hasAttribute('data-compacto'));
      el.classList.add('mascote', 'm-' + el.getAttribute('data-mascote'));
      el.setAttribute('data-montado', '1');
    });
  }
  /* reação curta: 'feliz' (pulinho, olhos sorrindo, brilhos) ou 'hmm' (inclina a cabeça) */
  function reagir(el, humor, ms) {
    if (!el) return;
    el.classList.remove('feliz', 'hmm');
    void el.getBoundingClientRect();
    el.classList.add(humor);
    clearTimeout(el._nmReacao);
    el._nmReacao = setTimeout(function () { el.classList.remove(humor); }, ms || 1800);
  }

  window.NMMascotes = { svg: svg, montar: montar, reagir: reagir };
  if (document.readyState !== 'loading') montar(); else document.addEventListener('DOMContentLoaded', function () { montar(); });
})();
