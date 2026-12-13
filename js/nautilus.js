/* Nautilus.math · página da ementa
   Idioma (PT/EN), animações (pausáveis e respeitando "reduzir movimento"),
   parâmetro da concha, revelação ao rolar e menu ativo. */
(function () {
  'use strict';

  var CHAVE_IDIOMA = 'code-fauna-idioma';      // a mesma chave do hub: o idioma acompanha a pessoa
  var CHAVE_MOVIMENTO = 'nautilus-math-movimento';
  var doc = document.documentElement;
  doc.classList.add('js');

  var NM = window.NM = { idioma: 'pt', parado: false };

  var TEXTOS = {
    pt: {
      titulo: 'Nautilus.math · Code Fauna',
      descricao: 'Nautilus.math: matemática computacional em dez mundos, de conjuntos a métodos numéricos. Jogo gratuito, open source e bilíngue da Code Fauna, em construção.',
      trocaIdioma: 'Switch to English', rotuloIdioma: 'EN',
      pausar: 'Pausar animações', retomar: 'Retomar animações',
      nota: function (k) { return 'Cada volta fica ' + k + ' vezes maior que a anterior.'; }
    },
    en: {
      titulo: 'Nautilus.math · Code Fauna',
      descricao: 'Nautilus.math: computational mathematics in ten worlds, from sets to numerical methods. A free, open source, bilingual Code Fauna game, in development.',
      trocaIdioma: 'Mudar para português', rotuloIdioma: 'PT',
      pausar: 'Pause animations', retomar: 'Resume animations',
      nota: function (k) { return 'Each turn is ' + k + ' times larger than the one before.'; }
    }
  };

  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado */ } }
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- idioma ---------- */
  var bIdioma = document.getElementById('b-idioma');
  function aplicarIdioma(lang) {
    NM.idioma = lang;
    var T = TEXTOS[lang];
    doc.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('[data-' + lang + ']').forEach(function (el) { el.textContent = el.getAttribute('data-' + lang); });
    document.querySelectorAll('[data-' + lang + '-aria-label]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-' + lang + '-aria-label')); });
    document.title = T.titulo;
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', T.descricao);
    bIdioma.textContent = T.rotuloIdioma;
    bIdioma.setAttribute('aria-label', T.rotuloIdioma + ' · ' + T.trocaIdioma);
    bIdioma.setAttribute('lang', lang === 'en' ? 'pt-BR' : 'en');
    atualizarMovimentoRotulo();
    atualizarParametro(false);
    redesenharTudo();
  }
  bIdioma.addEventListener('click', function () {
    var novo = NM.idioma === 'en' ? 'pt' : 'en';
    guardar(CHAVE_IDIOMA, novo);
    aplicarIdioma(novo);
  });

  /* ---------- movimento ---------- */
  var bMov = document.getElementById('b-movimento');
  var rotMov = document.getElementById('movimento-rotulo');
  var mqReduz = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function atualizarMovimentoRotulo() {
    var T = TEXTOS[NM.idioma];
    rotMov.textContent = NM.parado ? T.retomar : T.pausar;
    bMov.setAttribute('aria-pressed', NM.parado ? 'true' : 'false');
    bMov.title = rotMov.textContent;
  }
  function definirParado(v) {
    NM.parado = v;
    doc.classList.toggle('parado', v);
    atualizarMovimentoRotulo();
    if (v) redesenharTudo(); else iniciarLaco();
  }
  bMov.addEventListener('click', function () {
    var v = !NM.parado;
    guardar(CHAVE_MOVIMENTO, v ? 'parado' : 'livre');
    definirParado(v);
  });

  /* ---------- telas (canvas) ---------- */
  var A = window.NMArte;
  var telas = [];
  var T_PARADO = 7.5;   // instante usado como quadro estático: todos os desenhos já completos

  function registrar(canvas, desenhar, opcoes) {
    var tela = { c: canvas, ctx: canvas.getContext('2d'), desenhar: desenhar, o: opcoes || {}, w: 0, h: 0, visivel: false, t0: null };
    telas.push(tela);
    if ('ResizeObserver' in window) new ResizeObserver(function () { medir(tela); pintar(tela, agora()); }).observe(canvas);
    else medir(tela);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { tela.visivel = e.isIntersecting; });
        if (tela.visivel) iniciarLaco();
      }, { rootMargin: '80px' }).observe(canvas);
    } else tela.visivel = true;
    return tela;
  }
  function medir(tela) {
    var r = tela.c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela.w = r.width; tela.h = r.height;
    tela.c.width = Math.max(1, Math.round(r.width * dpr));
    tela.c.height = Math.max(1, Math.round(r.height * dpr));
    tela.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function agora() { return performance.now() / 1000; }
  function pintar(tela, s) {
    if (!tela.w || !tela.h) return;
    if (tela.t0 === null) tela.t0 = s;
    var t = NM.parado ? T_PARADO : (s - tela.t0);
    tela.ctx.clearRect(0, 0, tela.w, tela.h);
    tela.desenhar(tela.ctx, tela.w, tela.h, t, tela.o);
  }
  function redesenharTudo() { var s = agora(); telas.forEach(function (tl) { pintar(tl, s); }); }

  var rodando = false;
  function iniciarLaco() {
    if (rodando || NM.parado) return;
    rodando = true;
    requestAnimationFrame(quadro);
  }
  function quadro() {
    if (NM.parado || document.hidden) { rodando = false; return; }
    var s = agora(), algum = false;
    telas.forEach(function (tl) { if (tl.visivel) { pintar(tl, s); algum = true; } });
    if (algum) requestAnimationFrame(quadro); else rodando = false;
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) iniciarLaco(); });

  /* herói */
  var param = document.getElementById('param-b');
  var saida = document.getElementById('param-b-saida');
  var nota = document.getElementById('param-nota');
  var heroi = registrar(document.getElementById('concha'), A.concha, { b: parseFloat(param.value), mx: 0, my: 0 });
  var temporizadorNota = null;
  function atualizarParametro(anunciar) {
    var b = parseFloat(param.value);
    heroi.o.b = b;
    saida.textContent = b.toFixed(3);
    var p = (b - parseFloat(param.min)) / (parseFloat(param.max) - parseFloat(param.min)) * 100;
    param.style.setProperty('--p', p.toFixed(1) + '%');
    var k = Math.exp(b * 2 * Math.PI).toFixed(2);
    if (NM.idioma !== 'en') k = k.replace('.', ',');
    var texto = TEXTOS[NM.idioma].nota(k);
    param.setAttribute('aria-valuetext', 'b = ' + b.toFixed(3) + '. ' + texto);
    // o anúncio para leitores de tela espera o controle parar, para não falar a cada passo
    clearTimeout(temporizadorNota);
    if (anunciar) temporizadorNota = setTimeout(function () { nota.textContent = texto; }, 350);
    else nota.textContent = texto;
    if (NM.parado) pintar(heroi, agora());
  }
  param.addEventListener('input', function () { atualizarParametro(true); });

  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    document.getElementById('inicio').addEventListener('pointermove', function (e) {
      var r = e.currentTarget.getBoundingClientRect();
      heroi.o.mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      heroi.o.my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
  }

  /* glifos dos mundos, emblemas e ilustrações */
  document.querySelectorAll('canvas[data-glifo]').forEach(function (c) {
    var f = A.glifos[c.getAttribute('data-glifo')];
    if (f) registrar(c, f);
  });

  /* ciclo: a órbita destaca a etapa correspondente na lista */
  var etapas = Array.prototype.slice.call(document.querySelectorAll('.etapas li'));
  var etapaAtual = -1;
  registrar(document.getElementById('orbita'), A.orbita, {
    aoMudar: function (i) {
      if (NM.parado) i = -1;
      if (i === etapaAtual) return;
      etapaAtual = i;
      etapas.forEach(function (li, j) { li.classList.toggle('ativa', j === i); });
    }
  });

  /* ---------- revelação ao rolar ---------- */
  var revelaveis = document.querySelectorAll('.revela');
  if ('IntersectionObserver' in window && !mqReduz.matches) {
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revelaveis.forEach(function (el) {
      var irmaos = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--atraso', Math.min(irmaos, 5) * 0.08 + 's');
      obs.observe(el);
    });
  } else revelaveis.forEach(function (el) { el.classList.add('visivel'); });

  /* ---------- menu: marca a seção visível ---------- */
  var links = document.querySelectorAll('.menu a');
  if ('IntersectionObserver' in window) {
    var mapa = {};
    links.forEach(function (a) { mapa[a.getAttribute('href').slice(1)] = a; });
    var obsMenu = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = mapa[e.target.id]; if (!a) return;
        if (e.isIntersecting) { links.forEach(function (x) { x.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(mapa).forEach(function (id) { var s = document.getElementById(id); if (s) obsMenu.observe(s); });
  }

  /* ---------- início ---------- */
  var q = /[?&]lang=(pt|en)\b/.exec(location.search);
  var salvo = ler(CHAVE_IDIOMA);
  var idioma = q ? q[1] : (salvo === 'pt' || salvo === 'en') ? salvo : ((navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en');
  var movSalvo = ler(CHAVE_MOVIMENTO);
  NM.parado = movSalvo ? movSalvo === 'parado' : mqReduz.matches;
  doc.classList.toggle('parado', NM.parado);
  aplicarIdioma(idioma);
  if (mqReduz.addEventListener) mqReduz.addEventListener('change', function (e) { if (!ler(CHAVE_MOVIMENTO)) definirParado(e.matches); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redesenharTudo);
  iniciarLaco();
})();
