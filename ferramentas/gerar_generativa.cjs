// Desenha a arte generativa (ferramentas/generativa.js) no Chromium e grava img/generativa/*.webp.
// Uso: node ferramentas/gerar_generativa.cjs [nome ...]   (precisa do Playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..');
const SAIDA = path.join(RAIZ, 'img', 'generativa');
const so = process.argv.slice(2);

const AMONITES = ['baculites', 'placenticeras', 'turrilites', 'scaphites', 'cardioceras', 'perisphinctes', 'dactylioceras', 'hildoceras', 'harpoceras', 'asteroceras', 'promicroceras', 'ceratites', 'ptychites', 'manticoceras'];
const pecas = [
  { nome: 'nautilus', w: 500, h: 440, k: 1.5, q: .86, f: 'nautilus' },
  { nome: 'nautilus-serrado', w: 500, h: 440, k: 1.5, q: .86, f: 'serrado' },
  { nome: 'nautilus-tentaculos', w: 500, h: 440, k: 1.5, q: .86, f: 'tentaculos' },
  { nome: 'axiom', w: 500, h: 440, k: 1.5, q: .86, dx: -14, f: 'axiom' },
  { nome: 'delta', w: 500, h: 440, k: 1.5, q: .86, f: 'delta' },
  { nome: 'mar', w: 1600, h: 1000, k: 1, q: .45, f: 'mar', fundo: '#000' },
  ...Array.from({ length: 11 }, (_, i) => ({ nome: `mundo-${String(i + 1).padStart(2, '0')}`, w: 1600, h: 1000, k: 1, q: .42, mundo: i + 1, u: 190, t: 1.3, fundo: '#000' })),
  ...Array.from({ length: 11 }, (_, i) => ({ nome: `camara-${String(i + 1).padStart(2, '0')}`, w: 400, h: 300, k: 1, q: .6, mundo: i + 1, u: 66, t: 1, fundo: '#000' })),
  ...['agua-viva', 'peixe-lanterna', 'krill', 'lula-vampiro', 'tamboril', 'sardinha', 'golfinho', 'polvo'].map(b => ({ nome: `criatura-${b}`, w: 300, h: 220, k: 1.2, q: .86, dx: 0, bicho: b })),
  // nível avançado: cada amonite em pedra e opalizado, e as sete camadas da parede
  ...AMONITES.flatMap(a => [0, 1].map(op => ({ nome: `amonite-${a}${op ? '-opala' : ''}`, w: 360, h: 360, k: 1.35, q: .8, dx: 0, amonite: a, op }))),
  ...Array.from({ length: 7 }, (_, i) => ({ nome: `estrato-${i + 1}`, w: 1600, h: 560, k: 1, q: .6, dx: 0, estrato: i + 1 })),
].filter(p => !so.length || so.some(n => p.nome.startsWith(n)));

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch();
  const desenhar = async lote => {
    const pg = await b.newPage();
    await pg.addScriptTag({ path: path.join(__dirname, 'generativa.js') });
    await pg.addScriptTag({ path: path.join(__dirname, 'criaturas.js') });
    await pg.addScriptTag({ path: path.join(__dirname, 'amonites.js') });
    for (const p of lote) {
      const url = await pg.evaluate(o => {
        const cv = document.createElement('canvas'); cv.width = o.w * o.k; cv.height = o.h * o.k;
        const c = cv.getContext('2d'); c.scale(o.k, o.k); c.lineJoin = 'round'; if (!o.fundo) c.translate(o.dx ?? 20, 0);
        if (o.amonite) window.NMGenerativa.amonite(c, o.w, o.h, o.amonite, !!o.op); else if (o.estrato) window.NMGenerativa.estrato(c, o.w, o.h, o.estrato - 1); else if (o.bicho) window.NMGenerativa.criaturas[o.bicho](c); else if (o.mundo) window.NMGenerativa.MUNDOS[o.mundo](c, o.w, o.h, o.u, o.t); else window.NMGenerativa[o.f](c, o.w, o.h);
        // os quadros vão em fundo preto e entram na página com mix-blend-mode: screen (fica leve e só a linha aparece)
        if (o.fundo) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-over'; c.fillStyle = o.fundo; c.fillRect(0, 0, cv.width, cv.height); }
        return cv.toDataURL('image/webp', o.q);
      }, p);
      fs.writeFileSync(path.join(SAIDA, `${p.nome}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    }
    await pg.close();
  };
  await Promise.all([0, 1, 2].map(r => desenhar(pecas.filter((_, i) => i % 3 === r))));
  await b.close();
  console.log(`${pecas.length} imagens em img/generativa/`);
})();
