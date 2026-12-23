/* Nautilus.math: as oito criaturas do recife (missão Cardumes), na mesma técnica dos personagens:
   superfícies riscadas linha a linha entre duas curvas. Cada uma é uma espécie de verdade, em 300 x 220.
   Depende de generativa.js; quem grava as imagens é gerar_generativa.cjs. */
(function () {
  'use strict';
  var G = window.NMGenerativa, U = G.util, cor = U.cor, mix = U.mix, linha = U.linha, forma = U.forma, curva = U.curva, tecido = U.tecido, TAU = Math.PI * 2;
  var CREME = [245, 240, 222], AGUA = [122, 190, 182], OURO = [226, 187, 112];

  function brilho(c, x, y, r, tom, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor(tom, a)); g.addColorStop(1, cor(tom, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function luz(c, x, y, r, tom) { brilho(c, x, y, r * 4, tom, .55); c.fillStyle = cor(mix(tom, [255, 255, 255], .6), 1); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function contorno(c, l, tom, larg) { c.strokeStyle = cor(tom, .95); c.lineWidth = larg || 1.6; c.lineJoin = c.lineCap = 'round'; linha(c, l); }
  // corpo entre duas curvas que começam e terminam juntas
  function corpo(c, A, B, base, claro, escuro, n, borda) {
    var a = curva(A, 120), b = curva(B, 120); forma(c, a.concat(b.slice().reverse()), cor(base, 1));
    tecido(c, a, b, n, 1.15, function (u, v) { return [mix(claro, escuro, v), .95]; });
    contorno(c, a, borda); contorno(c, b, borda); return [a, b];
  }
  // nadadeira de raios: do lombo (raiz) à borda, com a membrana entre eles
  function nadadeira(c, raiz, ponta, tom, fundo, n) {
    var a = curva(raiz, n), b = curva(ponta, n); forma(c, a.concat(b.slice().reverse()), cor(fundo, 1));
    for (var i = 0; i <= n; i++) { c.strokeStyle = cor(tom, .95); c.lineWidth = 1.3; linha(c, [a[i], b[i]]); }
    contorno(c, b, tom, 1.3);
  }
  // braço que afina: espinha riscada ao longo, com largura w0 -> w1
  function braco(c, esp, w0, w1, claro, escuro, base, borda) {
    var p = curva(esp, 70), A = [], B = [];
    p.forEach(function (q, i) { var d = p[Math.min(69, i + 1)], e = p[Math.max(0, i - 1)], dx = d[0] - e[0], dy = d[1] - e[1], m = Math.hypot(dx, dy) || 1, w = U.lerp(w0, w1, Math.pow(i / 70, .8)) / 2; A.push([q[0] - dy / m * w, q[1] + dx / m * w]); B.push([q[0] + dy / m * w, q[1] - dx / m * w]); });
    forma(c, A.concat(B.slice().reverse()), cor(base, 1)); tecido(c, A, B, Math.max(5, w0 / 1.8), 1, function (u, v) { return [mix(claro, escuro, v), .95]; }); contorno(c, A, borda, 1.2); contorno(c, B, borda, 1.2);
    return [A, B, p];
  }

  // água-viva-da-lua (Aurelia aurita): sino translúcido, quatro gônadas em ferradura, franja fina
  function aguaViva(c) {
    var i, k, dom = curva([[52, 98], [62, 52], [102, 20], [150, 11], [198, 20], [238, 52], [248, 98]], 120), bar = [];
    brilho(c, 150, 110, 108, AGUA, .32);
    for (i = 0; i <= 120; i++) bar.push([52 + 196 * i / 120, 98 + 13 * Math.sin(Math.PI * i / 120) + 3.4 * Math.sin(i / 120 * TAU * 8)]);
    for (i = 0; i <= 56; i++) { var x = 58 + 184 * i / 56, L = 34 + 26 * Math.abs(Math.sin(i * 1.7)), l = []; for (k = 0; k <= 20; k++) l.push([x + (x - 150) * .1 * k / 20 + 4 * Math.sin(k * .5 + i), 104 + L * k / 20]); c.strokeStyle = cor(mix(AGUA, CREME, .4), .7); c.lineWidth = 1; linha(c, l); }
    [-36, -12, 13, 37].forEach(function (d, n) { // braços orais franzidos
      var A = [], B = []; for (k = 0; k <= 60; k++) { var u = k / 60, m = 150 + d * (1 + u * .55) + 7 * Math.sin(u * 5 + n), w = 10 * (1 - u * .8); A.push([m - w - 3 * Math.sin(u * 40), 98 + 108 * u - Math.abs(d) * .35 * u]); B.push([m + w + 3 * Math.sin(u * 40 + 2), 98 + 108 * u - Math.abs(d) * .35 * u]); }
      forma(c, A.concat(B.slice().reverse()), cor([78, 128, 136], .8)); tecido(c, A, B, 7, 1, function (u) { return [mix(CREME, AGUA, u), .95]; }); contorno(c, A, CREME, 1); contorno(c, B, CREME, 1);
    });
    forma(c, dom.concat(bar.slice().reverse()), cor([58, 112, 126], 1));
    tecido(c, dom, bar, 34, 1.15, function (u, v) { return [mix([226, 246, 238], [92, 164, 168], v * .8 + .2 * Math.abs(u - .4)), .85]; });
    for (i = 1; i < 16; i++) { var q = Math.round(120 * i / 16); c.strokeStyle = cor(CREME, .4); c.lineWidth = 1; linha(c, curva([[150, 12], [150 + (bar[q][0] - 150) * .72, 44], bar[q]], 24)); }
    [[110, 60, -.3], [136, 72, -.08], [166, 72, .08], [192, 60, .3]].forEach(function (g) { for (k = 0; k < 6; k++) { c.strokeStyle = cor(mix([255, 226, 160], [206, 128, 92], k / 6), 1); c.lineWidth = 1.7; c.beginPath(); c.ellipse(g[0], g[1], 12.5 - k * 1.5, 15 - k * 1.8, g[2], Math.PI * .72, Math.PI * 2.28); c.stroke(); } });
    contorno(c, dom, [240, 250, 244], 2); contorno(c, bar, [240, 250, 244], 1.8);
  }

  // peixe-lanterna (Myctophum punctatum): olho enorme, focinho rombudo, fileiras de luzes na barriga
  function peixeLanterna(c) {
    var i; brilho(c, 125, 111, 108, [120, 220, 230], .32);
    nadadeira(c, [[228, 104], [230, 112], [228, 120]], [[282, 58], [258, 111], [282, 168]], [170, 206, 214], [48, 84, 108], 18);
    nadadeira(c, [[128, 60], [146, 64], [166, 71]], [[140, 26], [166, 34], [184, 58]], [170, 206, 214], [48, 84, 108], 11);
    nadadeira(c, [[146, 160], [166, 152], [190, 142]], [[158, 186], [184, 178], [200, 158]], [170, 206, 214], [48, 84, 108], 11);
    var T = [[24, 112], [34, 78], [70, 56], [122, 56], [180, 78], [230, 102]], B = [[24, 112], [32, 142], [70, 162], [122, 166], [180, 148], [230, 122]];
    corpo(c, T, B, [44, 82, 112], [86, 138, 168], [196, 214, 210], 46, [226, 240, 236]);
    c.strokeStyle = cor([20, 46, 70], .55); c.lineWidth = 1.1; for (i = 0; i < 11; i++) for (var j = -3; j <= 3; j++) { var x = 112 + i * 11, h = 44 * (1 - Math.pow((x - 90) / 170, 2)); if (Math.abs(j) * 11 < h - 4) { c.beginPath(); c.arc(x + (j % 2 ? 5 : 0), 110 + j * 11, 6, -1.2, 1.2); c.stroke(); } }
    c.strokeStyle = cor([22, 48, 70], .9); c.lineWidth = 2; linha(c, curva([[98, 66], [108, 108], [96, 156]], 30)); linha(c, curva([[25, 118], [52, 132], [82, 134]], 20));
    G.olho(c, 64, 98, 24, [150, 226, 224]);
    nadadeira(c, [[110, 122], [114, 128], [112, 134]], [[142, 128], [146, 142], [134, 154]], [214, 234, 230], [70, 112, 136], 9);
    [[60, 150], [78, 155], [96, 157], [114, 157], [132, 154], [150, 149], [168, 143], [186, 137], [204, 130], [120, 140], [140, 135], [172, 126]].forEach(function (p) { luz(c, p[0], p[1], 3, [120, 232, 240]); });
  }

  // krill-antártico (Euphausia superba): carapaça, seis anéis, cesto de pernas de pluma, antenas longas
  function krill(c) {
    var i, k, P = curva([[70, 92], [112, 76], [160, 78], [204, 98], [234, 134], [246, 172]], 120), R = [226, 118, 84], CL = [255, 214, 176];
    c.lineCap = 'round';
    [[[58, 84], [30, 56], [28, 24], [66, 10]], [[58, 88], [18, 74], [8, 118], [16, 176]], [[60, 90], [30, 94], [26, 136], [40, 190]]].forEach(function (a) { contorno(c, curva(a, 50), CL, 1.5); });
    for (i = 0; i < 9; i++) { // cesto de alimentação
      var x = 78 + i * 9, l = curva([[x, 104], [x - 5, 134], [x - 24, 160 - i], [x - 30 + i, 184 - i * 2]], 34); contorno(c, l, [240, 156, 118], 1.7);
      for (k = 6; k < 34; k += 2) { c.strokeStyle = cor(CL, .6); c.lineWidth = .8; linha(c, [l[k], [l[k][0] - 9, l[k][1] + 6]]); }
    }
    [40, 52, 64, 75, 86].forEach(function (q) { var p = P[q + 18]; var d = P[q + 19], nx = -(d[1] - p[1]), ny = d[0] - p[0], m = Math.hypot(nx, ny); nx /= m; ny /= m; var o = [p[0] + nx * 16, p[1] + ny * 16]; braco(c, [o, [o[0] + nx * 14 - 5, o[1] + ny * 14], [o[0] + nx * 26 - 14, o[1] + ny * 26 + 4]], 9, 2, CL, R, [206, 104, 78], CL); });
    var A = [], B = []; P.forEach(function (p, i) { var d = P[Math.min(119, i + 1)], e = P[Math.max(0, i - 1)], dx = d[0] - e[0], dy = d[1] - e[1], m = Math.hypot(dx, dy) || 1, u = i / 120, w = (u < .4 ? 25 * Math.sqrt(Math.min(1, (u + .03) / .16)) : 25 - (u - .4) * 24); A.push([p[0] + dy / m * w * .8, p[1] - dx / m * w * .8]); B.push([p[0] - dy / m * w, p[1] + dx / m * w]); });
    [-.9, -.45, 0, .45, .9].forEach(function (a) { var f = Math.PI * .44 + a * .75; braco(c, [[245, 168], [245 + 20 * Math.cos(f), 168 + 20 * Math.sin(f)], [245 + 42 * Math.cos(f), 168 + 42 * Math.sin(f)]], 7, 12, CL, R, [214, 108, 80], CL); });
    forma(c, A.concat(B.slice().reverse()), cor([206, 100, 76], 1)); tecido(c, A, B, 26, 1.15, function (u, v) { return [mix([255, 206, 164], [190, 82, 66], v), .92]; });
    for (i = 0; i < 6; i++) { k = 50 + i * 12; contorno(c, curva([A[k], [(A[k][0] + B[k][0]) / 2 + 6, (A[k][1] + B[k][1]) / 2 + 2], B[k]], 14), [118, 44, 44], 1.8); }
    contorno(c, A, CL, 1.8); contorno(c, B, CL, 1.8); contorno(c, curva([A[2], [48, 78], [62, 90]], 14), CL, 2);
    c.fillStyle = cor([20, 22, 40], 1); c.beginPath(); c.arc(68, 88, 11.5, 0, TAU); c.fill(); c.strokeStyle = cor(CL, 1); c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 84, 3.2, 0, TAU); c.fill();
    [58, 70, 82, 94].forEach(function (q) { luz(c, B[q][0] - 1, B[q][1] - 6, 2.7, [130, 220, 250]); });
  }

  // lula-vampiro (Vampyroteuthis infernalis): duas nadadeiras em orelha, olho azul, manto de braços com espinhos moles
  function lulaVampiro(c) {
    var i, k, BR = [160, 52, 52], CL = [244, 158, 128], ES = [92, 24, 40];
    [-1, 1].forEach(function (s) { var a = curva([[150 + s * 30, 46], [150 + s * 40, 34], [150 + s * 78, 16], [150 + s * 88, 40], [150 + s * 62, 62], [150 + s * 34, 66]], 60), o = curva([[150 + s * 28, 48], [150 + s * 31, 56], [150 + s * 34, 66]], 60); forma(c, a, cor(BR, 1)); tecido(c, a, o, 13, 1.1, function (u, v) { return [mix(CL, ES, v), .9]; }); contorno(c, a, CL, 1.6); });
    // capa: membrana entre oito braços
    var N = 8, topo = [], barra = []; for (i = 0; i <= 140; i++) { var u = i / 140, a = (u - .5) * 2, f = Math.abs(Math.sin(u * Math.PI * (N - 1))); topo.push([150 + a * 34, 112 - 6 * Math.cos(a * 1.5)]); barra.push([150 + a * 116, 200 - 34 * a * a - f * 24]); }
    var L = curva([[116, 112], [90, 134], [58, 150], [34, 166]], 40), D = L.map(function (p) { return [300 - p[0], p[1]]; });
    forma(c, topo.concat(D, barra.slice().reverse(), L.slice().reverse()), cor([110, 30, 44], 1));
    for (k = 0; k <= 34; k++) { var l = []; for (i = 0; i <= 140; i++) { var v = k / 34, al = 1 - .16 * Math.sin(v * Math.PI) * Math.abs((i / 140 - .5) * 2); l.push([150 + (U.lerp(topo[i][0], barra[i][0], v) - 150) * al, U.lerp(topo[i][1], barra[i][1], v)]); } c.strokeStyle = cor(mix([226, 116, 98], ES, v * .8), .9); c.lineWidth = 1.1; linha(c, l); }
    for (k = 0; k < N; k++) { var t = k / (N - 1), aa = (t - .5) * 2, p = curva([[150 + aa * 34, 112 - 6 * Math.cos(aa * 1.5)], [150 + aa * 66, 146], [150 + aa * 116, 200 - 34 * aa * aa], [150 + aa * 124, 210 - 34 * aa * aa]], 40); contorno(c, p, CL, 2.4); for (i = 8; i < 36; i += 4) [-1, 1].forEach(function (s) { c.strokeStyle = cor([255, 206, 178], .85); c.lineWidth = 1.2; linha(c, [p[i], [p[i][0] + s * 5, p[i][1] + 4]]); }); }
    contorno(c, barra, CL, 1.4);
    corpo(c, [[150, 14], [122, 22], [108, 56], [108, 92], [122, 122], [150, 128]], [[150, 14], [178, 22], [192, 56], [192, 92], [178, 122], [150, 128]], BR, [240, 146, 118], [128, 36, 46], 40, CL);
    [-1, 1].forEach(function (s) { G.olho(c, 150 + s * 24, 92, 15.5, [128, 206, 246]); luz(c, 150 + s * 20, 32, 3.4, [140, 220, 250]); });
  }

  // tamboril-negro (Melanocetus johnsonii): boca para cima, dentes longos, isca que acende
  function tamboril(c) {
    var i; brilho(c, 52, 38, 38, [140, 240, 226], .7);
    nadadeira(c, [[232, 104], [238, 118], [232, 134]], [[280, 84], [290, 120], [278, 158]], [196, 166, 140], [84, 60, 62], 11);
    nadadeira(c, [[186, 50], [204, 60], [218, 76]], [[204, 22], [230, 34], [240, 58]], [196, 166, 140], [84, 60, 62], 10);
    nadadeira(c, [[190, 178], [206, 170], [220, 156]], [[204, 202], [226, 194], [240, 172]], [196, 166, 140], [84, 60, 62], 9);
    corpo(c, [[60, 78], [96, 48], [146, 36], [196, 52], [226, 86], [236, 116]], [[42, 140], [66, 186], [120, 204], [178, 190], [220, 156], [236, 118]], [132, 94, 92], [176, 134, 116], [52, 34, 46], 56, [226, 190, 160]);
    var sup = curva([[60, 78], [82, 92], [112, 104], [142, 122]], 40), inf = curva([[42, 140], [72, 150], [108, 146], [142, 122]], 40);
    forma(c, curva([[60, 78], [44, 104], [42, 140]], 20).concat(inf, sup.slice().reverse()), cor([22, 14, 26], 1));
    [3, 9, 15, 21, 27].forEach(function (k, n) { var p = sup[k], h = [25, 30, 25, 19, 12][n]; forma(c, [[p[0] - 3.5, p[1]], [p[0] + 3.5, p[1] + 2], [p[0] - 3, p[1] + h]], cor([250, 246, 230], 1)); });
    [2, 7, 13, 19, 26].forEach(function (k, n) { var p = inf[k], h = [32, 34, 27, 21, 13][n]; forma(c, [[p[0] - 4, p[1] + 1], [p[0] + 4, p[1] + 1], [p[0] - 2, p[1] - h]], cor([255, 252, 240], 1)); });
    contorno(c, sup, [236, 200, 170], 3); contorno(c, inf, [236, 200, 170], 3.4);
    G.olho(c, 122, 78, 9.5, [150, 226, 216]);
    contorno(c, curva([[112, 46], [98, 12], [66, 8], [52, 32]], 40), [226, 190, 160], 3); luz(c, 52, 36, 8, [130, 240, 224]);
    nadadeira(c, [[176, 122], [180, 134], [174, 146]], [[206, 112], [214, 136], [200, 158]], [220, 186, 156], [98, 70, 70], 9);
  }

  // sardinha-verdadeira (Sardinella brasiliensis): corpo de fuso, escamas de prata, pintas no flanco
  function sardinha(c) {
    var i, j; var F = [96, 132, 150], T = [214, 232, 236];
    nadadeira(c, [[238, 104], [242, 111], [238, 118]], [[292, 66], [262, 111], [292, 158]], T, F, 18);
    nadadeira(c, [[132, 76], [150, 78], [172, 84]], [[142, 44], [162, 56], [182, 76]], T, F, 11);
    nadadeira(c, [[140, 146], [148, 146], [156, 144]], [[150, 166], [160, 166], [168, 158]], T, F, 7);
    nadadeira(c, [[186, 136], [204, 130], [222, 124]], [[194, 150], [212, 142], [226, 132]], T, F, 9);
    var K = corpo(c, [[10, 112], [40, 88], [92, 74], [150, 76], [206, 94], [242, 105]], [[10, 112], [40, 134], [92, 148], [150, 146], [206, 129], [242, 117]], [150, 178, 186], [44, 98, 128], [242, 246, 240], 48, [236, 246, 246]);
    c.lineWidth = 1; for (i = 0; i < 17; i++) for (j = -3; j <= 4; j++) { var x = 80 + i * 9.4 + (j % 2 ? 4.7 : 0), q = K[0][Math.min(120, Math.round((x - 10) / 232 * 120))], z = K[1][Math.min(120, Math.round((x - 10) / 232 * 120))], y = 111 + j * 8; if (y > q[1] + 5 && y < z[1] - 5) { c.strokeStyle = cor([32, 74, 102], .5); c.beginPath(); c.arc(x, y, 5, -1.25, 1.25); c.stroke(); } }
    c.fillStyle = cor([24, 52, 78], .85); for (i = 0; i < 7; i++) { c.beginPath(); c.arc(88 + i * 18, 99 + Math.abs(i - 1) * .9, 3.6 - i * .22, 0, TAU); c.fill(); }
    c.strokeStyle = cor([32, 68, 92], .9); c.lineWidth = 2; linha(c, curva([[66, 82], [76, 110], [64, 140]], 24)); linha(c, curva([[11, 113], [22, 120], [34, 120]], 12));
    G.olho(c, 42, 106, 12, [236, 214, 140]);
    nadadeira(c, [[76, 122], [80, 126], [78, 132]], [[108, 128], [110, 138], [98, 146]], T, F, 8);
  }

  // golfinho-nariz-de-garrafa (Tursiops truncatus), em arco de salto
  function golfinho(c) {
    var i, CL = [206, 224, 234], ES = [58, 92, 124], base = [92, 128, 156];
    var cx = [[34, 134], [64, 96], [114, 66], [168, 66], [216, 98], [246, 146]];
    // cauda, na horizontal, vista de três quartos
    [[[244, 142], [268, 146], [294, 164], [262, 168], [250, 156]], [[250, 142], [250, 166], [236, 200], [226, 176], [240, 150]]].forEach(function (f) { var a = curva(f, 60); forma(c, a, cor(base, 1)); tecido(c, a.slice(0, 31), a.slice(30).reverse(), 12, 1, function (u, v) { return [mix(CL, ES, v), .9]; }); contorno(c, a.concat([a[0]]), [226, 240, 246], 1.5); });
    var dor = curva([[142, 60], [154, 40], [184, 20], [178, 44], [186, 70]], 60); forma(c, dor, cor(ES, 1)); tecido(c, dor.slice(0, 31), dor.slice(30).reverse(), 14, 1, function (u, v) { return [mix(CL, ES, v), .9]; }); contorno(c, dor, [226, 240, 246], 1.5);
    var T = [[16, 143], [20, 134], [36, 128], [53, 121], [62, 94], [98, 60], [146, 50], [198, 68], [230, 106], [250, 146]], B = [[16, 143], [24, 151], [46, 150], [66, 145], [88, 135], [118, 122], [158, 118], [196, 126], [226, 140], [244, 156]];
    var K = corpo(c, T, B, base, [60, 98, 132], [240, 242, 234], 52, [226, 240, 246]);
    c.strokeStyle = cor([40, 66, 92], .95); c.lineWidth = 1.9; linha(c, curva([[17, 143], [38, 141], [58, 135], [70, 126], [74, 127]], 30));
    G.olho(c, 84, 114, 7, [150, 176, 190]);
    var pe = curva([[104, 118], [112, 144], [138, 172], [140, 146], [130, 120]], 60); forma(c, pe, cor(ES, 1)); tecido(c, pe.slice(0, 31), pe.slice(30).reverse(), 12, 1, function (u, v) { return [mix(CL, ES, v), .9]; }); contorno(c, pe, [226, 240, 246], 1.6);
  }

  // polvo-comum (Octopus vulgaris): cabeça em saco inclinada, olho de pupila deitada, oito braços com ventosas
  function polvo(c) {
    var CL = [255, 196, 142], ES = [148, 58, 52], base = [196, 94, 66];
    function br(p, w, vent) { var r = braco(c, p, w, 2.5, CL, ES, base, [255, 216, 176]); if (vent) for (var i = 6; i < 62; i += 4.5) { var k = Math.round(i), a = r[vent > 0 ? 0 : 1][k], m = r[2][k], z = 2.7 * (1 - i / 80); c.fillStyle = cor([255, 240, 214], 1); c.beginPath(); c.arc(a[0] * .72 + m[0] * .28, a[1] * .72 + m[1] * .28, z, 0, TAU); c.fill(); c.strokeStyle = cor(ES, .9); c.lineWidth = .8; c.stroke(); } }
    br([[122, 118], [80, 106], [44, 118], [30, 92], [50, 78], [60, 92]], 17, 0); br([[182, 118], [222, 112], [252, 128], [276, 108], [264, 84], [248, 96]], 17, 0);
    br([[118, 128], [72, 134], [34, 156], [10, 148], [14, 126], [28, 132]], 19, 1); br([[186, 128], [232, 142], [262, 168], [288, 156], [282, 136], [270, 144]], 19, -1);
    br([[124, 136], [92, 162], [60, 192], [30, 200], [20, 182], [34, 176]], 20, 1); br([[180, 136], [206, 166], [232, 196], [262, 206], [274, 190], [260, 184]], 20, -1);
    br([[140, 140], [128, 172], [110, 202], [84, 212], [76, 198], [88, 192]], 20, 1); br([[164, 140], [170, 174], [184, 204], [208, 212], [218, 198], [206, 192]], 20, -1);
    corpo(c, [[106, 122], [100, 92], [104, 50], [138, 14], [184, 14], [210, 46], [206, 86], [196, 124]], [[106, 122], [116, 140], [130, 147], [146, 149], [160, 149], [174, 146], [188, 138], [196, 124]], base, [255, 190, 134], [152, 62, 54], 62, [255, 216, 176]);
    for (var i = 0; i < 24; i++) { var t = i * 2.39996, d = Math.sqrt((i + .5) / 24), x = 151 + 39 * d * Math.cos(t), y = 50 + 34 * d * Math.sin(t); c.fillStyle = cor([136, 48, 46], .5); c.beginPath(); c.arc(x, y, 1.6 + 2 * U.ruido(i, i), 0, TAU); c.fill(); }
    [[124, 104], [178, 104]].forEach(function (p) { c.strokeStyle = cor(ES, .8); c.lineWidth = 1.2; for (var k = 0; k < 4; k++) { c.beginPath(); c.arc(p[0], p[1], 16 + k * 2, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); } G.olho(c, p[0], p[1], 13, [250, 212, 120]); });
  }

  G.criaturas = { 'agua-viva': aguaViva, 'peixe-lanterna': peixeLanterna, krill: krill, 'lula-vampiro': lulaVampiro, tamboril: tamboril, sardinha: sardinha, golfinho: golfinho, polvo: polvo };
})();
