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
      var lx = p[0] + rad[0] * 34 + tg[0] * 10, ly = p[1] + rad[1] * 34 + tg[1] * 10;
      ctx.save(); ctx.font = '500 12px "JetBrains Mono", monospace'; var lw = ctx.measureText('α = 00,0°').width + 14; ctx.restore();
      ctx.save(); ctx.fillStyle = rgba(C.abismo, 0.78); ctx.strokeStyle = rgba(C.mar, 0.45); ctx.lineWidth = 1;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lx - lw / 2, ly - 11, lw, 22, 11); else ctx.rect(lx - lw / 2, ly - 11, lw, 22); ctx.fill(); ctx.stroke(); ctx.restore();
      texto(ctx, 'α = ' + num(alfaGraus, 1) + '°', lx, ly + 0.5, rgba(C.marfim, 0.9), 12, 'center');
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
    var cx = w * 0.54, cy = h * 0.55, s = h * 0.4, ay = t * 0.35, ax = 0.45;
    function proj(p) {
      var x = p[0] * Math.cos(ay) - p[2] * Math.sin(ay), z = p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
      var y = p[1] * Math.cos(ax) - z * Math.sin(ax); z = p[1] * Math.sin(ax) + z * Math.cos(ax);
      var k = 5 / (5 + z);
      return [cx + x * s * k, cy - y * s * k, z];
    }
    // cubo de referência
    var cubo = [[-.7, -.7, -.7], [.7, -.7, -.7], [.7, .7, -.7], [-.7, .7, -.7], [-.7, -.7, .7], [.7, -.7, .7], [.7, .7, .7], [-.7, .7, .7]].map(proj);
    ctx.save(); ctx.strokeStyle = rgba(C.bruma, 0.28); ctx.lineWidth = 1;
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e) { ctx.beginPath(); ctx.moveTo(cubo[e[0]][0], cubo[e[0]][1]); ctx.lineTo(cubo[e[1]][0], cubo[e[1]][1]); ctx.stroke(); });
    ctx.restore();
    [[1, 0, 0, C.ouro, 'x'], [0, 1, 0, C.mar, 'y'], [0, 0, 1, C.brumaClara, 'z']].forEach(function (e) {
      var o = proj([0, 0, 0]), p = proj([e[0] * 1.2, e[1] * 1.2, e[2] * 1.2]);
      seta(ctx, o[0], o[1], p[0], p[1], e[3], 1.6);
      texto(ctx, e[4], p[0] + 6, p[1] - 6, e[3], 13, 'left', 'serifa');
    });
    var pts = [];
    for (var i = 0; i < 22; i++) {
      var a = i * 2.399, r = 0.25 + 0.5 * ((i * 37) % 11) / 11;
      pts.push(proj([Math.cos(a) * r, ((i * 53) % 13) / 13 * 1.3 - 0.65, Math.sin(a) * r]));
    }
    pts.sort(function (p, q) { return q[2] - p[2]; });
    var A = pts[4], B = pts[16];
    ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(C.ouroClaro, 0.7);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore();
    pts.forEach(function (p, j) { ponto(ctx, p[0], p[1], 2.4 + (1 - p[2]) * 1.4, (j === 4 || j === 16) ? C.ouroClaro : rgba(C.marfim, 0.6 - p[2] * 0.2), (j === 4 || j === 16) ? 8 : 0); });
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
    grade(ctx, w, h, 20, 0.05);
    var reg = [[0.16, 0.84], [0.14, 0.42], [0.36, 0.2], [0.7, 0.24], [0.86, 0.6], [0.7, 0.86]].map(function (p) { return [p[0] * w, p[1] * h]; });
    // objetivo linear: cresce na direção dir (para cima e para a direita)
    var dir = [0.62, -0.78], tx = -dir[1], ty = dir[0];
    function val(p) { return p[0] * dir[0] + p[1] * dir[1]; }
    var vals = reg.map(val), best = 0;
    vals.forEach(function (v, i) { if (v > vals[best]) best = i; });
    var vMin = Math.min.apply(null, vals), vMax = vals[best];
    var ciclo = 6, u = (t % ciclo) / ciclo, k = suave(Math.min(1, u / 0.7));
    var nivel = vMin + (vMax - vMin) * k;
    // região viável
    ctx.save();
    ctx.beginPath(); reg.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
    ctx.fillStyle = rgba(C.mar, 0.14); ctx.fill(); ctx.strokeStyle = C.mar; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    // curvas de nível já varridas (tracejadas) e a atual
    for (var n = 1; n <= 4; n++) {
      var c = vMin + (vMax - vMin) * n / 5;
      if (c > nivel) break;
      var px = dir[0] * c, py = dir[1] * c;
      ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = rgba(C.ouro, 0.3); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px - tx * w * 2, py - ty * w * 2); ctx.lineTo(px + tx * w * 2, py + ty * w * 2); ctx.stroke(); ctx.restore();
    }
    var qx = dir[0] * nivel, qy = dir[1] * nivel;
    ctx.save(); ctx.strokeStyle = C.ouro; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(qx - tx * w * 2, qy - ty * w * 2); ctx.lineTo(qx + tx * w * 2, qy + ty * w * 2); ctx.stroke(); ctx.restore();
    // candidatos: ficam apagados quando a reta de nível passa por eles
    var pesos = [[.5, .2, .3, 0, 0, 0], [0, .3, .3, .4, 0, 0], [0, 0, .2, .3, .5, 0], [.3, 0, 0, 0, .3, .4], [.2, .2, .2, .2, .1, .1], [.6, .3, 0, 0, 0, .1], [0, 0, 0, .5, .2, .3], [.1, .5, .4, 0, 0, 0]];
    pesos.forEach(function (ps) {
      var p = [0, 0]; ps.forEach(function (q, i) { p[0] += reg[i][0] * q; p[1] += reg[i][1] * q; });
      var passou = val(p) < nivel;
      ponto(ctx, p[0], p[1], 2.8, passou ? rgba(C.marfim, 0.25) : rgba(C.marfim, 0.85));
    });
    // gradiente do objetivo
    var g0 = [w * 0.86, h * 0.86];
    seta(ctx, g0[0] - dir[0] * 4, g0[1] - dir[1] * 4, g0[0] + dir[0] * 26, g0[1] + dir[1] * 26, rgba(C.ouroClaro, 0.8), 1.6);
    texto(ctx, '∇f', g0[0] + 14, g0[1] + 6, rgba(C.ouroClaro, 0.85), 13, 'left', 'serifa');
    var B = reg[best], achou = u >= 0.7;
    if (achou) {
      ctx.save(); ctx.strokeStyle = rgba(C.ouroClaro, 0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(B[0], B[1], 9 + 3 * onda(t, 1.2), 0, TAU); ctx.stroke(); ctx.restore();
      texto(ctx, 'x*', B[0] - 6, B[1] - 16, C.ouroClaro, 14, 'right', 'serifa');
    }
    ponto(ctx, B[0], B[1], achou ? 5.5 : 4, achou ? C.ouroClaro : C.ouro, achou ? 14 : 0);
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
  /* Nautilus, o mascote: concha em espiral logarítmica (b = 0,178, perto da medida em conchas reais),
     listras de tigre, capuz, olho que pisca, tentáculos que balançam e bolhas. */
  function mascote(ctx, w, h, t) {
    var s = Math.min(w, h);
    var bob = Math.sin(t * 0.9) * s * 0.018, incl = 0.35 + Math.sin(t * 0.6) * 0.03;
    var cx = w * 0.6, cy = h * 0.44 + bob;
    var b = 0.178, fim = 7.5 * Math.PI - 0.32;
    var R = s * 0.335, a = R / Math.exp(b * fim);
    function r(th) { return a * Math.exp(b * th); }
    // espelhado: a concha cresce no sentido horário e a abertura fica embaixo, voltada para a esquerda
    function P(th, k) { var rr = r(th) * (k === undefined ? 1 : k), q = th + incl; return [cx - rr * Math.cos(q), cy - rr * Math.sin(q)]; }
    var ini = fim - TAU, rOut = r(fim), rIn = r(ini);
    var A1 = P(ini), A0 = P(fim);
    var L = Math.hypot(A0[0] - A1[0], A0[1] - A1[1]);
    var du = [(A0[0] - A1[0]) / L, (A0[1] - A1[1]) / L];
    var tg = P(fim + 0.01); tg = [tg[0] - A0[0], tg[1] - A0[1]];
    var nv = [du[1], -du[0]];
    if (nv[0] * tg[0] + nv[1] * tg[1] < 0) nv = [-nv[0], -nv[1]];   // para o lado em que a concha cresce
    function Q(u, v) { return [A1[0] + du[0] * u * L + nv[0] * v * L, A1[1] + du[1] * u * L + nv[1] * v * L]; }

    // corpo (manto) preenchendo a abertura
    ctx.save();
    var c0 = Q(-0.02, 0), c1 = Q(1.0, 0), c2 = Q(0.95, 0.28), c3 = Q(0.45, 0.5), c4 = Q(0.0, 0.45);
    ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.quadraticCurveTo(c2[0], c2[1], c3[0], c3[1]); ctx.quadraticCurveTo(c4[0], c4[1], c0[0], c0[1]);
    ctx.fillStyle = '#c9a77a'; ctx.fill(); ctx.restore();
    // tentáculos (atrás do capuz)
    ctx.save(); ctx.lineCap = 'round';
    for (var i = 0; i < 14; i++) {
      var f = i / 13, u0 = 0.35 + f * 0.55;
      var p0 = Q(u0, 0.1);
      var len = 0.85 + 0.3 * Math.sin(i * 2.3 + 1);
      var sw = Math.sin(t * 1.3 + i * 0.8) * 0.08;
      var p1 = Q(u0 + 0.02, 0.4 + sw), p2 = Q(u0 + 0.08 + f * 0.25, len * 0.75 - sw), p3 = Q(u0 + 0.12 + f * 0.5 + sw * 0.5, len + 0.15);
      ctx.strokeStyle = i % 2 ? '#d9c39a' : '#efe1c2';
      ctx.lineWidth = L * (0.055 - f * 0.02);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]); ctx.stroke();
    }
    ctx.restore();

    function contorno() {
      ctx.beginPath();
      for (var q = ini; q <= fim + 1e-6; q += 0.035) { var p = P(q); if (q === ini) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
      ctx.closePath();
    }
    ctx.save();
    var gr = ctx.createRadialGradient(cx + R * 0.3, cy - R * 0.5, R * 0.05, cx, cy, R * 1.1);
    gr.addColorStop(0, '#fffbf2'); gr.addColorStop(0.55, '#f4e9d0'); gr.addColorStop(1, '#d6bf94');
    contorno(); ctx.fillStyle = gr; ctx.fill(); ctx.clip();
    // listras de tigre na parte de trás, sumindo perto da abertura
    ctx.lineCap = 'round';
    for (var k = 0; k < 16; k++) {
      var th = ini + 0.25 + k * 0.3;
      var fade = 1 - (th - ini) / (TAU * 0.62);
      if (fade <= 0) break;
      ctx.strokeStyle = 'rgba(152, 80, 38,' + (0.9 * Math.min(1, fade * 1.4)).toFixed(3) + ')';
      ctx.lineWidth = R * (0.07 + 0.03 * Math.sin(k * 2.1));
      ctx.beginPath();
      for (var u = 0.12; u <= 1.05; u += 0.03) {
      var ang2 = th + (1 - u) * 0.75 + Math.sin(u * 10 + k) * 0.025;
      var p = P(ang2, u * r(th) / r(ang2));
      if (u === 0.12) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
    }
    // linhas de crescimento
    ctx.strokeStyle = 'rgba(120, 88, 48, .13)'; ctx.lineWidth = Math.max(1, s * 0.003);
    for (var g = ini + 0.1; g < fim; g += 0.1) { var g1 = P(g, 0.3), g2 = P(g, 1.01); ctx.beginPath(); ctx.moveTo(g1[0], g1[1]); ctx.lineTo(g2[0], g2[1]); ctx.stroke(); }
    // volume: sombra embaixo
    var sh = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
    sh.addColorStop(0.55, 'rgba(60,40,20,0)'); sh.addColorStop(1, 'rgba(60,40,20,.28)');
    ctx.fillStyle = sh; ctx.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);
    ctx.restore();
    // umbigo
    var um = ctx.createRadialGradient(cx, cy, 0, cx, cy, rIn * 0.55);
    um.addColorStop(0, 'rgba(92,58,28,.95)'); um.addColorStop(0.5, 'rgba(120,80,40,.5)'); um.addColorStop(1, 'rgba(120,80,40,0)');
    ctx.fillStyle = um; ctx.beginPath(); ctx.arc(cx, cy, rIn * 0.55, 0, TAU); ctx.fill();
    ctx.save(); contorno(); ctx.strokeStyle = rgba(C.ouro, 0.9); ctx.lineWidth = Math.max(1.5, s * 0.011); ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();

    // borda da abertura (camada escura do lábio)
    ctx.save(); ctx.strokeStyle = 'rgba(70, 44, 22, .75)'; ctx.lineWidth = L * 0.06; ctx.lineCap = 'round';
    var l0 = Q(0.02, -0.01), l1 = Q(0.99, -0.01);
    ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.stroke(); ctx.restore();
    // capuz
    ctx.save();
    var h0 = Q(-0.1, -0.02), h1 = Q(-0.18, 0.55), h2 = Q(0.32, 0.72), h3 = Q(0.66, 0.5), h4 = Q(0.62, 0.02);
    ctx.beginPath(); ctx.moveTo(h0[0], h0[1]);
    ctx.bezierCurveTo(h1[0], h1[1], h1[0], h1[1], h2[0], h2[1]);
    ctx.quadraticCurveTo(h3[0], h3[1], h4[0], h4[1]);
    ctx.closePath();
    var hg = ctx.createLinearGradient(h1[0], h1[1], h4[0], h4[1]);
    hg.addColorStop(0, '#b88a52'); hg.addColorStop(1, '#7d552e');
    ctx.fillStyle = hg; ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(248,236,210,.6)';
    for (var d = 0; d < 22; d++) { var pd = Q(((d * 37) % 17) / 17 * 0.6, ((d * 53) % 13) / 13 * 0.55); ctx.beginPath(); ctx.arc(pd[0], pd[1], L * (0.018 + (d % 3) * 0.008), 0, TAU); ctx.fill(); }
    ctx.restore();

    // olho, com piscada
    var e = Q(0.66, 0.42), er = L * 0.12;
    var pisca = (t % 6) > 5.85 ? 0.12 : 1;
    ctx.save(); ctx.translate(e[0], e[1]); ctx.scale(1, pisca);
    ctx.fillStyle = '#f7f1e1'; ctx.beginPath(); ctx.arc(0, 0, er, 0, TAU); ctx.fill();
    ctx.fillStyle = '#14233a'; ctx.beginPath(); ctx.arc(-er * 0.18, er * 0.08, er * 0.68, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-er * 0.42, -er * 0.25, er * 0.22, 0, TAU); ctx.fill();
    ctx.restore();

    // bolhas
    for (var bb = 0; bb < 3; bb++) {
      var ph = (t * 0.22 + bb * 0.33) % 1, bp = Q(0.1 - ph * 1.3, 0.75 + bb * 0.18 + Math.sin(t * 2 + bb) * 0.04);
      ctx.save(); ctx.strokeStyle = rgba(C.marfim, 0.6 * (1 - ph)); ctx.lineWidth = Math.max(1, s * 0.004);
      ctx.beginPath(); ctx.arc(bp[0], bp[1], L * (0.035 + bb * 0.015), 0, TAU); ctx.stroke(); ctx.restore();
    }
  }
  G.nautilus = mascote;

  G.axiom = function (ctx, w, h, t) {
    // Axiom: um octaedro facetado que gira devagar; definições sólidas, vistas de todos os lados
    var cx = w / 2, cy = h / 2 + Math.sin(t * 0.8) * h * 0.015, s = w * 0.3;
    var ay = t * 0.45, ax = 0.42;
    var V = [[0, 1.25, 0], [0, -1.25, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(function (p) {
      var x = p[0] * Math.cos(ay) - p[2] * Math.sin(ay), z = p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
      var y = p[1] * Math.cos(ax) - z * Math.sin(ax); z = p[1] * Math.sin(ax) + z * Math.cos(ax);
      return [x, y, z];
    });
    var F = [[0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2], [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]];
    var luz = [-0.4, 0.7, -0.6], nl = Math.hypot(luz[0], luz[1], luz[2]); luz = luz.map(function (v) { return v / nl; });
    var faces = F.map(function (f) {
      var A = V[f[0]], B = V[f[1]], Cc = V[f[2]];
      var u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]];
      var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      var nn = Math.hypot(n[0], n[1], n[2]); n = n.map(function (x) { return x / nn; });
      return { f: f, n: n, z: (A[2] + B[2] + Cc[2]) / 3 };
    }).filter(function (o) { return o.n[2] < 0; }).sort(function (p, q) { return q.z - p.z; });
    // brilho no chão
    var gl = ctx.createRadialGradient(cx, cy + s * 1.35, 0, cx, cy + s * 1.35, s * 0.9);
    gl.addColorStop(0, rgba(C.ouro, 0.25)); gl.addColorStop(1, rgba(C.ouro, 0));
    ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
    faces.forEach(function (o) {
      var l = Math.max(0, -(o.n[0] * luz[0] + o.n[1] * luz[1] + o.n[2] * luz[2]));
      var k = 0.35 + 0.65 * l;
      var cor = 'rgb(' + Math.round(70 + 175 * k) + ',' + Math.round(60 + 150 * k) + ',' + Math.round(40 + 90 * k) + ')';
      ctx.beginPath();
      o.f.forEach(function (vi, i) { var p = V[vi]; var x = cx + p[0] * s, y = cy - p[1] * s; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
      ctx.strokeStyle = rgba(C.marfim, 0.55); ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
    });
  };

  G.delta = function (ctx, w, h, t) {
    var cx = w / 2, cy = h * 0.55, R = w * 0.32;
    var V = [0, 1, 2].map(function (i) { var a = -Math.PI / 2 + i * TAU / 3; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    ctx.save(); ctx.beginPath();
    V.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
    var dg = ctx.createLinearGradient(cx, cy - R, cx, cy + R * 0.5);
    dg.addColorStop(0, rgba(C.mar, 0.42)); dg.addColorStop(1, rgba(C.fundo, 0.55));
    ctx.fillStyle = dg; ctx.fill();
    ctx.shadowColor = rgba(C.mar, 0.6); ctx.shadowBlur = 10;
    ctx.strokeStyle = C.mar; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    // medianas: o "observador" mede tudo
    ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = rgba(C.marfim, 0.3); ctx.lineWidth = 1;
    V.forEach(function (p, i) { var q1 = V[(i + 1) % 3], q2 = V[(i + 2) % 3]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo((q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2); ctx.stroke(); });
    ctx.restore();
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
    var ox = w * 0.07, oy = h * 0.88, s = w * 0.42;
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
    var dA = dist(c, a), dB = dist(c, b), cA = cos(c, a), cB = cos(c, b);
    var vizD = dA < dB ? 'a' : 'b', vizC = cA > cB ? 'a' : 'b';
    var en = window.NM && NM.idioma === 'en', mesma = vizD === vizC;
    if (w >= 460) {
      var tx = w * 0.63, fs = Math.min(11.5, w / 46);
      texto(ctx, 'd(c,a) = ' + num(dA, 2), tx, h * 0.16, C.ouro, fs);
      texto(ctx, 'd(c,b) = ' + num(dB, 2), tx, h * 0.28, C.mar, fs);
      texto(ctx, 'cos(c,a) = ' + num(cA, 2), tx, h * 0.44, C.ouro, fs);
      texto(ctx, 'cos(c,b) = ' + num(cB, 2), tx, h * 0.56, C.mar, fs);
      texto(ctx, (en ? 'nearest by d: ' : 'mais perto por d: ') + vizD, tx, h * 0.74, rgba(C.marfim, 0.8), fs - 1);
      texto(ctx, (en ? 'nearest by cos: ' : 'mais perto por cos: ') + vizC, tx, h * 0.84, mesma ? rgba(C.marfim, 0.8) : C.ouroClaro, fs - 1);
    } else {
      // tela estreita: valores em duas linhas no alto e a conclusão embaixo
      var f2 = Math.max(9, Math.min(10.5, w / 32));
      texto(ctx, 'd(c,a) ' + num(dA, 2) + '   cos(c,a) ' + num(cA, 2), w * 0.04, h * 0.09, C.ouro, f2);
      texto(ctx, 'd(c,b) ' + num(dB, 2) + '   cos(c,b) ' + num(cB, 2), w * 0.04, h * 0.2, C.mar, f2);
      texto(ctx, (en ? 'nearest: d → ' : 'mais perto: d → ') + vizD + ' · cos → ' + vizC, w * 0.96, h * 0.93, mesma ? rgba(C.marfim, 0.8) : C.ouroClaro, f2, 'right');
    }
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
