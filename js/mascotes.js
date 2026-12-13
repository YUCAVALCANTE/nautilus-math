/* Nautilus.math: os três personagens desenhados em SVG vetorial.
   Nautilus (náutilo explorador), Axiom (octaedro das definições) e Delta (triângulo dos contraexemplos).
   Sem estilos inline (a CSP só aceita CSS de arquivo): cores por atributo e animações em css/mascotes.css.
   Uso: NMMascotes.svg('nautilus') devolve o texto do SVG; NMMascotes.montar(raiz) preenche [data-mascote]. */
(function () {
  'use strict';
  var serie = 0;
  function n(v) { return Math.round(v * 10) / 10; }

  /* listras de tigre da concha: cunhas onduladas que saem do umbigo e engrossam até a borda */
  function listras(cx, cy, r) {
    var out = '';
    var angs = [-168, -140, -112, -86, -60, -35, -10, 14, 38];
    angs.forEach(function (g, i) {
      var a = g * Math.PI / 180, larg = 0.13 + (i % 2) * 0.03;
      var r1 = r * 0.36, r2 = r * 1.02, onda = 0.07;
      var p = [];
      for (var k = 0; k <= 6; k++) {
        var f = k / 6, rr = r1 + (r2 - r1) * f, aa = a - larg * f + Math.sin(f * 5 + i) * onda * f;
        p.push([cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr]);
      }
      for (var j = 6; j >= 0; j--) {
        var f2 = j / 6, rr2 = r1 + (r2 - r1) * f2, aa2 = a + larg * f2 * 0.9 + Math.sin(f2 * 5 + i + 1.3) * onda * f2;
        p.push([cx + Math.cos(aa2) * rr2, cy + Math.sin(aa2) * rr2]);
      }
      out += '<path d="M' + p.map(function (q) { return n(q[0]) + ' ' + n(q[1]); }).join(' L') + 'Z"/>';
    });
    return out;
  }

  /* espiral logarítmica r = a·e^(bθ): a linha da sutura da concha, o assunto do jogo */
  function espiral(cx, cy, rFim, b, voltas, gira) {
    var fim = voltas * 2 * Math.PI, a = rFim / Math.exp(b * fim), d = '';
    for (var k = 0; k <= 120; k++) {
      var th = fim * k / 120, rr = a * Math.exp(b * th), ang = th + gira;
      d += (k ? ' L' : 'M') + n(cx + Math.cos(ang) * rr) + ' ' + n(cy + Math.sin(ang) * rr);
    }
    return d;
  }

  function olhos(x1, x2, y, rx, ry, pup) {
    function um(x) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#FFFDF7"/>' +
        '<circle class="m-pupila" cx="' + n(x - rx * 0.12) + '" cy="' + n(y + ry * 0.12) + '" r="' + pup + '" fill="#1B2640"/>' +
        '<circle cx="' + n(x - rx * 0.38) + '" cy="' + n(y - ry * 0.2) + '" r="' + n(pup * 0.42) + '" fill="#fff"/>' +
        '<circle cx="' + n(x + rx * 0.18) + '" cy="' + n(y + ry * 0.38) + '" r="' + n(pup * 0.2) + '" fill="#fff"/>';
    }
    return '<g class="m-olhos">' + um(x1) + um(x2) + '</g>';
  }
  function olhosFelizes(x1, x2, y, rx, cor) {
    function arco(x) { return '<path d="M' + (x - rx) + ' ' + (y + 2) + ' Q' + x + ' ' + (y - rx * 1.1) + ' ' + (x + rx) + ' ' + (y + 2) + '"/>'; }
    return '<g class="m-feliz" fill="none" stroke="' + cor + '" stroke-width="3.4" stroke-linecap="round">' + arco(x1) + arco(x2) + '</g>';
  }
  function brilhos(cor) {
    return '<g class="m-brilhos" fill="' + cor + '">' +
      '<path d="M30 40 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z"/>' +
      '<path d="M206 30 l2.4 6 l6 2.4 l-6 2.4 l-2.4 6 l-2.4 -6 l-6 -2.4 l6 -2.4z"/>' +
      '<path d="M214 150 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z"/></g>';
  }

  function nautilus(id) {
    var cx = 138, cy = 98, r = 74;
    var tent = [
      'M70 128 C62 144 50 150 46 164 C43 175 53 180 58 172',
      'M78 132 C74 150 66 160 66 176 C66 186 76 188 78 180',
      'M88 133 C88 152 86 166 92 180 C96 188 105 184 102 176',
      'M98 130 C104 146 110 154 120 164 C126 170 134 164 128 158',
      'M62 124 C52 134 38 136 30 146 C24 154 32 162 38 156',
      'M106 124 C116 134 126 138 138 142 C146 144 148 136 140 134'
    ];
    var tentSvg = tent.map(function (d, i) {
      return '<g class="m-t m-t' + (i + 1) + '"><path d="' + d + '" fill="none" stroke="url(#' + id + 'tc)" stroke-width="' + (i > 3 ? 6 : 7.5) + '" stroke-linecap="round"/></g>';
    }).join('');
    return '<svg class="m-svg" viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="' + id + 'sh" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFF9EC"/><stop offset="0.6" stop-color="#F3E2C2"/><stop offset="1" stop-color="#D9B985"/></radialGradient>' +
      '<linearGradient id="' + id + 'li" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C8683D"/><stop offset="1" stop-color="#9A4426"/></linearGradient>' +
      '<linearGradient id="' + id + 'hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E4A2C"/><stop offset="1" stop-color="#6A321C"/></linearGradient>' +
      '<radialGradient id="' + id + 'fc" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stop-color="#FBE3CF"/><stop offset="1" stop-color="#EDBE9C"/></radialGradient>' +
      '<linearGradient id="' + id + 'tc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EBB896"/><stop offset="1" stop-color="#F6D9C2"/></linearGradient>' +
      '<linearGradient id="' + id + 'br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="' + id + 'cl"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>' +
      '</defs>' +
      '<ellipse class="m-sombra" cx="120" cy="206" rx="70" ry="7" fill="#000" opacity="0.18"/>' +
      '<g class="m-bolhas" fill="none" stroke="#BFD8E6" stroke-width="2">' +
      '<circle class="m-b m-b1" cx="40" cy="96" r="6"/><circle class="m-b m-b2" cx="28" cy="120" r="4"/><circle class="m-b m-b3" cx="52" cy="70" r="3"/></g>' +
      '<g class="m-corpo">' +
      '<g class="m-tentaculos">' + tentSvg + '</g>' +
      // concha
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + id + 'sh)"/>' +
      '<g clip-path="url(#' + id + 'cl)">' +
      '<g fill="url(#' + id + 'li)" opacity="0.92">' + listras(cx + 6, cy - 2, r) + '</g>' +
      '<path d="' + espiral(cx + 6, cy - 2, r * 0.98, 0.19, 2.1, 0.6) + '" fill="none" stroke="#7B4A2E" stroke-opacity="0.35" stroke-width="2.2"/>' +
      '<rect class="m-reflexo" x="40" y="10" width="44" height="190" fill="url(#' + id + 'br)" transform="rotate(18 138 98)"/>' +
      '</g>' +
      '<circle cx="' + (cx + 6) + '" cy="' + (cy - 2) + '" r="9" fill="#E8CFA2" stroke="#9A6A42" stroke-opacity="0.5" stroke-width="2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#B8894F" stroke-width="3"/>' +
      '<ellipse cx="110" cy="44" rx="20" ry="9" fill="#fff" opacity="0.45" transform="rotate(-24 110 44)"/>' +
      // capuz e rosto
      '<path d="M54 92 C50 66 68 46 96 44 C112 43 122 52 124 64 C116 70 108 78 104 90 C88 84 70 84 54 92Z" fill="url(#' + id + 'hd)"/>' +
      '<g fill="#C98D62" opacity="0.8"><circle cx="76" cy="60" r="3"/><circle cx="92" cy="54" r="2.4"/><circle cx="106" cy="60" r="2.6"/><circle cx="66" cy="74" r="2.2"/><circle cx="86" cy="70" r="2"/></g>' +
      '<path d="M54 92 C70 84 88 84 104 90 C114 94 118 104 116 116 C112 132 96 138 82 138 C64 138 50 128 48 112 C47 104 49 97 54 92Z" fill="url(#' + id + 'fc)"/>' +
      '<g class="m-cara">' +
      olhos(70, 96, 106, 9.5, 11, 6.2) +
      olhosFelizes(70, 96, 106, 8, '#6A321C') +
      '<ellipse cx="60" cy="121" rx="6" ry="3.6" fill="#E9877A" opacity="0.55"/><ellipse cx="106" cy="121" rx="6" ry="3.6" fill="#E9877A" opacity="0.55"/>' +
      '<path class="m-boca" d="M77 121 Q83 128 89 121" fill="none" stroke="#6A321C" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path class="m-boca-o" d="M79 122 Q83 132 87 122Z" fill="#6A321C"/>' +
      '</g>' +
      '</g>' + brilhos('#E8C46A') + '</svg>';
  }

  function axiom(id) {
    // octaedro facetado com rosto sério e uma barra de definição sobre os olhos
    return '<svg class="m-svg" viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + 'a1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DCA0"/><stop offset="1" stop-color="#C19C55"/></linearGradient>' +
      '<linearGradient id="' + id + 'a2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B46A"/><stop offset="1" stop-color="#93733A"/></linearGradient>' +
      '<linearGradient id="' + id + 'a3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FA6BF"/><stop offset="1" stop-color="#4E6582"/></linearGradient></defs>' +
      '<ellipse class="m-sombra" cx="120" cy="206" rx="52" ry="7" fill="#000" opacity="0.18"/>' +
      '<g class="m-anel" fill="none" stroke="#E8C46A" stroke-width="1.6" opacity="0.6"><ellipse cx="120" cy="104" rx="96" ry="22"/></g>' +
      '<g class="m-corpo">' +
      '<path d="M120 14 L48 104 L120 112Z" fill="url(#' + id + 'a1)"/>' +
      '<path d="M120 14 L192 104 L120 112Z" fill="url(#' + id + 'a2)"/>' +
      '<path d="M48 104 L120 196 L120 112Z" fill="url(#' + id + 'a3)"/>' +
      '<path d="M192 104 L120 196 L120 112Z" fill="#3D5270"/>' +
      '<path d="M120 14 L48 104 L120 196 L192 104Z M120 14 L120 196 M48 104 L120 112 L192 104" fill="none" stroke="#FFF3D6" stroke-opacity="0.55" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M120 14 L88 54 L120 60Z" fill="#fff" opacity="0.35"/>' +
      '<g class="m-cara">' +
      '<path class="m-sobrancelha" d="M78 74 L104 78 M136 78 L162 74" stroke="#2A2F45" stroke-width="4" stroke-linecap="round"/>' +
      olhos(92, 148, 94, 11, 12, 6.8) +
      olhosFelizes(92, 148, 94, 9, '#2A2F45') +
      '<path class="m-boca" d="M110 128 L130 128" stroke="#2A2F45" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path class="m-boca-o" d="M110 127 Q120 136 130 127Z" fill="#2A2F45"/>' +
      '</g></g>' + brilhos('#E8C46A') + '</svg>';
  }

  function delta(id) {
    // triângulo com medianas, olhar curioso e uma lupa para os casos-limite
    return '<svg class="m-svg" viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + 'd1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D3CC"/><stop offset="1" stop-color="#5E9890"/></linearGradient></defs>' +
      '<ellipse class="m-sombra" cx="120" cy="206" rx="70" ry="7" fill="#000" opacity="0.18"/>' +
      '<g class="m-corpo">' +
      '<path d="M120 18 L206 186 L34 186Z" fill="url(#' + id + 'd1)" stroke="#E7F4F1" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M120 18 L120 186 M206 186 L77 102 M34 186 L163 102" stroke="#F5F0DE" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="5 6"/>' +
      '<circle cx="120" cy="130" r="4" fill="#F5F0DE" opacity="0.7"/>' +
      '<g class="m-cara">' +
      '<path class="m-sobrancelha" d="M86 102 Q98 92 110 100 M132 96 Q144 86 156 92" fill="none" stroke="#1E3A3A" stroke-width="3.6" stroke-linecap="round"/>' +
      olhos(98, 144, 120, 11, 12, 6.8) +
      olhosFelizes(98, 144, 120, 9, '#1E3A3A') +
      '<path class="m-boca" d="M112 150 Q122 156 132 148" fill="none" stroke="#1E3A3A" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="m-boca-o" d="M113 149 Q122 162 131 149Z" fill="#1E3A3A"/>' +
      '</g>' +
      '<g class="m-lupa"><circle cx="196" cy="128" r="16" fill="#DFF0F5" fill-opacity="0.35" stroke="#C19C55" stroke-width="5"/><path d="M184 142 L170 160" stroke="#C19C55" stroke-width="7" stroke-linecap="round"/></g>' +
      '</g>' + brilhos('#7AA9A2') + '</svg>';
  }

  var DESENHOS = { nautilus: nautilus, axiom: axiom, delta: delta };

  /* compacto = enquadramento justo para retratos redondos (sem sombra e com o corpo maior) */
  function svg(quem, compacto) {
    var f = DESENHOS[quem] || nautilus;
    serie += 1;
    var t = f('nm' + quem.charAt(0) + serie);
    return compacto ? t.replace('viewBox="0 0 240 220"', 'viewBox="14 8 212 196"') : t;
  }
  function montar(raiz) {
    (raiz || document).querySelectorAll('[data-mascote]').forEach(function (el) {
      if (el.getAttribute('data-montado')) return;
      el.innerHTML = svg(el.getAttribute('data-mascote'), el.hasAttribute('data-compacto'));
      el.classList.add('mascote', 'm-' + el.getAttribute('data-mascote'));
      el.setAttribute('data-montado', '1');
    });
  }
  /* reação curta: 'feliz' (pulinho, olhos sorrindo, brilhos) ou 'hmm' (inclina e faz "o") */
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
