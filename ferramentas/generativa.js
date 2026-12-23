/* Nautilus.math: arte generativa. Tudo aqui é linha fina calculada por fórmula, como num plotter:
   os três bichos (náutilo, peixe-cofre, jamanta) e um quadro por mundo, feito com a matemática do próprio mundo.
   Roda no navegador (canvas); quem grava as imagens é ferramentas/gerar_generativa.cjs. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var OURO = [226, 187, 112], CREME = [245, 240, 222], AGUA = [122, 190, 182], NEVOA = [128, 160, 192], TERRA = [196, 98, 58], NOITE = [16, 33, 58];
  function cor(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function semente(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function ruido(x, y) {
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
  }
  function linha(c, pts) { c.beginPath(); for (var i = 0; i < pts.length; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); c.stroke(); }
  function forma(c, pts, fill) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); }
  // curva de Catmull-Rom por pontos dados, amostrada em n pontos
  function curva(p, n, fechada) {
    var out = [], m = p.length, seg = fechada ? m : m - 1;
    for (var k = 0; k <= n; k++) {
      var t = k / n * seg, i = Math.min(seg - 1, Math.floor(t)), f = t - i;
      var g = function (q) { return fechada ? p[(q + m) % m] : p[Math.max(0, Math.min(m - 1, q))]; };
      var a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
      out.push([0, 1].map(function (z) { return .5 * (2 * b[z] + (d[z] - a[z]) * f + (2 * a[z] - 5 * b[z] + 4 * d[z] - e[z]) * f * f + (3 * b[z] - a[z] - 3 * d[z] + e[z]) * f * f * f); }));
    }
    return out;
  }
  // superfície riscada entre duas curvas: n linhas, cor e força por (u, v)
  function tecido(c, A, B, n, larg, tinta) {
    var m = A.length;
    for (var k = 0; k <= n; k++) {
      var v = k / n;
      for (var i = 0; i < m - 1; i += 2) {
        var j = Math.min(m - 1, i + 2), q = tinta(i / (m - 1), v); if (!q) continue;
        c.strokeStyle = cor(q[0], q[1]); c.lineWidth = larg * (q[2] || 1); c.beginPath();
        c.moveTo(lerp(A[i][0], B[i][0], v), lerp(A[i][1], B[i][1], v)); c.lineTo(lerp(A[j][0], B[j][0], v), lerp(A[j][1], B[j][1], v)); c.stroke();
      }
    }
  }
  function olho(c, x, y, r, iris) {
    c.save(); c.translate(x, y);
    c.fillStyle = cor(NOITE, 1); c.beginPath(); c.arc(0, 0, r * 1.16, 0, TAU); c.fill();
    c.fillStyle = cor(iris, 1); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.lineWidth = r * .05;
    for (var i = 0; i < 48; i++) { var a = i / 48 * TAU, r1 = r * (.5 + .1 * Math.sin(i * 5)); c.strokeStyle = cor(i % 2 ? mix(iris, [40, 30, 30], .45) : CREME, .55); c.beginPath(); c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.stroke(); }
    c.fillStyle = cor([12, 18, 34], 1); c.beginPath(); c.arc(0, 0, r * .58, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .24, -r * .3, r * .21, 0, TAU); c.fill(); c.globalAlpha = .7; c.beginPath(); c.arc(r * .26, r * .24, r * .09, 0, TAU); c.fill();
    c.restore();
  }

  // ---------- Nautilus: náutilo-de-câmaras (Nautilus pompilius) ----------
  // A concha é a espiral r = R·e^(b·θ); cada risco é uma linha de crescimento; as listras de tigre ficam no dorso, como na espécie.
  var N = { cx: 280, cy: 196, R: 206, b: .172, f1: 112 * Math.PI / 180 };
  function raioN(f) { return N.R * Math.exp(N.b * (f - N.f1)); }
  function pontoN(f, u) {
    var sweep = -.34 * Math.pow(u, 1.5) + .16 * Math.pow(u, 5), r = raioN(f) * u;
    return [N.cx + Math.cos(f + sweep) * r, N.cy + Math.sin(f + sweep) * r];
  }
  function tentaculos(c) {
    var rnd = semente(8), lista = [];
    for (var i = 0; i < 46; i++) {
      var k = i / 45, prof = rnd();
      lista.push({ x: lerp(182, 214, prof), y: lerp(262, 334, k), a: lerp(3.42, 2.3, k) + (rnd() - .5) * .3, comp: (146 + rnd() * 74) * (1 - .35 * Math.abs(k - .42)), curl: (rnd() - .42) * 2.6, prof: prof, larg: 6.6 + rnd() * 2.4 });
    }
    lista.sort(function (a, b) { return b.prof - a.prof; });
    lista.forEach(function (t) {
      var x = t.x, y = t.y, a = t.a, n = 40;
      for (var j = 0; j < n; j++) {
        var u = j / n, w = t.larg * (1 - u * .78), x2 = x + Math.cos(a) * t.comp / n, y2 = y + Math.sin(a) * t.comp / n;
        c.lineCap = 'round'; c.lineWidth = w + 2.2; c.strokeStyle = cor(NOITE, .9); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
        x = x2; y = y2; a += t.curl / n * (u * 2.1) + .012;
      }
      x = t.x; y = t.y; a = t.a;
      for (j = 0; j < n; j++) {
        u = j / n; w = t.larg * (1 - u * .78); x2 = x + Math.cos(a) * t.comp / n; y2 = y + Math.sin(a) * t.comp / n;
        var luz = 1 - t.prof * .5, base = mix(mix([176, 98, 66], [250, 218, 186], .3 + u * .7), NOITE, 1 - luz);
        c.lineWidth = w; c.strokeStyle = cor(base, 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
        if (j % 2) { c.lineCap = 'butt'; c.lineWidth = .9; c.strokeStyle = cor([132, 62, 40], .6 * luz); var px = -Math.sin(a) * w * .5, py = Math.cos(a) * w * .5; c.beginPath(); c.moveTo(x - px, y - py); c.lineTo(x + px, y + py); c.stroke(); }
        x = x2; y = y2; a += t.curl / n * (u * 2.1) + .012;
      }
    });
  }
  // serrado = a concha passa na frente do capuz (na cena do início ela aparece cortada, com as câmaras à mostra)
  function nautilus(c, w, h, serrado) {
    var i, k, f, u, f0 = N.f1 - TAU;
    // cabeça (atrás do lábio da concha)
    var cab = curva([[286, 200], [206, 196], [158, 226], [140, 282], [160, 340], [206, 372], [262, 372]], 90);
    forma(c, cab, cor([150, 84, 58], 1));
    tecido(c, curva([[262, 216], [206, 206], [150, 276]], 60), curva([[262, 372], [206, 372], [146, 300]], 60), 46, 1.2, function (a, v) { return [mix([238, 186, 146], [150, 78, 52], v * .9 + .1 * Math.sin(v * 60)), .7]; });
    if (serrado) { capuz(c); concha(c); } else { concha(c); capuz(c); }
    // olho grande, logo abaixo do capuz
    c.strokeStyle = cor([92, 40, 28], .5); c.lineWidth = 1.2; for (k = 0; k < 6; k++) { c.beginPath(); c.arc(204, 296, 33 + k * 2.6, 0, TAU); c.stroke(); }
    olho(c, 204, 296, 27, [236, 184, 96]);
  }
  function concha(c) {
    var i, k, f, u, f0 = N.f1 - TAU;
    // concha: fundo e linhas de crescimento
    var borda = [];
    for (i = 0; i <= 240; i++) { f = f0 + TAU * i / 240; borda.push(pontoN(f, 1)); }
    var labio = []; for (i = 0; i <= 40; i++) labio.push(pontoN(N.f1, 1 - i / 40));
    forma(c, borda.concat(labio), cor([232, 214, 184], 1));
    c.lineCap = 'round';
    for (k = 0; k < 620; k++) {
      f = f0 + TAU * k / 620;
      for (i = 0; i < 46; i++) {
        u = .04 + .96 * i / 46; var u2 = .04 + .96 * (i + 1) / 46, p = pontoN(f, u), q = pontoN(f, u2);
        var ang = Math.atan2(p[1] - N.cy, p[0] - N.cx), luz = .5 + .5 * Math.cos(ang + 2.15) * u; // luz de cima, à esquerda
        var volume = 1 - Math.pow(u, 7) * .55;
        var rel = (N.f1 - f) / TAU; // 0 no lábio, 1 no começo da volta
        var onda = Math.sin(f * 17 + 1.5 * Math.sin(u * 5.2 + f * 2) + ruido(f * 5, u * 4) * 1.6);
        var lista = sm(-.05, .35, onda + (u - .62) * 1.5) * sm(.2, .36, u) * sm(.2, .34, rel + (1 - u) * .1);
        var base = mix([252, 243, 222], [214, 178, 128], (1 - luz) * .9), t = mix(base, mix([206, 100, 56], [122, 46, 26], (1 - luz) * .9), lista);
        t = mix(t, NOITE, (1 - volume) * .75 + (1 - luz) * .14);
        c.strokeStyle = cor(t, .62 + .3 * hash(k, 3)); c.lineWidth = .7 + u * 1.25;
        c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
      }
    }
    // linhas finas de crescimento, mais claras, e o umbigo
    for (k = 0; k < 74; k++) { f = f0 + TAU * k / 74; var l = []; for (i = 2; i <= 30; i++) l.push(pontoN(f, i / 30)); c.strokeStyle = cor(k % 3 ? CREME : [120, 66, 40], .26); c.lineWidth = .8; linha(c, l); }
    for (k = 0; k < 9; k++) { c.strokeStyle = cor([112, 62, 38], .5 - k * .045); c.lineWidth = 1.1; var es = []; for (i = 0; i < 60; i++) { var a = i / 60 * TAU, r = (6 + k * 2.3) * (1 + .1 * Math.cos(a)); es.push([N.cx + Math.cos(a) * r, N.cy + Math.sin(a) * r]); } es.push(es[0]); linha(c, es); }
    // brilho do nácar
    for (k = 0; k < 16; k++) { var b = []; for (i = 0; i < 40; i++) b.push(pontoN(-2.35 + i / 40 * (1.1 - k * .03), .8 - k * .011)); c.strokeStyle = 'rgba(255,255,255,' + (.2 - Math.abs(k - 8) * .02) + ')'; c.lineWidth = 1.2; linha(c, b); }
    // lábio da concha: borda clara
    c.strokeStyle = cor([255, 249, 234], 1); c.lineWidth = 5; linha(c, labio.slice(0, 26)); c.strokeStyle = cor([140, 88, 54], .8); c.lineWidth = 1; linha(c, labio.slice(0, 26));
  }
  function capuz(c) {
    var i, k, a;
    // capuz de couro, com pintas claras
    var topo = curva([[284, 196], [232, 166], [176, 178], [132, 226], [116, 276]], 80), base2 = curva([[270, 262], [232, 254], [192, 252], [152, 266], [116, 276]], 80);
    forma(c, topo.concat(base2.slice().reverse()), cor([134, 62, 38], 1));
    tecido(c, topo, base2, 40, 1.5, function (a, v) { var n = ruido(a * 13, v * 6); return [mix([206, 112, 66], [92, 36, 24], v * .75 + n * .3), .85]; });
    var rn = semente(4);
    for (k = 0; k < 44; k++) { a = .06 + rn() * .84; var v = .1 + rn() * .62, ia = Math.floor(a * 80), w = 2 + rn() * 5; c.save(); c.translate(lerp(topo[ia][0], base2[ia][0], v), lerp(topo[ia][1], base2[ia][1], v)); c.rotate(-.5); for (i = 0; i < 5; i++) { c.strokeStyle = cor([246, 214, 174], .8 - i * .06); c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 0, w * (1 - i * .2), w * .62 * (1 - i * .2), 0, 0, TAU); c.stroke(); } c.restore(); }
    c.strokeStyle = cor([72, 28, 20], .85); c.lineWidth = 1.8; linha(c, base2); c.strokeStyle = cor([246, 206, 160], .7); c.lineWidth = 1.4; linha(c, topo);
  }

  // ---------- Axiom: peixe-cofre-hexagonal (Acanthostracion polygonius) ----------
  // O corpo é uma caixa de placas hexagonais de verdade; aqui cada placa é um hexágono riscado em anéis.
  function axiom(c) {
    var i, j, k;
    // cauda e nadadeiras (leques de raios)
    function leque(x, y, a0, a1, r, n, dobra) {
      var pts = [[x, y]]; for (i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n), rr = r * (1 - dobra * Math.pow(Math.abs(i / n - .5) * 2, 3)) * (1 + .03 * Math.sin(i * 2)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      forma(c, pts, cor([150, 122, 74], .85));
      for (i = 0; i <= n * 2; i++) { a = lerp(a0, a1, i / n / 2); rr = r * (1 - dobra * Math.pow(Math.abs(i / n / 2 - .5) * 2, 3)); c.strokeStyle = cor(i % 2 ? [222, 172, 84] : [255, 240, 200], .9); c.lineWidth = i % 2 ? 1 : 1.6; linha(c, curva([[x, y], [x + Math.cos(a) * rr * .55, y + Math.sin(a) * rr * .55 - 2], [x + Math.cos(a + .05) * rr, y + Math.sin(a + .05) * rr]], 14)); }
    }
    leque(410, 226, -.62, .62, 78, 13, .12);
    leque(318, 146, -1.35, -.25, 66, 10, .22); leque(326, 306, .15, 1.2, 62, 9, .22);
    var ped = curva([[352, 176], [392, 204], [418, 212]], 30), ped2 = curva([[352, 288], [392, 250], [418, 242]], 30);
    forma(c, ped.concat(ped2.slice().reverse()), cor([186, 146, 78], 1)); tecido(c, ped, ped2, 26, 1, function (u, v) { return [mix([244, 214, 140], [96, 84, 70], v), .8]; });
    // carapaça: perfil de caixa, dorso em quilha, focinho curto
    var caixa = curva([[84, 262], [86, 236], [112, 206], [150, 146], [208, 112], [284, 116], [348, 152], [374, 200], [378, 270], [368, 318], [300, 330], [200, 334], [120, 326], [94, 292]], 160, true);
    c.save(); c.beginPath(); caixa.forEach(function (p, q) { q ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = cor([170, 126, 58], 1); c.fill(); c.clip();
    var s = 27;
    for (j = -1; j < 9; j++) for (i = -1; i < 9; i++) {
      var hx = 70 + (i + (j & 1) * .5) * s * 1.732, hy = 104 + j * s * 1.5;
      var dx = (hx - 236) / 160, dy = (hy - 222) / 116, z = Math.max(0, 1 - dx * dx * .7 - dy * dy * .6); // a caixa arredonda nas bordas
      var luz = .3 + .7 * z - dy * .34 - dx * .1;
      for (k = 0; k < 9; k++) {
        var r = s * (1 - k * .108); c.beginPath();
        for (var q = 0; q < 6; q++) { var a = q * Math.PI / 3 + Math.PI / 6, px = hx + Math.cos(a) * r * (.86 + .14 * z), py = hy + Math.sin(a) * r * (.9 + .1 * z); q ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.closePath();
        if (!k) { c.fillStyle = cor(mix([84, 66, 46], [240, 200, 112], luz), 1); c.fill(); }
        c.strokeStyle = cor(k === 0 ? [66, 48, 36] : k < 3 ? mix([120, 86, 44], [255, 240, 196], luz) : mix([110, 74, 36], [226, 166, 74], luz), k === 0 ? .95 : .85); c.lineWidth = k === 0 ? 3 : 1.25; c.stroke();
      }
    }
    // luz e sombra em riscos
    for (k = 0; k < 40; k++) { c.strokeStyle = cor(NOITE, .05 + k * .006); c.lineWidth = 2; linha(c, curva([[84, 296 + k * 1.1], [200, 306 + k], [376, 276 + k * 1.6]], 30)); }
    c.restore();
    c.strokeStyle = cor([255, 238, 190], .95); c.lineWidth = 2.6; linha(c, caixa); c.strokeStyle = cor([88, 60, 34], .9); c.lineWidth = 1; linha(c, caixa);
    // rosto: placa lisa, boca de biquinho e olho
    var rosto = curva([[86, 262], [88, 238], [112, 208], [140, 172], [176, 176], [190, 214], [176, 262], [148, 296], [112, 296]], 90, true);
    forma(c, rosto, cor([232, 190, 104], 1));
    for (k = 0; k < 34; k++) { var e = 1 - k / 34; c.strokeStyle = cor(mix([255, 238, 186], [196, 140, 66], k / 34), .55); c.lineWidth = 1.3; linha(c, rosto.map(function (p) { return [142 + (p[0] - 142) * e, 232 + (p[1] - 232) * e]; })); }
    c.fillStyle = cor([246, 206, 150], 1); c.beginPath(); c.ellipse(82, 258, 13, 16, .2, 0, TAU); c.fill(); c.strokeStyle = cor([122, 74, 40], 1); c.lineWidth = 2.2; c.stroke(); c.beginPath(); c.moveTo(70, 258); c.quadraticCurveTo(80, 262, 90, 257); c.stroke();
    olho(c, 146, 212, 24, [120, 190, 184]);
    // nadadeira peitoral
    leque(214, 262, -.35, .95, 58, 9, .2);
    // fendas da brânquia
    c.strokeStyle = cor([122, 80, 40], .9); c.lineWidth = 2; linha(c, curva([[202, 226], [210, 246], [204, 270]], 12));
  }

  // ---------- Delta: jamanta (Mobula birostris), o triângulo que nada ----------
  // Desenhada de cima, simétrica em volta do eixo do corpo, e depois inclinada como quem faz uma curva.
  function delta(c) {
    var i, k, g = -.5, S = 218;
    // (x para o lado, y para trás) -> tela; as pontas das asas sobem um pouco, como na batida
    function T(x, y) { var p = 1 - x * .13, e = -.17 * x * x, X = x * S * p, Y = (y + e) * S * p; return [246 + X * Math.cos(g) - Y * Math.sin(g), 226 + X * Math.sin(g) + Y * Math.cos(g)]; }
    function TT(l) { return l.map(function (p) { return T(p[0], p[1]); }); }
    function risco(l, w0, w1, a, b) { for (var q = 0; q < l.length - 1; q++) { var z = q / l.length; c.lineCap = 'round'; c.strokeStyle = cor(mix(a, b, z), 1); c.lineWidth = lerp(w0, w1, z); c.beginPath(); c.moveTo(l[q][0], l[q][1]); c.lineTo(l[q + 1][0], l[q + 1][1]); c.stroke(); } }
    risco(TT(curva([[0, .3], [.02, .55], [-.03, .8], [.05, 1.06]], 60)), 9, 1.2, [150, 206, 200], [84, 134, 146]);
    // lobos cefálicos: duas pás largas que nascem dos cantos da boca e se enrolam para dentro
    [-1, 1].forEach(function (s) {
      var A = TT(curva([[s * .235, -.3], [s * .25, -.42], [s * .22, -.55], [s * .13, -.6]], 40)), B = TT(curva([[s * .1, -.36], [s * .13, -.42], [s * .14, -.49], [s * .115, -.56]], 40));
      forma(c, A.concat(B.slice().reverse()), cor([40, 100, 112], 1));
      tecido(c, A, B, 22, 1.3, function (u, v) { return [mix([206, 238, 228], [52, 118, 128], v * .8 + (1 - u) * .25), .9]; });
      c.strokeStyle = cor([226, 244, 236], .9); c.lineWidth = 1.8; linha(c, A); c.strokeStyle = cor([16, 46, 62], .9); c.lineWidth = 1.4; linha(c, B);
    });
    // boca larga entre os lobos
    var boca = TT(curva([[-.19, -.33], [-.1, -.4], [0, -.415], [.1, -.4], [.19, -.33]], 30)); forma(c, boca, cor([14, 34, 52], 1)); c.strokeStyle = cor([214, 240, 232], .9); c.lineWidth = 2; linha(c, boca);
    // corpo e asas numa pele só
    var ladoA = [[-1, .16], [-.82, -.03], [-.6, -.17], [-.4, -.25], [-.27, -.3], [-.22, -.36], [-.1, -.385]], ladoF = [[-1, .16], [-.8, .1], [-.6, .09], [-.4, .15], [-.24, .27], [-.1, .33]];
    function dois(l, m) { return l.concat([m], l.slice().reverse().map(function (p) { return [-p[0], p[1]]; })); }
    var ataque = TT(curva(dois(ladoA, [0, -.39]), 160)), fuga = TT(curva(dois(ladoF, [0, .34]), 160));
    forma(c, ataque.concat(fuga.slice().reverse()), cor([30, 80, 94], 1));
    tecido(c, ataque, fuga, 104, 1.35, function (u, v) {
      var x = Math.abs(u - .5) * 2, dorso = Math.exp(-Math.pow(x / .3, 2)), lado = u < .5 ? .1 : -.06;
      var luz = .3 + lado + .34 * (1 - v) + dorso * .3 * Math.sin(v * Math.PI) + .1 * Math.sin(x * 10 - v * 4);
      var ombro = sm(.13, .3, x) * (1 - sm(.42, .6, x)) * sm(.1, .22, v - (x - .3) * .3) * (1 - sm(.3, .44, v - (x - .3) * .4)); // manchas claras dos ombros, a marca da espécie
      var t = mix([24, 70, 88], [150, 214, 204], luz * .85); t = mix(t, [250, 248, 236], ombro * .9); return [mix(t, NOITE, sm(.82, 1, x) * .3 + sm(.84, 1, v) * .3), .82];
    });
    for (k = 0; k <= 44; k++) { var q = Math.round((.03 + .94 * k / 44) * 160), l = []; for (i = 0; i <= 12; i++) { var v = i / 12, q2 = Math.max(0, Math.min(160, q + Math.round(Math.sin(v * Math.PI) * (q / 160 - .5) * 18))); l.push([lerp(ataque[q2][0], fuga[q2][0], v), lerp(ataque[q2][1], fuga[q2][1], v)]); } c.strokeStyle = cor(CREME, .16); c.lineWidth = .9; linha(c, l); }
    c.strokeStyle = cor([220, 242, 234], .95); c.lineWidth = 2.4; linha(c, ataque); c.strokeStyle = cor([18, 48, 64], .9); c.lineWidth = 1.6; linha(c, fuga);
    c.strokeStyle = cor([14, 44, 60], .45); c.lineWidth = 1.4; linha(c, TT(curva([[0, -.2], [0, .05], [0, .32]], 20)));
    // olhos nos cantos da cabeça
    [-1, 1].forEach(function (s) { var e = T(s * .235, -.265); olho(c, e[0], e[1], 12.5, [240, 206, 120]); });
  }

  // ---------- quadros dos mundos ----------
  // cada função desenha em W×H com a unidade u (tamanho das formas) e o traço t
  function contornos(c, W, H, passo, f, niveis, tinta) {
    var nx = Math.ceil(W / passo), ny = Math.ceil(H / passo), g = [], i, j;
    for (j = 0; j <= ny; j++) { g.push([]); for (i = 0; i <= nx; i++) g[j].push(f(i * passo, j * passo)); }
    niveis.forEach(function (n, k) {
      tinta(n, k); c.beginPath();
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var a = g[j][i] - n, b = g[j][i + 1] - n, d = g[j + 1][i + 1] - n, e = g[j + 1][i] - n, p = [], x = i * passo, y = j * passo;
        if (a * b < 0) p.push([x + passo * a / (a - b), y]); if (b * d < 0) p.push([x + passo, y + passo * b / (b - d)]);
        if (d * e < 0) p.push([x + passo * e / (e - d), y + passo]); if (e * a < 0) p.push([x, y + passo * a / (a - e)]);
        for (var q = 0; q + 1 < p.length; q += 2) { c.moveTo(p[q][0], p[q][1]); c.lineTo(p[q + 1][0], p[q + 1][1]); }
      }
      c.stroke();
    });
  }
  var MUNDOS = {
    // 1 Conjuntos: três famílias de anéis; onde os conjuntos se cruzam, os anéis se somam
    1: function (c, W, H, u, t) {
      [[.3, .42, 3.4, AGUA], [.56, .36, 3.2, OURO], [.45, .72, 2.9, NEVOA], [.82, .66, 2.4, TERRA], [.1, .84, 1.9, OURO]].forEach(function (o, k) {
        for (var i = 1; i <= 34; i++) { c.strokeStyle = cor(i === 34 ? CREME : o[3], i === 34 ? .8 : .3 + .3 * (i % 4 === 0)); c.lineWidth = t * (i === 34 ? 1.8 : 1); c.beginPath(); c.arc(W * o[0], H * o[1], u * o[2] * i / 34, 0, TAU); c.stroke(); }
      });
    },
    // 2 Lógica: ladrilhos de Truchet virados por "ou exclusivo" das coordenadas
    2: function (c, W, H, u, t) {
      var s = u * .62, nx = Math.ceil(W / s), ny = Math.ceil(H / s);
      for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
        var x = i * s, y = j * s, v = ((i & j) % 3 === 0) !== ((i ^ j) % 5 < 2), cr = [OURO, AGUA, NEVOA][Math.floor(ruido(i * .22, j * .22) * 3)];
        c.save(); c.beginPath(); c.rect(x - .3, y - .3, s + .6, s + .6); c.clip();
        for (var k = -2; k <= 2; k++) { c.strokeStyle = cor(k ? cr : CREME, k ? .5 : .7); c.lineWidth = t; var r = s / 2 + k * s * .1;
          c.beginPath(); if (v) { c.arc(x, y, r, 0, Math.PI / 2); c.moveTo(x + s - r, y + s); c.arc(x + s, y + s, r, Math.PI, Math.PI * 1.5); } else { c.arc(x + s, y, r, Math.PI / 2, Math.PI); c.moveTo(x + r, y + s); c.arc(x, y + s, r, 0, -Math.PI / 2, true); } c.stroke(); }
        c.restore();
      }
    },
    // 3 Vetores: linhas de corrente de um campo com dois redemoinhos
    3: function (c, W, H, u, t) {
      var rnd = semente(3), V = [[W * .3, H * .4, 1], [W * .72, H * .62, -1]];
      for (var i = 0; i < 1500; i++) {
        var x = rnd() * W, y = rnd() * H, l = [], k;
        for (k = 0; k < 46; k++) { var vx = .7, vy = .5 * Math.sin(x / u * .7); V.forEach(function (q) { var dx = (x - q[0]) / u, dy = (y - q[1]) / u, d = dx * dx + dy * dy + .3; vx += -dy / d * q[2] * 2.3; vy += dx / d * q[2] * 2.3; }); var m = Math.hypot(vx, vy); l.push([x, y]); x += vx / m * u * .035; y += vy / m * u * .035; }
        var z = rnd(); c.strokeStyle = cor(z < .5 ? AGUA : z < .8 ? NEVOA : OURO, .22 + rnd() * .4); c.lineWidth = t * (.6 + rnd()); linha(c, l);
        if (z > .93) { var a = l[45], b = l[41], g = Math.atan2(a[1] - b[1], a[0] - b[0]); c.fillStyle = cor(OURO, .9); c.beginPath(); c.moveTo(a[0] + Math.cos(g) * t * 6, a[1] + Math.sin(g) * t * 6); c.lineTo(a[0] + Math.cos(g + 2.4) * t * 4, a[1] + Math.sin(g + 2.4) * t * 4); c.lineTo(a[0] + Math.cos(g - 2.4) * t * 4, a[1] + Math.sin(g - 2.4) * t * 4); c.fill(); }
      }
    },
    // 4 Matrizes: a mesma matriz (gira e encolhe) aplicada muitas vezes a cada azulejo
    4: function (c, W, H, u, t) {
      var s = u * 1.55, h = s * .866;
      for (var j = -1; j * h < H + h; j++) for (var i = -1; i * s < W + s; i++) for (var k = 0; k < 2; k++) {
        var x = i * s + (j & 1) * s / 2, y = j * h, T = k ? [[x + s, y], [x + s * 1.5, y + h], [x + s / 2, y + h]] : [[x, y], [x + s, y], [x + s / 2, y + h]], q = .075, sent = (i + j + 40) % 2 ? q : 1 - q;
        for (var n = 0; n < 26; n++) { c.strokeStyle = cor(mix([OURO, AGUA, NEVOA][(i * 2 + j + k + 60) % 3], CREME, n / 40), .72 - n * .012); c.lineWidth = t; linha(c, T.concat([T[0]])); var A = T; T = A.map(function (p, m) { var z = A[(m + 1) % 3]; return [lerp(p[0], z[0], sent), lerp(p[1], z[1], sent)]; }); }
      }
    },
    // 5 Espaços: a "bola" de raio r em várias métricas, da de Manhattan (losango) à do máximo (quadrado)
    5: function (c, W, H, u, t) {
      var s = u * 1.7;
      for (var j = 0; j * s < H + s; j++) for (var i = 0; i * s < W + s; i++) {
        var p = [.62, 1, 1.5, 2, 3.2, 8][(i + j * 2) % 6], x = i * s + (j & 1) * s / 2, y = j * s * .92;
        for (var k = 1; k <= 13; k++) { var r = s * .54 * k / 13, l = []; for (var a = 0; a <= 72; a++) { var g = a / 72 * TAU, C = Math.cos(g), S = Math.sin(g), d = Math.pow(Math.pow(Math.abs(C), p) + Math.pow(Math.abs(S), p), -1 / p); l.push([x + C * d * r, y + S * d * r]); } c.strokeStyle = cor([AGUA, OURO, NEVOA][(i * 2 + j) % 3], .25 + .5 * k / 13); c.lineWidth = t; linha(c, l); }
      }
    },
    // 6 Geometria: triangulação de Delaunay, cada triângulo riscado conforme a sua inclinação
    6: function (c, W, H, u, t) {
      var rnd = semente(12), P = [], T, i, B = u * 40; P.push([-B, -B], [B, -B], [0, B * 1.5]); T = [[0, 1, 2]];
      var R = u * .62; for (i = 0; i < 4000 && P.length < 700; i++) { var q = [rnd() * (W + 2 * R) - R, rnd() * (H + 2 * R) - R]; if (P.every(function (p) { return Math.hypot(p[0] - q[0], p[1] - q[1]) > R; })) P.push(q); }
      function circ(a, b, d) { var D = 2 * (a[0] * (b[1] - d[1]) + b[0] * (d[1] - a[1]) + d[0] * (a[1] - b[1])), A = a[0] * a[0] + a[1] * a[1], Bq = b[0] * b[0] + b[1] * b[1], Q = d[0] * d[0] + d[1] * d[1], x = (A * (b[1] - d[1]) + Bq * (d[1] - a[1]) + Q * (a[1] - b[1])) / D, y = (A * (d[0] - b[0]) + Bq * (a[0] - d[0]) + Q * (b[0] - a[0])) / D; return [x, y, Math.hypot(a[0] - x, a[1] - y)]; }
      T = T.map(function (z) { return { v: z, c: circ(P[z[0]], P[z[1]], P[z[2]]) }; });
      for (i = 3; i < P.length; i++) { var ar = {}, fica = []; T.forEach(function (z) { if (Math.hypot(P[i][0] - z.c[0], P[i][1] - z.c[1]) < z.c[2]) [[0, 1], [1, 2], [2, 0]].forEach(function (e) { var a = z.v[e[0]], b = z.v[e[1]], k = Math.min(a, b) + '_' + Math.max(a, b); ar[k] = ar[k] ? 0 : [a, b]; }); else fica.push(z); }); Object.keys(ar).forEach(function (k) { if (ar[k]) fica.push({ v: [ar[k][0], ar[k][1], i], c: circ(P[ar[k][0]], P[ar[k][1]], P[i]) }); }); T = fica; }
      T.forEach(function (z, n) { if (z.v.some(function (a) { return a < 3; })) return; var a = P[z.v[0]], b = P[z.v[1]], d = P[z.v[2]], m = 4 + Math.floor(hash(n, 1) * 9), cr = [OURO, AGUA, NEVOA, NEVOA][Math.floor(hash(n, 2) * 4)]; c.strokeStyle = cor(cr, .5); c.lineWidth = t * .9; for (var k = 1; k < m; k++) { var v = k / m; linha(c, [[lerp(a[0], b[0], v), lerp(a[1], b[1], v)], [lerp(a[0], d[0], v), lerp(a[1], d[1], v)]]); } c.strokeStyle = cor(CREME, .55); c.lineWidth = t * 1.2; linha(c, [a, b, d, a]); });
      P.slice(3).forEach(function (p) { c.fillStyle = cor(OURO, .95); c.beginPath(); c.arc(p[0], p[1], t * 2.6, 0, TAU); c.fill(); });
    },
    // 7 Grafos: a árvore de caminhos mínimos que cresce do fundo como um coral (Dijkstra de verdade)
    7: function (c, W, H, u, t) {
      var rnd = semente(5), P = [[W * .5, H * 1.02]], R = u * .19, i; for (i = 0; i < 30000 && P.length < 2600; i++) { var q = [rnd() * W, rnd() * H]; if (P.every(function (p) { return Math.abs(p[0] - q[0]) > R || Math.abs(p[1] - q[1]) > R || Math.hypot(p[0] - q[0], p[1] - q[1]) > R; })) P.push(q); }
      var D = P.map(function () { return 1e9; }), pai = [], ok = [], peso = P.map(function () { return 1; }), ord = []; D[0] = 0;
      for (var n = 0; n < P.length; n++) { var m = -1; for (i = 0; i < P.length; i++) if (!ok[i] && (m < 0 || D[i] < D[m])) m = i; if (D[m] > 1e8) break; ok[m] = 1; ord.push(m); for (i = 0; i < P.length; i++) { if (ok[i]) continue; var d = Math.hypot(P[i][0] - P[m][0], P[i][1] - P[m][1]); if (d < R * 2.1) { var w = D[m] + d * (.35 + 2.4 * ruido((P[i][0] + P[m][0]) / u * 1.6, (P[i][1] + P[m][1]) / u * 1.6)); if (w < D[i]) { D[i] = w; pai[i] = m; } } } }
      for (n = ord.length - 1; n > 0; n--) peso[pai[ord[n]]] += peso[ord[n]];
      c.lineCap = 'round';
      ord.slice(1).forEach(function (k) { var g = Math.sqrt(peso[k]); c.strokeStyle = cor(mix(mix(NEVOA, AGUA, hash(k, 1)), OURO, Math.min(1, g / 9)), .5 + Math.min(.45, g / 14)); c.lineWidth = t * (.7 + g * .42); linha(c, [P[k], P[pai[k]]]); });
      ord.forEach(function (k) { if (peso[k] === 1) { c.fillStyle = cor(hash(k, 4) > .7 ? OURO : CREME, .8); c.beginPath(); c.arc(P[k][0], P[k][1], t * 1.7, 0, TAU); c.fill(); } });
    },
    // 8 Mudança: ondas empilhadas e as retas tangentes, que mostram a inclinação em cada ponto
    8: function (c, W, H, u, t) {
      for (var j = 0; j < 54; j++) {
        var y0 = H * (.08 + j / 50), F = function (x) { var q = x / W, e = Math.exp(-Math.pow((q - .5 - .16 * Math.sin(j * .11)) / .24, 2)); return y0 - u * (e * (1.5 * ruido(x / u * .9, j * .22) + .5 * ruido(x / u * 2.4, j * .4)) + .12 * Math.sin(x / u * 1.4 + j * .3)); }, l = [];
        for (var x = 0; x <= W; x += W / 220) l.push([x, F(x)]);
        c.beginPath(); c.moveTo(0, H); l.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(W, H); c.closePath(); c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over';
        c.strokeStyle = cor(mix(AGUA, NEVOA, j / 54), .72); c.lineWidth = t * 1.15; linha(c, l);
        if (j % 6 === 3) for (var k = 0; k < 3; k++) { x = W * (.3 + .2 * k + .05 * Math.sin(j * 3 + k)); var g = (F(x + 1) - F(x - 1)) / 2, m = u * .42 / Math.hypot(1, g); c.strokeStyle = cor(OURO, .95); c.lineWidth = t * 1.7; linha(c, [[x - m, F(x) - g * m], [x + m, F(x) + g * m]]); c.fillStyle = cor(CREME, 1); c.beginPath(); c.arc(x, F(x), t * 3, 0, TAU); c.fill(); }
      }
    },
    // 9 Otimização: curvas de nível de um relevo e as descidas pelo gradiente até os vales
    9: function (c, W, H, u, t) {
      var F = function (x, y) { x /= u; y /= u; return Math.sin(x * .8) * Math.cos(y * .75) + .7 * Math.sin(x * .37 + y * .5 + 1) + .55 * ruido(x * .7 + 4, y * .7); }, nv = []; for (var i = 0; i < 38; i++) nv.push(-1.6 + i * .095);
      contornos(c, W, H, u / 16, F, nv, function (n, k) { c.strokeStyle = cor(mix(AGUA, NEVOA, k / 38), k % 5 ? .42 : .8); c.lineWidth = t * (k % 5 ? .9 : 1.5); });
      var rnd = semente(21);
      for (i = 0; i < 46; i++) { var x = rnd() * W, y = rnd() * H, l = [], e = u * .01; for (var k = 0; k < 260; k++) { l.push([x, y]); var gx = (F(x + e, y) - F(x - e, y)) / 2 / e * u, gy = (F(x, y + e) - F(x, y - e)) / 2 / e * u; if (Math.hypot(gx, gy) < .03) break; x -= gx * u * .035; y -= gy * u * .035; } c.strokeStyle = cor(OURO, .8); c.lineWidth = t * 1.4; linha(c, l); c.fillStyle = cor(CREME, .95); c.beginPath(); c.arc(l[0][0], l[0][1], t * 2, 0, TAU); c.fill(); c.fillStyle = cor(OURO, 1); c.beginPath(); c.arc(x, y, t * 4, 0, TAU); c.fill(); }
    },
    // 10 Aproximação: quantos passos o método de Newton leva até uma raiz de z³ = 1
    10: function (c, W, H, u, t) {
      var F = function (px, py) { var x = (px - W * .46) / u * .42, y = (py - H * .5) / u * .42, v = 0; for (var i = 0; i < 26; i++) { var r2 = x * x + y * y, d = 3 * r2 * r2 + 1e-9, a = x * x - y * y, b = 2 * x * y, nx = 2 * x / 3 + a / d, ny = 2 * y / 3 - b / d, m = Math.hypot(nx - x, ny - y); v += Math.exp(-1.6 / (m + .02)) ; x = nx; y = ny; if (m < 1e-4) break; v += .28 * (1 - Math.exp(-m * 6)); } return v; }, nv = []; for (var i = 0; i < 30; i++) nv.push(.25 + i * .16);
      contornos(c, W, H, u / 42, F, nv, function (n, k) { c.strokeStyle = cor(mix(k % 3 ? AGUA : OURO, CREME, k / 60), .6); c.lineWidth = t * .9; });
    },
    // projeto final: filotaxia, as espirais que aparecem quando cada ponto gira o ângulo áureo
    11: function (c, W, H, u, t) {
      var P = [], n = 1500, i; for (i = 0; i < n; i++) { var a = i * 2.399963, r = u * .098 * Math.sqrt(i); P.push([W * .5 + Math.cos(a) * r, H * .5 + Math.sin(a) * r]); }
      [[8, AGUA], [13, OURO], [21, NEVOA]].forEach(function (f) { c.strokeStyle = cor(f[1], .42); c.lineWidth = t; for (i = 20; i + f[0] < n; i++) linha(c, [P[i], P[i + f[0]]]); });
      P.forEach(function (p, k) { c.fillStyle = cor(k % 8 ? CREME : OURO, .85); c.beginPath(); c.arc(p[0], p[1], t * (1 + k / 900), 0, TAU); c.fill(); });
    },
  };
  // o mar do início: correntes largas e calmas
  function mar(c, W, H) {
    var rnd = semente(77);
    for (var i = 0; i < 1300; i++) { var x = rnd() * W * 1.2 - W * .1, y = rnd() * H, l = [], z = rnd(); for (var k = 0; k < 74; k++) { l.push([x, y]); var a = (ruido(x / 300, y / 210) - .5) * 2.2 + .5 * Math.sin(y / 190); x += Math.cos(a) * 4.6; y += Math.sin(a) * 4.6; } c.strokeStyle = cor(z < .62 ? NEVOA : z < .93 ? AGUA : OURO, .07 + .2 * rnd()); c.lineWidth = .8 + rnd() * .9; linha(c, l); }
  }
  window.NMGenerativa = { util: { cor: cor, mix: mix, lerp: lerp, ruido: ruido, linha: linha, forma: forma, curva: curva, tecido: tecido, olho: olho }, nautilus: nautilus, serrado: function (c) { nautilus(c, 0, 0, true); }, tentaculos: tentaculos, axiom: axiom, delta: delta, olho: olho, MUNDOS: MUNDOS, mar: mar };
})();
