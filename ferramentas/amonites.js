/* Nautilus.math: os amonites do nível avançado, na mesma técnica dos bichos (só linha fina, calculada por fórmula).
   Cada concha é um tubo em volta de uma curva central: a espiral r = R·e^(b·θ) nas espécies enroladas, uma reta no Baculites,
   uma hélice vista de lado no Turrilites. As costelas entram na conta da luz (mudam a normal da superfície), e a sutura,
   a linha onde a parede das câmaras encontra a concha, é simples nas espécies antigas e fractal nas mais novas, como na rocha.
   Cada espécie sai em dois estados: em pedra e opalizada (a amolita, a cor que alguns fósseis ganham de verdade). */
(function () {
  'use strict';
  var G = window.NMGenerativa, U = G.util, cor = U.cor, mix = U.mix, lerp = U.lerp, linha = U.linha, forma = U.forma, ruido = U.ruido, TAU = Math.PI * 2;
  var NOITE = [12, 22, 40], CREME = [250, 243, 224];
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function semente(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // rampa de cores: pedra vai do escuro ao creme; opala percorre terra, ouro, verde, água e violeta
  function pedra(base) { return function (l) { return l < .5 ? mix([22, 30, 46], base, l * 2) : mix(base, CREME, (l - .5) * 2); }; }
  var OPALA = [[214, 74, 44], [240, 150, 52], [246, 208, 96], [116, 196, 112], [58, 186, 176], [84, 128, 210], [158, 98, 190], [214, 74, 44]];
  function opala(q, l) { q = ((q % 1) + 1) % 1 * 7; var i = Math.floor(q), c = mix(OPALA[i], OPALA[i + 1], q - i); return l < .45 ? mix([20, 22, 44], c, l / .45) : mix(c, [255, 252, 238], (l - .45) * 1.25); }

  // um tubo: centro(s) → [x, y], meia largura(s), s de 0 (ápice) a 1 (abertura). u vai de -1 (umbigo) a 1 (ventre).
  function tubo(c, o) {
    var n = o.n, m = 22, P = [], i, j;
    for (i = 0; i <= n; i++) {
      var s = i / n, a = o.centro(s), b = o.centro(Math.min(1, s + 1e-4)), a0 = o.centro(Math.max(0, s - 1e-4)), dx = b[0] - a0[0], dy = b[1] - a0[1], d = Math.hypot(dx, dy) || 1;
      P.push({ s: s, x: a[0], y: a[1], tx: o.fixa ? o.fixa[0] : dx / d, ty: o.fixa ? o.fixa[1] : dy / d, w: o.larg(s) });
    }
    // lado de fora: a normal à esquerda do sentido de crescimento, ou à direita, conforme a espécie
    var L = o.lado || 1;
    function pt(p, u) { return [p.x + L * p.ty * p.w * u, p.y - L * p.tx * p.w * u]; }
    function ptS(s, u) { var k = Math.max(0, Math.min(n, s * n)), q = Math.floor(k), f = k - q, A = pt(P[q], u), B = pt(P[Math.min(n, q + 1)], u); return [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; }
    // o corpo cheio vai sempre um pouco à frente das linhas curvas, para a volta nova cobrir a antiga sem apagar o próprio desenho
    var passo = o.passo || 9, frente = Math.ceil(n * o.dc * 1.5) + 2, cheio = 0, prox = 0;
    for (i = 0; i < n; i += passo) {
      var fim = Math.min(n, i + passo), A = [], B = [], ate = Math.min(n, fim + frente);
      for (j = Math.max(0, cheio - 2); j <= ate; j++) { A.push(pt(P[j], -1)); B.push(pt(P[j], 1)); }
      cheio = ate;
      // sombra que a volta nova faz na antiga, e o corpo cheio
      if (o.sombra !== false) { c.strokeStyle = cor([4, 8, 18], .5); c.lineWidth = 5; linha(c, A); }
      forma(c, A.concat(B.reverse()), cor(o.fundo, 1));
      for (j = i; j < fim; j++) {
        var p = P[j], curvaCost = o.curva || function () { return 0; };
        var ant = null;
        for (var k = 0; k <= m; k++) {
          var u = -1 + 2 * k / m, desl = curvaCost(u) * o.dc, q = Math.max(0, Math.min(1, p.s + desl)), pp = ptS(q, u);
          if (ant) {
            var um = u - 1 / m, ph = o.fase(p.s) * TAU, larguraF = o.costela(um, p.s);
            var dv = o.divide == null ? 0 : sm(o.divide - .12, o.divide + .12, um), rib = lerp(Math.cos(ph), -Math.cos(ph * 2), dv), dr = -lerp(Math.sin(ph), -Math.sin(ph * 2), dv) * larguraF;
            var ang = um * 1.36, nr = Math.sin(ang), nz = Math.cos(ang);
            // normal = para fora do tubo + inclinação da costela no sentido do crescimento
            var nx = L * p.ty * nr - p.tx * dr, ny = -L * p.tx * nr - p.ty * dr, nn = Math.hypot(nx, ny, nz);
            var luz = (nx * -.52 + ny * -.62 + nz * .6) / nn;
            luz = .16 + .66 * Math.max(0, luz) + .1 * rib * Math.min(1, larguraF * 2);
            if (o.luz) luz *= o.luz(p.s, um);
            var t = o.tubo ? o.tubo(um, p.s) : 0; luz += t;
            luz += (ruido(pp[0] * .09, pp[1] * .09) - .5) * .16;
            luz = Math.max(.02, Math.min(1, luz));
            var ct = o.opala ? opala(o.matiz + p.s * o.giroCor + um * .07 + ruido(pp[0] * .02, pp[1] * .02) * .42, luz * .98) : o.tinta(luz);
            c.strokeStyle = cor(ct, .95); c.lineWidth = o.traco || 1.05; c.beginPath(); c.moveTo(ant[0], ant[1]); c.lineTo(pp[0], pp[1]); c.stroke();
          }
          ant = pp;
        }
      }
      while (o.septos && prox < o.septos.length && (o.septos[prox] + o.dsut(o.septos[prox])) * n < i - frente) { sutura(o.septos[prox], prox); prox++; }
    }
    while (o.septos && prox < o.septos.length) { sutura(o.septos[prox], prox); prox++; }
    // sutura: a borda de cada parede interna, desenhada até a câmara de moradia
    function sutura(s0, w) {
      var l = []; for (var k = 0; k <= 220; k++) { var u = -1 + 2 * k / 220; l.push(ptS(s0 + o.sutura(u, w) * o.dsut(s0), u)); }
      c.strokeStyle = o.opala ? cor([26, 20, 40], .6) : cor([14, 22, 38], .5); c.lineWidth = 1.5; linha(c, l);
      c.strokeStyle = cor(CREME, o.opala ? .85 : .42); c.lineWidth = .75; linha(c, l.map(function (p) { return [p[0] - .9, p[1] - .9]; }));
    }
    // contorno e boca
    var ex = [], de = []; P.forEach(function (p) { ex.push(pt(p, 1)); de.push(pt(p, -1)); });
    return { ex: ex, de: de, P: P, ptS: ptS, pt: pt };
  }
  // suturas: goniatítica (ondas lisas com lobo em ponta), ceratítica (selas lisas, lobos serrilhados) e amonítica (ondas dentro de ondas)
  var SUT = {
    lisa: function (u) { var x = (u + 1) * 2.2; return .55 * Math.sin(x * TAU / 2) - .7 * Math.exp(-Math.pow((u - .15) / .1, 2)); },
    ceratita: function (u) { var x = (u + 1) * 2.4 * Math.PI, v = Math.sin(x); return .8 * v + (v < -.25 ? .22 * Math.abs(Math.sin(x * 7)) * (-v) : 0); },
    fractal: function (u) { var x = (u + 1) * 2.6 * Math.PI, y = 0, a = .7, f = 1; for (var k = 0; k < 4; k++) { y += a * (Math.abs(Math.sin(x * f / 1.4 + k)) * 2 - 1); a *= .5; f *= 2.7; } return y; },
  };

  // concha enrolada num plano: b abre a espiral, k diz quanto a volta nova deixa ver da antiga (1 = só encosta)
  function enrolada(c, W, H, o) {
    var voltas = o.voltas, R = o.R || Math.min(W, H) * .455, fm = voltas * TAU, f0 = o.f0 == null ? -.15 : o.f0, cx = W * .5 + (o.dx || 0), cy = H * .5 + (o.dy || 0), g = o.gira || 1;
    function Rf(f) { return R * Math.exp(o.b * (f - fm)); }
    function ang(f) { return f0 + (f - fm) * g; }
    var n = Math.round(R * voltas * 2.3);
    // s é proporcional ao comprimento, para as linhas ficarem com a mesma distância por toda a concha
    var c0 = Math.exp(-o.b * fm), fDe = function (s) { return fm + Math.log(c0 + (1 - c0) * s) / o.b; };
    var esp = function (f) { var e = Rf(f), i = Math.min(e * .97, Rf(f - TAU) * o.k); return [(e + i) / 2, (e - i) / 2]; };
    var sept = []; for (var f = fm - TAU * 1.75; f < fm - TAU * (o.moradia || .55); f += TAU / (o.nsep || 15)) sept.push((Math.exp(o.b * (f - fm)) - c0) / (1 - c0));
    var t = tubo(c, Object.assign({
      n: n, lado: g, centro: function (s) { var f = fDe(s), r = esp(f)[0], a = ang(f); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, larg: function (s) { return esp(fDe(s))[1]; },
      fase: function (s) { return fDe(s) / TAU * o.costelas; }, dc: .03, giroCor: .42, septos: sept, sutura: SUT[o.sut || 'fractal'], dsut: function (s) { return .012 + .02 * s; },
    }, o));
    if (o.quilha) { c.strokeStyle = cor(o.opala ? [255, 250, 230] : mix(o.base, CREME, .7), .8); c.lineWidth = 2; linha(c, t.P.slice(n * (Math.exp(-o.b * TAU * .985) - c0) / (1 - c0) | 0).map(function (p) { return t.pt(p, .97); })); }
    acabar(c, t, Object.assign({}, o, { desde: (Math.exp(-o.b * TAU * .985) - c0) / (1 - c0) }), true);
    return t;
  }
  function acabar(c, t, o, boca) {
    var clara = o.opala ? [255, 246, 214] : mix(o.base, CREME, .75);
    c.strokeStyle = cor([6, 12, 24], .8); c.lineWidth = 2.4; var fora = t.ex.slice(o.desde ? t.ex.length * o.desde | 0 : 0); linha(c, fora); if (!o.desde) linha(c, t.de.slice(t.de.length * .1 | 0));
    c.strokeStyle = cor(clara, .8); c.lineWidth = 1.1; linha(c, fora.map(function (p) { return [p[0] - .7, p[1] - .7]; }));
    if (boca) { var l = [], u; for (u = -1; u <= 1.001; u += .05) l.push(t.ptS(1 - (o.curva ? 0 : .004) - .012 * (1 - u * u) * (o.bocaR || 1), u)); c.strokeStyle = cor([8, 14, 28], .9); c.lineWidth = 6; linha(c, l); c.strokeStyle = cor(clara, .95); c.lineWidth = 2.2; linha(c, l); }
  }
  var falc = function (u) { return .9 * Math.sin((u + .1) * 2.6) + .5 * u * u; }, reta = function (u) { return .25 * u * u; }, proj = function (u) { return .2 * u + 1.2 * Math.pow(Math.max(0, u), 3); };

  var P1 = [150, 132, 104], P2 = [138, 140, 132], P3 = [122, 134, 150], P4 = [164, 120, 86];

  var ESP = {
    // Baculites: a concha que desistiu de enrolar. Um tubo reto que afina, com suturas fractais.
    baculites: function (c, W, H, o) {
      var a = [W * .2, H * .1], b = [W * .8, H * .87], sept = []; for (var s = .06; s < .68; s += .052 + s * .03) sept.push(s);
      var t = tubo(c, Object.assign({ n: 470, passo: 470, base: P2, centro: function (s) { return [lerp(a[0], b[0], s) + 12 * Math.sin(s * 3), lerp(a[1], b[1], s) - 10 * Math.sin(s * 3)]; }, larg: function (s) { return 9 + 35 * s; }, lado: 1, fase: function (s) { return 15 * Math.pow(s, .7); }, costela: function (u, s) { return .1 + .22 * sm(.6, .8, s); }, curva: function (u) { return u * u * .8; }, dc: .05, giroCor: .4, septos: sept, sutura: SUT.fractal, dsut: function (s) { return .012 + .022 * s; }, sombra: false }, o));
      acabar(c, t, Object.assign({ base: P2 }, o), true);
    },
    // Placenticeras: disco liso e fechado, a espécie da amolita do Canadá
    placenticeras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 3, b: .15, k: .34, costelas: 14, base: P1, costela: function (u) { return .1 * sm(-.4, .4, u); }, curva: falc, nsep: 19, moradia: .4 }, o)); },
    // Turrilites: enrolado em torre, como um caracol, com quatro fileiras de nós
    turrilites: function (c, W, H, o) {
      var voltas = 7, ex = W * .5, base = o.base || P3, ap = null;
      c.save(); c.translate(W / 2, H / 2); c.rotate(-.2); c.translate(-W / 2, -H / 2);
      for (var v = 0; v < voltas; v++) {
        (function (v) {
          var esc = function (q) { return Math.pow((q + 1.2) / (voltas + .9), 1.05); }, yq = function (q) { return H * .05 + H * .82 * Math.pow((q + .9) / (voltas + .6), 1.35); };
          var t = tubo(c, Object.assign({ n: 60 + v * 34, passo: 400, base: base, lado: -1, sombra: false, fixa: [.995, .1],
            centro: function (s) { var th = (s - .5) * Math.PI, q = v + s * .5; return [ex + Math.sin(th) * W * .255 * esc(q), yq(q) + Math.cos(th) * 5 * esc(q)]; },
            larg: function (s) { var q = v + s * .5; return (yq(q + .55) - yq(q - .5)) * .57 * (.45 + .55 * Math.pow(1 - Math.pow(Math.abs(s - .5) * 2, 5), .5)); },
            fase: function (s) { return Math.asin(Math.max(-1, Math.min(1, (s - .5) * 2))) / Math.PI * 7; }, costela: function () { return .3; }, luz: function (s) { return .5 + .62 * Math.pow(Math.sin(Math.PI * (.08 + s * .8)), .8); },
            tubo: function (u, s) { var t = 0; [-.62, -.18, .22, .6].forEach(function (q) { t += Math.exp(-Math.pow((u - q) / .13, 2)); }); return .38 * t * Math.sin((s - .5) * Math.PI * 1.02 * 7); },
            dc: 0, giroCor: .1 }, o, { matiz: (o.matiz || 0) + v * .05 }));
          c.strokeStyle = cor([6, 12, 24], .85); c.lineWidth = 2.6; linha(c, t.de); linha(c, t.ex); c.strokeStyle = cor(o.opala ? [255, 246, 214] : mix(base, CREME, .7), .55); c.lineWidth = 1; linha(c, t.ex.map(function (p) { return [p[0], p[1] + 1.6]; }));
          if (v === voltas - 1) ap = t;
        })(v);
      }
      // abertura, voltada para baixo e para o lado
      var p = ap.P[ap.P.length - 1], q = [p.x - 24, p.y + 14]; c.save(); c.translate(q[0], q[1]); c.rotate(.5);
      for (var k = 26; k > 0; k--) { c.strokeStyle = cor(k > 23 ? mix(base, CREME, .7) : mix([8, 14, 28], base, k / 60), 1); c.lineWidth = 1.7; c.beginPath(); c.ellipse(0, 0, 27 * k / 26, 34 * k / 26, 0, 0, TAU); c.stroke(); } c.restore(); c.restore();
    },
    // Scaphites: começa enrolado, estica e termina num gancho
    scaphites: function (c, W, H, o) {
      var b = .17, fm = 2.6 * TAU, R = W * .285, cx = W * .41, cy = H * .4, pts = [], i;
      for (i = 0; i <= 220; i++) { var f = fm * i / 220, r = R * Math.exp(b * (f - fm)), ri = Math.min(r * .9, R * Math.exp(b * (f - TAU - fm)) * .5); pts.push([cx - Math.cos(fm - f + .1) * (r + ri) / 2, cy - Math.sin(fm - f + .1) * (r + ri) / 2, (r - ri) / 2]); }
      var u = pts[220], w = u[2];
      // haste reta e gancho
      for (i = 1; i <= 40; i++) pts.push([u[0] + 6 * i / 40, u[1] + W * .24 * i / 40, w * (1 + .1 * i / 40)]);
      var z = pts[pts.length - 1], rr = W * .165; for (i = 1; i <= 90; i++) { var a = Math.PI - Math.PI * 1.02 * i / 90; pts.push([z[0] + rr + Math.cos(a) * rr, z[1] + Math.sin(a) * rr, w * (1.1 - .36 * i / 90)]); }
      for (var v = 0; v < 14; v++) pts = pts.map(function (q, i) { if (i < 190 || i > pts.length - 2) return q; return [0, 1, 2].map(function (k) { return (pts[i - 1][k] + q[k] * 2 + pts[i + 1][k]) / 4; }); });
      var ac = [0]; for (i = 1; i < pts.length; i++) ac.push(ac[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      var tot = ac[ac.length - 1], em = function (s) { var d = s * tot, l = 0, h = ac.length - 1; while (h - l > 1) { var q = l + h >> 1; ac[q] <= d ? l = q : h = q; } var g = (d - ac[l]) / (ac[h] - ac[l] || 1); return [0, 1, 2].map(function (k) { return lerp(pts[l][k], pts[h][k], g); }); };
      var base = P4, t = tubo(c, Object.assign({ n: Math.round(tot * .95), base: base, lado: -1, centro: em, larg: function (s) { return em(s)[2]; }, fase: function (s) { return s * 46; }, costela: function (u, s) { return .5 * (.4 + .6 * sm(-.5, .3, u)); }, curva: reta, dc: .012, giroCor: .4 }, o));
      acabar(c, t, Object.assign({ base: base }, o), true);
    },
    // Cardioceras: costelas que avançam em ponta e quilha em corda, marca do Oxfordiano
    cardioceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 3.6, b: .125, k: .62, costelas: 30, base: P4, costela: function (u) { return .75 * (.5 + .5 * sm(-.8, 0, u)); }, curva: proj, dc: .045, quilha: true, nsep: 13 }, o)); },
    // Perisphinctes: voltas abertas, cada costela se divide em duas perto do ventre
    perisphinctes: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 5, b: .082, k: .86, costelas: 46, base: P1, costela: function (u) { return .85; }, curva: reta, divide: .25, nsep: 12, f0: .5 }, o)); },
    dactylioceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 6.5, b: .058, k: .97, costelas: 58, base: P2, costela: function (u) { return .95; }, curva: reta, nsep: 10, divide: .5, f0: -.6 }, o)); },
    hildoceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 4.6, b: .092, k: .88, costelas: 34, base: P3, costela: function (u) { return .75 * sm(-.35, .1, u); }, curva: falc, dc: .035, quilha: true, nsep: 13, gira: -1, f0: 3.4 }, o)); },
    harpoceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 3.3, b: .14, k: .56, costelas: 52, base: P4, costela: function () { return .62; }, curva: falc, dc: .05, quilha: true, nsep: 17 }, o)); },
    asteroceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 4.2, b: .112, k: .84, costelas: 23, f0: .25, base: P1, costela: function () { return 1.25; }, curva: proj, dc: .02, quilha: true, nsep: 13 }, o)); },
    promicroceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 5, b: .083, k: .99, costelas: 27, gira: -1, f0: 3.6, base: P2, costela: function (u) { return .9 + .9 * sm(.1, .9, u); }, curva: reta, nsep: 10 }, o)); },
    ceratites: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 3.8, b: .118, k: .76, costelas: 17, gira: -1, f0: 3.0, base: P4, costela: function (u) { return .9 * sm(-.9, .1, u); }, curva: reta, sut: 'ceratita', nsep: 15, moradia: .5, dsut: function (s) { return .012 + .014 * s; } }, o)); },
    ptychites: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 3, b: .13, k: .42, costelas: 13, f0: .6, base: P3, costela: function () { return .3; }, curva: falc, dc: .04, sut: 'ceratita', nsep: 17, moradia: .45 }, o)); },
    // Manticoceras: um dos primeiros amonoides, liso, com suturas em ondas simples
    manticoceras: function (c, W, H, o) { enrolada(c, W, H, Object.assign({ voltas: 3, b: .155, k: .6, costelas: 40, base: P1, costela: function () { return .12; }, curva: falc, dc: .06, sut: 'lisa', nsep: 13, moradia: .5, dsut: function (s) { return .014 + .02 * s; } }, o)); },
  };
  var MATIZ = { baculites: .1, placenticeras: 0, turrilites: .12, scaphites: .3, cardioceras: .05, perisphinctes: .2, dactylioceras: .35, hildoceras: .08, harpoceras: .28, asteroceras: .92, promicroceras: .4, ceratites: 0, ptychites: .22, manticoceras: .02 };
  function amonite(c, W, H, nome, op) {
    var o = op ? { opala: true, matiz: MATIZ[nome], fundo: [30, 26, 48] } : { fundo: NOITE, matiz: 0 };
    o.tinta = function (l) { return pedra(BASE[nome])(l); };
    ESP[nome](c, W, H, o);
  }
  var BASE = { baculites: P2, placenticeras: P1, turrilites: P3, scaphites: P4, cardioceras: P4, perisphinctes: P1, dactylioceras: P2, hildoceras: P3, harpoceras: P4, asteroceras: P1, promicroceras: P2, ceratites: P4, ptychites: P3, manticoceras: P1 };
  // ---------- a parede: sete camadas de rocha ----------
  // cada uma é um campo de linhas de sedimento que ondulam com o mesmo ruído; a de cima termina numa borda gasta
  var ROCHA = [
    { a: [44, 82, 104], b: [30, 58, 82], l: [150, 190, 200], v: 1.0, bicho: 'belemnite' },
    { a: [62, 88, 92], b: [38, 60, 72], l: [186, 200, 180], v: .7, bicho: 'ourico' },
    { a: [88, 80, 60], b: [56, 56, 54], l: [226, 200, 142], v: 1.3, bicho: 'belemnite' },
    { a: [58, 66, 84], b: [36, 44, 66], l: [150, 164, 190], v: .5, bicho: 'folha' },
    { a: [72, 76, 74], b: [42, 52, 60], l: [190, 190, 168], v: 1.1, bicho: 'crinoide' },
    { a: [104, 62, 46], b: [66, 42, 44], l: [226, 150, 104], v: .9, bicho: 'crinoide' },
    { a: [34, 40, 62], b: [16, 22, 40], l: [122, 134, 170], v: 1.5, bicho: 'coral' },
  ];
  function estrato(c, W, H, k) {
    var o = ROCHA[k], rnd = semente(50 + k), borda = 46, i, x;
    function topo(x) { return borda * .5 + 13 * Math.sin(x / 210 + k * 1.7) + 24 * (ruido(x / 60, k * 9.1) - .5) + 9 * (ruido(x / 13, k * 3.3) - .5); }
    var corpo = [[W, H], [0, H]]; for (x = 0; x <= W; x += 5) corpo.push([x, topo(x)]);
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cor(o.a, 1)); g.addColorStop(1, cor(o.b, 1));
    forma(c, corpo, g); c.save(); c.beginPath(); corpo.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.clip();
    // linhas de sedimento: finas, com lentes onde o ruído abre espaço
    for (var y = -20; y < H + 60; y += 3.1) {
      var l = [], fz = hash(y, k), faixa = ruido(y / 26, k * 7.7);
      for (x = 0; x <= W; x += 8) l.push([x, y + topo(x) * Math.max(0, 1 - y / H) + o.v * (34 * (ruido(x / 260, y / 120 + k * 5) - .5) + 9 * (ruido(x / 48, y / 22 + k) - .5))]);
      c.strokeStyle = cor(faixa > .55 ? o.l : mix(o.b, [0, 0, 0], .35), (faixa > .55 ? .1 + .26 * (faixa - .55) * 2 : .34) * (.5 + fz)); c.lineWidth = .7 + 1.5 * fz * fz; linha(c, l);
    }
    // uma falha: a rocha partiu e deslizou
    var fx = W * (.18 + .62 * hash(k, 4)), pf = []; for (i = 0; i <= 20; i++) pf.push([fx + i * 9 * (k % 2 ? 1 : -1) + 16 * (ruido(i * .7, k) - .5), H * i / 20]);
    c.strokeStyle = cor([6, 10, 20], .5); c.lineWidth = 2.6; linha(c, pf); c.strokeStyle = cor(o.l, .35); c.lineWidth = .8; linha(c, pf.map(function (p) { return [p[0] + 2, p[1]]; }));
    // grãos e pequenos fósseis de cada época
    for (i = 0; i < 520; i++) { c.fillStyle = cor(rnd() < .5 ? o.l : [8, 12, 24], .1 + .28 * rnd()); c.beginPath(); c.arc(rnd() * W, rnd() * H, .5 + rnd() * 1.5, 0, TAU); c.fill(); }
    for (i = 0; i < 9; i++) { c.save(); c.translate(W * (i + .2 + .6 * rnd()) / 9, H * (.16 + .78 * rnd())); c.rotate(rnd() * TAU); miudo(c, o, rnd); c.restore(); }
    c.restore();
    // luz na borda gasta
    var b = corpo.slice(2); c.strokeStyle = cor(o.l, .75); c.lineWidth = 1.6; linha(c, b); c.strokeStyle = cor([4, 8, 18], .55); c.lineWidth = 5; linha(c, b.map(function (p) { return [p[0], p[1] + 5]; }));
  }
  function miudo(c, o, rnd) {
    var e = .7 + rnd() * .6, i, k; c.scale(e, e); c.strokeStyle = cor(o.l, .26); c.lineWidth = 1;
    if (o.bicho === 'belemnite') for (i = -5; i <= 5; i++) linha(c, [[-30, i * .9], [16, i], [38, 0]]);
    else if (o.bicho === 'ourico') for (i = 0; i < 5; i++) for (k = 0; k < 9; k++) { var a = i * TAU / 5 - .16 + .32 * (k % 2); c.beginPath(); c.arc(Math.cos(a) * (4 + k * 2), Math.sin(a) * (4 + k * 2), 1.2, 0, TAU); c.stroke(); }
    else if (o.bicho === 'folha') for (i = 0; i < 16; i++) { linha(c, [[i * 4 - 32, 0], [i * 4 - 25, 13 * Math.sin((i + 1) / 17 * Math.PI)]]); linha(c, [[i * 4 - 32, 0], [i * 4 - 25, -13 * Math.sin((i + 1) / 17 * Math.PI)]]); }
    else if (o.bicho === 'crinoide') for (i = 0; i < 9; i++) { c.beginPath(); c.ellipse(i * 5 - 22, Math.sin(i * .5) * 5, 1.8, 6.5, 0, 0, TAU); c.stroke(); }
    else for (i = 0; i < 7; i++) for (k = 0; k < 6; k++) { c.beginPath(); for (var q = 0; q <= 6; q++) c.lineTo((k - 2.5) * 9 + (i % 2) * 4.5 + 4.6 * Math.cos(q * TAU / 6 + TAU / 12), (i - 3) * 8 + 4.6 * Math.sin(q * TAU / 6 + TAU / 12)); c.stroke(); }
  }
  G.estrato = estrato;
  G.amonite = amonite;
  G.AMONITES = Object.keys(ESP);
})();
