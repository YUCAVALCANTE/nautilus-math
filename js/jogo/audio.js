// Nautilus.math: sons curtos só de ações (nunca som ambiente), sintetizados com WebAudio.
// Bolha subindo no acerto, nota grave e suave no erro, "tic" ao encaixar, arpejo ao concluir.
// Respeita o ajuste "Sons" e só cria o AudioContext depois de um gesto da pessoa.
import * as E from './estado.js';

let ctx = null;
function ligado() { return E.estado().ajustes?.sons !== false; }
function contexto() {
  if (!ligado()) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function nota(freq, inicio, dur, { tipo = 'sine', vol = 0.12, ate = null } = {}) {
  const c = contexto(); if (!c) return;
  const t0 = c.currentTime + inicio;
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t0);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export const som = {
  acerto() { nota(520, 0, 0.16, { ate: 880 }); nota(1040, 0.09, 0.22, { vol: 0.07 }); },
  quase() { nota(440, 0, 0.18, { tipo: 'triangle', vol: 0.08, ate: 520 }); },
  erro() { nota(220, 0, 0.26, { tipo: 'triangle', vol: 0.09, ate: 165 }); },
  encaixe() { nota(1320, 0, 0.05, { tipo: 'triangle', vol: 0.04 }); },
  concluir() { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, 0.32, { vol: 0.09 })); nota(1568, 0.48, 0.5, { vol: 0.05 }); },
  conquista() { [784, 988, 1175].forEach((f, i) => nota(f, i * 0.08, 0.28, { tipo: 'triangle', vol: 0.07 })); },
};
