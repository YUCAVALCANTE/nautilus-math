/* Nautilus.math · arte generativa
   Cada desenho é uma função (ctx, largura, altura, t em segundos, opções).
   Tudo é calculado na hora: nenhuma imagem externa. */
(function () {
  'use strict';

  var C = {
    abismo: '#14233a', fundo: '#233c61', ouro: '#c19c55', ouroClaro: '#dcc08a',
    bruma: '#7089a3', brumaClara: '#a3b5c8', mar: '#7aa9a2', marfim: '#f5f0de'
  };
  var TAU = Math.PI * 2;

  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function num(v, casas) {
    var s = v.toFixed(casas);
    if (/^-0[.,]?0*$/.test(s)) s = s.slice(1);
    return (window.NM && NM.idioma === 'en') ? s : s.replace('.', ',');
  }
  function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function onda(t, p) { return 0.5 - 0.5 * Math.cos(TAU * t / p); }

  function grade(ctx, w, h, passo, a) {
    ctx.save();
    ctx.strokeStyle = rgba(C.marfim, a || 0.06);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = (w / 2) % passo; x < w; x += passo) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
    for (var y = (h / 2) % passo; y < h; y += passo) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
    ctx.stroke();
    ctx.restore();
  }
  function seta(ctx, x0, y0, x1, y1, cor, larg) {
    var ang = Math.atan2(y1 - y0, x1 - x0), cab = 6 + (larg || 2) * 1.6;
    ctx.save();
    ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = larg || 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - Math.cos(ang) * cab * 0.6, y1 - Math.sin(ang) * cab * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - cab * Math.cos(ang - 0.42), y1 - cab * Math.sin(ang - 0.42));
    ctx.lineTo(x1 - cab * Math.cos(ang + 0.42), y1 - cab * Math.sin(ang + 0.42));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function texto(ctx, s, x, y, cor, tam, alin, fonte) {
    ctx.save();
    ctx.fillStyle = cor; ctx.textAlign = alin || 'left'; ctx.textBaseline = 'middle';
    ctx.font = (fonte === 'serifa' ? 'italic 500 ' : '500 ') + tam + 'px ' + (fonte === 'serifa' ? '"Cormorant Garamond", Georgia, serif' : '"JetBrains Mono", ui-monospace, monospace');
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function ponto(ctx, x, y, r, cor, brilho) {
    ctx.save();
    if (brilho) { ctx.shadowColor = cor; ctx.shadowBlur = brilho; }
    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------- concha do herói: espiral logarítmica r = a·e^(bθ) ---------- */
  function concha(ctx, w, h, t, o) {
    var b = o.b, voltas = 3.2, tMax = voltas * TAU;
    var estreito = w < 700;
    var cx = estreito ? w * 0.5 : w * 0.7, cy = h * 0.5;
    var R = Math.min(h * (estreito ? 0.4 : 0.43), w * (estreito ? 0.42 : 0.3));
    cx += (o.mx || 0) * 14; cy += (o.my || 0) * 10;
    var a = R / Math.exp(b * tMax);
    var giro = -t * 0.06;
    var cresce = suave(t / 3.2);

    function P(th) {
      var r = a * Math.exp(b * th), g = th + giro;
      return [cx + r * Math.cos(g), cy - r * Math.sin(g)];
    }

    // grade polar discreta
    ctx.save();
    ctx.strokeStyle = rgba(C.bruma, 0.12); ctx.lineWidth = 1;
    for (var k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, R * k / 4 * 1.08, 0, TAU); ctx.stroke(); }
    for (var s = 0; s < 12; s++) {
      var ang = s * TAU / 12 + giro * 0.3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * R * 1.12, cy + Math.sin(ang) * R * 1.12); ctx.stroke();
    }
    ctx.restore();

    var tFim = 0.4 + (tMax - 0.4) * cresce;

    // câmaras (septos): ligam a espiral ao ponto uma volta para dentro
    ctx.save();
    ctx.lineCap = 'round';
    var n = 30;
    for (var i = 0; i < n; i++) {
      var th = tMax - TAU * 0.98 * i / n;
      if (th > tFim) continue;
      if (th - TAU < 0.3) break;
      var p1 = P(th), p2 = P(th - TAU);
      var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      var dx = p1[0] - p2[0], dy = p1[1] - p2[1];
      var alfa = 0.18 + 0.32 * (1 - i / n);
      ctx.strokeStyle = rgba(C.brumaClara, alfa);
      ctx.lineWidth = 1 + 1.2 * (1 - i / n);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]);
      ctx.quadraticCurveTo(mx + dy * 0.14, my - dx * 0.14, p2[0], p2[1]); ctx.stroke();
    }
    ctx.restore();

    // a espiral
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    grad.addColorStop(0, C.ouroClaro); grad.addColorStop(1, C.ouro);
    ctx.strokeStyle = grad; ctx.lineWidth = Math.max(2.5, R / 70);
    ctx.shadowColor = rgba(C.ouro, 0.55); ctx.shadowBlur = 18;
    ctx.beginPath();
    for (var q = 0.4; q <= tFim; q += 0.03) { var pp = P(q); if (q === 0.4) ctx.moveTo(pp[0], pp[1]); else ctx.lineTo(pp[0], pp[1]); }
    ctx.stroke();
    ctx.restore();

    // ponto que percorre a espiral, com raio e tangente: o ângulo entre eles é constante
    if (cresce >= 1) {
      var u = ((t * 0.06) % 1);
      var thp = 2.2 + (tMax - 2.2) * u;
      var p = P(thp), g = thp + giro;
      var rad = [Math.cos(g), -Math.sin(g)];
      var tg = [b * Math.cos(g) - Math.sin(g), -(b * Math.sin(g) + Math.cos(g))];
      var nt = Math.hypot(tg[0], tg[1]); tg = [tg[0] / nt, tg[1] / nt];
      var L = 28 + R * 0.12;
      ctx.save();
      ctx.setLineDash([4, 5]); ctx.strokeStyle = rgba(C.marfim, 0.35); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); ctx.stroke();
      ctx.restore();
      seta(ctx, p[0], p[1], p[0] + tg[0] * L, p[1] + tg[1] * L, C.mar, 2);
      var alfaGraus = Math.atan(1 / b) * 180 / Math.PI;
      var a0 = Math.atan2(rad[1], rad[0]), a1 = Math.atan2(tg[1], tg[0]);
      var d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      ctx.save(); ctx.strokeStyle = rgba(C.mar, 0.8); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p[0], p[1], 14, a0, a0 + d, d < 0); ctx.stroke(); ctx.restore();
      ponto(ctx, p[0], p[1], 4.5, C.marfim, 16);
      texto(ctx, 'α = ' + num(alfaGraus, 1) + '°', p[0] + 16, p[1] - 18, rgba(C.marfim, 0.85), 12);
    }
  }

  /* ---------- glifos dos mundos ---------- */
  var G = {};

  G.sets = function (ctx, w, h, t) {
    grade(ctx, w, h, 20, 0.05);
    var r = h * 0.3, cy = h * 0.47, sep = r * (0.75 + 0.35 * onda(t, 6));
    var A = [w / 2 - sep / 2 - r * 0.15, cy], B = [w / 2 + sep / 2 + r * 0.15, cy];
    ctx.save();
    ctx.beginPath(); ctx.arc(A[0], A[1], r, 0, TAU); ctx.clip();
    ctx.fillStyle = rgba(C.ouro, 0.55); ctx.beginPath(); ctx.arc(B[0], B[1], r, 0, TAU); ctx.fill();
    ctx.restore();
    [[A, C.mar, 'A'], [B, C.brumaClara, 'B']].forEach(function (c) {
      ctx.save(); ctx.strokeStyle = c[1]; ctx.lineWidth = 2; ctx.fillStyle = rgba(c[1], 0.1);
      ctx.beginPath(); ctx.arc(c[0][0], c[0][1], r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    });
    texto(ctx, 'A', A[0] - r * 0.7, cy - r * 0.85, C.mar, 15, 'center', 'serifa');
    texto(ctx, 'B', B[0] + r * 0.7, cy - r * 0.85, C.brumaClara, 15, 'center', 'serifa');
    // elementos: pontos fixos que caem dentro ou fora
    for (var i = 0; i < 14; i++) {
      var ang = i * 2.399 + t * 0.15, rr = r * 1.15 * Math.sqrt((i + 0.5) / 14);
      var x = w / 2 + Math.cos(ang) * rr * 1.5, y = cy + Math.sin(ang) * rr * 0.9;
      var emA = Math.hypot(x - A[0], y - A[1]) < r, emB = Math.hypot(x - B[0], y - B[1]) < r;
      ponto(ctx, x, y, emA && emB ? 3.2 : 2.4, emA && emB ? C.marfim : rgba(C.marfim, 0.55), emA && emB ? 8 : 0);
    }
    texto(ctx, '|A ∪ B| = |A| + |B| − |A ∩ B|', w / 2, h * 0.9, rgba(C.marfim, 0.75), 10.5, 'center');
  };

  G.logic = function (ctx, w, h, t) {
    var linhas = [[1, 1], [1, 0], [0, 1], [0, 0]];
    var ativa = Math.floor(t / 1.1) % 4;
    var cols = ['p', 'q', 'p ∧ q', 'p → q'];
    var x0 = w * 0.08, cw = (w * 0.84) / cols.length, y0 = h * 0.17, lh = (h * 0.72) / 5;
    cols.forEach(function (c, j) { texto(ctx, c, x0 + cw * (j + 0.5), y0, C.ouroClaro, 11.5, 'center'); });
    ctx.save(); ctx.strokeStyle = rgba(C.ouro, 0.4); ctx.beginPath(); ctx.moveTo(x0, y0 + lh * 0.5); ctx.lineTo(x0 + cw * cols.length, y0 + lh * 0.5); ctx.stroke(); ctx.restore();
    linhas.forEach(function (l, i) {
      var p = l[0], q = l[1], v = [p, q, p & q, (!p || q) ? 1 : 0];
      var y = y0 + lh * (i + 1);
      if (i === ativa) { ctx.save(); ctx.fillStyle = rgba(C.ouro, 0.16); ctx.fillRect(x0, y - lh * 0.45, cw * cols.length, lh * 0.9); ctx.restore(); }
      v.forEach(function (bit, j) {
        var cor = j < 2 ? rgba(C.marfim, 0.8) : (bit ? C.mar : rgba(C.bruma, 0.9));
        texto(ctx, bit ? 'V' : 'F', x0 + cw * (j + 0.5), y, cor, 12, 'center');
      });
    });
  };

  G.vectors = function (ctx, w, h, t) {
    grade(ctx, w, h, 20, 0.06);
    var ox = w * 0.4, oy = h * 0.68, s = h * 0.5;
    var au = 0.35 + 0.25 * Math.sin(t * 0.5), av = 1.5 + 0.9 * Math.sin(t * 0.33 + 1);
    var mu = 1, mv = 0.75 + 0.2 * Math.sin(t * 0.7);
    var u = [Math.cos(au) * mu, Math.sin(au) * mu], v = [Math.cos(av) * mv, Math.sin(av) * mv];
    var dot = u[0] * v[0] + u[1] * v[1];
    var pr = [u[0] * dot, u[1] * dot];
    ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(C.marfim, 0.4);
    ctx.beginPath(); ctx.moveTo(ox + v[0] * s, oy - v[1] * s); ctx.lineTo(ox + pr[0] * s, oy - pr[1] * s); ctx.stroke(); ctx.restore();
    seta(ctx, ox, oy, ox + pr[0] * s, oy - pr[1] * s, rgba(C.ouroClaro, 0.5), 5);
    seta(ctx, ox, oy, ox + u[0] * s, oy - u[1] * s, C.ouro, 2.4);
    seta(ctx, ox, oy, ox + v[0] * s, oy - v[1] * s, C.mar, 2.4);
    texto(ctx, 'u', ox + u[0] * s + 8, oy - u[1] * s, C.ouro, 15, 'left', 'serifa');
    texto(ctx, 'v', ox + v[0] * s + 8, oy - v[1] * s, C.mar, 15, 'left', 'serifa');
    texto(ctx, 'u · v = ' + num(dot, 2), w * 0.06, h * 0.14, rgba(C.marfim, 0.85), 11);
    texto(ctx, '‖v‖ = ' + num(mv, 2), w * 0.06, h * 0.28, rgba(C.marfim, 0.6), 11);
  };

  G.matrices = function (ctx, w, h, t) {
    grade(ctx, w, h, 18, 0.06);
    var ox = w * 0.5, oy = h * 0.62, s = h * 0.24;
    var fases = [[1, 0, 0, 1], [0.7, -0.7, 0.7, 0.7], [1, 0.8, 0, 1], [1.4, 0, 0, 0.6], [1, 0, 0, 1]];
    var dur = 2.4, k = (t / dur) % (fases.length - 1), i = Math.floor(k), f = suave((k - i) * 1.6);
    var A = fases[i], B = fases[i + 1], M = A.map(function (x, j) { return x + (B[j] - x) * f; });
    function T(x, y) { return [ox + (M[0] * x + M[1] * y) * s, oy - (M[2] * x + M[3] * y) * s]; }
    // grade transformada
    ctx.save(); ctx.strokeStyle = rgba(C.bruma, 0.35); ctx.lineWidth = 1;
    for (var g = -2; g <= 2; g++) {
      var a1 = T(g, -2), a2 = T(g, 2), b1 = T(-2, g), b2 = T(2, g);
      ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.moveTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke();
    }
    ctx.restore();
    // forma "F" para ver orientação
    var F = [[0, 0], [0, 1.6], [1, 1.6], [1, 1.3], [0.3, 1.3], [0.3, 0.95], [0.8, 0.95], [0.8, 0.65], [0.3, 0.65], [0.3, 0]];
    ctx.save(); ctx.fillStyle = rgba(C.ouro, 0.55); ctx.strokeStyle = C.ouroClaro; ctx.lineWidth = 1.5;
    ctx.beginPath(); F.forEach(function (p, j) { var q = T(p[0], p[1]); if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    var e1 = T(1, 0), e2 = T(0, 1);
    seta(ctx, ox, oy, e1[0], e1[1], C.mar, 2.2);
    seta(ctx, ox, oy, e2[0], e2[1], C.brumaClara, 2.2);
    texto(ctx, '[' + num(M[0], 1) + '  ' + num(M[1], 1) + ']', w * 0.05, h * 0.13, rgba(C.marfim, 0.85), 10.5);
    texto(ctx, '[' + num(M[2], 1) + '  ' + num(M[3], 1) + ']', w * 0.05, h * 0.26, rgba(C.marfim, 0.85), 10.5);
  };

  G.spaces = function (ctx, w, h, t) {
    var cx = w / 2, cy = h * 0.55, s = h * 0.46, ay = t * 0.35, ax = 0.45;
    function proj(p) {
      var x = p[0] * Math.cos(ay) - p[2] * Math.sin(ay), z = p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
      var y = p[1] * Math.cos(ax) - z * Math.sin(ax); z = p[1] * Math.sin(ax) + z * Math.cos(ax);
      var k = 3 / (3 + z);
      return [cx + x * s * k, cy - y * s * k, z];
    }
    [[1, 0, 0, C.ouro, 'x'], [0, 1, 0, C.mar, 'y'], [0, 0, 1, C.brumaClara, 'z']].forEach(function (e) {
      var o = proj([0, 0, 0]), p = proj([e[0] * 1.2, e[1] * 1.2, e[2] * 1.2]);
      seta(ctx, o[0], o[1], p[0], p[1], e[3], 1.6);
      texto(ctx, e[4], p[0] + 6, p[1] - 6, e[3], 13, 'left', 'serifa');
    });
    var pts = [];
    for (var i = 0; i < 22; i++) {
      var a = i * 2.399, r = 0.35 + 0.5 * ((i * 37) % 11) / 11;
      pts.push(proj([Math.cos(a) * r, ((i * 53) % 13) / 13 * 1.1 - 0.3, Math.sin(a) * r]));
    }
    pts.sort(function (p, q) { return q[2] - p[2]; });
    var A = pts[4], B = pts[16];
    ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(C.ouroClaro, 0.7);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore();
    pts.forEach(function (p, j) { ponto(ctx, p[0], p[1], 2 + (1 - p[2]) * 1.2, (j === 4 || j === 16) ? C.ouroClaro : rgba(C.marfim, 0.6 - p[2] * 0.2), (j === 4 || j === 16) ? 8 : 0); });
    texto(ctx, 'd(a, b)', w * 0.06, h * 0.14, rgba(C.marfim, 0.75), 11);
  };

  G.geometry = function (ctx, w, h, t) {
    grade(ctx, w, h, 20, 0.05);
    var P1 = [w * 0.15, h * (0.3 + 0.15 * Math.sin(t * 0.6))], P2 = [w * 0.85, h * (0.7 + 0.12 * Math.sin(t * 0.5 + 1))];
    var Q1 = [w * (0.3 + 0.25 * onda(t, 7)), h * 0.85], Q2 = [w * (0.62 - 0.1 * Math.sin(t * 0.4)), h * 0.12];
    function seg(a, b, cor) { ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); ponto(ctx, a[0], a[1], 3, cor); ponto(ctx, b[0], b[1], 3, cor); }
    seg(P1, P2, C.mar); seg(Q1, Q2, C.brumaClara);
    var d = (P2[0] - P1[0]) * (Q2[1] - Q1[1]) - (P2[1] - P1[1]) * (Q2[0] - Q1[0]);
    if (Math.abs(d) > 1e-6) {
      var ua = ((Q1[0] - P1[0]) * (Q2[1] - Q1[1]) - (Q1[1] - P1[1]) * (Q2[0] - Q1[0])) / d;
      var ub = ((Q1[0] - P1[0]) * (P2[1] - P1[1]) - (Q1[1] - P1[1]) * (P2[0] - P1[0])) / d;
      if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
        var X = [P1[0] + ua * (P2[0] - P1[0]), P1[1] + ua * (P2[1] - P1[1])];
        ponto(ctx, X[0], X[1], 5, C.ouroClaro, 14);
        ctx.save(); ctx.strokeStyle = rgba(C.ouro, 0.5); ctx.beginPath(); ctx.arc(X[0], X[1], 10 + 4 * onda(t, 1.2), 0, TAU); ctx.stroke(); ctx.restore();
      }
    }
    // distância de um ponto ao segmento P
    var M = [w * 0.78, h * 0.22];
    var vx = P2[0] - P1[0], vy = P2[1] - P1[1];
    var k = Math.max(0, Math.min(1, ((M[0] - P1[0]) * vx + (M[1] - P1[1]) * vy) / (vx * vx + vy * vy)));
    var Hh = [P1[0] + k * vx, P1[1] + k * vy];
    ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(C.marfim, 0.5); ctx.beginPath(); ctx.moveTo(M[0], M[1]); ctx.lineTo(Hh[0], Hh[1]); ctx.stroke(); ctx.restore();
    ponto(ctx, M[0], M[1], 3.5, C.marfim);
  };

  var GRAFO = {
    nos: [[0.1, 0.5], [0.3, 0.2], [0.33, 0.8], [0.55, 0.45], [0.72, 0.18], [0.75, 0.78], [0.9, 0.5]],
    arestas: [[0, 1, 4], [0, 2, 2], [1, 3, 5], [2, 3, 1], [1, 4, 6], [3, 4, 3], [3, 5, 2], [4, 6, 3], [5, 6, 2], [2, 5, 7]],
    caminho: [0, 2, 3, 5, 6]
  };
  G.graphs = function (ctx, w, h, t) {
    var N = GRAFO.nos.map(function (p) { return [p[0] * w, p[1] * h]; });
    var noCaminho = function (a, b) { for (var i = 0; i < GRAFO.caminho.length - 1; i++) { var x = GRAFO.caminho[i], y = GRAFO.caminho[i + 1]; if ((x === a && y === b) || (x === b && y === a)) return true; } return false; };
    GRAFO.arestas.forEach(function (e) {
      var a = N[e[0]], b = N[e[1]], ok = noCaminho(e[0], e[1]);
      ctx.save(); ctx.strokeStyle = ok ? rgba(C.ouro, 0.85) : rgba(C.bruma, 0.45); ctx.lineWidth = ok ? 2.4 : 1.4;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
      texto(ctx, String(e[2]), (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 6, ok ? C.ouroClaro : rgba(C.brumaClara, 0.8), 10);
    });
    // pulso que percorre o menor caminho
    var segs = GRAFO.caminho.length - 1, u = (t * 0.45) % (segs + 1);
    if (u < segs) {
      var i = Math.floor(u), f = suave(u - i), a = N[GRAFO.caminho[i]], b = N[GRAFO.caminho[i + 1]];
      ponto(ctx, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 4.5, C.marfim, 14);
    }
    N.forEach(function (p, j) {
      var ini = j === 0 || j === 6;
      ponto(ctx, p[0], p[1], ini ? 7 : 5.5, ini ? C.ouro : C.fundo);
      ctx.save(); ctx.strokeStyle = ini ? C.ouroClaro : C.brumaClara; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], ini ? 7 : 5.5, 0, TAU); ctx.stroke(); ctx.restore();
    });
    texto(ctx, '2 + 1 + 2 + 2 = 7', w * 0.5, h * 0.94, rgba(C.marfim, 0.75), 10.5, 'center');
  };

  G.change = function (ctx, w, h, t) {
    grade(ctx, w, h, 20, 0.05);
    function f(x) { return 0.55 * Math.sin(x * 1.3) + 0.25 * Math.sin(x * 2.9 + 0.7); }
    function df(x) { return 0.55 * 1.3 * Math.cos(x * 1.3) + 0.25 * 2.9 * Math.cos(x * 2.9 + 0.7); }
    var x0 = -2.6, x1 = 2.6, sx = w / (x1 - x0), sy = h * 0.36, oy = h * 0.52;
    function X(x) { return (x - x0) * sx; } function Y(y) { return oy - y * sy; }
    ctx.save(); ctx.strokeStyle = C.mar; ctx.lineWidth = 2.2; ctx.beginPath();
    for (var x = x0; x <= x1; x += 0.03) { if (x === x0) ctx.moveTo(X(x), Y(f(x))); else ctx.lineTo(X(x), Y(f(x))); }
    ctx.stroke(); ctx.restore();
    var xp = x0 + 0.3 + (x1 - x0 - 0.6) * onda(t, 9), m = df(xp), yp = f(xp);
    var L = 0.7;
    ctx.save(); ctx.strokeStyle = C.ouro; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(X(xp - L), Y(yp - m * L)); ctx.lineTo(X(xp + L), Y(yp + m * L)); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = rgba(C.marfim, 0.35); ctx.beginPath(); ctx.moveTo(X(xp), Y(yp)); ctx.lineTo(X(xp), oy + sy); ctx.stroke(); ctx.restore();
    ponto(ctx, X(xp), Y(yp), 4.5, C.marfim, 12);
    texto(ctx, "f'(x) = " + num(m, 2), w * 0.05, h * 0.12, m >= 0 ? C.ouroClaro : C.brumaClara, 11);
  };

  G.optimize = function (ctx, w, h, t) {
    var reg = [[0.18, 0.82], [0.18, 0.4], [0.42, 0.18], [0.78, 0.3], [0.86, 0.82]].map(function (p) { return [p[0] * w, p[1] * h]; });
    ctx.save(); ctx.fillStyle = rgba(C.mar, 0.16); ctx.strokeStyle = C.mar; ctx.lineWidth = 1.6;
    ctx.beginPath(); reg.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    // curvas de nível do objetivo (retas), varrendo até o vértice ótimo
    var dir = [0.45, -1]; var nd = Math.hypot(dir[0], dir[1]); dir = [dir[0] / nd, dir[1] / nd];
    var proj = reg.map(function (p) { return p[0] * dir[0] + p[1] * dir[1]; });
    var best = 0; proj.forEach(function (v, i) { if (v > proj[best]) best = i; });
    var minP = Math.min.apply(null, proj), maxP = proj[best];
    var u = suave(((t * 0.22) % 1.25)), nivel = minP + (maxP - minP) * Math.min(1, u);
    for (var k = 0; k < 5; k++) {
      var c = nivel - k * (maxP - minP) * 0.16;
      if (c < minP - 30) continue;
      var px = dir[0] * c, py = dir[1] * c, tx = -dir[1], ty = dir[0];
      ctx.save(); ctx.strokeStyle = rgba(C.ouro, k ? 0.25 : 0.85); ctx.lineWidth = k ? 1 : 1.8; ctx.setLineDash(k ? [3, 4] : []);
      ctx.beginPath(); ctx.moveTo(px - tx * w, py - ty * w); ctx.lineTo(px + tx * w, py + ty * w); ctx.stroke(); ctx.restore();
    }
    for (var i = 0; i < 9; i++) {
      var a = reg[(i * 3) % 5], b = reg[(i * 3 + 2) % 5], s = 0.25 + ((i * 7) % 5) / 10;
      var pc = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      ponto(ctx, pc[0] * 0.8 + w * 0.1, pc[1] * 0.8 + h * 0.1, 2.4, rgba(C.marfim, 0.55));
    }
    var B = reg[best];
    ponto(ctx, B[0], B[1], u >= 1 ? 6 : 4, u >= 1 ? C.ouroClaro : C.ouro, u >= 1 ? 16 : 0);
    texto(ctx, 'max f(x, y)', w * 0.05, h * 0.1, rgba(C.marfim, 0.8), 10.5);
  };

  G.approximate = function (ctx, w, h, t) {
    var cx = w * 0.36, cy = h * 0.52, r = h * 0.36;
    var seq = [3, 4, 5, 6, 8, 12, 16, 24, 48], idx = Math.floor(t / 1.2) % seq.length, n = seq[idx];
    ctx.save(); ctx.strokeStyle = rgba(C.marfim, 0.35); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.fillStyle = rgba(C.ouro, 0.22); ctx.strokeStyle = C.ouro; ctx.lineWidth = 2; ctx.beginPath();
    for (var i = 0; i <= n; i++) { var a = -Math.PI / 2 + i * TAU / n, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    var perim = n * Math.sin(Math.PI / n), erro = Math.PI - perim;
    var tx = w * 0.66;
    texto(ctx, 'n = ' + n, tx, h * 0.3, C.ouroClaro, 12);
    texto(ctx, 'π ≈ ' + num(perim, 4), tx, h * 0.48, rgba(C.marfim, 0.85), 12);
    texto(ctx, ((window.NM && NM.idioma === 'en') ? 'error ' : 'erro ') + num(erro, 4), tx, h * 0.66, erro < 0.01 ? C.mar : C.brumaClara, 11);
    // barra de tolerância
    var bw = w * 0.26, fr = Math.min(1, erro / 0.7);
    ctx.save(); ctx.fillStyle = rgba(C.marfim, 0.12); ctx.fillRect(tx, h * 0.78, bw, 5); ctx.fillStyle = C.mar; ctx.fillRect(tx, h * 0.78, bw * fr, 5); ctx.restore();
  };

  /* ---------- emblemas dos personagens ---------- */
  G.nautilus = function (ctx, w, h, t) {
    var cx = w / 2, cy = h / 2, R = w * 0.34, b = 0.17, tMax = 3 * TAU, g = -t * 0.25;
    var vis = 0.5 + (tMax - 0.5) * (0.6 + 0.4 * onda(t, 10)), a = R / Math.exp(b * vis);
    ctx.save(); ctx.strokeStyle = rgba(C.brumaClara, 0.4); ctx.lineWidth = 1;
    for (var th = vis; th > TAU + 0.4; th -= TAU / 11) {
      var r1 = a * Math.exp(b * th), r2 = a * Math.exp(b * (th - TAU));
      ctx.beginPath(); ctx.moveTo(cx + r1 * Math.cos(th + g), cy - r1 * Math.sin(th + g)); ctx.lineTo(cx + r2 * Math.cos(th + g), cy - r2 * Math.sin(th + g)); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = C.ouro; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.shadowColor = rgba(C.ouro, 0.6); ctx.shadowBlur = 10; ctx.beginPath();
    for (var q = 0.5; q <= vis; q += 0.04) { var r = a * Math.exp(b * q); var x = cx + r * Math.cos(q + g), y = cy - r * Math.sin(q + g); if (q === 0.5) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.restore();
  };
  G.axiom = function (ctx, w, h, t) {
    var cx = w / 2, cy = h / 2, s = w * 0.5, giro = t * 0.12;
    // quadrados aninhados: cada um gira e encolhe, formando uma espiral de retas
    var ang = 0.18 + 0.06 * Math.sin(t * 0.4), k = 1 / (Math.cos(ang) + Math.sin(ang));
    for (var i = 0; i < 12; i++) {
      var lado = s * Math.pow(k, i), a = giro + i * ang;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.strokeStyle = i % 3 === 0 ? rgba(C.ouro, 0.95 - i * 0.05) : rgba(C.brumaClara, 0.6 - i * 0.03);
      ctx.lineWidth = i === 0 ? 2.2 : 1.2;
      ctx.strokeRect(-lado / 2, -lado / 2, lado, lado);
      ctx.restore();
    }
    texto(ctx, '≡', cx, cy + 1, C.marfim, 20, 'center', 'serifa');
  };
  G.delta = function (ctx, w, h, t) {
    var cx = w / 2, cy = h * 0.55, R = w * 0.32;
    var V = [0, 1, 2].map(function (i) { var a = -Math.PI / 2 + i * TAU / 3; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    ctx.save(); ctx.strokeStyle = C.mar; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.beginPath();
    V.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = rgba(C.brumaClara, 0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R / 2, 0, TAU); ctx.stroke(); ctx.restore();
    // um ponto percorre a borda e "acende" ao tocar um vértice (caso-limite)
    var u = (t * 0.22) % 1, lado = Math.floor(u * 3), f = u * 3 - lado;
    var A = V[lado], B = V[(lado + 1) % 3], P = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f];
    var perto = Math.min(f, 1 - f);
    V.forEach(function (p, i) { var aceso = (i === lado && f < 0.08) || (i === (lado + 1) % 3 && f > 0.92); ponto(ctx, p[0], p[1], aceso ? 6 : 3.5, aceso ? C.ouroClaro : C.marfim, aceso ? 18 : 0); });
    ponto(ctx, P[0], P[1], 4 + (perto < 0.08 ? 2 : 0), C.ouro, 10);
    texto(ctx, 'Δ', cx, cy + 4, rgba(C.marfim, 0.85), 26, 'center', 'serifa');
  };

  /* ---------- ilustrações das missões ---------- */
  G.similaridade = function (ctx, w, h, t) {
    grade(ctx, w, h, 22, 0.06);
    var ox = w * 0.07, oy = h * 0.86, s = w * 0.42;
    var a = [Math.cos(0.35) * 1.15, Math.sin(0.35) * 1.15];
    var b = [Math.cos(0.95) * 0.45, Math.sin(0.95) * 0.45];
    var ac = 0.25 + 0.55 * onda(t, 10), mc = 0.35 + 0.75 * onda(t, 7);
    var c = [Math.cos(ac) * mc, Math.sin(ac) * mc];
    function P(v) { return [ox + v[0] * s, oy - v[1] * s]; }
    function cos(u, v) { return (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])); }
    function dist(u, v) { return Math.hypot(u[0] - v[0], u[1] - v[1]); }
    var pa = P(a), pb = P(b), pc = P(c);
    ctx.save(); ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2;
    ctx.strokeStyle = rgba(C.ouro, 0.6); ctx.beginPath(); ctx.moveTo(pc[0], pc[1]); ctx.lineTo(pa[0], pa[1]); ctx.stroke();
    ctx.strokeStyle = rgba(C.mar, 0.6); ctx.beginPath(); ctx.moveTo(pc[0], pc[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
    ctx.restore();
    seta(ctx, ox, oy, pa[0], pa[1], C.ouro, 2.4);
    seta(ctx, ox, oy, pb[0], pb[1], C.mar, 2.4);
    seta(ctx, ox, oy, pc[0], pc[1], C.marfim, 2.4);
    texto(ctx, 'a', pa[0] + 8, pa[1], C.ouro, 16, 'left', 'serifa');
    texto(ctx, 'b', pb[0] + 8, pb[1] - 4, C.mar, 16, 'left', 'serifa');
    texto(ctx, 'c', pc[0] + 8, pc[1] - 6, C.marfim, 16, 'left', 'serifa');
    var tx = w * 0.63, dA = dist(c, a), dB = dist(c, b), cA = cos(c, a), cB = cos(c, b);
    texto(ctx, 'd(c,a) = ' + num(dA, 2), tx, h * 0.16, C.ouro, 11);
    texto(ctx, 'd(c,b) = ' + num(dB, 2), tx, h * 0.28, C.mar, 11);
    texto(ctx, 'cos(c,a) = ' + num(cA, 2), tx, h * 0.44, C.ouro, 11);
    texto(ctx, 'cos(c,b) = ' + num(cB, 2), tx, h * 0.56, C.mar, 11);
    var vizD = dA < dB ? 'a' : 'b', vizC = cA > cB ? 'a' : 'b';
    var en = window.NM && NM.idioma === 'en';
    texto(ctx, (en ? 'nearest by d: ' : 'mais perto por d: ') + vizD, tx, h * 0.74, rgba(C.marfim, 0.8), 10.5);
    texto(ctx, (en ? 'nearest by cos: ' : 'mais perto por cos: ') + vizC, tx, h * 0.84, vizD === vizC ? rgba(C.marfim, 0.8) : C.ouroClaro, 10.5);
  };

  G.rota = function (ctx, w, h, t) {
    var N = { A: [0.08, 0.55], B: [0.92, 0.55], T: [0.5, 0.14], b1: [0.28, 0.85], b2: [0.5, 0.72], b3: [0.72, 0.85] };
    for (var k in N) N[k] = [N[k][0] * w, N[k][1] * h];
    var cima = [['A', 'T', 7], ['T', 'B', 6]], baixo = [['A', 'b1', 2], ['b1', 'b2', 3], ['b2', 'b3', 2], ['b3', 'B', 3]];
    function desenha(lista, cor, larg) {
      lista.forEach(function (e) {
        var a = N[e[0]], b = N[e[1]];
        ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
        texto(ctx, String(e[2]), (a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 - 10, cor, 11, 'center');
      });
    }
    var fim = ((t * 0.3) % 1.4) > 1;
    desenha(cima, rgba(C.brumaClara, 0.85), 1.8);
    desenha(baixo, fim ? C.ouroClaro : C.ouro, fim ? 3 : 2.2);
    function pulso(lista, u, cor) {
      var i = Math.min(lista.length - 1, Math.floor(u * lista.length)), f = u * lista.length - i, a = N[lista[i][0]], b = N[lista[i][1]];
      ponto(ctx, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 4.5, cor, 12);
    }
    var u = Math.min(1, (t * 0.3) % 1.4);
    pulso(cima, u, C.brumaClara); pulso(baixo, u, C.ouroClaro);
    for (var n in N) { var ext = n === 'A' || n === 'B'; ponto(ctx, N[n][0], N[n][1], ext ? 7 : 4.5, ext ? C.marfim : C.fundo); ctx.save(); ctx.strokeStyle = C.brumaClara; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(N[n][0], N[n][1], ext ? 7 : 4.5, 0, TAU); ctx.stroke(); ctx.restore(); }
    texto(ctx, 'A', N.A[0], N.A[1] - 18, C.marfim, 15, 'center', 'serifa');
    texto(ctx, 'B', N.B[0], N.B[1] - 18, C.marfim, 15, 'center', 'serifa');
    var en = window.NM && NM.idioma === 'en';
    texto(ctx, (en ? '2 edges: ' : '2 arestas: ') + '7 + 6 = 13', w * 0.04, h * 0.08, rgba(C.brumaClara, 0.95), 10.5);
    texto(ctx, (en ? '4 edges: ' : '4 arestas: ') + '2 + 3 + 2 + 3 = 10', w * 0.04, h * 0.96, fim ? C.ouroClaro : C.ouro, 10.5);
  };

  /* ---------- órbita do ciclo de missão ---------- */
  function orbita(ctx, w, h, t, o) {
    var cx = w / 2, cy = h / 2, R = w * 0.36, n = 5, per = 2.6;
    var u = (t / per), atual = Math.floor(u) % n, f = suave((u % 1) * 1.8);
    ctx.save(); ctx.strokeStyle = rgba(C.bruma, 0.3); ctx.lineWidth = 1; ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.restore();
    // espiral interna: cada volta do ciclo aprofunda a compreensão
    ctx.save(); ctx.strokeStyle = rgba(C.ouro, 0.35); ctx.lineWidth = 1.4; ctx.beginPath();
    for (var q = 0; q < 3 * TAU; q += 0.05) { var r = R * 0.08 * Math.exp(0.12 * q); var x = cx + r * Math.cos(q - t * 0.2), y = cy - r * Math.sin(q - t * 0.2); if (!q) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.restore();
    function pos(i) { var a = -Math.PI / 2 + i * TAU / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }
    // arco percorrido
    var a0 = -Math.PI / 2 + atual * TAU / n, a1 = a0 + (TAU / n) * f;
    ctx.save(); ctx.strokeStyle = C.ouro; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.shadowColor = rgba(C.ouro, 0.6); ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke(); ctx.restore();
    for (var i = 0; i < n; i++) {
      var p = pos(i), ativo = i === atual;
      ponto(ctx, p[0], p[1], ativo ? 19 : 15, ativo ? C.ouro : C.abismo, ativo ? 18 : 0);
      ctx.save(); ctx.strokeStyle = C.ouro; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], ativo ? 19 : 15, 0, TAU); ctx.stroke(); ctx.restore();
      texto(ctx, String(i + 1), p[0], p[1] + 1, ativo ? C.abismo : C.ouroClaro, 14, 'center');
    }
    var pm = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
    ponto(ctx, pm[0], pm[1], 5, C.marfim, 14);
    if (o && o.aoMudar) o.aoMudar(atual);
  }

  window.NMArte = { concha: concha, glifos: G, orbita: orbita, cores: C };
})();
